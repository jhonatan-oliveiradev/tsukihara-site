import { backingScale, type AmbientBudget } from "./ambient-budget.ts";

export type AmbientFrame = {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  scale: number;
  /** Seconds since the previous painted frame, clamped after a pause. Zero for a still. */
  delta: number;
  still: boolean;
};

type AmbientStageOptions = {
  canvas: HTMLCanvasElement;
  budget: AmbientBudget;
  draw: (frame: AmbientFrame) => void;
};

const MAX_DELTA = 1 / 20;

/**
 * Owns everything about a decorative canvas that is not art: size, pixel budget, visibility, the
 * frame loop and reduced motion. The artwork only receives a frame to paint.
 */
export function createAmbientStage({ canvas, budget, draw }: AmbientStageOptions) {
  const context = canvas.getContext("2d");
  if (!context) return null;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let scale = 1;
  let frame = 0;
  let previous = 0;
  let onScreen = false;
  let disposed = false;

  const paint = (delta: number) => {
    if (!width || !height) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = 1;
    context.clearRect(0, 0, canvas.width, canvas.height);
    draw({ context, width, height, scale, delta, still: motion.matches });
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const delta = previous ? Math.min(MAX_DELTA, (now - previous) / 1000) : 0;
    previous = now;
    paint(delta);
  };

  const sync = () => {
    const shouldRun = !disposed && onScreen && !document.hidden && !motion.matches;
    if (shouldRun && !frame) {
      previous = 0;
      frame = requestAnimationFrame(tick);
    } else if (!shouldRun && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (!disposed && motion.matches) paint(0);
  };

  const resize = new ResizeObserver(([entry]) => {
    const box = entry.contentRect;
    width = box.width;
    height = box.height;
    scale = backingScale(width, height, window.devicePixelRatio, budget);
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    paint(0);
  });
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });

  resize.observe(canvas);
  visibility.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);

  return {
    /** Repaints once, for artwork that finishes loading while the loop is stopped. */
    invalidate: () => {
      if (!disposed && !frame) paint(0);
    },
    dispose: () => {
      disposed = true;
      sync();
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}
