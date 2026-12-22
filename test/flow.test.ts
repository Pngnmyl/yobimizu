import { describe, expect, it } from "vitest";
import { isNight, fadeColor } from "../src/core/night";
import { nextCombo, MAX_COMBO, NO_COMBO } from "../src/core/combo";
import { TapGate } from "../src/core/tapGate";
import { fadeProgress } from "../src/core/fade";
import { BREAK_FADE_MS, planTimeline, slideProgress } from "../src/core/timeline";

describe("夜の判定", () => {
  it.each([[18, false], [19, true], [23, true], [0, true], [5, true], [6, false], [12, false]])(
    "%i時 → %s", (h, want) => expect(isNight(h)).toBe(want));
  it("自動では時刻に従い、手動の指定はそれより優先する", () => {
    expect(fadeColor("auto", 12)).toBe("#ffffff");
    expect(fadeColor("auto", 22)).toBe("#0a1a3f");
    expect(fadeColor("day", 22)).toBe("#ffffff");
    expect(fadeColor("night", 12)).toBe("#0a1a3f");
  });
});

describe("続けて壊したときの段階", () => {
  it("間が空かなければ上がり、上限で止まる", () => {
    let c = NO_COMBO;
    for (let i = 0; i < 9; i++) c = nextCombo(c, i * 500, i * 500);
    expect(c.level).toBe(MAX_COMBO);
  });
  it("間が空くと1段階目に戻る", () => {
    expect(nextCombo({ level: 4, endsAt: 0 }, 5000, 5000).level).toBe(1);
  });
});

describe("続けて壊したかの基準", () => {
  it("穴が埋まり終わった時刻から数えるので、演出が長くても途切れない", () => {
    const first = nextCombo(NO_COMBO, 0, 3000);
    expect(nextCombo(first, 3500, 6500).level).toBe(2);
  });
});

describe("壊れてから埋まるまでの時間割", () => {
  const t = planTimeline(100, 3, 400);
  it("ブロックは1秒かけて消える", () => expect(BREAK_FADE_MS).toBe(1000));
  it("消え終わるまで、穴埋めは始まらない", () => expect(t.waveStarts[0]).toBe(1100));
  it("1マス分ずつ順に動き、最後の段階が終わると次を押せる", () => {
    expect(t.waveStarts).toEqual([1100, 1500, 1900]);
    expect(t.endsAt).toBe(2300);
  });
  it("滑り込みは0から1へ、戻らずに進む", () => {
    expect([slideProgress(-1), slideProgress(0), slideProgress(1), slideProgress(2)]).toEqual([0, 0, 1, 1]);
    expect(slideProgress(0.5)).toBeCloseTo(0.5);
  });
});

describe("タップの受付", () => {
  it("最初のタップはすぐ通す", () => {
    const g = new TapGate();
    g.press(3);
    expect(g.take(0, true)).toBe(3);
  });
  it("動いている間のタップは最後の1つだけ覚え、止まってから通す", () => {
    const g = new TapGate();
    g.press(1); g.press(2);
    expect(g.take(0, false)).toBeNull();
    expect(g.take(10, true)).toBe(2);
    expect(g.take(9999, true)).toBeNull();
  });
  it("どれだけ連打しても、どの1秒間も3回を超えない", () => {
    const g = new TapGate();
    const hits: number[] = [];
    for (let t = 0; t < 10_000; t += 5) { g.press(0); if (g.take(t, true) !== null) hits.push(t); }
    for (const t of hits) expect(hits.filter((u) => u >= t && u <= t + 1000).length).toBeLessThanOrEqual(3);
  });
});

describe("フェード", () => {
  it("0から始まり、指定した秒数で1になり、戻らない", () => {
    expect(fadeProgress(0, 3000)).toBe(0);
    expect(fadeProgress(3000, 3000)).toBe(1);
    expect(fadeProgress(9000, 3000)).toBe(1);
    let prev = 0;
    for (let t = 0; t <= 3000; t += 50) { const p = fadeProgress(t, 3000); expect(p).toBeGreaterThanOrEqual(prev); prev = p; }
  });
});
