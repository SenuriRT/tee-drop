import { expect, test } from "vitest";
import { createHeldKeys } from "./heldKeys";

test("a quick tap doesn't repeat", () => {
  const keys = createHeldKeys();
  keys.press("left");
  expect(keys.tick(169)).toEqual([]);
  keys.release("left");
  expect(keys.tick(1000)).toEqual([]);
});

test("holding a side repeats after a short wait", () => {
  const keys = createHeldKeys();
  keys.press("left");
  expect(keys.tick(170)).toEqual(["left"]);
  expect(keys.tick(49)).toEqual([]);
  expect(keys.tick(1)).toEqual(["left"]);
  expect(keys.tick(100)).toEqual(["left", "left"]);
});

test("soft drop repeats without the extra wait", () => {
  const keys = createHeldKeys();
  keys.press("softDrop");
  expect(keys.tick(50)).toEqual(["softDrop"]);
});

test("the most recent side wins, and the other takes over when it is released", () => {
  const keys = createHeldKeys();
  keys.press("left");
  keys.press("right");
  expect(keys.tick(170)).toEqual(["right"]);
  keys.release("right");
  expect(keys.tick(170)).toEqual(["left"]);
});

test("you can move sideways while soft dropping", () => {
  const keys = createHeldKeys();
  keys.press("softDrop");
  keys.press("right");
  expect(new Set(keys.tick(170))).toEqual(new Set(["softDrop", "right"]));
});
