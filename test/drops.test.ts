import { describe, expect, it } from "vitest";
import { MAX_DROPS, REVERB_SECONDS, planDrops } from "../src/core/drops";
import { RIPPLE_LIFE_MS } from "../src/core/ripple";
import { seededRandom } from "../src/core/random";

const plan = (n: number, power = 1) =>
  planDrops(Array.from({ length: n }, (_, i) => i / Math.max(1, n - 1)), power, seededRandom(4));

describe("水滴の音", () => {
  it("最初の1滴は、押した瞬間に最も大きく鳴る", () => {
    const drops = plan(5);
    expect(drops[0]!.delay).toBe(0);
    for (const d of drops.slice(1)) expect(d.gain).toBeLessThan(drops[0]!.gain);
  });
  it("後の水滴は少しずつ遅れて続く", () => {
    const delays = plan(6).map((d) => d.delay);
    for (let i = 1; i < delays.length; i++) expect(delays[i]! - delays[i - 1]!).toBeGreaterThan(0.03);
  });
  it("たくさん壊れても、濁らない数に抑える", () => expect(plan(30)).toHaveLength(MAX_DROPS));
  describe("音の高さ(音階は使わない)", () => {
    const random = seededRandom(11);
    const taps = Array.from({ length: 200 }, () => planDrops([0, 0.5, 1], 1, random));
    const average = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
    it("1滴ごとに高さが違い、決まった音に寄らない", () => {
      const freqs = taps.flat().map((d) => d.freq);
      expect(new Set(freqs.map((f) => Math.round(f))).size).toBeGreaterThan(150);
    });
    it("スマホの小さなスピーカーでも聞こえる、水滴らしい高さに収まる", () => {
      for (const d of taps.flat()) {
        expect(d.freq).toBeGreaterThanOrEqual(420);
        expect(d.freq).toBeLessThanOrEqual(1150);
      }
    });
    it("高い側だけに偏らず、範囲の全体に散らばる", () => {
      const freqs = taps.flat().map((d) => d.freq);
      expect(Math.min(...freqs)).toBeLessThan(480);
      expect(Math.max(...freqs)).toBeGreaterThan(1000);
    });
    it("続けて壊しても、だんだん高くなったりしない", () => {
      const first = taps.map((t) => t[0]!.freq);
      expect(average(first.slice(100)) / average(first.slice(0, 100))).toBeCloseTo(1, 0);
    });
  });
  it("壊れた場所の左右から聞こえる", () => {
    const drops = plan(3);
    expect(drops[0]!.pan).toBeLessThan(0);
    expect(drops[2]!.pan).toBeGreaterThan(0);
  });
  it("波紋が強いほど、音も大きい", () => expect(plan(1, 2)[0]!.gain).toBeGreaterThan(plan(1, 0.4)[0]!.gain));
  it("余韻は、波紋が静まるのと同じ長さにする", () => expect(REVERB_SECONDS * 1000).toBe(RIPPLE_LIFE_MS));
});
