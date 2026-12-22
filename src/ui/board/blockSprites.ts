import { TileMode, type SkCanvas, type SkImage } from "@shopify/react-native-skia";
import { COLORS, type Color } from "../../core/board";
import { PALETTE } from "./palette";
import type { SkiaApi } from "./skiaApi";

export type BlockSprites = Readonly<Record<Color, SkImage>>;

const drawBlock = (Skia: SkiaApi, canvas: SkCanvas, size: number, color: Color): void => {
  const { base, light, dark } = PALETTE[color];
  const gap = size * 0.04, w = size - gap * 2, r = size * 0.22;
  const paint = Skia.Paint();
  paint.setAntiAlias(true);

  paint.setColor(Skia.Color(dark));
  canvas.drawRRect({ rect: { x: gap, y: gap, width: w, height: w }, rx: r, ry: r }, paint);

  paint.setColor(Skia.Color("white")); // 影の色の不透明度が、上に重ねる色へ残らないようにする
  paint.setShader(Skia.Shader.MakeLinearGradient(
    { x: 0, y: gap }, { x: 0, y: size }, [light, base, base].map((c) => Skia.Color(c)), [0, 0.35, 1], TileMode.Clamp,
  ));
  canvas.drawRRect({ rect: { x: gap, y: gap, width: w, height: w * 0.92 }, rx: r, ry: r }, paint);

  // プチプチらしい、ぷくっとしたふくらみ
  paint.setShader(Skia.Shader.MakeTwoPointConicalGradient(
    { x: size * 0.4, y: size * 0.34 }, size * 0.02, { x: size * 0.5, y: size * 0.48 }, size * 0.34,
    ["rgba(255,255,255,0.85)", light, base].map((c) => Skia.Color(c)), [0, 0.25, 1], TileMode.Clamp,
  ));
  canvas.drawCircle(size / 2, size * 0.48, size * 0.31, paint);
};

/** 毎フレーム描き直すと重いので、ブロックは色ごとに1度だけ絵にしておく。sizeは画素数 */
export const makeBlockSprites = (Skia: SkiaApi, size: number): BlockSprites => {
  const make = (color: Color): SkImage => {
    const surface = Skia.Surface.Make(size, size);
    if (!surface) throw new Error("ブロックの絵を作れませんでした");
    drawBlock(Skia, surface.getCanvas(), size, color);
    return surface.makeImageSnapshot();
  };
  return Object.fromEntries(COLORS.map((c) => [c, make(c)])) as Record<Color, SkImage>;
};
