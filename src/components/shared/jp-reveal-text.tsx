"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { getRevealTokens } from "@/components/shared/jp-reveal-tokens";

const DEFERRED_REVEAL_EVENT = "tsukihara:jp-reveal";
const GLYPH_STEP_MS = 42;

export type SharedLocale = "pt" | "en";

type JpRevealTextProps = {
  jp: string;
  text: string;
  locale: SharedLocale;
  className?: string;
  duration?: number;
  delay?: number;
  deferred?: boolean;
};

/** "done" renders the plain copy; otherwise the reveal is at rest (phase null) or shuffling. */
type RevealFrame = "done" | { settled: number; phase: number | null };

const restingFrame: RevealFrame = { settled: 0, phase: null };

export function JpRevealText({
  jp,
  text,
  locale,
  className,
  duration = 980,
  delay = 80,
  deferred = false,
}: JpRevealTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<number | null>(null);
  const [frame, setFrame] = useState<RevealFrame>(restingFrame);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | null = null;
    let timeout = 0;
    let started = false;

    const stopFrame = () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    };

    const resolveImmediately = () => {
      stopFrame();
      setFrame("done");
    };

    const animate = () => {
      if (started) return;
      started = true;

      if (reduced.matches) {
        resolveImmediately();
        return;
      }

      setFrame(restingFrame);
      timeout = window.setTimeout(() => {
        const start = performance.now();
        const length = Array.from(text).length;
        let lastKey = "";

        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          if (progress >= 1) {
            resolveImmediately();
            return;
          }

          const eased = 1 - Math.pow(1 - progress, 3);
          const settled = Math.floor(length * eased);
          const phase = Math.max(0, Math.floor((now - start) / GLYPH_STEP_MS));
          const key = `${settled}:${phase}`;
          if (key !== lastKey) {
            lastKey = key;
            setFrame({ settled, phase });
          }
          frameRef.current = requestAnimationFrame(tick);
        };

        frameRef.current = requestAnimationFrame(tick);
      }, delay);
    };

    const onDeferredReveal = () => animate();

    if (reduced.matches) {
      animate();
    } else if (deferred) {
      node.addEventListener(DEFERRED_REVEAL_EVENT, onDeferredReveal);
    } else {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            animate();
            observer?.disconnect();
          }
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.15 },
      );

      observer.observe(node);
    }

    const onReducedMotionChange = () => {
      if (reduced.matches) resolveImmediately();
    };
    reduced.addEventListener("change", onReducedMotionChange);

    return () => {
      observer?.disconnect();
      node.removeEventListener(DEFERRED_REVEAL_EVENT, onDeferredReveal);
      window.clearTimeout(timeout);
      stopFrame();
      reduced.removeEventListener("change", onReducedMotionChange);
    };
  }, [deferred, delay, duration, jp, locale, text]);

  return (
    <span
      ref={ref}
      className={className}
      aria-label={text}
      data-jp-reveal
      data-jp-reveal-deferred={deferred || undefined}
    >
      <span aria-hidden="true">
        {frame === "done"
          ? text
          : getRevealTokens({ text, jp, ...frame }).map((token, index) => (
              <Fragment key={index}>
                {token.settled}
                {token.pending && (
                  <span className="jp-reveal-pending">
                    <span>{token.pending}</span>
                    <i>{token.glyphs}</i>
                  </span>
                )}
              </Fragment>
            ))}
      </span>
    </span>
  );
}
