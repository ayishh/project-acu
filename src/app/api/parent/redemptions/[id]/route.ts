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

  // Atomic refund & double-resolution guard are enforced by trigger on_redemption_update.
  const { data: updated, error: updateError } = await supabase
    .from("reward_redemptions")
    .update({ status: body.decision })
    .eq("id", redemptionId)
    .eq("parent_id", user.id)
    .select("id, status")
    .maybeSingle();

  if (updateError) {
    const msg = updateError.message.toLowerCase();
    if (msg.includes("already resolved")) {
      return NextResponse.json({ error: "already_resolved" }, { status: 409 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  if (!updated) {
    return NextResponse.json({ error: "Redemption not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, status: updated.status });
}
