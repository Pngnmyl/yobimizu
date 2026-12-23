import { describe, expect, it } from "vitest";
import {
  EMPTY, addApp, goLabel, moveApp, removeApp, restoreDestinations, searchApps, selectApp, selectedApp, unregistered,
  type Destination,
} from "../src/core/destinations";

const anki: Destination = { id: "com.ichi2.anki", name: "Anki" };
const duo: Destination = { id: "com.duolingo", name: "Duolingo" };
const two = addApp(addApp(EMPTY, anki), duo);

describe("行き先の登録", () => {
  it("登録した順に並び、いま登録したものが選ばれる", () => {
    expect(two.apps).toEqual([anki, duo]);
    expect(selectedApp(two)).toEqual(duo);
  });
  it("同じアプリは増やさず、それを選ぶ。名前が変わっていれば新しくする", () => {
    const again = addApp(two, { ...anki, name: "AnkiDroid" });
    expect(again.apps).toHaveLength(2);
    expect(selectedApp(again)?.name).toBe("AnkiDroid");
  });
  it("名前が同じでも、識別名が違えば別のアプリとして扱う", () =>
    expect(addApp(two, { id: "other", name: "Anki" }).apps).toHaveLength(3));
});

describe("行き先の選択と削除", () => {
  it("選び直せる。登録のないものは無視する", () => {
    expect(selectedApp(selectApp(two, anki.id))).toEqual(anki);
    expect(selectApp(two, "なし")).toBe(two);
  });
  it("選択中のものを消すと、残りの先頭が選ばれる", () => expect(selectedApp(removeApp(two, duo.id))).toEqual(anki));
  it("ほかのものを消しても、選択は変わらない", () => expect(selectedApp(removeApp(two, anki.id))).toEqual(duo));
  it("全部消すと、選択もなくなる", () => expect(selectedApp(removeApp(addApp(EMPTY, anki), anki.id))).toBeNull());
});

describe("行き先の並び替え", () => {
  const word: Destination = { id: "w", name: "Word" };
  const three = addApp(two, word);
  const order = (d: typeof three) => d.apps.map((a) => a.id);
  it("上か下の隣と入れ替わり、ほかの順は変わらない", () => {
    expect(order(moveApp(three, word.id, "up"))).toEqual([anki.id, word.id, duo.id]);
    expect(order(moveApp(three, anki.id, "down"))).toEqual([duo.id, anki.id, word.id]);
  });
  it("続けて動かせば、端から端まで移せる", () =>
    expect(order(moveApp(moveApp(three, word.id, "up"), word.id, "up"))).toEqual([word.id, anki.id, duo.id]));
  it("並びが変わっても、選んでいるアプリは変わらない", () => {
    expect(selectedApp(moveApp(three, word.id, "up"))).toEqual(word);
    expect(selectedApp(moveApp(three, anki.id, "down"))).toEqual(word);
  });
  it("端より先へは動かず、登録のないものは無視する", () => {
    expect(moveApp(three, anki.id, "up")).toBe(three);
    expect(moveApp(three, word.id, "down")).toBe(three);
    expect(moveApp(three, "なし", "up")).toBe(three);
  });
  it("変えた順は、保存して読み戻しても同じ", () => {
    const moved = moveApp(three, word.id, "up");
    expect(restoreDestinations(JSON.stringify(moved))).toEqual(moved);
  });
});

describe("移動ボタンの文字", () => {
  it("選んだアプリの名前が入る", () => expect(goLabel(two)).toEqual({ name: "Duolingo", suffix: "へ" }));
  it("未登録なら、登録を促す", () => expect(goLabel(EMPTY)).toEqual({ name: "開くアプリを登録", suffix: "" }));
});

describe("保存した行き先の復元", () => {
  it("登録と選択がそのまま戻る", () => expect(restoreDestinations(JSON.stringify(two))).toEqual(two));
  it.each([[null], ["壊れた文字列"], ["null"], ['{"apps":3}']])("読めない内容(%s)なら、未登録に戻す", (raw) =>
    expect(restoreDestinations(raw)).toEqual(EMPTY));
  it("おかしな項目だけを捨て、選択が登録になければ先頭を選ぶ", () => {
    const raw = JSON.stringify({ apps: [anki, 5, { id: "名前なし" }], selected: "消えたアプリ" });
    expect(restoreDestinations(raw)).toEqual({ apps: [anki], selected: anki.id });
  });
  it("名前だけを保存していた頃の試作の内容も読める", () =>
    expect(restoreDestinations('{"apps":["Anki"],"selected":"Anki"}'))
      .toEqual({ apps: [{ id: "Anki", name: "Anki" }], selected: "Anki" }));
});

describe("端末のアプリから探す", () => {
  const installed = [anki, duo, { id: "k", name: "カレンダー" }, { id: "w", name: "Ｗｏｒｄ" }];
  it("登録済みのものは出さない", () => expect(unregistered(installed, two).map((a) => a.id)).toEqual(["k", "w"]));
  it.each([["anki", anki.id], ["DUO", duo.id], ["かれん", "k"], ["word", "w"], [" anki ", anki.id]])(
    "大文字、かな、全角の違いを気にせず探せる(%s)", (query, id) =>
      expect(searchApps(installed, query).map((a) => a.id)).toEqual([id]));
  it("何も入れなければ全部出す", () => expect(searchApps(installed, "  ")).toHaveLength(4));
});
