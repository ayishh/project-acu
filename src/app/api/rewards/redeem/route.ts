import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured. Use Local Demo Mode in the browser." },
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

  const body = (await request.json().catch(() => null)) as {
    rewardId?: string;
  } | null;

  if (!body?.rewardId) {
    return NextResponse.json({ error: "Missing rewardId" }, { status: 400 });
  }

  const { data: reward } = await supabase
    .from("rewards")
    .select("*")
    .eq("id", body.rewardId)
    .eq("is_active", true)
    .maybeSingle();

  if (!reward) {
    return NextResponse.json({ error: "Reward not found" }, { status: 404 });
  }

  const { data: settings } = await supabase
    .from("child_settings")
    .select("gems_balance")
    .eq("child_id", user.id)
    .single();

  if (!settings || settings.gems_balance < reward.gem_cost) {
    return NextResponse.json({ error: "insufficient_gems" }, { status: 400 });
  }

  const { data: redemption, error: insertError } = await supabase
    .from("reward_redemptions")
    .insert({
      reward_id: reward.id,
      child_id: user.id,
      parent_id: reward.parent_id,
      gem_cost_snapshot: reward.gem_cost,
      status: "pending",
    })
    .select("*")
    .single();

  if (insertError) {
    return NextResponse.json({ error: "Could not create request" }, { status: 500 });
  }

  return NextResponse.json({ redemption });
}
