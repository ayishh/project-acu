export function ClockHoursSvg({ hour }: { hour: number }) {
  const angleDeg = (hour % 12) * 30 - 90;
  const angleRad = (angleDeg * Math.PI) / 180;
  const hx = 100 + Math.cos(angleRad) * 40;
  const hy = 100 + Math.sin(angleRad) * 40;

  return (
    <svg
      viewBox="0 0 200 200"
      className="mx-auto w-full max-w-[180px]"
      role="img"
      aria-label={`Analog clock showing ${hour} o'clock`}
    >
      <circle cx="100" cy="100" r="88" fill="#E0E5EC" stroke="#3D4852" strokeWidth="4" />
      <circle cx="100" cy="100" r="78" fill="none" stroke="#6B7280" strokeWidth="1" strokeDasharray="2 6" />

      {Array.from({ length: 12 }, (_, idx) => {
        const num = idx === 0 ? 12 : idx;
        const a = ((idx * 30 - 90) * Math.PI) / 180;
        const x = 100 + Math.cos(a) * 64;
        const y = 100 + Math.sin(a) * 64 + 5;
        return (
          <text
            key={num}
            x={x}
            y={y}
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="#3D4852"
          >
            {num}
          </text>
        );
      })}

      {/* Minute hand fixed at 12 */}
      <line x1="100" y1="100" x2="100" y2="38" stroke="#38B2AC" strokeWidth="4.5" strokeLinecap="round" />
      {/* Hour hand */}
      <line x1="100" y1="100" x2={hx} y2={hy} stroke="#6C63FF" strokeWidth="6.5" strokeLinecap="round" />
      <circle cx="100" cy="100" r="6" fill="#3D4852" />
    </svg>
  );
}
