import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import AppLauncher from "../../modules/app-launcher";
import type { Destination } from "../core/destinations";
import { theme } from "./theme";

const useIcon = (id: string): string | null => {
  const [icon, setIcon] = useState<string | null>(null);
  useEffect(() => {
    let current = true; // 行が使い回されたとき、前のアプリの絵が後から入るのを防ぐ
    setIcon(null);
    AppLauncher.getIcon(id).then((uri) => { if (current) setIcon(uri); }, () => undefined);
    return () => { current = false; };
  }, [id]);
  return icon;
};

interface Props { app: Destination; selected?: boolean; onPress(): void; onRemove?(): void }

/** アイコンと名前の1行。登録済みの一覧と、追加するアプリの一覧の両方で使う */
export const AppRow = ({ app, selected = false, onPress, onRemove }: Props) => {
  const icon = useIcon(app.id);
  return (
    <View style={styles.row}>
      <Pressable
        style={[styles.choose, selected && styles.selected]} onPress={onPress}
        accessibilityRole="button" accessibilityState={{ selected }}
      >
        {icon ? <Image source={{ uri: icon }} style={styles.icon} /> : <View style={styles.icon} />}
        <Text style={[styles.name, selected && styles.selectedName]} numberOfLines={2}>{app.name}</Text>
      </Pressable>
      {onRemove && (
        <Pressable style={styles.remove} onPress={onRemove} accessibilityRole="button" accessibilityLabel={`${app.name}を一覧から外す`}>
          <Text style={styles.removeLabel}>外す</Text>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 6 },
  choose: {
    flex: 1, minHeight: 56, paddingHorizontal: 12, borderRadius: 14, backgroundColor: theme.field,
    flexDirection: "row", alignItems: "center", gap: 12,
  },
  selected: { backgroundColor: theme.accent },
  icon: { width: 36, height: 36 },
  name: { flex: 1, color: theme.text, fontSize: 16 },
  selectedName: { color: theme.onAccent, fontWeight: "800" },
  remove: { minHeight: 48, paddingHorizontal: 12, justifyContent: "center" },
  removeLabel: { color: theme.quiet, fontSize: 14 },
});
