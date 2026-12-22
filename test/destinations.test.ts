import { describe, expect, it } from "vitest";
import { EMPTY, addApp, goLabel, removeApp, restoreDestinations, selectApp, selectedApp } from "../src/core/destinations";

const two = addApp(addApp(EMPTY, "Anki"), "Duolingo");

describe("行き先の登録", () => {
  it("登録した順に並び、いま登録したものが選ばれる", () => {
    expect(two.apps).toEqual(["Anki", "Duolingo"]);
    expect(selectedApp(two)).toBe("Duolingo");
  });
  it("前後の空白は除き、空の名前は登録しない", () => {
    expect(addApp(EMPTY, "  Anki ").apps).toEqual(["Anki"]);
    expect(addApp(two, "  ")).toBe(two);
  });
  it("同じ名前は増やさず、それを選ぶ", () => {
    const again = addApp(two, "Anki");
    expect(again.apps).toHaveLength(2);
    expect(selectedApp(again)).toBe("Anki");
  });
});

describe("行き先の選択と削除", () => {
  it("選び直せる。登録のない名前は無視する", () => {
    expect(selectedApp(selectApp(two, "Anki"))).toBe("Anki");
    expect(selectApp(two, "なし")).toBe(two);
  });
  it("選択中のものを消すと、残りの先頭が選ばれる", () => expect(selectedApp(removeApp(two, "Duolingo"))).toBe("Anki"));
  it("ほかのものを消しても、選択は変わらない", () => expect(selectedApp(removeApp(two, "Anki"))).toBe("Duolingo"));
  it("全部消すと、選択もなくなる", () => expect(selectedApp(removeApp(addApp(EMPTY, "Anki"), "Anki"))).toBeNull());
});

describe("移動ボタンの文字", () => {
  it("選んだアプリの名前が入る", () => expect(goLabel(two)).toEqual({ name: "Duolingo", suffix: "へ" }));
  it("未登録なら、登録を促す", () => expect(goLabel(EMPTY)).toEqual({ name: "開くアプリを登録", suffix: "" }));
});

describe("保存した行き先の復元", () => {
  it("登録と選択がそのまま戻る", () => expect(restoreDestinations(JSON.stringify(two))).toEqual(two));
  it.each([[null], ["壊れた文字列"], ["null"], ['{"apps":3}']])("読めない内容(%s)なら、未登録に戻す", (raw) =>
    expect(restoreDestinations(raw)).toEqual(EMPTY));
  it("選択が登録にない名前なら、先頭を選ぶ", () =>
    expect(selectedApp(restoreDestinations('{"apps":["Anki",5],"selected":"消えたアプリ"}'))).toBe("Anki"));
});
