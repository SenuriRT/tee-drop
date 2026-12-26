import { PIECE_NAMES, type PieceName } from "./pieces";

/** Returns a number from 0 up to, but not including, 1. Math.random is one of these. */
export type Random = () => number;

/** All seven pieces in random order (the Fisher-Yates shuffle). */
export function shuffledBag(random: Random): PieceName[] {
  const bag = [...PIECE_NAMES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}
