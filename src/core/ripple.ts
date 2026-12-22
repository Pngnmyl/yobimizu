/** 長さの単位はすべて「1マス」。画面の大きさが変わっても同じ見え方になる */
export interface Ripple { readonly x: number; readonly y: number; readonly at: number; readonly strength: number }
/** ある瞬間の波紋。radius: 輪の半径 / height: 揺れの大きさ */
export interface RippleShape { readonly x: number; readonly y: number; readonly radius: number; readonly height: number }

/** ブロックが消えた後も少し揺れが残り、滑り込む間に静まる長さ */
export const RIPPLE_LIFE_MS = 1700;
/** 画素ごとに全部の波を足すので、スマホで滑らかに動く数に抑える */
export const MAX_RIPPLES = 16;

const REACH = 3.4;       // 消えるまでに広がる半径
const MAX_HEIGHT = 0.17; // 1つの波紋が絵をずらす最大の幅
const RISE = 0.12;       // 寿命のうち、揺れが立ち上がるまでの割合
export const WAVE_LENGTH = 0.95;
export const WAVE_WIDTH = 0.85;

/** pointsは押した場所に近い順。同時に多く起きるほど1つずつを弱め、絵が崩れないようにする */
export const startRipples = (points: readonly { x: number; y: number; at: number }[], power: number): Ripple[] => {
  if (power <= 0) return [];
  const used = points.slice(0, MAX_RIPPLES);
  const strength = (MAX_HEIGHT * power) / Math.sqrt(Math.max(1, used.length / 3));
  return used.map((p) => ({ ...p, strength }));
};

/** まだ静まっていない波紋。これから始まるものも含む */
export const aliveRipples = (ripples: readonly Ripple[], now: number): Ripple[] =>
  ripples.filter((r) => now < r.at + RIPPLE_LIFE_MS);

export const activeRipples = (ripples: readonly Ripple[], now: number): RippleShape[] =>
  ripples.flatMap(({ x, y, at, strength }) => {
    const t = (now - at) / RIPPLE_LIFE_MS;
    if (t < 0 || t >= 1) return [];
    const rise = Math.min(t / RISE, 1);
    return [{ x, y, radius: REACH * (1 - (1 - t) ** 1.6), height: strength * rise * (1 - t) ** 1.5 }];
  });

/** 輪からの距離に対する波の形(-1〜1)。画面側のシェーダーも同じ式を使う */
export const waveAt = (fromRing: number): number =>
  Math.sin((fromRing * 2 * Math.PI) / WAVE_LENGTH) * Math.exp(-((fromRing / WAVE_WIDTH) ** 2));
