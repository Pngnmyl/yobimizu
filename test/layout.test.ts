import { describe, expect, it } from "vitest";
import { cellAt, fitBoard, rowsFor } from "../src/core/layout";

describe("盤面の置き方", () => {
  it("段数は画面の縦横比に合わせ、6〜9段に収める", () => {
    expect(rowsFor(360, 300)).toBe(6);
    expect(rowsFor(360, 460)).toBe(8);
    expect(rowsFor(360, 2000)).toBe(9);
  });
  it("どの大きさでも余白を残して枠に収まり、中央に置かれる", () => {
    for (const [w, h] of [[360, 560], [412, 700], [800, 500]] as const) {
      const rows = rowsFor(w, h), { cell, left, top } = fitBoard(w, h, rows);
      expect(left).toBeGreaterThanOrEqual(16);
      expect(top).toBeGreaterThanOrEqual(0);
      expect(left * 2 + cell * 6).toBeCloseTo(w);
      expect(top * 2 + cell * rows).toBeCloseTo(h);
    }
  });
  it("触れた位置からマスを求め、盤面の外は無視する", () => {
    const place = fitBoard(332, 600, 8); // 1マス50、左16、上100
    expect(cellAt(place, 17, 101)).toBe(0);
    expect(cellAt(place, 16 + 299, 100 + 399)).toBe(47);
    expect(cellAt(place, 16 + 75, 100 + 75)).toBe(7);
    for (const [x, y] of [[10, 200], [320, 200], [100, 90], [100, 505]] as const) expect(cellAt(place, x, y)).toBeNull();
  });
});
