import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, gcd, makeQuestionId, pick, randInt } from "../utils";

export function generateYear5Unit7(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y5-7.1: Coordinates in first quadrant (horizontal & vertical distance)
  if (nodeCode === "Y5-7.1") {
    const x1 = randInt(1, 3);
    const y1 = randInt(1, 3);
    const x2 = randInt(x1 + 2, 7);
    const y2 = randInt(y1 + 2, 7);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const correct = `${dx} horizontal, ${dy} vertical`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `From point A(${x1}, ${y1}) to point B(${x2}, ${y2}), what are the horizontal and vertical distances?`,
        bm: `Dari titik A(${x1}, ${y1}) ke titik B(${x2}, ${y2}), berapakah jarak mengufuk dan jarak mencancang?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [
          `${dy} horizontal, ${dx} vertical`,
          `${x2} horizontal, ${y2} vertical`,
          `${dx + 1} horizontal, ${dy} vertical`,
        ],
        (i) => `${dx + i} horizontal, ${dy + 1} vertical`
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Horizontal distance = ${x2} - ${x1} = ${dx} units.`,
          `Vertical distance = ${y2} - ${y1} = ${dy} units.`,
        ],
        bm: [
          `Jarak mengufuk = ${x2} - ${x1} = ${dx} unit.`,
          `Jarak mencancang = ${y2} - ${y1} = ${dy} unit.`,
        ],
      },
      visual: {
        type: "coord_grid",
        data: { pointA: [x1, y1], pointB: [x2, y2] },
      },
    };
  }

  // Y5-7.2: Ratio a : b (simplified)
  if (nodeCode === "Y5-7.2") {
    const a = randInt(2, 12);
    const b = randInt(2, 12);
    const g = gcd(a, b);
    const sa = a / g;
    const sb = b / g;
    const askWhole = tier === "HOTS";
    if (askWhole) {
      const total = a + b;
      const gt = gcd(a, total);
      const correct = `${a / gt} : ${total / gt}`;
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `A basket has ${a} red balls and ${b} blue balls. Write the ratio of red balls to ALL balls in simplest form.`,
          bm: `Satu bakul ada ${a} bola merah dan ${b} bola biru. Tulis nisbah bola merah kepada SEMUA bola dalam bentuk termudah.`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [`${sa} : ${sb}`, `${sb} : ${sa}`, `${total / gt} : ${a / gt}`],
          (i) => `${a / gt} : ${total / gt + i}`
        ),
        correctAnswer: correct,
        steps: {
          en: [
            `Total balls = ${a} + ${b} = ${total}.`,
            `Ratio red : all = ${a} : ${total} = ${correct}.`,
          ],
          bm: [
            `Jumlah bola = ${a} + ${b} = ${total}.`,
            `Nisbah merah : semua = ${a} : ${total} = ${correct}.`,
          ],
        },
      };
    }

    const correct = `${sa} : ${sb}`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `There are ${a} boys and ${b} girls in a club. What is the ratio of boys to girls in simplest form?`,
        bm: `Ada ${a} murid lelaki dan ${b} murid perempuan dalam kelab. Apakah nisbah murid lelaki kepada perempuan dalam bentuk termudah?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [`${sb} : ${sa}`, `${sa} : ${sa + sb}`, `${a} : ${b + 1}`],
        (i) => `${sa + i} : ${sb}`
      ),
      correctAnswer: correct,
      steps: {
        en: [`Boys : Girls = ${a} : ${b}.`, g > 1 ? `Divide both by ${g}: ${correct}.` : `Already in simplest form: ${correct}.`],
        bm: [`Lelaki : Perempuan = ${a} : ${b}.`, g > 1 ? `Bahagi kedua-duanya dengan ${g}: ${correct}.` : `Sudah dalam bentuk termudah: ${correct}.`],
      },
    };
  }

  // Y5-7.3 & Y5-7.4: Proportion (unitary method)
  const unitCost = randInt(4, 15);
  const qtyA = pick([3, 4, 5, 6]);
  const qtyB = qtyA + randInt(2, 5);
  const costA = unitCost * qtyA;
  const costB = unitCost * qtyB;
  const correct = `RM${costB}`;
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `${qtyA} notebooks cost RM${costA}. What is the cost of ${qtyB} identical notebooks?`,
      bm: `${qtyA} buah buku nota berharga RM${costA}. Berapakah harga ${qtyB} buah buku nota yang sama?`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [`RM${costA + unitCost}`, `RM${costB + unitCost}`, `RM${Math.max(1, costB - unitCost)}`],
      (i) => `RM${costB + i * 2}`
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `Cost of 1 notebook = RM${costA} ÷ ${qtyA} = RM${unitCost}.`,
        `Cost of ${qtyB} notebooks = RM${unitCost} × ${qtyB} = ${correct}.`,
      ],
      bm: [
        `Harga 1 buku nota = RM${costA} ÷ ${qtyA} = RM${unitCost}.`,
        `Harga ${qtyB} buku nota = RM${unitCost} × ${qtyB} = ${correct}.`,
      ],
    },
  };
}
