import { NativeModule, requireNativeModule } from "expo";

declare class GameVibrationModule extends NativeModule {
  /** 指定したミリ秒だけ、端末で出せる一番強い振動を鳴らす */
  vibrate(ms: number): void;
}

export default requireNativeModule<GameVibrationModule>("GameVibration");
