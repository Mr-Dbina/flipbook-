import type { FrameChoice } from "@/app/_lib/booth-context";
import { drawPageBackground } from "@/app/_lib/frames";
import { applyBilateralFilter } from "@/app/_lib/bilateral-filter";

/**
 * Turns the recorded clips into the sequential still pages of the flip book.
 * Each clip is loaded into an offscreen <video>, seeked across its duration,
 * and every sampled position is drawn to a canvas with the chosen color/face
 * filter baked in (ctx.filter) plus the frame border composited on top.
 */

export type ExtractOptions = {
  /** Pages sampled per clip. */
  framesPerClip: number;
  /** Combined CSS filter string from buildFilterString(). */
  filter: string;
  frame: FrameChoice;
  /** Whether "smoothing" face-enhance is active. */
  smoothing?: boolean;
  /** Cap the longer page edge for reasonable data-URL sizes. */
  maxWidth?: number;
  /** Reports overall progress as pages are produced. */
  onProgress?: (done: number, total: number) => void;
};

function waitFor(el: HTMLMediaElement, event: string): Promise<void> {
  return new Promise((resolve) => {
    const handler = () => {
      el.removeEventListener(event, handler);
      resolve();
    };
    el.addEventListener(event, handler);
  });
}

/**
 * Load a clip into a <video> and ensure it reports a finite duration.
 * MediaRecorder webm blobs often report Infinity until seeked to the end.
 */
async function loadClip(blob: Blob): Promise<HTMLVideoElement> {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = URL.createObjectURL(blob);

  await waitFor(video, "loadedmetadata");

  if (!Number.isFinite(video.duration) || video.duration === 0) {
    await new Promise<void>((resolve) => {
      const onUpdate = () => {
        if (Number.isFinite(video.duration) && video.duration > 0) {
          video.removeEventListener("durationchange", onUpdate);
          resolve();
        }
      };
      video.addEventListener("durationchange", onUpdate);
      // Seeking far past the end forces the browser to compute real duration.
      video.currentTime = 1e6;
    });
    video.currentTime = 0;
    await waitFor(video, "seeked");
  }

  return video;
}

async function seekTo(video: HTMLVideoElement, time: number): Promise<void> {
  const seeked = waitFor(video, "seeked");
  video.currentTime = time;
  await seeked;
}

export async function extractFlipbookFrames(
  clips: Blob[],
  options: ExtractOptions,
): Promise<string[]> {
  const { framesPerClip, filter, frame, smoothing, onProgress } = options;
  const total = clips.length * framesPerClip;
  const pages: string[] = [];

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  // Representing the 776x389 mockup aspect ratio scaled up (2x) for print quality.
  const pageW = 1552;
  const pageH = 778;
  canvas.width = pageW;
  canvas.height = pageH;

  // Offscreen canvas to safely bake video filters without clip/texture interference.
  const tempCanvas = document.createElement("canvas");
  const tempCtx = tempCanvas.getContext("2d", { willReadFrequently: true });
  if (!tempCtx) throw new Error("Temp Canvas 2D context unavailable");

  // Bake the heavy vector background & motifs ONCE since they're identical on all pages
  const bgCanvas = document.createElement("canvas");
  bgCanvas.width = pageW;
  bgCanvas.height = pageH;
  const bgCtx = bgCanvas.getContext("2d");
  if (!bgCtx) throw new Error("Bg Canvas context unavailable");
  drawPageBackground(bgCtx, frame, pageW, pageH);

  // The geometry layout from globals.css: 
  // left 35.052%, top 10.026%, w 60.567%, h 80.720%, radius 3.6cqh
  const areaX = pageW * 0.35052;
  const areaY = pageH * 0.10026;
  const areaW = pageW * 0.60567;
  const areaH = pageH * 0.80720;
  const radius = pageH * 0.036;

  for (const clip of clips) {
    const video = await loadClip(clip);
    const duration = video.duration;

    for (let i = 0; i < framesPerClip; i++) {
      // Spread samples from the start to just before the end.
      const fraction = framesPerClip === 1 ? 0 : i / (framesPerClip - 1);
      const time = Math.min(duration * 0.985, fraction * duration);
      await seekTo(video, time);

      // 1. Draw the pre-baked background (color + vector motifs)
      ctx.drawImage(bgCanvas, 0, 0);
      
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(areaX, areaY, areaW, areaH, radius);
      ctx.clip(); // Restrict the video drawing to this rounded shape

      // 3. Draw video into placeholder preserving aspect ratio (object-fit: cover)
      const ratio = video.videoWidth / video.videoHeight;
      let w = areaW;
      let h = w / ratio;
      if (h < areaH) {
        h = areaH;
        w = h * ratio;
      }
      const x = areaX + (areaW - w) / 2;
      const y = areaY + (areaH - h) / 2;
      
      // Bake the filter natively onto a flat canvas first.
      // This bypasses browser bugs where filters combined with video textures
      // and clipping masks drop unpredictably across sequential renders.
      if (tempCanvas.width !== video.videoWidth) tempCanvas.width = video.videoWidth;
      if (tempCanvas.height !== video.videoHeight) tempCanvas.height = video.videoHeight;
      
      tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
      tempCtx.filter = filter && filter !== "none" ? filter : "none";
      tempCtx.save();
      tempCtx.translate(tempCanvas.width, 0);
      tempCtx.scale(-1, 1);
      tempCtx.drawImage(video, 0, 0);
      tempCtx.restore();
      tempCtx.filter = "none"; // Reset before bilateral

      // Apply bilateral skin smoothing if enabled
      if (smoothing) {
        applyBilateralFilter(tempCtx, tempCanvas.width, tempCanvas.height);
      }

      // Draw the flattened filtered image onto the main clipped canvas.
      ctx.drawImage(tempCanvas, x, y, w, h);
      ctx.restore(); // Drop the clip so next frame can draw over the whole page

      pages.push(canvas.toDataURL("image/jpeg", 0.82));
      onProgress?.(pages.length, total);
    }

    URL.revokeObjectURL(video.src);
  }

  return pages;
}

// ---------------------------------------------------------------------------
// Two-phase extraction for the frame preview page:
//   1. extractRawFrames  — expensive (video decode, seek, filters, bilateral)
//   2. compositePages    — cheap    (draw cached bitmaps + frame border)
// ---------------------------------------------------------------------------

export type RawFrameOptions = {
  framesPerClip: number;
  filter: string;
  smoothing?: boolean;
};

/**
 * Phase 1 — Extract filtered video frames WITHOUT frame borders.
 * Returns ImageBitmaps that can be cheaply composited with any frame later.
 */
export async function extractRawFrames(
  clips: Blob[],
  options: RawFrameOptions,
): Promise<ImageBitmap[]> {
  const { framesPerClip, filter, smoothing } = options;
  const bitmaps: ImageBitmap[] = [];

  const tempCanvas = document.createElement("canvas");
  const tempCtx = tempCanvas.getContext("2d", { willReadFrequently: true });
  if (!tempCtx) throw new Error("Canvas 2D context unavailable");

  for (const clip of clips) {
    const video = await loadClip(clip);
    const duration = video.duration;

    for (let i = 0; i < framesPerClip; i++) {
      const fraction = framesPerClip === 1 ? 0 : i / (framesPerClip - 1);
      const time = Math.min(duration * 0.985, fraction * duration);
      await seekTo(video, time);

      if (tempCanvas.width !== video.videoWidth) tempCanvas.width = video.videoWidth;
      if (tempCanvas.height !== video.videoHeight) tempCanvas.height = video.videoHeight;

      tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
      tempCtx.filter = filter && filter !== "none" ? filter : "none";
      tempCtx.save();
      tempCtx.translate(tempCanvas.width, 0);
      tempCtx.scale(-1, 1);
      tempCtx.drawImage(video, 0, 0);
      tempCtx.restore();
      tempCtx.filter = "none";

      if (smoothing) {
        applyBilateralFilter(tempCtx, tempCanvas.width, tempCanvas.height);
      }

      bitmaps.push(await createImageBitmap(tempCanvas));
    }

    URL.revokeObjectURL(video.src);
  }

  return bitmaps;
}

let cachedBgCanvas: HTMLCanvasElement | null = null;
let cachedFrameId: string | null = null;

/**
 * Phase 2 — Real-time on-the-fly rendering.
 * Instead of encoding 18 JPEGs to Data URLs (which blocks the thread),
 * this draws the composite directly to an HTMLCanvasElement on every tick.
 * The frame motifs/colors are cached so it runs in < 1ms per frame.
 */
export function renderPreviewCanvas(
  targetCanvas: HTMLCanvasElement,
  bmp: ImageBitmap,
  frame: FrameChoice,
) {
  const pageW = 1552;
  const pageH = 778;

  if (targetCanvas.width !== pageW) targetCanvas.width = pageW;
  if (targetCanvas.height !== pageH) targetCanvas.height = pageH;
  const ctx = targetCanvas.getContext("2d");
  if (!ctx) return;

  const frameId = frame.kind === "solid" ? frame.value : frame.value;
  if (!cachedBgCanvas || cachedFrameId !== frameId) {
    cachedBgCanvas = document.createElement("canvas");
    cachedBgCanvas.width = pageW;
    cachedBgCanvas.height = pageH;
    const bgCtx = cachedBgCanvas.getContext("2d")!;
    drawPageBackground(bgCtx, frame, pageW, pageH);
    cachedFrameId = frameId;
  }

  // Draw background
  ctx.drawImage(cachedBgCanvas, 0, 0);

  const areaX = pageW * 0.35052;
  const areaY = pageH * 0.10026;
  const areaW = pageW * 0.60567;
  const areaH = pageH * 0.80720;
  const radius = pageH * 0.036;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(areaX, areaY, areaW, areaH, radius);
  ctx.clip();

  const ratio = bmp.width / bmp.height;
  let w = areaW;
  let h = w / ratio;
  if (h < areaH) {
    h = areaH;
    w = h * ratio;
  }
  const x = areaX + (areaW - w) / 2;
  const y = areaY + (areaH - h) / 2;

  ctx.drawImage(bmp, x, y, w, h);
  ctx.restore();
}
