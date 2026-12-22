export interface Popup { show(open: boolean): void }

/** ボタンで開閉し、外側を押すかEscで閉じる小窓 */
export const createPopup = (panel: HTMLElement, toggle: HTMLElement): Popup => {
  const show = (open: boolean) => { panel.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); };
  toggle.addEventListener("click", () => show(panel.hidden === true));
  document.addEventListener("pointerdown", (e) => {
    const target = e.target as Node;
    if (!panel.hidden && !panel.contains(target) && !toggle.contains(target)) show(false);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") show(false); });
  return { show };
};
