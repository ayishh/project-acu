import type { DifficultyTier } from "@/types";

export const GEMS_BY_TIER: Record<DifficultyTier, number> = {
  LOTS: 5,
  MOTS: 10,
  HOTS: 15,
};

export const RETRY_RECOVERY_GEMS = 3;
export const DAILY_COMPLETION_BONUS = 20;

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + days));
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const day = String(utc.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function calculateStars(score: number, totalQs: number): 1 | 2 | 3 {
  if (totalQs <= 0) return 1;
  const ratio = score / totalQs;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

export function calculateStreakUpdate(
  lastDrillDate: string | null,
  todayDate: string,
  currentStreak: number,
  longestStreak: number
): { currentStreak: number; longestStreak: number; lastDrillDate: string } {
  if (lastDrillDate === todayDate) {
    return { currentStreak, longestStreak, lastDrillDate: todayDate };
  }

  const yesterday = addDaysToDateKey(todayDate, -1);
  const nextCurrent = lastDrillDate === yesterday ? currentStreak + 1 : 1;
  const nextLongest = Math.max(longestStreak, nextCurrent);

  return {
    currentStreak: nextCurrent,
    longestStreak: nextLongest,
    lastDrillDate: todayDate,
  };
}
