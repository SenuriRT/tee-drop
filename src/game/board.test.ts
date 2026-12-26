import { describe, expect, test } from "vitest";
import {
  createBoard,
  dropToFloor,
  findFullRows,
  fits,
  isInDanger,
  placePiece,
  removeRows,
} from "./board";
import { cellsOf, PIECE_NAMES, rotateShape, SHAPES, type ActivePiece } from "./pieces";
import { boardFrom, drawBottom } from "./testing";

const square = (x: number, y: number): ActivePiece => ({ name: "O", shape: SHAPES.O, x, y });

describe("pieces", () => {
  test("every piece has four blocks", () => {
    for (const name of PIECE_NAMES) {
      expect(cellsOf({ name, shape: SHAPES[name], x: 0, y: 0 })).toHaveLength(4);
    }
  });

  test("rotating turns a shape clockwise", () => {
    expect(rotateShape(SHAPES.T)).toEqual([
      [0, 1, 0],
      [0, 1, 1],
      [0, 1, 0],
    ]);
  });

  test("four rotations bring a shape back to the start", () => {
    for (const name of PIECE_NAMES) {
      let shape = SHAPES[name];
      for (let i = 0; i < 4; i++) shape = rotateShape(shape);
      expect(shape).toEqual(SHAPES[name]);
    }
  });
});

describe("board", () => {
  test("a piece must stay inside the walls and floor", () => {
    const board = createBoard();
    expect(fits(board, square(0, 0))).toBe(true);
    expect(fits(board, square(8, 18))).toBe(true);
    expect(fits(board, square(-1, 0))).toBe(false);
    expect(fits(board, square(9, 0))).toBe(false);
    expect(fits(board, square(0, 19))).toBe(false);
  });

  test("a piece can poke above the top, but not through the walls there", () => {
    const board = createBoard();
    expect(fits(board, square(8, -2))).toBe(true);
    expect(fits(board, square(9, -2))).toBe(false);
    expect(fits(board, square(-1, -2))).toBe(false);
  });

  test("a piece can't overlap blocks", () => {
    const board = boardFrom("T.........");
    expect(fits(board, square(0, 18))).toBe(false);
    expect(fits(board, square(1, 18))).toBe(true);
  });

  test("placing a piece leaves the original board alone", () => {
    const board = createBoard();
    const placed = placePiece(board, square(0, 18));
    expect(drawBottom(placed, 2)).toEqual(["OO........", "OO........"]);
    expect(board).toEqual(createBoard());
  });

  test("a dropped piece rests on the stack", () => {
    expect(dropToFloor(boardFrom("TTT......."), square(0, 0)).y).toBe(17);
  });

  test("removing separate full rows drops what is above each one", () => {
    const board = boardFrom("J.........", "IIIIIIIIII", "L.L.......", "SSSSSSSSSS");
    const rows = findFullRows(board);
    expect(rows).toEqual([17, 19]);
    const cleared = removeRows(board, rows);
    expect(cleared).toHaveLength(20);
    expect(drawBottom(cleared, 3)).toEqual(["..........", "J.........", "L.L......."]);
  });

  test("danger starts when the stack reaches the top five rows", () => {
    const tower = (height: number) => boardFrom(...Array<string>(height).fill("T........."));
    expect(isInDanger(tower(15))).toBe(false);
    expect(isInDanger(tower(16))).toBe(true);
  });
});
