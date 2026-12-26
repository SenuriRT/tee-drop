import { COLUMNS, ROWS } from "./board";
import { landingPiece, type GameState } from "./game";
import { cellsOf, type PieceName } from "./pieces";

/** Every block is drawn as 8 by 8 art pixels. The browser scales the canvas up. */
const BLOCK = 8;
export const BOARD_WIDTH = COLUMNS * BLOCK;
export const BOARD_HEIGHT = ROWS * BLOCK;

const BACKGROUND = "#0f0b20";
const GRID = "#1a1536";

interface BlockColors {
  readonly main: string;
  readonly light: string;
  readonly dark: string;
}

const COLORS: Record<PieceName, BlockColors> = {
  I: { main: "#5dcaa5", light: "#e1f5ee", dark: "#1d9e75" },
  J: { main: "#378add", light: "#b5d4f4", dark: "#185fa5" },
  L: { main: "#d85a30", light: "#f5c4b3", dark: "#993c1d" },
  O: { main: "#fac775", light: "#faeeda", dark: "#ba7517" },
  S: { main: "#97c459", light: "#eaf3de", dark: "#3b6d11" },
  T: { main: "#afa9ec", light: "#eeedfe", dark: "#534ab7" },
  Z: { main: "#d4537e", light: "#f4c0d1", dark: "#993556" },
};

/** Draws the whole board from scratch: background, grid, stack, guide, then the piece. */
export function drawBoard(ctx: CanvasRenderingContext2D, state: GameState) {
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
  for (const { x, y } of cellsOf(landingPiece(state))) drawGuide(ctx, x, y, colors);
  for (const { x, y } of cellsOf(state.active)) drawBlock(ctx, x, y, colors);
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
