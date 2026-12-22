import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text } from "react-native";
import type { Departure } from "../core/departure";
import type { Destination } from "../core/destinations";
import { fadeProgress } from "../core/fade";
import { DAY_FADE, fadeColor } from "../core/night";

interface Props {
  departure: Exclude<Departure, { phase: "playing" }>;
  fadeMs: number;
  onFaded(to: Destination): void;
  onChooseAgain(): void;
}

/** 画面全体をゆっくり覆う幕。覆い終わったら行き先を開く */
export const Veil = ({ departure: { phase, to }, fadeMs, onFaded, onChooseAgain }: Props) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const [color] = useState(() => fadeColor("auto", new Date().getHours())); // 途中で昼夜が変わっても色は保つ

  useEffect(() => {
    const fade = Animated.timing(opacity, {
      toValue: 1, duration: fadeMs, easing: (t) => fadeProgress(t, 1), useNativeDriver: true,
    });
    fade.start(({ finished }) => { if (finished) onFaded(to); }); // 取りやめたときは開かない
    return () => fade.stop();
  }, [opacity, fadeMs, onFaded, to]);

  const ink = color === DAY_FADE ? "#14141c" : "#e6ecff";
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.veil, { backgroundColor: color, opacity }]}>
      {phase === "failed" && (
        <>
          <Text style={[styles.message, { color: ink }]}>
            「{to.name}」を開けませんでした。{"\n"}スマホから削除されたのかもしれません。
          </Text>
          <Pressable style={[styles.button, { borderColor: ink }]} onPress={onChooseAgain}>
            <Text style={[styles.label, { color: ink }]}>アプリを選び直す</Text>
          </Pressable>
        </>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  veil: { alignItems: "center", justifyContent: "center", padding: 24, gap: 24 },
  message: { fontSize: 18, lineHeight: 28, textAlign: "center" },
  button: { minHeight: 52, paddingHorizontal: 28, borderWidth: 2, borderRadius: 26, justifyContent: "center" },
  label: { fontSize: 16, fontWeight: "700" },
});
