import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createLinkCodeRecord } from "@/lib/pairing/codes";

export async function POST() {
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

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "child") {
    return NextResponse.json(
      { error: "Only child accounts can create pairing codes." },
      { status: 403 }
    );
  }

  const record = createLinkCodeRecord(user.id);
  const { error: insertError } = await supabase.from("link_codes").insert({
    child_id: record.childId,
    code: record.code,
    expires_at: record.expiresAt,
  });

  if (insertError) {
    return NextResponse.json(
      { error: "Could not create pairing code. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    code: record.code,
    expiresAt: record.expiresAt,
  });
}
