export function CmRulerSvg({
  lengthCm,
  maxCm = 15,
  label,
}: {
  lengthCm: number;
  maxCm?: number;
  label?: string;
}) {
  const startX = 20;
  const step = 20;
  const rulerW = maxCm * step;

  return (
    <svg
      viewBox={`0 0 ${rulerW + 40} 105`}
      className="mx-auto w-full max-w-[380px]"
      role="img"
      aria-label={`Ruler measuring ${lengthCm} cm`}
    >
      {/* Object bar */}
      <rect
        x={startX}
        y="18"
        width={lengthCm * step}
        height="22"
        rx="8"
        fill="#6C63FF"
      />
      {label && (
        <text
          x={startX + (lengthCm * step) / 2}
          y="33"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#FFFFFF"
        >
          {label}
        </text>
      )}

      {/* Dashed end guide */}
      <line
        x1={startX + lengthCm * step}
        y1="40"
        x2={startX + lengthCm * step}
        y2="52"
        stroke="#38B2AC"
        strokeWidth="2"
        strokeDasharray="3 2"
      />

      {/* Ruler body */}
      <rect x={startX} y="52" width={rulerW} height="36" rx="6" fill="#E0E5EC" stroke="#3D4852" strokeWidth="2" />
      {Array.from({ length: maxCm + 1 }, (_, cm) => {
        const x = startX + cm * step;
        return (
          <g key={cm}>
            <line x1={x} y1="52" x2={x} y2="66" stroke="#3D4852" strokeWidth="1.8" />
            <text x={x} y="80" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#3D4852">
              {cm}
            </text>
          </g>
        );
      })}
      <text x={startX + rulerW - 8} y="100" textAnchor="end" fontSize="10" fontWeight="700" fill="#6B7280">
        cm
      </text>
    </svg>
  );
}
