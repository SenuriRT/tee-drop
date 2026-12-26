import type { ReactNode } from "react";

type Arrow = "up" | "down" | "left" | "right";

const ARROW_NAMES: Record<Arrow, string> = {
  up: "Up arrow",
  down: "Down arrow",
  left: "Left arrow",
  right: "Right arrow",
};

const TURNS: Record<Arrow, number> = { up: 0, right: 90, down: 180, left: 270 };

const KEYS: { arrows?: Arrow[]; name?: string; action: string }[] = [
  { arrows: ["left", "right"], action: "Move" },
  { arrows: ["up"], action: "Turn" },
  { arrows: ["down"], action: "Soft drop" },
  { name: "Space", action: "Hard drop" },
  { name: "P", action: "Pause" },
  { name: "R", action: "Restart" },
];

const GESTURES = [
  ["Drag", "Move"],
  ["Tap", "Turn"],
  ["Drag down", "Soft drop"],
  ["Flick down", "Hard drop"],
];

/** How to play: keys for keyboards, gestures for touch screens. */
export function ControlsList() {
  return (
    <>
      <dl className="grid grid-cols-[auto_auto] items-center gap-x-3 gap-y-2 lg:gap-x-6 pointer-coarse:hidden">
        {KEYS.map(({ arrows, name, action }) => (
          <div key={action} className="contents">
            <dt className="flex gap-1">
              {arrows?.map((arrow) => <ArrowKey key={arrow} arrow={arrow} />)}
              {name && <KeyCap>{name}</KeyCap>}
            </dt>
            <dd className="whitespace-nowrap text-label">{action}</dd>
          </div>
        ))}
      </dl>

      <dl className="hidden grid-cols-[auto_auto] gap-x-6 gap-y-2 pointer-coarse:grid">
        {GESTURES.map(([gesture, action]) => (
          <div key={gesture} className="contents">
            <dt>{gesture}</dt>
            <dd className="text-label">{action}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** A key on the keyboard. */
export function KeyCap({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-6 min-w-6 items-center justify-center border-2 border-frame px-1">
      {children}
    </span>
  );
}

function ArrowKey({ arrow }: { arrow: Arrow }) {
  return (
    <KeyCap>
      <svg
        viewBox="0 0 7 7"
        shapeRendering="crispEdges"
        role="img"
        aria-label={ARROW_NAMES[arrow]}
        className="w-3.5 fill-white"
      >
        <g transform={`rotate(${TURNS[arrow]} 3.5 3.5)`}>
          <path d="M3 0h1v1h1v1h1v1h-2v4h-1v-4h-2v-1h1v-1h1z" />
        </g>
      </svg>
    </KeyCap>
  );
}
