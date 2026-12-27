import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, makeQuestionId, pick, randInt } from "../utils";

const SLICE_SETS = [
  [40, 25, 20, 15],
  [50, 20, 20, 10],
  [35, 30, 20, 15],
  [45, 25, 20, 10],
] as const;

export function generateYear5Unit8(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y5-8.1: Pie chart interpretation
  if (nodeCode === "Y5-8.1") {
    const percents = pick(SLICE_SETS);
    const total = pick([40, 60, 80, 100, 200]);
    const labels = [
      { en: "Math", bm: "Matematik", color: "#6C63FF" },
      { en: "Science", bm: "Sains", color: "#38B2AC" },
      { en: "English", bm: "Bahasa Inggeris", color: "#8B84FF" },
      { en: "BM", bm: "BM", color: "#6B7280" },
    ];
    const slices = labels.map((l, idx) => ({
      labelEn: l.en,
      labelBm: l.bm,
      percent: percents[idx],
      color: l.color,
    }));
    const targetIdx = randInt(0, 3);
    const target = slices[targetIdx];
    const count = (total * target.percent) / 100;
    const correct = String(count);

    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `The pie chart shows favourite subjects of ${total} pupils. How many pupils chose ${target.labelEn}?`,
        bm: `Carta pai menunjukkan mata pelajaran kegemaran ${total} murid. Berapa murid memilih ${target.labelBm}?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [String(target.percent), String(count + 5), String(Math.max(1, count - 4))],
        (i) => String(count + i * 2)
      ),
      correctAnswer: correct,
      steps: {
        en: [`${target.labelEn} is ${target.percent}% of ${total}.`, `(${target.percent} / 100) × ${total} = ${correct} pupils.`],
        bm: [`${target.labelBm} ialah ${target.percent}% daripada ${total}.`, `(${target.percent} / 100) × ${total} = ${correct} orang murid.`],
      },
      visual: {
        type: "pie_chart",
        data: { total, slices },
      },
    };
  }

  // Y5-8.2 & Y5-8.3: Mode, Median, Mean, and Range (clean integer mean)
  const base = randInt(4, 10);
  // Construct 5 numbers with unique mode = base and exact sum divisible by 5
  const data = [base - 3, base, base, base + 1, base + 2];
  const sorted = [...data].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / sorted.length;
  const median = sorted[2];
  const mode = base;
  const range = sorted[sorted.length - 1] - sorted[0];

  const metric = pick(["mode", "median", "mean", "range"] as const);
  const metricValue =
    metric === "mode" ? mode : metric === "median" ? median : metric === "mean" ? mean : range;
  const correct = String(metricValue);

  const labelEn =
    metric === "mode"
      ? "mode"
      : metric === "median"
      ? "median"
      : metric === "mean"
      ? "mean"
      : "range";
  const labelBm =
    metric === "mode"
      ? "mod"
      : metric === "median"
      ? "median"
      : metric === "mean"
      ? "min"
      : "julat";

  const visual = {
    type: "bar_chart" as const,
    data: {
      labels: ["A", "B", "C", "D", "E"],
      values: data,
    },
  };

  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `Data set: ${data.join(", ")}. Find the ${labelEn}.`,
      bm: `Set data: ${data.join(", ")}. Cari ${labelBm}.`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [String(metricValue + 1), String(Math.max(1, metricValue - 1)), String(metricValue + 2)],
      (i) => String(metricValue + i + 2)
    ),
    correctAnswer: correct,
    steps: {
      en:
        metric === "mode"
          ? [`The mode is the value that appears most often.`, `${base} appears twice, so mode = ${mode}.`]
          : metric === "median"
          ? [`Sort in order: ${sorted.join(", ")}.`, `The middle value is ${median}.`]
          : metric === "mean"
          ? [`Sum = ${sum}.`, `Mean = ${sum} ÷ 5 = ${mean}.`]
          : [`Range = largest - smallest = ${sorted[4]} - ${sorted[0]} = ${range}.`],
      bm:
        metric === "mode"
          ? [`Mod ialah nilai yang paling kerap muncul.`, `${base} muncul dua kali, jadi mod = ${mode}.`]
          : metric === "median"
          ? [`Susun menaik: ${sorted.join(", ")}.`, `Nilai tengah ialah ${median}.`]
          : metric === "mean"
          ? [`Jumlah = ${sum}.`, `Min = ${sum} ÷ 5 = ${mean}.`]
          : [`Julat = terbesar - terkecil = ${sorted[4]} - ${sorted[0]} = ${range}.`],
    },
    visual,
  };
}
