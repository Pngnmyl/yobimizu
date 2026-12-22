import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["test/**/*.test.ts"] },
  resolve: {
    // 描画の部品は端末でしか動かないので、テストでは同じ描き方ができる画面なし版に差し替える
    alias: { "@shopify/react-native-skia": "@shopify/react-native-skia/lib/commonjs/headless/index.js" },
  },
});
