import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

// 組み立てのたびに増える番号。スマホに入っているのがどの版かを見分けるために出す
const BUILD_NUMBER = process.env.EXPO_PUBLIC_BUILD_NUMBER ?? "手元";

/** 段階2: 組み立てから起動までを確かめるための、最小の画面 */
export default function App() {
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Text style={styles.name}>よびみず</Text>
      <Text style={styles.build}>組み立て番号 {BUILD_NUMBER}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, backgroundColor: "#15151f" },
  name: { color: "#ffffff", fontSize: 36, fontWeight: "700" },
  build: { color: "#b9b9cc", fontSize: 16 },
});
