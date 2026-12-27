import type { DifficultyTier, GeneratedQuestion } from "@/types";
import {
  buildUniqueOptions,
  formatDecimal,
  formatFraction,
  makeQuestionId,
  pick,
  randInt,
  roundDecimal,
} from "../utils";

export function generateYear5Unit2(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y5-2.1: Multiplying fractions (denominators <= 10)
  if (nodeCode === "Y5-2.1") {
    if (tier === "LOTS") {
      const den = pick([3, 4, 5, 6, 8, 10]);
      const num = randInt(1, den - 1);
      const whole = pick([den, den * 2, randInt(2, 6)]);
      const ansNum = num * whole;
      const correct = formatFraction(ansNum, den);
      const wrongAdd = formatFraction(num + whole, den);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `Calculate: ${num}/${den} × ${whole}`,
          bm: `Hitung: ${num}/${den} × ${whole}`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [wrongAdd, formatFraction(ansNum + 1, den), formatFraction(Math.max(1, ansNum - 1), den)],
          (i) => formatFraction(ansNum + i + 2, den)
        ),
        correctAnswer: correct,
        steps: {
          en: [
            `Multiply the numerator by the whole number: (${num} × ${whole}) / ${den} = ${ansNum}/${den}.`,
            `Simplify: ${ansNum}/${den} = ${correct}.`,
          ],
          bm: [
            `Darab pengangka dengan nombor bulat: (${num} × ${whole}) / ${den} = ${ansNum}/${den}.`,
            `Permudahkan: ${ansNum}/${den} = ${correct}.`,
          ],
        },
        visual: {
          type: "fraction_bar",
          data: { whole: 0, numerator: num, denominator: den },
        },
      };
    }

    // Mixed number × whole number
    const den = pick([2, 3, 4, 5, 6, 8]);
    const wholePart = randInt(1, 3);
    const num = randInt(1, den - 1);
    const improperNum = wholePart * den + num;
    const mult = pick([den, den * 2, randInt(2, 5)]);
    const prodNum = improperNum * mult;
    const correct = formatFraction(prodNum, den);
    const forgotFraction = `${wholePart * mult} ${num}/${den}`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Calculate: ${wholePart} ${num}/${den} × ${mult}`,
        bm: `Hitung: ${wholePart} ${num}/${den} × ${mult}`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [forgotFraction, formatFraction(prodNum + den, den), formatFraction(Math.max(1, prodNum - num), den)],
        (i) => formatFraction(prodNum + i * 2, den)
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Convert ${wholePart} ${num}/${den} to an improper fraction: (${wholePart} × ${den} + ${num}) / ${den} = ${improperNum}/${den}.`,
          `Multiply by ${mult}: (${improperNum}/${den}) × ${mult} = ${prodNum}/${den}.`,
          `Simplify to get ${correct}.`,
        ],
        bm: [
          `Tukar ${wholePart} ${num}/${den} kepada pecahan tak wajar: (${wholePart} × ${den} + ${num}) / ${den} = ${improperNum}/${den}.`,
          `Darab dengan ${mult}: (${improperNum}/${den}) × ${mult} = ${prodNum}/${den}.`,
          `Permudahkan menjadi ${correct}.`,
        ],
      },
      visual: {
        type: "fraction_bar",
        data: { whole: wholePart, numerator: num, denominator: den },
      },
    };
  }

  // Y5-2.2: Decimals up to 3 decimal places
  if (nodeCode === "Y5-2.2") {
    if (tier === "LOTS") {
      const n = roundDecimal(randInt(1001, 29999) / 1000, 3);
      const places = pick([1, 2]);
      const rounded = roundDecimal(n, places);
      const correct = rounded.toFixed(places);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `Round off ${n.toFixed(3)} to ${places} decimal place${places > 1 ? "s" : ""}.`,
          bm: `Bundarkan ${n.toFixed(3)} kepada ${places} tempat perpuluhan.`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [
            roundDecimal(rounded + 10 ** -places, places).toFixed(places),
            roundDecimal(Math.max(0, rounded - 10 ** -places), places).toFixed(places),
            roundDecimal(rounded + 2 * 10 ** -places, places).toFixed(places),
          ],
          (i) => roundDecimal(rounded + (i + 2) * 10 ** -places, places).toFixed(places)
        ),
        correctAnswer: correct,
        steps: {
          en: [`Look at the digit after decimal place ${places}.`, `${n.toFixed(3)} rounds to ${correct}.`],
          bm: [`Lihat digit selepas tempat perpuluhan ke-${places}.`, `${n.toFixed(3)} dibundarkan kepada ${correct}.`],
        },
      };
    }

    const op = pick(["mul", "div", "mix"] as const);
    if (op === "mul") {
      const a = roundDecimal(randInt(125, 9875) / 1000, 3);
      const mult = pick([10, 100, 1000]);
      const res = roundDecimal(a * mult, 3);
      const correct = formatDecimal(res, 3);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: { en: `Calculate: ${formatDecimal(a, 3)} × ${mult}`, bm: `Kira: ${formatDecimal(a, 3)} × ${mult}` },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [formatDecimal(a * (mult * 10), 3), formatDecimal(a * (mult / 10), 3), formatDecimal(res + 1, 3)],
          (i) => formatDecimal(res + i, 3)
        ),
        correctAnswer: correct,
        steps: {
          en: [`Move the decimal point to the right by ${Math.log10(mult)} places.`, `Answer = ${correct}.`],
          bm: [`Gerakkan titik perpuluhan ke kanan sebanyak ${Math.log10(mult)} tempat.`, `Jawapan = ${correct}.`],
        },
      };
    }

    if (op === "div") {
      const d = pick([10, 100]);
      const a = roundDecimal(randInt(15, 450) / 10, 1);
      const res = roundDecimal(a / d, 3);
      const correct = formatDecimal(res, 3);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: { en: `Calculate: ${formatDecimal(a, 1)} ÷ ${d}`, bm: `Kira: ${formatDecimal(a, 1)} ÷ ${d}` },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [formatDecimal(a * d, 3), formatDecimal(res * 10, 3), formatDecimal(res / 10, 4)],
          (i) => formatDecimal(res + i * 0.01, 3)
        ),
        correctAnswer: correct,
        steps: {
          en: [`Move the decimal point to the left by ${Math.log10(d)} places.`, `Answer = ${correct}.`],
          bm: [`Gerakkan titik perpuluhan ke kiri sebanyak ${Math.log10(d)} tempat.`, `Jawapan = ${correct}.`],
        },
      };
    }

    const x = randInt(1050, 9500);
    const y = randInt(500, 4500);
    const z = randInt(200, Math.min(x + y - 100, 3500));
    const ans = (x + y - z) / 1000;
    const correct = formatDecimal(ans, 3);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Calculate: ${formatDecimal(x / 1000, 3)} + ${formatDecimal(y / 1000, 3)} - ${formatDecimal(z / 1000, 3)}`,
        bm: `Kira: ${formatDecimal(x / 1000, 3)} + ${formatDecimal(y / 1000, 3)} - ${formatDecimal(z / 1000, 3)}`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [formatDecimal(ans + 0.1, 3), formatDecimal(Math.max(0, ans - 0.1), 3), formatDecimal(ans + 0.01, 3)],
        (i) => formatDecimal(ans + i * 0.05, 3)
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Add first: ${formatDecimal(x / 1000, 3)} + ${formatDecimal(y / 1000, 3)} = ${formatDecimal((x + y) / 1000, 3)}.`,
          `Then subtract ${formatDecimal(z / 1000, 3)} = ${correct}.`,
        ],
        bm: [
          `Tambah dahulu: ${formatDecimal(x / 1000, 3)} + ${formatDecimal(y / 1000, 3)} = ${formatDecimal((x + y) / 1000, 3)}.`,
          `Kemudian tolak ${formatDecimal(z / 1000, 3)} = ${correct}.`,
        ],
      },
    };
  }

  // Y5-2.3: Percentages (including > 100%)
  if (nodeCode === "Y5-2.3") {
    if (tier === "LOTS") {
      const den = pick([2, 4, 5, 10]);
      const whole = randInt(1, 3);
      const num = randInt(1, den - 1);
      const pct = Math.round(((whole * den + num) / den) * 100);
      const correct = `${pct}%`;
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `Convert ${whole} ${num}/${den} to a percentage.`,
          bm: `Tukar ${whole} ${num}/${den} kepada peratus.`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [`${pct - 100}%`, `${pct + 10}%`, `${pct - 20}%`],
          (i) => `${pct + i * 25}%`
        ),
        correctAnswer: correct,
        steps: {
          en: [
            `Convert to improper fraction: ${whole * den + num}/${den}.`,
            `Multiply by 100%: (${whole * den + num}/${den}) × 100% = ${correct}.`,
          ],
          bm: [
            `Tukar kepada pecahan tak wajar: ${whole * den + num}/${den}.`,
            `Darab dengan 100%: (${whole * den + num}/${den}) × 100% = ${correct}.`,
          ],
        },
      };
    }

    const pct = pick([110, 120, 125, 150, 175, 200, 250]);
    const base = pick([40, 60, 80, 120, 200, 400]);
    const ans = (pct * base) / 100;
    const correct = String(ans);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Calculate ${pct}% of ${base}.`,
        bm: `Kira ${pct}% daripada ${base}.`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [String(ans - base), String(ans + 10), String(Math.round((pct * base) / 1000))],
        (i) => String(ans + i * 5)
      ),
      correctAnswer: correct,
      steps: {
        en: [`(${pct} / 100) × ${base} = ${correct}.`],
        bm: [`(${pct} / 100) × ${base} = ${correct}.`],
      },
    };
  }

  // Y5-2.4: Problem solving (fraction of quantity)
  const den = pick([4, 5, 8, 10]);
  const num = randInt(1, den - 1);
  const total = den * randInt(4, 15);
  const used = (num * total) / den;
  const left = total - used;
  const correct = String(left);
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `Aminah baked ${total} cookies. She shared ${num}/${den} of them with neighbours. How many cookies are left?`,
      bm: `Aminah membakar ${total} biji biskut. Dia memberi ${num}/${den} daripadanya kepada jiran. Berapa biskut yang tinggal?`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [String(used), String(left + den), String(Math.max(0, left - den))],
      (i) => String(left + i * 2)
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `Shared = (${num}/${den}) × ${total} = ${used} cookies.`,
        `Left = ${total} - ${used} = ${left} cookies.`,
      ],
      bm: [
        `Diberi = (${num}/${den}) × ${total} = ${used} biji biskut.`,
        `Baki = ${total} - ${used} = ${left} biji biskut.`,
      ],
    },
  };
}
