import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { buildRetryVariation } from "@/lib/drill-queue/builder";
import type { DifficultyTier } from "@/types";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured. Use Local Demo Mode." },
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

  const { data: existingRetries } = await supabase
    .from("drill_attempts")
    .select("*")
    .eq("drill_id", drillId)
    .eq("child_id", user.id)
    .eq("slot_type", "retry");

  if (existingRetries && existingRetries.length > 0) {
    return NextResponse.json({ retries: existingRetries });
  }

  const { data: wrongAttempts } = await supabase
    .from("drill_attempts")
    .select("node_code, tier")
    .eq("drill_id", drillId)
    .eq("child_id", user.id)
    .neq("slot_type", "retry")
    .eq("is_correct", false);

  const seen = new Set<string>();
  const rowsToInsert = [];

  for (const row of wrongAttempts ?? []) {
    if (seen.has(row.node_code)) continue;
    seen.add(row.node_code);
    const variation = buildRetryVariation(
      row.node_code,
      (row.tier as DifficultyTier) ?? "MOTS"
    );
    rowsToInsert.push({
      drill_id: drillId,
      child_id: user.id,
      slot_type: "retry",
      node_code: variation.question.nodeCode,
      tier: variation.question.tier,
      question_payload: variation.question,
    });
  }

  if (rowsToInsert.length === 0) {
    return NextResponse.json({ retries: [] });
  }

  const { data: inserted, error: insertError } = await supabase
    .from("drill_attempts")
    .insert(rowsToInsert)
    .select("*");

  if (insertError) {
    return NextResponse.json(
      { error: "Could not create retry variations." },
      { status: 500 }
    );
  }

  return NextResponse.json({ retries: inserted ?? [] });
}
