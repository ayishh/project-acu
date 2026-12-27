import { describe, expect, it } from "vitest";
import { parseMathSegments } from "@/lib/math-format/segments";

describe("parseMathSegments", () => {
  it("parses a simple fraction inside a prompt", () => {
    expect(parseMathSegments("Calculate: 2/3 × 6")).toEqual([
      { type: "text", value: "Calculate: " },
      { type: "fraction", numerator: "2", denominator: "3" },
      { type: "text", value: " × 6" },
    ]);
  });

  it("parses a mixed number with whole part", () => {
    expect(parseMathSegments("Calculate: 1 2/3 × 6")).toEqual([
      { type: "text", value: "Calculate: " },
      { type: "fraction", whole: "1", numerator: "2", denominator: "3" },
      { type: "text", value: " × 6" },
    ]);
  });

  it("parses multiple fractions and fractions inside parentheses", () => {
    expect(parseMathSegments("1 1/2 = 6/4 and (150/100) × 120")).toEqual([
      { type: "fraction", whole: "1", numerator: "1", denominator: "2" },
      { type: "text", value: " = " },
      { type: "fraction", numerator: "6", denominator: "4" },
      { type: "text", value: " and (" },
      { type: "fraction", numerator: "150", denominator: "100" },
      { type: "text", value: ") × 120" },
    ]);
  });

  it("leaves non-fraction slashes untouched", () => {
    expect(parseMathSegments("Square / Segi empat sama")).toEqual([
      { type: "text", value: "Square / Segi empat sama" },
    ]);
    expect(parseMathSegments("RM1/RM5")).toEqual([
      { type: "text", value: "RM1/RM5" },
    ]);
  });
});
