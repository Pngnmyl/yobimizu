# よびみず

学習アプリを開く前に少しだけ遊び、その流れのまま学習へ移るためのAndroidアプリ。

ブロックを壊すと盤面が水面のようにゆれ、「○○へ」のボタンを押すと画面がゆっくりフェードして、選んでおいた学習アプリが開く。

- [要件定義書](docs/requirements.md)
- [設計上の判断](docs/decisions.md)

## フォルダ

| 場所 | 内容 |
| --- | --- |
| `src/core` | 画面に依存しないルールと計算。試作と本番で共有する |
| `test` | ルールと、盤面の絵のテスト |
| `src/ui` | アプリの画面と、保存や端末の動きとのつなぎ |
| `modules/app-launcher` | 端末のアプリ一覧を読み、開く部品(Kotlin) |
| `modules/game-vibration` | ブロックが壊れたときの振動を出す部品(Kotlin) |
| `prototype` | ブラウザで動く手触りの試作 |

## コマンド

```bash
npm install
npm test             # ルールと盤面の絵のテスト
npm run typecheck    # 型の確認
npm run prototype    # 試作を prototype/dist/index.html に作る
```

## スマホに入れる

`main` に変更を送ると、GitHub ActionsがAPKを組み立てて [Releases](https://github.com/Pngnmyl/yobimizu/releases/latest) に置く。スマホのブラウザで開き、`yobimizu-番号.apk` をダウンロードして入れる。
