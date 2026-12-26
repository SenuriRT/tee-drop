import { COLUMNS, createBoard, type Board, type Cell } from "./board";
import type { Random } from "./bag";

/** Builds a board from its bottom rows drawn as text: "." is empty, letters are blocks. */
export function boardFrom(...bottomRows: string[]): Board {
  const drawn = bottomRows.map((row) => {
    if (row.length !== COLUMNS) throw new Error(`Row "${row}" is not ${COLUMNS} wide`);
    return [...row].map((char) => (char === "." ? null : char) as Cell);
  });
  return [...createBoard().slice(drawn.length), ...drawn];
}

/** Draws the bottom rows of a board as text, to compare in tests. */
export function drawBottom(board: Board, rowCount: number): string[] {
  return board.slice(-rowCount).map((row) => row.map((cell) => cell ?? ".").join(""));
}

/** Random numbers that are the same on every run, so tests never flicker. */
export function seededRandom(seed: number): Random {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}
