import { goLabel, selectedApp } from "../src/core/destinations";
import { fadeProgress } from "../src/core/fade";
import { DAY_FADE, fadeColor } from "../src/core/night";
import { createAppList } from "./ui/appList";
import { Sound } from "./ui/feedback";
import { Game } from "./ui/game";
import { createPopup } from "./ui/popup";
import { bindSettings, loadSettings } from "./ui/settings";

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const start = (): void => {
  const settings = loadSettings();
  const sound = new Sound();
  const canvas = el<HTMLCanvasElement>("board");
  const veil = el("veil"), arrived = el("arrived"), go = el("go"), stage = el("stage");
  let fadeStartedAt: number | null = null;

  bindSettings(el<HTMLFormElement>("panel"), settings);
  const tunePopup = createPopup(el("panel"), el("tune"));
  const appsPopup = createPopup(el("apps"), el("pick"));
  const appList = createAppList(
    el("app-list"), el<HTMLFormElement>("app-form"),
    (d) => { const { name, suffix } = goLabel(d); el("go-name").textContent = name; el("go-suffix").textContent = suffix; }, () => appsPopup.show(false),
  );

  go.addEventListener("click", () => {
    if (fadeStartedAt !== null) return;
    const destination = selectedApp(appList.current());
    if (destination === null) { appsPopup.show(true); el("appName").focus(); return; }

    tunePopup.show(false); appsPopup.show(false);
    el("arrived-text").textContent = `ここで「${destination.name}」が開きます。`;
    const color = fadeColor(settings.night, new Date().getHours());
    veil.style.background = color;
    veil.style.color = color === DAY_FADE ? "#14141c" : "#e6ecff";
    veil.style.opacity = "0";
    veil.hidden = false; arrived.hidden = true; stage.inert = true;
    sound.fadeOut(settings.fadeSeconds);
    fadeStartedAt = performance.now();
  });
  el("again").addEventListener("click", () => {
    veil.hidden = true; stage.inert = false; fadeStartedAt = null; sound.restore(); go.focus({ preventScroll: true });
  });

  const game = new Game(canvas, settings, sound);
  const frame = (now: number): void => {
    if (arrived.hidden || fadeStartedAt === null) game.frame(now);
    if (fadeStartedAt !== null) {
      const p = fadeProgress(now - fadeStartedAt, settings.fadeSeconds * 1000);
      veil.style.opacity = String(p);
      if (p === 1) arrived.hidden = false; // 本番では、ここで行き先のアプリを開く
    }
    requestAnimationFrame(frame);
  };
  new ResizeObserver(() => game.resize()).observe(canvas);
  requestAnimationFrame(frame);
};

start();
