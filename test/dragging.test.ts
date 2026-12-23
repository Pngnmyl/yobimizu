import { describe, expect, it } from "vitest";
import { dragTo } from "../src/core/dragging";

// 1行60、4行の一覧で、上から2番目(1)をつかむ
const drag = (dy: number) => dragTo({ from: 1, dy, step: 60, count: 4 });

describe("つかんだ行の動き", () => {
  it("指と同じだけ動く", () => {
    expect(drag(0)).toEqual({ top: 60, slot: 1 });
    expect(drag(25).top).toBe(85);
  });
  it("隣の行に半分より深く重なると、場所を入れ替える", () => {
    expect(drag(29).slot).toBe(1);
    expect(drag(31).slot).toBe(2);
    expect(drag(-31).slot).toBe(0);
  });
  it("一覧の外までは動かない", () => {
    expect(drag(-500)).toEqual({ top: 0, slot: 0 });
    expect(drag(500)).toEqual({ top: 180, slot: 3 });
  });
});
