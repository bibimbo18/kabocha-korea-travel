import { afterEach, describe, expect, it } from 'vitest';
import { readTravelRoute } from '../utils/travelHelpers';

const setPath = (path: string) => {
  window.history.replaceState({}, '', path);
};

afterEach(() => {
  setPath('/');
});

describe('readTravelRoute', () => {
  it('returns an empty route for the home page', () => {
    setPath('/');
    expect(readTravelRoute()).toEqual({ placeId: null, spot: null, service: null });
  });

  it('reads a valid destination route', () => {
    setPath('/destination/1');
    expect(readTravelRoute()).toEqual({ placeId: 1, spot: null, service: null });
  });

  it('reads a destination service route', () => {
    setPath('/destination/1/service/hotels');
    expect(readTravelRoute()).toEqual({ placeId: 1, spot: null, service: 'hotels' });
  });

  it('decodes a Korean nearby-place route', () => {
    setPath(`/destination/1/${encodeURIComponent('명동')}`);
    expect(readTravelRoute()).toMatchObject({
      placeId: 1,
      spot: { koreanName: '명동' },
      service: null,
    });
  });

  it('rejects unknown destinations and unsupported service names', () => {
    setPath('/destination/999');
    expect(readTravelRoute()).toEqual({ placeId: null, spot: null, service: null });

    setPath('/destination/1/service/unknown');
    expect(readTravelRoute()).toEqual({ placeId: null, spot: null, service: null });
  });

  it('handles a trailing slash', () => {
    setPath('/destination/1/');
    expect(readTravelRoute()).toEqual({ placeId: 1, spot: null, service: null });
  });
});
