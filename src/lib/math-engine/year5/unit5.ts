import type { DifficultyTier, GeneratedQuestion } from "@/types";
import {
  buildUniqueOptions,
  formatDecimal,
  makeQuestionId,
  pick,
  randInt,
  roundDecimal,
} from "../utils";

export function generateYear5Unit5(
  nodeCode: string,
  tier: DifficultyTier
): GeneratedQuestion {
  // Y5-5.1: Length (mm, cm, m, km)
  if (nodeCode === "Y5-5.1") {
    const mode = pick(["m_km", "cm_m", "mm_cm"] as const);
    if (mode === "m_km") {
      const m = randInt(125, 8750);
      const km = roundDecimal(m / 1000, 3);
      const correct = `${formatDecimal(km, 3)} km`;
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: { en: `Convert ${m} m to km.`, bm: `Tukar ${m} m kepada km.` },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [`${formatDecimal(m / 100, 3)} km`, `${formatDecimal(m / 10, 3)} km`, `${formatDecimal(km + 0.1, 3)} km`],
          (i) => `${formatDecimal(km + i * 0.5, 3)} km`
        ),
        correctAnswer: correct,
        steps: {
          en: [`1 km = 1,000 m.`, `Divide by 1,000: ${m} ÷ 1,000 = ${correct}.`],
          bm: [`1 km = 1,000 m.`, `Bahagi dengan 1,000: ${m} ÷ 1,000 = ${correct}.`],
        },
      };
    }
    if (mode === "cm_m") {
      const cm = randInt(120, 950);
      const m = roundDecimal(cm / 100, 2);
      const correct = `${formatDecimal(m, 2)} m`;
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: { en: `Convert ${cm} cm to m.`, bm: `Tukar ${cm} cm kepada m.` },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [`${formatDecimal(cm / 10, 2)} m`, `${formatDecimal(cm / 1000, 3)} m`, `${formatDecimal(m + 0.5, 2)} m`],
          (i) => `${formatDecimal(m + i, 2)} m`
        ),
        correctAnswer: correct,
        steps: {
          en: [`1 m = 100 cm.`, `Divide by 100: ${cm} ÷ 100 = ${correct}.`],
          bm: [`1 m = 100 cm.`, `Bahagi dengan 100: ${cm} ÷ 100 = ${correct}.`],
        },
      };
    }
    const mm = randInt(25, 245);
    const cm = roundDecimal(mm / 10, 1);
    const correct = `${formatDecimal(cm, 1)} cm`;
    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: { en: `Convert ${mm} mm to cm.`, bm: `Tukar ${mm} mm kepada cm.` },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [`${formatDecimal(mm / 100, 2)} cm`, `${formatDecimal(cm + 1, 1)} cm`, `${formatDecimal(Math.max(0.1, cm - 1), 1)} cm`],
        (i) => `${formatDecimal(cm + i * 0.5, 1)} cm`
      ),
      correctAnswer: correct,
      steps: {
        en: [`1 cm = 10 mm.`, `Divide by 10: ${mm} ÷ 10 = ${correct}.`],
        bm: [`1 cm = 10 mm.`, `Bahagi dengan 10: ${mm} ÷ 10 = ${correct}.`],
      },
    };
  }

  // Y5-5.2: Mass (g, kg)
  if (nodeCode === "Y5-5.2") {
    const kg = roundDecimal(randInt(12, 65) / 10, 1);
    const mult = randInt(2, 6);
    const totalG = Math.round(kg * 1000) * mult;
    const totalKg = roundDecimal(totalG / 1000, 3);
    const correct = tier === "LOTS" ? `${Math.round(kg * 1000)} g` : `${formatDecimal(totalKg, 3)} kg`;
    if (tier === "LOTS") {
      return {
        id: makeQuestionId(nodeCode),
        nodeCode,
        tier,
        prompt: { en: `Convert ${formatDecimal(kg, 1)} kg to g.`, bm: `Tukar ${formatDecimal(kg, 1)} kg kepada g.` },
        inputType: "mcq",
        options: buildUniqueOptions(
          correct,
          [`${Math.round(kg * 100)} g`, `${Math.round(kg * 10)} g`, `${Math.round(kg * 1000) + 100} g`],
          (i) => `${Math.round(kg * 1000) + i * 500} g`
        ),
        correctAnswer: correct,
        steps: {
          en: [`1 kg = 1,000 g.`, `${formatDecimal(kg, 1)} × 1,000 = ${correct}.`],
          bm: [`1 kg = 1,000 g.`, `${formatDecimal(kg, 1)} × 1,000 = ${correct}.`],
        },
      };
    }

    return {
      id: makeQuestionId(nodeCode),
      nodeCode,
      tier,
      prompt: {
        en: `Each parcel weighs ${formatDecimal(kg, 1)} kg. What is the total mass of ${mult} identical parcels in kg?`,
        bm: `Setiap bungkusan berjisim ${formatDecimal(kg, 1)} kg. Berapakah jumlah jisim ${mult} bungkusan sama dalam kg?`,
      },
      inputType: "mcq",
      options: buildUniqueOptions(
        correct,
        [`${formatDecimal(totalKg + kg, 3)} kg`, `${formatDecimal(Math.max(0.5, totalKg - 0.5), 3)} kg`, `${formatDecimal(totalKg * 10, 3)} kg`],
        (i) => `${formatDecimal(totalKg + i, 3)} kg`
      ),
      correctAnswer: correct,
      steps: {
        en: [`Multiply: ${formatDecimal(kg, 1)} kg × ${mult} = ${correct}.`],
        bm: [`Darab: ${formatDecimal(kg, 1)} kg × ${mult} = ${correct}.`],
      },
    };
  }

  // Y5-5.3 & Y5-5.4: Volume of liquid (ml, l)
  const bottles = randInt(3, 8);
  const mlEach = pick([250, 350, 500, 750, 1250]);
  const totalMl = bottles * mlEach;
  const totalL = roundDecimal(totalMl / 1000, 3);
  const correct = `${formatDecimal(totalL, 3)} l`;
  return {
    id: makeQuestionId(nodeCode),
    nodeCode,
    tier,
    prompt: {
      en: `A shop fills ${bottles} bottles with ${mlEach} ml of juice each. What is the total volume in litres (l)?`,
      bm: `Sebuah kedai mengisi ${bottles} botol dengan ${mlEach} ml jus setiap satu. Berapakah jumlah isi padu dalam liter (l)?`,
    },
    inputType: "mcq",
    options: buildUniqueOptions(
      correct,
      [`${totalMl} l`, `${formatDecimal(totalL + 0.5, 3)} l`, `${formatDecimal(Math.max(0.1, totalL - 0.25), 3)} l`],
      (i) => `${formatDecimal(totalL + i, 3)} l`
    ),
    correctAnswer: correct,
    steps: {
      en: [
        `Total in ml = ${bottles} × ${mlEach} = ${totalMl} ml.`,
        `Convert to litres (÷ 1,000): ${totalMl} ÷ 1,000 = ${correct}.`,
      ],
      bm: [
        `Jumlah dalam ml = ${bottles} × ${mlEach} = ${totalMl} ml.`,
        `Tukar kepada liter (÷ 1,000): ${totalMl} ÷ 1,000 = ${correct}.`,
      ],
    },
  };
}
