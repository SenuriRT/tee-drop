const LINE_POINTS = [0, 100, 300, 500, 800];
const COMBO_POINTS = 50;
const LINES_PER_LEVEL = 10;

const SLOWEST_FALL_MS = 800;
const FASTEST_FALL_MS = 80;
const SPEED_UP = 0.85;

export function levelForLines(lines: number): number {
  return Math.floor(lines / LINES_PER_LEVEL) + 1;
}

/** Points for clearing lines. The bonus starts with the second clear in a row. */
export function pointsFor(lineCount: number, combo: number, level: number): number {
  if (lineCount === 0) return 0;
  return (LINE_POINTS[lineCount] + COMBO_POINTS * (combo - 1)) * level;
}

/** How long a piece waits before falling one row. Each level is 15% quicker. */
export function fallDelay(level: number): number {
  return Math.max(FASTEST_FALL_MS, SLOWEST_FALL_MS * SPEED_UP ** (level - 1));
}
