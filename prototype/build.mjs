// TypeScriptを1つにまとめ、HTMLへ埋め込む(ブラウザで開くページは1ファイルで完結させる)
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const { outputFiles } = await build({
  entryPoints: [here("main.ts")], bundle: true, format: "esm", target: "es2022", charset: "utf8", write: false,
});
mkdirSync(here("dist"), { recursive: true });
const html = readFileSync(here("index.html"), "utf8").replace("/*SCRIPT*/", () => outputFiles[0].text);
writeFileSync(here("dist/index.html"), html);
