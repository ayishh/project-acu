import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  GEMS_BY_TIER,
  RETRY_RECOVERY_GEMS,
  addDaysToDateKey,
  calculateStars,
  getLocalDateKey,
} from "@/lib/drill-queue/scoring";
import type { DifficultyTier, GeneratedQuestion } from "@/types";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Use Local Demo Mode in the browser to submit drill answers.",
      },
      { status: 503 }
    );
  }

  const { id: drillId } = await context.params;
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    attemptId?: string;
    answer?: string;
    scratchpadUsed?: boolean;
  } | null;

  if (!body?.attemptId || typeof body.answer !== "string") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { data: attempt, error: fetchError } = await supabase
    .from("drill_attempts")
    .select("*")
    .eq("id", body.attemptId)
    .eq("drill_id", drillId)
    .eq("child_id", user.id)
    .single();

  if (fetchError || !attempt) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }

  const question = attempt.question_payload as GeneratedQuestion;
  const isCorrect = body.answer === question.correctAnswer;
  const isRetry = attempt.slot_type === "retry";
  const tier = (attempt.tier as DifficultyTier) ?? "MOTS";
  const gemsAwarded = isCorrect
    ? isRetry
      ? RETRY_RECOVERY_GEMS
      : GEMS_BY_TIER[tier]
    : 0;

  // Trigger on_drill_attempt_answered awards gems and increments drill score atomically.
  await supabase
    .from("drill_attempts")
    .update({
      child_answer: body.answer,
      is_correct: isCorrect,
      scratchpad_used: Boolean(body.scratchpadUsed),
    })
    .eq("id", attempt.id)
    .is("child_answer", null);

  let drillCompletedNow = false;

  if (!isRetry) {
    const today = getLocalDateKey();
    const { data: existingMistake } = await supabase
      .from("mistake_queue")
      .select("*")
      .eq("child_id", user.id)
      .eq("node_code", attempt.node_code)
      .maybeSingle();

    if (!isCorrect) {
      await supabase.from("mistake_queue").upsert(
        {
          child_id: user.id,
          node_code: attempt.node_code,
          consecutive_correct: 0,
          next_review_date: addDaysToDateKey(today, 1),
          cleared: false,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "child_id,node_code" }
      );
    } else if (existingMistake && !existingMistake.cleared) {
      const nextStreak = existingMistake.consecutive_correct === 0 ? 1 : 2;
      await supabase
        .from("mistake_queue")
        .update({
          consecutive_correct: nextStreak,
          next_review_date: addDaysToDateKey(today, nextStreak === 1 ? 3 : 7),
          cleared: nextStreak >= 2,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingMistake.id);
    }

    // Check if all main questions are now answered; trigger awards +20 bonus & streak.
    const { data: mainAttempts } = await supabase
      .from("drill_attempts")
      .select("child_answer, is_correct")
      .eq("drill_id", drillId)
      .neq("slot_type", "retry");

    if (
      mainAttempts &&
      mainAttempts.length > 0 &&
      mainAttempts.every((row) => row.child_answer !== null)
    ) {
      const { data: drillRow } = await supabase
        .from("daily_drills")
        .select("status")
        .eq("id", drillId)
        .single();

      if (drillRow && drillRow.status !== "completed") {
        const finalScore = mainAttempts.filter((row) => row.is_correct).length;
        const starsEarned = calculateStars(finalScore, mainAttempts.length);
        await supabase
          .from("daily_drills")
          .update({
            status: "completed",
            stars_earned: starsEarned,
            completed_at: new Date().toISOString(),
          })
          .eq("id", drillId)
          .neq("status", "completed");
        drillCompletedNow = true;
      }
    }
  }

  return NextResponse.json({
    isCorrect,
    correctAnswer: question.correctAnswer,
    steps: question.steps,
    gemsAwarded,
    drillCompletedNow,
  });
}
