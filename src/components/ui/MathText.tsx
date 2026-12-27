"use client";

import { parseMathSegments } from "@/lib/math-format/segments";

export function MathText({ text }: { text: string }) {
  const segments = parseMathSegments(text);

  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.type === "text") {
          return <span key={idx}>{seg.value}</span>;
        }

        const label = seg.whole
          ? `${seg.whole} and ${seg.numerator} over ${seg.denominator}`
          : `${seg.numerator} over ${seg.denominator}`;

        return (
          <span
            key={idx}
            role="math"
            aria-label={label}
            className="mx-1 inline-flex items-center align-middle"
          >
            {seg.whole && (
              <span className="mr-1 font-extrabold leading-none">
                {seg.whole}
              </span>
            )}
            <span className="inline-flex flex-col items-center font-extrabold leading-none text-[0.84em]">
              <span className="px-1 pb-0.5 leading-none">{seg.numerator}</span>
              <span
                className="h-[2px] w-full min-w-[1.25em] rounded-full bg-current"
                aria-hidden="true"
              />
              <span className="px-1 pt-0.5 leading-none">{seg.denominator}</span>
            </span>
          </span>
        );
      })}
    </>
  );
}
