export type ChapterBox = { id: string; top: number; height: number };

export type ReadingPosition = {
  id: string;
  /** progress: how far a chapter has scrolled through the viewport. midline: which point sits at mid-screen. */
  mode: "progress" | "midline";
  value: number;
};

/** Describes where the reader is in terms of the story, which survives a change of layout. */
export function captureReadingPosition(
  chapters: readonly ChapterBox[],
  scrollY: number,
  viewport: number,
): ReadingPosition | null {
  const middle = scrollY + viewport / 2;
  const chapter = chapters.find(({ top, height }) => top <= middle && top + height > middle);
  if (!chapter) return null;

  const runway = chapter.height - viewport;
  const travelled = scrollY - chapter.top;
  if (runway > 0 && travelled >= 0 && travelled <= runway) {
    return { id: chapter.id, mode: "progress", value: travelled / runway };
  }
  return { id: chapter.id, mode: "midline", value: (middle - chapter.top) / chapter.height };
}

export function resolveReadingPosition(
  position: ReadingPosition,
  chapters: readonly ChapterBox[],
  viewport: number,
): number | null {
  const chapter = chapters.find(({ id }) => id === position.id);
  if (!chapter) return null;

  if (position.mode === "progress") {
    return Math.round(chapter.top + Math.max(0, chapter.height - viewport) * position.value);
  }
  return Math.round(chapter.top + chapter.height * position.value - viewport / 2);
}
