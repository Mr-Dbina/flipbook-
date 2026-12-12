"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ScreenShell from "@/app/_components/screen-shell";
import BoothButton from "@/app/_components/booth-button";
import SmoothedVideo from "@/app/_components/smoothed-video";
import { ArrowLeft, ArrowRight } from "@/app/_components/icons";
import { useBooth } from "@/app/_lib/booth-context";
import {
  COLOR_FILTERS,
  FACE_ENHANCERS,
  buildFilterString,
} from "@/app/_lib/filters";

export default function EnhancePage() {
  const router = useRouter();
  const { clips, hasAllClips, faceEnhance, colorFilter, toggleFaceEnhance, setColorFilter } =
    useBooth();
  const [urls, setUrls] = useState<string[]>([]);

  // Kiosk guard: no clips means someone jumped here directly.
  useEffect(() => {
    if (!hasAllClips) router.replace("/");
  }, [hasAllClips, router]);

  // Object-URL lifecycle synced to the clips: create on change, revoke on
  // cleanup. StrictMode-safe (revoke + recreate on the double-invoke), which the
  // useMemo alternative is not — so we opt out of set-state-in-effect here.
  useEffect(() => {
    const made = clips
      .filter((c): c is Blob => c !== null)
      .map((blob) => URL.createObjectURL(blob));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrls(made);
    return () => made.forEach((u) => URL.revokeObjectURL(u));
  }, [clips]);

  const filter = buildFilterString(colorFilter, faceEnhance);

  return (
    <ScreenShell
      step={3}
      title="Enhance & filter"
      subtitle="Make it glow — changes preview instantly"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row">
        {/* Live preview filmstrip */}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3">
          {urls.map((url) => (
            <div
              key={url}
              className="overflow-hidden border-2 border-white bg-black"
            >
              <SmoothedVideo
                src={url}
                smoothing={faceEnhance.smoothing || faceEnhance.beauty}
                style={{ filter }}
                className="aspect-[470/314] w-[clamp(120px,16vw,190px)] object-cover"
              />
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex min-h-0 flex-[1.1] flex-col gap-5 overflow-y-auto pb-2">
          <div>
            <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white/50">
              01 // Face enhancement
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {FACE_ENHANCERS.map((option) => {
                const on = faceEnhance[option.id];
                return (
                  <button
                    key={option.id}
                    onClick={() => toggleFaceEnhance(option.id)}
                    className={`flex flex-col items-center gap-1 border-2 p-4 text-center transition-transform active:translate-x-1 active:translate-y-1 cursor-pointer ${
                      on
                        ? "border-black bg-neon-lime text-black shadow-brutal-white"
                        : "border-white/15 bg-surface-raised text-white hover:border-white"
                    }`}
                  >
                    <span className="font-display text-base font-bold uppercase tracking-[-0.01em]">
                      {option.label}
                    </span>
                    <span className={`text-xs ${on ? "text-black/70" : "text-white/50"}`}>
                      {option.description}
                    </span>
                    <span
                      className={`mt-1 border-2 px-2 py-0.5 font-mono text-[0.6rem] font-bold uppercase tracking-[0.1em] ${
                        on
                          ? "border-black bg-black text-neon-lime"
                          : "border-white/30 text-white/40"
                      }`}
                    >
                      {on ? "[ACTIVE]" : "Off"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white/50">
              02 // Color filter
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {COLOR_FILTERS.map((option) => {
                const selected = colorFilter === option.id;
                return (
                  <button
                    key={option.id}
                    onClick={() => setColorFilter(option.id)}
                    className={`border-2 px-3 py-4 font-display text-base font-bold uppercase tracking-[-0.01em] transition-transform active:translate-x-1 active:translate-y-1 cursor-pointer ${
                      selected
                        ? "border-black bg-electric-blue text-black shadow-brutal-white"
                        : "border-white/15 bg-surface-raised text-white hover:border-white"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex shrink-0 items-center justify-between gap-4">
        <BoothButton variant="secondary" onClick={() => router.push("/capture")}>
          <ArrowLeft className="h-5 w-5" />
          Back
        </BoothButton>
        <BoothButton size="lg" onClick={() => router.push("/frame")}>
          Choose a frame
          <ArrowRight className="h-5 w-5" />
        </BoothButton>
      </div>
    </ScreenShell>
  );
}
