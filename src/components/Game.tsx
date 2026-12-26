"use client";

import { useEffect, useRef, useState } from "react";
import { BOARD_HEIGHT, BOARD_WIDTH } from "@/game/drawBoard";
import type { GameState } from "@/game/game";
import { runGame } from "@/game/runGame";

const MESSAGES: Record<GameState["status"], string> = {
  playing: "Arrows to move and turn, Space to drop, P to pause",
  paused: "Paused. Press P to continue",
  over: "Game over. Press R to play again",
};

export function Game() {
  const areaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<GameState["status"]>("playing");

  // Effects run only in the browser, after the canvas is on the page.
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    return runGame(ctx, setStatus);
  }, []);

  useEffect(() => {
    const area = areaRef.current;
    const canvas = canvasRef.current;
    if (!area || !canvas) return;
    const observer = new ResizeObserver(() => fitCanvas(canvas, area));
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-4">
      <div
        ref={areaRef}
        className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
      >
        {/* Hidden until fitCanvas has worked out its size. */}
        <canvas
          ref={canvasRef}
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          role="img"
          aria-label="Game board"
          className="invisible box-content shrink-0 border-4 border-frame [image-rendering:pixelated]"
        />
      </div>
      <p aria-live="polite" className="text-center text-label">
        {MESSAGES[status]}
      </p>
    </div>
  );
}

/** Makes the canvas as big as fits, keeping every art pixel a whole number of screen pixels. */
function fitCanvas(canvas: HTMLCanvasElement, area: HTMLElement) {
  const border = canvas.offsetWidth - canvas.clientWidth;
  const room = Math.min(
    (area.clientWidth - border) / BOARD_WIDTH,
    (area.clientHeight - border) / BOARD_HEIGHT,
  );
  const screenPixels = Math.max(1, Math.floor(room * devicePixelRatio));
  const scale = screenPixels / devicePixelRatio;
  canvas.style.width = `${BOARD_WIDTH * scale}px`;
  canvas.style.height = `${BOARD_HEIGHT * scale}px`;
  canvas.style.visibility = "visible";
}
