"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ScreenShell from "@/app/_components/screen-shell";
import BoothButton from "@/app/_components/booth-button";
import FramedMedia from "@/app/_components/framed-media";
import StopMotionVideo from "@/app/_components/stop-motion-video";
import { ArrowLeft, FrameMotif, Printer } from "@/app/_components/icons";
import { useBooth } from "@/app/_lib/booth-context";
import { buildFilterString } from "@/app/_lib/filters";
import { SOLID_SWATCHES, THEMED_FRAMES } from "@/app/_lib/frames";

export default function FramePage() {
  const router = useRouter();
  const { clips, hasAllClips, frame, faceEnhance, colorFilter, setFrame } = useBooth();
  const [tab, setTab] = useState<"solid" | "themed">(frame.kind);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!hasAllClips) router.replace("/");
  }, [hasAllClips, router]);

  // Object URL synced to the clip; StrictMode-safe create/revoke.
  useEffect(() => {
    const blob = clips.find((c): c is Blob => c !== null);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [clips]);

  const filter = buildFilterString(colorFilter, faceEnhance);

  return (
    <ScreenShell
      step={4}
      title="Pick your frame"
      subtitle="A solid matte, or a themed border"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row">
        {/* Final preview */}
        <div className="flex flex-1 items-center justify-center p-4">
          <div 
            className="relative [container-type:size]"
            style={{ 
              height: "clamp(120px, 30dvh, 240px)", 
              aspectRatio: "776/389" 
            }}
          >
            <FramedMedia frame={frame} className="h-full w-full">
            {previewUrl && (
              <StopMotionVideo
                src={previewUrl}
                smoothing={faceEnhance.smoothing}
                style={{ filter }}
                className="h-full w-full object-cover"
              />
            )}
            </FramedMedia>
          </div>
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
