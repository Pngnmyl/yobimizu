import { StyleSheet, Switch, Text, View } from "react-native";
import type { Settings } from "../core/settings";
import { Sheet } from "./Sheet";
import { theme } from "./theme";

// 組み立てのたびに増える番号。スマホに入っているのがどの版かを見分けるために出す
const BUILD_NUMBER = process.env.EXPO_PUBLIC_BUILD_NUMBER ?? "手元";

const SWITCHES = [
  { key: "ripple", label: "波紋", note: "スマホのアニメーションを切っていても、オンなら表示します。" },
  { key: "sound", label: "音" },
  { key: "vibration", label: "振動" },
] as const satisfies readonly { key: keyof Settings; label: string; note?: string }[];

interface Props { settings: Settings; onChange(change: Partial<Settings>): void; onClose(): void }

/** 手応えを1つずつ切り替える小窓。開くたびに迷わないよう、項目は3つに絞る */
export const SettingsSheet = ({ settings, onChange, onClose }: Props) => (
  <Sheet title="調整" onClose={onClose}>
    {SWITCHES.map(({ key, label, ...rest }) => (
      <View key={key} style={styles.row}>
        <View style={styles.words}>
          <Text style={styles.label}>{label}</Text>
          {"note" in rest && <Text style={styles.note}>{rest.note}</Text>}
        </View>
        <Switch
          value={settings[key]} onValueChange={(on) => onChange({ [key]: on })} accessibilityLabel={label}
          trackColor={{ false: theme.border, true: theme.switchOn }} thumbColor={theme.accent}
        />
      </View>
    ))}
    <Text style={styles.build}>組み立て番号 {BUILD_NUMBER}</Text>
  </Sheet>
);

const styles = StyleSheet.create({
  row: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 16 },
  words: { flex: 1, gap: 2 },
  label: { color: theme.text, fontSize: 16 },
  note: { color: theme.quiet, fontSize: 13 },
  build: { color: theme.quiet, fontSize: 13, marginTop: 12 },
});
