import { shuffled, type Random } from "@/game/bag";

/**
 * Deals items like the game deals pieces: all of them in random order before any
 * repeats, and never the same one twice in a row.
 */
export function createShuffler<T>(items: readonly T[], random: Random = Math.random) {
  let bag: T[] = [];
  let last: T | null = null;

  return function next(): T {
    if (bag.length === 0) {
      bag = shuffled(items, random);
      if (bag[0] === last) bag.reverse();
    }
    last = bag.shift() as T;
    return last;
  };
}
