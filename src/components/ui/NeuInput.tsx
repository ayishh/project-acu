import type { InputHTMLAttributes } from "react";

export type NeuInputProps = InputHTMLAttributes<HTMLInputElement>;

export function NeuInput({ className = "", ...props }: NeuInputProps) {
  return (
    <input
      className={`w-full min-h-12 rounded-2xl border border-transparent bg-[#E0E5EC] px-4 py-3 text-base text-[#3D4852] placeholder:text-[#A0AEC0] neu-inset transition-all duration-300 ease-out focus:shadow-[inset_10px_10px_20px_rgb(163_177_198_/_0.7),inset_-10px_-10px_20px_rgb(255_255_255_/_0.6)] focus:outline-none focus:ring-2 focus:ring-[#6C63FF] focus:ring-offset-2 focus:ring-offset-[#E0E5EC] ${className}`}
      {...props}
    />
  );
}
