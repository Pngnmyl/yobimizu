import { addApp, removeApp, restoreDestinations, selectApp, type Destinations } from "../../src/core/destinations";
import { read, write } from "./storage";

const KEY = "entry-proto-destinations";

export interface AppList { current(): Destinations }

/** 登録したアプリの一覧を描き、選択・追加・削除を受け付ける */
export const createAppList = (
  list: HTMLElement, form: HTMLFormElement, onChange: (d: Destinations) => void, onPicked: () => void,
): AppList => {
  let state = restoreDestinations(read(KEY));
  const input = form.elements.namedItem("appName") as HTMLInputElement;

  const button = (text: string, onClick: () => void): HTMLButtonElement => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = text; b.addEventListener("click", onClick);
    return b;
  };
  const update = (next: Destinations): void => { state = next; write(KEY, state); render(); };
  const render = (): void => {
    list.replaceChildren(...state.apps.map(({ id, name }) => {
      const row = document.createElement("li");
      const choose = button(name, () => { update(selectApp(state, id)); onPicked(); });
      choose.className = "choose"; choose.setAttribute("aria-pressed", String(id === state.selected));
      const remove = button("削除", () => update(removeApp(state, id)));
      remove.className = "remove"; remove.setAttribute("aria-label", `${name}を削除`);
      row.append(choose, remove);
      return row;
    }));
    onChange(state);
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) { input.focus(); return; }
    input.value = ""; input.blur(); // 登録後はスマホのキーボードを閉じる
    update(addApp(state, { id: name, name })); onPicked(); // ブラウザでは識別名が分からないので、名前で代える
  });
  render();
  return { current: () => state };
};
