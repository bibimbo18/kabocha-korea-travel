import { beforeEach, describe, expect, it } from 'vitest';
import destinations from '../data/destinations';
import {
  clearSharedCityItinerary,
  readSharedItineraryResult,
  removeSharedPlannerDestination,
  saveGeneratedCityItinerary,
  saveSharedPlannerPlan,
  SharedCityItinerary,
  updateSharedPlannerStop,
} from '../utils/sharedItinerary';
import { SHARED_ITINERARY_STORAGE_KEY } from '../utils/sharedItinerary';

const samplePlan = (cityId = 1): SharedCityItinerary => ({
  cityId,
  days: 2,
  styles: ['food', 'history'],
  itinerary: [{
    destinationId: cityId,
    theme: 'Trung tâm',
    intro: 'Khám phá thành phố.',
    plannerSchedule: '',
    items: [{ time: '09:00', duration: '60 phút', title: 'Điểm tham quan', detail: 'Mô tả', category: 'Tham quan' }],
  }],
});

beforeEach(() => window.localStorage.clear());

describe('shared itinerary storage', () => {
  it('migrates legacy plans once without deleting data or duplicating itinerary entries', () => {
    const legacy = {
      ...samplePlan(),
      itinerary: [{
        ...samplePlan().itinerary[0],
        items: [
          ...samplePlan().itinerary[0].items,
          ...samplePlan().itinerary[0].items,
        ],
      }],
    };
    window.localStorage.setItem('kabocha-my-itinerary-v1', JSON.stringify(legacy));
    window.localStorage.setItem('kabocha-my-itinerary-v1-city-1', JSON.stringify(legacy));
    window.localStorage.setItem('kabocha-itinerary-plan-v1', JSON.stringify({
      startDate: '2027-04-10',
      endDate: '2027-04-12',
      stops: [{ destinationId: 1, date: '2027-04-11', schedule: 'Ghi chú đã có' }],
    }));

    const result = readSharedItineraryResult();
    expect(result.state.cityPlans['1']?.itinerary).toHaveLength(1);
    expect(result.state.cityPlans['1']?.itinerary[0].items).toHaveLength(1);
    expect(result.state.planner.stops).toEqual([{ destinationId: 1, date: '2027-04-11', schedule: 'Ghi chú đã có' }]);
    expect(window.localStorage.getItem('kabocha-my-itinerary-v1')).not.toBeNull();
    expect(window.localStorage.getItem('kabocha-my-itinerary-v1-city-1')).not.toBeNull();
    expect(readSharedItineraryResult().state.cityPlans['1']?.itinerary[0].items).toHaveLength(1);
  });

  it('exposes generated My Itinerary data and planner edits through the same store', () => {
    saveGeneratedCityItinerary(samplePlan());
    const afterGeneration = readSharedItineraryResult().state;
    expect(afterGeneration.selectedDestinationIds).toContain(1);
    expect(afterGeneration.planner.stops[0].schedule).toContain('Điểm tham quan');

    saveSharedPlannerPlan({
      startDate: '2027-04-10',
      endDate: '2027-04-12',
      stops: [{ destinationId: 1, date: '2027-04-11', schedule: 'Lịch đã chỉnh trong Planner' }],
    });
    const afterPlannerEdit = readSharedItineraryResult().state;
    expect(afterPlannerEdit.cityPlans['1'].itinerary[0].plannerSchedule).toBe('Lịch đã chỉnh trong Planner');
    expect(afterPlannerEdit.planner.stops[0].date).toBe('2027-04-11');

    updateSharedPlannerStop(1, { schedule: 'Ghi chú cập nhật từ My Itinerary' });
    expect(readSharedItineraryResult().state.planner.stops[0].schedule).toBe('Ghi chú cập nhật từ My Itinerary');
    expect(readSharedItineraryResult().state.cityPlans['1'].itinerary[0].plannerSchedule).toBe('Ghi chú cập nhật từ My Itinerary');
  });

  it('removes generated details without re-importing the retained legacy copy', () => {
    const legacy = samplePlan();
    window.localStorage.setItem('kabocha-my-itinerary-v1-city-1', JSON.stringify(legacy));
    readSharedItineraryResult();
    clearSharedCityItinerary(1);

    expect(readSharedItineraryResult().state.cityPlans['1']).toBeUndefined();
    expect(readSharedItineraryResult().state.planner.stops).toEqual([{ destinationId: 1, date: '', schedule: '' }]);
    expect(window.localStorage.getItem('kabocha-my-itinerary-v1-city-1')).not.toBeNull();
  });

  it('preserves a manually edited planner schedule when generated details are removed', () => {
    saveGeneratedCityItinerary(samplePlan());
    updateSharedPlannerStop(1, { schedule: 'Ghi chú do người dùng tự nhập' });
    clearSharedCityItinerary(1);

    expect(readSharedItineraryResult().state.cityPlans['1']).toBeUndefined();
    expect(readSharedItineraryResult().state.planner.stops[0].schedule).toBe('Ghi chú do người dùng tự nhập');
  });

  it('removes a planner destination from selected destinations, stops, and generated city plans', () => {
    saveGeneratedCityItinerary(samplePlan());
    saveGeneratedCityItinerary(samplePlan(2));
    removeSharedPlannerDestination(1);

    const state = readSharedItineraryResult().state;
    expect(state.selectedDestinationIds).not.toContain(1);
    expect(state.planner.stops.map((stop) => stop.destinationId)).toEqual([2]);
    expect(state.cityPlans['1']).toBeUndefined();
    expect(state.cityPlans['2']).toBeDefined();
  });

  it('backs up malformed shared data and migrates valid legacy data safely', () => {
    const city = destinations[0];
    window.localStorage.setItem(SHARED_ITINERARY_STORAGE_KEY, '{broken');
    window.localStorage.setItem('kabocha-my-itinerary-v1-city-1', JSON.stringify({
      cityId: 1,
      days: 2,
      styles: ['food'],
      itinerary: [{ destination: city, theme: 'Ngày 1', intro: 'Mô tả', items: [] }],
    }));

    const result = readSharedItineraryResult();
    expect(result.error).toBe(true);
    expect(result.state.cityPlans['1']?.itinerary[0].destinationId).toBe(1);
    expect(window.localStorage.getItem(`${SHARED_ITINERARY_STORAGE_KEY}-recovery-backup`)).toBe('{broken');
  });
});
