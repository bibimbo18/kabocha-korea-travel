import { SiteLanguage } from '../types';

export const LANGUAGE_STORAGE_KEY = 'kabocha-language';

export const isSiteLanguage = (value: unknown): value is SiteLanguage => value === 'vi' || value === 'en' || value === 'ko' || value === 'my' || value === 'mn';

export const readSiteLanguage = (): SiteLanguage => {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY) || window.localStorage.getItem('mandu-language');
    return isSiteLanguage(saved) ? saved : 'vi';
  } catch { return 'vi'; }
};

export const readStoredJSON = <T,>(key: string, fallback: T): T => {
  return readStoredJSONResult(key, fallback).value;
};

export const readStoredJSONResult = <T,>(key: string, fallback: T): { value: T; error: boolean } => {
  try {
    const stored = window.localStorage.getItem(key);
    return stored === null ? { value: fallback, error: false } : { value: JSON.parse(stored) as T, error: false };
  } catch { return { value: fallback, error: true }; }
};

export const writeStoredJSON = (key: string, value: unknown) => {
  try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch { /* Storage can be blocked or full; keep current state in memory. */ return false; }
};

export const localDateInput = (offsetDays: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const BUDGET_ITINERARY_STORAGE_KEY = 'kabocha-budget-itinerary-v1';

export const HOTEL_ITINERARY_STORAGE_KEY = 'kabocha-hotel-itinerary-v1';

export const ITINERARY_PLAN_STORAGE_KEY = 'kabocha-itinerary-plan-v1';

export const BUDGET_TRACKER_STORAGE_KEY = 'kabocha-budget-tracker-v1';
