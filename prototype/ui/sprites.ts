import { COLORS, type Color } from "../../src/core/board";
import { PALETTE } from "../../src/ui/board/palette";

type Sprites = Record<Color, HTMLCanvasElement>;

const canvasOf = (size: number, draw: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
  const c = document.createElement("canvas");
  c.width = c.height = Math.max(1, Math.round(size));
  draw(c.getContext("2d")!);
  return c;
};
const forEachColor = (make: (c: Color) => HTMLCanvasElement): Sprites =>
  Object.fromEntries(COLORS.map((c) => [c, make(c)])) as Sprites;

/** 毎フレーム描き直すと重いので、ブロックは色ごとに1度だけ描いておく */
export const blockSprites = (size: number): Sprites => forEachColor((color) => canvasOf(size, (g) => {
  const { base, light, dark } = PALETTE[color];
  const gap = size * 0.04, w = size - gap * 2, r = size * 0.22;
  g.fillStyle = dark;
  g.beginPath(); g.roundRect(gap, gap, w, w, r); g.fill();
  const face = g.createLinearGradient(0, gap, 0, size);
  face.addColorStop(0, light); face.addColorStop(0.35, base); face.addColorStop(1, base);
  g.fillStyle = face;
  g.beginPath(); g.roundRect(gap, gap, w, w * 0.92, r); g.fill();
  // プチプチらしい、ぷくっとしたふくらみ
  const dome = g.createRadialGradient(size * 0.4, size * 0.34, size * 0.02, size * 0.5, size * 0.48, size * 0.34);
  dome.addColorStop(0, "rgba(255,255,255,.85)"); dome.addColorStop(0.25, light); dome.addColorStop(1, base);
  g.fillStyle = dome;
  g.beginPath(); g.arc(size / 2, size * 0.48, size * 0.31, 0, Math.PI * 2); g.fill();
}));
