import { useCallback, useEffect, useReducer } from "react";
import { AppState } from "react-native";
import AppLauncher from "../../modules/app-launcher";
import { PLAYING, depart, type Departure } from "../core/departure";
import type { Destination } from "../core/destinations";

export interface DepartureControls {
  departure: Departure;
  go(to: Destination): void;
  /** フェードが終わったときに呼ぶ。ここで行き先を開く */
  arrive(to: Destination): void;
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
  const arrive = useCallback((to: Destination) => {
    send({ type: "faded" });
    AppLauncher.open(to.id).then(
      (opened) => send({ type: opened ? "opened" : "failed" }),
      () => send({ type: "failed" }),
    );
  }, []);
  return { departure, go, arrive, back };
};
