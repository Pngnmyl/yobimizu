import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { selectedApp } from "../core/destinations";
import { BoardView } from "./board/BoardView";
import { BottomBar } from "./BottomBar";
import { DestinationSheet } from "./DestinationSheet";
import { useSound } from "./feedback/useSound";
import { SettingsSheet } from "./SettingsSheet";
import { theme } from "./theme";
import { useDeparture } from "./useDeparture";
import { useDestinations } from "./useDestinations";
import { useSettings } from "./useSettings";
import { Veil } from "./Veil";

/** トップ画面。開いてすぐ遊べて、下のボタンでいつでも学習へ移れる */
export const HomeScreen = () => {
  const insets = useSafeAreaInsets();
  const [destinations, setDestinations] = useDestinations();
  const [settings, changeSettings] = useSettings();
  const [sheet, setSheet] = useState<"apps" | "settings" | null>(null);
  const { departure, go, arrive, back } = useDeparture();
  const sound = useSound(departure.phase !== "playing", settings.fadeSeconds);

  const close = () => setSheet(null);
  const onGo = () => {
    const to = selectedApp(destinations);
    if (to) go(to); else setSheet("apps");
  };
  return (
    <View style={styles.screen}>
      <View style={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}>
        <BoardView settings={settings} sound={sound} />
        <BottomBar destinations={destinations} onGo={onGo} onPick={() => setSheet("apps")} onAdjust={() => setSheet("settings")} />
      </View>
      {sheet === "apps" && <DestinationSheet destinations={destinations} onChange={setDestinations} onClose={close} />}
      {sheet === "settings" && <SettingsSheet settings={settings} onChange={changeSettings} onClose={close} />}
      {departure.phase !== "playing" && (
        <Veil departure={departure} fadeMs={settings.fadeSeconds * 1000} onFaded={arrive} onChooseAgain={() => { back(); setSheet("apps"); }} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  content: { flex: 1, gap: 12 },
});
