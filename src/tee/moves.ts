import type { GameEvent } from "@/game/game";

/** What Tee does until something else happens. */
export type Mood = "greet" | "watch" | "panic" | "faint";

export const IDLE_MOVES = [
  "wave",
  "stretch",
  "yawn",
  "tapFoot",
  "hum",
  "checkNext",
  "watchTrain",
  "sit",
] as const;

export const TOUCH_MOVES = ["surprised", "giggle", "spin", "love", "shy"] as const;

export type Move =
  | (typeof IDLE_MOVES)[number]
  | (typeof TOUCH_MOVES)[number]
  | "dizzy"
  | "hop"
  | "cheer"
  | "levelUp";

/** When two things happen at once, the higher number wins. */
const PRIORITY: Record<Mood | Move, number> = {
  greet: 0,
  watch: 0,
  wave: 1,
  stretch: 1,
  yawn: 1,
  tapFoot: 1,
  hum: 1,
  checkNext: 1,
  watchTrain: 1,
  sit: 1,
  surprised: 2,
  giggle: 2,
  spin: 2,
  love: 2,
  shy: 2,
  dizzy: 2,
  panic: 3,
  levelUp: 4,
  hop: 5,
  cheer: 5,
  faint: 6,
};

/** How many seconds each move lasts. */
export const MOVE_SECONDS: Record<Move, number> = {
  wave: 2,
  stretch: 2,
  yawn: 2,
  tapFoot: 2,
  hum: 2.4,
  checkNext: 1.6,
  watchTrain: 2.4,
  sit: 3,
  surprised: 1,
  giggle: 1.4,
  spin: 1.4,
  love: 1.8,
  shy: 1.6,
  dizzy: 2.2,
  hop: 1,
  cheer: 1.6,
  levelUp: 1.4,
};

/** Whether a new move may replace the one that is playing. */
export function canInterrupt(next: Move, playing: Move | null): boolean {
  return playing === null || PRIORITY[next] >= PRIORITY[playing];
}

/** Shows the move unless the mood is more important, such as fainting at game over. */
export function whatToShow(move: Move | null, mood: Mood): Move | Mood {
  return move !== null && PRIORITY[move] > PRIORITY[mood] ? move : mood;
}

/** Tee's reaction to something that happened in the game. */
export function reactionTo(event: GameEvent): Move | null {
  switch (event.type) {
    case "linesCleared":
      return event.rows.length === 4 ? "cheer" : "hop";
    case "levelUp":
      return "levelUp";
    default:
      return null;
  }
}
