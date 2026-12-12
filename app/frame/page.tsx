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
              <div className="h-10 w-10 animate-spin border-2 border-white/20 border-t-neon-lime" />
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-white/50">Building preview…</p>
            </div>
          ) : rawBitmaps.length > 0 ? (
            <div className="[perspective:1200px]">
              <div className="relative">
                <div className="absolute inset-0 translate-x-[6px] translate-y-[6px] border-2 border-white/20 bg-surface-raised" />
                <div className="relative flex overflow-hidden border-2 border-white bg-black shadow-brutal-blue">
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
          <div className="flex gap-2 border-2 border-white/15 bg-surface-raised p-1.5">
            {(["solid", "themed"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2.5 font-display text-sm font-bold uppercase tracking-[0.02em] transition-colors cursor-pointer ${
                  tab === t ? "bg-neon-lime text-black" : "text-white/50 hover:text-white"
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
                    className={`flex flex-col items-center gap-1.5 cursor-pointer`}
                  >
                    <span
                      className={`aspect-square w-full border-2 transition-all ${
                        selected
                          ? "border-neon-lime shadow-brutal-lime"
                          : "border-white/20"
                      }`}
                      style={{ backgroundColor: swatch.value }}
                    />
                    <span className={`font-mono text-[0.65rem] font-bold uppercase tracking-[0.08em] ${selected ? "text-neon-lime" : "text-white/50"}`}>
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
                    className={`flex flex-col items-center gap-1.5 border-2 p-3 transition-transform active:translate-x-1 active:translate-y-1 cursor-pointer ${
                      selected
                        ? "border-neon-lime shadow-brutal-lime"
                        : "border-white/20"
                    }`}
                    style={{ backgroundColor: theme.bg }}
                  >
                    <FrameMotif type={theme.motif} color={theme.motifColor} size={32} />
                    <span className="font-display text-sm font-bold uppercase tracking-[-0.01em] text-white">
                      {theme.label}
                    </span>
                    {selected && (
                      <span className="border border-black bg-black px-1.5 py-0.5 font-mono text-[0.55rem] font-bold uppercase tracking-[0.1em] text-neon-lime">
                        [ACTIVE]
                      </span>
                    )}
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
