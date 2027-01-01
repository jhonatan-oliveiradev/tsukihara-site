export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const fract = (value: number) => value - Math.floor(value);
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
export const smoothstep = (start: number, end: number, value: number) => {
  const t = clamp01((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

/** Small deterministic generator (mulberry32): the same seed always paints the same scene. */
export function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
