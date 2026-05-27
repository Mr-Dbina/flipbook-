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
              className="overflow-hidden rounded-xl bg-ink/80 shadow-md"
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
        <div className="flex min-h-0 flex-[1.1] flex-col gap-5 overflow-y-auto px-2 pb-2">
          <div>
            <h2 className="mb-3 font-display text-xl text-ink">Face enhancement</h2>
            <div className="grid grid-cols-3 gap-3">
              {FACE_ENHANCERS.map((option) => {
                const on = faceEnhance[option.id];
                return (
                  <button
                    key={option.id}
                    onClick={() => toggleFaceEnhance(option.id)}
                    className={`flex flex-col items-center gap-1 rounded-2xl p-4 text-center transition-all active:scale-95 cursor-pointer ${
                      on
                        ? "bg-blush-deep text-white shadow-md ring-2 ring-blush-deep ring-offset-2 ring-offset-card"
                        : "bg-cream text-ink hover:bg-white"
                    }`}
                  >
                    <span className="font-display text-base font-semibold">
                      {option.label}
                    </span>
                    <span
                      className={`text-xs ${on ? "text-white/80" : "text-ink-soft"}`}
                    >
                      {option.description}
                    </span>
                    <span className="mt-1 text-xs font-bold uppercase tracking-wide">
                      {on ? "On" : "Off"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="mb-3 font-display text-xl text-ink">Color filter</h2>
            <div className="grid grid-cols-3 gap-3">
              {COLOR_FILTERS.map((option) => {
                const selected = colorFilter === option.id;
                return (
                  <button
                    key={option.id}
                    onClick={() => setColorFilter(option.id)}
                    className={`rounded-2xl px-3 py-4 font-display text-base font-semibold transition-all active:scale-95 cursor-pointer ${
                      selected
                        ? "bg-blush-deep text-white shadow-md ring-2 ring-blush-deep ring-offset-2 ring-offset-card"
                        : "bg-cream text-ink hover:bg-white"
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
