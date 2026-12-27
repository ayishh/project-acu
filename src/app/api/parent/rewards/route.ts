import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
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
    titleEn?: string;
    titleBm?: string;
    descriptionEn?: string;
    gemCost?: number;
  } | null;

  const titleEn = body?.titleEn?.trim() ?? "";
  const titleBm = body?.titleBm?.trim() || titleEn;
  const gemCost = Math.max(1, Math.round(Number(body?.gemCost ?? 0)));

  if (!titleEn || !Number.isFinite(gemCost)) {
    return NextResponse.json({ error: "Invalid reward data" }, { status: 400 });
  }

  // Store bilingual title cleanly in title (EN || BM) when both differ, or plain EN.
  const packedTitle = titleBm !== titleEn ? `${titleEn} || ${titleBm}` : titleEn;

  const { data: reward, error: insertError } = await supabase
    .from("rewards")
    .insert({
      parent_id: user.id,
      title: packedTitle,
      description: body?.descriptionEn?.trim() ?? "",
      gem_cost: gemCost,
      is_active: true,
    })
    .select("*")
    .single();

  if (insertError) {
    return NextResponse.json(
      { error: "Could not create reward" },
      { status: 500 }
    );
  }

  return NextResponse.json({ reward });
}
