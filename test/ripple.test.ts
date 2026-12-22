import { describe, expect, it } from "vitest";
import { MAX_RIPPLES, RIPPLE_LIFE_MS, activeRipples, aliveRipples, startRipples, waveAt } from "../src/core/ripple";

const points = (n: number) => Array.from({ length: n }, (_, i) => ({ x: i, y: 0, at: 0 }));

describe("水面の波紋", () => {
  it("始まる前と終わった後は、揺れない", () => {
    const r = startRipples([{ x: 0, y: 0, at: 100 }], 1);
    expect(activeRipples(r, 99)).toHaveLength(0);
    expect(activeRipples(r, 100 + RIPPLE_LIFE_MS)).toHaveLength(0);
  });
  it("時間とともに外へ広がり、弱まっていく", () => {
    const r = startRipples(points(1), 1);
    const [early, late] = [300, 1300].map((t) => activeRipples(r, t)[0]!);
    expect(late!.radius).toBeGreaterThan(early!.radius);
    expect(late!.height).toBeLessThan(early!.height);
  });
  it("急に現れたり消えたりしない", () => {
    const r = startRipples(points(1), 1);
    expect(activeRipples(r, 1)[0]!.height).toBeLessThan(0.01);
    expect(activeRipples(r, RIPPLE_LIFE_MS - 1)[0]!.height).toBeLessThan(0.01);
  });
  it("たくさん壊れても、数と揺れの合計は抑える", () => {
    const one = startRipples(points(1), 1), many = startRipples(points(40), 1);
    expect(many).toHaveLength(MAX_RIPPLES);
    expect(many[0]!.strength).toBeLessThan(one[0]!.strength);
  });
  it("強さ0(動きを減らす設定)では波紋を作らない", () => {
    expect(startRipples(points(3), 0)).toEqual([]);
  });
  it("波は輪の近くだけにあり、離れた場所は動かさない", () => {
    const peak = Math.max(...Array.from({ length: 200 }, (_, i) => Math.abs(waveAt(i / 50 - 2))));
    expect(peak).toBeGreaterThan(0.5);
    expect(peak).toBeLessThanOrEqual(1);
    expect(Math.abs(waveAt(4))).toBeLessThan(0.001);
  });
});

describe("残っている波紋", () => {
  it("これから始まるものと揺れているものを残し、静まったものを捨てる", () => {
    const ripples = startRipples([{ x: 1, y: 1, at: 0 }, { x: 2, y: 2, at: 500 }], 1);
    expect(aliveRipples(ripples, 100)).toHaveLength(2);
    expect(aliveRipples(ripples, RIPPLE_LIFE_MS)).toHaveLength(1);
    expect(aliveRipples(ripples, RIPPLE_LIFE_MS + 500)).toHaveLength(0);
  });
});
