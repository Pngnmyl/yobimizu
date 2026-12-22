export const COLS = 6;
const SIDE = 32;                   // ゆれた盤面の端が切れないよう、左右に残す余白の合計
const MIN_ROWS = 6, MAX_ROWS = 9;

/** 盤面の置き場所。cellは1マスの大きさ */
export interface Placement { readonly cell: number; readonly left: number; readonly top: number; readonly rows: number }

export const rowsFor = (width: number, height: number): number =>
  Math.max(MIN_ROWS, Math.min(MAX_ROWS, Math.floor((height / (width - SIDE)) * COLS)));

export const fitBoard = (width: number, height: number, rows: number): Placement => {
  const cell = Math.max(1, Math.min((width - SIDE) / COLS, height / rows));
  return { cell, rows, left: (width - cell * COLS) / 2, top: (height - cell * rows) / 2 };
};

/** 触れた位置のマス。盤面の外ならnull */
export const cellAt = ({ cell, left, top, rows }: Placement, x: number, y: number): number | null => {
  const col = Math.floor((x - left) / cell), row = Math.floor((y - top) / cell);
  return col >= 0 && col < COLS && row >= 0 && row < rows ? row * COLS + col : null;
};
