import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { Sound } from "./Sound";

/** 音を、画面のフェードとアプリの出入りに合わせる */
export const useSound = (leaving: boolean, fadeSeconds: number): Sound => {
  const [sound] = useState(() => new Sound());

  useEffect(() => {
    sound.wake();
    const watch = AppState.addEventListener("change", (state) => {
      if (state === "active") sound.wake();
      if (state === "background") sound.sleep();
    });
    return () => { watch.remove(); sound.sleep(); };
  }, [sound]);

  useEffect(() => {
    if (!leaving) return;
    sound.fadeOut(fadeSeconds);
    return () => sound.restore(); // 戻ったときや、取りやめたとき
  }, [sound, leaving, fadeSeconds]);
  return sound;
};
