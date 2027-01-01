import assert from "node:assert/strict";
import test from "node:test";
import { backingScale } from "../../ambient/ambient-budget.ts";
import { packAtlas } from "../../ambient/surface-atlas.ts";
import { createPetalShape, paintPetal, PETAL_PALETTES } from "./petal-art.ts";
import { petalCells } from "./petal-wind.ts";
import { airborne, createWindField, poseAt } from "./wind-field.ts";

const paint = (seed, palette = PETAL_PALETTES.night) => {
  const pixels = new Uint8ClampedArray(48 * 48 * 4);
  paintPetal(pixels, 48, createPetalShape(seed, 0.04), palette);
  return pixels;
};

test("the same seed paints the same petal and the same gust", () => {
  assert.deepEqual(paint(7), paint(7));
  assert.notDeepEqual(paint(7), paint(8));
  assert.deepEqual(createWindField(3, 40), createWindField(3, 40));
});

test("petals keep transparent corners and an opaque heart", () => {
  const pixels = paint(7);
  const alpha = (x, y) => pixels[(y * 48 + x) * 4 + 3];
  for (const [x, y] of [
    [0, 0],
    [47, 0],
    [0, 47],
    [47, 47],
  ])
    assert.equal(alpha(x, y), 0);
  assert.equal(alpha(26, 24), 255);
});

test("the atlas fits its budget without overlapping cells", () => {
  const { slots, bytes, height } = packAtlas(petalCells(), 512);
  assert.ok(bytes <= 2 * 1024 * 1024, `${bytes} bytes`);
  const boxes = [...slots.values()];
  boxes.forEach((a, index) => {
    assert.ok(a.x + a.size <= 512 && a.y + a.size <= height);
    for (const b of boxes.slice(index + 1)) {
      const apart =
        a.x + a.size <= b.x || b.x + b.size <= a.x || a.y + a.size <= b.y || b.y + b.size <= a.y;
      assert.ok(apart);
    }
  });
});

test("the backing store never exceeds its ratio or pixel budget", () => {
  const budget = { maxPixelRatio: 1.5, maxPixels: 2_400_000 };
  assert.equal(backingScale(390, 844, 3, budget), 1.5);
  const scale = backingScale(3840, 2160, 2, budget);
  assert.ok(3840 * 2160 * scale * scale <= 2_400_001);
});

test("a stronger wind only adds petals, and the eclipse only turns them crimson", () => {
  assert.ok(airborne(0) < airborne(0.5) && airborne(1) === 1);
  for (const petal of createWindField(5, 60)) {
    const calm = poseAt(petal, 12, 0, 0, 1.6);
    const storm = poseAt(petal, 12, 1, 1, 1.6);
    assert.ok(storm.alpha >= calm.alpha);
    assert.equal(calm.crimson, 0);
    assert.equal(storm.crimson, 1);
  }
});

test("petals are invisible where their loop restarts", () => {
  for (const petal of createWindField(5, 60)) {
    const restart = (1 - petal.phase) / petal.pace;
    assert.equal(poseAt(petal, restart + 1e-6, 1, 0, 1.6).alpha, 0);
  }
});
