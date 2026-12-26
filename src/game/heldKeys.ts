export type HeldAction = "left" | "right" | "softDrop";

/** Left and right wait a moment before repeating, so a quick tap moves only once. */
const FIRST_REPEAT_MS = 170;
const REPEAT_MS = 50;

/** Tracks keys that are held down and says when each one should repeat. */
export function createHeldKeys() {
  // How long until each held action repeats. The most recent press is last.
  const waits = new Map<HeldAction, number>();

  return {
    press(action: HeldAction) {
      waits.delete(action);
      waits.set(action, action === "softDrop" ? REPEAT_MS : FIRST_REPEAT_MS);
    },

    release(action: HeldAction) {
      waits.delete(action);
    },

    releaseAll() {
      waits.clear();
    },

    /** Moves time forward and returns the actions to repeat now. */
    tick(ms: number): HeldAction[] {
      // If both sides are held, the most recent press wins.
      const side = [...waits.keys()].findLast((action) => action !== "softDrop");
      const repeats: HeldAction[] = [];
      for (const [action, wait] of waits) {
        if (action !== "softDrop" && action !== side) continue;
        let left = wait - ms;
        while (left <= 0) {
          repeats.push(action);
          left += REPEAT_MS;
        }
        waits.set(action, left);
      }
      return repeats;
    },
  };
}
