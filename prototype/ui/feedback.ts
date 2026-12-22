import type { Drop } from "../../src/core/drops";
import { WaterSound } from "./waterSound";

/** 音を出す許可の扱いだけを受け持つ。音色はWaterSoundに任せる */
export class Sound {
  private ctx: AudioContext | null = null;
  private water: WaterSound | null = null;

  /** ブラウザは操作があるまで音を出せないため、最初のタップで呼ぶ */
  unlock(): void {
    if (!this.ctx) {
      try { this.ctx = new AudioContext(); } catch { return; }
      this.water = new WaterSound(this.ctx);
    }
    void this.ctx.resume().catch(() => undefined);
  }

  play(drops: readonly Drop[]): void { for (const d of drops) this.water?.drop(d); }
  fadeOut(seconds: number): void { this.water?.fadeOut(seconds); }
  restore(): void { this.water?.restore(); }
}

/** 対応していない端末や、許可されない画面では何もしない */
export const vibrate = (ms: number): void => {
  try { navigator.vibrate?.(ms); } catch { /* 振動は補助なので、失敗しても続ける */ }
};
