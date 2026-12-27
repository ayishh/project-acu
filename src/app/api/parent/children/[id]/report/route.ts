import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { buildChildReportCard } from "@/lib/analytics/report-card";
import type {
  DailyDrillSession,
  DifficultyTier,
  GeneratedQuestion,
  MistakeQueueItem,
  SchoolYear,
} from "@/types";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured. Use Local Demo Mode in the browser." },
      { status: 503 }
    );
  }

  const { id: childId } = await context.params;
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: link } = await supabase
    .from("parent_child_links")
    .select("id")
    .eq("parent_id", user.id)
    .eq("child_id", childId)
    .maybeSingle();

  if (!link) {
    return NextResponse.json({ error: "Child not linked" }, { status: 403 });
  }

  const { data: settings } = await supabase
    .from("child_settings")
    .select("school_year")
    .eq("child_id", childId)
    .single();

  const { data: attempts } = await supabase
    .from("drill_attempts")
    .select("*")
    .eq("child_id", childId)
    .not("child_answer", "is", null);

  const { data: mistakes } = await supabase
    .from("mistake_queue")
    .select("*")
    .eq("child_id", childId)
    .eq("cleared", false);

  const syntheticDrill: DailyDrillSession = {
    id: "db-aggregate",
    childId,
    drillDate: new Date().toISOString().slice(0, 10),
    status: "completed",
    score: 0,
    totalQs: 0,
    starsEarned: 0,
    gemsEarned: 0,
    bonusAwarded: false,
    completedAt: null,
    retryItems: [],
    items: (attempts ?? []).map((row) => ({
      attemptId: row.id,
      slotType: row.slot_type,
      question: {
        ...(row.question_payload as GeneratedQuestion),
        nodeCode: row.node_code,
        tier: row.tier as DifficultyTier,
      },
      childAnswer: row.child_answer,
      isCorrect: row.is_correct,
      gemsAwarded: 0,
      scratchpadUsed: Boolean(row.scratchpad_used),
      answeredAt: row.created_at,
    })),
  };

  const mistakeQueue: MistakeQueueItem[] = (mistakes ?? []).map((m) => ({
    nodeCode: m.node_code,
    consecutiveCorrect: m.consecutive_correct,
    nextReviewDate: m.next_review_date,
    cleared: m.cleared,
    updatedAt: m.updated_at,
  }));

  const schoolYear: SchoolYear = settings?.school_year === 1 ? 1 : 5;
  const rows = buildChildReportCard(schoolYear, [syntheticDrill], mistakeQueue);

  return NextResponse.json({ childId, schoolYear, rows });
}
