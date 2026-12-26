import { useEffect, useRef, useState } from "react";
import { BOARD_HEIGHT, BOARD_WIDTH } from "@/game/drawBoard";
import { runGame, type GameControls, type GameSummary } from "@/game/runGame";
import { GameDialog } from "./GameDialog";
import { MenuButton } from "./MenuButton";
import { NextBox } from "./NextBox";
import { StatsBox } from "./StatsBox";

const BEFORE_START: GameSummary = {
  status: "playing",
  score: 0,
  level: 1,
  lines: 0,
  next: [],
};

export function PlayScreen({ onQuit }: { onQuit: () => void }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<GameControls>(null);
  const [game, setGame] = useState(BEFORE_START);

  // Start the game when this screen appears, and stop it when the screen goes away.
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const controls = runGame(ctx, setGame);
    controlsRef.current = controls;
    return () => controls.stop();
  }, []);

  useEffect(() => {
    const area = areaRef.current;
    const board = boardRef.current;
    const canvas = canvasRef.current;
    if (!area || !board || !canvas) return;
    const observer = new ResizeObserver(([entry]) => {
      fitCanvas(canvas, entry.contentRect);
      board.style.visibility = "visible";
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  const pause = () => controlsRef.current?.pause();
  const resume = () => controlsRef.current?.resume();
  const restart = () => controlsRef.current?.restart();

  return (
    // The padding keeps room for the boxes: above the board on phones, beside it from md up.
    <div
      ref={areaRef}
      className="flex h-full items-center justify-center overflow-hidden pt-24 md:px-52 md:pt-0 lg:px-64 xl:px-80"
    >
      <h1 className="sr-only">Tee Drop</h1>

      {/* Hidden until the canvas has its size. The boxes are attached to the board's edges. */}
      <div ref={boardRef} className="invisible relative shrink-0">
        <div className="absolute bottom-full left-0 mb-3 md:right-full md:bottom-auto md:left-auto md:mr-6 md:mb-0 md:flex md:h-full md:w-44 md:flex-col md:gap-6 lg:w-56 xl:w-72">
          <div className="md:h-[73%]">
            <StatsBox score={game.score} level={game.level} lines={game.lines} />
          </div>
          <div className="hidden justify-center md:flex">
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

        {/* Tee will stand in the space below this box. */}
        <div className="absolute right-0 bottom-full mb-3 md:top-0 md:right-auto md:bottom-auto md:left-full md:mb-0 md:ml-6 md:h-[73%] md:w-44 lg:w-56 xl:w-72">
          <NextBox pieces={game.next} />
        </div>

        {game.status === "paused" && (
          <GameDialog title="Paused">
            <div className="flex flex-col items-center gap-2">
              <MenuButton main onClick={resume}>
                Continue
              </MenuButton>
              <MenuButton onClick={restart}>Restart</MenuButton>
              <MenuButton onClick={onQuit}>Quit</MenuButton>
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
            <div className="flex flex-col items-center gap-2">
              <MenuButton main onClick={restart}>
                Play again
              </MenuButton>
              <MenuButton onClick={onQuit}>Title screen</MenuButton>
            </div>
          </GameDialog>
        )}
      </div>
    </div>
  );
}

/** Makes the canvas as big as fits, keeping every art pixel a whole number of screen pixels. */
function fitCanvas(canvas: HTMLCanvasElement, room: { width: number; height: number }) {
  const border = canvas.offsetWidth - canvas.clientWidth;
  const fit = Math.min(
    (room.width - border) / BOARD_WIDTH,
    (room.height - border) / BOARD_HEIGHT,
  );
  const screenPixels = Math.max(1, Math.floor(fit * devicePixelRatio));
  const scale = screenPixels / devicePixelRatio;
  canvas.style.width = `${BOARD_WIDTH * scale}px`;
  canvas.style.height = `${BOARD_HEIGHT * scale}px`;
}
