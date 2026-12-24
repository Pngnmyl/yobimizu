import { describe, expect, it } from "vitest";
import { createBoard, type Board, type Color } from "../src/core/board";
import { Play, spritesAt, startRound } from "../src/core/play";
import { seededRandom } from "../src/core/random";
import { BREAK_FADE_MS } from "../src/core/timeline";

const SLIDE = 400;
const round = (seed = 1) => {
  const random = seededRandom(seed);
  return startRound(createBoard(6, 8, random), 14, 1000, SLIDE, random);
};

describe("1回の操作で起きること", () => {
  it("押す前と同じ48個が見えていて、終われば48個に戻る", () => {
    const r = round();
    for (const t of [1000, r.endsAt, r.endsAt + 9999]) {
      const s = spritesAt(r, t);
      expect(s).toHaveLength(48);
      expect(s.every((b) => b.alpha === 1 && b.scale === 1)).toBe(true);
      expect(new Set(s.map((b) => `${b.x},${b.y}`)).size).toBe(48);
    }
  });
  it("押した場所から順に薄れ、1秒で消えきる", () => {
    const r = round();
    expect(r.broken[0]!.cell).toBe(14);
    const faint = (t: number) => spritesAt(r, t).filter((b) => b.alpha < 1);
    expect(faint(1500)).toHaveLength(r.broken.length);
    expect(faint(1900)[0]!.alpha).toBeLessThan(faint(1300)[0]!.alpha);
    expect(spritesAt(r, 1000 + BREAK_FADE_MS)).toHaveLength(48 - r.broken.length + r.waves[0]!.filter((m) => !r.board.cells.some((c) => c?.id === m.block.id)).length);
  });
  it("ふくらみながら消えるブロックは、残るブロックの下に描く", () => {
    const s = spritesAt(round(), 1500);
    expect(s.findLastIndex((b) => b.alpha < 1)).toBeLessThan(s.findIndex((b) => b.alpha === 1));
  });
  it("壊れるのは同じ色だけで、ほかは消えている間も動かない", () => {
    const r = round();
    const color = r.board.cells[14]!.color;
    expect(spritesAt(r, 1500).filter((b) => b.alpha < 1).every((b) => b.color === color)).toBe(true);
    expect(spritesAt(r, 1500).filter((b) => b.alpha === 1).every((b) => Number.isInteger(b.x) && Number.isInteger(b.y))).toBe(true);
  });
  it("滑り込みは飛び飛びにならない(16ミリ秒で動くのは0.1マス未満)", () => {
    for (let seed = 0; seed < 20; seed++) {
      const r = round(seed);
      let before = new Map(spritesAt(r, 2000).map((b) => [b.id, b]));
      for (let t = 2016; t <= r.endsAt + 32; t += 16) {
        const now = new Map(spritesAt(r, t).map((b) => [b.id, b]));
        for (const [id, b] of now) {
          const a = before.get(id);
          if (a) expect(Math.abs(a.x - b.x) + Math.abs(a.y - b.y)).toBeLessThan(0.1);
        }
        before = now;
      }
    }
  });
});

describe("押した色が1つしかなかったとき", () => {
  /** 赤を指定した数だけ置き、残りは緑を一番多くした3×3の盤面 */
  const boardWithReds = (reds: number): Board => {
    const colors: Color[] = [...Array<Color>(reds).fill("R"), "B", "C", "M", ...Array<Color>(6 - reds).fill("G")];
    return { cols: 3, rows: 3, cells: colors.map((color, id) => ({ id, color })) };
  };
  /** 新しく入ったブロックの色 */
  const entered = (board: Board, seed: number): Color[] => {
    const known = new Set(board.cells.map((c) => c!.id));
    return startRound(board, 0, 0, SLIDE, seededRandom(seed)).settled.cells.filter((c) => !known.has(c!.id)).map((c) => c!.color);
  };
  const seeds = Array.from({ length: 60 }, (_, i) => i);

  it("新しく入る1つは、いつも一番多い色になる", () => {
    for (const seed of seeds) expect(entered(boardWithReds(1), seed)).toEqual(["G"]);
  });
  it("2つ以上あったときは、これまでどおり色が散らばる", () => {
    const colors = seeds.flatMap((seed) => entered(boardWithReds(2), seed));
    expect(colors).toHaveLength(120);
    expect(new Set(colors).size).toBe(6);
  });
});

describe("遊びの進行", () => {
  const play = () => new Play(6, 8, seededRandom(5));
  it("押さなければ何も起きず、描き直しも要らない", () => {
    const p = play();
    expect(p.advance(0, SLIDE)).toBeNull();
    expect(p.isStill(0)).toBe(true);
  });
  it("押すと壊れ始め、静まるまで描き続ける", () => {
    const p = play();
    p.press(3);
    const broke = p.advance(100, SLIDE)!;
    expect(broke.cells[0]).toBe(3);
    expect(broke.level).toBe(1);
    expect(p.isStill(200)).toBe(false);
    expect(p.isStill(10_000)).toBe(true);
  });
  it("動いている間に押した分は、埋まりしだい1回だけ続く", () => {
    const p = play();
    p.press(3); p.advance(0, SLIDE);
    p.press(9); p.press(20);
    expect(p.advance(500, SLIDE)).toBeNull();
    expect(p.isStill(500)).toBe(false);
    const next = p.advance(5000, SLIDE)!;
    expect(next.cells[0]).toBe(20);
    expect(p.advance(12_000, SLIDE)).toBeNull();
  });
  it("待っているタップがあるうちは、止まったとみなさない", () => {
    const p = play();
    p.press(3);
    expect(p.isStill(0)).toBe(false);
  });
  it("休んでいる間(フェード中)は、覚えていたタップも新しいタップも壊さない", () => {
    const p = play();
    p.press(3); p.advance(0, SLIDE);
    p.press(9);
    p.setResting(true);
    p.press(20);
    expect(p.advance(9000, SLIDE)).toBeNull();
    expect(p.isStill(9000)).toBe(true);
  });
  it("休み始めたとき壊れている途中の分は、途切れずに最後まで動く", () => {
    const p = play();
    p.press(3); p.advance(0, SLIDE);
    p.setResting(true);
    expect(p.isStill(500)).toBe(false);
    expect(p.sprites(500).some((b) => b.alpha < 1)).toBe(true);
  });
  it("休みが終われば、また壊せる(休む前のタップは蒸し返さない)", () => {
    const p = play();
    p.press(3);
    p.setResting(true); p.setResting(false);
    expect(p.advance(0, SLIDE)).toBeNull();
    p.press(5);
    expect(p.advance(16, SLIDE)!.cells[0]).toBe(5);
  });
});
