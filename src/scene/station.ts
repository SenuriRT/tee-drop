/** The scene is drawn small, in art pixels, and the browser scales it up. */
export const SCENE_WIDTH = 340;
export const SCENE_HEIGHT = 200;

/** The scene moves about 12 times a second, for a retro feel. */
export const SCENE_FRAME_MS = 80;

const TRAIN_WIDTH = 270;
const TRAIN_STEP = 4;
/** How far the train travels before it starts again, including a quiet gap. */
const TRAIN_LOOP = 900;
const TRAIN_START = -300;

const MOON = { x: 312, y: 34, radius: 13 };
const STAR_COUNT = 50;

type Ctx = CanvasRenderingContext2D;

function rect(ctx: Ctx, color: string, x: number, y: number, width: number, height: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

/** The left edge of the train on a given frame. */
export function trainX(frame: number): number {
  return ((frame * TRAIN_STEP) % TRAIN_LOOP) + TRAIN_START;
}

export function isTrainVisible(frame: number): boolean {
  const x = trainX(frame);
  return x > -TRAIN_WIDTH && x < SCENE_WIDTH;
}

/**
 * Prepares the station and returns a function that draws any frame of it.
 * The parts that never move are painted once and reused, so each frame is cheap.
 */
export function createStation() {
  const back = paintOnce((ctx) => {
    drawSky(ctx);
    drawMoon(ctx);
    drawHills(ctx);
    drawPoles(ctx);
  });
  const front = paintOnce((ctx) => {
    drawPlatform(ctx);
    drawShelter(ctx);
    drawVendingMachine(ctx);
  });

  return function drawStation(ctx: Ctx, frame: number) {
    ctx.drawImage(back, 0, 0);
    drawStars(ctx, frame);
    drawTrain(ctx, trainX(frame));
    ctx.drawImage(front, 0, 0);
  };
}

function paintOnce(paint: (ctx: Ctx) => void): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = SCENE_WIDTH;
  canvas.height = SCENE_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx);
  return canvas;
}

function drawSky(ctx: Ctx) {
  rect(ctx, "#0f1030", 0, 0, SCENE_WIDTH, 50);
  rect(ctx, "#1a1c4a", 0, 50, SCENE_WIDTH, 40);
  rect(ctx, "#28306a", 0, 90, SCENE_WIDTH, 60);
}

/** A crescent: a bright disc with a sky-colored disc on top. */
function drawMoon(ctx: Ctx) {
  drawDisc(ctx, "#faeeda", MOON.x, MOON.y, MOON.radius);
  drawDisc(ctx, "#0f1030", MOON.x + 5, MOON.y - 3, 10);
}

/** ctx.arc would have smooth edges, so build the circle from rows of pixels. */
function drawDisc(ctx: Ctx, color: string, x: number, y: number, radius: number) {
  for (let row = -radius; row <= radius; row++) {
    const half = Math.round(Math.sqrt(radius * radius - row * row));
    rect(ctx, color, x - half, y + row, half * 2, 1);
  }
}

function drawHills(ctx: Ctx) {
  for (let x = 0; x < SCENE_WIDTH; x += 4) {
    const height = 24 + Math.round(Math.sin(x / 30) * 9 + Math.sin(x / 11) * 4);
    rect(ctx, "#141638", x, 142 - height, 4, height);
  }
}

function drawPoles(ctx: Ctx) {
  for (const x of [16, 214, 330]) {
    rect(ctx, "#0b0c22", x, 52, 3, 92);
    rect(ctx, "#0b0c22", x - 8, 60, 19, 2);
  }
  rect(ctx, "#0b0c22", 0, 62, SCENE_WIDTH, 1);
}

/** Looks random, but gives the same answer every time, so stars stay put. */
function scatter(seed: number): number {
  const value = Math.sin(seed * 127.1 + 3.7) * 43758.5;
  return value - Math.floor(value);
}

const STARS = Array.from({ length: STAR_COUNT }, (_, i) => ({
  x: Math.floor(scatter(i) * SCENE_WIDTH),
  y: Math.floor(scatter(i + 70) * 84),
  color: i % 4 === 0 ? "#ffffff" : "#cecbf6",
  blinkOffset: i * 9,
})).filter(({ x, y }) => Math.hypot(x - MOON.x, y - MOON.y) > MOON.radius + 2);

/** Each star goes out for about half a second every five seconds. */
function drawStars(ctx: Ctx, frame: number) {
  for (const { x, y, color, blinkOffset } of STARS) {
    if ((frame + blinkOffset) % 60 > 6) rect(ctx, color, x, y, 1, 1);
  }
}

function drawTrain(ctx: Ctx, x: number) {
  rect(ctx, "#d1d1d1", x, 102, TRAIN_WIDTH, 36);
  rect(ctx, "#878787", x, 102, TRAIN_WIDTH, 3);
  rect(ctx, "#1d9e75", x, 126, TRAIN_WIDTH, 5);
  rect(ctx, "#2c2c2c", x + 4, 138, TRAIN_WIDTH - 8, 4);
  for (let i = 0; i < 13; i++) rect(ctx, "#fac775", x + 7 + i * 20, 109, 14, 12);
  for (let i = 0; i < 3; i++) {
    rect(ctx, "#878787", x + 46 + i * 80, 107, 13, 31);
    rect(ctx, "#fac775", x + 48 + i * 80, 110, 9, 10);
  }
  rect(ctx, "#ffffff", x + TRAIN_WIDTH - 3, 130, 3, 4);
}

function drawPlatform(ctx: Ctx) {
  rect(ctx, "#1a1433", 0, 142, SCENE_WIDTH, 8);
  for (let x = 0; x < SCENE_WIDTH; x += 10) rect(ctx, "#5e5e5e", x, 145, 6, 2);
  rect(ctx, "#3a3558", 0, 150, SCENE_WIDTH, 50);
  rect(ctx, "#7f77dd", 0, 150, SCENE_WIDTH, 3);
  for (let x = 0; x < SCENE_WIDTH; x += 6) rect(ctx, "#ef9f27", x, 157, 4, 3);
}

/** The roof, its posts, the station sign and the bench. */
function drawShelter(ctx: Ctx) {
  rect(ctx, "#26215c", 0, 72, 120, 7);
  rect(ctx, "#7f77dd", 0, 79, 120, 2);
  rect(ctx, "#26215c", 3, 81, 4, 72);
  rect(ctx, "#26215c", 108, 81, 4, 72);

  rect(ctx, "#ffffff", 11, 86, 32, 14);
  rect(ctx, "#1d9e75", 11, 94, 32, 3);
  rect(ctx, "#1a1433", 23, 89, 8, 3);

  rect(ctx, "#ba7517", 38, 142, 46, 3);
  rect(ctx, "#ba7517", 38, 150, 46, 4);
  rect(ctx, "#412402", 42, 154, 3, 8);
  rect(ctx, "#412402", 77, 154, 3, 8);
}

function drawVendingMachine(ctx: Ctx) {
  const cans = ["#e24b4a", "#1d9e75", "#ef9f27"];
  rect(ctx, "#185fa5", 300, 110, 28, 54);
  rect(ctx, "#e6f1fb", 303, 114, 18, 26);
  for (let column = 0; column < 3; column++) {
    for (let row = 0; row < 3; row++) {
      rect(ctx, cans[(column + row) % 3], 305 + column * 5, 116 + row * 8, 3, 5);
    }
  }
  rect(ctx, "#042c53", 304, 150, 16, 6);
  rect(ctx, "#fac775", 323, 120, 2, 6);
}
