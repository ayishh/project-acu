import type {
  DailyDrillSession,
  DifficultyTier,
  DrillQuestionItem,
  MistakeQueueItem,
  SchoolYear,
} from "@/types";
import { generateQuestion, getKbatQuestion } from "@/lib/math-engine";
import { pick } from "@/lib/math-engine/utils";
import { getDueMistakes } from "./spaced-repetition";

let attemptCounter = 0;

function makeAttemptId(prefix: string): string {
  attemptCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${attemptCounter.toString(36)}-${Math.floor(
    Math.random() * 1e5
  ).toString(36)}`;
}

function buildActiveTiers(count: number): DifficultyTier[] {
  const lotsCount = Math.max(1, Math.round(count * 0.5));
  const hotsCount = Math.max(1, Math.round(count * 0.15));
  const motsCount = Math.max(0, count - lotsCount - hotsCount);

  const tiers: DifficultyTier[] = [
    ...Array.from({ length: lotsCount }, (): DifficultyTier => "LOTS"),
    ...Array.from({ length: motsCount }, (): DifficultyTier => "MOTS"),
    ...Array.from({ length: hotsCount }, (): DifficultyTier => "HOTS"),
  ];

  while (tiers.length < count) tiers.push("MOTS");
  return tiers.slice(0, count);
}

export interface BuildDailyDrillParams {
  childId: string;
  schoolYear: SchoolYear;
  activeNodes: string[];
  completedNodes: string[];
  mistakeQueue: MistakeQueueItem[];
  drillDate: string;
  totalQs?: number;
}

export function buildDailyDrill({
  childId,
  schoolYear,
  activeNodes,
  completedNodes,
  mistakeQueue,
  drillDate,
  totalQs = 10,
}: BuildDailyDrillParams): DailyDrillSession {
  const safeActive =
    activeNodes.length > 0
      ? activeNodes
      : schoolYear === 1
      ? ["Y1-1.1", "Y1-2.1"]
      : ["Y5-1.1", "Y5-2.1"];

  // 1. Mistake review slots (20% = 2 Qs)
  const targetMistakes = Math.round(totalQs * 0.2);
  const dueMistakes = getDueMistakes(mistakeQueue, drillDate).slice(
    0,
    targetMistakes
  );
  const mistakeItems: DrillQuestionItem[] = dueMistakes.map((entry) => ({
    attemptId: makeAttemptId("mst"),
    slotType: "mistake",
    question: generateQuestion(entry.nodeCode, "MOTS"),
    childAnswer: null,
    isCorrect: null,
    gemsAwarded: 0,
    scratchpadUsed: false,
    answeredAt: null,
  }));

  // 2. Spiral / Stretch slots (20% = 2 Qs when completedNodes exist; else Day-1 fallback)
  const spiralItems: DrillQuestionItem[] = [];
  if (completedNodes.length > 0 && totalQs >= 5) {
    spiralItems.push({
      attemptId: makeAttemptId("spr"),
      slotType: "spiral",
      question: generateQuestion(pick(completedNodes), "MOTS"),
      childAnswer: null,
      isCorrect: null,
      gemsAwarded: 0,
      scratchpadUsed: false,
      answeredAt: null,
    });
    spiralItems.push({
      attemptId: makeAttemptId("kbt"),
      slotType: "spiral",
      question: getKbatQuestion(schoolYear),
      childAnswer: null,
      isCorrect: null,
      gemsAwarded: 0,
      scratchpadUsed: false,
      answeredAt: null,
    });
  }

  // 3. Active topic slots (60% = 6 Qs + any unfilled fallback slots)
  const activeCount = Math.max(0, totalQs - mistakeItems.length - spiralItems.length);
  const activeTiers = buildActiveTiers(activeCount);
  const activeItems: DrillQuestionItem[] = activeTiers.map((tier, idx) => {
    const nodeCode = safeActive[idx % safeActive.length];
    return {
      attemptId: makeAttemptId("act"),
      slotType: "active",
      question: generateQuestion(nodeCode, tier),
      childAnswer: null,
      isCorrect: null,
      gemsAwarded: 0,
      scratchpadUsed: false,
      answeredAt: null,
    };
  });

  // 4. Gentle ordering: LOTS warm-up first, middle interleaved, HOTS near the end
  const all = [...activeItems, ...mistakeItems, ...spiralItems];
  const warmUpIdx = all.findIndex((item) => item.question.tier === "LOTS");
  const warmUp = warmUpIdx >= 0 ? all.splice(warmUpIdx, 1) : [];

  const hotsItems = all.filter((item) => item.question.tier === "HOTS");
  const midItems = all.filter((item) => item.question.tier !== "HOTS");

  const ordered = [...warmUp, ...midItems, ...hotsItems].slice(0, totalQs);

  return {
    id: `drill-${childId}-${drillDate}-${Date.now().toString(36)}`,
    childId,
    drillDate,
    status: "in_progress",
    items: ordered,
    retryItems: [],
    score: 0,
    totalQs: ordered.length,
    starsEarned: 0,
    gemsEarned: 0,
    bonusAwarded: false,
    completedAt: null,
  };
}

export function buildRetryVariation(
  nodeCode: string,
  tier: DifficultyTier
): DrillQuestionItem {
  return {
    attemptId: makeAttemptId("rty"),
    slotType: "retry",
    question: generateQuestion(nodeCode, tier),
    childAnswer: null,
    isCorrect: null,
    gemsAwarded: 0,
    scratchpadUsed: false,
    answeredAt: null,
  };
}
