import type { ButtonHTMLAttributes } from "react";

export interface NeuButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "teal";
  size?: "sm" | "md" | "lg";
}

const VARIANT_CLASSES = {
  primary: "neu-btn-primary",
  secondary: "neu-btn-secondary",
  teal: "neu-btn-teal",
} as const;

const SIZE_CLASSES = {
  sm: "min-h-12 px-4 py-2 text-sm",
  md: "min-h-12 px-6 py-3 text-base",
  lg: "min-h-14 px-8 py-4 text-lg",
} as const;

export function NeuButton({
  variant = "secondary",
  size = "md",
  type = "button",
  className = "",
  children,
  ...props
}: NeuButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl border border-transparent font-semibold tracking-tight transition-all duration-300 ease-out cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
