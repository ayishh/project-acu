import { describe, expect, it } from "vitest";
import {
  STANDARD_1_UNITS,
  STANDARD_5_UNITS,
  getAllNodeCodes,
  findNodeByCode,
} from "@/lib/syllabus/catalog";

describe("Syllabus Catalog", () => {
  it("contains 7 units for Standard 1 (KP2027)", () => {
    expect(STANDARD_1_UNITS).toHaveLength(7);
    expect(STANDARD_1_UNITS.map((u) => u.code)).toEqual([
      "Y1-1.0",
      "Y1-2.0",
      "Y1-3.0",
      "Y1-4.0",
      "Y1-5.0",
      "Y1-6.0",
      "Y1-7.0",
    ]);
  });

  it("contains 8 units for Standard 5 (KSSR Semakan 2017)", () => {
    expect(STANDARD_5_UNITS).toHaveLength(8);
    expect(STANDARD_5_UNITS.map((u) => u.code)).toEqual([
      "Y5-1.0",
      "Y5-2.0",
      "Y5-3.0",
      "Y5-4.0",
      "Y5-5.0",
      "Y5-6.0",
      "Y5-7.0",
      "Y5-8.0",
    ]);
  });

  it("gives every node a unique prefixed code and bilingual titles", () => {
    const y1Codes = getAllNodeCodes(1);
    const y5Codes = getAllNodeCodes(5);
    const allCodes = [...y1Codes, ...y5Codes];

    expect(new Set(allCodes).size).toBe(allCodes.length);

    for (const code of y1Codes) {
      expect(code.startsWith("Y1-")).toBe(true);
      const node = findNodeByCode(code);
      expect(node?.title.en.trim().length).toBeGreaterThan(0);
      expect(node?.title.bm.trim().length).toBeGreaterThan(0);
    }

    for (const code of y5Codes) {
      expect(code.startsWith("Y5-")).toBe(true);
      const node = findNodeByCode(code);
      expect(node?.title.en.trim().length).toBeGreaterThan(0);
      expect(node?.title.bm.trim().length).toBeGreaterThan(0);
    }
  });
});
