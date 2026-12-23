import { FlatList } from "react-native";
import { moveApp, type Destinations } from "../core/destinations";
import { AppRow } from "./AppRow";
import { RowButton } from "./RowButton";

interface Props { destinations: Destinations; onChange(next: Destinations): void }

/** 登録したアプリの順を変える一覧。動かすたびに保存されるので、決定のボタンは置かない */
export const AppOrder = ({ destinations, onChange }: Props) => (
  <FlatList
    style={{ flexGrow: 0, flexShrink: 1 }} data={destinations.apps} keyExtractor={(app) => app.id}
    renderItem={({ item, index }) => (
      <AppRow app={item} selected={item.id === destinations.selected}>
        <RowButton
          text="上へ" label={`${item.name}を上へ動かす`} disabled={index === 0}
          onPress={() => onChange(moveApp(destinations, item.id, "up"))}
        />
        <RowButton
          text="下へ" label={`${item.name}を下へ動かす`} disabled={index === destinations.apps.length - 1}
          onPress={() => onChange(moveApp(destinations, item.id, "down"))}
        />
      </AppRow>
    )}
  />
);
