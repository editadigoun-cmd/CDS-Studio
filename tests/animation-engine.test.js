import test from "node:test";
import assert from "node:assert/strict";
import {sampleMotion, MOTION_PRESETS, scenePosition} from "../src/engine/motion.js";
import {buildVisemeTimeline, visemeAt, phonemeToViseme} from "../src/engine/visemes.js";

test("all motion presets return finite articulated values", () => {
  for (const name of Object.keys(MOTION_PRESETS)) {
    const pose = sampleMotion(name, 0.37, 0.37);
    for (const value of Object.values(pose)) assert.ok(Number.isFinite(value));
  }
});

test("scene position interpolates and clamps to the scene duration", () => {
  const scene = {duration: 10, startX: 0.2, endX: 0.8};
  assert.equal(scenePosition(scene, 0), 0.2);
  assert.equal(scenePosition(scene, 10), 0.8);
  assert.equal(scenePosition(scene, 20), 0.8);
});

test("phonemes map to expected mouth shapes", () => {
  assert.equal(phonemeToViseme("M"), "closed");
  assert.equal(phonemeToViseme("O"), "round");
  assert.equal(phonemeToViseme("F"), "teeth");
});

test("mouth returns neutral closed shape outside dialogue timing", () => {
  const timeline = buildVisemeTimeline([{start: 1, end: 1.2, phoneme: "A"}]);
  assert.ok(visemeAt(timeline, 0).open < 0.1);
  assert.ok(visemeAt(timeline, 1.1).open > 0.9);
  assert.ok(visemeAt(timeline, 2).open < 0.1);
});
