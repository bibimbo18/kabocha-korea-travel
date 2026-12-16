import destinations from '../data/destinations';
import { findTravelDeal } from '../data/travelDeals';
import { allNearbyPlaces } from './travelHelpers';

const serviceNames = new Set(['hotels', 'food', 'culture', 'sights', 'transport', 'budget', 'itinerary', 'reviews']);

export const isSupportedTravelPath = (pathname: string): boolean => {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/' || path === '/planner' || path === '/deals') return true;

  const dealMatch = path.match(/^\/deals\/([^/]+)$/);
  if (dealMatch) {
    try {
      return Boolean(findTravelDeal(decodeURIComponent(dealMatch[1])));
    } catch {
      return false;
    }
  }

  const serviceMatch = path.match(/^\/destination\/(\d+)\/service\/([^/]+)$/);
  if (serviceMatch) {
    const destinationId = Number(serviceMatch[1]);
    return destinations.some((place) => place.id === destinationId) && serviceNames.has(serviceMatch[2]);
  }

  const destinationMatch = path.match(/^\/destination\/(\d+)(?:\/([^/]+))?$/);
  if (!destinationMatch) return false;
  const destinationId = Number(destinationMatch[1]);
  if (!destinations.some((place) => place.id === destinationId)) return false;
  if (!destinationMatch[2]) return true;

  try {
    const spotName = decodeURIComponent(destinationMatch[2]);
    return allNearbyPlaces(destinationId).some((spot) => spot.koreanName === spotName);
  } catch {
    return false;
  }
};
