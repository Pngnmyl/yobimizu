import { useCallback, useEffect, useReducer } from "react";
import { AppState } from "react-native";
import AppLauncher from "../../modules/app-launcher";
import { PLAYING, depart, type Departure } from "../core/departure";
import type { Destination } from "../core/destinations";

/** ふつうは1秒もかからず行き先に隠れる。それより十分長く待って、見えたままだと判断する */
const STAYED_MS = 2000;

export interface DepartureControls {
  departure: Departure;
  go(to: Destination): void;
  /** フェードが終わったときに呼ぶ */
  arrive(): void;
  back(): void;
}

/** 遊び→フェード→行き先→戻る、の流れを端末の動きにつなぐ */
export const useDeparture = (): DepartureControls => {
  const [departure, send] = useReducer(depart, PLAYING);

  useEffect(() => {
    const watch = AppState.addEventListener("change", (state) => {
      if (state === "background") send({ type: "hidden" });
      if (state === "active") send({ type: "returned" });
    });
    return () => watch.remove();
  }, []);

  const go = useCallback((to: Destination) => send({ type: "go", to }), []);
  const back = useCallback(() => send({ type: "returned" }), []);
  const arrive = useCallback(() => send({ type: "faded" }), []);

  // 取りやめた後にフェードの終わりが届いても開かないよう、段階が進んだことを確かめてから開く
  useEffect(() => {
    if (departure.phase !== "opening") return;
    AppLauncher.open(departure.to.id).then(
      (opened) => send({ type: opened ? "opened" : "failed" }),
      () => send({ type: "failed" }),
    );
  }, [departure]);

  // 分割画面では、行き先が開いてもこのアプリは隠れず、戻った合図も来ない。幕に閉じ込めないようにする
  useEffect(() => {
    if (departure.phase !== "left") return;
    const timer = setTimeout(() => { if (AppState.currentState === "active") send({ type: "stayed" }); }, STAYED_MS);
    return () => clearTimeout(timer);
  }, [departure]);
  return { departure, go, arrive, back };
};
