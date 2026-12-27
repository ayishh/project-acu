export type MathSegment =
  | { type: "text"; value: string }
  | {
      type: "fraction";
      whole?: string;
      numerator: string;
      denominator: string;
    };

// Matches mixed numbers like "1 2/3" or standalone fractions like "2/3".
// Uses lookarounds so tokens like "RM1/RM5" or word labels are left untouched.
const FRACTION_REGEX =
  /(?<![A-Za-z0-9/])(\d+)\s+(\d+)\/(\d+)(?![A-Za-z0-9/])|(?<![A-Za-z0-9/])(\d+)\/(\d+)(?![A-Za-z0-9/])/g;

export function parseMathSegments(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(FRACTION_REGEX)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      segments.push({ type: "text", value: input.slice(lastIndex, start) });
    }

    if (match[1] !== undefined && match[2] !== undefined && match[3] !== undefined) {
      segments.push({
        type: "fraction",
        whole: match[1],
        numerator: match[2],
        denominator: match[3],
      });
    } else if (match[4] !== undefined && match[5] !== undefined) {
      segments.push({
        type: "fraction",
        numerator: match[4],
        denominator: match[5],
      });
    }

    lastIndex = start + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: "text", value: input.slice(lastIndex) });
  }

  if (segments.length === 0) {
    return [{ type: "text", value: input }];
  }

  return segments;
}
