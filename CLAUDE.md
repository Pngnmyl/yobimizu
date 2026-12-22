# よびみず

作業の前に `docs/requirements.md`(要件の正本)と `docs/decisions.md`(判断の理由)を読む。

- 進め方で気をつける点が見つかったら、作業を続ける前に知らせる。
- テストを先に書き、失敗を確かめてから実装する。
- ルールと計算は `src/core` に置き、画面、音、端末の機能に依存させない。
- TypeScriptで書く。ファイルは役割ごとに小さく分け、コメントは日本語で「なぜそうするか」を書く。
- 要件や判断が変わったら、同じ変更の中で文書も直す。
- ExpoとReact Nativeは版ごとの違いが大きい。`package.json` の版に合う公式資料(`https://docs.expo.dev/versions/v<版>.0.0/`)を確かめてから書く。
- 終える前に `npm test` と `npm run typecheck` を通す。
