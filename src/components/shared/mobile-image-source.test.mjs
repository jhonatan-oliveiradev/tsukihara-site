import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
import { mobileImageSource } from "./mobile-image-source.ts";

const widths = JSON.parse(readFileSync("src/content/mobile-images.json", "utf8"));

test("every declared phone image exists and is lighter than the full one", () => {
  for (const src of Object.keys(widths)) {
    const mobile = `public${mobileImageSource(src)}`;
    assert.ok(existsSync(mobile), mobile);
    assert.ok(statSync(mobile).size < statSync(`public${src}`).size, `${mobile} is not lighter`);
  }
});

test("images without a phone version keep their own source", () => {
  assert.equal(mobileImageSource("/unknown.webp"), undefined);
  assert.equal(mobileImageSource("toString"), undefined);
});

test("REMEMBER never receives phone versions from this manifest", () => {
  assert.ok(Object.keys(widths).every((src) => !src.includes("remember-experience")));
});
