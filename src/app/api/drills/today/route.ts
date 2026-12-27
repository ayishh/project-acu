import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { buildDailyDrill } from "@/lib/drill-queue/builder";
import { getLocalDateKey } from "@/lib/drill-queue/scoring";
import type { MistakeQueueItem, SchoolYear } from "@/types";

export async function POST() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Use Local Demo Mode in the browser to run daily drills.",
      },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = getLocalDateKey();

  const { data: existingDrill } = await supabase
    .from("daily_drills")
    .select("*")
    .eq("child_id", user.id)
    .eq("drill_date", today)
    .maybeSingle();

  if (existingDrill) {
    const { data: attempts } = await supabase
      .from("drill_attempts")
      .select("*")
      .eq("drill_id", existingDrill.id)
      .order("created_at", { ascending: true });
    return NextResponse.json({ drill: existingDrill, attempts: attempts ?? [] });
  }

  const { data: settings } = await supabase
    .from("child_settings")
    .select("*")
    .eq("child_id", user.id)
    .single();

  const { data: rawMistakes } = await supabase
    .from("mistake_queue")
    .select("*")
    .eq("child_id", user.id)
    .eq("cleared", false);

  const mistakeQueue: MistakeQueueItem[] = (rawMistakes ?? []).map((row) => ({
    nodeCode: row.node_code,
    consecutiveCorrect: row.consecutive_correct,
    nextReviewDate: row.next_review_date,
    cleared: row.cleared,
    updatedAt: row.updated_at,
  }));

  const session = buildDailyDrill({
    childId: user.id,
    schoolYear: ((settings?.school_year as number) === 1 ? 1 : 5) as SchoolYear,
    activeNodes: (settings?.active_nodes as string[]) ?? [],
    completedNodes: (settings?.completed_nodes as string[]) ?? [],
    mistakeQueue,
    drillDate: today,
    totalQs: (settings?.daily_target as number) ?? 10,
  });

  const { data: insertedDrill, error: insertError } = await supabase
    .from("daily_drills")
    .insert({
      child_id: user.id,
      drill_date: today,
      status: "in_progress",
      total_qs: session.totalQs,
    })
    .select("*")
    .single();

  if (insertError || !insertedDrill) {
    return NextResponse.json(
      { error: "Could not create today's drill." },
      { status: 500 }
    );
  }

  const attemptRows = session.items.map((item) => ({
    drill_id: insertedDrill.id,
    child_id: user.id,
    slot_type: item.slotType,
    node_code: item.question.nodeCode,
    tier: item.question.tier,
    question_payload: item.question,
  }));

  const { data: insertedAttempts } = await supabase
    .from("drill_attempts")
    .insert(attemptRows)
    .select("*");

  return NextResponse.json({
    drill: insertedDrill,
    attempts: insertedAttempts ?? [],
  });
}
