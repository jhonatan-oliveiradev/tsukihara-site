export type RevealToken = {
  settled: string;
  pending: string;
  glyphs: string;
};

type RevealInput = {
  text: string;
  jp: string;
  /** How many characters of the final copy are already resolved. */
  settled: number;
  /** Current shuffle step, or null while the authored japanese line is at rest. */
  phase: number | null;
};

const glyphs = Array.from("月影刃華神霧鉄夢朱守蝕道火水花夜魂祈");
/** Japanese glyphs are close to twice as wide as the display face. */
const GLYPHS_PER_CHARACTER = 0.6;

/**
 * Splits the final copy into runs that keep their real text in the layout and
 * carry the glyphs painted over whatever is still unresolved.
 */
export function getRevealTokens({ text, jp, settled, phase }: RevealInput): RevealToken[] {
  const authored = Array.from(jp.replace(/\s/g, ""));
  let start = 0;
  let glyphIndex = 0;

  return (text.match(/\s+|\S+/g) ?? []).map((run) => {
    const characters = Array.from(run);
    const resolved = Math.max(0, Math.min(characters.length, settled - start));
    const isSpace = /^\s/.test(run);
    start += characters.length;

    const pending = isSpace ? [] : characters.slice(resolved);
    const count = pending.length
      ? Math.max(1, Math.round(pending.length * GLYPHS_PER_CHARACTER))
      : 0;
    const source = phase === null && authored.length ? authored : glyphs;

    return {
      settled: isSpace ? run : characters.slice(0, resolved).join(""),
      pending: pending.join(""),
      glyphs: Array.from({ length: count }, () => {
        const index = glyphIndex++;
        return source[(phase === null ? index : index * 7 + phase * 3) % source.length];
      }).join(""),
    };
  });
}
