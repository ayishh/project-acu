export interface NeuIconWellProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  children: React.ReactNode;
}

const SIZE_CLASSES = {
  sm: "h-11 w-11 rounded-2xl",
  md: "h-14 w-14 rounded-2xl",
  lg: "h-16 w-16 rounded-3xl",
} as const;

export function NeuIconWell({
  size = "md",
  className = "",
  children,
}: NeuIconWellProps) {
  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center neu-inset-deep border border-transparent ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </div>
  );
}
