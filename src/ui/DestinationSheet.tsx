import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { addApp, removeApp, selectApp, type Destinations } from "../core/destinations";
import { AppOrder } from "./AppOrder";
import { AppRow } from "./AppRow";
import { InstalledApps } from "./InstalledApps";
import { RowButton } from "./RowButton";
import { Sheet } from "./Sheet";
import { theme } from "./theme";

const SheetButton = ({ label, onPress }: { label: string; onPress(): void }) => (
  <Pressable style={styles.button} onPress={onPress} accessibilityRole="button">
    <Text style={styles.buttonLabel}>{label}</Text>
  </Pressable>
);

interface Props { destinations: Destinations; onChange(next: Destinations): void; onClose(): void }

/** 開くアプリを選ぶ小窓。選ぶか登録すると、すぐ閉じて遊びに戻る */
export const DestinationSheet = ({ destinations, onChange, onClose }: Props) => {
  // 1つも登録がなければ、空の一覧を見せずに追加から始める
  const [view, setView] = useState<"choose" | "order" | "add">(destinations.apps.length === 0 ? "add" : "choose");
  const choose = (next: Destinations) => { onChange(next); onClose(); };
  const toList = () => setView("choose");

  if (view === "add") {
    const back = destinations.apps.length > 0 ? toList : undefined;
    return (
      <Sheet title="登録するアプリ" back={back} onClose={onClose}>
        <InstalledApps destinations={destinations} onAdd={(app) => choose(addApp(destinations, app))} />
      </Sheet>
    );
  }
  if (view === "order") {
    return (
      <Sheet title="並び替え" back={toList} onClose={onClose}>
        <AppOrder destinations={destinations} onChange={onChange} />
      </Sheet>
    );
  }
  return (
    <Sheet title="開くアプリ" onClose={onClose}>
      <FlatList
        style={styles.list} contentContainerStyle={styles.rows} data={destinations.apps} keyExtractor={(app) => app.id}
        renderItem={({ item }) => (
          <AppRow
            app={item} selected={item.id === destinations.selected}
            onPress={() => choose(selectApp(destinations, item.id))}
          >
            <RowButton text="外す" label={`${item.name}を一覧から外す`} onPress={() => onChange(removeApp(destinations, item.id))} />
          </AppRow>
        )}
        ListEmptyComponent={<Text style={styles.empty}>まだ登録がありません。</Text>}
      />
      <View style={styles.buttons}>
        {destinations.apps.length > 1 && <SheetButton label="並び替え" onPress={() => setView("order")} />}
        <SheetButton label="アプリを追加" onPress={() => setView("add")} />
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  list: { flexGrow: 0, flexShrink: 1 },
  rows: { gap: 6 },
  empty: { color: theme.quiet, fontSize: 15, paddingVertical: 12 },
  buttons: { flexDirection: "row", gap: 8, marginTop: 8 },
  button: { flex: 1, minHeight: 52, borderRadius: 14, backgroundColor: theme.border, alignItems: "center", justifyContent: "center" },
  buttonLabel: { color: theme.text, fontSize: 16, fontWeight: "700" },
});
