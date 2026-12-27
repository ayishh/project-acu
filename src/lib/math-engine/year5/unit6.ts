import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, makeQuestionId, pick, randInt } from "../utils";

const POLYGONS = [
  { sides: 3, en: "Equilateral triangle", bm: "Segi tiga sama sisi", angle: 60 },
  { sides: 4, en: "Square", bm: "Segi empat sama", angle: 90 },
  { sides: 5, en: "Regular pentagon", bm: "Pentagon sekata", angle: 108 },
  { sides: 6, en: "Regular hexagon", bm: "Heksagon sekata", angle: 120 },
  { sides: 8, en: "Regular octagon", bm: "Oktagon sekata", angle: 135 },
] as const;

export function generateYear5Unit6(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y5-6.1: Regular polygons up to 8 sides
  if (nodeCode === "Y5-6.1") {
    const poly = pick(POLYGONS);
    const diagCount = (poly.sides * (poly.sides - 3)) / 2;
    const askDiagonals = tier === "HOTS";
    if (askDiagonals) {
      const correct = String(diagCount);
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: {
          en: `How many diagonals does a ${poly.en.toLowerCase()} (${poly.sides} sides) have?`,
          bm: `Berapakah bilangan pepenjuru bagi sebuah ${poly.bm.toLowerCase()} (${poly.sides} sisi)?`,
        },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [String(poly.sides), String(diagCount + 2), String(Math.max(0, diagCount - 1))],
          (i) => String(diagCount + i + 2)
        ),
        correctAnswer: correct,
        steps: {
          en: [
            `Formula: diagonals = n × (n - 3) ÷ 2.`,
            `${poly.sides} × (${poly.sides} - 3) ÷ 2 = ${correct}.`,
          ],
          bm: [
            `Rumus: pepenjuru = n × (n - 3) ÷ 2.`,
            `${poly.sides} × (${poly.sides} - 3) ÷ 2 = ${correct}.`,
          ],
        },
        visual: {
          type: "polygon",
          data: { sides: poly.sides, showAngle: false },
        },
      };
    }

    const correct = `${poly.en} / ${poly.bm}`;
    const distractors = POLYGONS.filter((p) => p.sides !== poly.sides).map(
      (p) => `${p.en} / ${p.bm}`
    );
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Name the regular polygon shown (${poly.sides} equal sides).`,
        bm: `Namakan poligon sekata yang ditunjukkan (${poly.sides} sisi sama panjang).`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(correct, distractors, (i) => `Polygon ${i}`),
      correctAnswer: correct,
      steps: {
        en: [`Count the equal sides: ${poly.sides} sides → ${poly.en}.`],
        bm: [`Kira bilangan sisi sama panjang: ${poly.sides} sisi → ${poly.bm}.`],
      },
      visual: {
        type: "polygon",
        data: { sides: poly.sides, showAngle: false },
      },
    };
  }

  // Y5-6.2: Interior angles of regular polygons
  if (nodeCode === "Y5-6.2") {
    const poly = pick(POLYGONS);
    const correct = `${poly.angle}°`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `What is the size of one interior angle in a ${poly.en.toLowerCase()}?`,
        bm: `Berapakah saiz satu sudut pedalaman dalam sebuah ${poly.bm.toLowerCase()}?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        POLYGONS.filter((p) => p.angle !== poly.angle).map((p) => `${p.angle}°`),
        (i) => `${poly.angle + i * 15}°`
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Sum of interior angles = (${poly.sides} - 2) × 180° = ${(poly.sides - 2) * 180}°.`,
          `Divide by ${poly.sides} equal angles: ${(poly.sides - 2) * 180}° ÷ ${poly.sides} = ${correct}.`,
        ],
        bm: [
          `Hasil tambah sudut pedalaman = (${poly.sides} - 2) × 180° = ${(poly.sides - 2) * 180}°.`,
          `Bahagi dengan ${poly.sides} sudut sama: ${(poly.sides - 2) * 180}° ÷ ${poly.sides} = ${correct}.`,
        ],
      },
      visual: {
        type: "polygon",
        data: { sides: poly.sides, showAngle: true },
      },
    };
  }

  // Y5-6.3 & Y5-6.5: Composite Area (two rectangles joined as L-shape)
  if (nodeCode === "Y5-6.3" || nodeCode === "Y5-6.5") {
    const w1 = randInt(4, 10);
    const h1 = randInt(4, 8);
    const w2 = randInt(3, 7);
    const h2 = randInt(3, 6);
    const area1 = w1 * h1;
    const area2 = w2 * h2;
    const totalArea = area1 + area2;
    const correct = `${totalArea} cm²`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Find the total area of the two joined rectangles (A: ${w1} cm × ${h1} cm, B: ${w2} cm × ${h2} cm).`,
        bm: `Cari jumlah luas gabungan dua segi empat tepat (A: ${w1} cm × ${h1} cm, B: ${w2} cm × ${h2} cm).`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [
          `${(w1 + w2) * (h1 + h2)} cm²`,
          `${totalArea + w2} cm²`,
          `${Math.max(1, totalArea - h2)} cm²`,
        ],
        (i) => `${totalArea + i * 2} cm²`
      ),
      correctAnswer: correct,
      steps: {
        en: [
          `Area A = ${w1} × ${h1} = ${area1} cm².`,
          `Area B = ${w2} × ${h2} = ${area2} cm².`,
          `Total area = ${area1} + ${area2} = ${correct}.`,
        ],
        bm: [
          `Luas A = ${w1} × ${h1} = ${area1} cm².`,
          `Luas B = ${w2} × ${h2} = ${area2} cm².`,
          `Jumlah luas = ${area1} + ${area2} = ${correct}.`,
        ],
      },
      visual: {
        type: "composite_area",
        data: { w1, h1, w2, h2 },
      },
    };
  }

  // Y5-6.4: Volume of composite 3D solids (two cubes/cuboids)
  const aL = randInt(3, 6);
  const aW = randInt(2, 5);
  const aH = randInt(2, 5);
  const bL = randInt(2, 5);
  const bW = randInt(2, 4);
  const bH = randInt(2, 4);
  const volA = aL * aW * aH;
  const volB = bL * bW * bH;
  const totalVol = volA + volB;
  const correct = `${totalVol} cm³`;
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `Find the total volume of two joined cuboids (A: ${aL}×${aW}×${aH} cm, B: ${bL}×${bW}×${bH} cm).`,
      bm: `Cari jumlah isi padu gabungan dua kuboid (A: ${aL}×${aW}×${aH} cm, B: ${bL}×${bW}×${bH} cm).`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [`${volA} cm³`, `${totalVol + 10} cm³`, `${Math.max(1, totalVol - 8)} cm³`],
      (i) => `${totalVol + i * 3} cm³`
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `Volume A = ${aL} × ${aW} × ${aH} = ${volA} cm³.`,
        `Volume B = ${bL} × ${bW} × ${bH} = ${volB} cm³.`,
        `Total volume = ${volA} + ${volB} = ${correct}.`,
      ],
      bm: [
        `Isi padu A = ${aL} × ${aW} × ${aH} = ${volA} cm³.`,
        `Isi padu B = ${bL} × ${bW} × ${bH} = ${volB} cm³.`,
        `Jumlah isi padu = ${volA} + ${volB} = ${correct}.`,
      ],
    },
    visual: {
      type: "volume_3d",
      data: {
        boxA: { l: aL, w: aW, h: aH },
        boxB: { l: bL, w: bW, h: bH },
      },
    },
  };
}
