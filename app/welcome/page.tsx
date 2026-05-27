"use client";

import { useRouter } from "next/navigation";
import ScreenShell from "@/app/_components/screen-shell";
import BoothButton from "@/app/_components/booth-button";
import { ArrowLeft, ArrowRight } from "@/app/_components/icons";

const STEPS = [
  { title: "Pay", text: "Cash or scan a QR code" },
  { title: "Record", text: "Three short video clips" },
  { title: "Style", text: "Filters and a cute frame" },
  { title: "Flip", text: "Collect your printed book" },
];

export default function WelcomePage() {
  const router = useRouter();

  return (
    <ScreenShell
      title="Welcome! Here's how it works"
      subtitle="Four little steps to your very own flip book"
    >
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className="animate-fade-in flex flex-col items-center gap-2 rounded-3xl bg-cream p-5 text-center shadow-sm"
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blush-soft font-display text-xl font-bold text-blush-deep">
                {i + 1}
              </span>
              <span className="font-display text-xl font-semibold text-ink">
                {step.title}
              </span>
              <span className="text-sm text-ink-soft">{step.text}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col-reverse items-center justify-center gap-4 sm:flex-row">
          <BoothButton variant="secondary" size="lg" onClick={() => router.push("/")}>
            <ArrowLeft className="h-5 w-5" />
            Back to Home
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
