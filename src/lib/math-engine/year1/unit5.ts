import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, makeQuestionId, randInt } from "../utils";

const DAYS = [
  { en: "Monday", bm: "Isnin" },
  { en: "Tuesday", bm: "Selasa" },
  { en: "Wednesday", bm: "Rabu" },
  { en: "Thursday", bm: "Khamis" },
  { en: "Friday", bm: "Jumaat" },
  { en: "Saturday", bm: "Sabtu" },
  { en: "Sunday", bm: "Ahad" },
] as const;

const MONTHS = [
  { en: "January", bm: "Januari" },
  { en: "February", bm: "Februari" },
  { en: "March", bm: "Mac" },
  { en: "April", bm: "April" },
  { en: "May", bm: "Mei" },
  { en: "June", bm: "Jun" },
  { en: "July", bm: "Julai" },
  { en: "August", bm: "Ogos" },
  { en: "September", bm: "September" },
  { en: "October", bm: "Oktober" },
  { en: "November", bm: "November" },
  { en: "December", bm: "Disember" },
] as const;

export function generateYear1Unit5(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y1-5.1: Days of week & months of year
  if (nodeCode === "Y1-5.1") {
    if (tier === "LOTS" || randInt(0, 1) === 0) {
      const idx = randInt(0, 6);
      const isAfter = randInt(0, 1) === 0;
      const targetIdx = isAfter ? (idx + 1) % 7 : (idx + 6) % 7;
      const correct = `${DAYS[targetIdx].en} / ${DAYS[targetIdx].bm}`;
      const distractors = DAYS.filter((_, i) => i !== targetIdx)
        .slice(0, 3)
        .map((d) => `${d.en} / ${d.bm}`);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: isAfter
            ? `What day comes right AFTER ${DAYS[idx].en}?`
            : `What day comes right BEFORE ${DAYS[idx].en}?`,
          bm: isAfter
            ? `Hari apakah selepas hari ${DAYS[idx].bm}?`
            : `Hari apakah sebelum hari ${DAYS[idx].bm}?`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(correct, distractors, (i) => `${DAYS[i % 7].en}`),
        correctAnswer: correct,
        steps: {
          en: [
            `Order of days: Mon, Tue, Wed, Thu, Fri, Sat, Sun.`,
            `So the answer is ${DAYS[targetIdx].en}.`,
          ],
          bm: [
            `Susunan hari: Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu, Ahad.`,
            `Jadi jawapannya ialah ${DAYS[targetIdx].bm}.`,
          ],
        },
      };
    }

    const idx = randInt(0, 10);
    const targetIdx = idx + 1;
    const correct = `${MONTHS[targetIdx].en} / ${MONTHS[targetIdx].bm}`;
    const distractors = MONTHS.filter((_, i) => i !== targetIdx)
      .slice(0, 3)
      .map((m) => `${m.en} / ${m.bm}`);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Which month comes right after ${MONTHS[idx].en}?`,
        bm: `Bulan apakah selepas bulan ${MONTHS[idx].bm}?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(correct, distractors, (i) => `${MONTHS[i % 12].en}`),
      correctAnswer: correct,
      steps: {
        en: [`Count through the 12 months in order. After ${MONTHS[idx].en} is ${MONTHS[targetIdx].en}.`],
        bm: [`Sebut 12 bulan mengikut tertib. Selepas ${MONTHS[idx].bm} ialah ${MONTHS[targetIdx].bm}.`],
      },
    };
  }

  // Y1-5.2: Analog clock in hours only
  const hour = randInt(1, 12);
  const correct = `${hour} o'clock`;
  const wrapHour = (h: number) => ((h - 1 + 12) % 12) + 1;
  const distractors = [
    `${wrapHour(hour + 1)} o'clock`,
    `${wrapHour(hour - 1)} o'clock`,
    `${wrapHour(hour + 6)} o'clock`,
  ];
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: "Look at the clock. What time is it?",
      bm: "Lihat jam ini. Pukul berapakah sekarang?",
    },
    inputType: "mcq",
    options: buildUniqueOptions(correct, distractors, (i) => `${wrapHour(hour + i)} o'clock`),
    correctAnswer: correct,
    steps: {
      en: [
        `The long hand points to 12 (on the hour).`,
        `The short hand points to ${hour}. So it is ${hour} o'clock.`,
      ],
      bm: [
        `Jarum panjang menunjuk ke 12 (tepat jam).`,
        `Jarum pendek menunjuk ke ${hour}. Jadi sekarang pukul ${hour}.`,
      ],
    },
    visual: {
      type: "clock_hours",
      data: { hour },
    },
  };
}
