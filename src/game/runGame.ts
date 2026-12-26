import { drawBoard } from "./drawBoard";
import {
  createGame,
  NEXT_COUNT,
  updateGame,
  type GameAction,
  type GameState,
} from "./game";
import { createHeldKeys, type HeldAction } from "./heldKeys";
import type { PieceName } from "./pieces";

/** After a slow frame, never jump further than this, so pieces don't teleport. */
const LONGEST_FRAME_MS = 100;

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
}

/** What the buttons on screen can ask the game to do. */
export interface GameControls {
  pause(): void;
  resume(): void;
  restart(): void;
  stop(): void;
}

function summarize({ status, score, level, lines, queue }: GameState): GameSummary {
  return { status, score, level, lines, next: queue.slice(0, NEXT_COUNT) };
}

/**
 * Runs the game in the browser: listens to the keyboard, moves time forward and
 * draws every change. onChange is called only when the summary changes, not on
 * every frame.
 */
export function runGame(
  ctx: CanvasRenderingContext2D,
  onChange: (summary: GameSummary) => void,
): GameControls {
  const heldKeys = createHeldKeys();
  let game = createGame();
  let drawn: GameState | null = null;
  let lastTime = performance.now();
  let frame = requestAnimationFrame(loop);
  onChange(summarize(game));

  function setGame(next: GameState) {
    // Score, level and lines only change when a piece locks, which also changes the queue.
    const changed = next.status !== game.status || next.queue !== game.queue;
    game = next;
    if (changed) onChange(summarize(game));
  }

  function dispatch(action: GameAction) {
    setGame(updateGame(game, action).state);
  }

  function loop(time: number) {
    const ms = Math.min(Math.max(time - lastTime, 0), LONGEST_FRAME_MS);
    lastTime = time;

    if (game.status === "playing") {
      for (const type of heldKeys.tick(ms)) dispatch({ type });
      dispatch({ type: "tick", ms });
    }
    if (game !== drawn) {
      drawBoard(ctx, game);
      drawn = game;
    }
    frame = requestAnimationFrame(loop);
  }

  function handleKeyDown(event: KeyboardEvent) {
    // Leave browser shortcuts such as Ctrl+R alone.
    if (event.ctrlKey || event.metaKey || event.altKey) return;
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
      setGame(createGame());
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
    restart: () => setGame(createGame()),
    stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    },
  };
}
