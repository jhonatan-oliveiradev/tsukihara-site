import assert from "node:assert/strict";
import test from "node:test";
import { getGlideDuration, planTravel } from "./travel-policy.ts";

const viewport = 900;

test("reduced motion always jumps, whatever the distance", () => {
  assert.equal(planTravel({ distance: 10, viewport, reduced: true }), "jump");
  assert.equal(planTravel({ distance: -48000, viewport, reduced: true }), "jump");
});

test("neighbouring content glides in either direction", () => {
  assert.equal(planTravel({ distance: 900, viewport, reduced: false }), "glide");
  assert.equal(planTravel({ distance: -900, viewport, reduced: false }), "glide");
});

test("travel across pinned chapters cuts instead of sweeping through them", () => {
  assert.equal(planTravel({ distance: 39700, viewport, reduced: false }), "cut");
  assert.equal(planTravel({ distance: -39700, viewport, reduced: false }), "cut");
});

test("glide duration grows with distance and stays bounded", () => {
  const near = getGlideDuration(100, viewport);
  const far = getGlideDuration(-1500, viewport);
  assert.ok(near >= 0.5 && far > near && far <= 1.1);
  assert.equal(getGlideDuration(90000, viewport), 1.1);
});
