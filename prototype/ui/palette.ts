import type { Color } from "../../src/core/board";

/** base: 面 / light: 光の当たる側 / dark: 影の側 */
export const PALETTE: Record<Color, { base: string; light: string; dark: string }> = {
  R: { base: "#ff3347", light: "#ff8a8f", dark: "#a90f2a" },
  G: { base: "#25d95b", light: "#90f7a8", dark: "#0b8a37" },
  B: { base: "#3560ff", light: "#8aa6ff", dark: "#1a2fb0" },
  C: { base: "#1fdcf2", light: "#a5f6ff", dark: "#0b8ea6" },
  M: { base: "#ff45d0", light: "#ffa3ea", dark: "#a8128a" },
  Y: { base: "#ffdc2e", light: "#fff3a0", dark: "#c08a00" },
};
