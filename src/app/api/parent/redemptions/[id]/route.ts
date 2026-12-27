import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured. Use Local Demo Mode in the browser." },
      { status: 503 }
    );
  }

  const { id: redemptionId } = await context.params;
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    decision?: "approved" | "rejected";
  } | null;

  if (body?.decision !== "approved" && body?.decision !== "rejected") {
    return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("reward_redemptions")
    .select("*")
    .eq("id", redemptionId)
    .eq("parent_id", user.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Redemption not found" }, { status: 404 });
  }

  if (existing.status !== "pending") {
    return NextResponse.json({ error: "already_resolved" }, { status: 409 });
  }

  const resolvedAt = new Date().toISOString();
  const { error: updateError } = await supabase
    .from("reward_redemptions")
    .update({ status: body.decision, resolved_at: resolvedAt })
    .eq("id", redemptionId);

  if (updateError) {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  if (body.decision === "rejected") {
    const { data: childSettings } = await supabase
      .from("child_settings")
      .select("gems_balance")
      .eq("child_id", existing.child_id)
      .single();

    if (childSettings) {
      await supabase
        .from("child_settings")
        .update({
          gems_balance: childSettings.gems_balance + existing.gem_cost_snapshot,
          updated_at: resolvedAt,
        })
        .eq("child_id", existing.child_id);
    }
  }

  return NextResponse.json({ ok: true, status: body.decision });
}
