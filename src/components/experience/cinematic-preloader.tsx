"use client";

import Image from "@/components/shared/art-image";
import { useEffect, useRef, useState } from "react";
import { HERO_ASSETS } from "@/components/experience/hero/constants/hero-scene";
import { currentImageSource } from "@/components/shared/mobile-image-source";

/** Only what the first frame behind the curtains actually paints. */
const imageAssets = [
  "/assets_hq/logotipo.webp",
  HERO_ASSETS.moonBefore,
  HERO_ASSETS.mistBefore,
  HERO_ASSETS.templeBefore,
  HERO_ASSETS.groundBefore,
  HERO_ASSETS.charactersBefore,
  HERO_ASSETS.rightSakuraBefore,
];

/** Long enough for the progress line to finish drawing itself (180ms in entry-gateway.css). */
const PROGRESS_SETTLE_MS = 200;

export type EntryGatewayPhase = "loading" | "entry" | "revealing";

type EntryCopy = {
  overline: string;
  line: string;
  withSound: string;
  silent: string;
};

type CinematicPreloaderProps = {
  phase: EntryGatewayPhase;
  copy: EntryCopy;
  onLoaded: () => void;
  onChoose: (withSound: boolean) => Promise<void> | void;
  onRevealComplete: () => void;
};

export function CinematicPreloader({
  phase,
  copy,
  onLoaded,
  onChoose,
  onRevealComplete,
}: CinematicPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [choicePending, setChoicePending] = useState(false);
  const announcedLoaded = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let loadedTimer: number | undefined;
    const total = imageAssets.length + 1;
    let loaded = 0;

    const mark = () => {
      if (cancelled) return;
      loaded += 1;
      setProgress(Math.min(100, Math.round((loaded / total) * 100)));
    };

    const imagePromises = imageAssets.map(
      (src) =>
        new Promise<void>((resolve) => {
          const image = new window.Image();
          image.onload = () => {
            mark();
            resolve();
          };
          image.onerror = () => {
            mark();
            resolve();
          };
          image.src = currentImageSource(src);
        }),
    );

    const audioPromise = new Promise<void>((resolve) => {
      const audio = document.createElement("audio");
      const done = () => {
        mark();
        resolve();
      };
      audio.preload = "metadata";
      audio.addEventListener("loadedmetadata", done, { once: true });
      audio.addEventListener("error", done, { once: true });
      audio.src = "/audio/tsukihara-theme.mp3";
      audio.load();
    });

    Promise.allSettled([...imagePromises, audioPromise]).then(() => {
      if (cancelled || announcedLoaded.current) return;
      announcedLoaded.current = true;
      setProgress(100);
      loadedTimer = window.setTimeout(onLoaded, PROGRESS_SETTLE_MS);
    });

    return () => {
      cancelled = true;
      if (loadedTimer) window.clearTimeout(loadedTimer);
    };
  }, [onLoaded]);

  useEffect(() => {
    if (phase !== "revealing") return;
    const revealTimer = window.setTimeout(onRevealComplete, 1320);
    return () => window.clearTimeout(revealTimer);
  }, [onRevealComplete, phase]);

  const choose = (withSound: boolean) => {
    if (phase !== "entry" || choicePending) return;
    setChoicePending(true);
    const result = onChoose(withSound);
    void Promise.resolve(result).catch(() => setChoicePending(false));
  };

  return (
    <div
      className={`ix-entry-gateway ix-entry-gateway-${phase}`}
      data-phase={phase}
      aria-live="polite"
    >
      <div className="ix-gateway-curtain ix-gateway-curtain-top" aria-hidden="true" />
      <div className="ix-gateway-curtain ix-gateway-curtain-bottom" aria-hidden="true" />

      <div className="ix-gateway-atmosphere" aria-hidden="true">
        <div className="ix-gateway-orbit ix-gateway-orbit-a" />
        <div className="ix-gateway-orbit ix-gateway-orbit-b" />
        <div className="ix-gateway-moon" />
        <span className="ix-gateway-kanji">記憶</span>
        <i className="ix-gateway-axis ix-gateway-axis-x" />
        <i className="ix-gateway-axis ix-gateway-axis-y" />
      </div>

      <div className="ix-gateway-loading" aria-hidden={phase !== "loading"}>
        <div className="ix-gateway-loading-copy">
          <span className="ix-gateway-kicker">月の原 · MEMORY RESTORATION</span>
          <Image src="/assets_hq/logotipo.webp" alt="Tsukihara" width={540} height={300} priority />
          <small>記憶を復元しています · RESTAURANDO MEMÓRIAS</small>
        </div>

        <div className="ix-gateway-progress" aria-label={`${progress}%`}>
          <span className="ix-gateway-progress-index">0</span>
          <strong>{String(progress).padStart(3, "0")}</strong>
          <em>%</em>
        </div>

        <div className="ix-gateway-progress-line" aria-hidden="true">
          <i style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </div>

      <div className="ix-gateway-entry" aria-hidden={phase === "loading"}>
        <span className="ix-gateway-kicker">{copy.overline}</span>
        <Image src="/assets_hq/logotipo.webp" alt="Tsukihara" width={560} height={315} priority />
        <p>{copy.line}</p>
        <div className="ix-gateway-actions">
          <button
            type="button"
            disabled={choicePending || phase !== "entry"}
            onClick={() => choose(true)}
          >
            <span>01</span>
            {copy.withSound}
            <i />
          </button>
          <button
            type="button"
            disabled={choicePending || phase !== "entry"}
            onClick={() => choose(false)}
          >
            <span>02</span>
            {copy.silent}
            <i />
          </button>
        </div>
        <small className="ix-gateway-entry-note">
          音はいつでも変更できます · O som pode ser alterado a qualquer momento
        </small>
      </div>

      <div className="ix-gateway-reveal-line" aria-hidden="true" />
    </div>
  );
}
