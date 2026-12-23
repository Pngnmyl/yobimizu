/** id: 端末がアプリを見分ける識別名。名前は同じことがあるので、区別にはidを使う */
export interface Destination { readonly id: string; readonly name: string }

/** フェードの後に開くアプリの一覧と、いま選んでいるもののid */
export interface Destinations { readonly apps: readonly Destination[]; readonly selected: string | null }

export const EMPTY: Destinations = { apps: [], selected: null };

export const selectedApp = (d: Destinations): Destination | null => d.apps.find((a) => a.id === d.selected) ?? null;

export const selectApp = (d: Destinations, id: string): Destinations =>
  d.apps.some((a) => a.id === id) ? { ...d, selected: id } : d;

/** 登録したものをすぐ使えるよう、そのまま選択もする */
export const addApp = (d: Destinations, app: Destination): Destinations => ({
  apps: d.apps.some((a) => a.id === app.id) ? d.apps.map((a) => (a.id === app.id ? app : a)) : [...d.apps, app],
  selected: app.id,
});

export const removeApp = (d: Destinations, id: string): Destinations => {
  const apps = d.apps.filter((a) => a.id !== id);
  return { apps, selected: d.selected === id ? apps[0]?.id ?? null : d.selected };
};

/** 指定した順番(先頭が0)へ移す。選択はidで覚えているので、順が変わっても変わらない */
export const moveApp = (d: Destinations, id: string, to: number): Destinations => {
  const from = d.apps.findIndex((a) => a.id === id), slot = Math.min(Math.max(to, 0), d.apps.length - 1);
  const app = d.apps[from];
  if (!app || from === slot) return d;
  const others = d.apps.filter((a) => a.id !== id);
  return { ...d, apps: [...others.slice(0, slot), app, ...others.slice(slot)] };
};

/** 長い名前を省略しても「へ」が残るよう、名前と分けて返す */
export const goLabel = (d: Destinations): { name: string; suffix: string } => {
  const app = selectedApp(d);
  return app ? { name: app.name, suffix: "へ" } : { name: "開くアプリを登録", suffix: "" };
};

const toDestination = (saved: unknown): Destination | null => {
  if (typeof saved === "string") return { id: saved, name: saved }; // 名前だけを保存していた頃の試作の形
  const { id, name } = (saved ?? {}) as Partial<Record<keyof Destination, unknown>>;
  return typeof id === "string" && typeof name === "string" ? { id, name } : null;
};

export const restoreDestinations = (raw: string | null): Destinations => {
  try {
    const saved = JSON.parse(raw ?? "null") as { apps?: unknown; selected?: unknown } | null;
    if (!Array.isArray(saved?.apps)) return EMPTY;
    const apps = saved.apps.map(toDestination).filter((a) => a !== null);
    return { apps, selected: (apps.find((a) => a.id === saved.selected) ?? apps[0])?.id ?? null };
  } catch { return EMPTY; }
};

export const unregistered = (installed: readonly Destination[], d: Destinations): Destination[] =>
  installed.filter((app) => !d.apps.some((a) => a.id === app.id));

/** 全角と半角、大文字と小文字、カタカナとひらがなの違いをなくす */
const plain = (text: string): string =>
  text.normalize("NFKC").toLowerCase().trim().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

export const searchApps = (apps: readonly Destination[], query: string): Destination[] => {
  const wanted = plain(query);
  return apps.filter((a) => plain(a.name).includes(wanted));
};
