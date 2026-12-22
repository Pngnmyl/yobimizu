import Storage from "expo-sqlite/kv-store";

/** 端末内にだけ保存する。読み書きに失敗しても遊べるよう、失敗は「保存なし」として扱う */
export const read = (key: string): string | null => {
  try { return Storage.getItemSync(key); } catch { return null; }
};
export const write = (key: string, value: unknown): void => {
  try { Storage.setItemSync(key, JSON.stringify(value)); } catch (e) { console.warn("保存できませんでした", e); }
};
