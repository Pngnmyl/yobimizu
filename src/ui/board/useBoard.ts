import { Skia, type SkPicture } from "@shopify/react-native-skia";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PixelRatio } from "react-native";
import { COLS, type Placement } from "../../core/layout";
import { Play } from "../../core/play";
import { reactionsTo } from "../../core/reactions";
import { activeRipples, aliveRipples, type Ripple } from "../../core/ripple";
import type { Settings } from "../../core/settings";
import type { Sound } from "../feedback/Sound";
import { vibrate } from "../feedback/vibrate";
import { BoardPainter } from "./BoardPainter";

interface Board { picture: SkPicture; press(cell: number): void }

/** 盤面を時間に沿って進め、そのつど絵にする。静まったら次に押すまで描き直しを休む */
export const useBoard = (place: Placement, settings: Settings, sound: Sound, resting: boolean): Board => {
  const [play] = useState(() => new Play(COLS, place.rows, Math.random));
  const painter = useMemo(() => new BoardPainter(Skia, place, PixelRatio.get()), [place]);
  const [picture, setPicture] = useState(() => painter.paint(play.sprites(0), []));
  const ripples = useRef<Ripple[]>([]);
  const waiting = useRef<number | null>(null); // 次に描く予約

  // 描いている途中で設定や大きさが変わっても、次の1枚から新しい方を使う
  const latest = useRef({ painter, settings });
  latest.current = { painter, settings };

  useEffect(() => play.setResting(resting), [play, resting]);

  const frame = useCallback((now: number) => {
    const { painter, settings } = latest.current;
    const broke = play.advance(now, settings.slideSeconds * 1000);
    ripples.current = aliveRipples(ripples.current, now);
    if (broke) {
      const reactions = reactionsTo(broke, settings, Math.random);
      ripples.current.push(...reactions.ripples);
      sound.play(reactions.drops);
      if (reactions.vibrationMs > 0) vibrate(reactions.vibrationMs);
    }
    setPicture(painter.paint(play.sprites(now), activeRipples(ripples.current, now)));
    const calm = play.isStill(now) && ripples.current.length === 0;
    waiting.current = calm ? null : requestAnimationFrame(frame);
  }, [play, sound]);

  const wake = useCallback(() => { waiting.current ??= requestAnimationFrame(frame); }, [frame]);
  useEffect(wake, [wake, painter]); // 大きさが変わったら描き直す
  useEffect(() => () => {
    if (waiting.current !== null) cancelAnimationFrame(waiting.current);
    waiting.current = null;
  }, []);

  const press = useCallback((cell: number) => { play.press(cell); wake(); }, [play, wake]);
  return { picture, press };
};
