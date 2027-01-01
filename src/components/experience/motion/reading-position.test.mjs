import assert from "node:assert/strict";
import test from "node:test";
import { captureReadingPosition, resolveReadingPosition } from "./reading-position.ts";

const landscape = [
  { id: "top", top: 0, height: 2952 },
  { id: "akari", top: 8000, height: 4000 },
  { id: "note", top: 12000, height: 400 },
];
const portrait = [
  { id: "top", top: 0, height: 4248 },
  { id: "akari", top: 12000, height: 6000 },
  { id: "note", top: 18000, height: 900 },
];
const move = (scrollY) =>
  resolveReadingPosition(captureReadingPosition(landscape, scrollY, 820), portrait, 1180);

test("the start of a chapter stays the start of that chapter", () => {
  assert.equal(move(0), 0);
  assert.equal(move(8000), 12000);
});

test("progress inside a tall or pinned chapter is preserved", () => {
  assert.equal(move(8000 + (4000 - 820) / 2), 12000 + (6000 - 1180) / 2);
  assert.equal(move(8000 + 4000 - 820), 12000 + 6000 - 1180);
});

test("a chapter shorter than the viewport keeps the same point at mid-screen", () => {
  assert.equal(move(12000 + 200 - 410), 18000 + 450 - 590);
});

test("no chapter under the reader means nothing to restore", () => {
  assert.equal(captureReadingPosition([], 500, 820), null);
  assert.equal(
    resolveReadingPosition({ id: "gone", mode: "progress", value: 0.5 }, portrait, 1180),
    null,
  );
});
