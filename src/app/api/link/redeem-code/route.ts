import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { validateLinkCode } from "@/lib/pairing/codes";

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Use Local Demo Mode in the browser to test pairing.",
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

  const body = (await request.json().catch(() => null)) as { code?: unknown } | null;
  const inputCode = typeof body?.code === "string" ? body.code.trim() : "";

  if (!/^\d{6}$/.test(inputCode)) {
    return NextResponse.json(
      { error: "invalid", message: "Please enter a valid 6-digit PIN." },
      { status: 400 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "parent") {
    return NextResponse.json(
      { error: "Only parent accounts can redeem pairing codes." },
      { status: 403 }
    );
  }

  const { data: row, error: fetchError } = await supabase
    .from("link_codes")
    .select("id, child_id, code, expires_at, used_at")
    .eq("code", inputCode)
    .maybeSingle();

  if (fetchError || !row) {
    return NextResponse.json({ error: "invalid" }, { status: 404 });
  }

  const validation = validateLinkCode(
    {
      code: row.code,
      childId: row.child_id,
      expiresAt: row.expires_at,
      usedAt: row.used_at,
    },
    inputCode
  );

  if (!validation.ok) {
    return NextResponse.json({ error: validation.reason }, { status: 400 });
  }

  const usedAt = new Date().toISOString();
  const { error: updateError } = await supabase
    .from("link_codes")
    .update({ used_at: usedAt })
    .eq("id", row.id);

  if (updateError) {
    return NextResponse.json(
      { error: "Could not mark pairing code as used." },
      { status: 500 }
    );
  }

  const { error: linkError } = await supabase
    .from("parent_child_links")
    .upsert(
      { parent_id: user.id, child_id: row.child_id },
      { onConflict: "parent_id,child_id" }
    );

  if (linkError) {
    return NextResponse.json(
      { error: "Could not link child account." },
      { status: 500 }
    );
  }

  return NextResponse.json({ childId: row.child_id, linked: true });
}
