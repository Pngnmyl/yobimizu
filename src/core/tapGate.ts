/** 1秒に3回を超えて壊れないための間隔。激しい点滅を防ぐ(WCAG 2.3.1) */
export const MIN_BREAK_INTERVAL_MS = 340;

/**
 * 早すぎるタップを捨てずに、最後の1つだけ覚えておく。
 * 「押したのに無視された」と感じさせず、壊れる頻度だけを抑えるため。
 */
export class TapGate {
  private waiting: number | null = null;
  private lastAt = -Infinity;

  press(cell: number): void { this.waiting = cell; }
  clear(): void { this.waiting = null; }
  get isWaiting(): boolean { return this.waiting !== null; }

  /** いま壊してよいマスを取り出す。まだ早ければnull */
  take(now: number, boardIsStill: boolean): number | null {
    if (this.waiting === null || !boardIsStill || now - this.lastAt < MIN_BREAK_INTERVAL_MS) return null;
    const cell = this.waiting;
    this.waiting = null;
    this.lastAt = now;
    return cell;
  }
}
