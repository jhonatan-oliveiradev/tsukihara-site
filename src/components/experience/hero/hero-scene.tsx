import {
  HERO_PETAL_ART,
  type HeroPetalArt,
} from "@/components/experience/hero/constants/hero-scene";
import { CharacterLayer } from "@/components/experience/hero/layers/character-layer";
import { EnvironmentLayer } from "@/components/experience/hero/layers/environment-layer";
import { FramingLayer } from "@/components/experience/hero/layers/framing-layer";
import { MoonLayer } from "@/components/experience/hero/layers/moon-layer";
import { PetalWind } from "@/components/experience/hero/layers/petal-wind-layer";
import { PetalVortex } from "@/components/experience/hero/layers/petal-vortex";

export function HeroScene({ petals = HERO_PETAL_ART }: { petals?: HeroPetalArt }) {
  return (
    <div className="th-hero-scene" data-hero-scene aria-hidden="true">
      <div className="th-hero-sky th-hero-sky-normal" data-sky-normal />
      <div className="th-hero-sky th-hero-sky-crimson" data-sky-crimson />
      <div className="th-hero-stars" data-hero-stars />
      <MoonLayer />
      <EnvironmentLayer />
      <FramingLayer />
      <CharacterLayer />
      {petals === "canvas" ? <PetalWind /> : <PetalVortex />}
      <div className="th-hero-crimson-wash" data-crimson-wash />
      <div className="th-hero-vignette" />
    </div>
  );
}
