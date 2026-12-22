import { beforeAll, describe, expect, it } from "vitest";
import type { SkiaApi } from "../src/ui/board/skiaApi";
import { COLORS } from "../src/core/board";
import { fitBoard } from "../src/core/layout";
import type { Sprite } from "../src/core/play";
import type { RippleShape } from "../src/core/ripple";
import { BoardPainter } from "../src/ui/board/BoardPainter";
import { loadSkia, render } from "./skia";
import { withWaterFilter } from "./waterFilter";

const W = 200, H = 260, DENSITY = 2.625; // 密度が整数でない端末でも、にじまないことを確かめる
const place = fitBoard(W, H, 6);
const full: Sprite[] = Array.from({ length: 36 }, (_, i) => ({
  id: i, color: COLORS[i % 6]!, x: i % 6, y: Math.floor(i / 6), scale: 1, alpha: 1,
}));
let Skia: SkiaApi;
beforeAll(async () => { Skia = withWaterFilter(await loadSkia(), 1024); });

const draw = (sprites: readonly Sprite[], shapes: readonly RippleShape[] = []) =>
  render(Skia, new BoardPainter(Skia, place, DENSITY).paint(sprites, shapes), W, H, DENSITY);
/** マス単位の位置にある画素 */
const at = ({ pixels, stride }: ReturnType<typeof draw>, x: number, y: number): number[] => {
  const px = Math.round((place.left + x * place.cell) * DENSITY), py = Math.round((place.top + y * place.cell) * DENSITY);
  return [...pixels.slice((py * stride + px) * 4, (py * stride + px) * 4 + 4)];
};
const differing = (a: Uint8Array, b: Uint8Array, tolerance = 2) => a.reduce((n, v, i) => n + (Math.abs(v - b[i]!) > tolerance ? 1 : 0), 0);
const wave: RippleShape = { x: 3, y: 3, radius: 1.5, height: 0.17 };

describe("盤面の絵", () => {
  it("ブロックがその色で並び、盤面の外は透明のまま", () => {
    const view = draw(full);
    const [r, g, b, a] = at(view, 0.5, 0.75); // 1つ目は赤
    expect(a).toBe(255);
    expect(r!).toBeGreaterThan(200);
    expect(Math.max(g!, b!)).toBeLessThan(120);
    expect(at(view, -0.2, 3)[3]).toBe(0);
  });
  it("ブロックがない場所は暗い底が見え、薄れる途中はその間の色になる", () => {
    const red = (sprites: Sprite[]) => at(draw(sprites), 0.5, 0.75)[0]!;
    const half = red([{ ...full[0]!, alpha: 0.5 }]);
    expect(red([])).toBeLessThan(12);
    expect(half).toBeGreaterThan(80);
    expect(half).toBeLessThan(200);
  });
  it("揺れの大きさが0なら、フィルターを通しても元の絵からにじまない", () => {
    const still = draw(full), filtered = draw(full, [{ ...wave, height: 0 }]);
    expect(differing(still.pixels, filtered.pixels, 16)).toBe(0); // 盤面の縁の1画素だけは、描き方の違いでごくわずかに変わる
  });
  it("波紋は輪の近くの絵をゆがめ、遠くは変えない", () => {
    const still = draw(full), waved = draw(full, [wave]);
    expect(differing(still.pixels, waved.pixels)).toBeGreaterThan(5000);
    const far = draw(full, [{ ...wave, x: 0.5, y: 0.5, radius: 0.5 }]);
    expect(at(far, 5.5, 5.3)).toEqual(at(still, 5.5, 5.3));
  });
  it("波紋は光を足さない", () => {
    const sum = (p: Uint8Array) => p.reduce((s, v, i) => s + (i % 4 === 3 ? 0 : v), 0);
    const still = sum(draw(full).pixels), waved = sum(draw(full, [wave]).pixels);
    expect(Math.abs(waved / still - 1)).toBeLessThan(0.05); // ゆがみで面積が変わる分だけは許す
  });
});
