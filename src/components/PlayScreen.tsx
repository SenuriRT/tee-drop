import { useEffect, useRef, useState, type CSSProperties } from "react";
import { saveScore, startSession, type SaveResult } from "@/app/actions";
import { BOARD_HEIGHT, BOARD_WIDTH } from "@/game/drawBoard";
import type { GameEvent } from "@/game/game";
import { runGame, type GameControls, type GameSummary } from "@/game/runGame";
import { reactionTo, type Mood } from "@/tee/moves";
import { BoardMessage } from "./BoardMessage";
import { ControlsList } from "./ControlsList";
import { GameDialog } from "./GameDialog";
import { GuideBox, GuideIconButton, GuideSwitch } from "./GuideSwitch";
import { MenuButton } from "./MenuButton";
import { NextBox } from "./NextBox";
import { SaveScore } from "./SaveScore";
import { StatsBox } from "./StatsBox";
import { Tee, type TeeHandle } from "./Tee";
import { useLandingGuide, useLandingGuideKey } from "./useLandingGuide";
import { useFittedCanvas, useTouchControls } from "./usePlayArea";

const BEFORE_START: GameSummary = {
  status: "playing",
  score: 0,
  level: 1,
  lines: 0,
  next: [],
  danger: false,
  pieceIsLow: false,
  durationMs: 0,
};

/** The boxes change color with each level, then start again. */
const LEVEL_FRAMES = ["#7f77dd", "#1d9e75", "#d4537e", "#378add", "#ba7517"];

function messageFor(event: GameEvent): string | null {
  if (event.type === "levelUp") return `Level ${event.level}`;
  if (event.type !== "linesCleared") return null;
  if (event.rows.length === 4) return "Four lines!";
  return event.combo > 1 ? `Combo x${event.combo}` : null;
}

function moodFor({ status, danger }: GameSummary): Mood {
  if (status === "over") return "faint";
  return danger ? "panic" : "watch";
}

interface PlayScreenProps {
  onQuit: () => void;
  onShowScores: () => void;
}

export function PlayScreen({ onQuit, onShowScores }: PlayScreenProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<GameControls>(null);
  const teeRef = useRef<TeeHandle>(null);
  const [game, setGame] = useState(BEFORE_START);
  const [guide] = useLandingGuide();
  /** Where the saved score landed on the leaderboard. */
  const [place, setPlace] = useState<number | null>(null);
  const sessionRef = useRef<Promise<string | null>>(null);
  const [message, setMessage] = useState({ id: 0, text: "" });

  // Start the game when this screen appears, and stop it when the screen goes away.
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const controls = runGame(ctx, {
      onStart() {
        setPlace(null);
        // Without a connection the game still works, only saving doesn't.
        sessionRef.current = startSession().catch(() => null);
      },
      onChange: setGame,
      onEvent(event) {
        const combo = event.type === "linesCleared" ? event.combo : 1;
        const reaction = reactionTo(event);
        if (reaction) teeRef.current?.react(reaction, combo);
        const text = messageFor(event);
        if (text) setMessage(({ id }) => ({ id: id + 1, text }));
      },
    });
    controlsRef.current = controls;
    return () => controls.stop();
  }, []);

  useEffect(() => controlsRef.current?.setGuide(guide), [guide]);
  useLandingGuideKey();

  useFittedCanvas(areaRef, boardRef, canvasRef);
  useTouchControls(areaRef, canvasRef, controlsRef);

  const pause = () => controlsRef.current?.pause();
  const resume = () => controlsRef.current?.resume();
  const restart = () => controlsRef.current?.restart();

  async function save(name: string): Promise<SaveResult> {
    const { score, lines, level, durationMs } = game;
    return saveScore(await sessionRef.current, name, { score, lines, level, durationMs });
  }

  const canSave = game.score > 0 && place === null;
  const frameColor = LEVEL_FRAMES[(game.level - 1) % LEVEL_FRAMES.length];

  return (
    // The padding keeps room for what surrounds the board: a strip above it on
    // phones, and a column on each side from md up.
    <div
      ref={areaRef}
      style={{ "--color-frame": frameColor } as CSSProperties}
      className="relative flex h-full touch-none items-center justify-center pt-24 select-none md:px-50 md:pt-0 lg:px-62 xl:px-70"
    >
      <h1 className="sr-only">Tee Drop</h1>

      {/* Hidden until the canvas has its size. From md up the columns hang on the board's edges. */}
      <div ref={boardRef} className="invisible shrink-0 md:relative">
        <div className="absolute top-0 left-0 md:right-full md:left-auto md:mr-6 md:flex md:h-full md:w-44 md:flex-col md:justify-between lg:w-56 xl:w-64">
          <StatsBox score={game.score} level={game.level} lines={game.lines} />
          {/* Short windows only have room for the switch on this side. */}
          <div className="hidden self-center md:short:block">
            <GuideBox />
          </div>
          <div className="flex flex-col items-center gap-3 border-4 border-frame bg-panel p-3 max-md:hidden short:border-0 short:bg-transparent short:p-0">
            <div className="short:hidden">
              <ControlsList />
            </div>
            <MenuButton onClick={pause}>Pause</MenuButton>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          role="img"
          aria-label="Game board"
          className="box-content border-4 border-frame [image-rendering:pixelated]"
        />

        <div className="absolute top-0 right-0 flex items-start gap-2 md:right-auto md:left-full md:ml-6 md:h-full md:w-44 md:flex-col md:justify-between lg:w-56 xl:w-64">
          <div className="order-2 md:order-none">
            <NextBox pieces={game.next} />
          </div>
          <div className="max-md:hidden short:hidden">
            <GuideBox />
          </div>
          <div className="border-frame md:border-b-4 md:px-2">
            <Tee ref={teeRef} mood={moodFor(game)} looksAcross={game.pieceIsLow} />
          </div>
          <div className="order-3 flex flex-col gap-1 md:hidden">
            <button
              type="button"
              aria-label="Pause"
              onClick={pause}
              className="pixel-button flex size-11 items-center justify-center gap-1.5"
            >
              <span className="h-4 w-1.5 bg-white" />
              <span className="h-4 w-1.5 bg-white" />
            </button>
            <GuideIconButton />
          </div>
        </div>

        {message.id > 0 && game.status === "playing" && (
          <BoardMessage key={message.id} text={message.text} />
        )}

        {game.status === "paused" && (
          <GameDialog title="Paused">
            <div className="flex w-full flex-col gap-3 short:gap-2">
              <MenuButton main onClick={resume}>
                Continue
              </MenuButton>
              <MenuButton onClick={restart}>Restart</MenuButton>
              <MenuButton onClick={onQuit}>Quit</MenuButton>
            </div>
            {/* Bigger screens already show both beside the board. */}
            <div className="flex flex-col items-center gap-6 md:hidden">
              <GuideSwitch />
              <ControlsList />
            </div>
          </GameDialog>
        )}

        {game.status === "over" && (
          <GameDialog title="Game over">
            <dl className="flex flex-col items-center gap-1">
              <dt className="text-label">Score</dt>
              <dd className="text-4xl text-gold">{game.score.toLocaleString("en-US")}</dd>
              <dd className="text-label">
                Level {game.level}, {game.lines} {game.lines === 1 ? "line" : "lines"}
              </dd>
            </dl>
            {game.score > 0 && <SaveScore place={place} onSave={save} onSaved={setPlace} />}
            <div className="flex w-full flex-col gap-3 short:flex-row short:gap-2">
              <MenuButton main={!canSave} onClick={restart}>
                Play again
              </MenuButton>
              {place === null ? (
                <MenuButton onClick={onQuit}>Title screen</MenuButton>
              ) : (
                <MenuButton onClick={onShowScores}>Leaderboard</MenuButton>
              )}
            </div>
          </GameDialog>
        )}
      </div>
    </div>
  );
}
