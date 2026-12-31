export type TravelMode = "jump" | "glide" | "cut";

type TravelInput = {
  distance: number;
  viewport: number;
  reduced: boolean;
};

/** Beyond this many viewports the page would race through pinned chapters. */
const GLIDE_LIMIT_IN_VIEWPORTS = 1.75;
const GLIDE_MIN_SECONDS = 0.55;
const GLIDE_MAX_SECONDS = 1.1;

export function planTravel({ distance, viewport, reduced }: TravelInput): TravelMode {
  if (reduced) return "jump";
  return Math.abs(distance) <= viewport * GLIDE_LIMIT_IN_VIEWPORTS ? "glide" : "cut";
}

export function getGlideDuration(distance: number, viewport: number) {
  const viewports = Math.abs(distance) / Math.max(1, viewport);
  return Math.min(GLIDE_MAX_SECONDS, GLIDE_MIN_SECONDS + viewports * 0.32);
}
