import { findTravelDeal, travelDeals } from '../data/travelDeals';
import { getBudgetPlaces } from './travelHelpers';
import { CustomizedDealItineraryStop, DealBudgetTier, DealCustomizationPreferences, ImportedDealStop, TravelDeal } from '../types/travelDeals';
import { readStoredJSONResult, writeStoredJSON } from './storage';

export const DEAL_FAVORITES_STORAGE_KEY = 'kabocha-travel-deal-favorites-v1';
export const IMPORTED_DEAL_STOPS_STORAGE_KEY = 'kabocha-imported-deal-stops-v1';

export const readDealFavorites = () => {
  const result = readStoredJSONResult<unknown>(DEAL_FAVORITES_STORAGE_KEY, []);
  const favorites = Array.isArray(result.value)
    ? result.value.filter((id): id is string => typeof id === 'string' && travelDeals.some((deal) => deal.id === id))
    : [];
  return { favorites: Array.from(new Set(favorites)), error: result.error || !Array.isArray(result.value) };
};

export const writeDealFavorites = (favorites: string[]) => writeStoredJSON(DEAL_FAVORITES_STORAGE_KEY, favorites);

const isValidImportedStop = (value: unknown): value is ImportedDealStop => {
  if (!value || typeof value !== 'object') return false;
  const stop = value as Partial<ImportedDealStop>;
  if (typeof stop.id !== 'string' || typeof stop.packageId !== 'string' || typeof stop.day !== 'number' || typeof stop.stopKoreanName !== 'string' || typeof stop.schedule !== 'string') return false;
  const deal = findTravelDeal(stop.packageId);
  return !!deal && deal.itinerary.some((item) => item.day === stop.day && item.koreanName === stop.stopKoreanName);
};

export const readImportedDealStops = () => {
  const result = readStoredJSONResult<unknown>(IMPORTED_DEAL_STOPS_STORAGE_KEY, []);
  const invalidEntry = Array.isArray(result.value) && result.value.some((stop) => !isValidImportedStop(stop));
  const importedStops = Array.isArray(result.value) ? result.value.filter(isValidImportedStop) : [];
  return { stops: importedStops, error: result.error || !Array.isArray(result.value) || invalidEntry };
};

export const writeImportedDealStops = (stops: ImportedDealStop[]) => writeStoredJSON(IMPORTED_DEAL_STOPS_STORAGE_KEY, stops);

export const addDealToPlanner = (current: ImportedDealStop[], deal: TravelDeal) => {
  if (current.some((stop) => stop.packageId === deal.id)) return { stops: current, added: false };
  const stops = deal.itinerary.map((stop) => ({
    id: `${deal.id}:${stop.day}:${encodeURIComponent(stop.koreanName)}`,
    packageId: deal.id,
    day: stop.day,
    stopKoreanName: stop.koreanName,
    schedule: stop.time,
  }));
  return { stops: [...current, ...stops], added: true };
};

export const updateImportedDealStop = (stops: ImportedDealStop[], id: string, schedule: string) =>
  stops.map((stop) => stop.id === id ? { ...stop, schedule: schedule.slice(0, 500) } : stop);

export const removeImportedDealStop = (stops: ImportedDealStop[], id: string) =>
  stops.filter((stop) => stop.id !== id);

export const filterTravelDeals = (deals: TravelDeal[], filters: {
  cityId?: number;
  durationDays?: number;
  style?: string;
  travelerType?: string;
  minDailyBudgetKrw?: number;
  favoritesOnly?: boolean;
  favorites?: string[];
}) => deals.filter((deal) =>
  (filters.cityId === undefined || deal.destinationId === filters.cityId)
  && (filters.durationDays === undefined || deal.durationDays === filters.durationDays)
  && (filters.style === undefined || deal.category === filters.style)
  && (filters.travelerType === undefined || deal.travelerTypes.includes(filters.travelerType as TravelDeal['travelerTypes'][number]))
  && (filters.minDailyBudgetKrw === undefined || deal.dailyBudgetRangeKrw.min >= filters.minDailyBudgetKrw)
  && (!filters.favoritesOnly || filters.favorites?.includes(deal.id) === true),
);

const paceLimits: Record<DealCustomizationPreferences['pace'], number> = { relaxed: 2, normal: 3, active: 4 };

const budgetTierFor = (dailyBudgetKrw: number): DealBudgetTier =>
  dailyBudgetKrw >= 200000 ? 'comfort' : dailyBudgetKrw >= 100000 ? 'standard' : 'budget';

const budgetTierOrder: Record<DealBudgetTier, number> = { budget: 0, standard: 1, comfort: 2 };

export const customizeDealItinerary = (deal: TravelDeal, preferences: DealCustomizationPreferences) => {
  const matchingStops = deal.itinerary.filter((stop) => stop.styles.includes(preferences.style));
  const availableStops = matchingStops.length ? matchingStops : deal.itinerary;
  const budgetTier = budgetTierFor(preferences.dailyBudgetKrw);
  const maxBudgetTier = budgetTierOrder[budgetTier];
  const activityTierByKoreanName = new Map<string, DealBudgetTier>();

  // These existing name-based groups guide preferences; they are not verified activity prices.
  (['budget', 'standard', 'comfort'] as const).forEach((tier, index) => {
    getBudgetPlaces(deal.destinationId, index).forEach((place) => {
      if (!activityTierByKoreanName.has(place.koreanName)) {
        activityTierByKoreanName.set(place.koreanName, tier);
      }
    });
  });

  const budgetEligibleStops: CustomizedDealItineraryStop[] = availableStops.flatMap((stop) => {
    const activityBudgetTier = activityTierByKoreanName.get(stop.koreanName);
    if (!activityBudgetTier || budgetTierOrder[activityBudgetTier] > maxBudgetTier) return [];
    return [{ ...stop, activityBudgetTier, costEstimateKrw: null }];
  });
  budgetEligibleStops.sort((a, b) => budgetTierOrder[a.activityBudgetTier] - budgetTierOrder[b.activityBudgetTier]);
  const maxStops = paceLimits[preferences.pace] * preferences.durationDays;
  const selectedStops = budgetEligibleStops.slice(0, maxStops);
  const days = Array.from({ length: preferences.durationDays }, (_, index) => ({ day: index + 1, stops: [] as CustomizedDealItineraryStop[] }));
  selectedStops.forEach((stop, index) => {
    const dayIndex = Math.min(days.length - 1, Math.floor(index * days.length / selectedStops.length));
    days[dayIndex].stops.push(stop);
  });
  const budgetMessage = selectedStops.length
    ? `Đã ưu tiên nhóm hoạt động ${budgetTier}. Dữ liệu giá vé và chi phí từng điểm chưa có; không thể xác nhận tổng chi phí nằm trong ngân sách đã chọn.`
    : `Không có điểm dừng được xếp vào nhóm hoạt động ${budgetTier} trong phong cách và gói này. Chi phí từng điểm cũng chưa có dữ liệu để xác nhận khả năng phù hợp ngân sách.`;
  return { days, preferences, styleFallback: matchingStops.length === 0, budgetTier, budgetMessage };
};

export const getDealStop = (stop: ImportedDealStop) =>
  findTravelDeal(stop.packageId)?.itinerary.find((item) => item.day === stop.day && item.koreanName === stop.stopKoreanName);
