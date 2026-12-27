export function BarChartSvg({
  labels,
  values,
}: {
  labels: string[];
  values: number[];
}) {
  const maxVal = Math.max(...values, 1);
  const chartBottom = 122;
  const maxBarH = 92;

  return (
    <svg
      viewBox="0 0 260 150"
      className="mx-auto w-full max-w-[270px]"
      role="img"
      aria-label="Bar chart"
    >
      <line x1="20" y1={chartBottom} x2="244" y2={chartBottom} stroke="#3D4852" strokeWidth="2" />
      {values.map((val, idx) => {
        const h = (val / maxVal) * maxBarH;
        const x = 32 + idx * 42;
        return (
          <g key={idx}>
            <rect
              x={x}
              y={chartBottom - h}
              width="28"
              height={h}
              rx="6"
              fill={idx % 2 === 0 ? "#6C63FF" : "#38B2AC"}
            />
            <text x={x + 14} y={chartBottom - h - 6} textAnchor="middle" fontSize="11" fontWeight="800" fill="#3D4852">
              {val}
            </text>
            <text x={x + 14} y={chartBottom + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="#6B7280">
              {labels[idx] ?? idx + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
