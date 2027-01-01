"use client";

import { useEffect, useRef } from "react";
import { mountPetalWind } from "@/components/experience/hero/wind/petal-wind";

/** Decorative only: the hero scene that contains it is already hidden from assistive technology. */
export function PetalWind() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest<HTMLElement>(".th-hero");
    if (!canvas || !hero) return;
    const read = (name: string) => Number(hero.style.getPropertyValue(name)) || 0;
    return mountPetalWind(canvas, () => ({
      storm: read("--hero-storm"),
      eclipse: read("--hero-eclipse"),
    }));
  }, []);

  return <canvas ref={ref} className="th-hero-petal-wind" data-petal-wind />;
}
