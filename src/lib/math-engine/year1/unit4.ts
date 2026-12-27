import type { DifficultyTier, GeneratedQuestion } from "@/types";
import { buildUniqueOptions, makeQuestionId, pick } from "../utils";

const SHAPES_2D = [
  { key: "square", en: "Square", bm: "Segi empat sama", sides: 4, corners: 4 },
  { key: "rectangle", en: "Rectangle", bm: "Segi empat tepat", sides: 4, corners: 4 },
  { key: "triangle", en: "Triangle", bm: "Segi tiga", sides: 3, corners: 3 },
  { key: "circle", en: "Circle", bm: "Bulatan", sides: 0, corners: 0 },
] as const;

export function generateYear1Unit4(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  if (nodeCode === "Y1-4.2") {
    const a = pick(SHAPES_2D);
    const others = SHAPES_2D.filter((s) => s.key !== a.key);
    const b = pick(others);
    const useThree = tier !== "LOTS";
    const c = useThree ? pick(others.filter((s) => s.key !== b.key)) : null;

    const unit = c ? [a, b, c] : [a, b];
    const pattern = [...unit, ...unit.slice(0, useThree ? 2 : 1)].map((s) => s.key);
    const answerShape = useThree ? unit[2] : unit[1];
    const correct = `${answerShape.en} / ${answerShape.bm}`;
    const distractors = SHAPES_2D.filter((s) => s.key !== answerShape.key).map(
      (s) => `${s.en} / ${s.bm}`
    );

    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: "Look at the shape pattern. Which shape comes next?",
        bm: "Lihat pola bentuk ini. Apakah bentuk seterusnya?",
      },
      inputType: "mcq",
      options: buildUniqueOptions(correct, distractors, (i) => `Shape ${i}`),
      correctAnswer: correct,
      steps: {
        en: [
          `Find the repeating group: ${unit.map((s) => s.en).join(" → ")}.`,
          `The next shape in the pattern is ${answerShape.en}.`,
        ],
        bm: [
          `Cari kumpulan yang berulang: ${unit.map((s) => s.bm).join(" → ")}.`,
          `Bentuk seterusnya ialah ${answerShape.bm}.`,
        ],
      },
      visual: {
        type: "polygon",
        data: { pattern },
      },
    };
  }

  // Y1-4.1: Identify 2D shapes & features
  const shape = pick(SHAPES_2D);
  if (tier === "LOTS") {
    const correct = `${shape.en} / ${shape.bm}`;
    const distractors = SHAPES_2D.filter((s) => s.key !== shape.key).map(
      (s) => `${s.en} / ${s.bm}`
    );
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: "What is the name of this 2D shape?",
        bm: "Apakah nama bentuk 2D ini?",
      },
      inputType: "mcq",
      options: buildUniqueOptions(correct, distractors, (i) => `Shape ${i}`),
      correctAnswer: correct,
      steps: {
        en: [
          `${shape.en} has ${shape.sides} straight sides and ${shape.corners} corners.`,
        ],
        bm: [
          `${shape.bm} mempunyai ${shape.sides} sisi lurus dan ${shape.corners} bucu.`,
        ],
      },
      visual: {
        type: "polygon",
        data: { shape: shape.key, showSides: true },
      },
    };
  }

  const askCorners = pick([true, false]);
  const val = askCorners ? shape.corners : shape.sides;
  const correct = String(val);
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: askCorners
        ? `How many corners does a ${shape.en.toLowerCase()} have?`
        : `How many straight sides does a ${shape.en.toLowerCase()} have?`,
      bm: askCorners
        ? `Berapa bucukah yang ada pada ${shape.bm.toLowerCase()}?`
        : `Berapa sisi luruskah yang ada pada ${shape.bm.toLowerCase()}?`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      ["0", "3", "4", "5"].filter((v) => v !== correct),
      (i) => String(i + 5)
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `Count around the ${shape.en.toLowerCase()}.`,
        `It has ${val} ${askCorners ? "corners" : "straight sides"}.`,
      ],
      bm: [
        `Kira di sekeliling ${shape.bm.toLowerCase()}.`,
        `Ia mempunyai ${val} ${askCorners ? "bucu" : "sisi lurus"}.`,
      ],
    },
    visual: {
      type: "polygon",
      data: { shape: shape.key, showSides: true },
    },
  };
}
