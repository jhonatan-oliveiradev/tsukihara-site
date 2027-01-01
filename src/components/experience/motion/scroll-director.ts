import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { getGlideDuration, planTravel } from "@/components/experience/motion/travel-policy";

/** Breathing room below the fixed header for targets that are not full-bleed chapters. */
const INNER_TARGET_GAP = 16;
/** If a route change never lands, the veil must not strand the visitor in the dark. */
const DEPARTURE_FAILSAFE_SECONDS = 4;

type Travel = number | (() => number);

let lenis: Lenis | null = null;
let veil: HTMLElement | null = null;
let sequence: gsap.core.Timeline | null = null;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function clampToPage(y: number) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return Math.max(0, Math.min(max, Math.round(y)));
}

function jumpTo(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: "instant" });

  // Scrubbed chapters trail the scroll by design; after a jump they must already be in place.
  ScrollTrigger.update();
  ScrollTrigger.getAll().forEach((trigger) => {
    // GSAP reports 0, not undefined, for triggers without a scrub tween.
    const scrub = trigger.getTween() as gsap.core.Tween | 0 | undefined;
    if (scrub) scrub.progress(1);
  });
}

function resetVeil() {
  sequence?.kill();
  sequence = null;
  if (veil) {
    veil.classList.remove("is-departing");
    gsap.set(veil, { autoAlpha: 0 });
  }
}

/** The eclipse cut: the veil closes, the page moves unseen, a crimson line opens the next chapter. */
function cutTo(resolve: () => number, onArrive?: () => void) {
  const land = () => {
    jumpTo(resolve());
    onArrive?.();
  };
  if (!veil) return land();

  sequence?.kill();
  const line = veil.firstElementChild;
  sequence = gsap
    .timeline({ onComplete: resetVeil })
    .set(line, { scaleX: 0, opacity: 0 })
    .to(veil, { autoAlpha: 1, duration: 0.2, ease: "power2.in" })
    .add(land)
    .to(line, { scaleX: 1, opacity: 1, duration: 0.34, ease: "power3.out" }, ">")
    .to(veil, { autoAlpha: 0, duration: 0.44, ease: "power2.inOut" }, "<0.1");
}

function travel(target: Travel, onArrive?: () => void) {
  const resolve = () => clampToPage(typeof target === "function" ? target() : target);
  const y = resolve();
  const distance = y - window.scrollY;
  const mode = planTravel({
    distance,
    viewport: window.innerHeight,
    reduced: prefersReducedMotion(),
  });

  if (mode === "cut") return cutTo(resolve, onArrive);

  resetVeil();
  if (mode === "jump" || !lenis) {
    jumpTo(y);
    onArrive?.();
    return;
  }

  lenis.scrollTo(y, {
    duration: getGlideDuration(distance, window.innerHeight),
    easing: (t) => 1 - Math.pow(1 - t, 4),
    force: true,
    onComplete: () => onArrive?.(),
  });
}

function getElementTop(element: HTMLElement, align: "start" | "center") {
  const rect = element.getBoundingClientRect();
  const top = rect.top + window.scrollY;
  if (align === "center") return top - Math.max(0, (window.innerHeight - rect.height) / 2);
  if (element.matches("[data-section]")) return top;

  const header = document.querySelector<HTMLElement>(".ix-header")?.offsetHeight ?? 0;
  return top - header - INNER_TARGET_GAP;
}

export const scrollDirector = {
  attach(next: { lenis: Lenis | null; veil: HTMLElement | null }) {
    lenis = next.lenis;
    veil = next.veil;
  },

  detach() {
    sequence?.kill();
    sequence = null;
    lenis = null;
    veil = null;
  },

  to: travel,

  toElement(
    element: HTMLElement,
    { align = "start", focus = false }: { align?: "start" | "center"; focus?: boolean } = {},
  ) {
    travel(
      () => getElementTop(element, align),
      () => {
        if (!focus) return;
        if (!element.hasAttribute("tabindex")) element.setAttribute("tabindex", "-1");
        element.focus({ preventScroll: true });
      },
    );
  },

  /** Puts the page somewhere at once, for corrections the visitor should not perceive as travel. */
  settle(y: number) {
    jumpTo(clampToPage(y));
  },

  /** Closes the veil while the router works. It never delays the navigation itself. */
  depart() {
    if (!veil || prefersReducedMotion()) return;
    sequence?.kill();
    veil.classList.add("is-departing");
    sequence = gsap
      .timeline({ onComplete: resetVeil })
      .set(veil.firstElementChild, { scaleX: 0, opacity: 0 })
      .to(veil, { autoAlpha: 1, duration: 0.26, ease: "power2.in" })
      .to(veil, { autoAlpha: 0, duration: 0.3 }, `+=${DEPARTURE_FAILSAFE_SECONDS}`);
  },

  hold() {
    lenis?.stop();
  },

  release() {
    lenis?.start();
  },
};
