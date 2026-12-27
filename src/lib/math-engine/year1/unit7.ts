import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, makeQuestionId, randInt } from "../utils";

export function generateYear1Unit7(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  const counts = [randInt(1, 6), randInt(1, 6), randInt(1, 6)];
  // Guarantee a unique maximum so "most" questions are never ambiguous
  const maxIdx = randInt(0, 2);
  counts[maxIdx] = Math.max(...counts) + 1;
  if (counts[maxIdx] > 6) {
    counts[maxIdx] = 6;
    for (let i = 0; i < 3; i += 1) {
      if (i !== maxIdx && counts[i] >= 6) counts[i] = 4;
    }
  }

  const rows = [
    { labelEn: "Apples", labelBm: "Epal", count: counts[0] },
    { labelEn: "Bananas", labelBm: "Pisang", count: counts[1] },
    { labelEn: "Oranges", labelBm: "Oren", count: counts[2] },
  ];

  const visual = {
    type: "pictograph" as const,
    data: {
      titleEn: "Fruits Liked (1 dot = 1 child)",
      titleBm: "Buah Kegemaran (1 titik = 1 murid)",
      rows,
    },
  };

  if (tier === "HOTS") {
    const total = counts[0] + counts[1] + counts[2];
    const correct = String(total);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: "Look at the pictograph. How many children voted in total?",
        bm: "Lihat piktograf ini. Berapakah jumlah semua murid yang mengundi?",
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [String(total - 1), String(total + 1), String(total + 2)],
        (i) => String(total + i + 2)
      ),
      correctAnswer: correct,
      steps: {
        en: [`Add all three rows: ${counts[0]} + ${counts[1]} + ${counts[2]} = ${total}.`],
        bm: [`Tambah ketiga-tiga baris: ${counts[0]} + ${counts[1]} + ${counts[2]} = ${total}.`],
      },
      visual,
    };
  }

  if (tier === "MOTS") {
    const most = rows[maxIdx];
    const correct = `${most.labelEn} / ${most.labelBm}`;
    const distractors = [
      ...rows.filter((_, i) => i !== maxIdx).map((r) => `${r.labelEn} / ${r.labelBm}`),
      "All equal / Semua sama",
    ];
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: "Look at the pictograph. Which fruit is liked by the MOST children?",
        bm: "Lihat piktograf ini. Buah manakah paling BANYAK disukai?",
      },
      inputType: "mcq",
      options: buildUniqueOptions(correct, distractors, (i) => `Fruit ${i}`),
      correctAnswer: correct,
      steps: {
        en: [
          `Compare counts: ${rows.map((r) => `${r.labelEn} (${r.count})`).join(", ")}.`,
          `${most.labelEn} has the most with ${most.count}.`,
        ],
        bm: [
          `Bandingkan bilangan: ${rows.map((r) => `${r.labelBm} (${r.count})`).join(", ")}.`,
          `${most.labelBm} paling banyak iaitu ${most.count}.`,
        ],
      },
      visual,
    };
  }

  const target = rows[randInt(0, 2)];
  const correct = String(target.count);
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `Look at the pictograph. How many children like ${target.labelEn.toLowerCase()}?`,
      bm: `Lihat piktograf ini. Berapa orang murid suka ${target.labelBm.toLowerCase()}?`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [String(Math.max(1, target.count - 1)), String(target.count + 1), String(target.count + 2)],
      (i) => String(target.count + i + 2)
    ),
    correctAnswer: correct,
    steps: {
      en: [`Count the dots in the ${target.labelEn} row. There are ${target.count}.`],
      bm: [`Kira titik dalam baris ${target.labelBm}. Bilangannya ialah ${target.count}.`],
    },
    visual,
  };
}
