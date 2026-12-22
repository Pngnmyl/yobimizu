import type { Random } from "./random";
import { RIPPLE_LIFE_MS } from "./ripple";

/** 1滴の鳴らし方。delay: 何秒後か / pan: 左(-1)〜右(1) */
export interface Drop { readonly delay: number; readonly freq: number; readonly gain: number; readonly pan: number }

export const MAX_DROPS = 6;
/** 波紋と余韻が、同時に静まるようにする */
export const REVERB_SECONDS = RIPPLE_LIFE_MS / 1000;

/**
 * 水滴の高さの範囲(Hz)。音階は使わず、1滴ごとにばらつかせる。
 * 旋律にすると「続きを聴きたい」と感じ、学習へ移りにくくなるため。
 * これより低いと、スマホの小さなスピーカーではほとんど聞こえない。
 */
const LOWEST = 420, HIGHEST = 1150;
const GAP_SECONDS = 0.085;
const MAX_PAN = 0.6;              // 片耳だけに寄ると不自然なので、端までは振らない

/**
 * 壊れたブロックを水滴に見立てる。
 * positions: 押した場所に近い順の、盤面での左右の位置(0〜1)
 */
export const planDrops = (positions: readonly number[], power: number, random: Random): Drop[] => {
  let delay = 0;
  return positions.slice(0, MAX_DROPS).map((x, i) => {
    if (i > 0) delay += GAP_SECONDS * (0.6 + random() * 0.9); // 等間隔を避け、自然な滴りにする
    return {
      delay,
      freq: LOWEST * (HIGHEST / LOWEST) ** random(), // 耳には比で聞こえるので、低い側にも均等に散らす
      gain: 0.34 * Math.sqrt(power) * 0.72 ** i,
      pan: (x * 2 - 1) * MAX_PAN,
    };
  });
};
