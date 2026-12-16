import React from 'react';
import ReactDOM from 'react-dom';
import { renderToString } from 'react-dom/server';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { TravelDealDetailPage, TravelDealsCatalogPage } from '../components/TravelDeals';
import { travelDeals } from '../data/travelDeals';
import { addDealToPlanner, customizeDealItinerary, filterTravelDeals, readDealFavorites, readImportedDealStops, removeImportedDealStop, updateImportedDealStop, writeDealFavorites, writeImportedDealStops } from '../utils/travelDeals';
import { getBudgetPlaces } from '../utils/travelHelpers';
import { DealBudgetTier, DealCustomizationPreferences, DealStyle } from '../types/travelDeals';

let container: HTMLDivElement;

const render = (node: React.ReactElement) => {
  act(() => { ReactDOM.render(node, container); });
};

const createBudgetProfileDeal = () => {
  const templateStop = travelDeals[0].itinerary[0];
  if (!templateStop) throw new Error('Expected the Seoul package to have an itinerary stop.');
  const budgetStops = [0, 1, 2].flatMap((tier) => getBudgetPlaces(travelDeals[0].destinationId, tier).map((place) => ({
    ...templateStop,
    placeName: place.name,
    koreanName: place.koreanName,
    styles: ['culture'] as DealStyle[],
  })));
  const foodStop = getBudgetPlaces(travelDeals[0].destinationId, 0)[0];
  if (foodStop) {
    budgetStops.push({
      ...templateStop,
      placeName: foodStop.name,
      koreanName: foodStop.koreanName,
      styles: ['food'] as DealStyle[],
    });
  }
  return { ...travelDeals[0], itinerary: budgetStops };
};

beforeEach(() => {
  window.localStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  act(() => { ReactDOM.unmountComponentAtNode(container); });
  container.remove();
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');
});

describe('KABOCHA Travel Deals catalog and details', () => {
  it('renders all six packages and the digital-only price disclosure', () => {
    const html = renderToString(
      <TravelDealsCatalogPage favorites={[]} onToggleFavorite={vi.fn()} onOpenDeal={vi.fn()} onBack={vi.fn()}/>,
    );
    expect(travelDeals).toHaveLength(6);
    for (const deal of travelDeals) expect(html).toContain(deal.title);
    expect(html).toContain('₩9,900');
    expect(html).toContain('chưa được tích hợp');
  });

  it('renders package itinerary, map links, estimates and exclusions', () => {
    const deal = travelDeals.find((item) => item.id === 'seoul-city-escape');
    if (!deal) throw new Error('Expected the Seoul package to exist.');
    const html = renderToString(
      <TravelDealDetailPage deal={deal} favorites={[]} importedPackageIds={[]} onToggleFavorite={vi.fn()} onAddToPlanner={() => true} onOpenPlanner={vi.fn()} onBack={vi.fn()}/>,
    );
    expect(html).toContain('Seoul City Escape');
    expect(html).toContain('₩9,900');
    expect(html).toContain('Vé máy bay');
    expect(html).toContain('Naver Maps');
    expect(html).toContain('Thời gian di chuyển chưa được xác minh');
    expect(html).toContain('MAKE IT YOUR TRIP');
  });

  it('resolves catalog and package detail on directly loaded deal routes', () => {
    window.history.replaceState({}, '', '/deals');
    const catalogHtml = renderToString(<App/>);
    expect(catalogHtml).toContain('deal-catalog-title');
    expect(catalogHtml).toContain('Incheon Day Trip');

    window.history.replaceState({}, '', '/deals/seoul-city-escape');
    const detailHtml = renderToString(<App/>);
    expect(detailHtml).toContain('travel-deal-itinerary-title');
    expect(detailHtml).toContain('Seoul City Escape');
  });

  it('filters catalog packages by city, duration, style, traveler and minimum daily budget', () => {
    const filtered = filterTravelDeals(travelDeals, {
      cityId: 8,
      durationDays: 1,
      style: 'culture',
      travelerType: 'solo',
      minDailyBudgetKrw: 50000,
    });
    expect(filtered.map((deal) => deal.id)).toEqual(['jeonju-culture']);
    expect(filterTravelDeals(travelDeals, { minDailyBudgetKrw: 50000 })).toHaveLength(6);
    expect(filterTravelDeals(travelDeals, { minDailyBudgetKrw: 100000 })).toEqual([]);
    expect(filterTravelDeals(travelDeals, { minDailyBudgetKrw: 200000 })).toEqual([]);
    expect(filterTravelDeals(travelDeals, {})).toHaveLength(6);
  });

  it('includes packages exactly on the minimum daily budget threshold', () => {
    const thresholdDeals = [
      { ...travelDeals[0], id: 'below-threshold', dailyBudgetRangeKrw: { min: 99999, max: 150000 } },
      { ...travelDeals[1], id: 'exact-threshold', dailyBudgetRangeKrw: { min: 100000, max: 150000 } },
      { ...travelDeals[2], id: 'above-threshold', dailyBudgetRangeKrw: { min: 100001, max: 150000 } },
    ];

    expect(filterTravelDeals(thresholdDeals, { minDailyBudgetKrw: 100000 }).map((deal) => deal.id))
      .toEqual(['exact-threshold', 'above-threshold']);
    expect(filterTravelDeals(thresholdDeals, { minDailyBudgetKrw: 150001 })).toEqual([]);
  });

  it('updates the visible packages when selecting or clearing the budget filter', () => {
    render(<TravelDealsCatalogPage favorites={[]} onToggleFavorite={vi.fn()} onOpenDeal={vi.fn()} onBack={vi.fn()}/>);
    const budgetSelect = container.querySelector<HTMLSelectElement>('select[aria-label="Lọc theo ngân sách"]');
    if (!budgetSelect) throw new Error('Budget filter is missing.');

    const chooseBudget = (value: string) => {
      act(() => {
        budgetSelect.value = value;
        budgetSelect.dispatchEvent(new Event('change', { bubbles: true }));
      });
    };

    chooseBudget('50000');
    expect(container.querySelectorAll('.travel-deal-card')).toHaveLength(6);

    chooseBudget('100000');
    expect(container.querySelector('.travel-deal-empty')).not.toBeNull();

    chooseBudget('200000');
    expect(container.querySelector('.travel-deal-empty')).not.toBeNull();

    chooseBudget('');
    expect(container.querySelectorAll('.travel-deal-card')).toHaveLength(6);
  });

  it('persists valid favorites and safely discards unknown package IDs', () => {
    expect(writeDealFavorites(['seoul-city-escape', 'unknown', 'seoul-city-escape'])).toBe(true);
    expect(readDealFavorites()).toEqual({ favorites: ['seoul-city-escape'], error: false });
    window.localStorage.setItem('kabocha-travel-deal-favorites-v1', '{broken');
    expect(readDealFavorites()).toEqual({ favorites: [], error: true });
  });

  it('uses the daily budget to select progressively broader activity groups', () => {
    const deal = createBudgetProfileDeal();
    const resultForBudget = (dailyBudgetKrw: number) => customizeDealItinerary(deal, {
      durationDays: 3,
      style: 'culture',
      dailyBudgetKrw,
      pace: 'active',
    });
    const budget = resultForBudget(50000);
    const standard = resultForBudget(100000);
    const comfort = resultForBudget(200000);
    const stopNames = (result: ReturnType<typeof customizeDealItinerary>) => result.days.flatMap((day) => day.stops.map((stop) => stop.koreanName));

    expect(budget.budgetTier).toBe('budget');
    expect(standard.budgetTier).toBe('standard');
    expect(comfort.budgetTier).toBe('comfort');
    expect(stopNames(budget)).toHaveLength(4);
    expect(stopNames(standard)).toHaveLength(8);
    expect(stopNames(comfort)).toHaveLength(11);
    expect(stopNames(budget)).not.toEqual(stopNames(comfort));
    expect(budget.days.flatMap((day) => day.stops).every((stop) => stop.costEstimateKrw === null)).toBe(true);
    expect(comfort.days.flatMap((day) => day.stops).some((stop) => stop.activityBudgetTier === 'comfort')).toBe(true);
    expect(standard.days.flatMap((day) => day.stops).some((stop) => stop.activityBudgetTier === 'comfort')).toBe(false);

    const activityTierOrder: Record<DealBudgetTier, number> = { budget: 0, standard: 1, comfort: 2 };
    for (const result of [budget, standard, comfort]) {
      expect(result.days.flatMap((day) => day.stops).every((stop) =>
        activityTierOrder[stop.activityBudgetTier] <= activityTierOrder[result.budgetTier],
      )).toBe(true);
    }

    const budgetNames = new Set(stopNames(budget));
    const standardNames = new Set(stopNames(standard));
    expect([...budgetNames].every((name) => standardNames.has(name))).toBe(true);
    expect([...standardNames].every((name) => stopNames(comfort).includes(name))).toBe(true);
  });

  it('handles unknown activity prices without inventing costs or claiming budget fit', () => {
    const deal = createBudgetProfileDeal();
    const unknownStop = { ...deal.itinerary[0], placeName: 'Unclassified stop', koreanName: '미분류 장소' };
    const result = customizeDealItinerary({ ...deal, itinerary: [unknownStop] }, {
      durationDays: 1,
      style: 'culture',
      dailyBudgetKrw: 200000,
      pace: 'normal',
    });

    expect(result.days.flatMap((day) => day.stops)).toEqual([]);
    expect(result.budgetMessage).toContain('Chi phí');
    expect(result.budgetMessage).toContain('xác nhận');
  });

  it('preserves duration, style and pace customization', () => {
    const deal = createBudgetProfileDeal();
    const preferences: DealCustomizationPreferences = { durationDays: 2, style: 'culture', dailyBudgetKrw: 200000, pace: 'relaxed' };
    const relaxed = customizeDealItinerary(deal, preferences);
    const active = customizeDealItinerary(deal, { ...preferences, pace: 'active' });
    const shorter = customizeDealItinerary(deal, { ...preferences, durationDays: 1 });

    expect(relaxed.days).toHaveLength(2);
    expect(relaxed.days.flatMap((day) => day.stops)).toHaveLength(4);
    expect(relaxed.days.flatMap((day) => day.stops).every((stop) => stop.styles.includes('culture'))).toBe(true);
    expect(active.days.flatMap((day) => day.stops).length).toBeGreaterThan(relaxed.days.flatMap((day) => day.stops).length);
    expect(shorter.days).toHaveLength(1);
    expect(relaxed.styleFallback).toBe(false);
  });

  it('explains in the customizer when no activity matches the selected budget tier', () => {
    const deal = createBudgetProfileDeal();
    const unknownStop = { ...deal.itinerary[0], placeName: 'Unclassified stop', koreanName: '미분류 장소' };
    render(
      <TravelDealDetailPage
        deal={{ ...deal, itinerary: [unknownStop] }}
        favorites={[]}
        importedPackageIds={[]}
        onToggleFavorite={vi.fn()}
        onAddToPlanner={() => true}
        onOpenPlanner={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    const form = container.querySelector('form.travel-deal-customizer-form');
    if (!form) throw new Error('Customizer form is missing.');
    act(() => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });

    expect(container.querySelector('.travel-deal-customized-budget-note')?.textContent).toContain('Không có điểm dừng');
    expect(container.textContent).toContain('Chi phí từng điểm cũng chưa có dữ liệu');
  });

  it('displays the unknown cost status for generated stops', () => {
    render(
      <TravelDealDetailPage
        deal={createBudgetProfileDeal()}
        favorites={[]}
        importedPackageIds={[]}
        onToggleFavorite={vi.fn()}
        onAddToPlanner={() => true}
        onOpenPlanner={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    const form = container.querySelector('form.travel-deal-customizer-form');
    if (!form) throw new Error('Customizer form is missing.');
    act(() => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });

    expect(container.querySelector('.travel-deal-customized-budget-note')?.textContent).toContain('không thể xác nhận');
    expect(container.textContent).toContain('Chi phí hoạt động: chưa có dữ liệu.');
  });

  it('adds a package once, persists its stops, and supports editing and removing individual stops', () => {
    const deal = travelDeals.find((item) => item.id === 'busan-ocean-escape');
    if (!deal) throw new Error('Expected the Busan package to exist.');
    const first = addDealToPlanner([], deal);
    expect(first.added).toBe(true);
    expect(first.stops).toHaveLength(deal.itinerary.length);
    const duplicate = addDealToPlanner(first.stops, deal);
    expect(duplicate.added).toBe(false);
    expect(duplicate.stops).toBe(first.stops);
    const changed = updateImportedDealStop(first.stops, first.stops[0].id, 'Chiều · chỉnh sửa');
    expect(changed[0].schedule).toBe('Chiều · chỉnh sửa');
    expect(removeImportedDealStop(changed, changed[0].id)).toHaveLength(changed.length - 1);
    expect(writeImportedDealStops(changed)).toBe(true);
    expect(readImportedDealStops().stops).toEqual(changed);
  });

  it('restores imported package stops when the planner route is loaded directly', () => {
    const imported = addDealToPlanner([], travelDeals[0]);
    writeImportedDealStops(imported.stops);
    window.history.replaceState({}, '', '/planner');
    const html = renderToString(<App/>);
    expect(html).toContain('planner-imported-deals-title');
    expect(html).toContain('Gyeongbokgung Palace');
  });

  it('ignores malformed imported planner data without throwing', () => {
    window.localStorage.setItem('kabocha-imported-deal-stops-v1', '[{"id":"invalid","packageId":"missing","day":1,"stopKoreanName":"x","schedule":"x"}]');
    expect(readImportedDealStops()).toEqual({ stops: [], error: true });
    window.localStorage.setItem('kabocha-imported-deal-stops-v1', '{broken');
    expect(readImportedDealStops()).toEqual({ stops: [], error: true });
  });

  it('shows feedback when adding a package from its detail page to the planner', () => {
    const deal = travelDeals[0];
    const addToPlanner = vi.fn(() => true);
    render(<TravelDealDetailPage deal={deal} favorites={[]} importedPackageIds={[]} onToggleFavorite={vi.fn()} onAddToPlanner={addToPlanner} onOpenPlanner={vi.fn()} onBack={vi.fn()}/>);
    const button = Array.from(container.querySelectorAll('button')).find((item) => item.textContent?.includes('Thêm vào My Planner'));
    if (!button) throw new Error('Planner import button is missing.');
    act(() => { button.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(addToPlanner).toHaveBeenCalledWith(deal.id);
    expect(container.textContent).toContain('Đã thêm các điểm dừng vào planner');
  });

  it('toggles a saved package from a catalog card', () => {
    const onToggleFavorite = vi.fn();
    render(<TravelDealsCatalogPage favorites={[]} onToggleFavorite={onToggleFavorite} onOpenDeal={vi.fn()} onBack={vi.fn()}/>);
    const button = container.querySelector<HTMLButtonElement>('button[aria-label="Lưu Seoul City Escape"]');
    if (!button) throw new Error('Package favorite button is missing.');
    act(() => { button.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(onToggleFavorite).toHaveBeenCalledWith('seoul-city-escape');
  });
});

