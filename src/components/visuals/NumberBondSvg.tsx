export function NumberBondSvg({
  whole,
  left,
  right,
  missing,
}: {
  whole: number;
  left: number;
  right: number;
  missing: "whole" | "left" | "right";
}) {
  return (
    <svg
      viewBox="0 0 260 175"
      className="mx-auto w-full max-w-[260px]"
      role="img"
      aria-label="Number bond diagram"
    >
      <line x1="130" y1="45" x2="65" y2="128" stroke="#6B7280" strokeWidth="4" strokeLinecap="round" />
      <line x1="130" y1="45" x2="195" y2="128" stroke="#6B7280" strokeWidth="4" strokeLinecap="round" />

      {/* Whole */}
      <circle cx="130" cy="45" r="32" fill={missing === "whole" ? "#6C63FF" : "#E0E5EC"} stroke="#3D4852" strokeWidth="3" />
      <text
        x="130"
        y="53"
        textAnchor="middle"
        fontSize="24"
        fontWeight="800"
        fill={missing === "whole" ? "#FFFFFF" : "#3D4852"}
      >
        {missing === "whole" ? "?" : whole}
      </text>

      {/* Left part */}
      <circle cx="65" cy="128" r="28" fill={missing === "left" ? "#38B2AC" : "#E0E5EC"} stroke="#3D4852" strokeWidth="3" />
      <text
        x="65"
        y="136"
        textAnchor="middle"
        fontSize="22"
        fontWeight="800"
        fill={missing === "left" ? "#FFFFFF" : "#3D4852"}
      >
        {missing === "left" ? "?" : left}
      </text>

      {/* Right part */}
      <circle cx="195" cy="128" r="28" fill={missing === "right" ? "#38B2AC" : "#E0E5EC"} stroke="#3D4852" strokeWidth="3" />
      <text
        x="195"
        y="136"
        textAnchor="middle"
        fontSize="22"
        fontWeight="800"
        fill={missing === "right" ? "#FFFFFF" : "#3D4852"}
      >
        {missing === "right" ? "?" : right}
      </text>
    </svg>
  );
}
