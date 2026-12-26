import { COLUMNS, ROWS } from "./board";
import { landingPiece, type GameState } from "./game";
import { COLORS, type BlockColors } from "./colors";
import { cellsOf } from "./pieces";

/** Every block is drawn as 8 by 8 art pixels. The browser scales the canvas up. */
export const BLOCK = 8;
export const BOARD_WIDTH = COLUMNS * BLOCK;
export const BOARD_HEIGHT = ROWS * BLOCK;

const BACKGROUND = "#0f0b20";
const GRID = "#1a1536";

/**
 * Draws the whole board from scratch: background, grid, stack, guide, then the piece.
 * The guide shows where the piece will land, and players can turn it off.
 */
export function drawBoard(ctx: CanvasRenderingContext2D, state: GameState, showGuide: boolean) {
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

  ctx.fillStyle = GRID;
  for (let x = 1; x < COLUMNS; x++) ctx.fillRect(x * BLOCK, 0, 1, BOARD_HEIGHT);
  for (let y = 1; y < ROWS; y++) ctx.fillRect(0, y * BLOCK, BOARD_WIDTH, 1);

  state.board.forEach((row, y) =>
    row.forEach((name, x) => {
      if (name) drawBlock(ctx, x, y, COLORS[name]);
    }),
  );

  if (state.status === "over") return;
  const colors = COLORS[state.active.name];
  if (showGuide) {
    for (const { x, y } of cellsOf(landingPiece(state))) drawGuide(ctx, x, y, colors);
  }
  for (const { x, y } of cellsOf(state.active)) drawBlock(ctx, x, y, colors);
}

/** Lights up cleared rows. Strength goes from 1 to 0 as the light fades. */
export function drawFlash(
  ctx: CanvasRenderingContext2D,
  rows: readonly number[],
  strength: number,
) {
  ctx.fillStyle = `rgb(255 240 210 / ${Math.min(strength, 1) * 0.8})`;
  for (const y of rows) ctx.fillRect(0, y * BLOCK, BOARD_WIDTH, BLOCK);
}

function drawBlock(ctx: CanvasRenderingContext2D, x: number, y: number, colors: BlockColors) {
  const left = x * BLOCK;
  const top = y * BLOCK;
  ctx.fillStyle = colors.dark;
  ctx.fillRect(left, top, BLOCK, BLOCK);
  ctx.fillStyle = colors.light;
  ctx.fillRect(left, top, BLOCK - 1, BLOCK - 1);
  ctx.fillStyle = colors.main;
  ctx.fillRect(left + 1, top + 1, BLOCK - 2, BLOCK - 2);
}

/** A hollow square, so the landing guide never looks like a real block. */
function drawGuide(ctx: CanvasRenderingContext2D, x: number, y: number, colors: BlockColors) {
  const left = x * BLOCK;
  const top = y * BLOCK;
  ctx.fillStyle = colors.main;
  ctx.fillRect(left + 1, top + 1, BLOCK - 2, BLOCK - 2);
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(left + 2, top + 2, BLOCK - 4, BLOCK - 4);
}
