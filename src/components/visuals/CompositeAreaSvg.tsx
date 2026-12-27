export function CompositeAreaSvg({
  w1,
  h1,
  w2,
  h2,
}: {
  w1: number;
  h1: number;
  w2: number;
  h2: number;
}) {
  const scale = 12;
  const rw1 = Math.max(48, w1 * scale);
  const rh1 = Math.max(42, h1 * scale);
  const rw2 = Math.max(40, w2 * scale);
  const rh2 = Math.max(36, h2 * scale);
  const baseY = 128;

  return (
    <svg
      viewBox={`0 0 ${rw1 + rw2 + 56} 155`}
      className="mx-auto w-full max-w-[320px]"
      role="img"
      aria-label="Composite rectangles area diagram"
    >
      {/* Rectangle A */}
      <rect
        x="24"
        y={baseY - rh1}
        width={rw1}
        height={rh1}
        fill="#6C63FF"
        fillOpacity="0.22"
        stroke="#3D4852"
        strokeWidth="2.5"
      />
      <text x={24 + rw1 / 2} y={baseY - rh1 / 2 + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#3D4852">
        A
      </text>
      <text x={24 + rw1 / 2} y={baseY + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#6B7280">
        {w1} cm
      </text>
      <text x="12" y={baseY - rh1 / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#6B7280">
        {h1}
      </text>

      {/* Rectangle B */}
      <rect
        x={24 + rw1}
        y={baseY - rh2}
        width={rw2}
        height={rh2}
        fill="#38B2AC"
        fillOpacity="0.28"
        stroke="#3D4852"
        strokeWidth="2.5"
      />
      <text x={24 + rw1 + rw2 / 2} y={baseY - rh2 / 2 + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#3D4852">
        B
      </text>
      <text x={24 + rw1 + rw2 / 2} y={baseY + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#6B7280">
        {w2} cm
      </text>
      <text x={24 + rw1 + rw2 + 16} y={baseY - rh2 / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#6B7280">
        {h2}
      </text>
    </svg>
  );
}
