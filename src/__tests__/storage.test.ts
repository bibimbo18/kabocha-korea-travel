import { beforeEach, describe, expect, it } from 'vitest';
import { readSiteLanguage, readStoredJSON, writeStoredJSON } from '../utils/storage';

beforeEach(() => window.localStorage.clear());

describe('storage helpers', () => {
  it('returns the fallback for missing or corrupted JSON', () => {
    expect(readStoredJSON('missing', [1])).toEqual([1]);
    window.localStorage.setItem('broken', '{not json');
    expect(readStoredJSON('broken', { ok: true })).toEqual({ ok: true });
  });

  it('round-trips values', () => {
    expect(writeStoredJSON('k', { a: 1 })).toBe(true);
    expect(readStoredJSON('k', null)).toEqual({ a: 1 });
  });

  it('defaults the site language to Vietnamese', () => {
    expect(readSiteLanguage()).toBe('vi');
  });

  it('keeps a valid saved language and ignores an invalid one', () => {
    window.localStorage.setItem('kabocha-language', 'en');
    expect(readSiteLanguage()).toBe('en');
    window.localStorage.setItem('kabocha-language', 'xx');
    expect(readSiteLanguage()).toBe('vi');
  });
});
