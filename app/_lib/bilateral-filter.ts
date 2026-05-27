/**
 * Fast approximated bilateral filter ("surface blur").
 *
 * Instead of a true per-pixel bilateral kernel (O(n·r²)), this uses a
 * two-pass approach:
 *   1. Create a gaussian-blurred copy of the frame.
 *   2. For each pixel, compare the original to the blurred version.
 *      - If the color difference is small (smooth area like skin), blend
 *        toward the blurred version.
 *      - If the color difference is large (edge), keep the original.
 *
 * This gives bilateral-like results (smooth skin, sharp edges) at a
 * fraction of the cost, making it viable at 6 fps in the browser.
 */

/**
 * Apply a fast approximate bilateral filter in-place on a canvas.
 * @param ctx       – The 2D context of the canvas to filter.
 * @param width     – Canvas width.
 * @param height    – Canvas height.
 * @param radius    – Blur kernel radius (default 4).
 * @param threshold – Color-difference threshold (0-255). Pixels whose
 *                    blurred color differs by more than this from the
 *                    original are left untouched (edges preserved).
 *                    Default 30 — tuned for skin tones.
 * @param strength  – Blend strength 0-1. 1 = full smoothing within
 *                    threshold, 0 = no effect. Default 0.75.
 */
export function applyBilateralFilter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  radius = 4,
  threshold = 30,
  strength = 0.75,
): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const src = imageData.data; // Uint8ClampedArray RGBA

  // --- Pass 1: Build a box-blurred copy (fast approximation of gaussian) ---
  const blurred = new Uint8ClampedArray(src);

  // Horizontal pass
  boxBlurH(blurred, width, height, radius);
  // Vertical pass
  boxBlurV(blurred, width, height, radius);

  // --- Pass 2: Selective blend ---
  for (let i = 0; i < src.length; i += 4) {
    const dr = src[i] - blurred[i];
    const dg = src[i + 1] - blurred[i + 1];
    const db = src[i + 2] - blurred[i + 2];

    // Perceived luminance difference (fast approximation)
    const diff = Math.abs(dr) * 0.3 + Math.abs(dg) * 0.59 + Math.abs(db) * 0.11;

    if (diff < threshold) {
      // Smooth region → blend toward blurred
      const t = strength * (1 - diff / threshold); // fade near edges
      src[i] = src[i] + (blurred[i] - src[i]) * t;
      src[i + 1] = src[i + 1] + (blurred[i + 1] - src[i + 1]) * t;
      src[i + 2] = src[i + 2] + (blurred[i + 2] - src[i + 2]) * t;
    }
    // else: edge pixel — keep original
  }

  ctx.putImageData(imageData, 0, 0);
}

/** Horizontal box blur in-place on RGBA buffer. */
function boxBlurH(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  r: number,
): void {
  const diameter = r * 2 + 1;
  const temp = new Uint8ClampedArray(w * 4);

  for (let y = 0; y < h; y++) {
    const rowOffset = y * w * 4;

    // Seed the accumulator with the first pixel repeated
    let rSum = data[rowOffset] * (r + 1);
    let gSum = data[rowOffset + 1] * (r + 1);
    let bSum = data[rowOffset + 2] * (r + 1);

    for (let i = 1; i <= r; i++) {
      const idx = rowOffset + Math.min(i, w - 1) * 4;
      rSum += data[idx];
      gSum += data[idx + 1];
      bSum += data[idx + 2];
    }

    for (let x = 0; x < w; x++) {
      // Add the next pixel entering the window
      const addIdx = rowOffset + Math.min(x + r, w - 1) * 4;
      // Subtract the pixel leaving the window
      const subIdx = rowOffset + Math.max(x - r - 1, 0) * 4;

      rSum += data[addIdx] - data[subIdx];
      gSum += data[addIdx + 1] - data[subIdx + 1];
      bSum += data[addIdx + 2] - data[subIdx + 2];

      const ti = x * 4;
      temp[ti] = (rSum / diameter) | 0;
      temp[ti + 1] = (gSum / diameter) | 0;
      temp[ti + 2] = (bSum / diameter) | 0;
    }

    // Copy row back
    for (let x = 0; x < w; x++) {
      const si = x * 4;
      const di = rowOffset + si;
      data[di] = temp[si];
      data[di + 1] = temp[si + 1];
      data[di + 2] = temp[si + 2];
    }
  }
}

/** Vertical box blur in-place on RGBA buffer. */
function boxBlurV(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  r: number,
): void {
  const diameter = r * 2 + 1;
  const stride = w * 4;
  const temp = new Uint8ClampedArray(h * 4);

  for (let x = 0; x < w; x++) {
    const colOffset = x * 4;

    let rSum = data[colOffset] * (r + 1);
    let gSum = data[colOffset + 1] * (r + 1);
    let bSum = data[colOffset + 2] * (r + 1);

    for (let i = 1; i <= r; i++) {
      const idx = colOffset + Math.min(i, h - 1) * stride;
      rSum += data[idx];
      gSum += data[idx + 1];
      bSum += data[idx + 2];
    }

    for (let y = 0; y < h; y++) {
      const addIdx = colOffset + Math.min(y + r, h - 1) * stride;
      const subIdx = colOffset + Math.max(y - r - 1, 0) * stride;

      rSum += data[addIdx] - data[subIdx];
      gSum += data[addIdx + 1] - data[subIdx + 1];
      bSum += data[addIdx + 2] - data[subIdx + 2];

      const ti = y * 4;
      temp[ti] = (rSum / diameter) | 0;
      temp[ti + 1] = (gSum / diameter) | 0;
      temp[ti + 2] = (bSum / diameter) | 0;
    }

    // Copy column back
    for (let y = 0; y < h; y++) {
      const di = colOffset + y * stride;
      const si = y * 4;
      data[di] = temp[si];
      data[di + 1] = temp[si + 1];
      data[di + 2] = temp[si + 2];
    }
  }
}
