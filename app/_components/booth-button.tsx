"use client";

import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold " +
  "font-display tracking-wide transition-all duration-200 select-none " +
  "active:scale-95 disabled:opacity-40 disabled:pointer-events-none " +
  "focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60 cursor-pointer";

const variants: Record<Variant, string> = {
  primary:
    "bg-blush-deep text-white shadow-lg shadow-blush-deep/30 hover:brightness-105 hover:-translate-y-0.5",
  secondary:
    "bg-cream text-ink shadow-md shadow-ink/10 hover:bg-white hover:-translate-y-0.5",
  ghost: "bg-transparent text-ink/70 hover:text-ink hover:bg-white/40",
};

const sizes: Record<Size, string> = {
  md: "px-7 py-3 text-lg",
  lg: "px-10 py-5 text-2xl",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export default function BoothButton({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: Props) {
  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
