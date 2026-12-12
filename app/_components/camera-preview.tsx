"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BoothButton from "@/app/_components/booth-button";
import { Camera } from "@/app/_components/icons";

type Status = "loading" | "ready" | "error";

type Props = {
  /** CSS filter string applied live to the preview. */
  filter?: string;
  /** Mirror the preview horizontally (off by default to match recorded output). */
  mirrored?: boolean;
  /** Receives the live stream when ready, or null on error/teardown. */
  onStream?: (stream: MediaStream | null) => void;
  className?: string;
};

export default function CameraPreview({
  filter = "none",
  mirrored = false,
  onStream,
  className = "",
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onStreamRef = useRef(onStream);
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    onStreamRef.current = onStream;
  });

  // No synchronous setState here: the first statement is the awaited
  // getUserMedia, so status updates happen only after the await.
  const start = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setStatus("ready");
      onStreamRef.current?.(stream);
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      setMessage(
        name === "NotAllowedError"
          ? "Camera permission was blocked. Please allow access and try again."
          : name === "NotFoundError"
            ? "No camera was found on this device."
            : "We couldn't start the camera. Please try again.",
      );
      setStatus("error");
      onStreamRef.current?.(null);
    }
  }, []);

  useEffect(() => {
    // Acquiring the camera is external-system synchronization; status is only
    // set after the awaited getUserMedia resolves/rejects.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    start();
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [start]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <video
        ref={videoRef}
        muted
        playsInline
        autoPlay
        style={{
          filter,
          transform: mirrored ? "rotateY(180deg)" : undefined,
        }}
        className={`h-full w-full object-cover ${className}`}
      />

      {status === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 text-white">
          <span className="h-10 w-10 animate-spin border-2 border-white/20 border-t-neon-lime" />
          <p className="font-mono text-xs uppercase tracking-[0.12em]">Waking up the camera…</p>
        </div>
      )}

      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-surface-dark px-8 text-center">
          <span className="flex h-16 w-16 items-center justify-center border-2 border-hyper-orange bg-surface-raised text-hyper-orange">
            <Camera className="h-8 w-8" />
          </span>
          <p className="max-w-sm font-mono text-sm uppercase tracking-[0.06em] text-white/70">{message}</p>
          <BoothButton
            onClick={() => {
              setStatus("loading");
              start();
            }}
          >
            Try again
          </BoothButton>
        </div>
      )}
    </div>
  );
}
