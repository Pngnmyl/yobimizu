import type { SkImageFilter } from "@shopify/react-native-skia";
import { MAX_RIPPLES, WAVE_LENGTH, WAVE_WIDTH, type RippleShape } from "../../core/ripple";
import type { SkiaApi } from "./skiaApi";

// 絵を読む位置をずらすだけで、色や明るさは足さない。波の式はcore/ripple.tsのwaveAtと同じ
const SOURCE = `
uniform shader scene;
uniform float2 origin;                  // 盤面の左上(画素)
uniform float cell;                     // 1マスの大きさ(画素)
uniform float count;                    // 使う波紋の数
uniform float4 ripples[${MAX_RIPPLES}]; // x, y, 半径, 揺れの大きさ(マス単位)
half4 main(float2 at) {
  float2 p = (at - origin) / cell, shift = float2(0.0);
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    if (float(i) >= count) break;       // 無い波紋の計算を省き、電池と発熱を抑える
    float4 r = ripples[i];
    float2 away = p - r.xy;
    float d = length(away), ring = d - r.z;
    // 中心では向きが定まらないので、揺れを0に近づける
    shift += away / max(d, 0.001) * smoothstep(0.0, 0.5, d) * r.w
      * sin(ring * ${(2 * Math.PI / WAVE_LENGTH).toFixed(5)}) * exp(-ring * ring / ${(WAVE_WIDTH ** 2).toFixed(5)});
  }
  return scene.eval(at + shift * cell);
}`;

/** 波紋の形を受け取り、水面越しに見たようにゆがめるフィルターを返す。揺れがなければnull */
export type Water = (shapes: readonly RippleShape[]) => SkImageFilter | null;

export const makeWater = (Skia: SkiaApi, origin: readonly [number, number], cell: number): Water => {
  const effect = Skia.RuntimeEffect.Make(SOURCE);
  if (!effect) return () => null; // 使えない端末でも、波紋なしで遊べるようにする
  return (shapes) => {
    if (shapes.length === 0) return null;
    const used = shapes.slice(-MAX_RIPPLES); // 前の回の波が残っているときは、新しい方を優先する
    const flat = new Array<number>(MAX_RIPPLES * 4).fill(0);
    used.forEach((r, i) => flat.splice(i * 4, 4, r.x, r.y, r.radius, r.height));
    const builder = Skia.RuntimeShaderBuilder(effect);
    builder.setUniform("origin", origin);
    builder.setUniform("cell", [cell]);
    builder.setUniform("count", [used.length]);
    builder.setUniform("ripples", flat);
    return Skia.ImageFilter.MakeRuntimeShader(builder, "scene", null);
  };
};
