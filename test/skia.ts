import CanvasKitInit from "canvaskit-wasm/bin/full/canvaskit";
import type { SkPicture } from "@shopify/react-native-skia";
import type { SkiaApi } from "../src/ui/board/skiaApi";

/** 画面のない環境で、本番と同じ描画の部品を使えるようにする */
export const loadSkia = async (): Promise<SkiaApi> => {
  (globalThis as { CanvasKit?: unknown }).CanvasKit = await CanvasKitInit({});
  const headless = await import("@shopify/react-native-skia") as unknown as { getSkiaExports(): { Skia: SkiaApi } };
  return headless.getSkiaExports().Skia;
};

/** 端末と同じように、画素の密度だけ拡大して絵にする */
export const render = (Skia: SkiaApi, picture: SkPicture, width: number, height: number, density: number) => {
  const surface = Skia.Surface.Make(Math.round(width * density), Math.round(height * density))!;
  const canvas = surface.getCanvas();
  canvas.scale(density, density);
  canvas.drawPicture(picture);
  const image = surface.makeImageSnapshot();
  return { image, pixels: image.readPixels() as Uint8Array, stride: image.width() };
};
