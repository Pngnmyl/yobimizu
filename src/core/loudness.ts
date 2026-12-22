import type { Volume } from "./settings";

// 小は試作と同じ大きさ。1段で2倍(+6デシベル)にすると、耳で違いがはっきり分かる
const LEVEL: Record<Volume, number> = { small: 0.92, medium: 1.84, large: 3.68, max: 7.36 };
export const loudness = (volume: Volume): number => LEVEL[volume];

const KNEE = 0.6;      // ここまでの音には手を加えない
const CEILING = 0.98;  // 1を超えると音が割れるので、その手前で止める

/** 大きな音の先だけをなめらかに丸める。水滴が重なった一瞬だけに効く */
export const softLimit = (v: number): number => {
  const size = Math.abs(v);
  if (size <= KNEE) return v;
  const room = CEILING - KNEE;
  return Math.sign(v) * (KNEE + room * Math.tanh((size - KNEE) / room));
};

/** 丸めの表が受け持つ大きさの範囲。「最大」で6滴重なっても3ほどなので、少し余裕を持たせる */
export const LIMIT_RANGE = 4;
const CURVE_POINTS = 4097; // 奇数にして、無音がちょうど0になるようにする

/** 音の部品に渡す丸めの表。入力は1/LIMIT_RANGEに縮めてから渡す */
export const limitCurve = (): Float32Array<ArrayBuffer> => {
  const curve = new Float32Array(CURVE_POINTS), middle = (CURVE_POINTS - 1) / 2;
  for (let i = 0; i < CURVE_POINTS; i++) curve[i] = softLimit(((i - middle) / middle) * LIMIT_RANGE);
  return curve;
};
