import { describe, expect, it } from "vitest";
import {
  STANDARD_1_UNITS,
  STANDARD_5_UNITS,
  findNodeByCode,
  getAllNodeCodes,
} from "@/lib/syllabus/catalog";
import {
  YEAR_1_KBAT,
  YEAR_5_KBAT,
  generateQuestion,
  generateQuestionForUnit,
} from "@/lib/math-engine";
import { isPrime } from "@/lib/math-engine/utils";
import type { DifficultyTier, GeneratedQuestion } from "@/types";

const TIERS: readonly DifficultyTier[] = ["LOTS", "MOTS", "HOTS"];
const BAD_TOKENS = ["NaN", "undefined", "Infinity"];

function assertValidQuestion(q: GeneratedQuestion) {
  expect(q.id.length).toBeGreaterThan(0);
  expect(findNodeByCode(q.nodeCode)).toBeDefined();
  expect(q.prompt.en.trim().length).toBeGreaterThan(0);
  expect(q.prompt.bm.trim().length).toBeGreaterThan(0);
  expect(q.steps.en.length).toBeGreaterThan(0);
  expect(q.steps.bm.length).toBeGreaterThan(0);
  expect(q.correctAnswer.trim().length).toBeGreaterThan(0);

  for (const token of BAD_TOKENS) {
    expect(q.prompt.en).not.toContain(token);
    expect(q.prompt.bm).not.toContain(token);
    expect(q.correctAnswer).not.toContain(token);
    for (const s of [...q.steps.en, ...q.steps.bm]) {
      expect(s).not.toContain(token);
    }
  }

  expect(q.options).toBeDefined();
  expect(q.options).toHaveLength(4);
  const unique = new Set(q.options);
  expect(unique.size).toBe(4);
  expect(q.options).toContain(q.correctAnswer);
}

describe("Math Engine — All Syllabus Nodes", () => {
  it("generates valid bilingual questions for every Year 1 & Year 5 node across all tiers", () => {
    const allCodes = [...getAllNodeCodes(1), ...getAllNodeCodes(5)];
    expect(allCodes.length).toBe(53);

    for (const code of allCodes) {
      for (const tier of TIERS) {
        const q = generateQuestion(code, tier);
        assertValidQuestion(q);
        expect(q.nodeCode).toBe(code);
        expect(q.tier).toBe(tier);
      }
    }
  });
});

describe("Math Engine — 15,000-Question Stress & DSKP Constraint Tests", () => {
  it("passes 1,000 generated questions per Standard 1 unit (7,000 total)", () => {
    for (const unit of STANDARD_1_UNITS) {
      for (let i = 0; i < 1000; i += 1) {
        const tier = TIERS[i % 3];
        const q = generateQuestionForUnit(unit.code, tier);
        assertValidQuestion(q);

        if (q.nodeCode === "Y1-2.1" || q.nodeCode === "Y1-2.2") {
          const val = Number(q.correctAnswer);
          expect(Number.isInteger(val)).toBe(true);
          expect(val).toBeGreaterThanOrEqual(0);
          expect(val).toBeLessThanOrEqual(30);
        }
      }
    }
  }, 15000);

  it("passes 1,000 generated questions per Standard 5 unit (8,000 total)", () => {
    for (const unit of STANDARD_5_UNITS) {
      for (let i = 0; i < 1000; i += 1) {
        const tier = TIERS[i % 3];
        const q = generateQuestionForUnit(unit.code, tier);
        assertValidQuestion(q);

        if (q.nodeCode === "Y5-1.2") {
          const val = Number(q.correctAnswer);
          expect(isPrime(val)).toBe(true);
          expect(val).toBeLessThanOrEqual(100);
        }

        if (
          q.nodeCode === "Y5-1.1" ||
          q.nodeCode === "Y5-1.4" ||
          q.nodeCode === "Y5-1.6"
        ) {
          const val = Number(q.correctAnswer.replace(/,/g, ""));
          expect(Number.isFinite(val)).toBe(true);
          expect(val).toBeGreaterThanOrEqual(0);
          expect(val).toBeLessThanOrEqual(1_000_000);
        }
      }
    }
  }, 15000);
});

describe("Curated Bilingual KBAT Banks", () => {
  it("validates all 14 Year 1 KBAT questions", () => {
    expect(YEAR_1_KBAT).toHaveLength(14);
    for (const q of YEAR_1_KBAT) {
      expect(q.tier).toBe("HOTS");
      expect(q.nodeCode.startsWith("Y1-")).toBe(true);
      assertValidQuestion(q);
    }
  });

  it("validates all 16 Year 5 KBAT questions", () => {
    expect(YEAR_5_KBAT).toHaveLength(16);
    for (const q of YEAR_5_KBAT) {
      expect(q.tier).toBe("HOTS");
      expect(q.nodeCode.startsWith("Y5-")).toBe(true);
      assertValidQuestion(q);
    }
  });
});
