import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { selectedApp } from "../core/destinations";
import { MAX_COMBO } from "../core/combo";
import { planDrops } from "../core/drops";
import { vibrationLength } from "../core/reactions";
import type { Settings } from "../core/settings";
import { BoardView } from "./board/BoardView";
import { BottomBar } from "./BottomBar";
import { DestinationSheet } from "./DestinationSheet";
import { useSound } from "./feedback/useSound";
import { vibrate } from "./feedback/vibrate";
import { SettingsSheet } from "./SettingsSheet";
import { theme } from "./theme";
import { useDeparture } from "./useDeparture";
import { useDestinations } from "./useDestinations";
import { useSettings } from "./useSettings";
import { Veil } from "./Veil";

const SAMPLE = [0.2, 0.8, 0.5]; // 試し聞きの水滴を落とす、左右の位置

/** トップ画面。開いてすぐ遊べて、下のボタンでいつでも学習へ移れる */
export const HomeScreen = () => {
  const insets = useSafeAreaInsets();
  const [destinations, setDestinations] = useDestinations();
  const [settings, changeSettings] = useSettings();
  const [sheet, setSheet] = useState<"apps" | "settings" | null>(null);
  const { departure, go, arrive, back } = useDeparture();
  const leaving = departure.phase !== "playing";
  const sound = useSound(leaving, settings);

  const close = () => setSheet(null);
  /** 音と振動は選んだその場で出し、盤面に戻って確かめる手間を省く */
  const adjust = (change: Partial<Settings>) => {
    changeSettings(change);
    if (change.volume) sound.setVolume(change.volume);
    if (change.volume || change.sound) sound.play(planDrops(SAMPLE, 1, Math.random));
    if (change.vibration) vibrate(vibrationLength(MAX_COMBO));
  };
  const onGo = () => {
    const to = selectedApp(destinations);
    if (to) go(to); else setSheet("apps");
  };
  return (
    <View style={styles.screen}>
      <View style={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}>
        <BoardView settings={settings} sound={sound} resting={leaving} />
        <BottomBar destinations={destinations} onGo={onGo} onPick={() => setSheet("apps")} onAdjust={() => setSheet("settings")} />
      </View>
      {sheet === "apps" && <DestinationSheet destinations={destinations} onChange={setDestinations} onClose={close} />}
      {sheet === "settings" && <SettingsSheet settings={settings} onChange={adjust} onClose={close} />}
      {departure.phase !== "playing" && (
        <Veil departure={departure} fadeMs={settings.fadeSeconds * 1000} onFaded={arrive} onReturn={back} onChooseAgain={() => { back(); setSheet("apps"); }} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  content: { flex: 1, gap: 12 },
});
