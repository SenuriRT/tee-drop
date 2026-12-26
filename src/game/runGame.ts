import { isInDanger } from "./board";
import { drawBoard, drawFlash } from "./drawBoard";
import {
  createGame,
  NEXT_COUNT,
  updateGame,
  type GameAction,
  type GameEvent,
  type GameState,
} from "./game";
import { createHeldKeys, type HeldAction } from "./heldKeys";
import type { PieceName } from "./pieces";
import type { TouchAction } from "./touch";

/** After a slow frame, never jump further than this, so pieces don't teleport. */
const LONGEST_FRAME_MS = 100;

/** Cleared rows light up and fade for this long. */
const FLASH_MS = 250;

/** From this row down, Tee lowers its eyes to follow the piece. */
const LOW_ROW = 11;

/** Actions that repeat while the key is held. */
const HELD_KEYS: Record<string, HeldAction> = {
  arrowleft: "left",
  arrowright: "right",
  arrowdown: "softDrop",
};

/** The few values React shows around the board. */
export interface GameSummary {
  readonly status: GameState["status"];
  readonly score: number;
  readonly level: number;
  readonly lines: number;
  readonly next: readonly PieceName[];
  /** The stack is close to the top. */
  readonly danger: boolean;
  readonly pieceIsLow: boolean;
  /** Time spent playing, without pauses. */
  readonly durationMs: number;
}

/** What the buttons on screen can ask the game to do. */
export interface GameControls {
  pause(): void;
  resume(): void;
  restart(): void;
  act(type: TouchAction): void;
  /** Shows or hides where the piece will land. */
  setGuide(on: boolean): void;
  stop(): void;
}

interface GameListeners {
  /** Called for every new game, including restarts. */
  onStart(): void;
  /** Called when the summary changes, not on every frame. */
  onChange(summary: GameSummary): void;
  /** Called when something happens, such as clearing lines. */
  onEvent(event: GameEvent): void;
}

function isPieceLow(state: GameState): boolean {
  return state.active.y >= LOW_ROW;
}

function summarize(state: GameState, playedMs: number): GameSummary {
  const { status, score, level, lines, queue, board } = state;
  return {
    status,
    score,
    level,
    lines,
    next: queue.slice(0, NEXT_COUNT),
    danger: isInDanger(board),
    pieceIsLow: isPieceLow(state),
    durationMs: Math.round(playedMs),
  };
}

/**
 * Runs the game in the browser: listens to the keyboard, moves time forward and
 * draws every change.
 */
export function runGame(
  ctx: CanvasRenderingContext2D,
  { onStart, onChange, onEvent }: GameListeners,
): GameControls {
  const heldKeys = createHeldKeys();
  let game = createGame();
  let playedMs = 0;
  let showGuide = true;
  /** The state on screen, or null when it has to be drawn again. */
  let drawn: GameState | null = null;
  let flash = { rows: [] as readonly number[], endsAt: 0 };
  let lastTime = performance.now();
  let frame = requestAnimationFrame(loop);
  onStart();
  onChange(summarize(game, playedMs));

  function setGame(next: GameState) {
    // Score, level and lines only change when a piece locks, which also changes the queue.
    const changed =
      next.status !== game.status ||
      next.queue !== game.queue ||
      isPieceLow(next) !== isPieceLow(game);
    game = next;
    if (changed) onChange(summarize(game, playedMs));
  }

  function restart() {
    playedMs = 0;
    setGame(createGame());
    onStart();
  }

  function dispatch(action: GameAction) {
    const { state, events } = updateGame(game, action);
    setGame(state);
    for (const event of events) {
      if (event.type === "linesCleared") {
        flash = { rows: event.rows, endsAt: performance.now() + FLASH_MS };
      }
      onEvent(event);
    }
  }

  function loop(time: number) {
    const ms = Math.min(Math.max(time - lastTime, 0), LONGEST_FRAME_MS);
    lastTime = time;

    if (game.status === "playing") {
      playedMs += ms;
      for (const type of heldKeys.tick(ms)) dispatch({ type });
      dispatch({ type: "tick", ms });
    }
    const isFlashing = flash.rows.length > 0;
    if (game !== drawn || isFlashing) {
      drawBoard(ctx, game, showGuide);
      drawn = game;
    }
    if (isFlashing) {
      const strength = (flash.endsAt - performance.now()) / FLASH_MS;
      if (strength > 0) drawFlash(ctx, flash.rows, strength);
      else flash = { rows: [], endsAt: 0 };
    }
    frame = requestAnimationFrame(loop);
  }

  function handleKeyDown(event: KeyboardEvent) {
    // Leave browser shortcuts such as Ctrl+R alone.
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Someone is typing a name.
    if (event.target instanceof HTMLInputElement) return;
    const key = event.key.toLowerCase();

    // These keys would scroll the page. In menus they keep their normal job.
    const isGameKey = key === " " || key.startsWith("arrow");
    if (isGameKey && game.status === "playing") event.preventDefault();
    // The browser repeats held keys at its own speed. We time our own repeats.
    if (event.repeat) return;

    const held = HELD_KEYS[key];
    if (held) {
      heldKeys.press(held);
      dispatch({ type: held });
    } else if (key === "arrowup") {
      dispatch({ type: "rotate" });
    } else if (key === " ") {
      dispatch({ type: "hardDrop" });
    } else if (key === "p" || key === "escape") {
      dispatch({ type: game.status === "paused" ? "resume" : "pause" });
    } else if (key === "r") {
      restart();
    }
  }

  function handleKeyUp(event: KeyboardEvent) {
    const held = HELD_KEYS[event.key.toLowerCase()];
    if (held) heldKeys.release(held);
  }

  /** Pauses when the player switches to another window or tab. */
  function handleBlur() {
    heldKeys.releaseAll();
    dispatch({ type: "pause" });
  }

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", handleBlur);

  return {
    pause: () => dispatch({ type: "pause" }),
    resume: () => dispatch({ type: "resume" }),
    restart,
    act: (type) => dispatch({ type }),
    setGuide(on) {
      showGuide = on;
      drawn = null;
    },
    stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    },
  };
}
