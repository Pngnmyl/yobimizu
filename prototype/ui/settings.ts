import { defaultSettings, restoreSettings, type Settings } from "../../src/core/settings";
import { read, write } from "./storage";

const KEY = "entry-proto-settings";
const CHOICES = ["effect", "night"] as const;
const SLIDERS = ["slideSeconds", "fadeSeconds"] as const;
const SWITCHES = ["ripple", "sound", "vibration"] as const;

export const loadSettings = (): Settings => {
  const defaults = defaultSettings(matchMedia("(prefers-reduced-motion: reduce)").matches);
  return restoreSettings(read(KEY), defaults);
};

/** 調整パネルの入力欄とSettingsを結びつける。変更はその場で反映し、次に開くときのために覚えておく */
export const bindSettings = (form: HTMLFormElement, settings: Settings): void => {
  const choice = (name: string) => form.elements.namedItem(name) as RadioNodeList;
  const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const showSeconds = () => {
    for (const name of SLIDERS) document.getElementById(`${name}-value`)!.textContent = `${settings[name]}秒`;
  };

  for (const name of CHOICES) choice(name).value = settings[name];
  for (const name of SLIDERS) input(name).value = String(settings[name]);
  for (const name of SWITCHES) input(name).checked = settings[name];
  showSeconds();

  form.addEventListener("input", () => {
    settings.effect = choice("effect").value as Settings["effect"];
    settings.night = choice("night").value as Settings["night"];
    for (const name of SLIDERS) settings[name] = Number(input(name).value);
    for (const name of SWITCHES) settings[name] = input(name).checked;
    showSeconds();
    write(KEY, settings);
  });
  form.addEventListener("submit", (e) => e.preventDefault());
};
