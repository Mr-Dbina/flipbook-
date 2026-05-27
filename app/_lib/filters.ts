import type { ColorFilter, FaceEnhance } from "@/app/_lib/booth-context";

/**
 * The single source of truth for how the session's enhancement choices map to
 * a CSS `filter` string. The same string is used three ways so the result is
 * WYSIWYG: the live camera preview, the enhance-screen preview, and the canvas
 * `ctx.filter` used while baking the extracted flip-book frames.
 */

export type ColorFilterOption = {
  id: ColorFilter;
  label: string;
  /** CSS filter fragment (empty for "none"). */
  css: string;
};

export const COLOR_FILTERS: ColorFilterOption[] = [
  { id: "none", label: "Original", css: "" },
  { id: "vivid", label: "Vivid", css: "saturate(1.9) contrast(1.2)" },
  {
    id: "vintage",
    label: "Vintage",
    css: "sepia(0.6) saturate(1.2) contrast(1.1) brightness(1.05)",
  },
  { id: "bw", label: "B & W", css: "grayscale(1) contrast(1.25)" },
  {
    id: "warm",
    label: "Warm",
    css: "sepia(0.4) saturate(1.4) brightness(1.08)",
  },
  {
    id: "cool",
    label: "Cool",
    css: "hue-rotate(-20deg) saturate(1.3) brightness(1.05)",
  },
];

export type FaceEnhanceOption = {
  id: keyof FaceEnhance;
  label: string;
  description: string;
  css: string;
};

export const FACE_ENHANCERS: FaceEnhanceOption[] = [
  {
    id: "smoothing",
    label: "Smoothing",
    description: "Softens skin texture",
    css: "", // Handled by bilateral filter, not CSS
  },
  {
    id: "brightness",
    label: "Brightness",
    description: "Brightens the shot",
    css: "brightness(1.25)",
  },
  {
    id: "beauty",
    label: "Beauty",
    description: "Glow + gentle pop",
    css: "brightness(1.12) saturate(1.15)", // blur handled by bilateral filter
  },
];

const colorCssById = new Map(COLOR_FILTERS.map((f) => [f.id, f.css]));

/**
 * Build the combined CSS filter string for the given choices. Returns "none"
 * (a valid CSS `filter` value) when nothing is selected.
 */
export function buildFilterString(
  colorFilter: ColorFilter,
  faceEnhance: FaceEnhance,
): string {
  const parts: string[] = [];

  const colorCss = colorCssById.get(colorFilter);
  if (colorCss) parts.push(colorCss);

  for (const option of FACE_ENHANCERS) {
    if (faceEnhance[option.id]) parts.push(option.css);
  }

  return parts.length > 0 ? parts.join(" ") : "none";
}
