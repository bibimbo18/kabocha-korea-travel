import destinations from '../data/destinations';
import { ItineraryPlan, ItineraryStop } from '../types';
import { normalizeItineraryPlan } from './itinerary';
import { readStoredJSONResult, writeStoredJSON } from './storage';

export const SHARED_ITINERARY_STORAGE_KEY = 'kabocha-shared-itinerary-v1';
const SHARED_ITINERARY_CHANGE_EVENT = 'kabocha:shared-itinerary-change';
const LEGACY_MY_ITINERARY_KEY = 'kabocha-my-itinerary-v1';
const LEGACY_DESTINATIONS_KEY = 'kabocha-saved-destinations-v1';

export type MyItineraryStyle = 'food' | 'shopping' | 'history' | 'nature';
export type MyItineraryScheduleItem = {
  time: string;
  duration: string;
  title: string;
  detail: string;
  category: string;
  mapQuery?: string;
};
export type SharedItineraryDay = {
  destinationId: number;
  theme: string;
  intro: string;
  items: MyItineraryScheduleItem[];
  plannerSchedule: string;
};
export type SharedCityItinerary = {
  cityId: number;
  days: 2 | 3 | 5 | 7;
  styles: MyItineraryStyle[];
  itinerary: SharedItineraryDay[];
};
export type SharedItineraryState = {
  version: 1;
  legacyMigrationComplete: boolean;
  selectedDestinationIds: number[];
  planner: ItineraryPlan;
  cityPlans: Record<string, SharedCityItinerary>;
};
export type SharedItineraryReadResult = { state: SharedItineraryState; error: boolean };
export type SharedItineraryWriteResult = { state: SharedItineraryState; saved: boolean };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isDestinationId = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && destinations.some((place) => place.id === value);

const validStyles: MyItineraryStyle[] = ['food', 'shopping', 'history', 'nature'];
const validDayCounts = [2, 3, 5, 7] as const;

const normalizeCityPlan = (value: unknown, fallbackCityId?: number): SharedCityItinerary | null => {
  if (!isRecord(value)) return null;
  const cityId = isDestinationId(value.cityId) ? value.cityId : fallbackCityId;
  if (!isDestinationId(cityId)) return null;
  const days = validDayCounts.includes(value.days as typeof validDayCounts[number])
    ? value.days as SharedCityItinerary['days']
    : 3;
  const styles: MyItineraryStyle[] = Array.isArray(value.styles)
    ? value.styles.filter((style): style is MyItineraryStyle => typeof style === 'string' && validStyles.includes(style as MyItineraryStyle))
    : ['food', 'history'];
  const itinerary = Array.isArray(value.itinerary)
    ? value.itinerary.flatMap((candidate): SharedItineraryDay[] => {
        if (!isRecord(candidate)) return [];
        const legacyDestinationId = isRecord(candidate.destination) ? Number(candidate.destination.id) : null;
        const destinationId = isDestinationId(candidate.destinationId)
          ? candidate.destinationId
          : isDestinationId(legacyDestinationId) ? legacyDestinationId : null;
        if (!destinationId || typeof candidate.theme !== 'string' || typeof candidate.intro !== 'string' || !Array.isArray(candidate.items)) return [];
        const items = candidate.items.flatMap((item): MyItineraryScheduleItem[] => {
          if (!isRecord(item) || typeof item.time !== 'string' || typeof item.duration !== 'string' ||
            typeof item.title !== 'string' || typeof item.detail !== 'string' || typeof item.category !== 'string' ||
            (item.mapQuery !== undefined && typeof item.mapQuery !== 'string')) return [];
          return [{
            time: item.time,
            duration: item.duration,
            title: item.title,
            detail: item.detail,
            category: item.category,
            ...(typeof item.mapQuery === 'string' ? { mapQuery: item.mapQuery } : {}),
          }];
        });
        return [{
          destinationId,
          theme: candidate.theme,
          intro: candidate.intro,
          items,
          plannerSchedule: typeof candidate.plannerSchedule === 'string' ? candidate.plannerSchedule.slice(0, 2000) : '',
        }];
      })
    : [];
  return { cityId, days, styles, itinerary };
};

const normalizeState = (value: unknown): SharedItineraryState | null => {
  if (!isRecord(value) || value.version !== 1) return null;
  const rawPlanner = isRecord(value.planner) ? value.planner : {};
  const normalizedPlanner = normalizeItineraryPlan(rawPlanner);
  const planner: ItineraryPlan = {
    ...normalizedPlanner,
    stops: normalizedPlanner.stops.filter((stop) => isDestinationId(stop.destinationId)),
  };
  const selectedDestinationIds = Array.isArray(value.selectedDestinationIds)
    ? Array.from(new Set(value.selectedDestinationIds.filter(isDestinationId)))
    : [];
  const cityPlans: Record<string, SharedCityItinerary> = {};
  if (isRecord(value.cityPlans)) {
    Object.entries(value.cityPlans).forEach(([key, candidate]) => {
      const plan = normalizeCityPlan(candidate, Number(key));
      if (plan) cityPlans[String(plan.cityId)] = plan;
    });
  }
  return {
    version: 1,
    legacyMigrationComplete: value.legacyMigrationComplete === true,
    selectedDestinationIds,
    planner,
    cityPlans,
  };
};

const emptyState = (): SharedItineraryState => ({
  version: 1,
  legacyMigrationComplete: false,
  selectedDestinationIds: [],
  planner: { startDate: '', endDate: '', stops: [] },
  cityPlans: {},
});

const scheduleSummary = (days: SharedItineraryDay[], destinationId: number): string =>
  days.flatMap((day, index) => day.destinationId === destinationId
    ? [`NGÀY ${index + 1} · ${day.theme}`, ...day.items.map((item) => `${item.time} · ${item.title}`)]
    : []).join('\n').slice(0, 2000);

const mergeCityPlans = (first: SharedCityItinerary, next: SharedCityItinerary): SharedCityItinerary => {
  const itinerary = [...first.itinerary];
  next.itinerary.forEach((day, index) => {
    const current = itinerary[index];
    if (!current || current.destinationId !== day.destinationId) {
      itinerary.push(day);
      return;
    }
    const seenItems = new Set<string>();
    const items = [...current.items, ...day.items].filter((item) => {
      const key = `${item.time}\u0000${item.title}`;
      if (seenItems.has(key)) return false;
      seenItems.add(key);
      return true;
    });
    itinerary[index] = {
      ...current,
      ...day,
      items,
      plannerSchedule: day.plannerSchedule || current.plannerSchedule,
    };
  });
  return {
    ...first,
    ...next,
    itinerary,
    styles: Array.from(new Set([...first.styles, ...next.styles])),
    days: Math.max(first.days, next.days) as SharedCityItinerary['days'],
  };
};

const safeRead = (key: string): { value: unknown; present: boolean; error: boolean } => {
  const result = readStoredJSONResult<unknown>(key, null);
  let present = false;
  try {
    present = window.localStorage.getItem(key) !== null;
  } catch {
    return { value: null, present: false, error: true };
  }
  return { value: result.value, present, error: result.error };
};

const readLegacyData = (): { state: SharedItineraryState; error: boolean } => {
  let error = false;
  const legacyPlanRead = safeRead('kabocha-itinerary-plan-v1');
  error ||= legacyPlanRead.error;
  const planner = legacyPlanRead.present ? normalizeItineraryPlan(legacyPlanRead.value) : emptyState().planner;

  const savedDestinationsRead = safeRead(LEGACY_DESTINATIONS_KEY);
  error ||= savedDestinationsRead.error;
  const savedDestinationIds = Array.isArray(savedDestinationsRead.value)
    ? savedDestinationsRead.value.flatMap((item): number[] => {
        const id = isRecord(item) ? Number(item.id) : item;
        return isDestinationId(id) ? [id] : [];
      })
    : [];

  let legacyKeys: string[] = [];
  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key === LEGACY_MY_ITINERARY_KEY || key?.startsWith(`${LEGACY_MY_ITINERARY_KEY}-city-`)) legacyKeys.push(key);
    }
  } catch {
    error = true;
  }
  legacyKeys = legacyKeys.sort((a, b) => a === LEGACY_MY_ITINERARY_KEY ? -1 : b === LEGACY_MY_ITINERARY_KEY ? 1 : a.localeCompare(b));

  const cityPlans: Record<string, SharedCityItinerary> = {};
  legacyKeys.forEach((key) => {
    const result = safeRead(key);
    error ||= result.error;
    if (!result.present) return;
    const match = key.match(/-city-(\d+)$/);
    const fallbackCityId = match ? Number(match[1]) : undefined;
    const plan = normalizeCityPlan(result.value, fallbackCityId);
    if (!plan) {
      error = true;
      return;
    }
    const existing = cityPlans[String(plan.cityId)];
    cityPlans[String(plan.cityId)] = existing ? mergeCityPlans(existing, plan) : plan;
  });

  const mergedStops = [...planner.stops];
  const stopById = new Map(mergedStops.map((stop) => [stop.destinationId, stop]));
  Object.values(cityPlans).forEach((plan) => {
    const destinationIds = Array.from(new Set([plan.cityId, ...plan.itinerary.map((day) => day.destinationId)]));
    destinationIds.forEach((destinationId) => {
      const existing = stopById.get(destinationId);
      const schedule = scheduleSummary(plan.itinerary, destinationId);
      if (existing) {
        if (!existing.schedule && schedule) existing.schedule = schedule;
      } else {
        const stop = { destinationId, date: '', schedule };
        mergedStops.push(stop);
        stopById.set(destinationId, stop);
      }
    });
  });

  return {
    state: {
      ...emptyState(),
      legacyMigrationComplete: true,
      selectedDestinationIds: Array.from(new Set([
        ...savedDestinationIds,
        ...Object.values(cityPlans).flatMap((plan) => [plan.cityId, ...plan.itinerary.map((day) => day.destinationId)]),
      ])),
      planner: { ...planner, stops: mergedStops },
      cityPlans,
    },
    error,
  };
};

const mergeStateWithLegacy = (current: SharedItineraryState, legacy: SharedItineraryState): SharedItineraryState => {
  const stops = [...current.planner.stops];
  const existingStops = new Map(stops.map((stop) => [stop.destinationId, stop]));
  legacy.planner.stops.forEach((stop) => {
    const existing = existingStops.get(stop.destinationId);
    if (existing) {
      if (!existing.date) existing.date = stop.date;
      if (!existing.schedule) existing.schedule = stop.schedule;
    } else {
      stops.push(stop);
      existingStops.set(stop.destinationId, stop);
    }
  });
  const cityPlans = { ...legacy.cityPlans, ...current.cityPlans };
  Object.entries(legacy.cityPlans).forEach(([key, plan]) => {
    if (current.cityPlans[key]) cityPlans[key] = mergeCityPlans(plan, current.cityPlans[key]);
  });
  return {
    version: 1,
    legacyMigrationComplete: true,
    selectedDestinationIds: Array.from(new Set([...current.selectedDestinationIds, ...legacy.selectedDestinationIds])),
    planner: {
      startDate: current.planner.startDate || legacy.planner.startDate,
      endDate: current.planner.endDate || legacy.planner.endDate,
      stops,
    },
    cityPlans,
  };
};

export const readSharedItineraryResult = (): SharedItineraryReadResult => {
  let raw: string | null = null;
  let error = false;
  try {
    raw = window.localStorage.getItem(SHARED_ITINERARY_STORAGE_KEY);
  } catch {
    error = true;
  }

  let current = raw ? normalizeState(safeRead(SHARED_ITINERARY_STORAGE_KEY).value) : null;
  if (raw && !current) {
    error = true;
    try {
      const backupKey = `${SHARED_ITINERARY_STORAGE_KEY}-recovery-backup`;
      if (window.localStorage.getItem(backupKey) === null) window.localStorage.setItem(backupKey, raw);
    } catch {
      error = true;
    }
  }
  if (current?.legacyMigrationComplete) return { state: current, error };

  const legacy = readLegacyData();
  error ||= legacy.error;
  current = current ? mergeStateWithLegacy(current, legacy.state) : legacy.state;
  const state = { ...current, legacyMigrationComplete: true };
  const saved = writeStoredJSON(SHARED_ITINERARY_STORAGE_KEY, state);
  if (saved) window.dispatchEvent(new Event(SHARED_ITINERARY_CHANGE_EVENT));
  return { state, error: error || !saved };
};

export const updateSharedItinerary = (
  updater: (current: SharedItineraryState) => SharedItineraryState,
): SharedItineraryWriteResult => {
  const current = readSharedItineraryResult().state;
  const updated = normalizeState({ ...updater(current), version: 1, legacyMigrationComplete: true });
  const state = updated || current;
  const saved = writeStoredJSON(SHARED_ITINERARY_STORAGE_KEY, state);
  if (saved) window.dispatchEvent(new Event(SHARED_ITINERARY_CHANGE_EVENT));
  return { state, saved };
};

export const subscribeToSharedItinerary = (listener: (result: SharedItineraryReadResult) => void): (() => void) => {
  const onChange = () => listener(readSharedItineraryResult());
  const onStorage = (event: StorageEvent) => {
    if (event.key === SHARED_ITINERARY_STORAGE_KEY || event.key === null) onChange();
  };
  window.addEventListener(SHARED_ITINERARY_CHANGE_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(SHARED_ITINERARY_CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
};

export const saveSharedPlannerPlan = (plan: ItineraryPlan): SharedItineraryWriteResult =>
  updateSharedItinerary((current) => {
    const normalized = normalizeItineraryPlan(plan);
    const cityPlans = Object.fromEntries(Object.entries(current.cityPlans).map(([key, cityPlan]) => [
      key,
      {
        ...cityPlan,
        itinerary: cityPlan.itinerary.map((day) => ({
          ...day,
          plannerSchedule: normalized.stops.find((stop) => stop.destinationId === day.destinationId)?.schedule ?? day.plannerSchedule,
        })),
      },
    ]));
    return { ...current, planner: normalized, cityPlans };
  });

export const saveGeneratedCityItinerary = (
  plan: SharedCityItinerary,
  syncPlannerSchedule = false,
): SharedItineraryWriteResult => updateSharedItinerary((current) => {
  const normalizedPlan = normalizeCityPlan(plan, plan.cityId);
  if (!normalizedPlan) return current;
  const summaries = new Map<number, string>();
  normalizedPlan.itinerary.forEach((day) => {
    const summary = scheduleSummary(normalizedPlan.itinerary, day.destinationId);
    summaries.set(day.destinationId, summary);
  });
  const itinerary = normalizedPlan.itinerary.map((day) => ({
    ...day,
    plannerSchedule: syncPlannerSchedule || !day.plannerSchedule
      ? summaries.get(day.destinationId) || ''
      : day.plannerSchedule,
  }));
  const cityPlans = { ...current.cityPlans, [String(plan.cityId)]: { ...normalizedPlan, itinerary } };
  const plannerStops = [...current.planner.stops];
  const stopsById = new Map(plannerStops.map((stop) => [stop.destinationId, stop]));
  summaries.forEach((schedule, destinationId) => {
    const existing = stopsById.get(destinationId);
    if (existing) {
      if (syncPlannerSchedule || !existing.schedule) existing.schedule = schedule;
    } else {
      const stop: ItineraryStop = { destinationId, date: '', schedule };
      plannerStops.push(stop);
      stopsById.set(destinationId, stop);
    }
  });
  Object.entries(cityPlans).forEach(([key, cityPlan]) => {
    cityPlans[key] = {
      ...cityPlan,
      itinerary: cityPlan.itinerary.map((day) => ({
        ...day,
        plannerSchedule: stopsById.get(day.destinationId)?.schedule ?? day.plannerSchedule,
      })),
    };
  });
  return {
    ...current,
    selectedDestinationIds: Array.from(new Set([
      ...current.selectedDestinationIds,
      plan.cityId,
      ...normalizedPlan.itinerary.map((day) => day.destinationId),
    ])),
    planner: { ...current.planner, stops: plannerStops },
    cityPlans,
  };
});

export const updateSharedPlannerStop = (
  destinationId: number,
  patch: Partial<Pick<ItineraryStop, 'date' | 'schedule'>>,
): SharedItineraryWriteResult => updateSharedItinerary((current) => {
  const existing = current.planner.stops.find((stop) => stop.destinationId === destinationId);
  const stops = existing
    ? current.planner.stops.map((stop) => stop.destinationId === destinationId ? { ...stop, ...patch } : stop)
    : [...current.planner.stops, { destinationId, date: patch.date || '', schedule: patch.schedule || '' }];
  const changedStop = stops.find((stop) => stop.destinationId === destinationId);
  const cityPlans = Object.fromEntries(Object.entries(current.cityPlans).map(([key, plan]) => [
    key,
    {
      ...plan,
      itinerary: plan.itinerary.map((day) => day.destinationId === destinationId && changedStop
        ? { ...day, plannerSchedule: changedStop.schedule }
        : day),
    },
  ]));
  return {
    ...current,
    selectedDestinationIds: Array.from(new Set([...current.selectedDestinationIds, destinationId])),
    planner: { ...current.planner, stops },
    cityPlans,
  };
});

export const setSharedSelectedDestinations = (destinationIds: number[]): SharedItineraryWriteResult =>
  updateSharedItinerary((current) => ({
    ...current,
    selectedDestinationIds: Array.from(new Set(destinationIds.filter(isDestinationId))),
  }));

export const clearSharedCityItinerary = (cityId: number): SharedItineraryWriteResult =>
  updateSharedItinerary((current) => {
    const deleted = current.cityPlans[String(cityId)];
    if (!deleted) return current;
    const cityPlans = { ...current.cityPlans };
    delete cityPlans[String(cityId)];
    const stillReferenced = new Set(Object.values(cityPlans).flatMap((plan) => plan.itinerary.map((day) => day.destinationId)));
    const clearedDestinationIds = new Set(deleted.itinerary.map((day) => day.destinationId));
    clearedDestinationIds.add(cityId);
    const generatedSchedules = new Map(Array.from(clearedDestinationIds, (destinationId) => [
      destinationId,
      scheduleSummary(deleted.itinerary, destinationId),
    ]));
    const planner = {
      ...current.planner,
      stops: current.planner.stops.map((stop) =>
        clearedDestinationIds.has(stop.destinationId) &&
        !stillReferenced.has(stop.destinationId) &&
        stop.schedule === generatedSchedules.get(stop.destinationId)
        ? { ...stop, schedule: '' }
        : stop),
    };
    Object.entries(cityPlans).forEach(([key, plan]) => {
      cityPlans[key] = {
        ...plan,
        itinerary: plan.itinerary.map((day) => ({
          ...day,
          plannerSchedule: planner.stops.find((stop) => stop.destinationId === day.destinationId)?.schedule ?? day.plannerSchedule,
        })),
      };
    });
    return { ...current, planner, cityPlans };
  });

export const removeSharedPlannerDestination = (destinationId: number): SharedItineraryWriteResult =>
  updateSharedItinerary((current) => {
    const cityPlans: Record<string, SharedCityItinerary> = {};
    Object.entries(current.cityPlans).forEach(([key, plan]) => {
      if (plan.cityId === destinationId) return;
      cityPlans[key] = {
        ...plan,
        itinerary: plan.itinerary.filter((day) => day.destinationId !== destinationId),
      };
    });
    return {
      ...current,
      selectedDestinationIds: current.selectedDestinationIds.filter((id) => id !== destinationId),
      planner: { ...current.planner, stops: current.planner.stops.filter((stop) => stop.destinationId !== destinationId) },
      cityPlans,
    };
  });
