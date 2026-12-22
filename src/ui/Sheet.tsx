import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "./theme";

interface Props {
  title: string;
  /** 右上のボタンと、端末の「戻る」での動き。省くと閉じる */
  back?: (() => void) | undefined;
  onClose(): void;
  children: ReactNode;
}

/** 下から出る小窓の枠。外側に触れても閉じる */
export const Sheet = ({ title, back, onClose, children }: Props) => {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={back ?? onClose}>
      <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top + 24 }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="閉じる" />
        <View style={[styles.panel, { paddingBottom: insets.bottom + 18 }]}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable style={styles.headerButton} onPress={back ?? onClose} accessibilityRole="button">
              <Text style={styles.headerLabel}>{back ? "戻る" : "閉じる"}</Text>
            </Pressable>
          </View>
          {children}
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
});
