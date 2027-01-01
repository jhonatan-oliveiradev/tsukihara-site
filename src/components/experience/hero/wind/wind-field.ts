import { clamp01, createRandom, fract, mix, smoothstep } from "../../ambient/seeded.ts";

export type PetalBand = "far" | "mid" | "near";

export type WindPetal = {
  band: PetalBand;
  shape: number;
  /** Order in which petals join as the wind rises: 0 is always there, 1 only in a full storm. */
  rank: number;
  phase: number;
  pace: number;
  lane: number;
  size: number;
  spin: number;
  tumble: number;
  sway: number;
  /** Eclipse progress at which this petal has turned crimson. */
  turnsAt: number;
};

export type PetalPose = {
  x: number;
  y: number;
  size: number;
  angle: number;
  /** -1..1: sign picks the face, magnitude is the foreshortening. */
  facing: number;
  alpha: number;
  crimson: number;
};

export const PETAL_SHAPES: Record<PetalBand, number> = { far: 4, mid: 7, near: 3 };

const BANDS: Record<PetalBand, { share: number; size: [number, number]; pace: [number, number] }> =
  {
    far: { share: 0.5, size: [0.009, 0.019], pace: [0.03, 0.045] },
    mid: { share: 0.43, size: [0.024, 0.052], pace: [0.045, 0.07] },
    near: { share: 0.05, size: [0.1, 0.17], pace: [0.07, 0.1] },
  };

/** Same seed, same gust. Far petals come first so nearer ones are painted over them. */
export function createWindField(seed: number, count: number): WindPetal[] {
  const random = createRandom(seed);
  return (Object.keys(BANDS) as PetalBand[]).flatMap((band) => {
    const { share, size, pace } = BANDS[band];
    const total = Math.max(1, Math.round(count * share));
    return Array.from({ length: total }, (_, index): WindPetal => {
      const offset = random() - random();
      return {
        band,
        shape: index % PETAL_SHAPES[band],
        rank: (index + random()) / total,
        phase: random(),
        pace: mix(pace[0], pace[1], random()),
        // Foreground petals keep to the margins of the gust, away from the characters' faces.
        lane: band === "near" ? (index % 2 ? 1 : -1) * mix(1.05, 1.5, random()) : offset,
        size: mix(size[0], size[1], random() ** 1.5),
        spin: mix(-1.1, 1.1, random()),
        tumble: mix(0.5, 1.5, random()),
        sway: random() * Math.PI * 2,
        turnsAt: mix(0.18, 0.82, random()),
      };
    });
  });
}

/** Share of the field that is airborne for a given wind, from a light breeze to totality. */
export const airborne = (storm: number) => 0.44 + clamp01(storm) * 0.56;

/** How fast the gust clock runs. Integrated by the caller, so wind changes never jump. */
export const gustRate = (storm: number) => 0.62 + clamp01(storm) * 1.5;

/**
 * The gust leaves the cherry branches at the top right, sags across the courtyard and lifts again
 * on the left: the same arc the painted petal sheets describe.
 */
export function gustArc(x: number) {
  return 0.03 + 0.72 * Math.pow(1 - clamp01(x), 0.72) - 0.14 * Math.pow(1 - clamp01(x), 4);
}

export function poseAt(
  petal: WindPetal,
  clock: number,
  storm: number,
  eclipse: number,
  aspect: number,
): PetalPose {
  const run = fract(petal.phase + clock * petal.pace);
  const x = mix(1.1, -0.1, run);
  const wander = clock * petal.tumble;
  // The breeze scatters petals; a storm pulls them into one stream.
  const spread = mix(0.4, 0.23, clamp01(storm));
  const flutter = Math.sin(wander * 0.9 + petal.sway) * 0.022;
  const y = gustArc(x) + petal.lane * spread * mix(0.55, 1, 1 - Math.abs(x - 0.5)) + flutter;

  const slope = (gustArc(x - 0.02) - gustArc(x + 0.02)) / (0.04 * aspect);
  const heading = Math.PI - Math.atan(slope);
  const joined = smoothstep(petal.rank - 0.06, petal.rank + 0.06, airborne(storm));
  const edges = smoothstep(-0.08, 0.08, x) * (1 - smoothstep(0.96, 1.08, x));
  const presence = petal.band === "near" ? 0.62 : petal.band === "mid" ? 0.9 : 0.66;

  return {
    x: x + Math.cos(wander * 0.6 + petal.sway) * 0.008,
    y,
    size: petal.size,
    angle: heading + Math.sin(wander * 0.55 + petal.sway) * 0.7 + petal.spin * clock * 0.28,
    facing:
      petal.band === "near"
        ? 0.86 + Math.sin(wander * 0.4 + petal.sway) * 0.14
        : Math.cos(wander + petal.sway),
    alpha: joined * edges * presence,
    crimson: smoothstep(petal.turnsAt - 0.16, petal.turnsAt + 0.16, clamp01(eclipse)),
  };
}
