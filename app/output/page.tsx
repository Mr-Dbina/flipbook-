"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ScreenShell from "@/app/_components/screen-shell";
import BoothButton from "@/app/_components/booth-button";
import { Download, Printer } from "@/app/_components/icons";
import { useBooth } from "@/app/_lib/booth-context";
import { buildFilterString } from "@/app/_lib/filters";
import { extractFlipbookFrames } from "@/app/_lib/extract-frames";
import { buildFlipbookPdf, downloadBlob } from "@/app/_lib/build-pdf";

const FRAMES_PER_CLIP = 6;
const MIN_PRINT_MS = 2600;
const FLIP_MS = 120;
const THANKS_RESET_MS = 25000;

/** A bound flip book that thumbs through the baked pages. */
function FlipbookPlayer({ pages }: { pages: string[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (pages.length === 0) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % pages.length);
    }, FLIP_MS);
    return () => clearInterval(timer);
  }, [pages.length]);

  if (pages.length === 0) return null;

  return (
    <div className="[perspective:1200px]">
      <div className="relative">
        {/* page-stack thickness peeking out behind */}
        <div className="absolute inset-0 translate-x-[6px] translate-y-[6px] rounded-r-xl bg-ink/15" />
        <div className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-r-xl bg-ink/25" />
        {/* booklet body */}
        <div className="relative flex overflow-hidden rounded-xl shadow-2xl shadow-ink/25">
          <img
            src={pages[index]}
            alt="Flip book page"
            className="block h-[38cqh] w-auto object-cover"
          />
        </div>
      </div>
    </div>
  );
}

export default function OutputPage() {
  const router = useRouter();
  const { clips, hasAllClips, frame, faceEnhance, colorFilter, reset } = useBooth();

  const [phase, setPhase] = useState<"printing" | "thanks">("printing");
  const [progress, setProgress] = useState(0);
  const [pages, setPages] = useState<string[]>([]);
  const [downloading, setDownloading] = useState(false);
  const startedRef = useRef(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Kick off frame extraction once.
  useEffect(() => {
    if (!hasAllClips) {
      router.replace("/");
      return;
    }
    if (startedRef.current) return;
    startedRef.current = true;

    const startedAt = Date.now();
    const blobs = clips.filter((c): c is Blob => c !== null);
    const filter = buildFilterString(colorFilter, faceEnhance);

    extractFlipbookFrames(blobs, {
      framesPerClip: FRAMES_PER_CLIP,
      filter,
      frame,
      smoothing: faceEnhance.smoothing,
      onProgress: (done, total) => setProgress(done / total),
    })
      .then((result) => {
        setPages(result);
        const wait = Math.max(0, MIN_PRINT_MS - (Date.now() - startedAt));
        setTimeout(() => setPhase("thanks"), wait);
      })
      .catch(() => {
        setTimeout(() => setPhase("thanks"), 600);
      });
  }, [hasAllClips, clips, frame, faceEnhance, colorFilter, router]);

  const handleDownload = useCallback(async (pagesToDownload: string[]) => {
    if (pagesToDownload.length === 0) return;
    try {
      const blob = await buildFlipbookPdf(pagesToDownload);
      downloadBlob(blob, "flipbook.pdf");
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Auto-download once ready
  const downloadedRef = useRef(false);
  useEffect(() => {
    if (phase === "thanks" && pages.length > 0 && !downloadedRef.current) {
      downloadedRef.current = true;
      handleDownload(pages);
    }
  }, [phase, pages, handleDownload]);

  // Auto-reset back home after the thank-you beat (kiosk safety net).
  useEffect(() => {
    if (phase !== "thanks") return;
    resetTimerRef.current = setTimeout(() => {
      reset();
      router.push("/");
    }, THANKS_RESET_MS);
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, [phase, reset, router]);

  const startOver = useCallback(() => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    reset();
    router.push("/");
  }, [reset, router]);



  return (
    <ScreenShell
      title={phase === "printing" ? "Printing your flip book…" : "Thank you!"}
      subtitle={
        phase === "printing"
          ? "Slicing your clips into pages and binding them up"
          : "Collect your flip book below the screen"
      }
    >
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-5">
        {phase === "printing" ? (
          <>
            <span className="flex h-28 w-28 items-center justify-center rounded-3xl bg-blush-soft text-blush-deep animate-pulse-soft">
              <Printer className="h-14 w-14" />
            </span>
            <div className="w-full max-w-md">
              <div className="h-4 overflow-hidden rounded-full bg-cream shadow-inner">
                <div
                  className="h-full rounded-full bg-blush-deep transition-all duration-200"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
              <p className="mt-3 text-center font-display text-lg text-ink-soft">
                {Math.round(progress * 100)}%
              </p>
            </div>
          </>
        ) : (
          <>
            <FlipbookPlayer pages={pages} />
            <p className="text-center font-display text-xl text-ink">
              Flip through it to watch your moment play
            </p>
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <BoothButton variant="secondary" onClick={startOver}>
                Start over
              </BoothButton>
            </div>
          </>
        )}
      </div>
    </ScreenShell>
  );
}
