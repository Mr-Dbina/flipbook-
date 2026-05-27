"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ScreenShell from "@/app/_components/screen-shell";
import BoothButton from "@/app/_components/booth-button";

import { ArrowLeft, FrameMotif, Printer } from "@/app/_components/icons";
import { useBooth } from "@/app/_lib/booth-context";
import { buildFilterString } from "@/app/_lib/filters";
import { extractRawFrames, renderPreviewCanvas } from "@/app/_lib/extract-frames";
import { SOLID_SWATCHES, THEMED_FRAMES } from "@/app/_lib/frames";

const FRAMES_PER_CLIP = 6;

export default function FramePage() {
  const router = useRouter();
  const {
    clips,
    hasAllClips,
    frame,
    faceEnhance,
    colorFilter,
    setFrame,
    rawBitmaps,
    isExtracting,
  } = useBooth();
  const [tab, setTab] = useState<"solid" | "themed">(frame.kind);

  useEffect(() => {
    if (!hasAllClips) router.replace("/");
  }, [hasAllClips, router]);
  
  const [pageIndex, setPageIndex] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Render the current frame on the canvas
  useEffect(() => {
    if (rawBitmaps.length === 0 || !canvasRef.current || isExtracting) return;
    const bmp = rawBitmaps[pageIndex];
    if (bmp) {
      renderPreviewCanvas(canvasRef.current, bmp, frame);
    }
  }, [rawBitmaps, pageIndex, frame, isExtracting]);

  // Cycle through pages at 120ms (matches output page flipbook speed)
  useEffect(() => {
    if (rawBitmaps.length === 0 || isExtracting) return;
    const timer = setInterval(() => {
      setPageIndex((i) => (i + 1) % rawBitmaps.length);
    }, 120);
    return () => clearInterval(timer);
  }, [rawBitmaps.length, isExtracting]);

  return (
    <ScreenShell
      step={4}
      title="Pick your frame"
      subtitle="A solid matte, or a themed border"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row">
        {/* Final preview */}
        <div className="flex flex-1 items-center justify-center p-4">
          {isExtracting && rawBitmaps.length === 0 ? (
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-cream border-t-blush-deep" />
              <p className="font-display text-sm text-ink-soft">Building preview…</p>
            </div>
          ) : rawBitmaps.length > 0 ? (
            <div className="[perspective:1200px]">
              <div className="relative">
                <div className="absolute inset-0 translate-x-[6px] translate-y-[6px] rounded-r-xl bg-ink/15" />
                <div className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-r-xl bg-ink/25" />
                <div className="relative flex overflow-hidden rounded-xl shadow-2xl shadow-ink/25">
                  <canvas
                    ref={canvasRef}
                    className="block"
                    style={{ maxHeight: "clamp(140px, 32dvh, 280px)", width: "auto" }}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Frame chooser */}
        <div className="flex flex-[1.1] flex-col gap-4">
          <div className="flex gap-2 rounded-full bg-cream p-1.5">
            {(["solid", "themed"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 rounded-full py-2.5 font-display text-base font-semibold capitalize transition-all cursor-pointer ${
                  tab === t ? "bg-blush-deep text-white shadow" : "text-ink-soft"
                }`}
              >
                {t === "solid" ? "Solid color" : "Themed design"}
              </button>
            ))}
          </div>

          {tab === "solid" ? (
            <div className="grid grid-cols-4 gap-3">
              {SOLID_SWATCHES.map((swatch) => {
                const selected =
                  frame.kind === "solid" && frame.value === swatch.value;
                return (
                  <button
                    key={swatch.value}
                    onClick={() => setFrame({ kind: "solid", value: swatch.value })}
                    className={`flex flex-col items-center gap-1.5 transition-all active:scale-95 cursor-pointer`}
                  >
                    <span
                      className={`aspect-square w-full rounded-2xl shadow-md transition-all ${
                        selected
                          ? "ring-4 ring-blush-deep ring-offset-2 ring-offset-card"
                          : ""
                      }`}
                      style={{ backgroundColor: swatch.value }}
                    />
                    <span className="text-xs font-semibold text-ink-soft">
                      {swatch.label}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {THEMED_FRAMES.map((theme) => {
                const selected =
                  frame.kind === "themed" && frame.value === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => setFrame({ kind: "themed", value: theme.id })}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl p-3 shadow-md transition-all active:scale-95 cursor-pointer ${
                      selected ? "ring-4 ring-blush-deep ring-offset-2 ring-offset-card" : ""
                    }`}
                    style={{ backgroundColor: theme.bg }}
                  >
                    <FrameMotif type={theme.motif} color={theme.motifColor} size={32} />
                    <span className="font-display text-sm font-semibold text-ink">
                      {theme.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex shrink-0 items-center justify-between gap-4">
        <BoothButton variant="secondary" onClick={() => router.push("/enhance")}>
          <ArrowLeft className="h-5 w-5" />
          Back
        </BoothButton>
        <BoothButton size="lg" onClick={() => router.push("/output")}>
          <Printer className="h-6 w-6" />
          Confirm and Print
        </BoothButton>
      </div>
    </ScreenShell>
  );
}
