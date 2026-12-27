export function CoordGridSvg({
  pointA,
  pointB,
}: {
  pointA: [number, number];
  pointB: [number, number];
}) {
  const max = 8;
  const step = 22;
  const originX = 32;
  const originY = 196;

  const ax = originX + pointA[0] * step;
  const ay = originY - pointA[1] * step;
  const bx = originX + pointB[0] * step;
  const by = originY - pointB[1] * step;

  return (
    <svg
      viewBox="0 0 230 220"
      className="mx-auto w-full max-w-[230px]"
      role="img"
      aria-label={`Coordinate grid with A(${pointA[0]}, ${pointA[1]}) and B(${pointB[0]}, ${pointB[1]})`}
    >
      {/* Grid lines */}
      {Array.from({ length: max + 1 }, (_, i) => (
        <g key={i}>
          <line
            x1={originX + i * step}
            y1={originY - max * step}
            x2={originX + i * step}
            y2={originY}
            stroke="#6B7280"
            strokeWidth={i === 0 ? "2.5" : "0.8"}
            strokeOpacity={i === 0 ? "1" : "0.45"}
          />
          <line
            x1={originX}
            y1={originY - i * step}
            x2={originX + max * step}
            y2={originY - i * step}
            stroke="#6B7280"
            strokeWidth={i === 0 ? "2.5" : "0.8"}
            strokeOpacity={i === 0 ? "1" : "0.45"}
          />
          <text x={originX + i * step} y={originY + 14} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6B7280">
            {i}
          </text>
          {i > 0 && (
            <text x={originX - 10} y={originY - i * step + 3} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#6B7280">
              {i}
            </text>
          )}
        </g>
      ))}

      {/* Guide path */}
      <line x1={ax} y1={ay} x2={bx} y2={ay} stroke="#6C63FF" strokeWidth="2" strokeDasharray="4 3" />
      <line x1={bx} y1={ay} x2={bx} y2={by} stroke="#38B2AC" strokeWidth="2" strokeDasharray="4 3" />

      {/* Points */}
      <circle cx={ax} cy={ay} r="6.5" fill="#6C63FF" />
      <text x={ax - 6} y={ay - 10} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#3D4852">
        A({pointA[0]},{pointA[1]})
      </text>

      <circle cx={bx} cy={by} r="6.5" fill="#38B2AC" />
      <text x={bx} y={by - 10} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#3D4852">
        B({pointB[0]},{pointB[1]})
      </text>
    </svg>
  );
}
