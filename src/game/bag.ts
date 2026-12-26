import { PIECE_NAMES, type PieceName } from "./pieces";

/** Returns a number from 0 up to, but not including, 1. Math.random is one of these. */
export type Random = () => number;

/** The same items in random order (the Fisher-Yates shuffle). */
export function shuffled<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** All seven pieces in random order. */
export function shuffledBag(random: Random): PieceName[] {
  return shuffled(PIECE_NAMES, random);
}
