"use client";

import { useEffect, useRef } from "react";
import { applyBilateralFilter } from "@/app/_lib/bilateral-filter";

/**
 * A drop-in replacement for <video autoPlay loop> that forces playback
 * into a quantized "stop-motion" framerate by manually scrubbing currentTime.
 *
 * When `smoothing` is true, an overlay canvas applies a bilateral (surface
 * blur) filter — smoothing skin while preserving edges.
 *
 * The video element is always mounted so toggling props never interrupts
 * playback.
 */
export default function StopMotionVideo({
  src,
  fps = 6,
  smoothing = false,
  className,
  style,
}: {
  src: string;
  fps?: number;
  smoothing?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const smoothingRef = useRef(smoothing);
  smoothingRef.current = smoothing;

  // Single tick loop: scrub the video at `fps` AND optionally paint the
  // bilateral-filtered result onto the canvas every frame.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let active = true;
    let lastTick = performance.now();
    let virtualTime = 0;

    video.pause();

    const frameDurationMs = 1000 / fps;

    const tick = (now: DOMHighResTimeStamp) => {
      if (!active) return;

      if (!video.duration || !Number.isFinite(video.duration)) {
        requestAnimationFrame(tick);
        return;
      }

      const delta = now - lastTick;
      if (delta >= frameDurationMs) {
        lastTick = now - (delta % frameDurationMs);
        virtualTime += 1 / fps;
        if (virtualTime >= video.duration) virtualTime = 0;
        video.currentTime = virtualTime;
      }

      // Paint the bilateral canvas if smoothing is on
      if (smoothingRef.current && video.readyState >= 2) {
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            const scale = 0.5;
            const w = Math.round(video.videoWidth * scale);
            const h = Math.round(video.videoHeight * scale);
            if (canvas.width !== w) canvas.width = w;
            if (canvas.height !== h) canvas.height = h;
            ctx.drawImage(video, 0, 0, w, h);
            applyBilateralFilter(ctx, w, h);
          }
        }
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);

    const onMeta = () => {
      virtualTime = 0;
      video.currentTime = 0;
    };
    video.addEventListener("loadedmetadata", onMeta);

    return () => {
      active = false;
      video.removeEventListener("loadedmetadata", onMeta);
    };
  }, [src, fps]);

  return (
    <div className={className} style={{ ...style, position: "relative", overflow: "hidden" }}>
      {/* Always-mounted video; hidden when smoothing paints to the canvas */}
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          visibility: smoothing ? "hidden" : "visible",
        }}
      />
      {/* Canvas overlay — only visible when smoothing is active */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: smoothing ? "block" : "none",
        }}
      />
    </div>
  );
}
