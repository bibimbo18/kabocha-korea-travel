import { describe, expect, it } from 'vitest';
import { getNaverMapUrl } from '../utils/naverMaps';

describe('getNaverMapUrl', () => {
  it('encodes the Korean place name', () => {
    expect(getNaverMapUrl('서울')).toBe(`https://map.naver.com/v5/search/${encodeURIComponent('서울')}`);
  });
  it('joins name and address and ignores blank parts', () => {
    expect(getNaverMapUrl('카페', '부산')).toBe(`https://map.naver.com/v5/search/${encodeURIComponent('카페 부산')}`);
    expect(getNaverMapUrl('카페', '   ')).toBe(`https://map.naver.com/v5/search/${encodeURIComponent('카페')}`);
  });
});
