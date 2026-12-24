import { pick, type Random } from "./random";

export const COLORS = ["R", "G", "B", "C", "M", "Y"] as const;
export type Color = (typeof COLORS)[number];

/** idは、描画側が「同じブロックが動いた」と見分けるために使う */
export interface Block { readonly id: number; readonly color: Color }

/** cellsは左上から右下への並び。nullは穴 */
export interface Board {
  readonly cols: number;
  readonly rows: number;
  readonly cells: readonly (Block | null)[];
}

let nextId = 1_000_000; // テストで手書きする小さなidと重ならない値から始める
export const newBlock = (color: Color): Block => ({ id: nextId++, color });
export const randomColor = (random: Random): Color => pick(COLORS, random);

export const createBoard = (cols: number, rows: number, random: Random): Board => ({
  cols, rows, cells: Array.from({ length: cols * rows }, () => newBlock(randomColor(random))),
});

/** 押したブロックと同じ色を、盤面全体から選ぶ。つながりは問わない */
export const findTargets = (board: Board, index: number): number[] => {
  const color = board.cells[index]?.color;
  return color ? board.cells.flatMap((c, i) => (c?.color === color ? [i] : [])) : [];
};

/** 盤面で一番多い色。同じ数で並んだら、その中からランダムに選ぶ */
export const mostCommonColor = (board: Board, random: Random): Color => {
  const countOf = (color: Color) => board.cells.filter((c) => c?.color === color).length;
  const most = Math.max(...COLORS.map(countOf));
  return pick(COLORS.filter((color) => countOf(color) === most), random);
};

export const breakBlocks = (board: Board, targets: readonly number[]): Board => {
  const gone = new Set(targets);
  return { ...board, cells: board.cells.map((c, i) => (gone.has(i) ? null : c)) };
};
