import { test } from "node:test";
import { deepStrictEqual, equal } from "node:assert/strict";
import { twoFingerGesture } from "../src/scenes/citadel/twoFingerGesture";

test("staggered two-finger drags tilt outside and inside without travel", () => {
  for (const target of [112, 30, -42]) {
    for (const offset of [0, 80]) {
      const drag = twoFingerGesture([10, 20], [70, 20 + offset], 0, target);
      equal(drag([10, 80], [70, 20 + offset]), undefined);
      deepStrictEqual(drag([10, 80], [70, 80 + offset]), { pitch: 0.24 });
      deepStrictEqual(drag([10, 120], [70, 120 + offset]), { pitch: 0.4 });
      deepStrictEqual(drag([10, 20], [70, 20 + offset]), { pitch: 0 });
    }
  }
});

test("pinch changes only distance and reverses without cumulative drift", () => {
  const pinch = twoFingerGesture([50, 50], [150, 50], 0.4, 92);
  equal(pinch([49, 51], [152, 52]), undefined);
  deepStrictEqual(pinch([25, 50], [175, 50]), { target: 85 });
  deepStrictEqual(pinch([50, 90], [150, 90]), { target: 92 });
  deepStrictEqual(pinch([75, 50], [125, 50]), { target: 99 });
});

test("a fixed finger can anchor a pinch", () => {
  const pinch = twoFingerGesture([0, 0], [100, 0], 0, 30);
  equal(pinch([0, 0], [110, 0]), undefined);
  deepStrictEqual(pinch([0, 0], [150, 0]), { target: 23 });
});
