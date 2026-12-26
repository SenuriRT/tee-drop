import type { Mood, Move } from "./moves";

export type Eyes = "open" | "happy" | "closed" | "wide" | "dizzy" | "covered" | "crossed";
export type Mouth = "smile" | "open" | "laugh" | "small" | "yawn" | "wavy" | "flat";

/** Where an arm starts (from the top of the drawing) and how long it is. */
export interface Arm {
  readonly y: number;
  readonly length: number;
}

export interface Pose {
  readonly eyes: Eyes;
  readonly mouth: Mouth;
  readonly leftArm: Arm | null;
  readonly rightArm: Arm | null;
  /** Which way open eyes look: x -1 is left, y -1 is up. */
  readonly gaze: { readonly x: number; readonly y: number };
  readonly legs: "standing" | "sitting" | "none";
  readonly extra?: "heart" | "note" | "sweat" | "sparkles";
}

const DOWN: Arm = { y: 14, length: 3 };
const HALF: Arm = { y: 12, length: 3 };
const LOW: Arm = { y: 15, length: 3 };
const UP: Arm = { y: 8, length: 6 };
const HIGH: Arm = { y: 6, length: 8 };

const AHEAD = { x: 0, y: 0 };
const BOARD = { x: -1, y: -1 };

const RESTING: Pose = {
  eyes: "open",
  mouth: "smile",
  leftArm: DOWN,
  rightArm: DOWN,
  gaze: AHEAD,
  legs: "standing",
};

/** Every move is a mix of the same parts, so a new one only needs a line here. */
export const POSES: Record<Mood | Move, Pose> = {
  greet: RESTING,
  watch: { ...RESTING, gaze: BOARD },
  panic: { ...RESTING, eyes: "wide", mouth: "wavy", leftArm: UP, rightArm: UP, extra: "sweat" },
  faint: {
    ...RESTING,
    eyes: "crossed",
    mouth: "flat",
    leftArm: { y: 17, length: 2 },
    rightArm: { y: 17, length: 2 },
    legs: "none",
  },

  wave: { ...RESTING, mouth: "open", rightArm: UP },
  stretch: { ...RESTING, eyes: "closed", leftArm: HIGH, rightArm: HIGH },
  yawn: { ...RESTING, eyes: "closed", mouth: "yawn", rightArm: HALF },
  tapFoot: { ...RESTING, gaze: BOARD },
  hum: { ...RESTING, eyes: "happy", extra: "note" },
  checkNext: { ...RESTING, mouth: "small", rightArm: UP, gaze: { x: 0, y: -1 } },
  watchTrain: { ...RESTING, mouth: "open", gaze: { x: 1, y: -1 } },
  sit: { ...RESTING, gaze: BOARD, legs: "sitting" },

  surprised: { ...RESTING, eyes: "wide", mouth: "small", leftArm: UP, rightArm: UP },
  giggle: { ...RESTING, eyes: "happy", mouth: "laugh", leftArm: HALF, rightArm: HALF },
  spin: { ...RESTING, eyes: "happy", mouth: "open" },
  love: { ...RESTING, eyes: "happy", mouth: "open", extra: "heart" },
  shy: { ...RESTING, eyes: "covered", leftArm: null, rightArm: null },
  dizzy: { ...RESTING, eyes: "dizzy", mouth: "wavy", leftArm: LOW, rightArm: LOW },

  hop: { ...RESTING, eyes: "happy", mouth: "open", leftArm: HALF, rightArm: HALF },
  cheer: { ...RESTING, eyes: "happy", mouth: "laugh", leftArm: UP, rightArm: UP, extra: "sparkles" },
  levelUp: { ...RESTING, eyes: "happy", mouth: "laugh", leftArm: UP, rightArm: UP, extra: "sparkles" },
};
