import destinations from './destinations';
import { allNearbyPlaces, spotCoverImage } from '../utils/travelHelpers';
import { getNaverMapUrl } from '../utils/naverMaps';
import { DealStyle, TravelDeal } from '../types/travelDeals';

type DealSeed = Omit<TravelDeal, 'coverImage' | 'priceKrw' | 'dailyBudgetRangeKrw' | 'itinerary'> & {
  stopNames: string[];
  stopStyles: DealStyle[][];
};

const dealSeeds: DealSeed[] = [
  {
    id: 'seoul-city-escape',
    title: 'Seoul City Escape',
    description: 'Một hành trình linh hoạt giữa cung điện, ngõ phố và nhịp sống hiện đại của Seoul.',
    destinationId: 1,
    durationDays: 3,
    category: 'culture',
    travelerTypes: ['solo', 'couple', 'friends'],
    includedBenefits: ['Lịch trình số gợi ý theo ngày', 'Mô tả điểm dừng và thời lượng tham khảo', 'Liên kết tìm vị trí trên bản đồ', 'Có thể tùy chỉnh và lưu vào planner'],
    excludedCosts: ['Vé máy bay', 'Khách sạn', 'Đi lại', 'Vé tham quan', 'Ăn uống và các chi phí cá nhân'],
    stopNames: ['경복궁', '북촌한옥마을', '인사동', '성수동', '명동', '홍대'],
    stopStyles: [['culture'], ['culture'], ['culture', 'shopping'], ['food', 'shopping'], ['shopping', 'food'], ['food', 'shopping']],
  },
  {
    id: 'busan-ocean-escape',
    title: 'Busan Ocean Escape',
    description: 'Bờ biển, chợ địa phương và những khoảng nghỉ ngắm vịnh trong chuyến đi Busan.',
    destinationId: 2,
    durationDays: 2,
    category: 'nature',
    travelerTypes: ['couple', 'friends', 'family'],
    includedBenefits: ['Lịch trình số gợi ý theo ngày', 'Mô tả điểm dừng và thời lượng tham khảo', 'Liên kết tìm vị trí trên bản đồ', 'Có thể tùy chỉnh và lưu vào planner'],
    excludedCosts: ['Vé máy bay', 'Khách sạn', 'Đi lại', 'Vé tham quan', 'Ăn uống và các chi phí cá nhân'],
    stopNames: ['해운대해수욕장', '해동용궁사', '자갈치시장', '감천문화마을', '광안리해수욕장'],
    stopStyles: [['nature'], ['culture', 'nature'], ['food', 'shopping'], ['culture'], ['nature', 'food']],
  },
  {
    id: 'jeju-nature-journey',
    title: 'Jeju Nature Journey',
    description: 'Gợi ý khám phá biển, cảnh quan núi lửa và những điểm dừng chậm rãi trên đảo Jeju.',
    destinationId: 3,
    durationDays: 3,
    category: 'nature',
    travelerTypes: ['couple', 'friends', 'family'],
    includedBenefits: ['Lịch trình số gợi ý theo ngày', 'Mô tả điểm dừng và thời lượng tham khảo', 'Liên kết tìm vị trí trên bản đồ', 'Có thể tùy chỉnh và lưu vào planner'],
    excludedCosts: ['Vé máy bay', 'Khách sạn', 'Đi lại và thuê xe', 'Vé tham quan', 'Ăn uống và các chi phí cá nhân'],
    stopNames: ['함덕해수욕장', '동문시장', '한라산국립공원', '섭지코지', '오설록 티뮤지엄'],
    stopStyles: [['nature'], ['food', 'shopping'], ['nature'], ['nature'], ['culture', 'food']],
  },
  {
    id: 'jeonju-culture',
    title: 'Jeonju Culture',
    description: 'Một ngày đi bộ qua làng Hanok, di tích lịch sử và khu chợ của Jeonju.',
    destinationId: 8,
    durationDays: 1,
    category: 'culture',
    travelerTypes: ['solo', 'couple', 'family'],
    includedBenefits: ['Lịch trình số gợi ý trong ngày', 'Mô tả điểm dừng và thời lượng tham khảo', 'Liên kết tìm vị trí trên bản đồ', 'Có thể tùy chỉnh và lưu vào planner'],
    excludedCosts: ['Vé máy bay', 'Khách sạn', 'Đi lại', 'Vé tham quan', 'Ăn uống và các chi phí cá nhân'],
    stopNames: ['전주한옥마을', '경기전', '남부시장', '자만벽화마을'],
    stopStyles: [['culture'], ['culture'], ['food', 'shopping'], ['culture']],
  },
  {
    id: 'gangneung-coast',
    title: 'Gangneung Coast',
    description: 'Nhịp điệu bờ Đông với cà phê ven biển, lối dạo và di sản địa phương.',
    destinationId: 6,
    durationDays: 2,
    category: 'nature',
    travelerTypes: ['couple', 'friends', 'solo'],
    includedBenefits: ['Lịch trình số gợi ý theo ngày', 'Mô tả điểm dừng và thời lượng tham khảo', 'Liên kết tìm vị trí trên bản đồ', 'Có thể tùy chỉnh và lưu vào planner'],
    excludedCosts: ['Vé máy bay', 'Khách sạn', 'Đi lại', 'Vé tham quan', 'Ăn uống và các chi phí cá nhân'],
    stopNames: ['안목해변 커피거리', '경포해변', '강릉선교장', '주문진 방사제'],
    stopStyles: [['food', 'nature'], ['nature'], ['culture'], ['nature']],
  },
  {
    id: 'incheon-day-trip',
    title: 'Incheon Day Trip',
    description: 'Chuyến đi trong ngày kết hợp dấu ấn phố cảng và không gian đô thị Incheon.',
    destinationId: 5,
    durationDays: 1,
    category: 'food',
    travelerTypes: ['solo', 'couple', 'friends', 'family'],
    includedBenefits: ['Lịch trình số gợi ý trong ngày', 'Mô tả điểm dừng và thời lượng tham khảo', 'Liên kết tìm vị trí trên bản đồ', 'Có thể tùy chỉnh và lưu vào planner'],
    excludedCosts: ['Vé máy bay', 'Khách sạn', 'Đi lại', 'Vé tham quan', 'Ăn uống và các chi phí cá nhân'],
    stopNames: ['인천 차이나타운', '인천 개항장거리', '월미도', '송도 센트럴파크'],
    stopStyles: [['food', 'culture'], ['culture'], ['nature', 'food'], ['nature']],
  },
];

const suggestedTimes = ['Buổi sáng · linh hoạt', 'Gần trưa · linh hoạt', 'Buổi chiều · linh hoạt', 'Cuối ngày · tùy chọn'];
const suggestedDurations = ['Khoảng 1–2 giờ', 'Khoảng 1–2 giờ', 'Khoảng 1–3 giờ', 'Tùy nhịp chuyến đi'];

export const travelDeals: TravelDeal[] = dealSeeds.map((seed) => {
  const destination = destinations.find((place) => place.id === seed.destinationId);
  if (!destination) throw new Error(`Travel deal ${seed.id} references unknown destination ${seed.destinationId}.`);
  const nearbyPlaces = allNearbyPlaces(seed.destinationId);
  const itinerary = seed.stopNames.map((koreanName, index) => {
    const spot = nearbyPlaces.find((place) => place.koreanName === koreanName);
    if (!spot) throw new Error(`Travel deal ${seed.id} references unknown attraction ${koreanName}.`);
    const day = Math.floor(index * seed.durationDays / seed.stopNames.length) + 1;
    return {
      day,
      time: suggestedTimes[index % suggestedTimes.length],
      placeName: spot.name,
      koreanName: spot.koreanName,
      description: spot.description,
      duration: suggestedDurations[index % suggestedDurations.length],
      transportationMinutes: null,
      imageUrl: spotCoverImage(spot, destination),
      mapUrl: getNaverMapUrl(spot.koreanName, destination.koreanName),
      styles: seed.stopStyles[index],
    };
  });
  return {
    ...seed,
    coverImage: destination.imageUrl,
    priceKrw: 9900,
    dailyBudgetRangeKrw: { min: 70000, max: 250000 },
    itinerary,
  };
});

export const findTravelDeal = (packageId: string) => travelDeals.find((deal) => deal.id === packageId);
