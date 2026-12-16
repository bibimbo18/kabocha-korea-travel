import { beforeEach, describe, expect, it } from 'vitest';
import { getTravelDayCount, moveItineraryStop, normalizeItineraryPlan, readItineraryPlan, readItineraryPlanResult, reconcileItineraryStops, validateItineraryStopDate, validateTravelDateRange, writeItineraryPlan } from '../utils/itinerary';
import { ITINERARY_PLAN_STORAGE_KEY } from '../utils/storage';

beforeEach(() => window.localStorage.clear());

describe('itinerary persistence and date helpers', () => {
  it('saves and restores ordered stops, travel dates, and daily schedules', () => {
    const plan = {
      startDate: '2027-04-10',
      endDate: '2027-04-12',
      stops: [{ destinationId: 2, date: '2027-04-11', schedule: 'Haeundae\nJagalchi' }],
    };

    expect(writeItineraryPlan(plan)).toBe(true);
    expect(readItineraryPlan()).toEqual(plan);
  });

  it('reports unreadable saved data instead of treating it as an empty plan', () => {
    window.localStorage.setItem(ITINERARY_PLAN_STORAGE_KEY, '{broken');
    expect(readItineraryPlanResult()).toEqual({
      plan: { startDate: '', endDate: '', stops: [] },
      error: true,
    });
  });

  it('rejects invalid date order and dates outside the trip', () => {
    expect(validateTravelDateRange('2027-04-12', '2027-04-10')).toHaveProperty('endDate');
    expect(validateTravelDateRange('2027-04-10', '')).toHaveProperty('endDate');
    expect(validateItineraryStopDate('2027-04-13', '2027-04-10', '2027-04-12')).toMatch(/sau ngày kết thúc/);
    expect(getTravelDayCount('2027-04-10', '2027-04-12')).toBe(3);
    expect(getTravelDayCount('2027-04-12', '2027-04-10')).toBe(0);
  });

  it('normalizes malformed saved plans and keeps only one stop per destination', () => {
    expect(normalizeItineraryPlan({
      startDate: '2027-02-31',
      endDate: '2027-02-01',
      stops: [
        { destinationId: 2, date: '2027-02-31', schedule: 3 },
        { destinationId: 2, date: '', schedule: 'Busan day' },
      ],
    })).toEqual({
      startDate: '',
      endDate: '2027-02-01',
      stops: [{ destinationId: 2, date: '', schedule: '' }],
    });
  });

  it('reconciles destination changes without losing order and supports reordering', () => {
    const plan = normalizeItineraryPlan({
      startDate: '',
      endDate: '',
      stops: [{ destinationId: 2, date: '', schedule: 'Morning' }, { destinationId: 99, date: '', schedule: '' }],
    });
    const stops = reconcileItineraryStops(plan, [1, 2]);

    expect(stops.stops.map((stop) => stop.destinationId)).toEqual([2, 1]);
    expect(moveItineraryStop(stops.stops, 2, 1).map((stop) => stop.destinationId)).toEqual([1, 2]);
    expect(moveItineraryStop(stops.stops, 2, -1)).toBe(stops.stops);
  });
});
