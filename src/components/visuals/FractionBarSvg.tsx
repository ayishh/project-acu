export function FractionBarSvg({
  whole = 0,
  numerator,
  denominator,
}: {
  whole?: number;
  numerator: number;
  denominator: number;
}) {
  const totalBars = whole + 1;
  const barW = 220;
  const barH = 28;
  const gap = 10;
  const svgH = totalBars * (barH + gap) + 16;

  return (
    <svg
      viewBox={`0 0 260 ${svgH}`}
      className="mx-auto w-full max-w-[280px]"
      role="img"
      aria-label={`Fraction bar showing ${whole > 0 ? `${whole} ` : ""}${numerator}/${denominator}`}
    >
      {Array.from({ length: totalBars }, (_, barIdx) => {
        const y = 8 + barIdx * (barH + gap);
        const isFull = barIdx < whole;
        const segW = barW / denominator;
        return (
          <g key={barIdx}>
            {Array.from({ length: denominator }, (_, segIdx) => {
              const filled = isFull || segIdx < numerator;
              return (
                <rect
                  key={segIdx}
                  x={20 + segIdx * segW}
                  y={y}
                  width={segW}
                  height={barH}
                  fill={filled ? (isFull ? "#38B2AC" : "#6C63FF") : "#E0E5EC"}
                  stroke="#3D4852"
                  strokeWidth="2"
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
