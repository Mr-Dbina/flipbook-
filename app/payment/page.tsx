"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ScreenShell from "@/app/_components/screen-shell";
import BoothButton from "@/app/_components/booth-button";
import { ArrowLeft, Cash, Check, Phone } from "@/app/_components/icons";

type Phase = "choose" | "cash" | "qr" | "confirmed";

/** Decorative fake QR — purely cosmetic for the simulated scan-to-pay flow. */
function FakeQR() {
  const cells = 13;
  return (
    <div
      className="grid gap-[2px] border-2 border-white bg-white p-3 shadow-brutal-lime"
      style={{ gridTemplateColumns: `repeat(${cells}, 1fr)` }}
    >
      {Array.from({ length: cells * cells }).map((_, i) => {
        const r = Math.floor(i / cells);
        const c = i % cells;
        const inFinder =
          (r < 4 && c < 4) ||
          (r < 4 && c > cells - 5) ||
          (r > cells - 5 && c < 4);
        const on = inFinder ? (r + c) % 2 === 0 || r === 0 || c === 0 : (i * 7) % 3 === 0;
        return (
          <span
            key={i}
            className={`aspect-square ${on ? "bg-black" : "bg-transparent"}`}
          />
        );
      })}
    </div>
  );
}

export default function PaymentPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("choose");

  // Once confirmed, auto-advance to capture.
  useEffect(() => {
    if (phase !== "confirmed") return;
    const timer = setTimeout(() => router.push("/capture"), 1600);
    return () => clearTimeout(timer);
  }, [phase, router]);

  return (
    <ScreenShell
      step={1}
      title={phase === "confirmed" ? "Payment confirmed" : "Choose how to pay"}
      subtitle={phase === "confirmed" ? "Getting your booth ready…" : "One flip book // $5.00"}
    >
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        {phase === "choose" && (
          <div className="grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              onClick={() => setPhase("cash")}
              className="animate-fade-in flex flex-col items-start gap-3 border-2 border-white bg-surface-raised p-8 text-left shadow-brutal-white transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer"
            >
              <span className="flex h-16 w-16 items-center justify-center border-2 border-black bg-neon-lime text-black">
                <Cash className="h-8 w-8" />
              </span>
              <span className="font-display text-2xl font-bold uppercase tracking-[-0.01em] text-white">Insert Cash</span>
              <span className="font-mono text-xs uppercase tracking-[0.08em] text-white/50">Pop your bill into the slot</span>
            </button>
            <button
              onClick={() => setPhase("qr")}
              className="animate-fade-in flex flex-col items-start gap-3 border-2 border-white bg-surface-raised p-8 text-left shadow-brutal-white transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer"
              style={{ animationDelay: "90ms" }}
            >
              <span className="flex h-16 w-16 items-center justify-center border-2 border-black bg-electric-blue text-black">
                <Phone className="h-8 w-8" />
              </span>
              <span className="font-display text-2xl font-bold uppercase tracking-[-0.01em] text-white">Scan QR</span>
              <span className="font-mono text-xs uppercase tracking-[0.08em] text-white/50">Pay from your phone</span>
            </button>
          </div>
        )}

        {phase === "cash" && (
          <div className="animate-fade-in flex flex-col items-center gap-6 text-center">
            <span className="flex h-24 w-24 items-center justify-center border-2 border-neon-lime bg-surface-raised text-neon-lime shadow-brutal-lime">
              <Cash className="h-12 w-12" />
            </span>
            <p className="max-w-md font-mono text-sm uppercase tracking-[0.08em] text-white/70">
              Please insert your cash into the slot below
            </p>
            <div className="flex gap-4">
              <BoothButton variant="secondary" onClick={() => setPhase("choose")}>
                <ArrowLeft className="h-5 w-5" />
                Back
              </BoothButton>
              <BoothButton onClick={() => setPhase("confirmed")}>
                Cash inserted
              </BoothButton>
            </div>
          </div>
        )}

        {phase === "qr" && (
          <div className="animate-fade-in flex flex-col items-center gap-5 text-center">
            <FakeQR />
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-white/70">
              Scan with your phone camera to pay
            </p>
            <div className="flex gap-4">
              <BoothButton variant="secondary" onClick={() => setPhase("choose")}>
                <ArrowLeft className="h-5 w-5" />
                Back
              </BoothButton>
              <BoothButton onClick={() => setPhase("confirmed")}>
                Simulate scan
              </BoothButton>
            </div>
          </div>
        )}

        {phase === "confirmed" && (
          <div className="animate-pop flex flex-col items-center gap-4">
            <span className="flex h-28 w-28 items-center justify-center border-2 border-black bg-neon-lime text-black shadow-brutal-white">
              <Check className="h-14 w-14" />
            </span>
          </div>
        )}
      </div>
    </ScreenShell>
  );
}
