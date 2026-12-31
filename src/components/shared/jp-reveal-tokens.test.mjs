import assert from "node:assert/strict";
import test from "node:test";
import { getRevealTokens } from "./jp-reveal-tokens.ts";

const text = "Um mundo quebrado não se atravessa.";
const layout = (tokens) => tokens.map((token) => token.settled + token.pending).join("");

test("the final copy always owns the layout, at every step of the reveal", () => {
  for (let settled = 0; settled <= Array.from(text).length; settled += 1) {
    assert.equal(layout(getRevealTokens({ text, jp: "壊れた世界", settled, phase: 3 })), text);
  }
});

test("glyphs only cover characters that are still pending", () => {
  const tokens = getRevealTokens({ text, jp: "壊れた世界", settled: 5, phase: 1 });
  tokens.forEach((token) => assert.equal(Boolean(token.glyphs), Boolean(token.pending)));
  assert.equal(tokens[0].glyphs, "");
  assert.equal(tokens[2].settled, "mu");
  assert.equal(tokens[2].pending, "ndo");
});

test("full-width glyphs are budgeted below the latin character count", () => {
  const [word] = getRevealTokens({ text: "atravessa", jp: "夢", settled: 0, phase: 1 });
  assert.ok(Array.from(word.glyphs).length < 9);
});

test("the resting state before the reveal uses the authored japanese line", () => {
  const tokens = getRevealTokens({ text: "Um mundo", jp: "壊れた世界", settled: 0, phase: null });
  assert.equal(tokens.map((token) => token.glyphs).join(""), "壊れた世");
});

test("a completed reveal has nothing pending", () => {
  const tokens = getRevealTokens({ text, jp: "夢", settled: text.length, phase: 9 });
  assert.ok(tokens.every((token) => !token.pending && !token.glyphs));
});
