import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, makeQuestionId, pick, randInt } from "../utils";

export function generateYear1Unit6(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y1-6.1: Non-standard units
  if (nodeCode === "Y1-6.1") {
    const unit = pick([
      { en: "paperclips", bm: "klip kertas" },
      { en: "blocks", bm: "bongkah" },
      { en: "hand spans", bm: "jengkal" },
    ]);
    const a = randInt(3, 7);
    const b = a + randInt(2, 5);
    const askDiff = tier !== "LOTS";
    if (askDiff) {
      const diff = b - a;
      const correct = `${diff} ${unit.en}`;
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `A pencil is ${b} ${unit.en} long. An eraser is ${a} ${unit.en} long. How many ${unit.en} longer is the pencil?`,
          bm: `Sebatang pensel panjangnya ${b} ${unit.bm}. Sebiji pemadam panjangnya ${a} ${unit.bm}. Berapa ${unit.bm} lebih panjangkah pensel itu?`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [`${a} ${unit.en}`, `${b} ${unit.en}`, `${a + b} ${unit.en}`],
          (i) => `${diff + i} ${unit.en}`
        ),
        correctAnswer: correct,
        steps: {
          en: [`Subtract the shorter length from the longer length: ${b} - ${a} = ${diff} ${unit.en}.`],
          bm: [`Tolak panjang objek pendek daripada yang panjang: ${b} - ${a} = ${diff} ${unit.bm}.`],
        },
      };
    }

    const correct = "Pencil / Pensel";
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `A pencil is ${b} ${unit.en} long. A crayon is ${a} ${unit.en} long. Which is longer?`,
        bm: `Sebatang pensel panjangnya ${b} ${unit.bm}. Sebatang krayon panjangnya ${a} ${unit.bm}. Manakah yang lebih panjang?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        ["Crayon / Krayon", "Both are equal / Sama panjang", "Cannot tell / Tidak pasti"],
        (i) => `Item ${i}`
      ),
      correctAnswer: correct,
      steps: {
        en: [`Compare ${b} and ${a}. Since ${b} > ${a}, the pencil is longer.`],
        bm: [`Bandingkan ${b} dan ${a}. Oleh sebab ${b} > ${a}, pensel lebih panjang.`],
      },
    };
  }

  // Y1-6.2: Measure length in centimetres (cm) on ruler
  const lengthCm = randInt(2, 14);
  const obj = pick([
    { en: "ribbon", bm: "reben" },
    { en: "crayon", bm: "krayon" },
    { en: "straw", bm: "penyedut" },
    { en: "pencil", bm: "pensel" },
  ]);
  const correct = `${lengthCm} cm`;
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `Look at the ruler. How long is the ${obj.en}?`,
      bm: `Lihat pembaris ini. Berapakah panjang ${obj.bm} itu?`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [`${lengthCm + 1} cm`, `${Math.max(1, lengthCm - 1)} cm`, `${Math.min(15, lengthCm + 2)} cm`],
      (i) => `${lengthCm + i + 1} cm`
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `The left end starts at 0 cm.`,
        `The right end stops at ${lengthCm} cm. So the length is ${lengthCm} cm.`,
      ],
      bm: [
        `Hujung kiri bermula pada 0 cm.`,
        `Hujung kanan berhenti pada ${lengthCm} cm. Jadi panjangnya ialah ${lengthCm} cm.`,
      ],
    },
    visual: {
      type: "cm_ruler",
      data: {
        lengthCm,
        maxCm: 15,
        labelEn: obj.en,
        labelBm: obj.bm,
      },
    },
  };
}
