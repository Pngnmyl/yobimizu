import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { addApp, removeApp, selectApp, type Destinations } from "../core/destinations";
import { AppRow } from "./AppRow";
import { InstalledApps } from "./InstalledApps";
import { theme } from "./theme";

interface Props { destinations: Destinations; onChange(next: Destinations): void; onClose(): void }

/** 開くアプリを選ぶ小窓。選ぶか登録すると、すぐ閉じて遊びに戻る */
export const DestinationSheet = ({ destinations, onChange, onClose }: Props) => {
  const insets = useSafeAreaInsets();
  // 1つも登録がなければ、空の一覧を見せずに追加から始める
  const [adding, setAdding] = useState(destinations.apps.length === 0);
  const choose = (next: Destinations) => { onChange(next); onClose(); };
  const goBack = () => (adding && destinations.apps.length > 0 ? setAdding(false) : onClose());

  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={goBack}>
      <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top + 24 }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="閉じる" />
        <View style={[styles.panel, { paddingBottom: insets.bottom + 18 }]}>
          <View style={styles.header}>
            <Text style={styles.title}>{adding ? "登録するアプリ" : "開くアプリ"}</Text>
            <Pressable style={styles.headerButton} onPress={goBack} accessibilityRole="button">
              <Text style={styles.headerLabel}>{adding && destinations.apps.length > 0 ? "戻る" : "閉じる"}</Text>
            </Pressable>
          </View>
          {adding ? (
            <InstalledApps destinations={destinations} onAdd={(app) => choose(addApp(destinations, app))} />
          ) : (
            <>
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
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "flex-end", backgroundColor: "#0009" },
  panel: {
    maxHeight: "100%", flexShrink: 1, padding: 18, backgroundColor: theme.panel,
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
  },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  title: { color: theme.text, fontSize: 18, fontWeight: "800" },
  headerButton: { minHeight: 48, minWidth: 56, alignItems: "flex-end", justifyContent: "center" },
  headerLabel: { color: theme.quiet, fontSize: 15 },
  list: { flexGrow: 0, flexShrink: 1 },
  empty: { color: theme.quiet, fontSize: 15, paddingVertical: 12 },
  add: { minHeight: 52, marginTop: 8, borderRadius: 14, backgroundColor: theme.border, alignItems: "center", justifyContent: "center" },
  addLabel: { color: theme.text, fontSize: 16, fontWeight: "700" },
});
