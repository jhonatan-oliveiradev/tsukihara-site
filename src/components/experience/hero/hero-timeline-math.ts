export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const rangeProgress = (progress: number, start: number, end: number) => {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp01((progress - start) / (end - start));
};

export const smoothRange = (progress: number, start: number, end: number) => {
  const value = rangeProgress(progress, start, end);
  return value * value * (3 - 2 * value);
};

export type HeroPhaseWeights = {
  serenity: number;
  omen: number;
  eclipse: number;
  awakening: number;
  crimson: number;
  resolve: number;
};

export const phaseWeights = (progress: number): HeroPhaseWeights => ({
  serenity: rangeProgress(progress, 0, 0.12),
  omen: rangeProgress(progress, 0.12, 0.28),
  eclipse: rangeProgress(progress, 0.28, 0.48),
  awakening: rangeProgress(progress, 0.48, 0.68),
  crimson: rangeProgress(progress, 0.68, 0.86),
  resolve: rangeProgress(progress, 0.86, 1),
});

/**
 * Acts of the pinned hero, as fractions of its real scroll distance.
 * The timeline is authored on this same scale, so a value here is a place in the scroll.
 */
export const HERO_ACTS = {
  /** The shadow crosses the moon and the scene turns crimson behind it. */
  transit: [0.02, 0.5],
  /** The crimson key visual holds still so it can be read. */
  crimsonHold: [0.5, 0.56],
  /** The shadow grows from the moon until it swallows the frame. */
  curtain: [0.56, 0.7],
  /** Owned by use-memory-bridge.ts. */
  bridge: [0.7, 1],
} as const;

/**
 * Semantic beats shared by the moon choreography and hero copy, on the same scale.
 *
 * contact: the shadow visibly bites the yellow moon.
 * crimson: totality has passed and the Crimson Moon owns the scene.
 */
export const HERO_ECLIPSE_BEATS = {
  contact: 0.08,
  crimson: 0.33,
} as const;

export type HeroCopyPhase = "intro" | "transit" | "crimson";

export const heroCopyPhase = (progress: number): HeroCopyPhase => {
  if (progress < HERO_ECLIPSE_BEATS.contact) return "intro";
  if (progress < HERO_ECLIPSE_BEATS.crimson) return "transit";
  return "crimson";
};
