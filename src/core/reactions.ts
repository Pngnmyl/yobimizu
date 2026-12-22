import { planDrops, type Drop } from "./drops";
import { COLS } from "./layout";
import type { Broke } from "./play";
import type { Random } from "./random";
import { startRipples, type Ripple } from "./ripple";
import type { Settings } from "./settings";

const POWER = { soft: 0.4, normal: 1, wild: 2 } as const;

/** 振動の長さ(ミリ秒)。短すぎると、モーターが回りきらず手に伝わらない */
export const vibrationLength = (level: number): number => 30 + level * 6;

/** 壊れたことへの手応え。切ってあるものは空か0になる */
export interface Reactions { readonly ripples: readonly Ripple[]; readonly drops: readonly Drop[]; readonly vibrationMs: number }

export const reactionsTo = ({ cells, times, level }: Broke, settings: Settings, random: Random): Reactions => {
  const power = POWER[settings.effect];
  const centers = cells.map((c, i) => ({ x: (c % COLS) + 0.5, y: Math.floor(c / COLS) + 0.5, at: times[i]! }));
  return {
    ripples: settings.ripple ? startRipples(centers, Math.sqrt(power)) : [], // 強さの差が大きくなりすぎないよう、平方根でならす
    drops: settings.sound ? planDrops(cells.map((c) => (c % COLS) / (COLS - 1)), power, random) : [],
    vibrationMs: settings.vibration ? vibrationLength(level) : 0,
  };
};
