import type { MouseEvent } from "react";
import { KeyCap } from "./ControlsList";
import { useLandingGuide } from "./useLandingGuide";

/** What every version of the switch has in common. */
function useSwitchProps() {
  const [guide, setGuide] = useLandingGuide();
  return {
    type: "button",
    role: "switch",
    "aria-checked": guide,
    "aria-label": "Landing guide",
    onClick: () => setGuide(!guide),
    // Keeps the keyboard focus on the game, so Space still drops the piece.
    onMouseDown: (event: MouseEvent) => event.preventDefault(),
  } as const;
}

/** Turns the outline that shows where a piece will land on or off. For menus. */
export function GuideSwitch() {
  const props = useSwitchProps();
  return (
    <button
      {...props}
      className="flex min-h-11 cursor-pointer items-center gap-3 whitespace-nowrap outline-offset-4 outline-white focus-visible:outline-2"
    >
      Landing guide
      <Track on={props["aria-checked"]} />
    </button>
  );
}

/** The same switch in its own box, for beside the board. */
export function GuideBox() {
  const props = useSwitchProps();
  return (
    <button
      {...props}
      aria-keyshortcuts="G"
      className="flex cursor-pointer flex-col items-center gap-2 border-4 border-frame bg-panel p-3 whitespace-nowrap outline-offset-4 outline-white hover:bg-night focus-visible:outline-2"
    >
      <span className="text-label">Landing guide</span>
      <span className="flex items-center gap-2">
        <span className="pointer-coarse:hidden">
          <KeyCap>G</KeyCap>
        </span>
        <Track on={props["aria-checked"]} />
      </span>
    </button>
  );
}

/** A small version for phones: a picture of the guide, dimmed when it is off. */
export function GuideIconButton() {
  const props = useSwitchProps();
  const on = props["aria-checked"];
  return (
    <button {...props} className="pixel-button flex size-11 items-center justify-center">
      <svg
        viewBox="0 0 14 9"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={`w-7 fill-none stroke-white ${on ? "" : "opacity-50"}`}
      >
        <path d="M5.5 .5h3v3h-3zM1.5 4.5h3v3h-3zM5.5 4.5h3v3h-3zM9.5 4.5h3v3h-3z" />
        {!on && <path d="M1 8.5 13 .5" className="stroke-2" shapeRendering="auto" />}
      </svg>
    </button>
  );
}

function Track({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-7 w-16 items-center justify-between border-2 border-white p-0.5 ${
        on ? "bg-switch-on" : "flex-row-reverse bg-night"
      }`}
    >
      <span className="flex-1 text-center leading-none">{on ? "On" : "Off"}</span>
      <span className="h-full w-5 bg-white" />
    </span>
  );
}
