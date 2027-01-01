"use client";

import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HERO_BREAKPOINTS } from "@/components/experience/hero/constants/hero-scene";
import {
  HERO_ACTS,
  HERO_ECLIPSE_BEATS,
  rangeProgress,
} from "@/components/experience/hero/hero-timeline-math";

/** Wheel input is already smoothed by Lenis; this only rounds off touch and trackpad steps. */
const SCRUB_SECONDS = 0.35;
/** Resting horizontal offset of the shadow, which leaves the crimson crescent visible. */
const SHADOW_REST_PERCENT = 34;

export function useHeroTimeline(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);

    const select = gsap.utils.selector(root);
    const q = (selector: string) => select(selector) as HTMLElement[];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia(`(max-width: ${HERO_BREAKPOINTS.mobile}px)`).matches;
    const shell = root.closest<HTMLElement>(".ix-shell");
    const context = gsap.context(() => undefined, root);

    const before = q(
      "[data-moon-before], [data-mist-before], [data-temple-before], [data-ground-before], [data-characters-before], [data-sakura-right-before]",
    );
    const after = q(
      "[data-moon-after], [data-mist-after], [data-temple-after], [data-ground-after], [data-characters-after], [data-sakura-right-after]",
    );

    gsap.set(after, { opacity: 0 });
    gsap.set(before, { opacity: 1 });
    gsap.set(
      q(
        "[data-sakura-left], [data-mist-crimson], [data-crimson-wash], [data-character-rim], [data-ground-glow], [data-temple-light], [data-moon-halo-crimson], [data-right-petals-after], [data-left-petals-after]",
      ),
      { opacity: 0 },
    );
    gsap.set(q("[data-moon-shadow]"), { xPercent: -132, opacity: 0 });
    gsap.set(q("[data-copy-intro]"), { opacity: 1, y: 0 });
    gsap.set(q("[data-copy-omen], [data-copy-eclipse]"), { opacity: 0, y: 36 });
    gsap.set(q("[data-phase-serene]"), { opacity: 1 });
    gsap.set(q("[data-phase-omen], [data-phase-eclipse]"), { opacity: 0 });
    gsap.set(q("[data-kanji-eclipse]"), { opacity: 0, scale: 0.92 });
    gsap.set(q("[data-kanji-memory]"), { opacity: 0.11 });

    const ambientTweens: gsap.core.Tween[] = [];
    if (!reduced) {
      ambientTweens.push(
        gsap.to(q("[data-mist-before], [data-mist-after]"), {
          xPercent: 1.8,
          duration: 12,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        }),
        gsap.to(q("[data-sakura-right-before], [data-sakura-right-after]"), {
          rotation: 0.35,
          duration: 9,
          repeat: -1,
          yoyo: true,
          transformOrigin: "88% 4%",
          ease: "sine.inOut",
        }),
      );
    }

    const petalTweens: gsap.core.Tween[] = [];
    if (!reduced) {
      q("[data-petal]").forEach((petal, index) => {
        const direction = petal.dataset.side === "left" ? 1 : -1;
        const band = petal.dataset.petal ?? "mid";
        const distance = band === "front" ? 62 : band === "mid" ? 48 : 36;
        const duration = band === "front" ? 8 : band === "mid" ? 11 : 15;
        petalTweens.push(
          gsap.to(petal, {
            x: `${direction * distance}vw`,
            y: 42 - (index % 5) * 18,
            rotation: direction * (260 + (index % 4) * 55),
            opacity: 0,
            duration,
            delay: -((index * 0.67) % duration),
            repeat: -1,
            ease: "sine.inOut",
          }),
        );
      });
    }

    // One unit is the whole pinned scroll: positions below are fractions of it.
    const timeline = gsap.timeline({ defaults: { ease: "sine.inOut" } });
    const { contact, crimson } = HERO_ECLIPSE_BEATS;
    const [transitStart, transitEnd] = HERO_ACTS.transit;
    const [curtainStart, curtainEnd] = HERO_ACTS.curtain;

    const stage = root.querySelector<HTMLElement>(".th-hero-stage");
    const moonPlane = root.querySelector<HTMLElement>(".th-hero-moon");

    /** The closing disc is born inside the moon's shadow, wherever the breakpoint puts it. */
    const curtainCircle = (open: boolean) => () => {
      if (!stage || !moonPlane) return open ? "circle(150% at 67% 24%)" : "circle(11% at 67% 24%)";
      const frame = stage.getBoundingClientRect();
      const moon = moonPlane.getBoundingClientRect();
      const shadowWidth = moon.width * 0.9;
      const x = moon.left - frame.left + moon.width / 2 + (shadowWidth * SHADOW_REST_PERCENT) / 100;
      const y = moon.top - frame.top + moon.height / 2;
      const reach = Math.hypot(Math.max(x, frame.width - x), Math.max(y, frame.height - y));
      return `circle(${Math.round(open ? reach + 2 : shadowWidth / 2)}px at ${Math.round(x)}px ${Math.round(y)}px)`;
    };

    if (reduced) {
      gsap.set(q("[data-hero-eclipse-curtain]"), { clipPath: "circle(0% at 67% 24%)" });
      gsap.set(q("[data-hero-blackout]"), { clipPath: "inset(100% 0 0 0)" });
    } else {
      gsap.set(q("[data-moon-shadow]"), { xPercent: -112 });
      gsap.set(q("[data-hero-blackout]"), { clipPath: "none", autoAlpha: 0 });
      gsap.set(q("[data-hero-eclipse-curtain]"), { opacity: 0 });

      timeline
        // A single deceleration carries the shadow: totality lands at ~0.27, then it eases to rest.
        .to(
          q("[data-moon-shadow]"),
          {
            xPercent: SHADOW_REST_PERCENT,
            duration: transitEnd - transitStart,
            ease: "power1.out",
          },
          transitStart,
        )
        .to(q("[data-moon-shadow]"), { opacity: 0.94, duration: 0.14 }, transitStart)
        .to(q("[data-moon-shadow]"), { opacity: 0.78, duration: 0.16 }, 0.34)
        // The moon changes colour while it is covered, never in plain sight.
        .to(q("[data-moon-after]"), { opacity: 1, duration: 0.12 }, 0.2)
        .to(q("[data-moon-halo-normal]"), { opacity: 0.1, duration: 0.2 }, 0.06)
        .to(q("[data-moon-halo-crimson]"), { opacity: 0.92, scale: 1.05, duration: 0.24 }, 0.24)
        // Crimson light travels from the sky down to the ground.
        .to(q("[data-sky-crimson]"), { opacity: 0.94, duration: 0.36 }, 0.08)
        .to(q("[data-mist-after], [data-sakura-right-after]"), { opacity: 1, duration: 0.3 }, 0.12)
        .to(q("[data-temple-after]"), { opacity: 1, duration: 0.3 }, 0.15)
        .to(q("[data-ground-after], [data-characters-after]"), { opacity: 1, duration: 0.28 }, 0.19)
        // The night layers only leave once the crimson ones are opaque enough to cover them.
        .to(before, { opacity: 0.06, duration: 0.12, ease: "sine.in" }, 0.37)
        .to(q("[data-sakura-left]"), { opacity: 0.82, duration: 0.24 }, 0.24)
        .to(q("[data-mist-crimson]"), { opacity: 0.74, duration: 0.24 }, 0.24)
        .to(
          q("[data-character-rim], [data-ground-glow], [data-temple-light]"),
          { opacity: 0.65, duration: 0.2 },
          0.28,
        )
        .to(q("[data-crimson-wash]"), { opacity: 0.18, duration: 0.2 }, 0.28)
        .to(q("[data-kanji-memory]"), { opacity: 0.025, yPercent: -8, duration: 0.18 }, 0.12)
        .to(q("[data-kanji-eclipse]"), { opacity: 0.08, scale: 1, duration: 0.2 }, 0.26)
        .to(
          q("[data-hero-camera]"),
          { scale: 1.026, xPercent: -0.65, yPercent: -0.22, duration: curtainStart },
          0,
        )
        .to(q("[data-hero-word]"), { opacity: 0.42, duration: 0.2 }, 0.3)
        // Copy trades places around the two beats, leaving before the next line arrives.
        .to(q("[data-copy-intro]"), { y: -28, opacity: 0, duration: 0.05 }, contact)
        .to(q("[data-copy-omen]"), { y: 0, opacity: 1, duration: 0.06 }, contact + 0.04)
        .to(q("[data-copy-omen]"), { y: -20, opacity: 0, duration: 0.05 }, crimson - 0.05)
        .to(q("[data-copy-eclipse]"), { y: 0, opacity: 1, duration: 0.06 }, crimson - 0.01)
        .to(q("[data-phase-serene]"), { opacity: 0, duration: 0.05 }, contact)
        .to(q("[data-phase-omen]"), { opacity: 1, duration: 0.05 }, contact + 0.03)
        .to(q("[data-phase-omen]"), { opacity: 0, duration: 0.05 }, crimson - 0.05)
        .to(q("[data-phase-eclipse]"), { opacity: 1, duration: 0.05 }, crimson - 0.01)
        // Closing: one gesture. The moon's own shadow opens until it covers the frame.
        .to(q("[data-copy-eclipse]"), { y: -20, opacity: 0, duration: 0.05 }, curtainStart)
        .to(q("[data-hero-eclipse-curtain]"), { opacity: 1, duration: 0.03 }, curtainStart - 0.02)
        .fromTo(
          q("[data-hero-eclipse-curtain]"),
          { clipPath: curtainCircle(false) },
          {
            clipPath: curtainCircle(true),
            duration: curtainEnd - curtainStart,
            ease: "power1.in",
            immediateRender: true,
          },
          curtainStart,
        )
        .set(q("[data-hero-blackout]"), { autoAlpha: 1 }, curtainEnd)
        .set(q("[data-hero-background-layer]"), { visibility: "hidden" }, curtainEnd)
        .to(q("[data-hero-eclipse-curtain]"), { opacity: 0, duration: 0.12 }, curtainEnd)
        // Pads the timeline to exactly one unit.
        .set({}, {}, 1);

      const petalSheets = q("[data-left-petals-after], [data-right-petals-after]");
      if (petalSheets.length) timeline.to(petalSheets, { opacity: 0.72, duration: 0.2 }, 0.28);

      timeline.eventCallback("onUpdate", () => {
        const progress = timeline.progress();
        // The wind rises with totality and settles again, so the crimson key visual stays clear.
        const storm =
          rangeProgress(progress, 0.14, 0.28) *
          (1 - rangeProgress(progress, 0.3, transitEnd - 0.04));
        root.style.setProperty("--hero-progress", progress.toFixed(4));
        root.style.setProperty("--hero-omen", rangeProgress(progress, 0.02, 0.27).toFixed(4));
        root.style.setProperty(
          "--hero-eclipse",
          rangeProgress(progress, contact, transitEnd).toFixed(4),
        );
        root.style.setProperty("--hero-storm", storm.toFixed(4));
        petalTweens.forEach((tween) => tween.timeScale(0.55 + storm * 0.9));
      });
    }

    const trigger = reduced
      ? undefined
      : ScrollTrigger.create({
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: SCRUB_SECONDS,
          animation: timeline,
          invalidateOnRefresh: true,
          onToggle: ({ isActive }) => shell?.classList.toggle("th-hero-is-pinned", isActive),
          onUpdate: ({ progress }) => {
            root.dataset.heroProgress = progress.toFixed(3);
          },
        });

    // Ambient loops only earn their frames while the hero is on screen.
    const loops = [...ambientTweens, ...petalTweens];
    const visibility = new IntersectionObserver(([entry]) => {
      loops.forEach((tween) => tween.paused(!entry.isIntersecting));
    });
    if (loops.length) visibility.observe(root);

    let removePointerListeners: (() => void) | undefined;
    if (!reduced && !mobile) {
      const pointerTargets = q("[data-hero-plane]").map((plane) => {
        const target = plane.querySelector<HTMLElement>("[data-hero-pointer-plane]");
        const depth = Number(plane.dataset.depth ?? 0);
        return target
          ? {
              x: gsap.quickTo(target, "x", { duration: 0.9, ease: "power3.out" }),
              y: gsap.quickTo(target, "y", { duration: 0.9, ease: "power3.out" }),
              depth,
            }
          : null;
      });

      const move = (event: PointerEvent) => {
        const nx = (event.clientX / window.innerWidth) * 2 - 1;
        const ny = (event.clientY / window.innerHeight) * 2 - 1;
        pointerTargets.forEach((target) => {
          if (!target) return;
          target.x(nx * target.depth * 14);
          target.y(ny * target.depth * 8);
        });
      };
      const reset = () =>
        pointerTargets.forEach((target) => {
          target?.x(0);
          target?.y(0);
        });
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerleave", reset, { passive: true });
      removePointerListeners = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerleave", reset);
      };
    }

    const refreshFrame = reduced
      ? undefined
      : window.requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      if (refreshFrame !== undefined) window.cancelAnimationFrame(refreshFrame);
      visibility.disconnect();
      removePointerListeners?.();
      trigger?.kill();
      timeline.kill();
      context.revert();
      ambientTweens.forEach((tween) => tween.kill());
      petalTweens.forEach((tween) => tween.kill());
      shell?.classList.remove("th-hero-is-pinned");
      delete root.dataset.heroProgress;
      root.style.removeProperty("--hero-progress");
      root.style.removeProperty("--hero-omen");
      root.style.removeProperty("--hero-eclipse");
      root.style.removeProperty("--hero-storm");
    };
  }, [rootRef]);
}
