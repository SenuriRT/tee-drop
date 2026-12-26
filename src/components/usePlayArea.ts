import { useEffect, type RefObject } from "react";
import { COLUMNS } from "@/game/board";
import { BOARD_HEIGHT, BOARD_WIDTH } from "@/game/drawBoard";
import type { GameControls } from "@/game/runGame";
import { startTouch } from "@/game/touch";

/** Makes the canvas as big as fits, and again whenever the space changes. */
export function useFittedCanvas(
  areaRef: RefObject<HTMLElement | null>,
  boardRef: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
) {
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
  }, [areaRef, boardRef, canvasRef]);
}

/** Keeps every art pixel a whole number of screen pixels, so the art stays crisp. */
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

/** Lets a finger play anywhere on the screen, except on buttons and menus. */
export function useTouchControls(
  areaRef: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  controlsRef: RefObject<GameControls | null>,
) {
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    let finger: { id: number; touch: ReturnType<typeof startTouch> } | null = null;

    const pointOf = (event: PointerEvent) => ({
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
    });

    function handleDown(event: PointerEvent) {
      if (event.pointerType === "mouse" || finger || !canvasRef.current) return;
      if ((event.target as Element).closest("button, [role=dialog]")) return;
      const squareSize = canvasRef.current.clientWidth / COLUMNS;
      finger = { id: event.pointerId, touch: startTouch(pointOf(event), squareSize) };
    }

    function handleMove(event: PointerEvent) {
      if (finger?.id !== event.pointerId) return;
      for (const action of finger.touch.move(pointOf(event))) controlsRef.current?.act(action);
    }

    function handleUp(event: PointerEvent) {
      if (finger?.id !== event.pointerId) return;
      for (const action of finger.touch.end(pointOf(event))) controlsRef.current?.act(action);
      finger = null;
    }

    function handleCancel(event: PointerEvent) {
      if (finger?.id === event.pointerId) finger = null;
    }

    area.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
    return () => {
      area.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
    };
  }, [areaRef, canvasRef, controlsRef]);
}
