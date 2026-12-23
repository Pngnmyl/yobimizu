import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput } from "react-native";
import AppLauncher from "../../modules/app-launcher";
import { searchApps, unregistered, type Destination, type Destinations } from "../core/destinations";
import { AppRow } from "./AppRow";
import { theme } from "./theme";

interface Props { destinations: Destinations; onAdd(app: Destination): void }

/** スマホに入っているアプリから、登録するものを選ぶ */
export const InstalledApps = ({ destinations, onAdd }: Props) => {
  const [installed, setInstalled] = useState<Destination[] | "loading" | "failed">("loading");
  const [query, setQuery] = useState("");

  useEffect(() => { AppLauncher.listApps().then(setInstalled, () => setInstalled("failed")); }, []);
  const shown = useMemo(
    () => (Array.isArray(installed) ? searchApps(unregistered(installed, destinations), query) : []),
    [installed, destinations, query],
  );

  if (installed === "loading") return <ActivityIndicator color={theme.text} style={styles.loading} />;
  if (installed === "failed") return <Text style={styles.note}>アプリの一覧を読めませんでした。閉じて、もう一度開いてください。</Text>;
  return (
    <>
      <TextInput
        style={styles.search} value={query} onChangeText={setQuery} autoCorrect={false}
        placeholder="名前で探す" placeholderTextColor={theme.quiet} accessibilityLabel="名前で探す"
      />
      <FlatList
        style={styles.list} contentContainerStyle={styles.rows} data={shown} keyExtractor={(app) => app.id} keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <AppRow app={item} onPress={() => onAdd(item)} />}
        ListEmptyComponent={<Text style={styles.note}>見つかりませんでした。</Text>}
      />
    </>
  );
};

const styles = StyleSheet.create({
  loading: { marginVertical: 32 },
  search: {
    minHeight: 48, paddingHorizontal: 14, marginBottom: 10, borderWidth: 2, borderColor: theme.border,
    borderRadius: 14, backgroundColor: theme.field, color: theme.text, fontSize: 16,
  },
  list: { flexShrink: 1 },
  rows: { gap: 6 },
  note: { color: theme.quiet, fontSize: 15, lineHeight: 24, paddingVertical: 12 },
});
