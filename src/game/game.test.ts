import { describe, expect, test } from "vitest";
import { COLUMNS, fits, ROWS } from "./board";
import {
  createGame,
  landingPiece,
  LOCK_DELAY_MS,
  MAX_LOCK_RESETS,
  NEXT_COUNT,
  updateGame,
  type GameAction,
  type GameState,
} from "./game";
import { cellsOf, SHAPES, type PieceName } from "./pieces";
import { boardFrom, drawBottom, seededRandom } from "./testing";

const random = seededRandom(7);

/** A new game with a chosen piece in play, plus any other changes. */
function gameWith(name: PieceName, changes: Partial<GameState> = {}): GameState {
  const y = name === "I" ? -1 : 0;
  const active = { name, shape: SHAPES[name], x: name === "O" ? 4 : 3, y };
  return { ...createGame(random), active, lowestY: y, ...changes };
}

function play(state: GameState, ...types: Exclude<GameAction["type"], "tick">[]): GameState {
  return types.reduce((current, type) => updateGame(current, { type }, random).state, state);
}

const wait = (state: GameState, ms: number) => updateGame(state, { type: "tick", ms }, random);

/** A piece resting on the floor. */
function landed(name: PieceName, changes: Partial<GameState> = {}): GameState {
  const state = gameWith(name, changes);
  const active = landingPiece(state);
  return { ...state, active, lowestY: active.y };
}

describe("starting", () => {
  test("a new game shows an empty board and the next pieces", () => {
    const game = createGame(random);
    expect(game).toMatchObject({ status: "playing", score: 0, lines: 0, level: 1 });
    expect(game.queue.length).toBeGreaterThanOrEqual(NEXT_COUNT);
  });

  test("the first seven pieces are all different", () => {
    const game = createGame(seededRandom(3));
    expect(new Set([game.active.name, ...game.queue]).size).toBe(7);
  });
});

describe("moving", () => {
  test("left and right stop at the walls", () => {
    const left = play(gameWith("O"), ...Array<"left">(20).fill("left"));
    const right = play(gameWith("O"), ...Array<"right">(20).fill("right"));
    expect(left.active.x).toBe(0);
    expect(right.active.x).toBe(COLUMNS - 2);
  });

  test("a piece against the wall is nudged so it can rotate", () => {
    const upright = play(gameWith("I", { active: { ...gameWith("I").active, y: 5 } }), "rotate");
    const atWall = play(upright, ...Array<"left">(9).fill("left"));
    const flat = play(atWall, "rotate");
    expect(cellsOf(flat.active).map(({ x }) => x).sort()).toEqual([0, 1, 2, 3]);
  });

  test("a rotation with no room does nothing", () => {
    const board = boardFrom(...Array<string>(19).fill("TTTT.TTTTT"));
    const upright = [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
    ];
    const stuck = gameWith("I", { board, active: { name: "I", shape: upright, x: 3, y: 10 } });
    expect(play(stuck, "rotate").active).toEqual(stuck.active);
  });

  test("soft drop moves down one row", () => {
    expect(play(gameWith("T"), "softDrop").active.y).toBe(1);
  });

  test("hard drop lands on the guide and brings the next piece", () => {
    const start = gameWith("O");
    const after = play(start, "hardDrop");
    expect(drawBottom(after.board, 2)).toEqual(["....OO....", "....OO...."]);
    expect(after.active.name).toBe(start.queue[0]);
  });
});

describe("time", () => {
  test("a piece falls one row after the fall delay", () => {
    const almost = wait(gameWith("T"), 799).state;
    expect(almost.active.y).toBe(0);
    expect(wait(almost, 1).state.active.y).toBe(1);
  });

  test("a landed piece locks after the lock delay", () => {
    const resting = wait(landed("O"), LOCK_DELAY_MS - 1);
    expect(resting.events).toEqual([]);
    expect(wait(resting.state, 1).events).toEqual([{ type: "pieceLocked" }]);
  });

  test("moving a landed piece gives more time", () => {
    const moved = play(wait(landed("O"), 400).state, "left");
    expect(wait(moved, 400).events).toEqual([]);
  });

  test.each(["left", "rotate"] as const)("%s can't delay locking forever", (type) => {
    let state = landed("T");
    let locked = false;
    for (let i = 0; i < 1000 && !locked; i++) {
      const move = type === "left" && i % 2 ? "right" : type;
      const update = wait(play(state, move), 100);
      state = update.state;
      locked = update.events.length > 0;
      expect(state.lockResets).toBeLessThanOrEqual(MAX_LOCK_RESETS);
    }
    expect(locked).toBe(true);
  });

  test("spinning a piece up off the floor can't stall forever", () => {
    let state = landed("T");
    let locked = false;
    for (let i = 0; i < 100 && !locked; i++) {
      const touched = wait(state, 16);
      locked = touched.events.length > 0;
      // A full spin lifts the piece one row, then it falls back to the floor.
      const spun = play(touched.state, "rotate", "rotate", "rotate", "rotate");
      state = wait(spun, 800).state;
    }
    expect(locked).toBe(true);
  });

  test("nothing happens while paused", () => {
    const paused = play(gameWith("T"), "pause");
    expect(wait(paused, 5000).state).toBe(paused);
    expect(play(paused, "left", "rotate", "hardDrop")).toBe(paused);
    expect(play(paused, "resume").status).toBe("playing");
  });
});

describe("clearing lines", () => {
  test("filling two rows clears both and scores", () => {
    const board = boardFrom("TTTT..TTTT", "TTTT..TTTT");
    const { state, events } = updateGame(gameWith("O", { board }), { type: "hardDrop" }, random);
    expect(state).toMatchObject({ score: 300, lines: 2, combo: 1 });
    expect(drawBottom(state.board, 1)).toEqual([".........."]);
    expect(events).toContainEqual({ type: "linesCleared", rows: [18, 19], combo: 1 });
  });

  test("a piece that clears nothing ends the combo", () => {
    expect(play(gameWith("O", { combo: 3 }), "hardDrop").combo).toBe(0);
  });

  test("the tenth line levels up, scored at the old level", () => {
    const board = boardFrom("TTTT..TTTT");
    const start = gameWith("O", { board, lines: 9 });
    const { state, events } = updateGame(start, { type: "hardDrop" }, random);
    expect(state).toMatchObject({ level: 2, lines: 10, score: 100 });
    expect(events).toContainEqual({ type: "levelUp", level: 2 });
  });
});

describe("game over", () => {
  test("the game ends when the next piece has no room", () => {
    const board = boardFrom(...Array<string>(18).fill("...TTTT..."));
    const { state, events } = updateGame(gameWith("O", { board }), { type: "hardDrop" }, random);
    expect(state.status).toBe("over");
    expect(events).toContainEqual({ type: "gameOver" });
    expect(play(state, "left", "hardDrop", "resume")).toBe(state);
  });

  test("random games always stay valid and finish", () => {
    const moves = ["left", "right", "rotate", "softDrop", "hardDrop"] as const;
    for (let seed = 1; seed <= 30; seed++) {
      const roll = seededRandom(seed);
      let state = createGame(roll);
      for (let i = 0; i < 5000 && state.status === "playing"; i++) {
        const type = moves[Math.floor(roll() * moves.length)];
        state = updateGame(state, { type }, roll).state;
        state = updateGame(state, { type: "tick", ms: roll() * 300 }, roll).state;
        if (state.status === "playing" && !fits(state.board, state.active)) {
          throw new Error(`Seed ${seed}: the piece overlaps something at step ${i}`);
        }
      }
      expect(state.status).toBe("over");
      expect(state.board).toHaveLength(ROWS);
      expect(state.board.every((row) => row.length === COLUMNS)).toBe(true);
    }
  });
});
