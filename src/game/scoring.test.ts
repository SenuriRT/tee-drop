import { expect, test } from "vitest";
import { shuffledBag } from "./bag";
import { PIECE_NAMES } from "./pieces";
import { fallDelay, levelForLines, pointsFor } from "./scoring";
import { seededRandom } from "./testing";

test("the level goes up every ten lines", () => {
  expect([0, 9, 10, 19, 20].map(levelForLines)).toEqual([1, 1, 2, 2, 3]);
});

test("more lines at once are worth more, multiplied by the level", () => {
  expect([0, 1, 2, 3, 4].map((n) => pointsFor(n, 1, 1))).toEqual([0, 100, 300, 500, 800]);
  expect(pointsFor(4, 1, 3)).toBe(2400);
});

test("clearing with pieces in a row adds a combo bonus", () => {
  expect(pointsFor(1, 2, 1)).toBe(150);
  expect(pointsFor(1, 3, 2)).toBe(400);
});

test("pieces fall faster each level, down to a limit", () => {
  expect(fallDelay(1)).toBe(800);
  expect(fallDelay(2)).toBeLessThan(fallDelay(1));
  expect(fallDelay(100)).toBe(80);
});

test("a bag holds each of the seven pieces once", () => {
  for (let seed = 1; seed <= 50; seed++) {
    expect(shuffledBag(seededRandom(seed)).sort()).toEqual([...PIECE_NAMES].sort());
  }
});
