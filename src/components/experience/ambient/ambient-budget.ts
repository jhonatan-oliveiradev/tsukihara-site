export type AmbientBudget = { maxPixelRatio: number; maxPixels: number };

/** Backing-store scale: follows the screen density until the ratio or the pixel budget runs out. */
export function backingScale(
  width: number,
  height: number,
  pixelRatio: number,
  budget: AmbientBudget,
) {
  if (width <= 0 || height <= 0) return 1;
  const density = Math.min(Math.max(1, pixelRatio || 1), budget.maxPixelRatio);
  return Math.min(density, Math.sqrt(budget.maxPixels / (width * height)));
}
