import { describe, expect, it } from "vitest";
import { createBoard, findTargets, breakBlocks, mostCommonColor, type Board } from "../src/core/board";
import { planRefill } from "../src/core/refill";
import { seededRandom } from "../src/core/random";

/** 1文字=1ブロックの絵から盤面を作る("." は穴) */
const boardFrom = (...rows: string[]): Board => {
  let id = 0;
  return {
    cols: rows[0]!.length,
    rows: rows.length,
    cells: rows.join("").split("").map((c) => (c === "." ? null : { id: id++, color: c as never })),
  };
};

describe("盤面", () => {
  it("すべてのマスが6色のどれかで埋まり、idが重ならない", () => {
    const b = createBoard(6, 8, seededRandom(1));
    expect(b.cells).toHaveLength(48);
    expect(b.cells.every((c) => c && "RGBCMY".includes(c.color))).toBe(true);
    expect(new Set(b.cells.map((c) => c!.id)).size).toBe(48);
  });
});

describe("壊れる範囲", () => {
  const b = boardFrom("RRG", "GGR", "RGG");
  it("離れていても同じ色をすべて選ぶ", () => {
    expect(findTargets(b, 0).sort()).toEqual([0, 1, 5, 6]);
  });
  it("穴を押しても何も選ばない", () => {
    expect(findTargets(boardFrom(".R"), 0)).toEqual([]);
  });
  it("壊すと、その場所だけが穴になり、元の盤面は変わらない", () => {
    const after = breakBlocks(b, [0, 1]);
    expect(after.cells.flatMap((c, i) => (c ? [] : [i]))).toEqual([0, 1]);
    expect(b.cells[0]).not.toBeNull();
  });
});

describe("一番多い色", () => {
  it("穴を除いて数え、一番多い色を返す", () =>
    expect(mostCommonColor(boardFrom("RG.", "G.B", "..G"), seededRandom(1))).toBe("G"));
  it("同じ数で並んだら、その中からランダムに選ぶ", () => {
    const seen = new Set(Array.from({ length: 50 }, (_, seed) => mostCommonColor(boardFrom("RRG", "GBY"), seededRandom(seed))));
    expect([...seen].sort()).toEqual(["G", "R"]);
  });
});

describe("穴埋め", () => {
  it("どんな壊れ方でも、最後は穴がなくなる", () => {
    for (let seed = 0; seed < 300; seed++) {
      const rnd = seededRandom(seed);
      const full = createBoard(6, 8, rnd);
      const holed = breakBlocks(full, findTargets(full, seed % 48));
      const { board } = planRefill(holed, rnd);
      expect(board.cells.every(Boolean)).toBe(true);
      expect(new Set(board.cells.map((c) => c!.id)).size).toBe(48);
    }
  });
  it("全部が穴でも埋まる", () => {
    const { board } = planRefill(boardFrom("...", "...", "..."), seededRandom(3));
    expect(board.cells.every(Boolean)).toBe(true);
  });
  it("各段階でブロックは上下左右に1マスだけ動き、同じ場所に重ならない", () => {
    const rnd = seededRandom(7);
    const full = createBoard(6, 8, rnd);
    const { waves } = planRefill(breakBlocks(full, findTargets(full, 10)), rnd);
    for (const wave of waves) {
      for (const m of wave) {
        expect(Math.abs(m.from.x - m.to.x) + Math.abs(m.from.y - m.to.y)).toBe(1);
      }
      expect(new Set(wave.map((m) => `${m.to.x},${m.to.y}`)).size).toBe(wave.length);
    }
  });
  it("残ったブロックは消えない", () => {
    const rnd = seededRandom(9);
    const holed = breakBlocks(createBoard(6, 8, rnd), [20, 21]);
    // 端から押し出されず、内側へ詰まるだけなので、元のidはすべて残る
    const ids = new Set(planRefill(holed, rnd).board.cells.map((c) => c!.id));
    expect(holed.cells.every((c) => !c || ids.has(c.id))).toBe(true);
  });
  it("4方向のすべてが使われる", () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 40; seed++) {
      const rnd = seededRandom(seed);
      const holed = breakBlocks(createBoard(5, 5, rnd), [12]);
      const m = planRefill(holed, rnd).waves[0]![0]!;
      seen.add(`${m.to.x - m.from.x},${m.to.y - m.from.y}`);
    }
    expect(seen.size).toBe(4);
  });
});
