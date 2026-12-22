import { describe, expect, it } from "vitest";
import { reactionsTo, vibrationLength } from "../src/core/reactions";
import { seededRandom } from "../src/core/random";
import { defaultSettings } from "../src/core/settings";

const settings = defaultSettings(false);
const broke = { cells: [7, 8, 20], times: [100, 116, 150], level: 2 };
const react = (change = {}) => reactionsTo(broke, { ...settings, ...change }, seededRandom(1));

describe("壊れたときの手応え", () => {
  it("波紋は、壊れたマスの中心から、壊れた時刻に始まる", () => {
    expect(react().ripples.map(({ x, y, at }) => ({ x, y, at }))).toEqual([
      { x: 1.5, y: 1.5, at: 100 }, { x: 2.5, y: 1.5, at: 116 }, { x: 2.5, y: 3.5, at: 150 },
    ]);
  });
  it("水滴は壊れた位置に合わせて左右から聞こえる", () => {
    const pans = reactionsTo({ ...broke, cells: [0, 5] }, settings, seededRandom(1)).drops.map((d) => d.pan);
    expect(pans[0]).toBeLessThan(0);
    expect(pans[1]).toBeGreaterThan(0);
  });
  it("続けて壊すと、振動が少し長くなる", () => {
    const lengths = [1, 2, 3, 4, 5].map(vibrationLength);
    for (let i = 1; i < lengths.length; i++) expect(lengths[i]).toBeGreaterThan(lengths[i - 1]!);
    expect(react().vibrationMs).toBe(vibrationLength(2));
  });
  it("振動は、手に伝わる長さがあり、うなるほど長くはない", () => {
    expect(vibrationLength(1)).toBeGreaterThanOrEqual(35);
    expect(vibrationLength(5)).toBeLessThanOrEqual(60);
  });
  it("切ったものだけが止まる", () => {
    expect(react({ ripple: false })).toMatchObject({ ripples: [], vibrationMs: vibrationLength(2) });
    expect(react({ ripple: false }).drops).toHaveLength(3);
    expect(react({ sound: false }).drops).toEqual([]);
    expect(react({ vibration: false }).vibrationMs).toBe(0);
  });
});
