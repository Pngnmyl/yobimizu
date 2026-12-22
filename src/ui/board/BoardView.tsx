import { Canvas, Picture } from "@shopify/react-native-skia";
import { useMemo, useState } from "react";
import { StyleSheet, View, type GestureResponderEvent } from "react-native";
import { cellAt, fitBoard, rowsFor } from "../../core/layout";
import type { Settings } from "../../core/settings";
import type { Sound } from "../feedback/Sound";
import { useBoard } from "./useBoard";

interface Props {
  settings: Settings;
  sound: Sound;
  /** フェード中など、新しく壊さない間 */
  resting: boolean;
}
interface Size { width: number; height: number }

const Board = ({ size: { width, height }, settings, sound, resting }: Props & { size: Size }) => {
  const [rows] = useState(() => rowsFor(width, height)); // 途中で大きさが変わっても、遊んでいる盤面は保つ
  const place = useMemo(() => fitBoard(width, height, rows), [width, height, rows]);
  const { picture, press } = useBoard(place, settings, sound, resting);

  // 指を離すのを待たず、触れた瞬間に反応させる
  const onTouch = ({ nativeEvent: { locationX, locationY } }: GestureResponderEvent) => {
    const cell = cellAt(place, locationX, locationY);
    if (cell !== null) press(cell);
  };
  return (
    <View style={StyleSheet.absoluteFill} onStartShouldSetResponder={() => true} onResponderGrant={onTouch}>
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none"><Picture picture={picture} /></Canvas>
    </View>
  );
};

/** ブロックの盤面。置ける広さが分かってから、段数を決めて並べる */
export const BoardView = (props: Props) => {
  const [size, setSize] = useState<Size | null>(null);
  return (
    <View style={styles.room} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      {size && size.width > 0 && size.height > 0 && <Board size={size} {...props} />}
    </View>
  );
};

const styles = StyleSheet.create({ room: { flex: 1 } });
