import { AudioContext } from "react-native-audio-api";
import type { Drop } from "../../core/drops";
import type { Volume } from "../../core/settings";
import { WaterSound } from "./WaterSound";

/** 音の出し入れだけを受け持つ。音は補助なので、使えない端末でも静かに遊べるようにする */
export class Sound {
  private readonly ctx: AudioContext | null = null;
  private readonly water: WaterSound | null = null;

  constructor(volume: Volume) {
    try {
      this.ctx = new AudioContext();
      this.water = new WaterSound(this.ctx, volume);
    } catch (e) { console.warn("音を使えません", e); }
  }

  private safely(act: () => void): void {
    try { act(); } catch (e) { console.warn("音を出せませんでした", e); }
  }
  play(drops: readonly Drop[]): void { this.safely(() => drops.forEach((d) => this.water?.drop(d))); }
  setVolume(volume: Volume): void { this.safely(() => this.water?.setVolume(volume)); }
  fadeOut(seconds: number): void { this.safely(() => this.water?.fadeOut(seconds)); }
  restore(): void { this.safely(() => this.water?.restore()); }

  /** 最初の一滴が遅れないよう、画面が出ている間は待ち受けておく */
  wake(): void { this.ctx?.resume().catch(() => undefined); }
  /** 行き先のアプリを使っている間に、電池を使わないようにする */
  sleep(): void { this.ctx?.suspend().catch(() => undefined); }
}
