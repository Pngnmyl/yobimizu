import { breakBlocks, createBoard, findTargets, mostCommonColor, type Block, type Board, type Color } from "./board";
import { NO_COMBO, nextCombo, type Combo } from "./combo";
import type { Random } from "./random";
import { planRefill, type Wave } from "./refill";
import { TapGate } from "./tapGate";
import { BREAK_FADE_MS, planTimeline, slideProgress } from "./timeline";

const SPREAD_MS = 16;    // 押した場所から1マス離れるごとに、壊れ始めを遅らせる時間
const SWELL = 0.18;      // 消える間にふくらむ割合

/** 1回の操作で起きることの予定。時刻を渡せば、その瞬間の絵が決まる */
export interface Round {
  readonly board: Board;                                             // 壊れる前の盤面
  readonly broken: readonly { readonly cell: number; readonly at: number }[]; // 押した場所に近い順
  readonly goneAt: number;
  readonly waves: readonly Wave[];
  readonly waveStarts: readonly number[];
  readonly slideMs: number;
  readonly settled: Board;                                           // 穴が埋まった後の盤面
  readonly endsAt: number;
}

/** 描くもの1つ。先にあるものほど下に描く。位置はマス単位で、左上が(0, 0) */
export interface Sprite {
  readonly id: number; readonly color: Color;
  readonly x: number; readonly y: number; readonly scale: number; readonly alpha: number;
}

export const startRound = (board: Board, cell: number, now: number, slideMs: number, random: Random): Round => {
  const distance = (i: number) => Math.hypot(
    (i % board.cols) - (cell % board.cols), Math.floor(i / board.cols) - Math.floor(cell / board.cols),
  );
  const broken = findTargets(board, cell)
    .map((i) => ({ cell: i, at: now + distance(i) * SPREAD_MS }))
    .sort((a, b) => a.at - b.at);
  const holed = breakBlocks(board, broken.map((b) => b.cell));
  // 1つしか壊れなかったときは一番多い色を足し、次にまとめて壊せる楽しみを残す
  const plan = broken.length === 1
    ? planRefill(holed, random, () => mostCommonColor(holed, random))
    : planRefill(holed, random);
  const { waveStarts, endsAt } = planTimeline(now, plan.waves.length, slideMs);
  return { board, broken, goneAt: now + BREAK_FADE_MS, waves: plan.waves, waveStarts, slideMs, settled: plan.board, endsAt };
};

const resting = (block: Block, x: number, y: number): Sprite => ({ id: block.id, color: block.color, x, y, scale: 1, alpha: 1 });

const boardSprites = ({ cells, cols }: Board): Sprite[] =>
  cells.flatMap((c, i) => (c ? [resting(c, i % cols, Math.floor(i / cols))] : []));

/** 薄れながら少しふくらむ、壊れていくブロック */
const vanishing = (sprite: Sprite, from: number, until: number, now: number): Sprite => {
  const t = Math.min(Math.max((now - from) / (until - from), 0), 1);
  return { ...sprite, scale: 1 + SWELL * t, alpha: (1 - t) ** 1.5 };
};

export const spritesAt = (round: Round, now: number): Sprite[] => {
  const { board, broken, goneAt, waves, waveStarts, slideMs, settled, endsAt } = round;
  if (now >= endsAt) return boardSprites(settled);

  if (now < goneAt) {
    const startOf = new Map(broken.map((b) => [board.cells[b.cell]!.id, b.at]));
    const all = boardSprites(board);
    const leaving = all.filter((s) => startOf.has(s.id)).map((s) => vanishing(s, startOf.get(s.id)!, goneAt, now));
    return [...leaving, ...all.filter((s) => !startOf.has(s.id))]; // ふくらんだ分は、隣のブロックの下に隠す
  }

  // 済んだ段階は行き着いた場所に、いまの段階は途中の場所に置く
  const placed = new Map(boardSprites(breakBlocks(board, broken.map((b) => b.cell))).map((s) => [s.id, s]));
  waves.forEach((wave, i) => {
    if (now < waveStarts[i]!) return;
    const k = slideProgress((now - waveStarts[i]!) / slideMs);
    for (const { block, from, to } of wave) {
      placed.set(block.id, resting(block, from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k));
    }
  });
  return [...placed.values()];
};

/** 新しく壊れたことの知らせ。音、振動、波紋のきっかけに使う */
export interface Broke { readonly cells: readonly number[]; readonly times: readonly number[]; readonly level: number }

/** タップを受け取り、盤面を進める。描画にも端末にも触れない */
export class Play {
  private board: Board;
  private round: Round | null = null;
  private combo: Combo = NO_COMBO;
  private readonly gate = new TapGate();
  private resting = false;

  constructor(cols: number, rows: number, private readonly random: Random) {
    this.board = createBoard(cols, rows, random);
  }

  press(cell: number): void { if (!this.resting) this.gate.press(cell); }

  /** フェード中は新しく壊さない。壊れている途中の分は、そのまま最後まで動かす */
  setResting(resting: boolean): void {
    this.resting = resting;
    if (resting) this.gate.clear();
  }

  /** 時刻を進める。新しく壊れ始めたときだけ、その内容を返す */
  advance(now: number, slideMs: number): Broke | null {
    if (this.round && now >= this.round.endsAt) { this.board = this.round.settled; this.round = null; }
    const cell = this.gate.take(now, this.round === null);
    if (cell === null) return null;
    this.round = startRound(this.board, cell, now, slideMs, this.random);
    this.combo = nextCombo(this.combo, now, this.round.endsAt);
    return {
      cells: this.round.broken.map((b) => b.cell), times: this.round.broken.map((b) => b.at), level: this.combo.level,
    };
  }

  sprites(now: number): Sprite[] { return this.round ? spritesAt(this.round, now) : boardSprites(this.board); }

  /** 盤面が動いておらず、待っているタップもない。描き直しを休んで電池を節約できる */
  isStill(now: number): boolean { return !this.gate.isWaiting && (this.round === null || now >= this.round.endsAt); }
}
