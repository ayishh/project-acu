import type { Language } from "@/types";

interface PictographRow {
  labelEn: string;
  labelBm: string;
  count: number;
}

export function PictographSvg({
  titleEn,
  titleBm,
  rows,
  lang,
}: {
  titleEn: string;
  titleBm: string;
  rows: PictographRow[];
  lang: Language;
}) {
  const height = 44 + rows.length * 36;
  return (
    <svg
      viewBox={`0 0 320 ${height}`}
      className="mx-auto w-full max-w-[340px]"
      role="img"
      aria-label={lang === "bm" ? titleBm : titleEn}
    >
      <text x="160" y="22" textAnchor="middle" fontSize="13" fontWeight="800" fill="#3D4852">
        {lang === "bm" ? titleBm : titleEn}
      </text>

      {rows.map((row, idx) => {
        const y = 50 + idx * 36;
        return (
          <g key={row.labelEn}>
            <rect x="8" y={y - 16} width="304" height="30" rx="10" fill="#E0E5EC" stroke="#6B7280" strokeWidth="1" strokeOpacity="0.4" />
            <text x="20" y={y + 4} fontSize="12" fontWeight="700" fill="#3D4852">
              {lang === "bm" ? row.labelBm : row.labelEn}
            </text>
            {Array.from({ length: row.count }, (_, d) => (
              <circle
                key={d}
                cx={112 + d * 28}
                cy={y - 1}
                r="9"
                fill={idx % 2 === 0 ? "#6C63FF" : "#38B2AC"}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
