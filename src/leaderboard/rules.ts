import { levelForLines } from "@/game/scoring";

/**
 * Far longer than a real name. It only stops someone from filling the database
 * with one giant name. The database has the same rule, in schema.ts.
 */
const LONGEST_NAME = 50;

/** What the browser reports when a game ends. */
export interface GameResult {
  readonly score: number;
  readonly lines: number;
  readonly level: number;
  /** Time spent playing, without pauses. */
  readonly durationMs: number;
}

/** Four lines at once are worth 800 points, the most a line can earn at level 1. */
const BEST_POINTS_PER_LINE = 200;
const WORST_POINTS_PER_LINE = 100;
const COMBO_POINTS = 50;

/** A line takes at least two and a half pieces. Nobody places ten pieces a second. */
const FASTEST_LINE_MS = 250;

/** The game may start a little before the server hears about it. */
const LATE_START_MS = 10_000;

/**
 * Keeps letters, numbers and single spaces: " Tee-Fan  42!" becomes "TeeFan 42".
 * A space at the end stays, because the player may still be typing the next word.
 */
export function cleanName(text: string): string {
  return text
    .replace(/[^A-Za-z0-9 ]/g, "")
    .replace(/ +/g, " ")
    .trimStart()
    .slice(0, LONGEST_NAME);
}

export function isName(value: unknown): value is string {
  return typeof value === "string" && value !== "" && cleanName(value).trimEnd() === value;
}

/** Checks the shape of data from the browser, which can be anything at all. */
export function isGameResult(value: unknown): value is GameResult {
  if (typeof value !== "object" || value === null) return false;
  const { score, lines, level, durationMs } = value as Record<string, unknown>;
  return [score, lines, level, durationMs].every(
    (number) => Number.isSafeInteger(number) && (number as number) > 0,
  );
}

/**
 * Whether a real game could end like this. It can't prove that a score is honest,
 * but it stops made-up numbers. elapsedMs is the time the server measured.
 */
export function isBelievable(result: GameResult, elapsedMs: number): boolean {
  const { score, lines, level, durationMs } = result;
  return (
    level === levelForLines(lines) &&
    durationMs <= elapsedMs + LATE_START_MS &&
    // Checked before mostPoints, which counts through the lines.
    durationMs >= lines * FASTEST_LINE_MS &&
    score % COMBO_POINTS === 0 &&
    score >= lines * WORST_POINTS_PER_LINE &&
    score <= mostPoints(lines)
  );
}

/** The most points these lines could earn, as if the whole game were one long combo. */
function mostPoints(lines: number): number {
  let points = 0;
  for (let cleared = 0; cleared < lines; cleared++) {
    points += (BEST_POINTS_PER_LINE + COMBO_POINTS * cleared) * levelForLines(cleared);
  }
  return points;
}
