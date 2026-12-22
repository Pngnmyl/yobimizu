import type { Destination } from "./destinations";

/** playing: 遊べる / fading: フェード中 / opening: 行き先を開いている最中 / left: 行き先を開いた / stayed: 開いたのに、このアプリも見えたまま / failed: 開けなかった */
export type Departure =
  | { readonly phase: "playing" }
  | { readonly phase: "fading" | "opening" | "left" | "stayed" | "failed"; readonly to: Destination };

export type DepartureEvent =
  | { readonly type: "go"; readonly to: Destination }
  | { readonly type: "faded" }    // 画面を覆い終わった
  | { readonly type: "opened" | "failed" }
  | { readonly type: "stayed" }    // 開いてしばらくたっても、画面から隠れない(分割画面など)
  | { readonly type: "hidden" }    // このアプリが画面から隠れた
  | { readonly type: "returned" }; // 戻ってきた、または知らせを閉じた

export const PLAYING: Departure = { phase: "playing" };

export const depart = (now: Departure, event: DepartureEvent): Departure => {
  switch (event.type) {
    case "go": return now.phase === "playing" ? { phase: "fading", to: event.to } : now;
    case "faded": return now.phase === "fading" ? { phase: "opening", to: now.to } : now;
    case "opened": return now.phase === "opening" ? { phase: "left", to: now.to } : now;
    case "stayed": return now.phase === "left" ? { phase: "stayed", to: now.to } : now;
    case "failed": return now.phase === "opening" ? { phase: "failed", to: now.to } : now;
    // フェード中に離れたら、裏から急に別のアプリを開かないよう取りやめる
    case "hidden": return now.phase === "fading" ? PLAYING : now;
    case "returned": return now.phase === "fading" ? now : PLAYING;
  }
};
