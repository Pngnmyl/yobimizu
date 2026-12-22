import { describe, expect, it } from "vitest";
import { PLAYING, depart, type Departure } from "../src/core/departure";

const to = { id: "com.ichi2.anki", name: "Anki" };
const run = (...events: Parameters<typeof depart>[1][]): Departure => events.reduce(depart, PLAYING);

describe("遊びから行き先へ移る流れ", () => {
  it("ボタンを押すとフェードが始まり、終わって開けたら移り終える", () => {
    expect(run({ type: "go", to })).toEqual({ phase: "fading", to });
    expect(run({ type: "go", to }, { type: "faded" }, { type: "opened" })).toEqual({ phase: "left", to });
  });
  it("フェード中にもう一度押しても、行き先は変わらない", () =>
    expect(run({ type: "go", to }, { type: "go", to: { id: "x", name: "x" } })).toEqual({ phase: "fading", to }));
  it("開けなかったら、どのアプリかを示せる状態になる", () =>
    expect(run({ type: "go", to }, { type: "faded" }, { type: "failed" })).toEqual({ phase: "failed", to }));
  it("行き先から戻ってきたら、また遊べる", () =>
    expect(run({ type: "go", to }, { type: "faded" }, { type: "opened" }, { type: "returned" })).toEqual(PLAYING));
  it("開けなかった画面を閉じると、また遊べる", () =>
    expect(run({ type: "go", to }, { type: "faded" }, { type: "failed" }, { type: "returned" })).toEqual(PLAYING));
  it("フェード中にホームへ戻ったら取りやめる(裏から急に別のアプリを開かない)", () =>
    expect(run({ type: "go", to }, { type: "hidden" })).toEqual(PLAYING));
  it("取りやめた後に届いた「開けた」「開けなかった」は無視する", () => {
    expect(run({ type: "opened" })).toEqual(PLAYING);
    expect(run({ type: "failed" })).toEqual(PLAYING);
  });
  it("行き先を開いている最中に隠れても、幕は下りたまま(知らせの前後が入れ替わってもちらつかない)", () => {
    expect(run({ type: "go", to }, { type: "faded" }, { type: "hidden" }).phase).toBe("opening");
    expect(run({ type: "go", to }, { type: "faded" }, { type: "hidden" }, { type: "opened" }).phase).toBe("left");
  });
  it("行き先へ移って隠れるのは、取りやめではない", () =>
    expect(run({ type: "go", to }, { type: "faded" }, { type: "opened" }, { type: "hidden" }).phase).toBe("left"));
  it("取りやめた後にフェードが終わっても、行き先を開く段階へは進まない", () =>
    expect(run({ type: "go", to }, { type: "hidden" }, { type: "faded" })).toEqual(PLAYING));
});

describe("行き先を開いても、このアプリが見えたままのとき(分割画面など)", () => {
  const stayed = run({ type: "go", to }, { type: "faded" }, { type: "opened" }, { type: "stayed" });
  it("戻るボタンを示せる状態になり、閉じるとまた遊べる", () => {
    expect(stayed).toEqual({ phase: "stayed", to });
    expect(depart(stayed, { type: "returned" })).toEqual(PLAYING);
  });
  it("移り終えたとき以外は、見えていても何も変えない", () => {
    expect(run({ type: "stayed" })).toEqual(PLAYING);
    expect(run({ type: "go", to }, { type: "stayed" }).phase).toBe("fading");
    expect(run({ type: "go", to }, { type: "faded" }, { type: "failed" }, { type: "stayed" }).phase).toBe("failed");
  });
});
