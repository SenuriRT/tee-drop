export type TouchAction = "left" | "right" | "rotate" | "softDrop" | "hardDrop";

/** A finger that moves less than this is a tap. */
const TAP_DISTANCE = 10;
/** A flick ends at least this fast, in pixels per millisecond. */
const FLICK_SPEED = 0.8;
const FLICK_DISTANCE = 24;
/** Speed is measured over the last part of the gesture. */
const SPEED_WINDOW_MS = 80;

interface Point {
  readonly x: number;
  readonly y: number;
  readonly time: number;
}

/**
 * Turns one finger's movement into game actions: drag sideways to move, tap to
 * turn, drag down for a soft drop and flick down for a hard drop.
 * stepSize is how far to drag for one square.
 */
export function startTouch(start: Point, stepSize: number) {
  let anchor = start;
  let direction: "sideways" | "down" | null = null;
  let recent = [start];
  let isTap = true;

  return {
    move(point: Point): TouchAction[] {
      recent = [...recent.filter(({ time }) => point.time - time <= SPEED_WINDOW_MS), point];
      const dx = point.x - anchor.x;
      const dy = point.y - anchor.y;
      if (Math.hypot(point.x - start.x, point.y - start.y) > TAP_DISTANCE) isTap = false;

      // The first full step decides the direction, so a shaky drag doesn't do both.
      if (!direction) {
        if (Math.max(Math.abs(dx), dy) < stepSize) return [];
        direction = Math.abs(dx) >= dy ? "sideways" : "down";
      }

      if (direction === "down") {
        const steps = Math.max(0, Math.floor(dy / stepSize));
        anchor = { ...anchor, y: anchor.y + steps * stepSize };
        return Array<TouchAction>(steps).fill("softDrop");
      }
      const steps = Math.trunc(dx / stepSize);
      anchor = { ...anchor, x: anchor.x + steps * stepSize };
      return Array<TouchAction>(Math.abs(steps)).fill(steps < 0 ? "left" : "right");
    },

    end(point: Point): TouchAction[] {
      if (isTap) return ["rotate"];
      if (direction === "sideways") return [];
      const from = recent.find(({ time }) => point.time - time <= SPEED_WINDOW_MS) ?? point;
      const speed = (point.y - from.y) / Math.max(1, point.time - from.time);
      const distance = point.y - start.y;
      const isDown = distance >= FLICK_DISTANCE && distance > Math.abs(point.x - start.x);
      return isDown && speed >= FLICK_SPEED ? ["hardDrop"] : [];
    },
  };
}
