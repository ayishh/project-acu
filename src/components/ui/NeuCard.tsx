import type { HTMLAttributes } from "react";

export interface NeuCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "extruded" | "inset" | "inset-deep";
  hoverLift?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const VARIANT_CLASSES = {
  extruded: "neu-extruded",
  inset: "neu-inset",
  "inset-deep": "neu-inset-deep",
} as const;

const PADDING_CLASSES = {
  none: "",
  sm: "p-5",
  md: "p-6 md:p-8",
  lg: "p-8 md:p-12",
} as const;

export function NeuCard({
  variant = "extruded",
  hoverLift = false,
  padding = "md",
  className = "",
  children,
  ...props
}: NeuCardProps) {
  const hoverClasses =
    hoverLift && variant === "extruded"
      ? "hover:-translate-y-0.5 hover:shadow-[12px_12px_20px_rgb(163_177_198_/_0.7),-12px_-12px_20px_rgb(255_255_255_/_0.6)]"
      : "";

  return (
    <div
      className={`rounded-[32px] border border-transparent transition-all duration-300 ease-out ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${hoverClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
