import { describe, expect, it } from 'vitest';
import destinations from '../data/destinations';
import { allNearbyPlaces, spotCoverImage } from '../utils/travelHelpers';

describe('destinations data', () => {
  it('has unique ids and names', () => {
    expect(new Set(destinations.map((d) => d.id)).size).toBe(destinations.length);
    expect(new Set(destinations.map((d) => d.name)).size).toBe(destinations.length);
  });
  it('stores a Korean name (Hangul) in koreanName and nameKR', () => {
    for (const d of destinations) {
      expect(d.koreanName, d.name).toMatch(/[\u3131-\uD79D]/);
      expect(d.nameKR).toBe(d.koreanName);
      expect(d.englishName, d.name).toBeTruthy();
      expect(d.englishName, d.name).not.toMatch(/[\u3131-\uD79D]/);
    }
  });
  it('has an https image and a description for every destination', () => {
    for (const d of destinations) {
      expect(d.imageUrl, d.name).toMatch(/^https:\/\//);
      expect(d.description.length, d.name).toBeGreaterThan(40);
    }
  });

  it('uses the destination image when a Myeongdong spot has no reliable dedicated cover', () => {
    const destination = destinations.find((place) => place.id === 1);
    const spot = allNearbyPlaces(1).find((place) => place.koreanName.includes('명동'));
    if (!destination || !spot) throw new Error('Expected Seoul and a Myeongdong nearby place.');

    expect(spotCoverImage(spot, destination)).toBe(destination.imageUrl);
  });
});
