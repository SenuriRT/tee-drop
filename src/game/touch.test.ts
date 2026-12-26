import { expect, test } from "vitest";
import { startTouch } from "./touch";

/** Plays a gesture given as [x, y, time] points and returns every action. */
function gesture(...points: [number, number, number][]) {
  const [first, ...rest] = points.map(([x, y, time]) => ({ x, y, time }));
  const touch = startTouch(first, 30);
  const last = rest.at(-1) ?? first;
  return [...rest.flatMap((point) => touch.move(point)), ...touch.end(last)];
}

test("a tap turns the piece, even with a slightly shaky finger", () => {
  expect(gesture([100, 100, 0])).toEqual(["rotate"]);
  expect(gesture([100, 100, 0], [104, 97, 60])).toEqual(["rotate"]);
});

test("dragging sideways moves one square per step", () => {
  expect(gesture([100, 100, 0], [165, 105, 200])).toEqual(["right", "right"]);
  expect(gesture([100, 100, 0], [65, 100, 200])).toEqual(["left"]);
});

test("a drag can change its mind and come back", () => {
  expect(gesture([100, 100, 0], [160, 100, 200], [100, 100, 400])).toEqual([
    "right",
    "right",
    "left",
    "left",
  ]);
});

test("a sideways drag ignores drifting down", () => {
  expect(gesture([100, 100, 0], [135, 110, 100], [140, 180, 200])).toEqual(["right"]);
});

test("dragging down slowly is a soft drop", () => {
  expect(gesture([100, 100, 0], [100, 131, 300], [100, 161, 600], [100, 162, 700])).toEqual([
    "softDrop",
    "softDrop",
  ]);
});

test("flicking down is a hard drop", () => {
  expect(gesture([100, 100, 0], [101, 125, 20], [102, 190, 60]).at(-1)).toBe("hardDrop");
  expect(gesture([100, 100, 0], [100, 128, 20])).toEqual(["hardDrop"]);
});

test("flicking up or a short sideways nudge does nothing", () => {
  expect(gesture([100, 100, 0], [100, 40, 40])).toEqual([]);
  expect(gesture([100, 100, 0], [120, 100, 40])).toEqual([]);
});
