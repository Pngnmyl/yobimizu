import { useCallback, useState } from "react";
import { restoreDestinations, type Destinations } from "../core/destinations";
import { read, write } from "./storage";

const KEY = "destinations";

/** 登録したアプリと選択。変えるたびに保存し、次に開いたときもそのまま使える */
export const useDestinations = (): [Destinations, (next: Destinations) => void] => {
  const [state, setState] = useState(() => restoreDestinations(read(KEY)));
  const update = useCallback((next: Destinations) => { setState(next); write(KEY, next); }, []);
  return [state, update];
};
