import type { DifficultyTier, GeneratedQuestion } from "@/types";
import {
  buildUniqueOptions,
  makeQuestionId,
  pick,
  randInt,
} from "../utils";

const WORDS_EN: readonly string[] = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
  "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
  "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];

const WORDS_BM: readonly string[] = [
  "sifar", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "lapan",
  "sembilan", "sepuluh", "sebelas", "dua belas", "tiga belas", "empat belas",
  "lima belas", "enam belas", "tujuh belas", "lapan belas", "sembilan belas",
  "dua puluh",
];

const ORDINALS_EN: readonly string[] = [
  "first (1st)", "second (2nd)", "third (3rd)", "fourth (4th)", "fifth (5th)",
  "sixth (6th)", "seventh (7th)", "eighth (8th)", "ninth (9th)", "tenth (10th)",
];

const ORDINALS_BM: readonly string[] = [
  "pertama (ke-1)", "kedua (ke-2)", "ketiga (ke-3)", "keempat (ke-4)",
  "kelima (ke-5)", "keenam (ke-6)", "ketujuh (ke-7)", "kelapan (ke-8)",
  "kesembilan (ke-9)", "kesepuluh (ke-10)",
];

export function generateYear1Unit1(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  if (nodeCode === "Y1-1.2") {
    if (tier === "HOTS" || randInt(0, 1) === 1) {
      const idx = randInt(0, 9);
      const pos = idx + 1;
      const correct = String(pos);
      const distractors = [
        String(Math.max(1, pos - 1)),
        String(Math.min(10, pos + 1)),
        String(Math.max(1, pos + 2 > 10 ? pos - 2 : pos + 2)),
      ];
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `Ali stands in the ${ORDINALS_EN[idx]} place in a line. What position number is that?`,
          bm: `Ali beratur di tempat ${ORDINALS_BM[idx]}. Apakah nombor kedudukan itu?`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(correct, distractors, (a) => String(((pos + a) % 10) + 1)),
        correctAnswer: correct,
        steps: {
          en: [
            `Ordinal numbers show order in a line.`,
            `${ORDINALS_EN[idx]} means position number ${pos}.`,
          ],
          bm: [
            `Nombor tertib menunjukkan susunan dalam barisan.`,
            `${ORDINALS_BM[idx]} bermaksud kedudukan nombor ${pos}.`,
          ],
        },
      };
    }

    const n = tier === "LOTS" ? randInt(1, 10) : randInt(11, 20);
    const correct = String(n);
    const distractors = [
      String(Math.max(0, n - 1)),
      String(Math.min(20, n + 1)),
      String(n >= 10 ? n - 10 : n + 10),
    ];
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Write the number word "${WORDS_EN[n]}" as a numeral.`,
        bm: `Tulis perkataan nombor "${WORDS_BM[n]}" dalam bentuk angka.`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(correct, distractors, (a) => String(Math.min(20, n + a))),
      correctAnswer: correct,
      steps: {
        en: [`Count and match the word "${WORDS_EN[n]}" to its numeral.`, `The numeral is ${n}.`],
        bm: [`Padankan perkataan "${WORDS_BM[n]}" dengan angkanya.`, `Angkanya ialah ${n}.`],
      },
    };
  }

  if (nodeCode === "Y1-1.3") {
    const whole = tier === "LOTS" ? randInt(5, 10) : randInt(11, 18);
    const left = randInt(1, whole - 1);
    const right = whole - left;
    const missing = pick(["whole", "left", "right"] as const);
    const answerNum = missing === "whole" ? whole : missing === "left" ? left : right;
    const correct = String(answerNum);
    const distractors = [
      String(Math.max(0, answerNum - 1)),
      String(Math.min(18, answerNum + 1)),
      String(missing === "whole" ? Math.max(0, left - right) : Math.min(18, whole + (missing === "left" ? right : left))),
    ];
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en:
          missing === "whole"
            ? `Look at the number bond. ${left} and ${right} make what number?`
            : `Look at the number bond. Find the missing part to make ${whole}.`,
        bm:
          missing === "whole"
            ? `Lihat ikatan nombor ini. ${left} dan ${right} menjadi nombor berapa?`
            : `Lihat ikatan nombor ini. Cari nombor yang tertinggal untuk melengkapkan ${whole}.`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(correct, distractors, (a) => String(Math.max(0, (answerNum + a) % 19))),
      correctAnswer: correct,
      steps: {
        en:
          missing === "whole"
            ? [`Add the two parts together: ${left} + ${right} = ${whole}.`]
            : [
                `The whole is ${whole} and one part is ${missing === "left" ? right : left}.`,
                `Subtract to find the missing part: ${whole} - ${missing === "left" ? right : left} = ${answerNum}.`,
              ],
        bm:
          missing === "whole"
            ? [`Tambah dua bahagian: ${left} + ${right} = ${whole}.`]
            : [
                `Nombor keseluruhan ialah ${whole} dan satu bahagian ialah ${missing === "left" ? right : left}.`,
                `Tolak untuk cari bahagian yang hilang: ${whole} - ${missing === "left" ? right : left} = ${answerNum}.`,
              ],
      },
      visual: {
        type: "number_bond",
        data: { whole, left, right, missing },
      },
    };
  }

  // Y1-1.1: Whole numbers 0-100 (tens & ones, before/after, compare)
  if (tier === "LOTS") {
    const a = randInt(10, 89);
    const b = a + randInt(2, 10);
    const askLarger = randInt(0, 1) === 0;
    const correct = String(askLarger ? b : a);
    const distractors = [
      String(askLarger ? a : b),
      String(Math.min(100, b + 1)),
      String(Math.max(0, a - 1)),
    ];
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: askLarger
          ? `Which number is larger: ${a} or ${b}?`
          : `Which number is smaller: ${a} or ${b}?`,
        bm: askLarger
          ? `Nombor manakah lebih besar: ${a} atau ${b}?`
          : `Nombor manakah lebih kecil: ${a} atau ${b}?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(correct, distractors, (i) => String(Math.min(100, b + i + 1))),
      correctAnswer: correct,
      steps: {
        en: [
          `Compare the tens digit first, then the ones digit.`,
          `${a} is smaller than ${b}, so the answer is ${correct}.`,
        ],
        bm: [
          `Bandingkan digit puluh dahulu, kemudian digit sa.`,
          `${a} lebih kecil daripada ${b}, jadi jawapannya ialah ${correct}.`,
        ],
      },
    };
  }

  const tens = randInt(1, 9);
  const ones = randInt(1, 9);
  const value = tens * 10 + ones;
  const correct = String(value);
  const distractors = [
    String(ones * 10 + tens),
    String(tens + ones),
    String(Math.min(100, value + 10)),
  ];
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `What number has ${tens} tens and ${ones} ones?`,
      bm: `Apakah nombor yang ada ${tens} puluh dan ${ones} sa?`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(correct, distractors, (i) => String(Math.max(0, value + i * 2))),
    correctAnswer: correct,
    steps: {
      en: [
        `${tens} tens = ${tens * 10}.`,
        `${ones} ones = ${ones}.`,
        `Put them together: ${tens * 10} + ${ones} = ${value}.`,
      ],
      bm: [
        `${tens} puluh = ${tens * 10}.`,
        `${ones} sa = ${ones}.`,
        `Gabungkan: ${tens * 10} + ${ones} = ${value}.`,
      ],
    },
  };
}
