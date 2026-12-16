/** Format every app price as Korean won, independent of the selected UI language. */
export const formatKRW = (amount: number): string =>
  `₩${Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0)).toLocaleString('ko-KR')}`;
