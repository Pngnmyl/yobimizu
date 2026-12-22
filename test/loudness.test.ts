import { describe, expect, it } from "vitest";
import { LIMIT_RANGE, limitCurve, loudness, softLimit } from "../src/core/loudness";
import { VOLUMES, defaultSettings, savedChanges } from "../src/core/settings";

describe("音の大きさ", () => {
  it("1段上げるごとに、はっきり大きくなる", () => {
    const levels = VOLUMES.map(loudness);
    expect(levels).toHaveLength(4);
    for (let i = 1; i < levels.length; i++) expect(levels[i]! / levels[i - 1]!).toBeCloseTo(2);
  });
  it("初めは中で、選んだ大きさを覚え、知らない値は捨てる", () => {
    expect(defaultSettings(false).volume).toBe("medium");
    expect(savedChanges('{"volume":"large"}')).toEqual({ volume: "large" });
    expect(savedChanges('{"volume":"huge"}')).toEqual({});
  });
});

describe("音割れを防ぐ丸め", () => {
  it("ふつうの大きさの音には手を加えない", () => {
    for (const v of [0, 0.3, -0.6]) expect(softLimit(v)).toBe(v);
  });
  it("どんなに大きな音でも、割れる手前(1未満)に収まり、大小の順は変わらない", () => {
    const out = [0.5, 0.7, 0.9, 1.2, 1.5, 3].map(softLimit);
    expect(Math.max(...out)).toBeLessThan(1);
    expect(out).toEqual([...out].sort((a, b) => a - b));
    expect(softLimit(-1.5)).toBeCloseTo(-softLimit(1.5));
  });
  it("表にしても、無音は無音のまま、両端は一番大きな音になる", () => {
    const curve = limitCurve();
    expect(curve[(curve.length - 1) / 2]).toBe(0);
    expect(curve.at(-1)).toBeCloseTo(softLimit(LIMIT_RANGE));
    expect(curve[0]).toBeCloseTo(-softLimit(LIMIT_RANGE));
  });
});
