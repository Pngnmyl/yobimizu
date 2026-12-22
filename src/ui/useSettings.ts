import { useCallback, useEffect, useMemo, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { defaultSettings, savedChanges, type Settings } from "../core/settings";
import { read, write } from "./storage";

const KEY = "settings";

/** 変えた項目だけを保存する。触っていない波紋の設定は、端末の「アニメーションを減らす」に従い続ける */
export const useSettings = (): [Settings, (change: Partial<Settings>) => void] => {
  const [changes, setChanges] = useState(() => savedChanges(read(KEY)));
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion, () => undefined);
    const watch = AccessibilityInfo.addEventListener("reduceMotionChanged", setReducedMotion);
    return () => watch.remove();
  }, []);

  const settings = useMemo(() => ({ ...defaultSettings(reducedMotion), ...changes }), [reducedMotion, changes]);
  const change = useCallback((next: Partial<Settings>) => {
    const all = { ...changes, ...next };
    setChanges(all);
    write(KEY, all);
  }, [changes]);
  return [settings, change];
};
