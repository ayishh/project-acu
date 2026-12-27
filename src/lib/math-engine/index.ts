import type { DifficultyTier, GeneratedQuestion, SchoolYear } from "@/types";
import { getUnitsForYear } from "@/lib/syllabus/catalog";
import { pick } from "./utils";
import { generateYear1Unit1 } from "./year1/unit1";
import { generateYear1Unit2 } from "./year1/unit2";
import { generateYear1Unit3 } from "./year1/unit3";
import { generateYear1Unit4 } from "./year1/unit4";
import { generateYear1Unit5 } from "./year1/unit5";
import { generateYear1Unit6 } from "./year1/unit6";
import { generateYear1Unit7 } from "./year1/unit7";
import { generateYear5Unit1 } from "./year5/unit1";
import { generateYear5Unit2 } from "./year5/unit2";
import { generateYear5Unit3 } from "./year5/unit3";
import { generateYear5Unit4 } from "./year5/unit4";
import { generateYear5Unit5 } from "./year5/unit5";
import { generateYear5Unit6 } from "./year5/unit6";
import { generateYear5Unit7 } from "./year5/unit7";
import { generateYear5Unit8 } from "./year5/unit8";
import rawYear1Kbat from "./kbat/year1.json";
import rawYear5Kbat from "./kbat/year5.json";

export const YEAR_1_KBAT = rawYear1Kbat as GeneratedQuestion[];
export const YEAR_5_KBAT = rawYear5Kbat as GeneratedQuestion[];

export function generateQuestion(
  nodeCode: string,
  tier: DifficultyTier = "MOTS"
): GeneratedQuestion {
  // Year 1 (KP2027)
  if (nodeCode.startsWith("Y1-1.")) return generateYear1Unit1(nodeCode, tier);
  if (nodeCode.startsWith("Y1-2.")) return generateYear1Unit2(nodeCode, tier);
  if (nodeCode.startsWith("Y1-3.")) return generateYear1Unit3(nodeCode, tier);
  if (nodeCode.startsWith("Y1-4.")) return generateYear1Unit4(nodeCode, tier);
  if (nodeCode.startsWith("Y1-5.")) return generateYear1Unit5(nodeCode, tier);
  if (nodeCode.startsWith("Y1-6.")) return generateYear1Unit6(nodeCode, tier);
  if (nodeCode.startsWith("Y1-7.")) return generateYear1Unit7(nodeCode, tier);

  // Year 5 (KSSR Semakan 2017)
  if (nodeCode.startsWith("Y5-1.")) return generateYear5Unit1(nodeCode, tier);
  if (nodeCode.startsWith("Y5-2.")) return generateYear5Unit2(nodeCode, tier);
  if (nodeCode.startsWith("Y5-3.")) return generateYear5Unit3(nodeCode, tier);
  if (nodeCode.startsWith("Y5-4.")) return generateYear5Unit4(nodeCode, tier);
  if (nodeCode.startsWith("Y5-5.")) return generateYear5Unit5(nodeCode, tier);
  if (nodeCode.startsWith("Y5-6.")) return generateYear5Unit6(nodeCode, tier);
  if (nodeCode.startsWith("Y5-7.")) return generateYear5Unit7(nodeCode, tier);
  if (nodeCode.startsWith("Y5-8.")) return generateYear5Unit8(nodeCode, tier);

  throw new Error(`Unsupported syllabus node code: ${nodeCode}`);
}

export function generateQuestionForUnit(
  unitCode: string,
  tier: DifficultyTier = "MOTS"
): GeneratedQuestion {
  const year: SchoolYear = unitCode.startsWith("Y1-") ? 1 : 5;
  const unit = getUnitsForYear(year).find((u) => u.code === unitCode);
  if (!unit || unit.nodes.length === 0) {
    throw new Error(`Unsupported syllabus unit code: ${unitCode}`);
  }
  const node = pick(unit.nodes);
  return generateQuestion(node.code, tier);
}

export function getKbatQuestion(
  schoolYear: SchoolYear,
  unitCode?: string
): GeneratedQuestion {
  const bank = schoolYear === 1 ? YEAR_1_KBAT : YEAR_5_KBAT;
  if (unitCode) {
    const prefix = unitCode.replace(/\.0$/, ".");
    const matches = bank.filter((q) => q.nodeCode.startsWith(prefix));
    if (matches.length > 0) {
      return { ...pick(matches) };
    }
  }
  return { ...pick(bank) };
}
