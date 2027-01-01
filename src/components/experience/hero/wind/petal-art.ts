import { clamp01, createRandom, mix, smoothstep } from "../../ambient/seeded.ts";

/**
 * Petals are composed pixel by pixel instead of traced with canvas paths, so focus, cupping, veins and
 * translucency live in the same function and no browser-specific blur filter is needed.
 */
type Rgb = readonly [number, number, number];
export type PetalPalette = { base: Rgb; body: Rgb; tip: Rgb; light: Rgb };

export const PETAL_PALETTES = {
  night: {
    base: [158, 32, 62],
    body: [226, 142, 162],
    tip: [250, 222, 226],
    light: [255, 238, 216],
  },
  crimson: {
    base: [84, 2, 14],
    body: [188, 18, 40],
    tip: [244, 112, 116],
    light: [255, 190, 148],
  },
} as const satisfies Record<string, PetalPalette>;

export type PetalShape = {
  width: number;
  bend: number;
  /** Above 1 moves the widest point towards the tip, as in a cherry petal. */
  taper: number;
  notch: number;
  cup: number;
  curl: number;
  grain: number;
  /** Edge falloff in local units: 0.03 is in focus, 0.3 is a foreground bokeh petal. */
  softness: number;
};

export function createPetalShape(seed: number, softness: number): PetalShape {
  const random = createRandom(seed);
  return {
    width: mix(0.46, 0.7, random()),
    bend: mix(-0.3, 0.3, random()),
    taper: mix(1.15, 1.75, random()),
    notch: random() > 0.5 ? mix(0.05, 0.12, random()) : 0,
    cup: mix(-0.5, 0.5, random()),
    curl: mix(0.12, 0.42, random()),
    grain: mix(0, Math.PI * 2, random()),
    softness,
  };
}

/** Writes one square RGBA petal. `underside` paints the darker face shown while it tumbles. */
export function paintPetal(
  pixels: Uint8ClampedArray,
  size: number,
  shape: PetalShape,
  palette: PetalPalette,
  underside = false,
) {
  const focus = 1 - smoothstep(0.05, 0.3, shape.softness);
  const reach = 0.94 - shape.softness * 0.35;

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      const u = (((px + 0.5) / size) * 2 - 1) / reach;
      const rawV = (((py + 0.5) / size) * 2 - 1) / reach;
      const along = (u + 1) / 2;
      const ripple = Math.sin(along * 11 + shape.grain) * 0.012 * focus;
      const v = rawV - shape.bend * (u * u - 0.35) - ripple;
      const index = (py * size + px) * 4;

      const inside = clamp01(along);
      const profile = Math.pow(Math.sin(Math.PI * Math.pow(inside, shape.taper)), 0.62);
      const width = shape.width * profile * mix(0.72, 1, inside);
      const notch = shape.notch * Math.exp(-(v * v) / 0.01);
      const edge = Math.min(width - Math.abs(v), (1 - notch - along) * 1.5, along * 1.5);
      const ends = smoothstep(0, 0.03 + shape.softness * 0.3, Math.min(along, 1 - along));
      const alpha = smoothstep(-shape.softness * 0.45, shape.softness, edge) * ends;
      if (alpha <= 0) {
        pixels[index + 3] = 0;
        continue;
      }

      const across = width > 0.001 ? Math.max(-1, Math.min(1, v / width)) : 0;

      // A smooth cup turning away from the moon, up and to the left: no hard crease.
      const turn = across * 1.25 - shape.cup * (1 - along * 0.5) + (along - 0.5) * 0.5;
      const lit = 0.5 + 0.5 * Math.cos(turn + 0.55);
      const hollow = Math.exp(-((across - shape.cup * 0.5) ** 2) / 0.16) * (1 - along) * 0.3;

      // Fine fibres fan out from the base; two frequencies keep them from reading as stripes.
      const fan = across * (1 + along * 0.35);
      const fibres =
        Math.sin(fan * 17 + shape.grain + along * 2.4) * 0.5 +
        Math.sin(fan * 31 - shape.grain * 2 + along * 5) * 0.3;
      const grain = fibres * 0.055 * focus * (1 - across * across) * smoothstep(0.05, 0.35, along);

      // One margin rolls over and catches the light.
      const roll = smoothstep(1 - shape.curl, 1, -across) * smoothstep(0.15, 0.55, along);
      const rim = (1 - smoothstep(0, 0.045, edge)) * 0.5 * focus;
      const flush = Math.pow(1 - smoothstep(0, 0.62, along + Math.abs(across) * 0.12), 1.4);
      const paleness = smoothstep(0.2, 0.95, along) * 0.62 + lit * 0.34 + roll * 0.3;
      const value = (0.5 + lit * 0.56 - hollow + grain) * (underside ? 0.64 : 1);

      for (let channel = 0; channel < 3; channel += 1) {
        let color = mix(palette.body[channel], palette.tip[channel], clamp01(paleness));
        color = mix(color, palette.base[channel], flush * 0.85);
        color = mix(color * value, palette.light[channel], clamp01(roll * 0.34 * lit + rim * lit));
        pixels[index + channel] = color;
      }
      pixels[index + 3] = alpha * 255;
    }
  }
}
