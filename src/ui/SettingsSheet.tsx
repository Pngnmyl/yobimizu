import type { ReactNode } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { VOLUMES, type Settings, type Volume } from "../core/settings";
import { Sheet } from "./Sheet";
import { theme } from "./theme";

// 組み立てのたびに増える番号。スマホに入っているのがどの版かを見分けるために出す
const BUILD_NUMBER = process.env.EXPO_PUBLIC_BUILD_NUMBER ?? "手元";
const VOLUME_LABEL: Record<Volume, string> = { small: "小", medium: "中", large: "大", max: "最大" };

const Row = ({ label, note, children }: { label: string; note?: string; children: ReactNode }) => (
  <View style={styles.row}>
    <View style={styles.words}>
      <Text style={styles.label}>{label}</Text>
      {note !== undefined && <Text style={styles.note}>{note}</Text>}
    </View>
    {children}
  </View>
);

const Toggle = ({ label, on, onChange }: { label: string; on: boolean; onChange(on: boolean): void }) => (
  <Switch
    value={on} onValueChange={onChange} accessibilityLabel={label}
    trackColor={{ false: theme.border, true: theme.switchOn }} thumbColor={theme.accent}
  />
);

const VolumeChoice = ({ value, onChange }: { value: Volume; onChange(volume: Volume): void }) => (
  <View style={styles.choices} accessibilityRole="radiogroup">
    {VOLUMES.map((v) => (
      <Pressable
        key={v} style={[styles.choice, v === value && styles.chosen]} onPress={() => onChange(v)}
        accessibilityRole="radio" accessibilityState={{ checked: v === value }} accessibilityLabel={`音の大きさ ${VOLUME_LABEL[v]}`}
      >
        <Text style={[styles.label, v === value && styles.chosenLabel]}>{VOLUME_LABEL[v]}</Text>
      </Pressable>
    ))}
  </View>
);

interface Props { settings: Settings; onChange(change: Partial<Settings>): void; onClose(): void }

/** 手応えを切り替える小窓。開くたびに迷わないよう、項目は手応えだけに絞る */
export const SettingsSheet = ({ settings: { ripple, sound, volume, vibration }, onChange, onClose }: Props) => (
  <Sheet title="調整" onClose={onClose}>
    <Row label="波紋" note="スマホのアニメーションを切っていても、オンなら表示します。">
      <Toggle label="波紋" on={ripple} onChange={(on) => onChange({ ripple: on })} />
    </Row>
    <Row label="音"><Toggle label="音" on={sound} onChange={(on) => onChange({ sound: on })} /></Row>
    {sound && (
      <Row label="音の大きさ" note="選ぶと試し聞きできます。"><VolumeChoice value={volume} onChange={(v) => onChange({ volume: v })} /></Row>
    )}
    <Row label="振動"><Toggle label="振動" on={vibration} onChange={(on) => onChange({ vibration: on })} /></Row>
    <Text style={styles.build}>組み立て番号 {BUILD_NUMBER}</Text>
  </Sheet>
);

const styles = StyleSheet.create({
  row: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 16 },
  words: { flex: 1, gap: 2 },
  label: { color: theme.text, fontSize: 16 },
  note: { color: theme.quiet, fontSize: 13 },
  choices: { flexDirection: "row", gap: 6 },
  choice: { width: 48, height: 48, borderRadius: 12, backgroundColor: theme.field, alignItems: "center", justifyContent: "center" },
  chosen: { backgroundColor: theme.accent },
  chosenLabel: { color: theme.onAccent, fontWeight: "800" },
  build: { color: theme.quiet, fontSize: 13, marginTop: 12 },
});
