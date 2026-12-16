export type DealStyle = 'culture' | 'food' | 'shopping' | 'nature';

export type DealTravelerType = 'solo' | 'couple' | 'friends' | 'family';

export type DealItineraryStop = {
  day: number;
  time: string;
  placeName: string;
  koreanName: string;
  description: string;
  duration: string;
  transportationMinutes: number | null;
  imageUrl: string;
  mapUrl: string;
  styles: DealStyle[];
};

export type TravelDeal = {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  priceKrw: 9900;
  durationDays: number;
  destinationId: number;
  category: DealStyle;
  travelerTypes: DealTravelerType[];
  includedBenefits: string[];
  excludedCosts: string[];
  dailyBudgetRangeKrw: { min: number; max: number };
  itinerary: DealItineraryStop[];
};

export type ImportedDealStop = {
  id: string;
  packageId: string;
  day: number;
  stopKoreanName: string;
  schedule: string;
};

export type DealCustomizationPreferences = {
  durationDays: 1 | 2 | 3;
  style: DealStyle;
  dailyBudgetKrw: number;
  pace: 'relaxed' | 'normal' | 'active';
};

export type CustomizedDealDay = {
  day: number;
  stops: CustomizedDealItineraryStop[];
};

export type DealBudgetTier = 'budget' | 'standard' | 'comfort';

export type CustomizedDealItineraryStop = DealItineraryStop & {
  activityBudgetTier: DealBudgetTier;
  costEstimateKrw: number | null;
};

export type CustomizedDealItinerary = {
  days: CustomizedDealDay[];
  preferences: DealCustomizationPreferences;
  styleFallback: boolean;
  budgetTier: DealBudgetTier;
  budgetMessage: string;
};
