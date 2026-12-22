import {
  FilterMode, TileMode, type SkCanvas, type SkPaint, type SkPictureRecorder, type SkRuntimeEffect,
} from "@shopify/react-native-skia";
import type { SkiaApi } from "../src/ui/board/skiaApi";

/** 画面なし版で代わりに使う、フィルターの中身 */
interface FakeFilter { readonly effect: SkRuntimeEffect; readonly values: ReadonlyMap<string, readonly number[]> }

/**
 * 「絵全体をシェーダーに通すフィルター」は端末にしかない。
 * テストでも本番のシェーダーをそのまま動かせるよう、同じ結果になる別の描き方で補う。
 * フィルターの指定された層を別の絵に描き、それをシェーダーに読ませる。
 */
export const withWaterFilter = (Skia: SkiaApi, area: number): SkiaApi => {
  const filters = new WeakMap<object, FakeFilter>();

  const uniforms = ({ effect, values }: FakeFilter): number[] => {
    const flat = new Array<number>(effect.getUniformFloatCount()).fill(0);
    for (let i = 0; i < effect.getUniformCount(); i++) {
      const value = values.get(effect.getUniformName(i));
      if (!value) throw new Error(`${effect.getUniformName(i)} が渡されていません`);
      flat.splice(effect.getUniform(i).slot, value.length, ...value);
    }
    return flat;
  };

  /** saveLayerからrestoreまでを別の絵に描かせるカンバス */
  const layered = (base: SkCanvas): SkCanvas => {
    let target = base, depth = 0;
    let layer: { recorder: SkPictureRecorder; filter: FakeFilter } | null = null;
    const special: Record<string, (...args: never[]) => unknown> = {
      save: () => { depth++; return target.save(); },
      saveLayer: (paint: SkPaint) => {
        const recorder = Skia.PictureRecorder();
        layer = { recorder, filter: filters.get(paint)! };
        target = recorder.beginRecording(Skia.XYWHRect(0, 0, area, area));
        depth = 0;
      },
      restore: () => {
        if (!layer || depth > 0) { depth--; target.restore(); return; }
        const scene = layer.recorder.finishRecordingAsPicture().makeShader(
          TileMode.Decal, TileMode.Decal, FilterMode.Linear, undefined, Skia.XYWHRect(0, 0, area, area),
        );
        const paint = Skia.Paint();
        paint.setShader(layer.filter.effect.makeShaderWithChildren(uniforms(layer.filter), [scene]));
        layer = null; target = base;
        base.drawRect(Skia.XYWHRect(0, 0, area, area), paint);
      },
    };
    return new Proxy(base, {
      get: (_, key: string) => special[key] ?? ((...args: unknown[]) => (target as unknown as Record<string, (...a: unknown[]) => unknown>)[key]!(...args)),
    });
  };

  const replaced: Partial<Record<keyof SkiaApi, unknown>> = {
    RuntimeShaderBuilder: (effect: SkRuntimeEffect) => {
      const values = new Map<string, readonly number[]>();
      return { effect, values, setUniform: (name: string, value: readonly number[]) => { values.set(name, value); } };
    },
    ImageFilter: { MakeRuntimeShader: (builder: FakeFilter) => builder },
    Paint: () => {
      const paint = Skia.Paint();
      paint.setImageFilter = (filter) => { filters.set(paint, filter as unknown as FakeFilter); };
      return paint;
    },
    PictureRecorder: () => {
      const recorder = Skia.PictureRecorder();
      return {
        beginRecording: () => layered(recorder.beginRecording()),
        finishRecordingAsPicture: () => recorder.finishRecordingAsPicture(),
      };
    },
  };
  return new Proxy(Skia, { get: (all, key: keyof SkiaApi) => replaced[key] ?? all[key] });
};
