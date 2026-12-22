import { breakBlocks, createBoard, findTargets, type Block, type Board } from "../../src/core/board";
import { NO_COMBO, nextCombo, type Combo } from "../../src/core/combo";
import { planDrops } from "../../src/core/drops";
import { planRefill, type Wave } from "../../src/core/refill";
import { activeRipples, startRipples, type Ripple } from "../../src/core/ripple";
import type { Settings } from "../../src/core/settings";
import { TapGate } from "../../src/core/tapGate";
import { BREAK_FADE_MS, planTimeline, slideProgress } from "../../src/core/timeline";
import { vibrate, type Sound } from "./feedback";
import { blockSprites } from "./sprites";
import { Water } from "./water";

const COLS = 6;
const SPREAD_MS = 16;  // 押した場所から1マス離れるごとに、壊れるのを遅らせる時間
const SIDE_PX = 32;     // 揺れた盤面の端が切れないよう、左右に残す余白の合計
const RIPPLE_POWER = { soft: 0.4, normal: 1, wild: 2 } as const;

/** 壊れるブロック。atに弾け、goneAtまでに薄れて消える */
interface Breaking { cell: number; block: Block; at: number; goneAt: number }

/** 盤面の進行と描画。ルールそのものはcoreに任せ、ここは時間と見た目だけを扱う */
export class Game {
  private board: Board;
  private pending: Breaking[] = [];       // これから弾けるブロック
  private fading: Breaking[] = [];        // 薄れていく途中のブロック
  private slideMs = 1;
  private waves: { wave: Wave; at: number }[] = [];
  private settled: Board;                 // 穴埋めが終わった後の盤面
  private busyUntil = 0;
  private combo: Combo = NO_COMBO;
  private readonly gate = new TapGate();
  private ripples: Ripple[] = [];
  private readonly water = new Water();
  /** 盤面だけを描く下書き。これを水面のゆがみに通してから、本来の画面に写す */
  private readonly scene = document.createElement("canvas");
  private readonly g = this.scene.getContext("2d")!;
  private readonly screen: CanvasRenderingContext2D;
  private dpr = 1;
  private sprites = blockSprites(1);
  private cell = 1; private left = 0; private top = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly settings: Settings, private readonly sound: Sound) {
    this.screen = canvas.getContext("2d")!;
    const { width, height } = canvas.getBoundingClientRect();
    const rows = Math.max(6, Math.min(9, Math.floor((height / (width - SIDE_PX)) * COLS)));
    this.board = this.settled = createBoard(COLS, rows, Math.random);
    this.resize();
    canvas.addEventListener("pointerdown", (e) => this.onPress(e));
  }

  resize(): void {
    const { width, height } = this.canvas.getBoundingClientRect();
    const dpr = this.dpr = Math.min(devicePixelRatio || 1, 2); // 2倍を超えても見た目は変わらず、重くなるだけ
    this.canvas.width = Math.round(width * dpr); this.canvas.height = Math.round(height * dpr);
    this.scene.width = this.canvas.width; this.scene.height = this.canvas.height;
    for (const g of [this.g, this.screen]) g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cell = Math.max(1, Math.min((width - SIDE_PX) / COLS, height / this.board.rows));
    this.left = (width - this.cell * COLS) / 2;
    this.top = (height - this.cell * this.board.rows) / 2;
    this.sprites = blockSprites(this.cell * dpr);
  }

  private onPress(e: PointerEvent): void {
    this.sound.unlock();
    const box = this.canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - box.left - this.left) / this.cell);
    const y = Math.floor((e.clientY - box.top - this.top) / this.cell);
    if (x >= 0 && x < COLS && y >= 0 && y < this.board.rows) this.gate.press(y * COLS + x);
  }

  private center = (cell: number) => ({
    x: this.left + ((cell % COLS) + 0.5) * this.cell,
    y: this.top + (Math.floor(cell / COLS) + 0.5) * this.cell,
  });

  /** 1回のタップで起きること全部(弾ける→薄れて消える→滑り込む)の予定を立てる */
  private startBreak(cell: number, now: number): void {
    const targets = findTargets(this.board, cell);
    const from = this.center(cell);
    const distance = (i: number) => { const c = this.center(i); return Math.hypot(c.x - from.x, c.y - from.y) / this.cell; };

    this.pending = targets
      .map((i) => ({ cell: i, block: this.board.cells[i]!, at: now + distance(i) * SPREAD_MS, goneAt: now + BREAK_FADE_MS }))
      .sort((a, b) => a.at - b.at);
    const plan = planRefill(breakBlocks(this.board, targets), Math.random);
    this.slideMs = this.settings.slideSeconds * 1000; // 途中で調整が変わっても、この回の速さは保つ
    const timeline = planTimeline(now, plan.waves.length, this.slideMs);
    this.waves = plan.waves.map((wave, i) => ({ wave, at: timeline.waveStarts[i]! }));
    this.settled = plan.board;
    this.busyUntil = timeline.endsAt;
    this.combo = nextCombo(this.combo, now, timeline.endsAt);

    const power = this.settings.ripple ? Math.sqrt(RIPPLE_POWER[this.settings.effect]) : 0;
    const sources = this.pending.map((p) => { const c = this.center(p.cell); return { x: c.x / this.cell, y: c.y / this.cell, at: p.at }; });
    this.ripples = [...this.ripples.filter((r) => activeRipples([r], now).length > 0), ...startRipples(sources, power)];

    if (this.settings.sound) {
      const across = this.pending.map((p) => (p.cell % COLS) / (COLS - 1));
      this.sound.play(planDrops(across, RIPPLE_POWER[this.settings.effect], Math.random));
    }
    if (this.settings.vibration) vibrate(10 + this.combo.level * 4);
  }

  private step(now: number): void {
    while (this.pending[0] && this.pending[0].at <= now) {
      const breaking = this.pending.shift()!;
      const { cell } = breaking;
      this.fading.push(breaking);
      this.board = breakBlocks(this.board, [cell]);
    }
    this.fading = this.fading.filter((f) => now < f.goneAt);
    // 終わった段階を盤面に反映する
    while (this.waves[0] && now >= this.waves[0].at + this.slideMs) {
      const cells = [...this.board.cells];
      const { wave } = this.waves.shift()!;
      const moved = new Set(wave.map((m) => m.block.id));
      cells.forEach((c, i) => { if (c && moved.has(c.id)) cells[i] = null; });
      for (const m of wave) cells[m.to.y * COLS + m.to.x] = m.block;
      this.board = { ...this.board, cells };
    }
    const still = now >= this.busyUntil;
    if (still) this.board = this.settled;
    const tapped = this.gate.take(now, still);
    if (tapped !== null) this.startBreak(tapped, now);
  }

  private drawBlock(block: Block, x: number, y: number): void {
    this.g.drawImage(this.sprites[block.color], this.left + x * this.cell, this.top + y * this.cell, this.cell, this.cell);
  }

  /** 弾けたブロックを、少しふくらませながら薄くしていく */
  private drawFading(now: number): void {
    for (const { cell, block, at, goneAt } of this.fading) {
      const t = Math.min(Math.max((now - at) / (goneAt - at), 0), 1);
      const size = this.cell * (1 + 0.18 * t), { x, y } = this.center(cell);
      this.g.globalAlpha = (1 - t) ** 1.5;
      this.g.drawImage(this.sprites[block.color], x - size / 2, y - size / 2, size, size);
    }
    this.g.globalAlpha = 1;
  }

  frame(now: number): void {
    this.step(now);

    const { g } = this, w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    g.clearRect(0, 0, w, h);

    g.save(); // 外から入るブロックが枠の外にはみ出さないよう、盤面で切り抜く
    g.beginPath(); g.roundRect(this.left, this.top, this.cell * COLS, this.cell * this.board.rows, this.cell * 0.24); g.clip();
    g.fillStyle = "#07070d"; g.fillRect(this.left, this.top, this.cell * COLS, this.cell * this.board.rows);
    this.drawFading(now);
    const active = this.waves[0] && now >= this.waves[0].at ? this.waves[0] : null;
    const moving = new Set(active?.wave.map((m) => m.block.id));
    this.board.cells.forEach((c, i) => { if (c && !moving.has(c.id)) this.drawBlock(c, i % COLS, Math.floor(i / COLS)); });
    if (active) {
      const k = slideProgress((now - active.at) / this.slideMs);
      for (const m of active.wave) this.drawBlock(m.block, m.from.x + (m.to.x - m.from.x) * k, m.from.y + (m.to.y - m.from.y) * k);
    }
    g.restore();

    const { screen } = this;
    const view = this.water.refract(this.scene, activeRipples(this.ripples, now), this.cell * this.dpr);
    screen.clearRect(0, 0, w, h);
    screen.drawImage(view, 0, 0, w, h);
  }
}
