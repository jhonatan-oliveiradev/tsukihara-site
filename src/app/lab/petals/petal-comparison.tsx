"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { HeroScene } from "@/components/experience/hero/hero-scene";
import styles from "./petal-comparison.module.css";

const AFTER = "[data-moon-after],[data-mist-after],[data-temple-after],[data-ground-after]";
const AFTER_FRONT = "[data-characters-after],[data-sakura-right-after],[data-sky-crimson]";
const SHEETS = "[data-left-petals-after],[data-right-petals-after]";

/** Homologation aid: the real hero scene twice, original petals on the left, canvas on the right. */
export function PetalComparison() {
  const root = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState(50);
  const [eclipse, setEclipse] = useState(0);
  const [storm, setStorm] = useState(0);

  useLayoutEffect(() => {
    const fade = (selector: string, opacity: number) =>
      root.current?.querySelectorAll<HTMLElement>(selector).forEach((element) => {
        element.style.opacity = String(opacity);
      });
    const amount = eclipse / 100;
    fade(`${AFTER},${AFTER_FRONT}`, amount);
    fade(SHEETS, amount * 0.72);
    fade("[data-mist-crimson]", amount * 0.74);
    fade("[data-sakura-left]", amount * 0.82);
    fade("[data-moon-halo-crimson]", amount * 0.92);
    fade("[data-moon-shadow],[data-crimson-wash],[data-character-rim]", 0);
  }, [eclipse]);

  const weather = {
    "--hero-eclipse": eclipse / 100,
    "--hero-storm": storm / 100,
  } as CSSProperties;

  return (
    <main className={styles.lab} ref={root}>
      <h1 className={styles.title}>Comparação do vento de pétalas</h1>
      <div className={`th-hero ${styles.scene}`} style={weather}>
        <HeroScene petals="sheets" />
      </div>
      <div
        className={`th-hero ${styles.scene}`}
        style={{ ...weather, clipPath: `inset(0 0 0 ${split}%)` }}
      >
        <HeroScene petals="canvas" />
      </div>
      <div className={styles.divider} style={{ left: `${split}%` }} aria-hidden="true">
        <span>Atual</span>
        <span>Canvas</span>
      </div>
      <form className={styles.controls}>
        <label>
          Divisão
          <input
            type="range"
            value={split}
            onChange={(event) => setSplit(Number(event.target.value))}
          />
        </label>
        <label>
          Eclipse
          <input
            type="range"
            value={eclipse}
            onChange={(event) => setEclipse(Number(event.target.value))}
          />
        </label>
        <label>
          Vento
          <input
            type="range"
            value={storm}
            onChange={(event) => setStorm(Number(event.target.value))}
          />
        </label>
      </form>
    </main>
  );
}
