import { useEffect, useRef, useState } from "react";
import { Animated, PanResponder, StyleSheet, View, type AccessibilityActionEvent } from "react-native";
import type { Destination } from "../core/destinations";
import { dragTo } from "../core/dragging";
import { AppRow } from "./AppRow";
import { theme } from "./theme";

const SETTLE_MS = 160; // 場所を空ける動きと、離した行が収まる動き

interface Props {
  app: Destination;
  selected: boolean;
  /** いまの順番(先頭が0)。ほかの行をつかんでいる間は、場所を空けた後の順番になる */
  slot: number;
  step: number;
  count: number;
  onLift(): void;
  onHover(slot: number): void;
  /** keepがfalseなら、電話などで中断されたので元に戻す */
  onDrop(keep: boolean): void;
  /** 読み上げを使っていて、つかめない人のための動かし方 */
  onNudge(slot: number): void;
}

/** 右端をつかんで上下に動かせる1行 */
export const OrderRow = (props: Props) => {
  const { app, selected, slot, step } = props;
  const [lifted, setLifted] = useState(false);
  const top = useRef(new Animated.Value(slot * step)).current;

  // つかんでいない行は、決まった順番の場所へすべらせる
  useEffect(() => {
    if (lifted) return;
    const slide = Animated.timing(top, { toValue: slot * step, duration: SETTLE_MS, useNativeDriver: false });
    slide.start();
    return () => slide.stop();
  }, [top, slot, step, lifted]);

  // 指を追う処理は、つかんでいる途中で作り直すと途切れる。1度だけ作り、値は最新のものを読む
  const latest = useRef(props);
  latest.current = props;
  const from = useRef(0);
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false, // 動かしている途中で、一覧の上下送りに取られないようにする
    onPanResponderGrant: () => {
      from.current = latest.current.slot;
      setLifted(true);
      latest.current.onLift();
    },
    onPanResponderMove: (_, { dy }) => {
      const { step, count, onHover } = latest.current;
      const now = dragTo({ from: from.current, dy, step, count });
      top.setValue(now.top);
      onHover(now.slot);
    },
    onPanResponderRelease: () => { setLifted(false); latest.current.onDrop(true); },
    onPanResponderTerminate: () => { setLifted(false); latest.current.onDrop(false); },
  })).current;

  const onAction = ({ nativeEvent: { actionName } }: AccessibilityActionEvent) =>
    props.onNudge(slot + (actionName === "increment" ? -1 : 1));

  return (
    <Animated.View style={[styles.row, { height: step, transform: [{ translateY: top }] }, lifted && styles.lifted]}>
      <AppRow app={app} selected={selected}>
        <View
          {...pan.panHandlers} style={styles.handle}
          accessible accessibilityRole="adjustable" accessibilityLabel={`${app.name}の順番`}
          accessibilityValue={{ text: `${slot + 1}番目` }}
          accessibilityActions={[{ name: "increment", label: "上へ" }, { name: "decrement", label: "下へ" }]}
          onAccessibilityAction={onAction}
        >
          {[0, 1, 2].map((i) => <View key={i} style={styles.grip} />)}
        </View>
      </AppRow>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  row: { position: "absolute", left: 0, right: 0, justifyContent: "center" },
  lifted: { zIndex: 1, elevation: 8, borderRadius: 14, backgroundColor: theme.border },
  handle: { width: 56, height: 56, alignItems: "center", justifyContent: "center", gap: 4 },
  grip: { width: 22, height: 3, borderRadius: 2, backgroundColor: theme.quiet },
});
