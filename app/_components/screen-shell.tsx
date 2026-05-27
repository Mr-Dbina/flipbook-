"use client";

import type { ReactNode } from "react";

/** The five in-session steps shown as progress dots along the top of the card. */
export const STEPS = ["Pay", "Record", "Enhance", "Frame", "Print"] as const;

function ProgressDots({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      {STEPS.map((label, i) => {
        const index = i + 1;
        const done = index < step;
        const active = index === step;
        return (
          <div key={label} className="flex items-center gap-2 sm:gap-3">
            <div className="flex flex-col items-center gap-1">
              <span
                className={`h-3 w-3 rounded-full transition-all duration-300 ${
                  active
                    ? "w-8 bg-blush-deep"
                    : done
                      ? "bg-blush-deep/70"
                      : "bg-ink/15"
                }`}
              />
              <span
                className={`text-[0.65rem] font-semibold uppercase tracking-wider transition-colors ${
                  active ? "text-blush-deep" : "text-ink/40"
                }`}
              >
                {label}
              </span>
            </div>
            {index < STEPS.length && (
              <span className="mb-4 h-px w-4 bg-ink/10 sm:w-6" />
            )}
          </div>
        );
      })}
    </div>
  );
}

type Props = {
  children: ReactNode;
  /** 1-5 — highlights the current step in the progress dots. Omit to hide. */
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
      className="flex h-dvh w-screen items-center justify-center bg-blush p-4 sm:p-8"
    >
      <section
        className={`animate-fade-in flex h-[min(90dvh,720px)] w-[min(94vw,1140px)] flex-col rounded-[2.5rem] bg-card p-6 shadow-2xl shadow-blush-deep/20 sm:p-10 ${cardClassName}`}
      >
        {step !== undefined && (
          <header className="shrink-0 pb-4">
            <ProgressDots step={step} />
          </header>
        )}
        {(title || subtitle) && (
          <div className="shrink-0 pb-4 text-center">
            {title && <h1 className="text-3xl text-ink sm:text-4xl">{title}</h1>}
            {subtitle && (
              <p className="mt-1 text-base text-ink-soft sm:text-lg">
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
