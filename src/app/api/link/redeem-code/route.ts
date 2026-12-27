import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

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
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("redeem_link_code", {
    p_code: inputCode,
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("used")) {
      return NextResponse.json({ error: "used" }, { status: 400 });
    }
    if (msg.includes("expired")) {
      return NextResponse.json({ error: "expired" }, { status: 400 });
    }
    if (msg.includes("forbidden")) {
      return NextResponse.json(
        { error: "Only parent accounts can redeem pairing codes." },
        { status: 403 }
      );
    }
    return NextResponse.json({ error: "invalid" }, { status: 404 });
  }

  const payload = data as {
    child_id: string;
    display_name: string;
    school_year: number;
  };

  return NextResponse.json({
    childId: payload.child_id,
    displayName: payload.display_name,
    schoolYear: payload.school_year,
    linked: true,
  });
}
