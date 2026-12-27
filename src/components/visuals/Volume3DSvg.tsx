interface BoxDims {
  l: number;
  w: number;
  h: number;
}

function IsometricBox({
  x,
  y,
  l,
  w,
  h,
  color,
  label,
}: {
  x: number;
  y: number;
  l: number;
  w: number;
  h: number;
  color: string;
  label: string;
}) {
  const dx = 18;
  const dy = 14;
  return (
    <g>
      {/* Front face */}
      <rect x={x} y={y} width={w} height={h} fill={color} fillOpacity="0.28" stroke="#3D4852" strokeWidth="2.2" />
      {/* Top face */}
      <polygon
        points={`${x},${y} ${x + dx},${y - dy} ${x + w + dx},${y - dy} ${x + w},${y}`}
        fill={color}
        fillOpacity="0.45"
        stroke="#3D4852"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Right face */}
      <polygon
        points={`${x + w},${y} ${x + w + dx},${y - dy} ${x + w + dx},${y + h - dy} ${x + w},${y + h}`}
        fill={color}
        fillOpacity="0.6"
        stroke="#3D4852"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#3D4852">
        {label}
      </text>
      <text x={x + w / 2} y={y + h + 15} textAnchor="middle" fontSize="10" fontWeight="700" fill="#6B7280">
        {l}×{w > 50 ? Math.round(w / 14) : 1}
      </text>
    </g>
  );
}

export function Volume3DSvg({ boxA, boxB }: { boxA: BoxDims; boxB: BoxDims }) {
  return (
    <svg
      viewBox="0 0 280 140"
      className="mx-auto w-full max-w-[300px]"
      role="img"
      aria-label="Two joined 3D cuboids"
    >
      <IsometricBox x={28} y={44} l={boxA.l} w={82} h={64} color="#6C63FF" label="A" />
      <IsometricBox x={138} y={60} l={boxB.l} w={70} h={48} color="#38B2AC" label="B" />
      <text x="72" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3D4852">
        A: {boxA.l}×{boxA.w}×{boxA.h} cm
      </text>
      <text x="190" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3D4852">
        B: {boxB.l}×{boxB.w}×{boxB.h} cm
      </text>
    </svg>
  );
}
