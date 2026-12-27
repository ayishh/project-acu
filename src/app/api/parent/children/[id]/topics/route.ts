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

  const { id: childId } = await context.params;
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    activeNodes?: unknown;
    completedNodes?: unknown;
  } | null;

  if (!body || !Array.isArray(body.activeNodes)) {
    return NextResponse.json({ error: "Invalid activeNodes array" }, { status: 400 });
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

  const updatePayload: {
    active_nodes: string[];
    completed_nodes?: string[];
    updated_at: string;
  } = {
    active_nodes: body.activeNodes.filter((x): x is string => typeof x === "string"),
    updated_at: new Date().toISOString(),
  };

  if (Array.isArray(body.completedNodes)) {
    updatePayload.completed_nodes = body.completedNodes.filter(
      (x): x is string => typeof x === "string"
    );
  }

  const { error: updateError } = await supabase
    .from("child_settings")
    .update(updatePayload)
    .eq("child_id", childId);

  if (updateError) {
    return NextResponse.json({ error: "Failed to update topics" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
