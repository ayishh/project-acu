import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  ActivityLogItem,
  ChildProfile,
  DailyDrillSession,
  DifficultyTier,
  DrillQuestionItem,
  GeneratedQuestion,
  MistakeQueueItem,
  RewardItem,
  RewardRedemption,
  SchoolYear,
} from "@/types";

export const preferredRegion = "sin1";

function unpackTitle(raw: string): { en: string; bm: string } {
  const parts = raw.split(" || ");
  if (parts.length === 2) {
    return { en: parts[0], bm: parts[1] };
  }
  return { en: raw, bm: raw };
}

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ authenticated: false, configured: false });
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ authenticated: false, configured: true });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, display_name, preferred_lang")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    return NextResponse.json({ authenticated: false, configured: true });
  }

  let childIds: string[] = [];
  if (profile.role === "child") {
    childIds = [profile.id];
  } else {
    const { data: links } = await supabase
      .from("parent_child_links")
      .select("child_id")
      .eq("parent_id", user.id);
    childIds = (links ?? []).map((l) => l.child_id);
  }

  const [
    { data: childProfiles },
    { data: settingsRows },
    { data: drillRows },
    { data: attemptRows },
    { data: mistakeRows },
    { data: rewardRows },
    { data: redemptionRows },
    { data: myLinkRows },
  ] = await Promise.all([
      childIds.length > 0
        ? supabase
            .from("profiles")
            .select("id, display_name")
            .in("id", childIds)
        : Promise.resolve({ data: [] }),
      childIds.length > 0
        ? supabase.from("child_settings").select("*").in("child_id", childIds)
        : Promise.resolve({ data: [] }),
      childIds.length > 0
        ? supabase
            .from("daily_drills")
            .select("*")
            .in("child_id", childIds)
            .order("drill_date", { ascending: false })
        : Promise.resolve({ data: [] }),
      childIds.length > 0
        ? supabase
            .from("drill_attempts")
            .select("*")
            .in("child_id", childIds)
            .order("created_at", { ascending: true })
        : Promise.resolve({ data: [] }),
      childIds.length > 0
        ? supabase.from("mistake_queue").select("*").in("child_id", childIds)
        : Promise.resolve({ data: [] }),
      profile.role === "parent"
        ? supabase
            .from("rewards")
            .select("*")
            .eq("parent_id", user.id)
            .order("created_at", { ascending: false })
        : supabase
            .from("rewards")
            .select("*")
            .eq("is_active", true)
            .order("created_at", { ascending: false }),
      profile.role === "parent"
        ? supabase
            .from("reward_redemptions")
            .select("*")
            .eq("parent_id", user.id)
            .order("created_at", { ascending: false })
        : supabase
            .from("reward_redemptions")
            .select("*")
            .eq("child_id", user.id)
            .order("created_at", { ascending: false }),
      profile.role === "child"
        ? supabase
            .from("parent_child_links")
            .select("id")
            .eq("child_id", user.id)
            .limit(1)
        : Promise.resolve({ data: [] }),
    ]);

  // Sum stars earned per child from drills
  const starsByChild: Record<string, number> = {};
  for (const d of drillRows ?? []) {
    starsByChild[d.child_id] = (starsByChild[d.child_id] ?? 0) + (d.stars_earned ?? 0);
  }

  const children: ChildProfile[] = (childProfiles ?? []).map((cp) => {
    const s = (settingsRows ?? []).find((row) => row.child_id === cp.id);
    return {
      id: cp.id,
      displayName: cp.display_name,
      schoolYear: (s?.school_year === 1 ? 1 : 5) as SchoolYear,
      linkedToParent: profile.role === "parent" ? true : false,
      activeNodes: (s?.active_nodes as string[]) ?? [],
      completedNodes: (s?.completed_nodes as string[]) ?? [],
      dailyTarget: s?.daily_target ?? 10,
      gemsBalance: s?.gems_balance ?? 0,
      starsTotal: starsByChild[cp.id] ?? 0,
      currentStreak: s?.current_streak ?? 0,
      longestStreak: s?.longest_streak ?? 0,
      lastDrillDate: s?.last_drill_date ?? null,
    };
  });

  // For child role, set link status from the parallel query
  if (profile.role === "child" && children.length > 0) {
    children[0].linkedToParent = Boolean(myLinkRows && myLinkRows.length > 0);
  }

  const drills: DailyDrillSession[] = (drillRows ?? []).map((d) => {
    const attempts = (attemptRows ?? []).filter((a) => a.drill_id === d.id);
    const toItem = (a: (typeof attempts)[number]): DrillQuestionItem => ({
      attemptId: a.id,
      slotType: a.slot_type,
      question: a.question_payload as GeneratedQuestion,
      childAnswer: a.child_answer,
      isCorrect: a.is_correct,
      gemsAwarded:
        a.is_correct === true
          ? a.slot_type === "retry"
            ? 3
            : (a.tier as DifficultyTier) === "LOTS"
            ? 5
            : (a.tier as DifficultyTier) === "HOTS"
            ? 15
            : 10
          : 0,
      scratchpadUsed: Boolean(a.scratchpad_used),
      answeredAt: a.child_answer !== null ? a.created_at : null,
    });

    return {
      id: d.id,
      childId: d.child_id,
      drillDate: d.drill_date,
      status: d.status,
      items: attempts.filter((a) => a.slot_type !== "retry").map(toItem),
      retryItems: attempts.filter((a) => a.slot_type === "retry").map(toItem),
      score: d.score ?? 0,
      totalQs: d.total_qs ?? 10,
      starsEarned: d.stars_earned ?? 0,
      gemsEarned: d.gems_earned ?? 0,
      bonusAwarded: d.status === "completed",
      completedAt: d.completed_at ?? null,
    };
  });

  const mistakeQueue: Record<string, MistakeQueueItem[]> = {};
  for (const m of mistakeRows ?? []) {
    if (!mistakeQueue[m.child_id]) mistakeQueue[m.child_id] = [];
    mistakeQueue[m.child_id].push({
      nodeCode: m.node_code,
      consecutiveCorrect: m.consecutive_correct,
      nextReviewDate: m.next_review_date,
      cleared: m.cleared,
      updatedAt: m.updated_at,
    });
  }

  const rewards: RewardItem[] = (rewardRows ?? []).map((r) => ({
    id: r.id,
    title: unpackTitle(r.title),
    description: unpackTitle(r.description ?? ""),
    gemCost: r.gem_cost,
    isActive: r.is_active,
  }));

  const redemptions: RewardRedemption[] = (redemptionRows ?? []).map((r) => ({
    id: r.id,
    rewardId: r.reward_id,
    childId: r.child_id,
    gemCostSnapshot: r.gem_cost_snapshot,
    status: r.status,
    createdAt: r.created_at,
    resolvedAt: r.resolved_at ?? null,
  }));

  const activityLog: ActivityLogItem[] = drills
    .filter((d) => d.status === "completed")
    .map((d) => ({
      id: `log-${d.id}`,
      childId: d.childId,
      title: {
        en: "Completed Daily Drill",
        bm: "Menamatkan Latihan Harian",
      },
      scoreLabel: `${d.score}/${d.totalQs}`,
      gemsEarned: d.gemsEarned,
      createdAt: d.completedAt ?? d.drillDate,
    }));

  return NextResponse.json({
    authenticated: true,
    configured: true,
    user: {
      id: profile.id,
      role: profile.role,
      displayName: profile.display_name,
    },
    children,
    rewards,
    redemptions,
    drills,
    mistakeQueue,
    activityLog,
  });
}
