import { useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { moveApp, type Destinations } from "../core/destinations";
import { OrderRow } from "./OrderRow";
import { theme } from "./theme";

/** 名前が2行になっても収まる1行の高さ。文字を大きくしている人にも合わせる */
const rowHeight = (fontScale: number): number => Math.max(64, Math.ceil(2 * 22 * fontScale) + 14);

interface Props { destinations: Destinations; onChange(next: Destinations): void }

/** 登録したアプリの順を変える一覧。離したときに保存されるので、決定のボタンは置かない */
export const AppOrder = ({ destinations, onChange }: Props) => {
  const step = rowHeight(useWindowDimensions().fontScale);
  const [dragging, setDragging] = useState(false);

  // つかんでいる間の仮の順。描き直しを待たずに離しても最後の順を使えるよう、refにも持つ
  const [draft, setDraft] = useState<Destinations | null>(null);
  const held = useRef<Destinations | null>(null);
  const hold = (next: Destinations | null) => { held.current = next; setDraft(next); };

  const hover = (id: string, slot: number) => {
    const now = held.current ?? destinations, next = moveApp(now, id, slot);
    if (next !== now) hold(next);
  };
  const drop = (keep: boolean) => {
    if (keep && held.current) onChange(held.current);
    hold(null);
    setDragging(false);
  };

  const { apps, selected } = destinations, shown = draft ?? destinations;
  return (
    <>
      <Text style={styles.hint}>右端をつかんで、上下に動かせます。</Text>
      <ScrollView style={styles.list} scrollEnabled={!dragging}>
        <View style={{ height: apps.length * step }}>
          {apps.map((app) => (
            <OrderRow
              key={app.id} app={app} selected={app.id === selected}
              slot={shown.apps.findIndex((a) => a.id === app.id)} step={step} count={apps.length}
              onLift={() => setDragging(true)} onHover={(slot) => hover(app.id, slot)} onDrop={drop}
              onNudge={(slot) => onChange(moveApp(destinations, app.id, slot))}
            />
          ))}
        </View>
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  hint: { color: theme.quiet, fontSize: 14, marginBottom: 8 },
  list: { flexGrow: 0, flexShrink: 1 },
});
