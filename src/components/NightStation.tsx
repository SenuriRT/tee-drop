import { useEffect, useRef } from "react";
import {
  createStation,
  SCENE_FRAME_MS,
  SCENE_HEIGHT,
  SCENE_WIDTH,
} from "@/scene/station";

/** The frame shown to people who prefer less motion: the train is at the platform. */
const STILL_FRAME = 90;

/** The scenery behind every screen. It gets darker while playing, so pieces stand out. */
export function NightStation({ dimmed }: { dimmed: boolean }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const drawStation = createStation();
    const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let drawn = -1;
    let request = requestAnimationFrame(loop);

    function loop(time: number) {
      const frame = lessMotion.matches ? STILL_FRAME : Math.floor(time / SCENE_FRAME_MS);
      if (ctx && frame !== drawn) {
        drawStation(ctx, frame);
        drawn = frame;
      }
      request = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(request);
  }, []);

  useEffect(() => {
    const area = areaRef.current;
    const canvas = canvasRef.current;
    if (!area || !canvas) return;
    const observer = new ResizeObserver(([entry]) => coverArea(canvas, entry.contentRect));
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  return (
    // Whatever doesn't fit is cropped from the top and sides, never squeezed.
    <div
      ref={areaRef}
      aria-hidden="true"
      className="fixed inset-0 flex items-end justify-center overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        width={SCENE_WIDTH}
        height={SCENE_HEIGHT}
        className="max-w-none shrink-0 [image-rendering:pixelated]"
      />
      <div
        className={`absolute inset-0 bg-[#0a0b20] transition-opacity duration-1000 motion-reduce:transition-none ${
          dimmed ? "opacity-55" : "opacity-12"
        }`}
      />
    </div>
  );
}

/** Fills the area completely, keeping every art pixel a whole number of screen pixels. */
function coverArea(canvas: HTMLCanvasElement, area: { width: number; height: number }) {
  const cover = Math.max(area.width / SCENE_WIDTH, area.height / SCENE_HEIGHT);
  const scale = Math.ceil(cover * devicePixelRatio) / devicePixelRatio;
  canvas.style.width = `${SCENE_WIDTH * scale}px`;
  canvas.style.height = `${SCENE_HEIGHT * scale}px`;
}
