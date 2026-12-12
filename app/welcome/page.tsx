"use client";

import { useRouter } from "next/navigation";
import ScreenShell from "@/app/_components/screen-shell";
import BoothButton from "@/app/_components/booth-button";
import { ArrowLeft, ArrowRight } from "@/app/_components/icons";

const STEPS = [
  { title: "Pay", text: "Cash or scan a QR code" },
  { title: "Record", text: "Three short video clips" },
  { title: "Style", text: "Filters and a frame" },
  { title: "Flip", text: "Collect your printed book" },
];

export default function WelcomePage() {
  const router = useRouter();

  return (
    <ScreenShell
      title="How it works"
      subtitle="Four steps to your own flip book"
    >
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className="animate-fade-in flex flex-col gap-3 border-2 border-white/15 bg-surface-raised p-5"
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <span className="font-mono text-2xl font-bold text-neon-lime">
                {`${String(i + 1).padStart(2, "0")} //`}
              </span>
              <span className="font-display text-xl font-bold uppercase tracking-[-0.01em] text-white">
                {step.title}
              </span>
              <span className="text-sm text-white/50">{step.text}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col-reverse items-center justify-center gap-4 sm:flex-row">
          <BoothButton variant="secondary" size="lg" onClick={() => router.push("/")}>
            <ArrowLeft className="h-5 w-5" />
            Back
          </BoothButton>
          <BoothButton size="lg" onClick={() => router.push("/payment")}>
            Start Session
            <ArrowRight className="h-5 w-5" />
          </BoothButton>
        </div>
      </div>
    </ScreenShell>
  );
}
