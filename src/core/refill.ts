import { newBlock, randomColor, type Block, type Board, type Color } from "./board";
import { shuffled, type Random } from "./random";

export interface Point { readonly x: number; readonly y: number }
export interface Move { readonly block: Block; readonly from: Point; readonly to: Point }
/** 同時に動かしてよい移動のまとまり */
export type Wave = readonly Move[];

const DIRECTIONS: readonly Point[] = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];

/** 穴から盤面の端まで、dirの向きに並ぶマスの番号(先頭が穴) */
const lineToEdge = (board: Board, hole: number, dir: Point): number[] => {
  const line: number[] = [];
  let x = hole % board.cols, y = Math.floor(hole / board.cols);
  while (x >= 0 && x < board.cols && y >= 0 && y < board.rows) {
    line.push(y * board.cols + x);
    x += dir.x; y += dir.y;
  }
  return line;
};

/**
 * 穴ごとに上下左右から1方向を選び、その列を穴へ向けて1マスずつ詰める。
 * 空いた端には盤面の外から新しいブロックが入る。
 *
 * 1本詰めるたびに穴は必ず1つ減るので、有限回で終わる。
 * colorOfNewは、外から入るブロックの色を決める。省くと6色からランダムに選ぶ。
 * 列が交差するとブロックが重なるため、交差する分は次の段階に回す。
 */
export const planRefill = (
  start: Board, random: Random, colorOfNew: () => Color = () => randomColor(random),
): { board: Board; waves: Wave[] } => {
  const cells = [...start.cells];
  const waves: Wave[] = [];

  while (cells.includes(null)) {
    const used = new Set<number>();
    const wave: Move[] = [];
    const holes = shuffled(cells.flatMap((c, i) => (c ? [] : [i])), random);

    for (const hole of holes) {
      const line = shuffled(DIRECTIONS, random)
        .map((dir) => ({ dir, path: lineToEdge(start, hole, dir) }))
        .find(({ path }) => path.every((i) => !used.has(i)));
      if (!line) continue;

      const { dir, path } = line;
      path.forEach((to, step) => {
        used.add(to);
        const next = path[step + 1];
        const block = next === undefined ? newBlock(colorOfNew()) : cells[next]!;
        cells[to] = block;
        if (!block) return; // 列の途中にあった別の穴も、1マス分ずれる
        const dest = { x: to % start.cols, y: Math.floor(to / start.cols) };
        wave.push({ block, from: { x: dest.x + dir.x, y: dest.y + dir.y }, to: dest });
      });
    }
    waves.push(wave);
  }
  return { board: { ...start, cells }, waves };
};
