import { describe, expect, it } from "vitest";
import {
  buildChildReportCard,
  calculateEstimatedTp,
  getRecentWrongAttempts,
} from "@/lib/analytics/report-card";
import {
  requestRewardRedemption,
  resolveRewardRedemption,
} from "@/lib/rewards/logic";
import type {
  ChildProfile,
  DailyDrillSession,
  DifficultyTier,
  RewardItem,
} from "@/types";

function makeAttempt(
  id: string,
  nodeCode: string,
  tier: DifficultyTier,
  isCorrect: boolean,
  answeredAt: string
) {
  return {
    attemptId: id,
    slotType: "active" as const,
    question: {
      id: `q-${id}`,
      nodeCode,
      tier,
      prompt: { en: `Q ${id}`, bm: `S ${id}` },
      inputType: "mcq" as const,
      options: ["A", "B", "C", "D"],
      correctAnswer: "A",
      steps: { en: ["Step 1"], bm: ["Langkah 1"] },
    },
    childAnswer: isCorrect ? "A" : "B",
    isCorrect,
    gemsAwarded: isCorrect ? 5 : 0,
    scratchpadUsed: false,
    answeredAt,
  };
}

describe("Digital Report Card & Analytics", () => {
  it("estimates TP1 through TP6 accurately including HOTS gate for TP6", () => {
    expect(calculateEstimatedTp(null, { correct: 0, total: 0, pct: null })).toBe(0);
    expect(calculateEstimatedTp(35, { correct: 0, total: 0, pct: null })).toBe(1);
    expect(calculateEstimatedTp(50, { correct: 0, total: 0, pct: null })).toBe(2);
    expect(calculateEstimatedTp(65, { correct: 0, total: 0, pct: null })).toBe(3);
    expect(calculateEstimatedTp(75, { correct: 0, total: 0, pct: null })).toBe(4);
    // High overall without HOTS mastery stays TP5
    expect(calculateEstimatedTp(90, { correct: 0, total: 0, pct: null })).toBe(5);
    expect(calculateEstimatedTp(90, { correct: 1, total: 2, pct: 50 })).toBe(5);
    // High overall WITH HOTS >= 75% earns TP6
    expect(calculateEstimatedTp(90, { correct: 3, total: 4, pct: 75 })).toBe(6);
  });

  it("returns 7 rows for Year 1 and 8 rows for Year 5 with accurate tier percentages", () => {
    const drill: DailyDrillSession = {
      id: "d1",
      childId: "c1",
      drillDate: "2026-12-26",
      status: "completed",
      score: 3,
      totalQs: 4,
      starsEarned: 2,
      gemsEarned: 40,
      bonusAwarded: true,
      completedAt: "2026-12-26T10:00:00.000Z",
      retryItems: [],
      items: [
        makeAttempt("1", "Y5-2.1", "LOTS", true, "2026-12-26T10:00:00.000Z"),
        makeAttempt("2", "Y5-2.1", "MOTS", false, "2026-12-26T10:01:00.000Z"),
        makeAttempt("3", "Y5-2.2", "MOTS", true, "2026-12-26T10:02:00.000Z"),
        makeAttempt("4", "Y5-2.3", "HOTS", true, "2026-12-26T10:03:00.000Z"),
      ],
    };

    const y1Rows = buildChildReportCard(1, [], []);
    expect(y1Rows).toHaveLength(7);

    const y5Rows = buildChildReportCard(5, [drill], [
      {
        nodeCode: "Y5-2.1",
        consecutiveCorrect: 0,
        nextReviewDate: "2026-12-27",
        cleared: false,
        updatedAt: "2026-12-26T10:01:00.000Z",
      },
    ]);
    expect(y5Rows).toHaveLength(8);

    const unit2 = y5Rows.find((r) => r.unitCode === "Y5-2.0")!;
    expect(unit2.lots.pct).toBe(100);
    expect(unit2.mots.pct).toBe(50);
    expect(unit2.hots.pct).toBe(100);
    expect(unit2.overallPct).toBe(75);
    expect(unit2.estimatedTp).toBe(4);
    expect(unit2.activeMistakes).toEqual(["Y5-2.1"]);
  });

  it("orders recent missed questions newest first", () => {
    const drill: DailyDrillSession = {
      id: "d1",
      childId: "c1",
      drillDate: "2026-12-26",
      status: "completed",
      score: 1,
      totalQs: 3,
      starsEarned: 1,
      gemsEarned: 25,
      bonusAwarded: true,
      completedAt: null,
      retryItems: [],
      items: [
        makeAttempt("old", "Y5-1.1", "LOTS", false, "2026-12-26T09:00:00.000Z"),
        makeAttempt("ok", "Y5-1.2", "LOTS", true, "2026-12-26T09:05:00.000Z"),
        makeAttempt("new", "Y5-2.1", "MOTS", false, "2026-12-26T09:10:00.000Z"),
      ],
    };

    const missed = getRecentWrongAttempts([drill]);
    expect(missed).toHaveLength(2);
    expect(missed.map((m) => m.attemptId)).toEqual(["new", "old"]);
  });
});

describe("Real-World Rewards & Refund Logic", () => {
  const baseChild: ChildProfile = {
    id: "c1",
    displayName: "Naddine",
    schoolYear: 5,
    linkedToParent: true,
    activeNodes: [],
    completedNodes: [],
    dailyTarget: 10,
    gemsBalance: 80,
    starsTotal: 10,
    currentStreak: 3,
    longestStreak: 5,
    lastDrillDate: null,
  };

  const activeReward: RewardItem = {
    id: "r1",
    title: { en: "Pick Dinner", bm: "Pilih Makan Malam" },
    description: { en: "", bm: "" },
    gemCost: 50,
    isActive: true,
  };

  const expensiveReward: RewardItem = {
    ...activeReward,
    id: "r2",
    gemCost: 120,
  };

  const hiddenReward: RewardItem = {
    ...activeReward,
    id: "r3",
    isActive: false,
  };

  it("blocks insufficient gems and inactive rewards", () => {
    expect(requestRewardRedemption(baseChild, expensiveReward)).toEqual({
      ok: false,
      reason: "insufficient_gems",
    });
    expect(requestRewardRedemption(baseChild, hiddenReward)).toEqual({
      ok: false,
      reason: "inactive",
    });
    expect(requestRewardRedemption(baseChild, undefined)).toEqual({
      ok: false,
      reason: "not_found",
    });
  });

  it("reserves gems immediately, approves without refund, and rejects with exact refund once", () => {
    const req = requestRewardRedemption(baseChild, activeReward);
    expect(req.ok).toBe(true);
    if (!req.ok) return;

    expect(req.nextChild.gemsBalance).toBe(30);
    expect(req.redemption.status).toBe("pending");
    expect(req.redemption.gemCostSnapshot).toBe(50);

    // Approve keeps gems spent
    const approved = resolveRewardRedemption(req.redemption, req.nextChild, "approved");
    expect(approved.ok).toBe(true);
    if (!approved.ok) return;
    expect(approved.nextChild.gemsBalance).toBe(30);
    expect(approved.nextRedemption.status).toBe("approved");

    // Second resolve attempt is blocked
    expect(
      resolveRewardRedemption(approved.nextRedemption, approved.nextChild, "rejected")
    ).toEqual({ ok: false, reason: "already_resolved" });

    // Reject refunds exact snapshot amount
    const rejected = resolveRewardRedemption(req.redemption, req.nextChild, "rejected");
    expect(rejected.ok).toBe(true);
    if (!rejected.ok) return;
    expect(rejected.nextChild.gemsBalance).toBe(80);
    expect(rejected.nextRedemption.status).toBe("rejected");
  });
});
