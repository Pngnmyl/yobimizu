import type { AudioBuffer, BaseAudioContext, ConvolverNode, GainNode } from "react-native-audio-api";
import { REVERB_SECONDS, type Drop } from "../../core/drops";
import { LIMIT_RANGE, limitCurve, loudness } from "../../core/loudness";
import type { Volume } from "../../core/settings";

/** 水滴と、その余韻。音声ファイルは使わず、その場で合成する */
export class WaterSound {
  private readonly master: GainNode;
  private readonly echo: ConvolverNode;
  private level: number;

  constructor(private readonly ctx: BaseAudioContext, volume: Volume) {
    this.level = loudness(volume);
    this.master = ctx.createGain();
    this.master.gain.value = this.level;
    this.connectLimiter();

    this.echo = ctx.createConvolver();
    this.echo.buffer = this.makeEcho();
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.echo.connect(wet);
    wet.connect(this.master);
  }

  /** 大きくしても割れないよう、出口で音の先だけを丸める */
  private connectLimiter(): void {
    const fit = this.ctx.createGain(), limiter = this.ctx.createWaveShaper();
    fit.gain.value = 1 / LIMIT_RANGE;
    limiter.curve = limitCurve();
    this.master.connect(fit);
    fit.connect(limiter);
    limiter.connect(this.ctx.destination);
  }

  /** 水辺のこもった響き。高い音を削った雑音を、波紋と同じ長さで消していく */
  private makeEcho(): AudioBuffer {
    const { sampleRate } = this.ctx, length = Math.round(sampleRate * REVERB_SECONDS);
    const buffer = this.ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = new Float32Array(length);
      let smooth = 0;
      for (let i = 0; i < length; i++) {
        smooth += ((Math.random() * 2 - 1) - smooth) * 0.12;
        data[i] = smooth * (1 - i / length) ** 3;
      }
      buffer.copyToChannel(data, ch);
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
      osc.connect(env);
      env.connect(place);
      osc.start(at);
      osc.stop(at + seconds + 0.02);
    };
    voice(freq, freq * 2, gain, 0.2);                // 泡
    // 水面を打つ、丸い低音。スマホでは聞こえにくいのに音割れの余裕を使うので、控えめにする
    voice(freq * 0.6, freq * 0.5, gain * 0.25, 0.32);
  }

  /** 画面のフェードと同じ長さで音を消す */
  fadeOut(seconds: number): void {
    const { gain } = this.master, now = this.ctx.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(this.level, now);
    gain.linearRampToValueAtTime(0, now + seconds);
  }
  restore(): void {
    const { gain } = this.master, now = this.ctx.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(this.level, now);
  }
  setVolume(volume: Volume): void {
    this.level = loudness(volume);
    this.restore();
  }
}
