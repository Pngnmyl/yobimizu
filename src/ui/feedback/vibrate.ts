import GameVibration from "../../../modules/game-vibration";

/** 振動は補助なので、出せない端末でもそのまま遊べるようにする */
export const vibrate = (ms: number): void => {
  try { GameVibration.vibrate(ms); } catch (e) { console.warn("振動を出せませんでした", e); }
};
