"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  captureReadingPosition,
  resolveReadingPosition,
  type ReadingPosition,
} from "@/components/experience/motion/reading-position";
import { scrollDirector } from "@/components/experience/motion/scroll-director";

type StoryMotionOptions = {
  ready: boolean;
  locale: string;
  veilRef: RefObject<HTMLElement | null>;
  onSection: (id: string) => void;
};

/** One smooth-scroll engine for the page. It outlives copy changes such as the language switch. */
function useSmoothScroll(ready: boolean, veilRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!ready) return;
    gsap.registerPlugin(ScrollTrigger);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduced ? null : new Lenis({ lerp: 0.055, smoothWheel: true });
    scrollDirector.attach({ lenis, veil: veilRef.current });
    if (!lenis) return () => scrollDirector.detach();

    const raf = (time: number) => lenis.raf(time * 1000);
    const updateScrollTrigger = () => ScrollTrigger.update();
    const resizeLenis = () => lenis.resize();

    lenis.on("scroll", updateScrollTrigger);
    ScrollTrigger.addEventListener("refresh", resizeLenis);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      scrollDirector.detach();
      lenis.off("scroll", updateScrollTrigger);
      ScrollTrigger.removeEventListener("refresh", resizeLenis);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [ready, veilRef]);
}

/** Longer than ScrollTrigger's own 200ms resize debounce, so the last refresh is covered. */
const RESIZE_SETTLE_MS = 320;
const SCROLL_SETTLE_MS = 120;

/**
 * Chapters change height between layouts, and crossing a gsap.matchMedia breakpoint rebuilds the
 * pinned scenes from the top of the page. Rotating a tablet must not lose the reader's place.
 */
function useReadingPosition(ready: boolean, rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!ready || !root) return;

    let position: ReadingPosition | null = null;
    let width = window.innerWidth;
    let scrollTimer: number | undefined;
    let resizeTimer: number | undefined;

    const measure = () =>
      gsap.utils.toArray<HTMLElement>("[data-section]", root).map((section) => {
        const rect = section.getBoundingClientRect();
        return { id: section.id, top: rect.top + window.scrollY, height: rect.height };
      });
    let settling = false;
    const layoutChanged = () => settling || window.innerWidth !== width;

    const capture = () => {
      if (layoutChanged()) return;
      position = captureReadingPosition(measure(), window.scrollY, window.innerHeight);
    };
    const restore = () => {
      if (!position || !layoutChanged()) return;
      const y = resolveReadingPosition(position, measure(), window.innerHeight);
      if (y !== null) scrollDirector.settle(y);
    };

    const onScroll = () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(capture, SCROLL_SETTLE_MS);
    };
    const onResize = () => {
      // Height-only changes, such as a collapsing mobile address bar, keep the layout as is.
      if (!layoutChanged()) return;
      settling = true;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        restore();
        settling = false;
        width = window.innerWidth;
      }, RESIZE_SETTLE_MS);
    };

    capture();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    // Restoring on every refresh of the rebuild keeps the top of the page from flashing by.
    ScrollTrigger.addEventListener("refresh", restore);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ScrollTrigger.removeEventListener("refresh", restore);
    };
  }, [ready, rootRef]);
}

/**
 * Entrances follow the composition instead of one shared fade:
 * a rule is drawn first, then the copy it introduces settles in reading order.
 */
function createEntrances() {
  const enter = (element: Element, start: string) => ({ trigger: element, start, once: true });

  gsap.utils.toArray<HTMLElement>(".ix-section-label > i").forEach((rule) => {
    gsap.fromTo(
      rule,
      { scaleX: 0, transformOrigin: "left" },
      { scaleX: 1, duration: 1.1, ease: "power3.inOut", scrollTrigger: enter(rule, "top 88%") },
    );
  });

  gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
    const kind = element.dataset.reveal;

    if (kind === "seam") {
      const rules = element.querySelectorAll(":scope > i");
      gsap
        .timeline({ scrollTrigger: enter(element, "top 91%") })
        .fromTo(element, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, 0)
        .fromTo(
          rules,
          { scaleX: 0, transformOrigin: "left" },
          { scaleX: 1, duration: 0.95, ease: "power3.inOut" },
          0,
        );
      return;
    }

    if (kind === "aperture") {
      gsap.fromTo(
        element,
        { clipPath: "inset(16% 0% 16% 0%)", opacity: 0 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 1.05,
          ease: "power3.out",
          clearProps: "clipPath",
          scrollTrigger: enter(element, "top 84%"),
        },
      );
      return;
    }

    gsap.fromTo(
      kind === "sequence" ? element.children : element,
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.09,
        ease: "power3.out",
        scrollTrigger: enter(element, "top 88%"),
      },
    );
  });
}

function createScrollNarrative() {
  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".ix-kintsugi",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.1,
      },
    })
    .fromTo(
      "[data-kintsugi-restored]",
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", ease: "none" },
      0.05,
    )
    .fromTo(
      "[data-kintsugi-seam]",
      { left: "2%", opacity: 0 },
      { left: "99%", opacity: 1, ease: "none" },
      0.05,
    )
    .fromTo("[data-kintsugi-line]", { scaleY: 0.04 }, { scaleY: 1, ease: "none" }, 0.12);

  // Depth comes from planes the artwork already has; nearer planes travel further.
  const drift = (target: string, trigger: string, from: string, to: string) =>
    gsap.fromTo(
      target,
      { y: from },
      {
        y: to,
        ease: "none",
        scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: 1.2 },
      },
    );

  drift(".ix-kintsugi-lantern", ".ix-kintsugi", "4vh", "-3vh");
  drift(".ix-kintsugi-grass", ".ix-kintsugi", "7vh", "-5vh");
  drift(".ix-remember-gateway__word > span", ".ix-remember-gateway", "4vh", "-4vh");
}

export function useStoryMotion(
  rootRef: RefObject<HTMLElement | null>,
  { ready, locale, veilRef, onSection }: StoryMotionOptions,
) {
  useSmoothScroll(ready, veilRef);
  useReadingPosition(ready, rootRef);

  useEffect(() => {
    if (!ready || !rootRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-section]").forEach((section) => {
        ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          end: "bottom 45%",
          onToggle: ({ isActive }) => isActive && onSection(section.id),
        });
      });

      if (reduced) return;
      createEntrances();
      createScrollNarrative();
    }, rootRef);

    return () => context.revert();
  }, [onSection, ready, rootRef]);

  // Translated copy changes chapter heights, so only the measurements are renewed.
  useEffect(() => {
    if (!ready) return;
    const frame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(frame);
  }, [locale, ready]);
}
