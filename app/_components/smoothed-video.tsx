"use client";

import { useEffect, useRef } from "react";
import { applyBilateralFilter } from "@/app/_lib/bilateral-filter";

/**
 * A standard `<video>` wrapper supporting live bilateral filtering.
 *
 * When `smoothing` is true, an overlay canvas applies a bilateral (surface
 * blur) filter — smoothing skin while preserving edges across the native
 * framerate playback.
 *
 * The video element is always mounted so toggling props never interrupts
 * playback.
 */
export default function SmoothedVideo({
  src,
  smoothing = false,
  className,
  style,
}: {
  src: string;
  smoothing?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Canvas-based bilateral rendering when smoothing is active
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !smoothing) return;

    let active = true;
    let frameCount = 0;
    let lastTime = -1;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const draw = () => {
      if (!active) return;

      frameCount++;

      // Process every 4th rAF (~15fps) — bilateral filter is imperceptible above this
      if (frameCount % 4 !== 0) {
        requestAnimationFrame(draw);
        return;
      }

      if (video.readyState >= 2 && video.videoWidth > 0 && !video.paused && !video.ended) {
        // Skip if the video frame hasn't actually changed
        if (video.currentTime !== lastTime) {
          lastTime = video.currentTime;

          // Use a downscaled resolution for performance
          const scale = 0.5;
          const w = Math.round(video.videoWidth * scale);
          const h = Math.round(video.videoHeight * scale);

          if (canvas.width !== w) canvas.width = w;
          if (canvas.height !== h) canvas.height = h;

          ctx.drawImage(video, 0, 0, w, h);
          applyBilateralFilter(ctx, w, h);
        }
      }

      requestAnimationFrame(draw);
    };

    const raf = requestAnimationFrame(draw);
    return () => {
      active = false;
      cancelAnimationFrame(raf);
    };
  }, [src, smoothing]);

  return (
    <div
      className={className}
      style={{
        ...style,
        position: className?.includes("absolute") ? "absolute" : "relative",
        overflow: "hidden",
      }}
    >
      {/* Always-mounted video; hidden when smoothing paints to the canvas */}
      <video
        ref={videoRef}
        src={src}
        autoPlay
        loop
        muted
        playsInline
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          opacity: smoothing ? 0 : 1,
          transform: "rotateY(180deg)",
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
          transform: "rotateY(180deg)",
        }}
      />
    </div>
  );
}
