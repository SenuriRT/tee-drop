import { expect, test } from "vitest";
import { seededRandom } from "@/game/testing";
import { canInterrupt, IDLE_MOVES, reactionTo, whatToShow } from "./moves";
import { createShuffler } from "./shuffler";

test("game over beats everything", () => {
  expect(whatToShow("cheer", "faint")).toBe("faint");
  expect(whatToShow("giggle", "faint")).toBe("faint");
});

test("clearing lines briefly interrupts panic, but touching Tee doesn't", () => {
  expect(whatToShow("hop", "panic")).toBe("hop");
  expect(whatToShow("giggle", "panic")).toBe("panic");
  expect(whatToShow(null, "panic")).toBe("panic");
});

test("a level up or a touch doesn't cut a line clear short", () => {
  expect(canInterrupt("levelUp", "cheer")).toBe(false);
  expect(canInterrupt("giggle", "hop")).toBe(false);
  expect(canInterrupt("cheer", "giggle")).toBe(true);
  expect(canInterrupt("spin", "giggle")).toBe(true);
});

test("four lines get the big cheer", () => {
  const clear = (rows: number[]) => reactionTo({ type: "linesCleared", rows, combo: 1 });
  expect(clear([19])).toBe("hop");
  expect(clear([16, 17, 18, 19])).toBe("cheer");
  expect(reactionTo({ type: "pieceLocked" })).toBeNull();
});

test("idle moves all appear before any repeats, and never twice in a row", () => {
  for (let seed = 1; seed <= 50; seed++) {
    const next = createShuffler(IDLE_MOVES, seededRandom(seed));
    const dealt = Array.from({ length: IDLE_MOVES.length * 4 }, next);
    expect(new Set(dealt.slice(0, IDLE_MOVES.length)).size).toBe(IDLE_MOVES.length);
    dealt.forEach((move, i) => expect(move).not.toBe(dealt[i - 1]));
  }
});
