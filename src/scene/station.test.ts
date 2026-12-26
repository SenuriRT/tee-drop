import { expect, test } from "vitest";
import { SCENE_WIDTH, trainX } from "./station";

test("the train crosses the whole scene and only restarts out of sight", () => {
  const positions = Array.from({ length: 1000 }, (_, frame) => trainX(frame));
  expect(positions.some((x) => x > 0 && x < SCENE_WIDTH)).toBe(true);
  for (let i = 1; i < positions.length; i++) {
    if (positions[i] < positions[i - 1]) {
      expect(positions[i - 1]).toBeGreaterThan(SCENE_WIDTH);
      expect(positions[i]).toBeLessThan(-270);
    }
  }
});
