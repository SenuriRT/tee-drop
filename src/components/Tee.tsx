import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { isTrainVisible, SCENE_FRAME_MS } from "@/scene/station";
import { animate } from "@/tee/animate";
import {
  canInterrupt,
  IDLE_MOVES,
  MOVE_SECONDS,
  TOUCH_MOVES,
  whatToShow,
  type Mood,
  type Move,
} from "@/tee/moves";
import { POSES } from "@/tee/poses";
import { createShuffler } from "@/tee/shuffler";
import { TeeDrawing } from "./TeeDrawing";

const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Four taps, each within this time of the last, make Tee dizzy. */
const QUICK_TAP_MS = 700;
const TAPS_TO_DIZZY = 4;

gsap.registerPlugin(useGSAP);

export interface TeeHandle {
  /** Plays a move once, such as a hop when lines are cleared. */
  react(move: Move, combo?: number): void;
}

interface TeeProps {
  mood: Mood;
  /** The falling piece is near the bottom, so Tee looks across instead of up. */
  looksAcross?: boolean;
  ref?: Ref<TeeHandle>;
}

interface Playing {
  readonly id: number;
  readonly move: Move;
  readonly combo: number;
}

export function Tee({ mood, looksAcross = false, ref }: TeeProps) {
  const rootRef = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [hovered, setHovered] = useState(false);
  const [player] = useState(() => createPlayer(setPlaying));

  useImperativeHandle(ref, () => ({ react: player.play }), [player]);

  // Every few seconds, Tee does something on its own.
  useEffect(() => {
    if (matchMedia(MOTION_OK).matches) player.startIdling();
    return player.stop;
  }, [player]);

  const isCalm = mood === "greet" || mood === "watch";
  const move = playing?.move ?? (hovered && isCalm ? "wave" : null);
  const shown = whatToShow(move, mood);
  // Changes when a move should start over, even if it is the same move as before.
  const run = shown === playing?.move ? playing.id : 0;
  const combo = playing?.combo ?? 1;

  useGSAP(
    () => {
      gsap.matchMedia(rootRef).add(MOTION_OK, () => animate(shown, combo));
    },
    { scope: rootRef, dependencies: [shown, run], revertOnUpdate: true },
  );

  const pose = POSES[shown];
  const looksAtBoard = pose.gaze.x < 0;
  const gaze = looksAtBoard && looksAcross ? { x: -1, y: 0 } : pose.gaze;

  return (
    <button
      ref={rootRef}
      type="button"
      aria-label="Tee, the mascot. Press to say hello"
      // Keeps the keyboard focus on the game.
      onPointerDown={(event) => event.preventDefault()}
      onMouseDown={(event) => event.preventDefault()}
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onClick={player.touch}
      className="block w-[62px] cursor-pointer touch-manipulation outline-offset-8 outline-gold focus-visible:outline-2 md:w-[124px] lg:w-[186px]"
    >
      <TeeDrawing pose={{ ...pose, gaze }} />
    </button>
  );
}

/** Keeps track of which move is playing and when it ends. */
function createPlayer(onChange: (playing: Playing | null) => void) {
  let current: Playing | null = null;
  let lastId = 0;
  let ending: gsap.core.Tween | undefined;
  let idling: gsap.core.Tween | undefined;
  let nextIdle: (() => Move) | undefined;
  let nextTouch: (() => Move) | undefined;
  let lastTap = -Infinity;
  let taps = 0;

  function show(playing: Playing | null) {
    current = playing;
    onChange(playing);
  }

  function play(move: Move, combo = 1) {
    if (!canInterrupt(move, current?.move ?? null)) return;
    ending?.kill();
    ending = gsap.delayedCall(MOVE_SECONDS[move], () => show(null));
    lastId += 1;
    show({ id: lastId, move, combo });
  }

  function startIdling() {
    idling = gsap.delayedCall(gsap.utils.random(4, 8), () => {
      nextIdle ??= createShuffler<Move>(IDLE_MOVES);
      let move = nextIdle();
      // Only look for the train when there is one.
      const frame = Math.floor(performance.now() / SCENE_FRAME_MS);
      if (move === "watchTrain" && !isTrainVisible(frame)) move = nextIdle();
      if (current === null) play(move);
      startIdling();
    });
  }

  function touch() {
    const now = performance.now();
    taps = now - lastTap < QUICK_TAP_MS ? taps + 1 : 1;
    lastTap = now;
    nextTouch ??= createShuffler<Move>(TOUCH_MOVES);
    play(taps >= TAPS_TO_DIZZY ? "dizzy" : nextTouch());
  }

  function stop() {
    ending?.kill();
    idling?.kill();
    current = null;
  }

  return { play, touch, startIdling, stop };
}
