import { expect, test } from "vitest";
import { levelForLines, pointsFor } from "@/game/scoring";
import { seededRandom } from "@/game/testing";
import { cleanName, isBelievable, isGameResult, isName } from "./rules";

const honest = { score: 1250, lines: 10, level: 2, durationMs: 60_000 };

test("names are letters and numbers, with single spaces between words", () => {
  expect(cleanName(" Tee-Fan  42!")).toBe("TeeFan 42");
  expect(cleanName("Tee ")).toBe("Tee ");
  for (const name of ["T", "TEE", "Tee", "42", "Tee Fan 42", "a".repeat(50)]) {
    expect(isName(name)).toBe(true);
  }
  for (const name of ["", " ", " Tee", "Tee ", "Tee  Fan", "Tee\tFan", "<b>", "TEE\n", "a".repeat(51), null, 5]) {
    expect(isName(name)).toBe(false);
  }
});

test("only whole numbers above zero count as a result", () => {
  expect(isGameResult(honest)).toBe(true);
  expect(isGameResult(null)).toBe(false);
  expect(isGameResult({ ...honest, score: "1250" })).toBe(false);
  expect(isGameResult({ ...honest, score: NaN })).toBe(false);
  expect(isGameResult({ ...honest, lines: 0 })).toBe(false);
  expect(isGameResult({ ...honest, durationMs: 1.5 })).toBe(false);
});

test("accepts an honest game", () => {
  expect(isBelievable(honest, 65_000)).toBe(true);
});

test("accepts every way of clearing lines", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const random = seededRandom(seed);
    let score = 0;
    let lines = 0;
    let combo = 0;
    for (let clears = 1 + Math.floor(random() * 60); clears > 0; clears--) {
      combo = random() < seed / 200 ? combo + 1 : 1;
      const count = 1 + Math.floor(random() * 4);
      score += pointsFor(count, combo, levelForLines(lines));
      lines += count;
    }
    const result = { score, lines, level: levelForLines(lines), durationMs: lines * 1000 };
    expect(isBelievable(result, result.durationMs)).toBe(true);
  }
});

test("refuses made-up scores", () => {
  const fake = (changes: Partial<typeof honest>) => isBelievable({ ...honest, ...changes }, 65_000);
  expect(fake({ score: 999_950 })).toBe(false);
  expect(fake({ score: 1251 })).toBe(false);
  expect(fake({ score: 50 })).toBe(false);
  expect(fake({ level: 9 })).toBe(false);
  expect(fake({ durationMs: 500 })).toBe(false);
});

test("refuses a game longer than the time since it started", () => {
  expect(isBelievable(honest, 20_000)).toBe(false);
});

test("refuses a huge number of lines without counting them all", () => {
  const lines = 2_000_000_000;
  const huge = { score: 100, lines, level: levelForLines(lines), durationMs: 60_000 };
  expect(isBelievable(huge, 65_000)).toBe(false);
});
