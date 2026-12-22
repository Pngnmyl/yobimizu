import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { selectedApp } from "../core/destinations";
import { BottomBar } from "./BottomBar";
import { DestinationSheet } from "./DestinationSheet";
import { theme } from "./theme";
import { useDeparture } from "./useDeparture";
import { useDestinations } from "./useDestinations";
import { Veil } from "./Veil";

// 組み立てのたびに増える番号。スマホに入っているのがどの版かを見分けるために出す
const BUILD_NUMBER = process.env.EXPO_PUBLIC_BUILD_NUMBER ?? "手元";

/** トップ画面。段階4で、中央の仮の表示をブロックの盤面に置き換える */
export const HomeScreen = () => {
  const insets = useSafeAreaInsets();
  const [destinations, setDestinations] = useDestinations();
  const [picking, setPicking] = useState(false);
  const { departure, go, arrive, back } = useDeparture();

  const onGo = () => {
    const to = selectedApp(destinations);
    if (to) go(to); else setPicking(true);
  };
  return (
    <View style={styles.screen}>
      <View style={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.board}>
          <Text style={styles.title}>よびみず</Text>
          <Text style={styles.build}>組み立て番号 {BUILD_NUMBER}</Text>
        </View>
        <BottomBar destinations={destinations} onGo={onGo} onPick={() => setPicking(true)} />
      </View>
      {picking && <DestinationSheet destinations={destinations} onChange={setDestinations} onClose={() => setPicking(false)} />}
      {departure.phase !== "playing" && (
        <Veil departure={departure} onFaded={arrive} onChooseAgain={() => { back(); setPicking(true); }} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  content: { flex: 1, paddingHorizontal: 16 },
  board: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  title: { color: theme.text, fontSize: 36, fontWeight: "700" },
  build: { color: theme.quiet, fontSize: 16 },
});
