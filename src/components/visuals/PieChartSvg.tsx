import type { Language } from "@/types";

interface PieSlice {
  labelEn: string;
  labelBm: string;
  percent: number;
  color: string;
}

export function PieChartSvg({
  total,
  slices,
  lang,
}: {
  total: number;
  slices: PieSlice[];
  lang: Language;
}) {
  const cx = 86;
  const cy = 88;
  const r = 68;
  let cumulative = 0;

  return (
    <svg
      viewBox="0 0 320 176"
      className="mx-auto w-full max-w-[340px]"
      role="img"
      aria-label={`Pie chart with total ${total}`}
    >
      {slices.map((slice) => {
        const startAngle = (cumulative / 100) * 2 * Math.PI - Math.PI / 2;
        cumulative += slice.percent;
        const endAngle = (cumulative / 100) * 2 * Math.PI - Math.PI / 2;
        const x1 = cx + r * Math.cos(startAngle);
        const y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle);
        const y2 = cy + r * Math.sin(endAngle);
        const largeArc = slice.percent > 50 ? 1 : 0;

        const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
        return <path key={slice.labelEn} d={d} fill={slice.color} stroke="#E0E5EC" strokeWidth="2.5" />;
      })}

      {/* Legend */}
      <text x="180" y="28" fontSize="12" fontWeight="800" fill="#3D4852">
        {lang === "bm" ? `Jumlah: ${total}` : `Total: ${total}`}
      </text>
      {slices.map((slice, idx) => {
        const y = 54 + idx * 28;
        return (
          <g key={slice.labelEn}>
            <rect x="180" y={y - 11} width="14" height="14" rx="4" fill={slice.color} />
            <text x="202" y={y} fontSize="12" fontWeight="600" fill="#3D4852">
              {lang === "bm" ? slice.labelBm : slice.labelEn} ({slice.percent}%)
            </text>
          </g>
        );
      })}
    </svg>
  );
}
