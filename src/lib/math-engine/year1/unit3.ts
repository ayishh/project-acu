import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, formatRM, makeQuestionId, pick, randInt } from "../utils";

interface MoneyItem {
  kind: "coin" | "note";
  label: string;
  valueSen: number;
}

const COINS: readonly MoneyItem[] = [
  { kind: "coin", label: "5 sen", valueSen: 5 },
  { kind: "coin", label: "10 sen", valueSen: 10 },
  { kind: "coin", label: "20 sen", valueSen: 20 },
  { kind: "coin", label: "50 sen", valueSen: 50 },
];

const NOTES: readonly MoneyItem[] = [
  { kind: "note", label: "RM1", valueSen: 100 },
  { kind: "note", label: "RM5", valueSen: 500 },
  { kind: "note", label: "RM10", valueSen: 1000 },
];

export function generateYear1Unit3(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  if (nodeCode === "Y1-3.2") {
    if (tier === "HOTS" && randInt(0, 1) === 0) {
      const scenario = pick([
        {
          en: "Which item is a NEED for school?",
          bm: "Barang manakah ialah KEPERLUAN untuk sekolah?",
          correct: "School uniform / Pakaian sekolah",
          wrong: ["Toy robot / Robot mainan", "Sticker pack / Pek pelekat", "Extra candy / Gula-gula ekstra"],
        },
        {
          en: "Which item is a WANT, not a basic need?",
          bm: "Barang manakah ialah KEHENDAK, bukan keperluan asas?",
          correct: "Video game / Permainan video",
          wrong: ["Clean water / Air bersih", "Rice meal / Nasi", "School shoes / Kasut sekolah"],
        },
      ]);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: { en: scenario.en, bm: scenario.bm },
        inputType: "mcq",
        options: buildUniqueOptions(scenario.correct, scenario.wrong, (i) => `Option ${i}`),
        correctAnswer: scenario.correct,
        steps: {
          en: [`Needs keep us safe, healthy, and ready to learn. Wants are extra things we wish to have.`],
          bm: [`Keperluan menjaga kesihatan dan pembelajaran. Kehendak ialah barang tambahan.`],
        },
      };
    }

    const coin = pick([10, 20, 50] as const);
    const target = coin === 50 ? 100 : pick([100, 200] as const);
    const count = target / coin;
    const correct = `${count}`;
    const targetLabel = formatRM(target, false);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `How many ${coin} sen coins equal ${targetLabel}?`,
        bm: `Berapa keping syiling ${coin} sen sama nilai dengan ${targetLabel}?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [String(count + 1), String(Math.max(1, count - 1)), String(count + 2)],
        (i) => String(count + i + 2)
      ),
      correctAnswer: correct,
      steps: {
        en: [`${targetLabel} = ${target} sen.`, `${target} sen ÷ ${coin} sen = ${count} coins.`],
        bm: [`${targetLabel} = ${target} sen.`, `${target} sen ÷ ${coin} sen = ${count} keping syiling.`],
      },
    };
  }

  // Y1-3.1: Count coins & notes up to RM10
  const useNotes = tier !== "LOTS" && randInt(0, 1) === 1;
  if (useNotes) {
    const items: MoneyItem[] = pick([
      [NOTES[0], NOTES[0], NOTES[1]],
      [NOTES[1], NOTES[0], NOTES[0], NOTES[0]],
      [NOTES[0], NOTES[0], NOTES[0], NOTES[0]],
      [NOTES[1], NOTES[1]],
      [NOTES[2]],
      [NOTES[1], NOTES[0]],
    ]);
    const totalSen = items.reduce((acc, item) => acc + item.valueSen, 0);
    const correct = formatRM(totalSen, false);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: "How much money is shown?",
        bm: "Berapakah jumlah wang yang ditunjukkan?",
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [
          formatRM(Math.min(1000, totalSen + 100), false),
          formatRM(Math.max(100, totalSen - 100), false),
          formatRM(Math.max(100, totalSen - 200), false),
        ],
        (i) => formatRM(totalSen + (i + 1) * 100, false)
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Add each note: ${items.map((x) => x.label).join(" + ")}.`,
          `Total = ${correct}.`,
        ],
        bm: [
          `Tambah setiap wang kertas: ${items.map((x) => x.label).join(" + ")}.`,
          `Jumlah = ${correct}.`,
        ],
      },
      visual: {
        type: "coins_notes",
        data: { items },
      },
    };
  }

  const count = tier === "LOTS" ? 2 : 3;
  const items: MoneyItem[] = Array.from({ length: count }, () => pick(COINS));
  const totalSen = items.reduce((acc, item) => acc + item.valueSen, 0);
  const correct = totalSen >= 100 ? formatRM(totalSen, true) : `${totalSen} sen`;
  const fmt = (s: number) => (s >= 100 ? formatRM(s, true) : `${s} sen`);
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: "Add up the coins shown.",
      bm: "Kira jumlah syiling yang ditunjukkan.",
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [fmt(totalSen + 10), fmt(Math.max(5, totalSen - 10)), fmt(totalSen + 20)],
      (i) => fmt(totalSen + i * 5)
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `Add the coin values: ${items.map((x) => x.label).join(" + ")}.`,
        `Total = ${correct}.`,
      ],
      bm: [
        `Tambah nilai syiling: ${items.map((x) => x.label).join(" + ")}.`,
        `Jumlah = ${correct}.`,
      ],
    },
    visual: {
      type: "coins_notes",
      data: { items },
    },
  };
}
