interface MoneyItem {
  kind: "coin" | "note";
  label: string;
  valueSen: number;
}

export function CoinsNotesSvg({ items }: { items: MoneyItem[] }) {
  const gap = 14;
  const widths = items.map((item) => (item.kind === "note" ? 92 : 60));
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) + Math.max(0, items.length - 1) * gap + 24;

  let cursorX = 12;

  return (
    <svg
      viewBox={`0 0 ${Math.max(220, totalWidth)} 84`}
      className="mx-auto w-full max-w-[420px]"
      role="img"
      aria-label="Malaysian coins and notes"
    >
      {items.map((item, idx) => {
        const w = widths[idx];
        const x = cursorX;
        cursorX += w + gap;

        if (item.kind === "note") {
          const fill =
            item.valueSen >= 1000
              ? "#6C63FF"
              : item.valueSen >= 500
              ? "#38B2AC"
              : "#8B84FF";
          return (
            <g key={idx}>
              <rect x={x} y="16" width={w} height="52" rx="12" fill={fill} stroke="#3D4852" strokeWidth="2.5" />
              <text x={x + w / 2} y="47" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF">
                {item.label}
              </text>
            </g>
          );
        }

        return (
          <g key={idx}>
            <circle cx={x + 30} cy="42" r="28" fill="#E0E5EC" stroke="#6C63FF" strokeWidth="3.5" />
            <text x={x + 30} y="47" textAnchor="middle" fontSize="12" fontWeight="800" fill="#3D4852">
              {item.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
