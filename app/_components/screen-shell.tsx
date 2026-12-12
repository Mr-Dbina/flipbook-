"use client";

import type { ReactNode } from "react";

/** The five in-session steps shown as an index rail along the top of the card. */
export const STEPS = ["Pay", "Record", "Enhance", "Frame", "Print"] as const;

function StepRail({ step }: { step: number }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {STEPS.map((label, i) => {
        const index = i + 1;
        const done = index < step;
        const active = index === step;
        return (
          <span
            key={label}
            className={`flex items-center gap-1.5 border-2 px-2.5 py-1 font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] transition-colors ${
              active
                ? "border-neon-lime bg-neon-lime text-black"
                : done
                  ? "border-white/40 text-white"
                  : "border-white/10 text-white/30"
            }`}
          >
            <span>{String(index).padStart(2, "0")}</span>
            <span>{label}</span>
          </span>
        );
      })}
    </div>
  );
}

type Props = {
  children: ReactNode;
  /** 1-5 — highlights the current step in the index rail. Omit to hide. */
  step?: number;
  title?: string;
  subtitle?: string;
  /** Tap-anywhere handler (used by the idle screen). */
  onBackgroundClick?: () => void;
  /** Extra classes for the inner card. */
  cardClassName?: string;
};

export default function ScreenShell({
  children,
  step,
  title,
  subtitle,
  onBackgroundClick,
  cardClassName = "",
}: Props) {
  return (
    <main
      onClick={onBackgroundClick}
      className="flex h-dvh w-screen items-center justify-center bg-canvas-black p-6 sm:p-10"
    >
      <section
        className={`animate-fade-in flex h-[min(90dvh,720px)] w-[min(94vw,1140px)] flex-col border-2 border-white bg-surface-dark p-6 shadow-brutal-lime sm:p-9 ${cardClassName}`}
      >
        {step !== undefined && (
          <header className="shrink-0 pb-4">
            <StepRail step={step} />
          </header>
        )}
        {(title || subtitle) && (
          <div className="shrink-0 pb-5">
            {title && (
              <h1 className="font-display text-3xl font-bold uppercase leading-none tracking-[-0.03em] text-white sm:text-4xl">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="mt-2 font-mono text-xs uppercase tracking-[0.08em] text-white/50 sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
        )}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </section>
    </main>
  );
}
