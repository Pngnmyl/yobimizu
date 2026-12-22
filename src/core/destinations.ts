/** フェードの後に開くアプリの一覧と、いま選んでいるもの */
export interface Destinations { readonly apps: readonly string[]; readonly selected: string | null }

export const EMPTY: Destinations = { apps: [], selected: null };

export const selectedApp = (d: Destinations): string | null => d.selected;

export const selectApp = (d: Destinations, name: string): Destinations =>
  d.apps.includes(name) ? { ...d, selected: name } : d;

/** 登録したものをすぐ使えるよう、そのまま選択もする */
export const addApp = (d: Destinations, input: string): Destinations => {
  const name = input.trim();
  if (!name) return d;
  return { apps: d.apps.includes(name) ? d.apps : [...d.apps, name], selected: name };
};

export const removeApp = (d: Destinations, name: string): Destinations => {
  const apps = d.apps.filter((a) => a !== name);
  return { apps, selected: d.selected === name ? apps[0] ?? null : d.selected };
};

/** 長い名前を省略しても「へ」が残るよう、名前と分けて返す */
export const goLabel = (d: Destinations): { name: string; suffix: string } =>
  d.selected === null ? { name: "開くアプリを登録", suffix: "" } : { name: d.selected, suffix: "へ" };

export const restoreDestinations = (raw: string | null): Destinations => {
  try {
    const saved = JSON.parse(raw ?? "null") as { apps?: unknown; selected?: unknown } | null;
    if (!Array.isArray(saved?.apps)) return EMPTY;
    const apps = saved.apps.filter((a): a is string => typeof a === "string");
    return { apps, selected: apps.find((a) => a === saved.selected) ?? apps[0] ?? null };
  } catch { return EMPTY; }
};
