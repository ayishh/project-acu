import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, makeQuestionId, pick, randInt } from "../utils";

export function generateYear1Unit2(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y1-2.1: Addition strictly within 30
  if (nodeCode === "Y1-2.1") {
    let a = 0;
    let b = 0;
    if (tier === "LOTS") {
      a = randInt(2, 19);
      const maxB = Math.min(9 - (a % 10), 30 - a);
      b = maxB >= 1 ? randInt(1, maxB) : randInt(1, 30 - a);
    } else {
      a = randInt(7, 21);
      b = randInt(4, 30 - a);
    }
    const sum = a + b;
    const isMissing = tier === "HOTS";
    const answerNum = isMissing ? b : sum;
    const correct = String(answerNum);
    const distractors = [
      String(Math.max(0, answerNum - 1)),
      String(Math.min(30, answerNum + 1)),
      String(Math.min(30, isMissing ? Math.max(0, sum - 2) : Math.max(0, sum + 2))),
    ];
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: isMissing ? `${a} + ? = ${sum}. Find the missing number.` : `What is ${a} + ${b}?`,
        bm: isMissing ? `${a} + ? = ${sum}. Cari nombor yang hilang.` : `Berapakah ${a} + ${b}?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(correct, distractors, (i) => String(Math.max(0, (answerNum + i) % 31))),
      correctAnswer: correct,
      steps: {
        en: isMissing
          ? [`Count up from ${a} to ${sum}, or subtract: ${sum} - ${a} = ${b}.`]
          : [`Start at ${a}.`, `Count on ${b} steps: ${a} + ${b} = ${sum}.`],
        bm: isMissing
          ? [`Bilang terus dari ${a} hingga ${sum}, atau tolak: ${sum} - ${a} = ${b}.`]
          : [`Mula dari ${a}.`, `Bilang terus ${b} langkah: ${a} + ${b} = ${sum}.`],
      },
    };
  }

  // Y1-2.2: Subtraction strictly within 30
  if (nodeCode === "Y1-2.2") {
    const a = tier === "LOTS" ? randInt(5, 19) : randInt(12, 30);
    const b = tier === "LOTS" ? randInt(1, Math.min(a % 10 || 4, a)) : randInt(3, a - 1);
    const diff = a - b;
    const correct = String(diff);
    const distractors = [
      String(Math.max(0, diff - 1)),
      String(Math.min(30, diff + 1)),
      String(Math.min(30, diff + 2)),
    ];
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `What is ${a} - ${b}?`,
        bm: `Berapakah ${a} - ${b}?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(correct, distractors, (i) => String(Math.max(0, (diff + i + 2) % 31))),
      correctAnswer: correct,
      steps: {
        en: [`Start at ${a}.`, `Count back ${b} steps: ${a} - ${b} = ${diff}.`],
        bm: [`Mula dari ${a}.`, `Bilang mengundur ${b} langkah: ${a} - ${b} = ${diff}.`],
      },
    };
  }

  // Y1-2.3: Mental arithmetic (<=18) & 1-step daily word problems (<=30)
  if (tier === "LOTS") {
    const a = randInt(2, 9);
    const b = randInt(2, 18 - a);
    const sum = a + b;
    const correct = String(sum);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Mental maths: ${a} + ${b} = ?`,
        bm: `Congak: ${a} + ${b} = ?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [String(sum - 1), String(sum + 1), String(sum + 2)],
        (i) => String(Math.max(0, sum - i - 1))
      ),
      correctAnswer: correct,
      steps: {
        en: [`Think: ${a} + ${b} = ${sum}.`],
        bm: [`Fikir cepat: ${a} + ${b} = ${sum}.`],
      },
    };
  }

  const item = pick([
    { en: "apples", bm: "epal" },
    { en: "pencils", bm: "pensel" },
    { en: "stickers", bm: "pelekat" },
    { en: "marbles", bm: "guli" },
  ]);
  const isAdd = randInt(0, 1) === 0;
  if (isAdd) {
    const a = randInt(6, 16);
    const b = randInt(3, 30 - a);
    const total = a + b;
    const correct = String(total);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Nora has ${a} ${item.en}. Her friend gives her ${b} more ${item.en}. How many ${item.en} does Nora have altogether?`,
        bm: `Nora ada ${a} ${item.bm}. Kawannya memberi ${b} lagi ${item.bm}. Berapakah jumlah ${item.bm} Nora sekarang?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [String(Math.abs(a - b)), String(total - 1), String(Math.min(30, total + 1))],
        (i) => String(Math.max(0, total - i - 1))
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Add the two groups: ${a} + ${b}.`,
          `${a} + ${b} = ${total} ${item.en}.`,
        ],
        bm: [
          `Tambah kedua-dua kumpulan: ${a} + ${b}.`,
          `${a} + ${b} = ${total} ${item.bm}.`,
        ],
      },
    };
  }

  const start = randInt(12, 28);
  const gave = randInt(3, start - 2);
  const left = start - gave;
  const correct = String(left);
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `Siti had ${start} ${item.en}. She gave ${gave} ${item.en} to her brother. How many ${item.en} are left?`,
      bm: `Siti ada ${start} ${item.bm}. Dia memberi ${gave} ${item.bm} kepada adiknya. Berapakah baki ${item.bm} yang tinggal?`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [String(Math.min(30, start + gave)), String(left + 1), String(Math.max(0, left - 1))],
      (i) => String(Math.max(0, left + i + 1))
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `Subtract the ${item.en} given away: ${start} - ${gave}.`,
        `${start} - ${gave} = ${left} ${item.en} left.`,
      ],
      bm: [
        `Tolak ${item.bm} yang diberi: ${start} - ${gave}.`,
        `${start} - ${gave} = ${left} ${item.bm} tinggal.`,
      ],
    },
  };
}
