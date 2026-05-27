"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ScreenShell from "@/app/_components/screen-shell";
import BoothButton from "@/app/_components/booth-button";
import CameraPreview from "@/app/_components/camera-preview";
import Countdown from "@/app/_components/countdown";
import SmoothedVideo from "@/app/_components/smoothed-video";
import { ArrowRight, Check, Refresh } from "@/app/_components/icons";
import { CLIP_COUNT, useBooth } from "@/app/_lib/booth-context";

const RECORD_MS = 2500;

type Mode = "live" | "countdown" | "recording" | "review" | "strip";

function pickMimeType(): string {
  const candidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
    "video/mp4",
  ];
  for (const type of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return "";
}

export default function CapturePage() {
  const router = useRouter();
  const { clips, setClip } = useBooth();

  const [mode, setMode] = useState<Mode>("live");
  const [current, setCurrent] = useState(0);
  const [cameraReady, setCameraReady] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [reviewUrl, setReviewUrl] = useState<string | null>(null);
  const [stripUrls, setStripUrls] = useState<string[]>([]);
  const [retakeUsed, setRetakeUsed] = useState<boolean[]>(
    Array.from({ length: CLIP_COUNT }, () => false),
  );

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleStream = useCallback((stream: MediaStream | null) => {
    streamRef.current = stream;
    setCameraReady(Boolean(stream));
  }, []);

  const startRecording = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) {
      setMode("live");
      return;
    }
    chunksRef.current = [];
    const mimeType = pickMimeType();
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    recorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: mimeType || "video/webm",
      });
      setRecordedBlob(blob);
      setMode("review");
    };

    recorder.start();
    setMode("recording");
    stopTimerRef.current = setTimeout(() => {
      if (recorder.state !== "inactive") recorder.stop();
    }, RECORD_MS);
  }, []);

  // Preview URL for the just-recorded clip; StrictMode-safe create/revoke.
  useEffect(() => {
    const url = recordedBlob ? URL.createObjectURL(recordedBlob) : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReviewUrl(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [recordedBlob]);

  // Object URLs for the final strip preview.
  useEffect(() => {
    if (mode !== "strip") return;
    const urls = clips
      .filter((c): c is Blob => c !== null)
      .map((blob) => URL.createObjectURL(blob));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStripUrls(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [mode, clips]);

  // Teardown on unmount.
  useEffect(() => {
    return () => {
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") recorder.stop();
    };
  }, []);

  const keepClip = () => {
    if (recordedBlob) setClip(current, recordedBlob);
    setRecordedBlob(null);
    if (current + 1 < CLIP_COUNT) {
      setCurrent((c) => c + 1);
      setMode("live");
    } else {
      setMode("strip");
    }
  };

  const retakeClip = () => {
    setRetakeUsed((prev) => {
      const next = [...prev];
      next[current] = true;
      return next;
    });
    setRecordedBlob(null);
    setMode("live");
  };

  const clipLabel = `Clip ${current + 1} of ${CLIP_COUNT}`;

  return (
    <ScreenShell
      step={2}
      title={mode === "strip" ? "Looking great!" : clipLabel}
      subtitle={
        mode === "strip"
          ? "Here are your three clips"
          : mode === "review"
            ? "Keep it, or retake?"
            : "Strike a pose — each clip is about 2.5 seconds"
      }
    >
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6">
        {mode === "strip" ? (
          <>
            <div className="grid w-full max-w-4xl grid-cols-3 gap-4">
              {stripUrls.map((url, i) => (
                <div
                  key={url}
                  className="animate-fade-in overflow-hidden rounded-2xl bg-ink/80 shadow-md"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <SmoothedVideo
                    src={url}
                    className="aspect-[470/314] w-full object-cover"
                  />
                </div>
              ))}
            </div>
            <BoothButton size="lg" onClick={() => router.push("/enhance")}>
              Continue to styling
              <ArrowRight className="h-5 w-5" />
            </BoothButton>
          </>
        ) : (
          <>
            <div className="relative aspect-video w-full max-w-3xl overflow-hidden rounded-3xl bg-ink shadow-xl">
              <CameraPreview onStream={handleStream} mirrored={true} />

              {mode === "countdown" && <Countdown onComplete={startRecording} />}

              {mode === "recording" && (
                <>
                  <div className="absolute left-4 top-4 z-20 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-sm font-semibold text-white">
                    <span className="h-3 w-3 animate-pulse-soft rounded-full bg-red-500" />
                    REC
                  </div>
                  <div className="absolute inset-x-0 bottom-0 z-20 h-2 bg-black/20">
                    <div
                      className="animate-progress h-full bg-blush-deep"
                      style={{ animationDuration: `${RECORD_MS}ms` }}
                    />
                  </div>
                </>
              )}

              {mode === "review" && reviewUrl && (
                <SmoothedVideo
                  key={reviewUrl}
                  src={reviewUrl}
                  className="absolute inset-0 z-10 h-full w-full object-cover"
                />
              )}
            </div>

            {/* clip progress dots */}
            <div className="flex items-center gap-3">
              {Array.from({ length: CLIP_COUNT }).map((_, i) => (
                <span
                  key={i}
                  className={`h-3 w-3 rounded-full transition-all ${
                    i < current || (i === current && mode === "review")
                      ? "bg-blush-deep"
                      : i === current
                        ? "w-8 bg-blush"
                        : "bg-ink/15"
                  }`}
                />
              ))}
            </div>

            {mode === "live" && (
              <BoothButton
                size="lg"
                disabled={!cameraReady}
                onClick={() => setMode("countdown")}
              >
                {cameraReady && (
                  <span className="h-3 w-3 rounded-full bg-white" />
                )}
                {cameraReady ? "Start recording" : "Waiting for camera…"}
              </BoothButton>
            )}

            {mode === "review" && (
              <div className="flex gap-4">
                <BoothButton
                  variant="secondary"
                  size="lg"
                  disabled={retakeUsed[current]}
                  onClick={retakeClip}
                >
                  <Refresh className="h-5 w-5" />
                  {retakeUsed[current] ? "Retake used" : "Retake"}
                </BoothButton>
                <BoothButton size="lg" onClick={keepClip}>
                  <Check className="h-5 w-5" />
                  Keep
                </BoothButton>
              </div>
            )}

            {(mode === "countdown" || mode === "recording") && (
              <p className="h-[68px] font-display text-lg text-ink-soft">
                {mode === "recording" ? "Recording…" : "Get ready!"}
              </p>
            )}
          </>
        )}
      </div>
    </ScreenShell>
  );
}
