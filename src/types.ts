

export type SiteLanguage = 'vi' | 'en' | 'ko' | 'my' | 'mn';

export type ServiceKind = 'hotels' | 'food' | 'culture' | 'sights' | 'transport' | 'budget' | 'itinerary' | 'reviews';

export type TripStyleKey = 'all' | 'healing' | 'food' | 'kculture' | 'adventure' | 'nightlife' | 'budget' | 'cultural';

export type BudgetItineraryStop = { destinationId: number; name: string; koreanName: string; description: string; budget: string; category?: string; estimatedCost?: number };

export type HotelBooking = { id: string; destinationId: number; destinationName: string; name: string; image: string; nightlyRate: number; rating: number; checkIn: string; checkOut: string; nights: number; totalCost: number };

export type TravelReview = { author: string; rating: number; text: string; createdAt: string };

export type ItineraryStop = { destinationId: number; date: string; schedule: string };

export type ItineraryPlan = { startDate: string; endDate: string; stops: ItineraryStop[] };

export type ExpenseCategory = 'accommodation' | 'food' | 'transport' | 'attractions' | 'shopping';

export type ExpenseKind = 'estimated' | 'actual';

export type BudgetExpense = { id: string; title: string; amount: number; category: ExpenseCategory; kind: ExpenseKind; date: string };

export type BudgetTrackerState = { travelerCount: number; expenses: BudgetExpense[] };
