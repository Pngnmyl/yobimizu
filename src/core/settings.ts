import type { NightMode } from "./night";

export const VOLUMES = ["small", "medium", "large", "max"] as const;
export type Volume = (typeof VOLUMES)[number];

/** 試作で手触りを比べるための調整項目 */
export interface Settings {
  effect: "soft" | "normal" | "wild";
  /** 端末でアニメーションを切っていても、オンなら波紋を表示する */
  ripple: boolean;
  night: NightMode;
  /** 1マス滑り込むのにかける秒数 */
  slideSeconds: number;
  fadeSeconds: number;
  sound: boolean;
  volume: Volume;
  vibration: boolean;
}

/** 波紋の初期値だけは端末の設定に合わせ、動きが苦手な人に突然見せないようにする */
export const defaultSettings = (reducedMotion: boolean): Settings => ({
  effect: "normal", ripple: !reducedMotion, night: "auto",
  slideSeconds: 0.4, fadeSeconds: 3, sound: true, volume: "medium", vibration: true,
});

const isSeconds = (v: unknown): boolean => typeof v === "number" && v > 0 && v <= 10;
const isSwitch = (v: unknown): boolean => typeof v === "boolean";
const VALID: Record<keyof Settings, (v: unknown) => boolean> = {
  effect: (v) => ["soft", "normal", "wild"].includes(v as string),
  night: (v) => ["auto", "day", "night"].includes(v as string),
  volume: (v) => VOLUMES.includes(v as Volume),
  ripple: isSwitch, sound: isSwitch, vibration: isSwitch,
  slideSeconds: isSeconds, fadeSeconds: isSeconds,
};

/** 使う人が変えた項目だけを読み戻す。以前の版の古い項目や壊れた値は捨てる */
export const savedChanges = (raw: string | null): Partial<Settings> => {
  let saved: unknown;
  try { saved = JSON.parse(raw ?? "null"); } catch { return {}; }
  if (typeof saved !== "object" || saved === null) return {};
  return Object.fromEntries(
    Object.entries(saved).filter(([key, v]) => Object.hasOwn(VALID, key) && VALID[key as keyof Settings](v)),
  );
};

export const restoreSettings = (raw: string | null, defaults: Settings): Settings => ({ ...defaults, ...savedChanges(raw) });
