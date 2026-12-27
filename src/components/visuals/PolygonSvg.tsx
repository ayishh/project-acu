function renderSimpleShape(key: string, cx: number, cy: number, size: number, fill: string) {
  if (key === "circle") {
    return <circle cx={cx} cy={cy} r={size * 0.45} fill={fill} stroke="#3D4852" strokeWidth="2.5" />;
  }
  if (key === "square") {
    const s = size * 0.8;
    return <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx="4" fill={fill} stroke="#3D4852" strokeWidth="2.5" />;
  }
  if (key === "rectangle") {
    return <rect x={cx - size * 0.65} y={cy - size * 0.36} width={size * 1.3} height={size * 0.72} rx="4" fill={fill} stroke="#3D4852" strokeWidth="2.5" />;
  }
  const h = size * 0.44;
  return (
    <polygon
      points={`${cx},${cy - h} ${cx - size * 0.48},${cy + h} ${cx + size * 0.48},${cy + h}`}
      fill={fill}
      stroke="#3D4852"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  );
}

export function PolygonSvg({
  sides,
  showAngle,
  shape,
  pattern,
}: {
  sides?: number;
  showAngle?: boolean;
  shape?: string;
  pattern?: string[];
}) {
  if (pattern && pattern.length > 0) {
    const step = 54;
    const width = (pattern.length + 1) * step + 20;
    return (
      <svg
        viewBox={`0 0 ${width} 80`}
        className="mx-auto w-full max-w-[380px]"
        role="img"
        aria-label="2D shape pattern"
      >
        {pattern.map((item, idx) => (
          <g key={idx}>
            {renderSimpleShape(
              item,
              36 + idx * step,
              40,
              38,
              idx % 2 === 0 ? "#6C63FF" : "#38B2AC"
            )}
          </g>
        ))}
        <text
          x={36 + pattern.length * step}
          y="48"
          textAnchor="middle"
          fontSize="26"
          fontWeight="800"
          fill="#6C63FF"
        >
          ?
        </text>
      </svg>
    );
  }

  if (shape) {
    return (
      <svg
        viewBox="0 0 180 120"
        className="mx-auto w-full max-w-[180px]"
        role="img"
        aria-label={`2D shape: ${shape}`}
      >
        {renderSimpleShape(shape, 90, 60, 82, "#8B84FF")}
      </svg>
    );
  }

  const n = sides && sides >= 3 ? sides : 5;
  const cx = 100;
  const cy = 92;
  const r = 64;
  const points = Array.from({ length: n }, (_, i) => {
    const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)] as const;
  });

  const pointsAttr = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const firstPt = points[0];

  return (
    <svg
      viewBox="0 0 200 185"
      className="mx-auto w-full max-w-[190px]"
      role="img"
      aria-label={`Regular polygon with ${n} sides`}
    >
      <polygon
        points={pointsAttr}
        fill="#6C63FF"
        fillOpacity="0.18"
        stroke="#3D4852"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {showAngle && (
        <g>
          <circle cx={firstPt[0]} cy={firstPt[1]} r="14" fill="#38B2AC" fillOpacity="0.35" stroke="#38B2AC" strokeWidth="2.5" />
          <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#6C63FF">
            ?°
          </text>
        </g>
      )}
    </svg>
  );
}
