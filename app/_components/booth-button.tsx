"use client";

import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-none border-2 " +
  "font-display font-bold uppercase tracking-[0.02em] transition-[transform,box-shadow,background-color,color,border-color] duration-150 " +
  "select-none cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-electric-blue focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-black " +
  "disabled:opacity-40 disabled:pointer-events-none " +
  "hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none";

const variants: Record<Variant, string> = {
  primary:
    "border-black bg-neon-lime text-black shadow-brutal-white",
  secondary:
    "border-white bg-surface-raised text-white shadow-brutal-white hover:border-electric-blue hover:text-electric-blue",
  ghost:
    "border-transparent bg-transparent text-white/70 shadow-none hover:border-white/40 hover:text-white",
};

const sizes: Record<Size, string> = {
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-5 text-lg",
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
