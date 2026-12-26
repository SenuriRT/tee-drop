import type { PieceName } from "./pieces";

export interface BlockColors {
  readonly main: string;
  readonly light: string;
  readonly dark: string;
}

export const COLORS: Record<PieceName, BlockColors> = {
  I: { main: "#5dcaa5", light: "#e1f5ee", dark: "#1d9e75" },
  J: { main: "#378add", light: "#b5d4f4", dark: "#185fa5" },
  L: { main: "#d85a30", light: "#f5c4b3", dark: "#993c1d" },
  O: { main: "#fac775", light: "#faeeda", dark: "#ba7517" },
  S: { main: "#97c459", light: "#eaf3de", dark: "#3b6d11" },
  T: { main: "#afa9ec", light: "#eeedfe", dark: "#534ab7" },
  Z: { main: "#d4537e", light: "#f4c0d1", dark: "#993556" },
};
