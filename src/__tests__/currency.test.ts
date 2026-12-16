import { describe, expect, it } from 'vitest';
import { formatKRW } from '../utils/currency';

describe('formatKRW', () => {
  it('formats amounts as Korean won with thousands separators', () => {
    expect(formatKRW(1234567)).toBe('₩1,234,567');
  });
  it('rounds decimals and never shows negative or invalid money', () => {
    expect(formatKRW(1999.6)).toBe('₩2,000');
    expect(formatKRW(-500)).toBe('₩0');
    expect(formatKRW(Number.NaN)).toBe('₩0');
  });
});
