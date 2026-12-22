import {
  ClipOp, FilterMode, MipmapMode, type SkCanvas, type SkPicture, type SkRect,
} from "@shopify/react-native-skia";
import { COLS, type Placement } from "../../core/layout";
import type { Sprite } from "../../core/play";
import type { RippleShape } from "../../core/ripple";
import { makeBlockSprites, type BlockSprites } from "./blockSprites";
import type { SkiaApi } from "./skiaApi";
import { makeWater, type Water } from "./water";

const FLOOR = "#07070d"; // ブロックが消えた跡に見える、盤面の底

/**
 * ある瞬間の盤面を1枚の絵にする。
 * ゆがみは画面の画素の細かさで計算しないとぼやけるため、中の計算はすべて画素の単位で行う。
 */
export class BoardPainter {
  private readonly sprites: BlockSprites;
  private readonly water: Water;
  private readonly cell: number;
  private readonly left: number;
  private readonly top: number;
  private readonly board: SkRect;
  private readonly source: SkRect;

  constructor(private readonly Skia: SkiaApi, place: Placement, private readonly density: number) {
    this.cell = place.cell * density;
    this.left = place.left * density;
    this.top = place.top * density;
    this.board = Skia.XYWHRect(this.left, this.top, this.cell * COLS, this.cell * place.rows);
    const size = Math.max(1, Math.round(this.cell));
    this.source = Skia.XYWHRect(0, 0, size, size);
    this.sprites = makeBlockSprites(Skia, size);
    this.water = makeWater(Skia, [this.left, this.top], this.cell);
  }

  paint(sprites: readonly Sprite[], shapes: readonly RippleShape[]): SkPicture {
    const { Skia } = this;
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording();
    canvas.save();
    canvas.scale(1 / this.density, 1 / this.density);

    const filter = this.water(shapes);
    if (filter) {
      const through = Skia.Paint();
      through.setImageFilter(filter);
      canvas.saveLayer(through);
      this.drawBoard(canvas, sprites);
      canvas.restore();
    } else {
      this.drawBoard(canvas, sprites);
    }
    canvas.restore();
    return recorder.finishRecordingAsPicture();
  }

  private drawBoard(canvas: SkCanvas, sprites: readonly Sprite[]): void {
    const { Skia, cell } = this;
    canvas.save(); // 外から入るブロックが枠の外にはみ出さないよう、盤面で切り抜く
    canvas.clipRRect({ rect: this.board, rx: cell * 0.24, ry: cell * 0.24 }, ClipOp.Intersect, true);
    const paint = Skia.Paint();
    paint.setColor(Skia.Color(FLOOR));
    canvas.drawRect(this.board, paint);
    for (const { color, x, y, scale, alpha } of sprites) {
      const size = cell * scale, spread = (size - cell) / 2;
      paint.setAlphaf(alpha);
      canvas.drawImageRectOptions(
        this.sprites[color], this.source,
        Skia.XYWHRect(this.left + x * cell - spread, this.top + y * cell - spread, size, size),
        FilterMode.Linear, MipmapMode.None, paint,
      );
    }
    canvas.restore();
  }
}
