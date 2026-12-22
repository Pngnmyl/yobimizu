export type NightMode = "auto" | "day" | "night";

export const DAY_FADE = "#ffffff";
export const NIGHT_FADE = "#0a1a3f";
const NIGHT_STARTS = 19, NIGHT_ENDS = 6;

export const isNight = (hour: number): boolean => hour >= NIGHT_STARTS || hour < NIGHT_ENDS;

/** フェードアウト先の色。暗い部屋で真っ白がまぶしくないよう、夜はダークブルーにする */
export const fadeColor = (mode: NightMode, hour: number): string =>
  mode === "night" || (mode === "auto" && isNight(hour)) ? NIGHT_FADE : DAY_FADE;
