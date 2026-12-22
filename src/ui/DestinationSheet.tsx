import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text } from "react-native";
import { addApp, removeApp, selectApp, type Destinations } from "../core/destinations";
import { AppRow } from "./AppRow";
import { InstalledApps } from "./InstalledApps";
import { Sheet } from "./Sheet";
import { theme } from "./theme";

interface Props { destinations: Destinations; onChange(next: Destinations): void; onClose(): void }

/** 開くアプリを選ぶ小窓。選ぶか登録すると、すぐ閉じて遊びに戻る */
export const DestinationSheet = ({ destinations, onChange, onClose }: Props) => {
  // 1つも登録がなければ、空の一覧を見せずに追加から始める
  const [adding, setAdding] = useState(destinations.apps.length === 0);
  const choose = (next: Destinations) => { onChange(next); onClose(); };

  if (adding) {
    const back = destinations.apps.length > 0 ? () => setAdding(false) : undefined;
    return (
      <Sheet title="登録するアプリ" back={back} onClose={onClose}>
        <InstalledApps destinations={destinations} onAdd={(app) => choose(addApp(destinations, app))} />
      </Sheet>
    );
  }
  return (
    <Sheet title="開くアプリ" onClose={onClose}>
      <FlatList
        style={styles.list} data={destinations.apps} keyExtractor={(app) => app.id}
        renderItem={({ item }) => (
          <AppRow
            app={item} selected={item.id === destinations.selected}
            onPress={() => choose(selectApp(destinations, item.id))}
            onRemove={() => onChange(removeApp(destinations, item.id))}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>まだ登録がありません。</Text>}
      />
      <Pressable style={styles.add} onPress={() => setAdding(true)} accessibilityRole="button">
        <Text style={styles.addLabel}>アプリを追加</Text>
      </Pressable>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  list: { flexGrow: 0, flexShrink: 1 },
  empty: { color: theme.quiet, fontSize: 15, paddingVertical: 12 },
  add: { minHeight: 52, marginTop: 8, borderRadius: 14, backgroundColor: theme.border, alignItems: "center", justifyContent: "center" },
  addLabel: { color: theme.text, fontSize: 16, fontWeight: "700" },
});
