import { describe, expect, it } from "vitest";
import { buildDailyDrill } from "@/lib/drill-queue/builder";
import {
  getDueMistakes,
  updateMistakeQueue,
} from "@/lib/drill-queue/spaced-repetition";
import {
  addDaysToDateKey,
  calculateStars,
  calculateStreakUpdate,
} from "@/lib/drill-queue/scoring";
import type { MistakeQueueItem } from "@/types";

describe("Smart Daily Queue (60/20/20)", () => {
  it("composes an exact 6 / 2 / 2 split when mistakes and completed units exist", () => {
    const mistakes: MistakeQueueItem[] = [
      {
        nodeCode: "Y5-2.1",
        consecutiveCorrect: 0,
        nextReviewDate: "2026-12-25",
        cleared: false,
        updatedAt: "2026-12-24T00:00:00.000Z",
      },
      {
        nodeCode: "Y5-3.1",
        consecutiveCorrect: 1,
        nextReviewDate: "2026-12-26",
        cleared: false,
        updatedAt: "2026-12-23T00:00:00.000Z",
      },
    ];

    const session = buildDailyDrill({
      childId: "child-1",
      schoolYear: 5,
      activeNodes: ["Y5-2.2", "Y5-2.3"],
      completedNodes: ["Y5-1.1", "Y5-1.6"],
      mistakeQueue: mistakes,
      drillDate: "2026-12-26",
      totalQs: 10,
    });

    expect(session.items).toHaveLength(10);
    expect(session.items.filter((i) => i.slotType === "active")).toHaveLength(6);
    expect(session.items.filter((i) => i.slotType === "mistake")).toHaveLength(2);
    expect(session.items.filter((i) => i.slotType === "spiral")).toHaveLength(2);
    expect(session.items[0].question.tier).toBe("LOTS");
  });

  it("applies Day-1 fallback to fill all 10 slots with active topics", () => {
    const session = buildDailyDrill({
      childId: "child-1",
      schoolYear: 1,
      activeNodes: ["Y1-1.1", "Y1-2.1"],
      completedNodes: [],
      mistakeQueue: [],
      drillDate: "2026-12-26",
      totalQs: 10,
    });

    expect(session.items).toHaveLength(10);
    expect(session.items.filter((i) => i.slotType === "active")).toHaveLength(10);
    expect(session.items.filter((i) => i.slotType === "mistake")).toHaveLength(0);
    expect(session.items.filter((i) => i.slotType === "spiral")).toHaveLength(0);
    expect(session.items[0].question.tier).toBe("LOTS");
  });
});

describe("Spaced Repetition Mistake Queue", () => {
  it("tracks wrong -> +1d, 1st right -> +3d, 2nd right -> cleared, wrong resets", () => {
    const day1 = "2026-12-26";
    let queue: MistakeQueueItem[] = [];

    // Miss Y5-2.1 on day1 -> due +1 day
    queue = updateMistakeQueue(queue, "Y5-2.1", false, day1);
    expect(queue).toHaveLength(1);
    expect(queue[0].consecutiveCorrect).toBe(0);
    expect(queue[0].nextReviewDate).toBe(addDaysToDateKey(day1, 1));
    expect(queue[0].cleared).toBe(false);

    // 1st correct on day2 -> due +3 days, still not cleared
    const day2 = addDaysToDateKey(day1, 1);
    expect(getDueMistakes(queue, day2)).toHaveLength(1);
    queue = updateMistakeQueue(queue, "Y5-2.1", true, day2);
    expect(queue[0].consecutiveCorrect).toBe(1);
    expect(queue[0].nextReviewDate).toBe(addDaysToDateKey(day2, 3));
    expect(queue[0].cleared).toBe(false);
    expect(getDueMistakes(queue, day2)).toHaveLength(0);

    // Wrong again resets streak back to 0 and +1d
    const day5 = addDaysToDateKey(day2, 3);
    queue = updateMistakeQueue(queue, "Y5-2.1", false, day5);
    expect(queue[0].consecutiveCorrect).toBe(0);
    expect(queue[0].nextReviewDate).toBe(addDaysToDateKey(day5, 1));
    expect(queue[0].cleared).toBe(false);

    // 2 consecutive right clears the mistake
    const day6 = addDaysToDateKey(day5, 1);
    queue = updateMistakeQueue(queue, "Y5-2.1", true, day6);
    expect(queue[0].cleared).toBe(false);
    const day9 = addDaysToDateKey(day6, 3);
    queue = updateMistakeQueue(queue, "Y5-2.1", true, day9);
    expect(queue[0].consecutiveCorrect).toBe(2);
    expect(queue[0].cleared).toBe(true);
    expect(getDueMistakes(queue, addDaysToDateKey(day9, 30))).toHaveLength(0);
  });
});

describe("Scoring & Streaks", () => {
  it("calculates stars accurately", () => {
    expect(calculateStars(10, 10)).toBe(3);
    expect(calculateStars(9, 10)).toBe(3);
    expect(calculateStars(6, 10)).toBe(2);
    expect(calculateStars(5, 10)).toBe(1);
  });

  it("handles consecutive day, same day, and missed day streak updates", () => {
    expect(calculateStreakUpdate("2026-12-25", "2026-12-26", 4, 7)).toEqual({
      currentStreak: 5,
      longestStreak: 7,
      lastDrillDate: "2026-12-26",
    });

    expect(calculateStreakUpdate("2026-12-26", "2026-12-26", 5, 7)).toEqual({
      currentStreak: 5,
      longestStreak: 7,
      lastDrillDate: "2026-12-26",
    });

    expect(calculateStreakUpdate("2026-12-20", "2026-12-26", 5, 7)).toEqual({
      currentStreak: 1,
      longestStreak: 7,
      lastDrillDate: "2026-12-26",
    });
  });
});
