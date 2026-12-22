/** フェードの進み具合(0〜1)。急に明るくならないよう、出だしと終わりを緩やかにする */
export const fadeProgress = (elapsedMs: number, durationMs: number): number => {
  const t = Math.min(Math.max(elapsedMs / durationMs, 0), 1);
  return t * t * (3 - 2 * t);
};
