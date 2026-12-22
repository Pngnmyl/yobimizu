/** 保存が禁じられた画面でも動くよう、失敗は「保存なし」として扱う */
export const read = (key: string): string | null => {
  try { return localStorage.getItem(key); } catch { return null; }
};
export const write = (key: string, value: unknown): void => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* その場では使えるので、続ける */ }
};
