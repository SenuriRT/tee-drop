import { cellsOf, type ActivePiece, type PieceName } from "./pieces";

export const COLUMNS = 10;
export const ROWS = 20;

/** Tee panics when the stack reaches this many rows from the top. */
export const DANGER_ROWS = 5;

/** A square on the board: empty, or the name of the piece that left a block there. */
export type Cell = PieceName | null;

/** Rows from top to bottom, so board[0] is the top row. */
export type Board = readonly (readonly Cell[])[];

function emptyRow(): Cell[] {
  return Array<Cell>(COLUMNS).fill(null);
}

export function createBoard(): Board {
  return Array.from({ length: ROWS }, emptyRow);
}

/** True when the piece is inside the walls and floor and overlaps nothing. */
export function fits(board: Board, piece: ActivePiece): boolean {
  return cellsOf(piece).every(({ x, y }) => {
    if (x < 0 || x >= COLUMNS || y >= ROWS) return false;
    // Above the top edge is allowed, so pieces can rotate as they enter.
    return y < 0 || board[y][x] === null;
  });
}

/** Returns a new board with the piece's blocks added. */
export function placePiece(board: Board, piece: ActivePiece): Board {
  const next = board.map((row) => [...row]);
  for (const { x, y } of cellsOf(piece)) {
    if (y >= 0) next[y][x] = piece.name;
  }
  return next;
}

/** The row numbers that are completely filled. */
export function findFullRows(board: Board): number[] {
  return board.flatMap((row, y) => (row.every((cell) => cell !== null) ? [y] : []));
}

/** Removes the given rows and adds empty ones on top, so everything above drops. */
export function removeRows(board: Board, rows: readonly number[]): Board {
  const kept = board.filter((_, y) => !rows.includes(y));
  return [...Array.from({ length: rows.length }, emptyRow), ...kept];
}

/** The same piece moved down as far as it can go. */
export function dropToFloor(board: Board, piece: ActivePiece): ActivePiece {
  let landed = piece;
  while (fits(board, { ...landed, y: landed.y + 1 })) {
    landed = { ...landed, y: landed.y + 1 };
  }
  return landed;
}

export function isInDanger(board: Board): boolean {
  return board.slice(0, DANGER_ROWS).some((row) => row.some((cell) => cell !== null));
}
