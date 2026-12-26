import { shuffledBag, type Random } from "./bag";
import {
  COLUMNS,
  createBoard,
  dropToFloor,
  findFullRows,
  fits,
  placePiece,
  removeRows,
  type Board,
} from "./board";
import {
  cellsOf,
  rotateShape,
  SHAPES,
  type ActivePiece,
  type PieceName,
} from "./pieces";
import { fallDelay, levelForLines, pointsFor } from "./scoring";

export const NEXT_COUNT = 3;

/** How long a landed piece can still slide before it locks. */
export const LOCK_DELAY_MS = 500;

/** Moving a landed piece restarts the lock delay, but only this many times. */
export const MAX_LOCK_RESETS = 15;

/** If a rotation doesn't fit, try nudging the piece: sideways first, then up. */
const NUDGES = [
  [0, 0],
  [-1, 0],
  [1, 0],
  [-2, 0],
  [2, 0],
  [0, -1],
] as const;

export interface GameState {
  readonly status: "playing" | "paused" | "over";
  readonly board: Board;
  readonly active: ActivePiece;
  /** Upcoming pieces. Show the first NEXT_COUNT. */
  readonly queue: readonly PieceName[];
  readonly score: number;
  readonly lines: number;
  readonly level: number;
  /** How many pieces in a row have cleared lines. */
  readonly combo: number;
  readonly fallMs: number;
  readonly lockMs: number;
  readonly lockResets: number;
  readonly lowestY: number;
}

/** Everything that can happen to a game. */
export type GameAction =
  | { type: "left" }
  | { type: "right" }
  | { type: "rotate" }
  | { type: "softDrop" }
  | { type: "hardDrop" }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "tick"; ms: number };

/** What the game announces, so Tee, sounds and effects can react. */
export type GameEvent =
  | { type: "pieceLocked" }
  | { type: "linesCleared"; rows: readonly number[]; combo: number }
  | { type: "levelUp"; level: number }
  | { type: "gameOver" };

export interface GameUpdate {
  readonly state: GameState;
  readonly events: readonly GameEvent[];
}

export function createGame(random: Random = Math.random): GameState {
  return {
    status: "playing",
    board: createBoard(),
    score: 0,
    lines: 0,
    level: 1,
    combo: 0,
    ...nextPiece([], random),
  };
}

/** Takes the current state and an action, and returns the new state. */
export function updateGame(
  state: GameState,
  action: GameAction,
  random: Random = Math.random,
): GameUpdate {
  if (state.status === "paused") {
    return unchanged(action.type === "resume" ? { ...state, status: "playing" } : state);
  }
  if (state.status === "over") return unchanged(state);

  switch (action.type) {
    case "left":
      return unchanged(tryMove(state, { ...state.active, x: state.active.x - 1 }));
    case "right":
      return unchanged(tryMove(state, { ...state.active, x: state.active.x + 1 }));
    case "rotate":
      return unchanged(rotate(state));
    case "softDrop":
      return unchanged(isLanded(state) ? state : fallOneRow(state));
    case "hardDrop":
      return lockPiece(
        { ...state, active: dropToFloor(state.board, state.active) },
        random,
      );
    case "pause":
      return unchanged({ ...state, status: "paused" });
    case "resume":
      return unchanged(state);
    case "tick":
      return tick(state, action.ms, random);
  }
}

/** Where the piece would land, for the landing guide. */
export function landingPiece(state: GameState): ActivePiece {
  return dropToFloor(state.board, state.active);
}

function unchanged(state: GameState): GameUpdate {
  return { state, events: [] };
}

function isLanded({ board, active }: GameState): boolean {
  return !fits(board, { ...active, y: active.y + 1 });
}

/** Deals the next piece and refills the queue with a new bag when it runs low. */
function nextPiece(queue: readonly PieceName[], random: Random) {
  const full = queue.length > NEXT_COUNT ? queue : [...queue, ...shuffledBag(random)];
  const [name, ...rest] = full;
  const shape = SHAPES[name];
  const active: ActivePiece = {
    name,
    shape,
    x: Math.floor((COLUMNS - shape.length) / 2),
    // The I piece has an empty first row, so start it one higher.
    y: name === "I" ? -1 : 0,
  };
  return { active, queue: rest, fallMs: 0, lockMs: 0, lockResets: 0, lowestY: active.y };
}

function tryMove(state: GameState, moved: ActivePiece): GameState {
  if (!fits(state.board, moved)) return state;
  const canReset = state.lockMs > 0 && state.lockResets < MAX_LOCK_RESETS;
  return {
    ...state,
    active: moved,
    lockMs: canReset ? 0 : state.lockMs,
    lockResets: canReset ? state.lockResets + 1 : state.lockResets,
  };
}

function rotate(state: GameState): GameState {
  const { active, board } = state;
  if (active.name === "O") return state;
  const shape = rotateShape(active.shape);
  for (const [dx, dy] of NUDGES) {
    const turned = { ...active, shape, x: active.x + dx, y: active.y + dy };
    if (fits(board, turned)) return tryMove(state, turned);
  }
  return state;
}

function fallOneRow(state: GameState): GameState {
  const active = { ...state.active, y: state.active.y + 1 };
  const fallen = { ...state, active, fallMs: 0 };
  // Only new ground restarts the lock delay, so spinning in place can't stall forever.
  if (active.y <= state.lowestY) return fallen;
  return { ...fallen, lowestY: active.y, lockMs: 0, lockResets: 0 };
}

/** Moves time forward: a piece in the air falls, a landed piece gets closer to locking. */
function tick(state: GameState, ms: number, random: Random): GameUpdate {
  if (isLanded(state)) {
    const lockMs = state.lockMs + ms;
    if (lockMs >= LOCK_DELAY_MS) return lockPiece(state, random);
    return unchanged({ ...state, lockMs });
  }

  const delay = fallDelay(state.level);
  let time = state.fallMs + ms;
  let next = state;
  while (time >= delay && !isLanded(next)) {
    next = fallOneRow(next);
    time -= delay;
  }
  return unchanged({ ...next, fallMs: isLanded(next) ? 0 : time });
}

function lockPiece(state: GameState, random: Random): GameUpdate {
  const placed = placePiece(state.board, state.active);
  const events: GameEvent[] = [{ type: "pieceLocked" }];

  if (cellsOf(state.active).some(({ y }) => y < 0)) {
    events.push({ type: "gameOver" });
    return { state: { ...state, board: placed, status: "over" }, events };
  }

  const rows = findFullRows(placed);
  const board = removeRows(placed, rows);
  const combo = rows.length > 0 ? state.combo + 1 : 0;
  const lines = state.lines + rows.length;
  const level = levelForLines(lines);
  const score = state.score + pointsFor(rows.length, combo, state.level);

  if (rows.length > 0) events.push({ type: "linesCleared", rows, combo });
  if (level > state.level) events.push({ type: "levelUp", level });

  const next: GameState = {
    ...state,
    board,
    combo,
    lines,
    level,
    score,
    ...nextPiece(state.queue, random),
  };
  if (fits(board, next.active)) return { state: next, events };

  events.push({ type: "gameOver" });
  return { state: { ...next, status: "over" }, events };
}
