import { ItineraryPlan, ItineraryStop } from '../types';
import { ITINERARY_PLAN_STORAGE_KEY, readStoredJSONResult, writeStoredJSON } from './storage';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isValidDateInput = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

export const validateTravelDateRange = (startDate: string, endDate: string): { startDate?: string; endDate?: string } => {
  const errors: { startDate?: string; endDate?: string } = {};
  if (startDate && !isValidDateInput(startDate)) errors.startDate = 'Ngày bắt đầu không hợp lệ.';
  if (endDate && !isValidDateInput(endDate)) errors.endDate = 'Ngày kết thúc không hợp lệ.';
  if (!errors.startDate && !errors.endDate && Boolean(startDate) !== Boolean(endDate)) {
    if (startDate) errors.endDate = 'Nhập ngày kết thúc để hoàn tất khoảng thời gian.';
    else errors.startDate = 'Nhập ngày bắt đầu để hoàn tất khoảng thời gian.';
  }
  if (!errors.startDate && !errors.endDate && startDate && endDate && endDate < startDate) {
    errors.endDate = 'Ngày kết thúc phải từ ngày bắt đầu trở đi.';
  }
  return errors;
};

export const validateItineraryStopDate = (date: string, startDate: string, endDate: string): string | null => {
  if (!date) return null;
  if (!isValidDateInput(date)) return 'Ngày dừng không hợp lệ.';
  if (startDate && date < startDate) return 'Ngày dừng nằm trước ngày bắt đầu chuyến đi.';
  if (endDate && date > endDate) return 'Ngày dừng nằm sau ngày kết thúc chuyến đi.';
  return null;
};

export const normalizeItineraryPlan = (value: unknown): ItineraryPlan => {
  if (!isRecord(value)) return { startDate: '', endDate: '', stops: [] };
  const startDate = typeof value.startDate === 'string' && isValidDateInput(value.startDate) ? value.startDate : '';
  let endDate = typeof value.endDate === 'string' && isValidDateInput(value.endDate) ? value.endDate : '';
  if (validateTravelDateRange(startDate, endDate).endDate) endDate = '';
  const stops: ItineraryStop[] = [];
  const seen = new Set<number>();
  if (Array.isArray(value.stops)) {
    for (const candidate of value.stops) {
      if (!isRecord(candidate) || typeof candidate.destinationId !== 'number' || !Number.isInteger(candidate.destinationId) || seen.has(candidate.destinationId)) continue;
      const destinationId = candidate.destinationId;
      const date = typeof candidate.date === 'string' && isValidDateInput(candidate.date) ? candidate.date : '';
      const schedule = typeof candidate.schedule === 'string' ? candidate.schedule.slice(0, 2000) : '';
      seen.add(destinationId);
      stops.push({ destinationId, date, schedule });
    }
  }
  return { startDate, endDate, stops };
};

export const readItineraryPlanResult = (): { plan: ItineraryPlan; error: boolean } => {
  const result = readStoredJSONResult<unknown>(ITINERARY_PLAN_STORAGE_KEY, null);
  return { plan: normalizeItineraryPlan(result.value), error: result.error };
};

export const readItineraryPlan = (): ItineraryPlan => readItineraryPlanResult().plan;

export const writeItineraryPlan = (plan: ItineraryPlan): boolean =>
  writeStoredJSON(ITINERARY_PLAN_STORAGE_KEY, plan);

export const reconcileItineraryStops = (plan: ItineraryPlan, destinationIds: number[]): ItineraryPlan => {
  const allowed = new Set(destinationIds);
  const existing = plan.stops.filter((stop) => allowed.has(stop.destinationId));
  const existingIds = new Set(existing.map((stop) => stop.destinationId));
  const missing = destinationIds.filter((id) => !existingIds.has(id)).map((destinationId) => ({ destinationId, date: '', schedule: '' }));
  const stops = [...existing, ...missing];
  if (stops.length === plan.stops.length && stops.every((stop, index) => stop === plan.stops[index])) return plan;
  return { ...plan, stops };
};

export const moveItineraryStop = (stops: ItineraryStop[], destinationId: number, direction: -1 | 1): ItineraryStop[] => {
  const index = stops.findIndex((stop) => stop.destinationId === destinationId);
  const nextIndex = index + direction;
  if (index < 0 || nextIndex < 0 || nextIndex >= stops.length) return stops;
  const reordered = [...stops];
  [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
  return reordered;
};

export const getTravelDayCount = (startDate: string, endDate: string): number => {
  if (Object.keys(validateTravelDateRange(startDate, endDate)).length || !startDate || !endDate) return 0;
  const start = Date.parse(`${startDate}T00:00:00.000Z`);
  const end = Date.parse(`${endDate}T00:00:00.000Z`);
  return Math.floor((end - start) / 86_400_000) + 1;
};
