import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, isLeapYear, makeQuestionId, pick, randInt } from "../utils";

export function generateYear5Unit4(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y5-4.1: Duration (days & hours, or February leap year awareness)
  if (nodeCode === "Y5-4.1") {
    if (tier === "HOTS" || randInt(0, 1) === 1) {
      const year = pick([2024, 2025, 2026, 2028]);
      const leap = isLeapYear(year);
      const febDays = leap ? 29 : 28;
      const startDay = randInt(20, 25);
      const endMar = randInt(3, 10);
      const duration = febDays - startDay + endMar + 1;
      const correct = `${duration} days`;
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `A camp runs from ${startDay} February ${year} to ${endMar} March ${year} (inclusive). How many days long is the camp?`,
          bm: `Satu kem berlangsung dari ${startDay} Februari ${year} hingga ${endMar} Mac ${year} (termasuk hari mula dan akhir). Berapa harikah tempoh kem itu?`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [`${duration - 1} days`, `${duration + 1} days`, `${duration + 2} days`],
          (i) => `${duration + i + 2} days`
        ),
        correctAnswer: correct,
        steps: {
          en: [
            `${year} is ${leap ? "a leap year (Feb has 29 days)" : "not a leap year (Feb has 28 days)"}.`,
            `Days in Feb: ${febDays} - ${startDay} + 1 = ${febDays - startDay + 1} days.`,
            `Add ${endMar} days in March = ${duration} days.`,
          ],
          bm: [
            `Tahun ${year} ialah ${leap ? "tahun lompat (Feb ada 29 hari)" : "bukan tahun lompat (Feb ada 28 hari)"}.`,
            `Hari dalam Feb: ${febDays} - ${startDay} + 1 = ${febDays - startDay + 1} hari.`,
            `Tambah ${endMar} hari dalam Mac = ${duration} hari.`,
          ],
        },
      };
    }

    const startDay = randInt(1, 5);
    const daysLater = randInt(1, 4);
    const startH = randInt(8, 12);
    const endH = startH + randInt(2, 6);
    const hours = endH - startH;
    const correct = `${daysLater} days ${hours} hours`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `A trip starts on Day ${startDay} at ${startH}:00 and ends on Day ${startDay + daysLater} at ${endH}:00. What is the duration?`,
        bm: `Satu perjalanan bermula pada Hari ${startDay} jam ${startH}:00 dan tamat pada Hari ${startDay + daysLater} jam ${endH}:00. Apakah tempoh masanya?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [
          `${daysLater + 1} days ${hours} hours`,
          `${daysLater} days ${hours + 1} hours`,
          `${Math.max(1, daysLater - 1)} days ${hours} hours`,
        ],
        (i) => `${daysLater} days ${hours + i + 1} hours`
      ),
      correctAnswer: correct,
      steps: {
        en: [`Days: ${startDay + daysLater} - ${startDay} = ${daysLater} days.`, `Hours: ${endH}:00 - ${startH}:00 = ${hours} hours.`],
        bm: [`Hari: ${startDay + daysLater} - ${startDay} = ${daysLater} hari.`, `Jam: ${endH}:00 - ${startH}:00 = ${hours} jam.`],
      },
    };
  }

  // Y5-4.2: Convert time units with fractions & decimals
  if (nodeCode === "Y5-4.2") {
    const conv = pick([
      { label: "1/2 hour", bmLabel: "1/2 jam", unit: "minutes", val: 30, factor: 60 },
      { label: "3/4 hour", bmLabel: "3/4 jam", unit: "minutes", val: 45, factor: 60 },
      { label: "1 1/4 hours", bmLabel: "1 1/4 jam", unit: "minutes", val: 75, factor: 60 },
      { label: "1.5 days", bmLabel: "1.5 hari", unit: "hours", val: 36, factor: 24 },
      { label: "2.5 years", bmLabel: "2.5 tahun", unit: "months", val: 30, factor: 12 },
      { label: "1 1/2 decades", bmLabel: "1 1/2 dekad", unit: "years", val: 15, factor: 10 },
      { label: "0.75 century", bmLabel: "0.75 abad", unit: "years", val: 75, factor: 100 },
      { label: "1.2 centuries", bmLabel: "1.2 abad", unit: "decades", val: 12, factor: 10 },
    ]);
    const correct = `${conv.val} ${conv.unit}`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Convert ${conv.label} into ${conv.unit}.`,
        bm: `Tukar ${conv.bmLabel} kepada ${conv.unit === "minutes" ? "minit" : conv.unit === "hours" ? "jam" : conv.unit === "months" ? "bulan" : conv.unit === "decades" ? "dekad" : "tahun"}.`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [
          `${conv.val + 10} ${conv.unit}`,
          `${Math.max(1, conv.val - 5)} ${conv.unit}`,
          `${conv.val + 5} ${conv.unit}`,
        ],
        (i) => `${conv.val + i * 2} ${conv.unit}`
      ),
      correctAnswer: correct,
      steps: {
        en: [`Use conversion factor × ${conv.factor}.`, `${conv.label} = ${correct}.`],
        bm: [`Gunakan faktor penukaran × ${conv.factor}.`, `${conv.bmLabel} = ${correct}.`],
      },
    };
  }

  // Y5-4.3 & Y5-4.4: Add / subtract time
  const h1 = randInt(1, 5);
  const m1 = pick([15, 30, 45]);
  const h2 = randInt(1, 4);
  const m2 = pick([30, 45]);
  const totalMins = (h1 + h2) * 60 + m1 + m2;
  const ansH = Math.floor(totalMins / 60);
  const ansM = totalMins % 60;
  const correct = `${ansH} h ${ansM} min`;
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `Calculate: ${h1} h ${m1} min + ${h2} h ${m2} min`,
      bm: `Kira: ${h1} jam ${m1} min + ${h2} jam ${m2} min`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [`${h1 + h2} h ${m1 + m2} min`, `${ansH + 1} h ${ansM} min`, `${Math.max(1, ansH - 1)} h ${ansM} min`],
      (i) => `${ansH} h ${(ansM + i * 15) % 60} min`
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `Add minutes: ${m1} + ${m2} = ${m1 + m2} min (${Math.floor((m1 + m2) / 60)} h ${(m1 + m2) % 60} min).`,
        `Add hours: ${h1} + ${h2} + ${Math.floor((m1 + m2) / 60)} = ${ansH} h.`,
        `Final answer: ${correct}.`,
      ],
      bm: [
        `Tambah minit: ${m1} + ${m2} = ${m1 + m2} min (${Math.floor((m1 + m2) / 60)} jam ${(m1 + m2) % 60} min).`,
        `Tambah jam: ${h1} + ${h2} + ${Math.floor((m1 + m2) / 60)} = ${ansH} jam.`,
        `Jawapan akhir: ${correct}.`,
      ],
    },
  };
}
