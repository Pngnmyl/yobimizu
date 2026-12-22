/** level: 振動の強さ / endsAt: その回の穴埋めが終わる時刻 */
export interface Combo { readonly level: number; readonly endsAt: number }

export const MAX_COMBO = 5;
export const NO_COMBO: Combo = { level: 0, endsAt: -Infinity };
const KEEP_MS = 1800; // 埋まってからこれより間が空いたら、段階を1に戻す

/** 続けて壊すほど振動を少し強める。得点ではないので、画面には出さない */
export const nextCombo = (prev: Combo, now: number, endsAt: number): Combo => ({
  level: now - prev.endsAt <= KEEP_MS ? Math.min(prev.level + 1, MAX_COMBO) : 1,
  endsAt,
});
