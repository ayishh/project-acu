import type {
  BilingualText,
  DailyDrillSession,
  DifficultyTier,
  MistakeQueueItem,
  SchoolYear,
} from "@/types";
import { getUnitsForYear } from "@/lib/syllabus/catalog";

export interface TierStat {
  correct: number;
  total: number;
  pct: number | null;
}

export interface UnitReportRow {
  unitCode: string;
  title: BilingualText;
  lots: TierStat;
  mots: TierStat;
  hots: TierStat;
  totalAttempts: number;
  overallPct: number | null;
  estimatedTp: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  activeMistakes: string[];
}

export interface MissedAttemptRecord {
  attemptId: string;
  drillDate: string;
  nodeCode: string;
  tier: DifficultyTier;
  prompt: BilingualText;
  childAnswer: string;
  correctAnswer: string;
  answeredAt: string;
}

function finalizeTier(correct: number, total: number): TierStat {
  return {
    correct,
    total,
    pct: total > 0 ? Math.round((correct / total) * 100) : null,
  };
}

export function calculateEstimatedTp(
  overallPct: number | null,
  hots: TierStat
): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  if (overallPct === null) return 0;
  if (overallPct < 40) return 1;
  if (overallPct < 55) return 2;
  if (overallPct < 70) return 3;
  if (overallPct < 80) return 4;
  if (overallPct >= 85 && hots.total > 0 && (hots.pct ?? 0) >= 75) {
    return 6;
  }
  return 5;
}

export function buildChildReportCard(
  schoolYear: SchoolYear,
  childDrills: DailyDrillSession[],
  mistakeQueue: MistakeQueueItem[]
): UnitReportRow[] {
  const units = getUnitsForYear(schoolYear);
  const allMainAnswered = childDrills.flatMap((drill) =>
    drill.items.filter((item) => item.childAnswer !== null)
  );

  return units.map((unit) => {
    const prefix = unit.code.replace(/\.0$/, ".");
    const unitItems = allMainAnswered.filter((item) =>
      item.question.nodeCode.startsWith(prefix)
    );

    const counts: Record<DifficultyTier, { correct: number; total: number }> = {
      LOTS: { correct: 0, total: 0 },
      MOTS: { correct: 0, total: 0 },
      HOTS: { correct: 0, total: 0 },
    };

    for (const item of unitItems) {
      const bucket = counts[item.question.tier];
      bucket.total += 1;
      if (item.isCorrect) bucket.correct += 1;
    }

    const lots = finalizeTier(counts.LOTS.correct, counts.LOTS.total);
    const mots = finalizeTier(counts.MOTS.correct, counts.MOTS.total);
    const hots = finalizeTier(counts.HOTS.correct, counts.HOTS.total);

    const totalAttempts = unitItems.length;
    const totalCorrect = lots.correct + mots.correct + hots.correct;
    const overallPct =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

    const activeMistakes = mistakeQueue
      .filter((m) => !m.cleared && m.nodeCode.startsWith(prefix))
      .map((m) => m.nodeCode);

    return {
      unitCode: unit.code,
      title: unit.title,
      lots,
      mots,
      hots,
      totalAttempts,
      overallPct,
      estimatedTp: calculateEstimatedTp(overallPct, hots),
      activeMistakes,
    };
  });
}

export function getRecentWrongAttempts(
  childDrills: DailyDrillSession[],
  limit = 15
): MissedAttemptRecord[] {
  const missed: MissedAttemptRecord[] = [];

  for (const drill of childDrills) {
    for (const item of drill.items) {
      if (item.childAnswer !== null && item.isCorrect === false) {
        missed.push({
          attemptId: item.attemptId,
          drillDate: drill.drillDate,
          nodeCode: item.question.nodeCode,
          tier: item.question.tier,
          prompt: item.question.prompt,
          childAnswer: item.childAnswer,
          correctAnswer: item.question.correctAnswer,
          answeredAt: item.answeredAt ?? drill.drillDate,
        });
      }
    }
  }

  return missed
    .sort((a, b) => b.answeredAt.localeCompare(a.answeredAt))
    .slice(0, limit);
}
