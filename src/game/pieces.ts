export type PieceName = "I" | "J" | "L" | "O" | "S" | "T" | "Z";

/** A square grid: 1 is a filled block, 0 is empty. */
export type Shape = readonly (readonly number[])[];

/** The piece the player controls. x and y are the top-left corner of its shape. */
export interface ActivePiece {
  readonly name: PieceName;
  readonly shape: Shape;
  readonly x: number;
  readonly y: number;
}

export const SHAPES: Record<PieceName, Shape> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
};

export const PIECE_NAMES = Object.keys(SHAPES) as PieceName[];

/** Turns a shape 90 degrees clockwise: each column, read bottom to top, becomes a row. */
export function rotateShape(shape: Shape): Shape {
  return shape.map((_, col) => shape.map((row) => row[col]).reverse());
}

/** The board positions a piece covers. */
export function cellsOf(piece: ActivePiece): { x: number; y: number }[] {
  return piece.shape.flatMap((row, dy) =>
    row.flatMap((filled, dx) =>
      filled ? [{ x: piece.x + dx, y: piece.y + dy }] : [],
    ),
  );
}
