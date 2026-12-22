import type { Skia } from "@shopify/react-native-skia";

/** 描画の部品一式。本番と同じ絵をテストでも描けるよう、直接読み込まずに外から渡す */
export type SkiaApi = typeof Skia;
