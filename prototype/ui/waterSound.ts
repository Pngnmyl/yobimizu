import { REVERB_SECONDS, type Drop } from "../../src/core/drops";

const VOLUME = 0.8;

/** 水滴と、その余韻。音声ファイルは使わず、その場で合成する */
export class WaterSound {
  private readonly master: GainNode;
  private readonly echo: ConvolverNode;

  constructor(private readonly ctx: BaseAudioContext) {
    this.master = ctx.createGain();
    this.master.gain.value = VOLUME;
    this.master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);

    this.echo = ctx.createConvolver();
    this.echo.buffer = this.makeEcho();
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.echo.connect(wet).connect(this.master);
  }

  /** 水辺のこもった響き。高い音を削った雑音を、波紋と同じ長さで消していく */
  private makeEcho(): AudioBuffer {
    const { sampleRate } = this.ctx, length = Math.round(sampleRate * REVERB_SECONDS);
    const buffer = this.ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let smooth = 0;
      for (let i = 0; i < length; i++) {
        smooth += ((Math.random() * 2 - 1) - smooth) * 0.12;
        data[i] = smooth * (1 - i / length) ** 3;
      }
    }
    return buffer;
  }

  /** 水滴が落ちて泡が閉じるときの、短く駆け上がる「ぽちゃん」 */
  drop({ delay, freq, gain, pan }: Drop): void {
    const { ctx } = this, at = ctx.currentTime + delay;
    const place = ctx.createStereoPanner();
    place.pan.value = pan;
    place.connect(this.master);
    place.connect(this.echo);

    const voice = (from: number, to: number, volume: number, seconds: number) => {
      const osc = ctx.createOscillator(), env = ctx.createGain();
      osc.frequency.setValueAtTime(from, at);
      osc.frequency.exponentialRampToValueAtTime(to, at + 0.09);
      env.gain.setValueAtTime(0.0001, at);
      env.gain.exponentialRampToValueAtTime(volume, at + 0.007); // 角のない立ち上がり
      env.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
      osc.connect(env).connect(place);
      osc.start(at); osc.stop(at + seconds + 0.02);
    };
    voice(freq, freq * 2, gain, 0.2);             // 泡
    voice(freq * 0.6, freq * 0.5, gain * 0.5, 0.32); // 水面を打つ、丸い低音
  }

  /** 画面のフェードと同じ長さで音を消す */
  fadeOut(seconds: number): void {
    const { gain } = this.master, now = this.ctx.currentTime;
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(0, now + seconds);
  }
  restore(): void {
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setValueAtTime(VOLUME, this.ctx.currentTime);
  }
}
