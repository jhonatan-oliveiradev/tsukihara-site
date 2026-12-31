import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("home does not mount the 50 MB WebGL world hidden behind opaque chapters", () => {
  assert.doesNotMatch(read("../immersive-experience.tsx"), /<ImmersiveWorld/);
});

test("entry gateway waits only for first-frame images, never models or video", () => {
  const source = read("../cinematic-preloader.tsx");
  assert.doesNotMatch(source, /\/models\/|\/parallax\/|\.mp4|\.webm/);
});

test("scroll has a single owner: native smooth scrolling stays off", () => {
  assert.doesNotMatch(
    read("../../../app/smooth-anchor-scroll.css"),
    /scroll-behavior:\s*smooth|scroll-padding-top:\s*[1-9]/,
  );
});

test("hero ambient loops are tied to the hero being on screen", () => {
  assert.match(
    read("../hero/hooks/use-hero-timeline.ts"),
    /tween\.paused\(!entry\.isIntersecting\)/,
  );
});

test("mother moon title mask leaves room for words wider than its measure", () => {
  const source = read("../mother-moon/use-mother-moon-motion.ts");
  assert.match(source, /clipPath: "inset\(0% -20% 0% 0%\)"/);
});
