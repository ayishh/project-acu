import type { DifficultyTier, GeneratedQuestion } from "@/types";
import {
  COMPOSITES_UNDER_100,
  PRIMES_UNDER_100,
  buildUniqueOptions,
  formatNumber,
  makeQuestionId,
  pick,
  randInt,
} from "../utils";

export function generateYear5Unit1(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y5-1.1: Number value up to 1,000,000
  if (nodeCode === "Y5-1.1") {
    const digits = [
      randInt(1, 9),
      randInt(0, 9),
      randInt(0, 9),
      randInt(0, 9),
      randInt(0, 9),
      randInt(1, 9),
    ];
    // Ensure distinct digits for unambiguous digit value questions
    const uniqueSet = new Set<number>();
    for (let i = 0; i < digits.length; i += 1) {
      while (uniqueSet.has(digits[i])) {
        digits[i] = randInt(i === 0 ? 1 : 0, 9);
      }
      uniqueSet.add(digits[i]);
    }
    const number = Number(digits.join(""));
    const targetIdx = randInt(0, 4);
    const power = 10 ** (5 - targetIdx);
    const digit = digits[targetIdx];
    const digitValue = digit * power;
    const correct = formatNumber(digitValue);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `What is the digit value of ${digit} in ${formatNumber(number)}?`,
        bm: `Apakah nilai digit bagi ${digit} dalam ${formatNumber(number)}?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [
          formatNumber(digit * (power / 10 >= 1 ? power / 10 : 10)),
          formatNumber(digit * Math.min(100000, power * 10)),
          formatNumber(digit),
        ],
        (i) => formatNumber(digitValue + i * 100)
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Find the place value of digit ${digit} in ${formatNumber(number)}.`,
          `Multiply ${digit} × ${formatNumber(power)} = ${correct}.`,
        ],
        bm: [
          `Cari nilai tempat bagi digit ${digit} dalam ${formatNumber(number)}.`,
          `Darab ${digit} × ${formatNumber(power)} = ${correct}.`,
        ],
      },
    };
  }

  // Y5-1.2: Prime numbers within 100
  if (nodeCode === "Y5-1.2") {
    const prime = pick(PRIMES_UNDER_100);
    const chosenComposites: number[] = [];
    while (chosenComposites.length < 3) {
      const c = pick(COMPOSITES_UNDER_100);
      if (!chosenComposites.includes(c)) chosenComposites.push(c);
    }
    const correct = String(prime);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: "Which of the following is a prime number?",
        bm: "Antara berikut, manakah nombor perdana?",
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        chosenComposites.map(String),
        (i) => String(4 + i * 2)
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `A prime number is greater than 1 and can only be divided by 1 and itself.`,
          `Among the choices, only ${prime} has exactly two factors: 1 and ${prime}.`,
        ],
        bm: [
          `Nombor perdana lebih besar daripada 1 dan hanya boleh dibahagi dengan 1 dan dirinya sendiri.`,
          `Antara pilihan, hanya ${prime} mempunyai tepat dua faktor: 1 dan ${prime}.`,
        ],
      },
    };
  }

  // Y5-1.3: Estimation based on reference set
  if (nodeCode === "Y5-1.3") {
    const refVal = pick([200, 400, 500, 800, 1200, 2000, 3000]);
    const mult = pick([2, 3, 4]);
    const exact = refVal * mult;
    const correct = `About ${formatNumber(exact)}`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Box A holds ${formatNumber(refVal)} beads. Box B is about ${mult} times larger. Estimate the number of beads in Box B.`,
        bm: `Kotak A mengandungi ${formatNumber(refVal)} manik. Kotak B kira-kira ${mult} kali lebih besar. Anggarkan bilangan manik dalam Kotak B.`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [
          `About ${formatNumber(refVal * (mult + 2))}`,
          `About ${formatNumber(Math.round(refVal / 2))}`,
          `About ${formatNumber(exact * 10)}`,
        ],
        (i) => `About ${formatNumber(exact + i * 1000)}`
      ),
      correctAnswer: correct,
      steps: {
        en: [`Multiply the reference set by ${mult}: ${formatNumber(refVal)} × ${mult} = ${formatNumber(exact)}.`],
        bm: [`Darab set rujukan dengan ${mult}: ${formatNumber(refVal)} × ${mult} = ${formatNumber(exact)}.`],
      },
    };
  }

  // Y5-1.4: Rounding off up to nearest hundred thousand
  if (nodeCode === "Y5-1.4") {
    const place = pick([
      { unit: 1000, en: "nearest thousand", bm: "ribu terdekat" },
      { unit: 10000, en: "nearest ten thousand", bm: "puluh ribu terdekat" },
      { unit: 100000, en: "nearest hundred thousand", bm: "ratus ribu terdekat" },
    ]);
    const n = randInt(100001, 949999);
    const rounded = Math.round(n / place.unit) * place.unit;
    const correct = formatNumber(rounded);
    const down = Math.floor(n / place.unit) * place.unit;
    const up = Math.min(1000000, Math.ceil(n / place.unit) * place.unit);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Round off ${formatNumber(n)} to the ${place.en}.`,
        bm: `Bundarkan ${formatNumber(n)} kepada ${place.bm}.`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [
          formatNumber(rounded === down ? up : down),
          formatNumber(Math.min(1000000, rounded + place.unit)),
          formatNumber(Math.max(0, rounded - place.unit)),
        ],
        (i) => formatNumber(Math.min(1000000, Math.max(0, rounded + i * place.unit)))
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Look at the digit immediately to the right of the ${place.en} place.`,
          `If it is 5 or more, round up. If 4 or less, keep the digit.`,
          `${formatNumber(n)} rounds to ${correct}.`,
        ],
        bm: [
          `Lihat digit di sebelah kanan tempat ${place.bm}.`,
          `Jika 5 atau lebih, bundar naik. Jika 4 atau kurang, kekalkan.`,
          `${formatNumber(n)} dibundarkan menjadi ${correct}.`,
        ],
      },
    };
  }

  // Y5-1.5: Number patterns
  if (nodeCode === "Y5-1.5") {
    const step = pick([100, 1000, 10000, 100000]);
    const asc = pick([true, false]);
    const maxStart = asc ? 1000000 - step * 4 : 950000;
    const minStart = asc ? 1000 : step * 4 + 1000;
    const start = randInt(minStart, Math.max(minStart, maxStart));
    const seq = [0, 1, 2, 3].map((i) => (asc ? start + i * step : start - i * step));
    const answer = asc ? start + 4 * step : start - 4 * step;
    const correct = formatNumber(answer);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Complete the pattern: ${seq.map(formatNumber).join(", ")}, ?`,
        bm: `Lengkapkan pola nombor: ${seq.map(formatNumber).join(", ")}, ?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [
          formatNumber(asc ? answer + step : Math.max(0, answer - step)),
          formatNumber(asc ? Math.max(0, seq[3] - step) : Math.min(1000000, seq[3] + step)),
          formatNumber(Math.min(1000000, answer + Math.round(step / 10))),
        ],
        (i) => formatNumber(Math.max(0, Math.min(1000000, answer + i * 100)))
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `The pattern ${asc ? "increases" : "decreases"} by ${formatNumber(step)} each step.`,
          `${formatNumber(seq[3])} ${asc ? "+" : "-"} ${formatNumber(step)} = ${correct}.`,
        ],
        bm: [
          `Pola ini ${asc ? "menaik" : "menurun"} sebanyak ${formatNumber(step)} setiap langkah.`,
          `${formatNumber(seq[3])} ${asc ? "+" : "-"} ${formatNumber(step)} = ${correct}.`,
        ],
      },
    };
  }

  // Y5-1.6: Basic operations within 1,000,000
  if (nodeCode === "Y5-1.6") {
    const op = pick(["add", "sub", "mul", "div"] as const);
    if (op === "add") {
      const a = randInt(12000, 420000);
      const b = randInt(15000, 450000);
      const sum = a + b;
      const correct = formatNumber(sum);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: { en: `Calculate ${formatNumber(a)} + ${formatNumber(b)}.`, bm: `Kira ${formatNumber(a)} + ${formatNumber(b)}.` },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [formatNumber(sum + 1000), formatNumber(sum - 1000), formatNumber(sum + 100)],
          (i) => formatNumber(sum + i * 10)
        ),
        correctAnswer: correct,
        steps: {
          en: [`Align digits by place value and add.`, `${formatNumber(a)} + ${formatNumber(b)} = ${correct}.`],
          bm: [`Susun digit mengikut nilai tempat dan tambah.`, `${formatNumber(a)} + ${formatNumber(b)} = ${correct}.`],
        },
      };
    }
    if (op === "sub") {
      const a = randInt(150000, 950000);
      const b = randInt(25000, a - 10000);
      const diff = a - b;
      const correct = formatNumber(diff);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: { en: `Calculate ${formatNumber(a)} - ${formatNumber(b)}.`, bm: `Kira ${formatNumber(a)} - ${formatNumber(b)}.` },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [formatNumber(diff + 1000), formatNumber(Math.max(0, diff - 1000)), formatNumber(diff + 100)],
          (i) => formatNumber(diff + i * 10)
        ),
        correctAnswer: correct,
        steps: {
          en: [`Subtract carefully with regrouping.`, `${formatNumber(a)} - ${formatNumber(b)} = ${correct}.`],
          bm: [`Tolak mengikut nilai tempat dengan mengumpul semula.`, `${formatNumber(a)} - ${formatNumber(b)} = ${correct}.`],
        },
      };
    }
    if (op === "mul") {
      const mult = pick([10, 100, 1000, randInt(12, 25)]);
      const a = mult >= 100 ? randInt(12, Math.floor(999999 / mult)) : randInt(120, 12000);
      const prod = a * mult;
      const correct = formatNumber(prod);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: { en: `Calculate ${formatNumber(a)} × ${mult}.`, bm: `Kira ${formatNumber(a)} × ${mult}.` },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [formatNumber(prod + mult), formatNumber(Math.max(0, prod - mult)), formatNumber(prod + a)],
          (i) => formatNumber(prod + i * 10)
        ),
        correctAnswer: correct,
        steps: {
          en: [`Multiply ${formatNumber(a)} by ${mult}.`, `Answer = ${correct}.`],
          bm: [`Darab ${formatNumber(a)} dengan ${mult}.`, `Jawapan = ${correct}.`],
        },
      };
    }
    const divisor = pick([12, 15, 20, 25, 100, 1000]);
    const quotient = randInt(12, Math.floor(999999 / divisor));
    const dividend = divisor * quotient;
    const correct = formatNumber(quotient);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: { en: `Calculate ${formatNumber(dividend)} ÷ ${divisor}.`, bm: `Kira ${formatNumber(dividend)} ÷ ${divisor}.` },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [formatNumber(quotient + 10), formatNumber(Math.max(1, quotient - 10)), formatNumber(quotient + 1)],
        (i) => formatNumber(quotient + i + 1)
      ),
      correctAnswer: correct,
      steps: {
        en: [`Divide ${formatNumber(dividend)} equally by ${divisor}.`, `Answer = ${correct}.`],
        bm: [`Bahagikan ${formatNumber(dividend)} dengan ${divisor}.`, `Jawapan = ${correct}.`],
      },
    };
  }

  // Y5-1.7: Mixed operations (with order of operations distractors!)
  if (nodeCode === "Y5-1.7") {
    const a = randInt(20, 200);
    const b = randInt(5, 40);
    const c = randInt(3, 12);
    const useBrackets = tier !== "LOTS" && randInt(0, 1) === 1;
    if (useBrackets) {
      const answer = (a + b) * c;
      const wrongNoBracket = a + b * c;
      const correct = formatNumber(answer);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `Solve: (${a} + ${b}) × ${c}`,
          bm: `Selesaikan: (${a} + ${b}) × ${c}`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [formatNumber(wrongNoBracket), formatNumber(answer + c), formatNumber(answer - b)],
          (i) => formatNumber(answer + i * 5)
        ),
        correctAnswer: correct,
        steps: {
          en: [
            `Solve inside the brackets first: ${a} + ${b} = ${a + b}.`,
            `Then multiply: ${a + b} × ${c} = ${correct}.`,
          ],
          bm: [
            `Selesaikan dalam kurungan dahulu: ${a} + ${b} = ${a + b}.`,
            `Kemudian darab: ${a + b} × ${c} = ${correct}.`,
          ],
        },
      };
    }

    const answer = a + b * c;
    const wrongLeftToRight = (a + b) * c;
    const correct = formatNumber(answer);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Solve: ${a} + ${b} × ${c}`,
        bm: `Selesaikan: ${a} + ${b} × ${c}`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [formatNumber(wrongLeftToRight), formatNumber(answer + b), formatNumber(answer - c)],
        (i) => formatNumber(answer + i * 3)
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Multiply before adding: ${b} × ${c} = ${b * c}.`,
          `Then add: ${a} + ${b * c} = ${correct}.`,
        ],
        bm: [
          `Darab dahulu sebelum tambah: ${b} × ${c} = ${b * c}.`,
          `Kemudian tambah: ${a} + ${b * c} = ${correct}.`,
        ],
      },
    };
  }

  // Y5-1.8: Using unknowns (anu)
  if (nodeCode === "Y5-1.8") {
    const b = randInt(4, 18);
    const k = randInt(12, 85);
    const isMul = randInt(0, 1) === 0;
    if (isMul) {
      const c = k * b;
      const correct = String(k);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `Find the value of m: m × ${b} = ${formatNumber(c)}`,
          bm: `Cari nilai m: m × ${b} = ${formatNumber(c)}`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [String(k + 1), String(Math.max(1, k - 1)), String(k + b)],
          (i) => String(k + i + 2)
        ),
        correctAnswer: correct,
        steps: {
          en: [`To undo multiplication, divide both sides by ${b}.`, `m = ${formatNumber(c)} ÷ ${b} = ${k}.`],
          bm: [`Untuk cari nilai anu dalam darab, bahagi dengan ${b}.`, `m = ${formatNumber(c)} ÷ ${b} = ${k}.`],
        },
      };
    }

    const total = k * b;
    const correct = formatNumber(total);
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Find the value of p: p ÷ ${b} = ${k}`,
        bm: `Cari nilai p: p ÷ ${b} = ${k}`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [formatNumber(total + b), formatNumber(Math.max(1, total - b)), formatNumber(k + b)],
        (i) => formatNumber(total + i * 2)
      ),
      correctAnswer: correct,
      steps: {
        en: [`To undo division, multiply: p = ${k} × ${b} = ${correct}.`],
        bm: [`Untuk cari nilai anu dalam bahagi, darab: p = ${k} × ${b} = ${correct}.`],
      },
    };
  }

  // Y5-1.9: 2-step whole number problem solving
  const boxes = randInt(12, 35);
  const perBox = randInt(24, 60);
  const sold = randInt(50, boxes * perBox - 30);
  const total = boxes * perBox;
  const left = total - sold;
  const correct = formatNumber(left);
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `A factory packs ${boxes} boxes with ${perBox} pens each. It ships ${formatNumber(sold)} pens. How many pens remain?`,
      bm: `Sebuah kilang membungkus ${boxes} kotak dengan ${perBox} batang pen setiap kotak. Sebanyak ${formatNumber(sold)} pen dihantar. Berapa pen yang tinggal?`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [formatNumber(total), formatNumber(left + perBox), formatNumber(Math.max(0, left - perBox))],
      (i) => formatNumber(left + i * 10)
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `Total pens = ${boxes} × ${perBox} = ${formatNumber(total)}.`,
        `Subtract shipped pens: ${formatNumber(total)} - ${formatNumber(sold)} = ${correct}.`,
      ],
      bm: [
        `Jumlah pen = ${boxes} × ${perBox} = ${formatNumber(total)}.`,
        `Tolak pen yang dihantar: ${formatNumber(total)} - ${formatNumber(sold)} = ${correct}.`,
      ],
    },
  };
}
