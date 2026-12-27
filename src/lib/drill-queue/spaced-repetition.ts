import type { MistakeQueueItem } from "@/types";
import { addDaysToDateKey } from "./scoring";

export function getDueMistakes(
  queue: MistakeQueueItem[],
  todayDate: string
): MistakeQueueItem[] {
  return queue
    .filter((item) => !item.cleared && item.nextReviewDate <= todayDate)
    .sort((a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate));
}

export function updateMistakeQueue(
  queue: MistakeQueueItem[],
  nodeCode: string,
  isCorrect: boolean,
  todayDate: string
): MistakeQueueItem[] {
  const nowIso = new Date().toISOString();
  const existingIdx = queue.findIndex((item) => item.nodeCode === nodeCode);

  if (!isCorrect) {
    const updatedItem: MistakeQueueItem = {
      nodeCode,
      consecutiveCorrect: 0,
      nextReviewDate: addDaysToDateKey(todayDate, 1),
      cleared: false,
      updatedAt: nowIso,
    };

    if (existingIdx === -1) {
      return [...queue, updatedItem];
    }

    return queue.map((item, idx) => (idx === existingIdx ? updatedItem : item));
  }

  // Correct answer
  if (existingIdx === -1 || queue[existingIdx].cleared) {
    return queue;
  }

  const current = queue[existingIdx];
  const updatedItem: MistakeQueueItem =
    current.consecutiveCorrect === 0
      ? {
          ...current,
          consecutiveCorrect: 1,
          nextReviewDate: addDaysToDateKey(todayDate, 3),
          cleared: false,
          updatedAt: nowIso,
        }
      : {
          ...current,
          consecutiveCorrect: 2,
          nextReviewDate: addDaysToDateKey(todayDate, 7),
          cleared: true,
          updatedAt: nowIso,
        };

  return queue.map((item, idx) => (idx === existingIdx ? updatedItem : item));
}
