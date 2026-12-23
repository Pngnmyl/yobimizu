interface Drag {
  readonly from: number;  // つかんだときの順番(先頭が0)
  readonly dy: number;    // つかんでから指が動いた量
  readonly step: number;  // 1行の高さ
  readonly count: number; // 行の数
}

/** つかんだ行を置く高さ(top)と、いま離したら入る順番(slot)。一覧の外へは出さない */
export const dragTo = ({ from, dy, step, count }: Drag): { top: number; slot: number } => {
  const top = Math.min(Math.max(from * step + dy, 0), (count - 1) * step);
  return { top, slot: Math.round(top / step) };
};
