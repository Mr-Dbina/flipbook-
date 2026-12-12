import type { FrameChoice } from "@/app/_lib/booth-context";

/**
 * Frame definitions for stage 5. Two kinds:
 *  - solid: a flat pastel matte border (the swatch grid)
 *  - themed: a pastel border decorated with a repeating drawn motif
 * Motifs are drawn as vector shapes (canvas paths for the baked pages, SVG for
 * previews) — never emoji.
 */

export type SolidSwatch = { value: string; label: string };

export const SOLID_SWATCHES: SolidSwatch[] = [
  { value: "#ccff00", label: "Acid" },
  { value: "#00f0ff", label: "Electric" },
  { value: "#ff4d00", label: "Hyper" },
  { value: "#ffffff", label: "Bone" },
  { value: "#a1a1aa", label: "Chrome" },
  { value: "#52525b", label: "Slate" },
  { value: "#18181b", label: "Graphite" },
  { value: "#09090b", label: "Ink" },
];

export type MotifType = "heart" | "star" | "dot" | "flower" | "confetti";

export type ThemedFrame = {
  id: string;
  label: string;
  /** Border colour. */
  bg: string;
  motif: MotifType;
  /** Colour of the drawn motif. */
  motifColor: string;
};

export const THEMED_FRAMES: ThemedFrame[] = [
  { id: "hearts", label: "Sweetheart", bg: "#ff4d00", motif: "heart", motifColor: "#ffffff" },
  { id: "stars", label: "Stardust", bg: "#09090b", motif: "star", motifColor: "#ccff00" },
  { id: "blossom", label: "Blossom", bg: "#00f0ff", motif: "flower", motifColor: "#09090b" },
  { id: "polka", label: "Polka", bg: "#ccff00", motif: "dot", motifColor: "#09090b" },
  { id: "confetti", label: "Confetti", bg: "#18181b", motif: "confetti", motifColor: "#ffffff" },
];

const themedById = new Map(THEMED_FRAMES.map((f) => [f.id, f]));

export const CONFETTI_PALETTE = ["#ccff00", "#00f0ff", "#ff4d00", "#ffffff", "#a1a1aa"];

export type ResolvedFrame = {
  borderColor: string;
  motif: MotifType | null;
  motifColor: string;
  label: string;
};

export function resolveFrame(frame: FrameChoice): ResolvedFrame {
  if (frame.kind === "themed") {
    const themed = themedById.get(frame.value);
    if (themed) {
      return {
        borderColor: themed.bg,
        motif: themed.motif,
        motifColor: themed.motifColor,
        label: themed.label,
      };
    }
  }
  return { borderColor: frame.value, motif: null, motifColor: "#ffffff", label: "Solid" };
}

/** Border thickness as a fraction of the smaller canvas dimension. */
export const FRAME_BORDER_RATIO = 0.09;

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  spikes: number,
) {
  let rot = -Math.PI / 2;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
  for (let i = 0; i < spikes; i++) {
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
  }
  ctx.closePath();
  ctx.fill();
}

function drawMotif(
  ctx: CanvasRenderingContext2D,
  type: MotifType,
  cx: number,
  cy: number,
  size: number,
  color: string,
) {
  ctx.fillStyle = color;
  const s = size;
  switch (type) {
    case "dot":
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.32, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "heart": {
      const w = s * 0.8;
      const topY = cy - w * 0.25;
      ctx.beginPath();
      ctx.moveTo(cx, cy + w * 0.36);
      ctx.bezierCurveTo(cx + w * 0.5, cy - w * 0.05, cx + w * 0.5, topY - w * 0.15, cx, cy - w * 0.1);
      ctx.bezierCurveTo(cx - w * 0.5, topY - w * 0.15, cx - w * 0.5, cy - w * 0.05, cx, cy + w * 0.36);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "star":
      drawStar(ctx, cx, cy, s * 0.5, s * 0.22, 5);
      break;
    case "flower": {
      const petalR = s * 0.22;
      const dist = s * 0.26;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, petalR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffce5c";
      ctx.beginPath();
      ctx.arc(cx, cy, petalR * 0.75, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
}

/**
 * Draw the frame background (solid color) and its motifs onto a full page canvas.
 * This simulates the physical card of the flipbook page.
 */
export function drawPageBackground(
  ctx: CanvasRenderingContext2D,
  frame: FrameChoice,
  width: number,
  height: number,
): void {
  const resolved = resolveFrame(frame);

  ctx.save();
  ctx.fillStyle = resolved.borderColor;
  ctx.fillRect(0, 0, width, height);

  if (resolved.motif) {
    const count = 5;
    const padding = 0; // Motifs placed near the top and bottom edges
    // The motif size and border logic from before:
    const border = Math.round(height * 0.08); // proportional boundary
    const size = border * 0.7;

    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) / count) * width;
      const isConfetti = resolved.motif === "confetti";
      const type = isConfetti ? "dot" : resolved.motif;
      const color = isConfetti
        ? CONFETTI_PALETTE[i % CONFETTI_PALETTE.length]
        : resolved.motifColor;
      drawMotif(ctx, type, x, border / 2, size, color);
      drawMotif(ctx, type, x, height - border / 2, size, color);
    }
  }
  ctx.restore();
}
