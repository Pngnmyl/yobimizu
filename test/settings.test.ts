import { describe, expect, it } from "vitest";
import { defaultSettings, restoreSettings } from "../src/core/settings";

describe("波紋の表示", () => {
  it("初めは端末の設定に従う", () => {
    expect(defaultSettings(false).ripple).toBe(true);
    expect(defaultSettings(true).ripple).toBe(false);
  });
  it("アプリで選んだ内容は、端末の設定より優先する", () => {
    expect(restoreSettings('{"ripple":true}', defaultSettings(true)).ripple).toBe(true);
    expect(restoreSettings('{"ripple":false}', defaultSettings(false)).ripple).toBe(false);
  });
});

describe("設定の復元", () => {
  const base = defaultSettings(false);
  it.each([[null], ["壊れた文字列"], ["null"], ["[1]"]])("読めない内容(%s)なら初期値を使う", (raw) =>
    expect(restoreSettings(raw, base)).toEqual(base));
  it("値がおかしい項目と、知らない項目だけを捨てる", () => {
    const raw = JSON.stringify({ effect: "huge", night: "night", fadeSeconds: "3", slideSeconds: 0.5, scale: "doremi" });
    expect(restoreSettings(raw, base)).toEqual({ ...base, night: "night", slideSeconds: 0.5 });
  });
});
