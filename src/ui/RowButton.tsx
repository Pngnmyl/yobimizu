import { Pressable, StyleSheet, Text } from "react-native";
import { theme } from "./theme";

interface Props {
  text: string;
  /** 読み上げ用。どのアプリをどうするかまで伝える */
  label: string;
  disabled?: boolean;
  onPress(): void;
}

/** アプリの行の右側に置く、小さなボタン */
export const RowButton = ({ text, label, disabled = false, onPress }: Props) => (
  <Pressable
    style={[styles.button, disabled && styles.disabled]} disabled={disabled} onPress={onPress}
    accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
  >
    <Text style={styles.text}>{text}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  button: { minWidth: 48, minHeight: 48, paddingHorizontal: 10, alignItems: "center", justifyContent: "center" },
  disabled: { opacity: 0.3 },
  text: { color: theme.quiet, fontSize: 14 },
});
