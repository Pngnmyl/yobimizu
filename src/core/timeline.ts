/** 壊れたブロックが薄れて消えるまでの時間 */
export const BREAK_FADE_MS = 1000;

export interface Timeline {
  readonly waveStarts: readonly number[]; // 各段階の滑り込みが始まる時刻
  readonly endsAt: number;                // すべて埋まり、次を壊せる時刻
}

/** 「1秒かけて消える → 1マスずつゆっくり埋まる」の順に、重ならないよう並べる */
export const planTimeline = (now: number, waveCount: number, slideMs: number): Timeline => {
  const fillStart = now + BREAK_FADE_MS;
  return {
    waveStarts: Array.from({ length: waveCount }, (_, i) => fillStart + i * slideMs),
    endsAt: fillStart + waveCount * slideMs,
  };
};

/** 滑り込みの進み具合。動き出しと止まり際を緩め、ゆったり見せる */
export const slideProgress = (t: number): number => {
  const x = Math.min(Math.max(t, 0), 1);
  return (1 - Math.cos(Math.PI * x)) / 2;
};
