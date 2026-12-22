import { Pressable, StyleSheet, Text, View } from "react-native";
import { goLabel, type Destinations } from "../core/destinations";
import { theme } from "./theme";

interface Props { destinations: Destinations; onGo(): void; onPick(): void; onAdjust(): void }

/** いつでも押せる「○○へ」と、その両脇の、行き先を選ぶボタンと調整のボタン */
export const BottomBar = ({ destinations, onGo, onPick, onAdjust }: Props) => {
  const { name, suffix } = goLabel(destinations);
  return (
    <View style={styles.bar}>
      <Pressable style={styles.side} onPress={onPick} accessibilityRole="button" accessibilityLabel="開くアプリを選ぶ">
        <Text style={styles.sideLabel}>アプリ</Text>
      </Pressable>
      <Pressable style={({ pressed }) => [styles.go, pressed && styles.pressed]} onPress={onGo} accessibilityRole="button">
        <Text style={[styles.goLabel, styles.name]} numberOfLines={1}>{name}</Text>
        {suffix !== "" && <Text style={styles.goLabel}>{suffix}</Text>}
      </Pressable>
      <Pressable style={[styles.side, styles.right]} onPress={onAdjust} accessibilityRole="button" accessibilityLabel="波紋・音・振動を調整する">
        <Text style={styles.sideLabel}>調整</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16 },
  side: { width: 56, minHeight: 48, justifyContent: "center" },
  right: { alignItems: "flex-end" },
  sideLabel: { color: theme.quiet, fontSize: 16 },
  go: {
    flex: 1, minHeight: 56, paddingHorizontal: 18, borderRadius: 28, backgroundColor: theme.accent,
    flexDirection: "row", alignItems: "center", justifyContent: "center",
  },
  pressed: { transform: [{ scale: 0.97 }] },
  goLabel: { color: theme.onAccent, fontSize: 17, fontWeight: "800" },
  name: { flexShrink: 1 },
});
