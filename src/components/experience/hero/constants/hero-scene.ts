export const HERO_BREAKPOINTS = {
  mobile: 680,
  tablet: 980,
} as const;

export const HERO_SCROLL_DISTANCE = {
  desktop: 3.05,
  tablet: 2.55,
  mobile: 2.08,
  reduced: 1.35,
} as const;

export type HeroPetalArt = "sheets" | "canvas";

/** Painted sheets stay the default until the canvas pilot is approved. */
export const HERO_PETAL_ART: HeroPetalArt =
  process.env.NEXT_PUBLIC_HERO_PETALS === "canvas" ? "canvas" : "sheets";

export const HERO_PHASES = {
  serenityEnd: 0.12,
  omenEnd: 0.28,
  eclipseEnd: 0.48,
  awakeningEnd: 0.68,
  crimsonEnd: 0.86,
  resolveEnd: 1,
} as const;

export const HERO_ASSETS = {
  moonBefore: "/hero-elements/moon-before.webp",
  moonAfter: "/hero-elements/moon-after.webp",
  templeBefore: "/hero-elements/temple-before.webp",
  templeAfter: "/hero-elements/temple-after.webp",
  mistBefore: "/hero-elements/mist-before.webp",
  mistAfter: "/hero-elements/mist-after.webp",
  mistCrimson: "/hero-elements/mist-2-after.webp",
  groundBefore: "/hero-elements/ground-before.webp",
  groundAfter: "/hero-elements/ground-after.webp",
  charactersBefore: "/hero-elements/characters-before.webp",
  charactersAfter: "/hero-elements/characters-after.webp",
  leftSakuraAfter: "/hero-elements/left-sakura-tree-after.webp",
  rightSakuraBefore: "/hero-elements/right-sakura-tree-before.webp",
  rightSakuraAfter: "/hero-elements/right-sakura-tree-after.webp",
  leftPetalsBefore: "/hero-elements/left-petals-before.webp",
  leftPetalsAfter: "/hero-elements/left-petals-after.webp",
  rightPetalsAfter: "/hero-elements/right-petals-after.webp",
  lantern: "/secret-pathways-assets/foreground/png/stone-lantern.webp",
  stones: "/secret-pathways-assets/foreground/png/basalt-stones.webp",
  grass: "/secret-pathways-assets/foreground/png/tall-grass.webp",
} as const;

export type HeroDepthId =
  | "moon"
  | "atmosphere"
  | "temple"
  | "mistMid"
  | "ground"
  | "characters"
  | "sakuraLeft"
  | "sakuraRight"
  | "foreground";

export const HERO_DEPTH: Record<HeroDepthId, number> = {
  moon: 0.03,
  atmosphere: 0.06,
  temple: 0.12,
  mistMid: 0.2,
  ground: 0.22,
  characters: 0.24,
  sakuraLeft: 0.28,
  sakuraRight: 0.3,
  foreground: 0.36,
};

export type HeroPetal = {
  id: string;
  side: "left" | "right";
  band: "back" | "mid" | "front";
  x: number;
  y: number;
  size: number;
  drift: number;
  lift: number;
  rotate: number;
  delay: number;
};

const bands = ["back", "mid", "front"] as const;

export const HERO_PETALS: readonly HeroPetal[] = Array.from({ length: 24 }, (_, index) => {
  const side = index % 2 === 0 ? "left" : "right";
  const band = bands[index % bands.length];
  const sideIndex = Math.floor(index / 2);
  return {
    id: `petal-${index}`,
    side,
    band,
    x: side === "left" ? -5 - ((sideIndex * 9) % 18) : 105 + ((sideIndex * 7) % 18),
    y: 16 + ((index * 17) % 68),
    size: band === "back" ? 3 + (index % 3) : band === "mid" ? 6 + (index % 4) : 10 + (index % 7),
    drift: 32 + ((index * 13) % 52),
    lift: -24 + ((index * 11) % 48),
    rotate: 80 + ((index * 43) % 300),
    delay: -((index * 0.73) % 8),
  };
});
