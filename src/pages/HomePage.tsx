import React, { useEffect, useMemo, useRef, useState } from 'react';
import destinations, { Destination } from '../data/destinations';
import travelGuides, { TravelGuide } from '../data/travelGuides';
import nearbyPlaces from '../data/nearbyPlaces';
import nearbyPlacesExtra from '../data/nearbyPlacesExtra';
import nearbyPlacesMore from '../data/nearbyPlacesMore';
import featuredBudgetPlaces, { BudgetVenuePair } from '../data/featuredBudgetPlaces';
import { NearbyPlace } from '../data/nearbyPlaces';
import InteractiveTravelFeatures from '../components/InteractiveTravelFeatures';
import TravelStyleDetails from '../components/TravelStyleDetails';
import { getNaverMapUrl } from '../utils/naverMaps';
import { formatKRW } from '../utils/currency';
import { AppLanguage, getTranslation } from '../i18n/translations';
import { useImageFallback } from '../utils/imageFallback';

type SiteLanguage = AppLanguage;
type ServiceKind = 'hotels' | 'food' | 'culture' | 'sights' | 'transport' | 'budget' | 'itinerary' | 'reviews';
type TripStyleKey = 'all' | 'healing' | 'food' | 'kculture' | 'adventure' | 'nightlife' | 'budget' | 'cultural';
type BudgetItineraryStop = { destinationId: number; name: string; koreanName: string; description: string; budget: string; category?: string; estimatedCost?: number };
const BUDGET_ITINERARY_STORAGE_KEY = 'kabocha-budget-itinerary-v1';
type HotelBooking = { id: string; destinationId: number; destinationName: string; name: string; image: string; nightlyRate: number; rating: number; checkIn: string; checkOut: string; nights: number; totalCost: number };
const HOTEL_ITINERARY_STORAGE_KEY = 'kabocha-hotel-itinerary-v1';
const isSiteLanguage = (value: unknown): value is SiteLanguage => value === 'vi' || value === 'en' || value === 'ko' || value === 'my' || value === 'mn';
const readSiteLanguage = (): SiteLanguage => {
  try {
    const saved = window.localStorage.getItem('kabocha-language');
    return isSiteLanguage(saved) ? saved : 'ko';
  } catch { return 'ko'; }
};
const readStoredJSON = <T,>(key: string, fallback: T): T => {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) as T : fallback;
  } catch { return fallback; }
};
const writeStoredJSON = (key: string, value: unknown) => {
  try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch { /* Storage can be blocked or full; keep current state in memory. */ return false; }
};
const localDateInput = (offsetDays: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const tripStyleOptions: { key: TripStyleKey; label: string; icon: string; description: string }[] = [
  { key: 'all', label: 'Tất cả phong cách', icon: '✳', description: 'Xem mọi gợi ý nổi bật của thành phố.' },
  { key: 'healing', label: 'Healing', icon: '🌿', description: 'Công viên, bờ biển, quán cà phê yên bình và những nơi thích hợp để đi chậm.' },
  { key: 'food', label: 'Food hunter', icon: '🍜', description: 'Chợ, phố ẩm thực và những khu vực dễ khám phá món ngon địa phương.' },
  { key: 'kculture', label: 'K-culture', icon: '🎤', description: 'K-pop, thời trang, cửa hàng xu hướng và những góc phố trẻ trung.' },
  { key: 'adventure', label: 'Adventure', icon: '🥾', description: 'Núi, đường mòn, biển và những hoạt động ngoài trời đáng thử.' },
  { key: 'nightlife', label: 'Nightlife', icon: '🌙', description: 'Phố đêm, cầu ngắm cảnh, khu vui chơi và những nơi nhộn nhịp sau hoàng hôn.' },
  { key: 'budget', label: 'Budget', icon: '₩', description: 'Chợ, phố đi bộ và điểm công cộng giúp trải nghiệm thành phố với chi phí dễ chịu.' },
  { key: 'cultural', label: 'Cultural experience', icon: '🏯', description: 'Cung điện, làng truyền thống, bảo tàng và không gian văn hóa bản địa.' },
];

const tripStyleExperiences: Record<Exclude<TripStyleKey, 'all'>, { icon: string; title: string; detail: string; query: string }[]> = {
  healing: [
    { icon: '🧖', title: 'Xông hơi jjimjilbang', detail: 'Thử phòng xông hơi Hàn Quốc, khu nghỉ thư giãn và đồ ăn nhẹ sau khi tắm.', query: '찜질방' },
    { icon: '🫧', title: 'Chăm sóc da & spa', detail: 'Tìm liệu trình chăm sóc da, massage hoặc spa phù hợp để thư giãn.', query: '피부관리 에스테틱 스파' },
    { icon: '💆', title: 'Hair spa & chăm sóc tóc', detail: 'Thư giãn với gội đầu dưỡng sinh, scalp spa hoặc chăm sóc tóc chuyên sâu.', query: '헤드스파 두피케어' },
  ],
  food: [
    { icon: '🥢', title: 'Dạo chợ truyền thống', detail: 'Thử nhiều món ăn vặt, đặc sản và nguyên liệu địa phương trong một chuyến đi.', query: '전통시장 먹거리' },
    { icon: '🍲', title: 'Săn món đặc sản', detail: 'Tìm quán chuyên món bản địa được người dân yêu thích quanh thành phố.', query: '현지인 맛집 향토음식' },
    { icon: '👩‍🍳', title: 'Lớp học nấu món Hàn', detail: 'Tự tay làm món Hàn và tìm hiểu cách người địa phương chuẩn bị nguyên liệu.', query: '한식 쿠킹 클래스' },
  ],
  kculture: [
    { icon: '🎤', title: 'Học nhảy K-pop', detail: 'Thử một buổi học vũ đạo K-pop dành cho khách du lịch và người mới bắt đầu.', query: 'K-pop dance class 체험' },
    { icon: '📸', title: 'Chụp photobooth kiểu Hàn', detail: 'Lưu ảnh chuyến đi tại các studio ảnh tự động với phụ kiện và phông nền vui nhộn.', query: '인생네컷 셀프사진관' },
    { icon: '🛍️', title: 'Săn pop-up & cửa hàng xu hướng', detail: 'Khám phá cửa hàng pop-up, mỹ phẩm, thời trang và sản phẩm văn hóa đại chúng.', query: '팝업스토어 K-pop 굿즈' },
  ],
  adventure: [
    { icon: '🥾', title: 'Đi bộ đường núi', detail: 'Chọn tuyến trekking phù hợp thể lực và kiểm tra tình trạng đường trước khi xuất phát.', query: '등산 트레킹 코스' },
    { icon: '🚴', title: 'Đạp xe ngắm cảnh', detail: 'Thuê xe đạp và khám phá công viên, bờ sông hoặc cung đường ven biển.', query: '자전거 대여 라이딩 코스' },
    { icon: '🛶', title: 'Thử hoạt động ngoài trời', detail: 'Tìm trải nghiệm như kayak, lướt sóng, zipline hoặc đường ray xe đạp gần thành phố.', query: '액티비티 체험 카약 서핑' },
  ],
  nightlife: [
    { icon: '🌃', title: 'Ngắm thành phố về đêm', detail: 'Tìm điểm ngắm cảnh, cầu hoặc đài quan sát đẹp khi thành phố lên đèn.', query: '야경 명소 전망대' },
    { icon: '🎶', title: 'Nghe nhạc live', detail: 'Khám phá quán nhạc sống, jazz bar hoặc sân khấu biểu diễn buổi tối.', query: '라이브 음악 재즈 바' },
    { icon: '🍻', title: 'Khám phá phố đêm', detail: 'Tìm khu phố có quán ăn tối, pub và hoạt động về đêm phù hợp sở thích.', query: '밤거리 야시장 펍' },
  ],
  budget: [
    { icon: '🚶', title: 'Tản bộ miễn phí', detail: 'Ghé công viên, quảng trường và các tuyến phố đi bộ để khám phá thành phố tiết kiệm.', query: '무료 공원 산책 명소' },
    { icon: '🥟', title: 'Ăn ngon giá hợp lý', detail: 'Tìm quán bình dân, chợ và món ăn đường phố để dành ngân sách cho trải nghiệm khác.', query: '가성비 맛집 분식' },
    { icon: '🚌', title: 'Đi chợ địa phương', detail: 'Mua quà nhỏ, thử món ăn và quan sát nhịp sống thường ngày mà không cần lịch trình tốn kém.', query: '전통시장 저렴한 먹거리' },
  ],
  cultural: [
    { icon: '👘', title: 'Mặc hanbok tham quan', detail: 'Thuê hanbok và dạo cung điện hoặc khu phố cổ để trải nghiệm không gian truyền thống.', query: '한복 대여 체험' },
    { icon: '🏺', title: 'Thử làm đồ thủ công', detail: 'Tham gia workshop làm gốm, đồ thủ công hoặc vật phẩm lấy cảm hứng từ văn hóa Hàn.', query: '전통 공예 원데이 클래스' },
    { icon: '🍵', title: 'Thưởng trà & 다도', detail: 'Tìm lớp trà đạo hoặc không gian trà truyền thống để tìm hiểu nghi thức thưởng trà.', query: '전통 다도 체험 찻집' },
  ],
};

const regionPhotoSearch: Record<number, string> = {
  1: 'Seoul N Seoul Tower South Korea', 2: 'Busan Haeundae South Korea', 3: 'Jeju Island South Korea coast',
  4: 'Gyeongju Bulguksa South Korea', 5: 'Incheon Chinatown South Korea', 6: 'Gangneung Anmok Beach South Korea',
  7: 'Sokcho Seoraksan South Korea', 8: 'Jeonju Hanok Village South Korea', 9: 'Andong Hahoe Folk Village South Korea',
  10: 'Daegu South Korea city', 11: 'Yeosu South Korea coast', 12: 'Tongyeong South Korea harbor',
  13: 'Daejeon South Korea city', 14: 'Suwon Hwaseong Fortress South Korea', 15: 'Chuncheon South Korea lake',
  16: 'Nami Island South Korea', 17: 'Paju South Korea', 18: 'Pohang South Korea coast',
  19: 'Ulsan Taehwagang South Korea', 20: 'Suncheon Bay Wetland South Korea', 21: 'Mokpo South Korea harbor',
  22: 'Geoje Island South Korea', 23: 'Udo Island Jeju South Korea', 24: 'Seogwipo Jeju South Korea',
  25: 'Seongsan Ilchulbong Jeju South Korea', 26: 'Myeongdong Seoul South Korea', 27: 'Hongdae Seoul South Korea',
  28: 'Buyeo South Korea Baekje', 29: 'Boseong green tea fields South Korea',
};

type RegionPhotoInfo = { url: string; sourceUrl: string; credit: string; license: string };
const regionPhotoRequests = new Map<number, Promise<RegionPhotoInfo | null>>();
const getRegionPhoto = (place: Destination): Promise<RegionPhotoInfo | null> => {
  const cached = regionPhotoRequests.get(place.id);
  if (cached) return cached;
  const search = regionPhotoSearch[place.id] || `${place.name} South Korea`;
  const params = new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: search, gsrnamespace: '6', gsrlimit: '8', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '1200', format: 'json', origin: '*' });
  const request = fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, { headers: { Accept: 'application/json' } })
    .then((response) => response.ok ? response.json() : null)
    .then((data) => {
      const pages = Object.values(data?.query?.pages || {}) as any[];
      const page = pages.find((item) => item.imageinfo?.[0]?.thumburl && /\.(jpe?g|png|webp)(\?|$)/i.test(item.imageinfo[0].thumburl));
      const image = page?.imageinfo?.[0];
      if (!image) return null;
      const metadata = image.extmetadata || {};
      const clean = (value: string | undefined) => (value || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
      const credit = clean(metadata.Artist?.value) || 'Wikimedia Commons';
      return { url: image.thumburl, sourceUrl: image.descriptionurl, credit, license: clean(metadata.LicenseShortName?.value) || 'Wikimedia Commons' };
    })
    .catch(() => null);
  regionPhotoRequests.set(place.id, request);
  return request;
};

const useRegionPhoto = (place: Destination) => {
  const [photo, setPhoto] = useState<RegionPhotoInfo | null>(null);
  useEffect(() => {
    let current = true;
    getRegionPhoto(place).then((result) => { if (current) setPhoto(result); });
    return () => { current = false; };
  }, [place.id]);
  return photo;
};

const RegionImage: React.FC<{ place: Destination; alt: string; className?: string; loading?: 'eager' | 'lazy' }> = ({ place, alt, className, loading = 'lazy' }) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const [photo, setPhoto] = useState<RegionPhotoInfo | null>(null);
  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;
    let current = true;
    const load = () => { getRegionPhoto(place).then((result) => { if (current) setPhoto(result); }); };
    if (!('IntersectionObserver' in window)) load();
    else {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) { load(); observer.disconnect(); }
      }, { rootMargin: '300px' });
      observer.observe(image);
      return () => { current = false; observer.disconnect(); };
    }
    return () => { current = false; };
  }, [place.id]);
  return <><img ref={imageRef} className={className} src={photo?.url || place.imageUrl} alt={alt} loading={loading} onError={() => setPhoto(null)}/>{photo && <a className="region-image-credit" href={photo.sourceUrl} target="_blank" rel="noreferrer" title={`Ảnh: ${photo.credit} · ${photo.license}`}>Ảnh: {photo.credit} · {photo.license}</a>}</>;
};

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
  }
}

const applyGoogleLanguage = (language: SiteLanguage, attempts = 0) => {
  const languageSelect = document.querySelector<HTMLSelectElement>('.goog-te-combo');
  if (languageSelect) {
    languageSelect.value = language;
    languageSelect.dispatchEvent(new Event('change'));
  } else if (attempts < 20) {
    window.setTimeout(() => applyGoogleLanguage(language, attempts + 1), 250);
  }
};

const DEALS_PATH = '/deals';
const SEOUL_DEAL_PATH = '/deals/seoul-city-escape';

const DealsPage: React.FC<{ detail: boolean; language: AppLanguage }> = ({ detail, language }) => {
  const t = (key: string) => getTranslation(language, key);
  const price = '₩9,900';
  return <section className="kabocha-deals-page" aria-live="polite">
    <div className="kabocha-deals-heading">
      <p className="section-kicker">{t(detail ? 'dealsEyebrow' : 'dealsEyebrow')} <span>✳</span></p>
      <h1>{t(detail ? 'dealsTitleDetail' : 'dealsTitleList')}</h1>
      <p>{t(detail ? 'dealsDescriptionDetail' : 'dealsDescriptionList')}</p>
    </div>
    <article className="kabocha-deal-card">
      <img src="https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1200&q=85" alt="Seoul City Escape" onError={useImageFallback()} />
      <div className="kabocha-deal-card-body">
        <div>
          <p className="section-kicker">{t('dealPackageKicker')} <span>✳</span></p>
          <h2>{t('dealCardTitle')}</h2>
          <p>{t('dealCardDescription')}</p>
        </div>
        <footer className="kabocha-deal-card-footer">
          <strong className="kabocha-deal-price" aria-label={`${t('dealPriceLabel')} ${price}`}>{price}</strong>
          {detail
            ? <button className="kabocha-deal-button" type="button">{t('dealBook')} <span>↗</span></button>
            : <a className="kabocha-deal-button" href={SEOUL_DEAL_PATH}>{t('dealExplore')} <span>↗</span></a>}
        </footer>
      </div>
    </article>
  </section>;
};

const HomePage: React.FC = () => {
  const initialRoute = readTravelRoute();
  const [showPlanner, setShowPlanner] = useState(window.location.pathname.replace(/\/$/, '') === '/planner');
  const [dealRoute, setDealRoute] = useState(window.location.pathname.replace(/\/$/, '') === SEOUL_DEAL_PATH ? 'detail' : window.location.pathname.replace(/\/$/, '') === DEALS_PATH ? 'list' : null);

  const [detailService, setDetailService] = useState<ServiceKind | null>(initialRoute.service);
  const [language, setLanguage] = useState<SiteLanguage>(readSiteLanguage);
  const t = (key: string) => getTranslation(language, key);
  const [selected, setSelected] = useState<number[]>(() => {
    const stored = readStoredJSON<unknown>('kabocha-saved-destinations-v1', []);
    if (!Array.isArray(stored)) return [];
    const ids = stored.flatMap((item): number[] => {
      if (typeof item === 'number' && Number.isInteger(item)) return [item];
      if (!item || typeof item !== 'object') return [];
      const id = Number((item as Partial<Destination>).id);
      return Number.isInteger(id) ? [id] : [];
    }).filter((id) => destinations.some((place) => place.id === id));
    return Array.from(new Set(ids));
  });
  const [budgetItineraryStops, setBudgetItineraryStops] = useState<BudgetItineraryStop[]>(() => {
    const saved = readStoredJSON<unknown>(BUDGET_ITINERARY_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved.filter((stop): stop is BudgetItineraryStop => !!stop && typeof stop === 'object' && destinations.some((place) => place.id === (stop as BudgetItineraryStop).destinationId) && typeof (stop as BudgetItineraryStop).name === 'string' && typeof (stop as BudgetItineraryStop).koreanName === 'string' && typeof (stop as BudgetItineraryStop).description === 'string' && typeof (stop as BudgetItineraryStop).budget === 'string' && ((stop as BudgetItineraryStop).estimatedCost === undefined || typeof (stop as BudgetItineraryStop).estimatedCost === 'number' && Number.isFinite((stop as BudgetItineraryStop).estimatedCost))) : [];
  });
  const [hotelBookings, setHotelBookings] = useState<HotelBooking[]>(() => {
    const saved = readStoredJSON<unknown>(HOTEL_ITINERARY_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved.filter((item): item is HotelBooking => !!item && typeof item === 'object' && typeof (item as HotelBooking).id === 'string' && destinations.some((place) => place.id === (item as HotelBooking).destinationId) && typeof (item as HotelBooking).name === 'string' && typeof (item as HotelBooking).nightlyRate === 'number' && Number.isFinite((item as HotelBooking).nightlyRate) && typeof (item as HotelBooking).totalCost === 'number' && Number.isFinite((item as HotelBooking).totalCost) && typeof (item as HotelBooking).checkIn === 'string' && typeof (item as HotelBooking).checkOut === 'string' && typeof (item as HotelBooking).nights === 'number' && Number.isFinite((item as HotelBooking).nights)) : [];
  });
  const [mapPlaceId, setMapPlaceId] = useState(initialRoute.placeId || 1);
  const [mapHoverPlaceId, setMapHoverPlaceId] = useState<number | null>(null);
  const [detailPlaceId, setDetailPlaceId] = useState<number | null>(initialRoute.placeId);
  const [detailSpot, setDetailSpot] = useState<NearbyPlace | null>(initialRoute.spot);
  const [budgetLevel, setBudgetLevel] = useState(1);
  const [customBudgetAmount, setCustomBudgetAmount] = useState('');
  const customBudgetValue = Number(customBudgetAmount);
  const activeBudgetLevel = customBudgetAmount.trim() && customBudgetValue > 0 ? customBudgetValue < 120000 ? 0 : customBudgetValue < 250000 ? 1 : 2 : budgetLevel;
  const activeBudgetTotal = customBudgetAmount.trim() && customBudgetValue > 0 ? customBudgetValue : null;
  const [tripStyle, setTripStyle] = useState<TripStyleKey>('all');
  const [reviewPlaceId, setReviewPlaceId] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const hideGoogleToolbar = () => {
      document.querySelectorAll<HTMLElement>('.goog-te-banner-frame, iframe.goog-te-banner-frame, .goog-te-banner').forEach((toolbar) => {
        if (toolbar.style.getPropertyValue('display') !== 'none') toolbar.style.setProperty('display', 'none', 'important');
        if (toolbar.style.getPropertyValue('visibility') !== 'hidden') toolbar.style.setProperty('visibility', 'hidden', 'important');
        if (toolbar.style.getPropertyValue('height') !== '0px') toolbar.style.setProperty('height', '0', 'important');
      });
      if (document.body.style.top !== '0px') document.body.style.setProperty('top', '0px', 'important');
      if (document.documentElement.style.getPropertyValue('margin-top') !== '0px') document.documentElement.style.setProperty('margin-top', '0', 'important');
    };
    const toolbarObserver = new MutationObserver(hideGoogleToolbar);
    toolbarObserver.observe(document.documentElement, { attributes: true, childList: true, subtree: true, attributeFilter: ['class', 'style'] });
    hideGoogleToolbar();
    window.googleTranslateElementInit = () => {
      if (!document.querySelector('.goog-te-combo') && window.google?.translate?.TranslateElement) {
        new window.google.translate.TranslateElement({ pageLanguage: 'vi', includedLanguages: 'vi,en,ko,my,mn', autoDisplay: false }, 'google_translate_element');
      }
      window.setTimeout(() => {
        applyGoogleLanguage(readSiteLanguage());
      }, 500);
    };
    if (!document.querySelector('script[data-kabocha-translate]')) {
      const script = document.createElement('script');
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.onload = () => {
        if (window.google?.translate?.TranslateElement) window.googleTranslateElementInit?.();
      };
      script.dataset.kabochaTranslate = 'true';
      document.body.appendChild(script);
    } else if (window.google?.translate?.TranslateElement && !document.querySelector('.goog-te-combo')) {
      window.googleTranslateElementInit();
    }
    return () => {
      toolbarObserver.disconnect();
      window.googleTranslateElementInit = undefined;
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    try { window.localStorage.setItem('kabocha-language', language); } catch { /* Keep selected language for this session if storage is unavailable. */ }
    if (language === 'vi') {
      document.cookie = 'googtrans=; Max-Age=0; path=/; SameSite=Lax';
    } else {
      document.cookie = `googtrans=/vi/${language}; path=/; SameSite=Lax`;
    }
    applyGoogleLanguage(language);
  }, [language]);
  useEffect(() => {
    if (language !== 'vi') window.setTimeout(() => applyGoogleLanguage(language), 450);
  }, [detailPlaceId, detailSpot, detailService, language]);
  const mapDestinations = useMemo(() => destinations.filter((place) => place.id !== 26 && place.id !== 27), []);
  const mapPlace = destinations.find((place) => place.id === mapPlaceId) || destinations[0];
  const mapHoverPlace = destinations.find((place) => place.id === mapHoverPlaceId);
  const detailPlace = destinations.find((place) => place.id === detailPlaceId);
  const activeRegionPhoto = useRegionPhoto(detailPlace || mapPlace);
  const detailGuide = detailPlace ? travelGuides[detailPlace.id] : null;
  const styledNearbyPlaces = detailPlace ? getStylePlaces(detailPlace.id, tripStyle) : [];
  const budgetVenues = detailPlace && detailGuide ? getBudgetVenues(detailPlace.id, activeBudgetLevel, detailGuide.localFood, detailGuide.stayArea) : null;
  const budgetExperience = detailPlace && budgetVenues ? getBudgetExperience(detailPlace.id, activeBudgetLevel, getBudgetPlaces(detailPlace.id, activeBudgetLevel), budgetVenues) : null;
  const toggle = (id: number) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const removeCityFromItinerary = (id: number) => {
    setSelected((current) => current.filter((item) => item !== id));
    setBudgetItineraryStops((current) => current.filter((item) => item.destinationId !== id));
    setHotelBookings((current) => current.filter((item) => item.destinationId !== id));
  };
  useEffect(() => {
    const savedPlaces = destinations.filter((place) => selected.includes(place.id));
    writeStoredJSON('kabocha-saved-destinations-v1', savedPlaces);
  }, [selected]);
  useEffect(() => {
    writeStoredJSON(BUDGET_ITINERARY_STORAGE_KEY, budgetItineraryStops);
  }, [budgetItineraryStops]);
  useEffect(() => {
    writeStoredJSON(HOTEL_ITINERARY_STORAGE_KEY, hotelBookings);
  }, [hotelBookings]);
  const addHotelBooking = (booking: HotelBooking) => setHotelBookings((current) => [...current.filter((item) => item.id !== booking.id), booking]);
  const addBudgetStop = (stop: BudgetItineraryStop) => {
    setSelected((current) => current.includes(stop.destinationId) ? current : [...current, stop.destinationId]);
    setBudgetItineraryStops((current) => {
      const existingIndex = current.findIndex((item) => item.destinationId === stop.destinationId && item.koreanName === stop.koreanName);
      if (existingIndex < 0) return [...current, stop];
      return current.map((item, index) => index === existingIndex ? stop : item);
    });
  };
  const openDestination = (id: number) => {
    setShowPlanner(false);
    setMapPlaceId(id);
    setDetailPlaceId(id);
    setDetailSpot(null);
    setDetailService(null);
    window.history.pushState({}, '', `/destination/${id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openSpot = (spot: NearbyPlace) => {
    if (!detailPlace) return;
    setDetailSpot(spot);
    setDetailService(null);
    window.history.pushState({}, '', `/destination/${detailPlace.id}/${encodeURIComponent(spot.koreanName)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const backToDestination = () => {
    if (!detailPlace) return;
    setDetailSpot(null);
    setDetailService(null);
    window.history.pushState({}, '', `/destination/${detailPlace.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const backToMap = () => {
    setShowPlanner(false);
    setDetailSpot(null);
    setDetailService(null);
    setDetailPlaceId(null);
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openService = (service: ServiceKind, placeId = detailPlace?.id || mapPlaceId) => {
    setShowPlanner(false);
    setDetailPlaceId(placeId);
    setMapPlaceId(placeId);
    setDetailSpot(null);
    setDetailService(service);
    window.history.pushState({}, '', `/destination/${placeId}/service/${service}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openPlanner = () => {
    setShowPlanner(true);
    setDetailPlaceId(null);
    setDetailSpot(null);
    setDetailService(null);
    window.history.pushState({}, '', '/planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const closePlanner = () => {
    setShowPlanner(false);
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  React.useEffect(() => {
    const syncRoute = () => {
      const route = readTravelRoute();
      const pathname = window.location.pathname.replace(/\/$/, '');
      setShowPlanner(pathname === '/planner');
      setDealRoute(pathname === SEOUL_DEAL_PATH ? 'detail' : pathname === DEALS_PATH ? 'list' : null);
      setDetailPlaceId(route.placeId);
      setMapPlaceId(route.placeId || 1);
      setDetailSpot(route.spot);
      setDetailService(route.service);
    };
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  return <div className="site-shell">
    <header className="topbar">
      <a className="brand" href="#home" aria-label="KABOCHA trang chủ"><span className="brand-mark">K</span><span>KABOCHA</span></a>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Mở menu">☰</button>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <a href="#map" onClick={() => setMenuOpen(false)}>{t('navDestinations')}</a><a href="#map" onClick={() => setMenuOpen(false)}>{t('navMap')}</a><a href="#experiences" onClick={() => setMenuOpen(false)}>{t('navExperiences')}</a><a href="#culture" onClick={() => setMenuOpen(false)}>{t('navCulture')}</a><a href="/planner" onClick={(event) => { event.preventDefault(); setMenuOpen(false); openPlanner(); }}>{t('navPlanner')}</a>
      </nav>
      <label className="language-picker notranslate" translate="no" aria-label={t('languageLabel')}><span aria-hidden="true">文</span><select value={language} onChange={(event) => setLanguage(event.target.value as SiteLanguage)} aria-label={t('languageLabel')}><option value="vi">{t('languageVi')}</option><option value="en">{t('languageEn')}</option><option value="ko">{t('languageKo')}</option><option value="my">{t('languageMy')}</option><option value="mn">{t('languageMn')}</option></select></label>
      <a className="nav-cta" href="#map">{t('navExplore')} <span>↗</span></a>
    </header>

    <main id="home">
      {dealRoute ? <DealsPage detail={dealRoute === 'detail'} language={language} /> : showPlanner ? <TripPlannerPage places={destinations.filter((place) => selected.includes(place.id) || budgetItineraryStops.some((stop) => stop.destinationId === place.id) || hotelBookings.some((hotel) => hotel.destinationId === place.id))} budgetStops={budgetItineraryStops} hotelBookings={hotelBookings} onRemoveHotel={(id) => setHotelBookings((current) => current.filter((item) => item.id !== id))} onRemoveBudgetStop={(stop) => setBudgetItineraryStops((current) => current.filter((item) => !(item.destinationId === stop.destinationId && item.koreanName === stop.koreanName)))} onBack={closePlanner} onRemoveCity={removeCityFromItinerary} onOpen={openDestination}/> : detailService && detailPlace && detailGuide ? <ServiceDetailPage service={detailService} destination={detailPlace} guide={detailGuide} budgetLevel={budgetLevel} onBudgetChange={setBudgetLevel} customBudget={customBudgetAmount} onCustomBudgetChange={setCustomBudgetAmount} onBack={backToDestination} onOpenSpot={openSpot} budgetStops={budgetItineraryStops} onAddBudgetStop={addBudgetStop} onAddHotelBooking={addHotelBooking}/> : detailSpot && detailPlace ? <section className="place-detail-page spot-overview" aria-live="polite">
        <button className="place-detail-back" onClick={backToDestination}>← Quay lại {detailPlace.name}</button>
        <div className="spot-detail-cover" style={{ backgroundImage: `${spotMood(detailSpot)},url("${spotCoverImage(detailSpot, detailPlace)}")` }}>
          <span className="place-detail-region">{detailPlace.name} · {detailSpot.koreanName}</span>
          <h1>{detailSpot.name}</h1>
          <p>{detailSpot.description}</p>
        </div>
        <ServiceNavigation place={detailPlace} onOpen={(service) => openService(service, detailPlace.id)}/>
        <div className="spot-detail-body"><span className="place-info-icon">📍</span><p className="section-kicker">ĐIỂM ĐẾN GỢI Ý <span>✳</span></p><h2>{detailSpot.name} <span>{detailSpot.nameKR || detailSpot.koreanName}</span></h2><p>{detailSpot.description}</p><p>Hãy kiểm tra giờ hoạt động và cách di chuyển trước chuyến đi. Bạn có thể xem vị trí chính xác và các địa điểm lân cận trên bản đồ.</p><div className="spot-detail-actions"><a className="button-primary" href={getNaverMapUrl(detailSpot.nameKR || detailSpot.koreanName, detailSpot.addressKR || detailPlace.englishName)} target="_blank" rel="noreferrer">지도 보기 · Xem trên Naver Map ↗</a><button className="place-detail-back" onClick={backToDestination}>Quay lại danh sách</button></div></div>
        {detailGuide && <SpotBudgetAnalysis spot={detailSpot} city={detailPlace.name} foods={detailGuide.localFood} level={budgetLevel} onLevelChange={setBudgetLevel}/>}
        {detailGuide && <LocalExperienceGuide destination={detailPlace} guide={detailGuide} spot={detailSpot}/>}
        <div className="place-next"><div><p className="section-kicker">CÒN GÌ Ở {detailPlace.name.toUpperCase()}?</p><h2>Khám phá thêm</h2></div><div>{allNearbyPlaces(detailPlace.id).filter((spot) => spot.koreanName !== detailSpot.koreanName).slice(0, 4).map((spot) => <button key={spot.koreanName} onClick={() => openSpot(spot)}>{spot.name} ↗</button>)}</div></div>
      </section> : detailPlace && detailGuide ? <section className="place-detail-page place-overview" aria-live="polite">
        <button className="place-detail-back" onClick={backToMap}>← Quay lại bản đồ</button>
        <div className="place-detail-cover" style={{ backgroundImage: `${destinationMood(detailPlace)},url("${activeRegionPhoto?.url || detailPlace.imageUrl}")` }}>
          <span className="place-detail-region">{detailPlace.region} · {detailPlace.category}</span>
          <h1>{detailPlace.emoji} {detailPlace.name}</h1>
          <p>{detailPlace.englishName} · {detailPlace.days}. {detailPlace.description}</p>
          {activeRegionPhoto && <a className="region-image-credit place-cover-credit" href={activeRegionPhoto.sourceUrl} target="_blank" rel="noreferrer" title={`Ảnh: ${activeRegionPhoto.credit} · ${activeRegionPhoto.license}`}>Ảnh: {activeRegionPhoto.credit} · {activeRegionPhoto.license}</a>}
        </div>
        <TripStylePicker city={detailPlace.name} selected={tripStyle} onSelect={setTripStyle} places={styledNearbyPlaces} customBudget={customBudgetAmount}/>
        <ServiceNavigation place={detailPlace} onOpen={(service) => openService(service, detailPlace.id)}/>
        <div className="place-detail-layout">
          <article className="place-about"><p className="section-kicker">CÂU CHUYỆN ĐIỂM ĐẾN <span>✳</span></p><h2>Một nơi để <em>đi chậm lại</em></h2><p>{detailPlace.description}</p><p>Hãy dành thời gian tản bộ quanh khu vực, thử một món ăn đặc trưng và ngắm nhịp sống địa phương. Lịch trình có thể linh hoạt theo mùa và sở thích; những gợi ý bên dưới giúp bạn bắt đầu lên kế hoạch dễ dàng hơn.</p><button className={selected.includes(detailPlace.id) ? 'button-primary detail-save is-saved' : 'button-primary detail-save'} onClick={() => toggle(detailPlace.id)}>{selected.includes(detailPlace.id) ? 'Đã thêm vào lịch trình ✓' : 'Thêm vào lịch trình'} <span>{selected.includes(detailPlace.id) ? '' : '+'}</span></button></article>
          <div className="place-detail-guides">
            <section className="budget-planner">
              <div className="budget-planner-heading"><span className="budget-icon">₩</span><div><p className="section-kicker">LÊN KẾ HOẠCH THEO TÚI TIỀN</p><h2>Ngân sách của bạn là bao nhiêu?</h2><p>Nhập số tiền riêng để các khoản và gợi ý thay đổi theo đúng ngân sách.</p></div></div>
              <label className="custom-budget-label" htmlFor="overview-budget">Ngân sách của bạn (₩ / người / ngày)</label>
              <div className="custom-budget-input"><span>₩</span><input id="overview-budget" type="number" min="10000" step="10000" inputMode="numeric" value={customBudgetAmount} onChange={(event) => setCustomBudgetAmount(event.target.value)} placeholder="Ví dụ: 200000"/><button type="button" onClick={() => setCustomBudgetAmount('')}>Xoá</button></div>
              <div className="budget-level-buttons" role="group" aria-label="Chọn mức ngân sách">{budgetOptions.map((option, index) => <button key={option.name} className={activeBudgetLevel === index ? 'budget-level active' : 'budget-level'} onClick={() => { setCustomBudgetAmount(''); setBudgetLevel(index); }} aria-pressed={activeBudgetLevel === index}><span>{option.name}</span><small>{option.range}</small></button>)}</div>
              <label className="budget-range-label" htmlFor="budget-range"><span>Tiết kiệm</span><span>Thoải mái</span></label>
              <input id="budget-range" className="budget-range" type="range" min="0" max="2" step="1" value={activeBudgetLevel} onChange={(event) => { setCustomBudgetAmount(''); setBudgetLevel(Number(event.target.value)); }} aria-valuetext={budgetOptions[activeBudgetLevel].name}/>
              <div className="budget-plan-result"><div><span className="budget-result-label">GỢI Ý CHO {detailPlace.name.toUpperCase()}</span><strong>{activeBudgetTotal ? <span className="notranslate" translate="no">{formatKrw(activeBudgetTotal)}</span> : 'Chưa nhập ngân sách'}{activeBudgetTotal && <small> / người / ngày</small>}</strong></div><p>{budgetOptions[activeBudgetLevel].description}</p>{activeBudgetTotal ? <BudgetBreakdown total={activeBudgetTotal} level={activeBudgetLevel}/> : <p className="budget-empty-hint">Nhập tổng ngân sách phía trên để xem tiền dự kiến cho từng khoản.</p>}</div>
              <small className="budget-note">Gợi ý tự điều chỉnh theo tổng tiền bạn nhập. Chưa gồm vé máy bay quốc tế và chặng di chuyển liên tỉnh.</small>
            </section>
            <section className="budget-recommendations">
              <div className="budget-recommendations-heading"><p className="section-kicker">GỢI Ý THEO MỨC {budgetOptions[activeBudgetLevel].name.toUpperCase()}</p><h2>Ăn gì, đi đâu, mua sắm ở đâu?</h2><p>Nhập ngân sách phía trên để điều chỉnh dự toán và xem gợi ý phù hợp.</p></div>
              <div className="budget-recommendation-grid">
                <article className="budget-recommendation-card"><span className="budget-recommendation-icon">🍜</span><h3>Ăn uống</h3><p>{activeBudgetLevel === 0 ? 'Món bình dân, dễ tìm ở chợ và quán địa phương.' : activeBudgetLevel === 1 ? 'Đặc sản tiêu biểu để thử tại quán được yêu thích.' : 'Món đặc sắc cho một bữa ăn trải nghiệm.'}</p><a className="budget-venue-link" href={naverSearch(budgetVenues?.food.nameKR || budgetVenues?.food.query || `${detailPlace.englishName} 맛집`, budgetVenues?.food.addressKR || detailPlace.englishName)} target="_blank" rel="noreferrer"><strong>{budgetVenues?.food.name}</strong><small>{budgetVenues?.food.description || getBudgetFood(detailGuide.localFood, activeBudgetLevel)[0]}</small><span>Xem địa chỉ trên bản đồ ↗</span></a></article>
                <article className="budget-recommendation-card"><span className="budget-recommendation-icon">📍</span><h3>Tham quan</h3><p>{activeBudgetLevel === 0 ? 'Công viên, chợ và lối dạo bộ dễ kết hợp trong ngày.' : activeBudgetLevel === 1 ? 'Điểm văn hóa và trải nghiệm tiêu biểu của thành phố.' : 'Trải nghiệm nổi bật, điểm ngắm cảnh và hoạt động đặc biệt.'}</p><div className="budget-suggestion-links">{getBudgetPlaces(detailPlace.id, activeBudgetLevel).map((spot) => <button key={spot.koreanName} onClick={() => openSpot(spot)}>{spot.name} <span>↗</span></button>)}</div></article>
                <article className="budget-recommendation-card"><span className="budget-recommendation-icon">🛍️</span><h3>Mua sắm</h3><p>{shoppingOptions[activeBudgetLevel].description}</p><a className="budget-venue-link" href={naverSearch(budgetVenues?.shopping.nameKR || budgetVenues?.shopping.query || shoppingOptions[activeBudgetLevel].query, budgetVenues?.shopping.addressKR || detailPlace.englishName)} target="_blank" rel="noreferrer"><strong>{budgetVenues?.shopping.name || shoppingOptions[activeBudgetLevel].label}</strong><small>{budgetVenues?.shopping.description || `Gợi ý mua sắm ${budgetOptions[activeBudgetLevel].name.toLowerCase()} tại ${detailPlace.name}.`}</small><span>Xem vị trí trên bản đồ ↗</span></a></article>
              </div>
              {budgetExperience && <div className="budget-experience"><div className="budget-experience-heading"><span>✳ TRẢI NGHIỆM MỨC {budgetOptions[activeBudgetLevel].name.toUpperCase()}</span><h3>{budgetExperience.title}</h3><p>{budgetExperience.summary}</p></div><div className="experience-steps">{budgetExperience.steps.map((step, index) => <div className="experience-step" key={step}><span>{String(index + 1).padStart(2, '0')}</span><p>{step}</p></div>)}</div><div className="experience-style"><b>Phong cách:</b> {budgetExperience.style}</div></div>}
            </section>
            <section className="budget-recommendations">
              <div className="budget-recommendations-heading"><p className="section-kicker">GỢI Ý THEO MỨC {budgetOptions[budgetLevel].name.toUpperCase()}</p><h2>Ăn gì, đi đâu, mua sắm ở đâu?</h2><p>Các đề xuất sẽ thay đổi khi bạn kéo thanh ngân sách.</p></div>
              <div className="budget-recommendation-grid">
                <article className="budget-recommendation-card"><span className="budget-recommendation-icon">🍜</span><h3>Ăn uống</h3><p>{budgetLevel === 0 ? 'Món bình dân, dễ tìm ở chợ và quán địa phương.' : budgetLevel === 1 ? 'Đặc sản tiêu biểu để thử tại quán được yêu thích.' : 'Món đặc sắc cho một bữa ăn trải nghiệm.'}</p><a className="budget-venue-link" href={naverSearch(budgetVenues?.food.nameKR || budgetVenues?.food.query || `${detailPlace.englishName} 맛집`, budgetVenues?.food.addressKR || detailPlace.englishName)} target="_blank" rel="noreferrer"><strong>{budgetVenues?.food.name}</strong><small>{budgetVenues?.food.description || getBudgetFood(detailGuide.localFood, budgetLevel)[0]}</small><span>Xem địa chỉ trên bản đồ ↗</span></a></article>
                <article className="budget-recommendation-card"><span className="budget-recommendation-icon">📍</span><h3>Tham quan</h3><p>{budgetLevel === 0 ? 'Công viên, chợ và lối dạo bộ dễ kết hợp trong ngày.' : budgetLevel === 1 ? 'Điểm văn hóa và trải nghiệm tiêu biểu của thành phố.' : 'Trải nghiệm nổi bật, điểm ngắm cảnh và hoạt động đặc biệt.'}</p><div className="budget-suggestion-links">{getBudgetPlaces(detailPlace.id, budgetLevel).map((spot) => <button key={spot.koreanName} onClick={() => openSpot(spot)}>{spot.name} <span>↗</span></button>)}</div></article>
                <article className="budget-recommendation-card"><span className="budget-recommendation-icon">🛍️</span><h3>Mua sắm</h3><p>{shoppingOptions[budgetLevel].description}</p><a className="budget-venue-link" href={naverSearch(budgetVenues?.shopping.nameKR || budgetVenues?.shopping.query || shoppingOptions[budgetLevel].query, budgetVenues?.shopping.addressKR || detailPlace.englishName)} target="_blank" rel="noreferrer"><strong>{budgetVenues?.shopping.name || shoppingOptions[budgetLevel].label}</strong><small>{budgetVenues?.shopping.description || `Gợi ý mua sắm ${budgetOptions[budgetLevel].name.toLowerCase()} tại ${detailPlace.name}.`}</small><span>Xem vị trí trên bản đồ ↗</span></a></article>
              </div>
              {budgetExperience && <div className="budget-experience"><div className="budget-experience-heading"><span>✳ TRẢI NGHIỆM MỨC {budgetOptions[budgetLevel].name.toUpperCase()}</span><h3>{budgetExperience.title}</h3><p>{budgetExperience.summary}</p></div><div className="experience-steps">{budgetExperience.steps.map((step, index) => <div className="experience-step" key={step}><span>{String(index + 1).padStart(2, '0')}</span><p>{step}</p></div>)}</div><div className="experience-style"><b>Phong cách:</b> {budgetExperience.style}</div></div>}
            </section>
            <section className="places-to-visit">
              <div className="places-to-visit-heading"><div><p className="section-kicker">ĐI ĐÂU Ở {detailPlace.name.toUpperCase()}?</p><h2>{tripStyle === 'all' ? 'Những nơi đáng ghé' : `${tripStyleOptions.find((style) => style.key === tripStyle)?.label} ở ${detailPlace.name}`}</h2><p>{tripStyle === 'all' ? 'Chọn một khu phố hoặc điểm tham quan để mở trang giới thiệu.' : 'Danh sách được sắp xếp theo phong cách chuyến đi bạn đã chọn.'}</p></div><span>✳</span></div>
              <div className="nearby-place-grid">{styledNearbyPlaces.map((spot, index) => <NearbyPlaceCard key={spot.koreanName} spot={spot} destination={detailPlace} index={index} onOpen={openSpot}/>)}</div>
            </section>
            <LocalExperienceGuide destination={detailPlace} guide={detailGuide}/>
            <section className="place-info-card"><div className="place-info-icon">🚇</div><div><p className="section-kicker">ĐI LẠI NHƯ THẾ NÀO?</p><h2>Phương tiện di chuyển</h2><p>{detailGuide.transit}</p><a className="place-info-link" href={naverSearch(`${detailPlace.name} station bus stop`)} target="_blank" rel="noreferrer">Xem tuyến đường trên Naver Maps ↗</a></div></section>
            <section className="place-info-card taxi-info-card"><div className="place-info-icon">🚕</div><div><p className="section-kicker">CẦN ĐI NHANH HƠN?</p><h2>Đặt taxi bằng k.ride</h2><p>Dùng k.ride để gọi xe, xem giá ước tính và nhập điểm đến bằng tiếng Anh. Tải ứng dụng và nhập địa chỉ điểm đến trước khi đặt xe.</p><a className="place-info-link" href="https://utility.kride.kakaomobility.com/?lang=en" target="_blank" rel="noreferrer">Mở k.ride ↗</a></div></section>
          </div>
        </div>
        <div className="place-next"><div><p className="section-kicker">MUỐN ĐI ĐÂU TIẾP THEO?</p><h2>Khám phá thêm điểm đến</h2></div><div>{destinations.filter((place) => place.id !== detailPlace.id).slice(0, 6).map((place) => <button key={place.id} onClick={() => openDestination(place.id)}>{place.emoji} {place.name} ↗</button>)}</div></div>
      </section> : <>
      <section className="hero map-hero" id="map">
        <div className="map-hero-heading">
          <div className="eyebrow"><span className="eyebrow-dot"/> {t('heroEyebrow')} <span className="hangul">여행 시작!</span></div>
          <h1>{t('heroTitleOne')}<br/><span>{t('heroTitleTwo')}</span></h1>
          <p>{t('heroDescription')}</p>
        </div>
        <div className="map-explorer">
          <div className="map-stage" aria-label="Bản đồ các điểm đến tại Hàn Quốc" onMouseLeave={() => setMapHoverPlaceId(null)}>
            <div className="map-stage-grid"/>
            <img className="hero-korea-shape" src="/korea-travel-map.jpg" alt="Minh họa bản đồ du lịch Hàn Quốc" />
            {mapDestinations.map((place) => <MapLocation key={place.id} place={place} active={mapPlaceId === place.id} onHover={() => { setMapPlaceId(place.id); setMapHoverPlaceId(place.id); }} onClick={() => openDestination(place.id)}/>)}
            <span className="hero-map-flower flower-a">✿</span><span className="hero-map-flower flower-b">✦</span><span className="hero-map-compass">N<br/>✳</span>
            {mapHoverPlace && <article className={`map-hover-card${parseFloat(mapCoordinates[mapHoverPlace.id].left) > 42 ? ' left-of-pin' : ' right-of-pin'}${parseFloat(mapCoordinates[mapHoverPlace.id].top) > 68 ? ' above-pin' : ' below-pin'}`} style={{ left: mapCoordinates[mapHoverPlace.id].left, top: mapCoordinates[mapHoverPlace.id].top }} aria-live="polite"><img src={mapHoverPlace.imageUrl} alt={mapHoverPlace.name}/><div><span>{mapHoverPlace.region} · {mapHoverPlace.category}</span><h2>{mapHoverPlace.name} <small>{mapHoverPlace.englishName}</small></h2><p>{mapHoverPlace.description}</p><button onClick={() => openDestination(mapHoverPlace.id)}>Khám phá {mapHoverPlace.name} ↗</button></div></article>}
          </div>
        </div>
      </section>

      <section className="intro-strip"><div><span className="strip-icon">✳</span><span>ĐI ĐÂU CŨNG ĐƯỢC, MIỄN LÀ ĐI CÙNG NHAU</span></div><div className="strip-items"><span>맛있는 여행 <b>·</b></span><span>NHỮNG NGÀY ĐÁNG NHỚ <b>·</b></span><span>다시 만나요</span></div></section>

      <section className="home-experiences section-wrap" id="experiences">
        <div className="home-experiences-heading"><div><p className="section-kicker">CHIA SẺ TỪ NHỮNG CHUYẾN ĐI <span>✳</span></p><h2>Kinh nghiệm du lịch</h2><p>Chọn thành phố để xem mẹo tham khảo và chia sẻ trải nghiệm của bạn.</p></div><label>Thành phố<select value={reviewPlaceId} onChange={(event) => setReviewPlaceId(Number(event.target.value))}>{destinations.filter((place) => travelGuides[place.id]).map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}</select></label></div>
        {travelGuides[reviewPlaceId] && <TravelerExperiences key={`home-review-${reviewPlaceId}`} destination={destinations.find((place) => place.id === reviewPlaceId) || destinations[0]} shared/>}
      </section>

      <section className="culture-section culture-overview" id="culture">
        <div className="culture-inner culture-overview-inner">
          <div className="culture-heading"><div><p className="section-kicker">CHẠM VÀO NHỊP SỐNG HÀN QUỐC <span>✳</span></p><h2>Văn hoá Hàn Quốc<br/><em>đang chờ bạn trải nghiệm.</em></h2><p>Hanbok, trà đạo, ẩm thực, templestay và nhiều hoạt động thú vị khác tại {mapPlace.name}.</p><button className="culture-explore-button" onClick={() => openService('culture', mapPlace.id)}>Khám phá trải nghiệm văn hoá <span>↗</span></button></div><span className="culture-seal">문화<br/>여행</span></div>
        </div>
      </section>

      <section className="planner-section" id="planner"><div className="planner-inner"><span className="planner-stamp">KABOCHA<br/>TRIP<br/>✈</span><div><p className="section-kicker">YOUR LITTLE KOREA TRIP <span>✳</span></p><h2>{selected.length ? 'Lịch trình trong mơ' : 'Gom điểm đến,'}<br/><em>{selected.length ? 'đang thành hình!' : 'lên đường thôi!'}</em></h2><p>{selected.length ? `Bạn đã chọn ${selected.length} điểm đến. Thêm hoặc bỏ chọn điểm đến để tùy chỉnh chuyến đi nhé.` : 'Chạm trái tim ở những nơi bạn thích — KABOCHA sẽ giữ chúng lại cho chuyến đi sắp tới.'}</p></div><button className="planner-cta" onClick={openPlanner}>{selected.length ? `${selected.length} điểm đã lưu` : 'Mở lịch trình của tôi'} <span>↗</span></button></div>{selected.length > 0 && <div className="saved-places">{destinations.filter((place) => selected.includes(place.id)).map((place) => <span key={place.id}>{place.emoji} {place.name}<button onClick={() => toggle(place.id)} aria-label={`Bỏ ${place.name}`}>×</button></span>)}</div>}</section>
      </>}
    </main>
    <div id="google_translate_element" aria-hidden="true" />
    <footer className="footer"><a className="brand" href="#home"><span className="brand-mark">K</span><span>KABOCHA</span></a><span>{t('footerTagline')} <b>사랑해, 한국!</b></span><a href="#home" className="back-top">{t('footerBackTop')} ↑</a><small>© 2026 KABOCHA · MADE WITH ♡</small></footer>
  </div>;
};

type SpotBudgetPlan = { experience: string; foodName: string; foodDescription: string; foodQuery: string; shoppingName: string; shoppingDescription: string; shoppingQuery: string };

const spotBudgetPlans: Record<string, SpotBudgetPlan[]> = {
  명동: [
    { experience: 'Tự đi bộ qua phố Myeongdong và vào Nhà thờ Myeongdong miễn phí; ưu tiên ngắm phố, chụp ảnh và xem biểu diễn đường phố.', foodName: 'Quầy đồ ăn đường phố Myeongdong', foodDescription: 'Chọn một vài món ăn vặt thay vì dùng bữa lớn; giá từng quầy có thể khác nhau.', foodQuery: '명동거리 길거리음식', shoppingName: 'Myeongdong Underground Shopping Center', shoppingDescription: 'Dạo khu mua sắm dưới ga để tìm phụ kiện và món đồ giá vừa túi tiền.', shoppingQuery: '명동역 지하쇼핑센터' },
    { experience: 'Dành nửa ngày cho Nhà thờ Myeongdong và phố chính, sau đó ghé một quán mì nổi tiếng trong khu.', foodName: 'Myeongdong Kyoja (명동교자)', foodDescription: 'Quán lâu năm nổi tiếng với kalguksu và mandu, nằm ngay khu Myeongdong.', foodQuery: '명동교자', shoppingName: 'Migliore Myeongdong', shoppingDescription: 'Trung tâm mua sắm thời trang và mỹ phẩm ngay cạnh ga Myeongdong.', shoppingQuery: '밀리오레 명동점' },
    { experience: 'Biến chuyến ghé Myeongdong thành buổi tối trải nghiệm: xem show NANTA, ăn tối đặt chỗ và mua sắm tại cửa hàng bách hóa.', foodName: 'Sosuheon (소수헌)', foodDescription: 'Trải nghiệm sushi cao cấp ở Jung-gu; cần kiểm tra thực đơn và đặt bàn trước.', foodQuery: '소수헌 서울', shoppingName: 'Shinsegae Department Store Main Store', shoppingDescription: 'Cửa hàng bách hóa cao cấp ở trung tâm Seoul với nhiều thương hiệu quốc tế.', shoppingQuery: '신세계백화점 본점' },
  ],
  홍대: [
    { experience: 'Đi bộ phố Hongdae, xem busking miễn phí và khám phá các con hẻm tranh tường; giới hạn mua sắm theo danh sách.', foodName: 'Hongdae Street Food & Bunsik', foodDescription: 'Tìm quầy tteokbokki, gimbap và đồ ăn nhẹ quanh phố chính Hongdae.', foodQuery: '홍대거리 분식 길거리음식', shoppingName: 'Hongik University Street', shoppingDescription: 'Tản bộ khu phố chính, nhiều cửa hàng thời trang, mỹ phẩm và phụ kiện.', shoppingQuery: '홍대 걷고싶은거리 쇼핑' },
    { experience: 'Thêm một buổi ở T Factory hoặc quán cà phê Yeonnam-dong, rồi dành thời gian cho cửa hàng thiết kế.', foodName: 'Yeonnam-dong Local Restaurants', foodDescription: 'Khám phá các quán ăn nhỏ trong những con phố cạnh Hongdae.', foodQuery: '연남동 맛집', shoppingName: 'AK Plaza Hongdae', shoppingDescription: 'Trung tâm mua sắm nối ga Hongik University với cửa hàng thời trang và K-pop.', shoppingQuery: 'AK플라자 홍대' },
    { experience: 'Chọn một câu lạc bộ nhạc sống có vé, đặt bàn ăn tối và dành thời gian săn thương hiệu độc lập trong các showroom.', foodName: 'Hongdae Omakase & Dining', foodDescription: 'Tìm nhà hàng omakase hoặc dining theo set quanh Hongdae; kiểm tra giá và đặt chỗ.', foodQuery: '홍대 오마카세 예약', shoppingName: 'Hongdae Designer Showrooms', shoppingDescription: 'Khám phá showroom và cửa hàng thiết kế độc lập quanh Hongik University Street.', shoppingQuery: '홍대 디자이너 쇼룸 편집샵' },
  ],
  성수동: [
    { experience: 'Đi dạo Seoul Forest và ngắm các xưởng cũ từ bên ngoài; ghé một tiệm bánh thay vì lên lịch nhiều quán.', foodName: 'Onion Seongsu (어니언 성수)', foodDescription: 'Tiệm bánh-cà phê trong nhà xưởng cũ; chọn bánh và cà phê theo ngân sách.', foodQuery: '어니언 성수', shoppingName: 'Seongsu Handmade Shoe Street', shoppingDescription: 'Dạo phố giày thủ công và các cửa hàng nhỏ địa phương.', shoppingQuery: '성수동 수제화거리' },
    { experience: 'Kết hợp Daelim Changgo Gallery, một quán trà và Seongsu Yeonbang; dành ngân sách cho một món tráng miệng đặc biệt.', foodName: 'Magpie&Tiger Seongsu Tea Room', foodDescription: 'Thưởng trà Hàn và bánh ngọt trong không gian yên tĩnh.', foodQuery: '맥파이앤타이거 성수 티룸', shoppingName: 'Seongsu Yeonbang (성수연방)', shoppingDescription: 'Tổ hợp cửa hàng lifestyle, đồ thủ công, quán cà phê và nhà hàng.', shoppingQuery: '성수연방' },
    { experience: 'Lên lịch thử showroom/popup có trải nghiệm, nghỉ tại beauty lounge và đặt một bữa ăn tasting hoặc omakase.', foodName: 'Seongsu Chef’s Table & Omakase', foodDescription: 'Tìm nhà hàng theo set hoặc omakase tại Seongsu; kiểm tra giá và tình trạng đặt bàn.', foodQuery: '성수동 파인다이닝 오마카세 예약', shoppingName: 'Seongsu Designer & Luxury Pop-ups', shoppingDescription: 'Khám phá showroom thương hiệu, popup và cửa hàng thiết kế theo mùa.', shoppingQuery: '성수동 브랜드 팝업 쇼룸' },
  ],
  경복궁: [
    { experience: 'Dạo Gwanghwamun Square và ngắm cổng cung điện từ bên ngoài; đi bộ sang một khu chợ gần đó.', foodName: 'Tongin Market (통인시장)', foodDescription: 'Chợ truyền thống gần Seochon, có nhiều món ăn bình dân để thử từng phần.', foodQuery: '통인시장 먹거리', shoppingName: 'Seochon Village Shops', shoppingDescription: 'Các cửa hàng nhỏ, tiệm bánh và quà lưu niệm quanh Seochon.', shoppingQuery: '서촌 골목상점 기념품' },
    { experience: 'Mua vé vào cung, thuê hanbok nếu muốn chụp ảnh rồi đi bộ khám phá Seochon.', foodName: 'Seochon Food Alley', foodDescription: 'Nhiều quán ăn địa phương nằm trong các ngõ quanh cung điện.', foodQuery: '경복궁 서촌 맛집', shoppingName: 'Insadong Ssamziegil', shoppingDescription: 'Tổ hợp cửa hàng thủ công và quà tặng truyền thống gần cung điện.', shoppingQuery: '인사동 쌈지길' },
    { experience: 'Đặt hướng dẫn viên riêng hoặc tour chuyên đề cung điện, dùng dịch vụ thuê hanbok cao cấp và chọn bữa ăn đặt trước.', foodName: 'Jongno Korean Course Dining', foodDescription: 'Tìm nhà hàng hanjeongsik hoặc bữa ăn theo set quanh Jongno; xem giá trước khi đặt.', foodQuery: '종로 한정식 코스 예약', shoppingName: 'Galleria Department Store Luxury Hall', shoppingDescription: 'Lựa chọn mua sắm thương hiệu cao cấp ở khu trung tâm Seoul.', shoppingQuery: '서울 갤러리아 명품관' },
  ],
};

const getSpotBudgetPlan = (spot: NearbyPlace, level: number, city: string, foods: string[]): SpotBudgetPlan => {
  const exact = spotBudgetPlans[spot.koreanName]?.[level];
  if (exact) return exact;
  const food = foods[[1, 0, 2][level]] || foods[0] || 'món địa phương';
  if (level === 0) return { experience: `Tự khám phá ${spot.name} bằng cách đi bộ, ngắm cảnh và chọn các khu vực công cộng miễn phí. Dành một khoản nhỏ cho món ăn địa phương.`, foodName: `${food} quanh ${spot.name}`, foodDescription: `Tìm quán bình dân phục vụ ${food} gần địa điểm bạn đang ghé.`, foodQuery: `${spot.koreanName} ${food} 가성비 맛집`, shoppingName: `Chợ/quà lưu niệm gần ${spot.name}`, shoppingDescription: 'Ưu tiên chợ địa phương và quà nhỏ; so sánh giá trước khi mua.', shoppingQuery: `${spot.koreanName} 전통시장 기념품` };
  if (level === 1) return { experience: `Dành thời gian tham quan ${spot.name}, thêm một trải nghiệm có vé hoặc quán cà phê gần đó và đi tiếp tới khu phố lân cận.`, foodName: `${food} gần ${spot.name}`, foodDescription: `Tìm nhà hàng địa phương có món ${food} quanh điểm tham quan.`, foodQuery: `${spot.koreanName} ${food} 맛집`, shoppingName: `Phố mua sắm gần ${spot.name}`, shoppingDescription: 'Ghé cửa hàng địa phương, quán cà phê và phố mua sắm quanh điểm đến.', shoppingQuery: `${spot.koreanName} 쇼핑거리 편집샵` };
  return { experience: `Chọn trải nghiệm có hướng dẫn hoặc dịch vụ đặt trước tại ${spot.name}, dùng taxi để nối các điểm và dành thời gian cho bữa ăn đặc biệt.`, foodName: `${food} · nhà hàng chọn lọc gần ${spot.name}`, foodDescription: `Tìm nhà hàng chuyên món ${food}; xem set menu, giá và yêu cầu đặt chỗ.`, foodQuery: `${spot.koreanName} ${food} 코스요리 예약`, shoppingName: `Trung tâm thương mại gần ${spot.name}`, shoppingDescription: 'Tìm cửa hàng bách hóa hoặc thương hiệu cao cấp thuận đường di chuyển.', shoppingQuery: `${spot.koreanName} 백화점 명품 쇼핑` };
};

type TravelReview = { author: string; rating: number; text: string; createdAt: string };

const TripStylePicker: React.FC<{ city: string; selected: TripStyleKey; onSelect: (style: TripStyleKey) => void; places: NearbyPlace[]; customBudget: string }> = ({ city, selected, onSelect, places, customBudget }) => {
  const activeStyle = tripStyleOptions.find((style) => style.key === selected) || tripStyleOptions[0];
  return <section className="trip-style-picker" aria-label={`Chọn phong cách chuyến đi ở ${city}`}>
    <div className="trip-style-heading"><div><p className="section-kicker">LỊCH TRÌNH THEO GU CỦA BẠN</p><h2>Phong cách chuyến đi</h2><p>Chọn một kiểu khám phá, các địa điểm bên dưới sẽ được gợi ý theo sở thích.</p></div><span>{activeStyle.icon}</span></div>
    <div className="trip-style-options" role="group" aria-label="Phong cách chuyến đi">{tripStyleOptions.map((style) => <button type="button" key={style.key} className={selected === style.key ? 'trip-style-option active' : 'trip-style-option'} onClick={() => onSelect(style.key)} aria-pressed={selected === style.key}><span>{style.icon}</span>{style.label}</button>)}</div>
    <div className="trip-style-summary"><p>{activeStyle.description}</p><span>{selected === 'all' ? `${places.length} địa điểm` : `Đã chọn ${places.length} gợi ý`}</span></div>
    {selected !== 'all' && <div className="trip-style-experiences"><h3>Trải nghiệm hợp gu ở {city}</h3><div className="trip-style-experience-grid">{tripStyleExperiences[selected].map((experience) => <a key={experience.title} className="trip-style-experience" href={naverSearch(`${city} ${experience.query}`)} target="_blank" rel="noreferrer"><span>{experience.icon}</span><div><strong>{experience.title}</strong><p>{experience.detail}</p><small>Tìm địa điểm gần đây ↗</small></div></a>)}</div></div>}
    {selected !== 'all' && <TravelStyleDetails id={selected} city={city} customBudget={customBudget}/>}
  </section>;
};

const ServiceNavigation: React.FC<{ place: Destination; onOpen: (service: ServiceKind) => void }> = ({ place, onOpen }) => {
  const items: { key: ServiceKind; icon: string; title: string; text: string }[] = [
    { key: 'budget', icon: '₩', title: 'Ngân sách', text: 'Xem gợi ý theo mức chi tiêu.' },
    { key: 'itinerary', icon: '🗓️', title: 'Lịch trình thông minh', text: 'Tạo lịch trình chi tiết theo ngày và sở thích.' },
    { key: 'culture', icon: '🎎', title: 'Văn hoá', text: 'Chọn hoạt động để trải nghiệm bản địa.' },
    { key: 'sights', icon: '📍', title: 'Đi đâu', text: 'Xem danh sách địa điểm đáng ghé.' },
    { key: 'hotels', icon: '🏨', title: 'Khách sạn', text: 'Tìm khu vực lưu trú và mức giá phù hợp.' },
    { key: 'food', icon: '🍜', title: 'Ăn uống', text: 'Tìm món ngon và quán ăn quanh đây.' },
    { key: 'transport', icon: '🚇', title: 'Di chuyển', text: 'Phương tiện công cộng và đặt taxi.' },
  ];
  return <section className="service-navigation"><div className="service-navigation-heading"><p className="section-kicker">KHÁM PHÁ {place.name.toUpperCase()} THEO NHU CẦU</p><h2>Bạn muốn xem thông tin nào?</h2><p>Chọn một mục để mở trang hướng dẫn riêng.</p></div><div className="service-navigation-grid">{items.map((item, index) => <button className={`service-navigation-card service-nav-${index + 1}`} key={item.key} onClick={() => onOpen(item.key)}><span>{item.icon}</span><div><h3>{item.title}</h3><p>{item.text}</p></div><b>↗</b></button>)}</div></section>;
};

const googleDirections = (query: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;

const TripPlannerPage: React.FC<{ places: Destination[]; budgetStops: BudgetItineraryStop[]; hotelBookings: HotelBooking[]; onRemoveHotel: (id: string) => void; onRemoveBudgetStop: (stop: BudgetItineraryStop) => void; onBack: () => void; onRemoveCity: (id: number) => void; onOpen: (id: number) => void }> = ({ places, budgetStops, hotelBookings, onRemoveHotel, onRemoveBudgetStop, onBack, onRemoveCity, onOpen }) => {
  const [activeCityId, setActiveCityId] = useState<number | null>(null);
  const activePlace = places.find((place) => place.id === activeCityId);
  if (activePlace) {
    const cityStops = budgetStops.filter((stop) => stop.destinationId === activePlace.id);
    const cityHotels = hotelBookings.filter((hotel) => hotel.destinationId === activePlace.id);
    const foodStops = cityStops.filter((stop) => stop.category?.includes('Ăn uống'));
    const sightseeingStops = cityStops.filter((stop) => stop.category?.includes('Tham quan'));
    const shoppingStops = cityStops.filter((stop) => stop.category?.includes('Mua sắm'));
    const otherStops = cityStops.filter((stop) => !['Ăn uống', 'Tham quan', 'Mua sắm'].some((category) => stop.category?.includes(category)));
    const renderStopGroup = (title: string, icon: string, stops: BudgetItineraryStop[]) => stops.length > 0 && <section className="planner-selection-group">
      <div className="planner-selection-group-heading"><h2>{icon} {title}</h2><span>{stops.length} lựa chọn</span></div>
      <div className="planner-selection-group-items">{stops.map((stop) => <article className="planner-city-selection" key={stop.koreanName}>
        <span>{stop.category || '📍 Điểm đến'} · {stop.budget}</span><h3>{stop.name}</h3><p>{stop.description}</p>
        {typeof stop.estimatedCost === 'number' && <strong>Chi phí dự kiến: <span className="notranslate" translate="no">{formatKrw(stop.estimatedCost)}</span></strong>}
        <div className="planner-selection-actions"><a href={googleDirections(`${stop.name}, ${activePlace.name}, South Korea`)} target="_blank" rel="noreferrer">Chỉ đường ↗</a><button className="planner-remove-destination" onClick={() => onRemoveBudgetStop(stop)}>Bỏ lựa chọn</button></div>
      </article>)}</div>
    </section>;
    return <section className="trip-planner-page">
      <button className="place-detail-back" onClick={() => setActiveCityId(null)}>← Quay lại các thành phố</button>
      <div className="trip-planner-hero"><span>{activePlace.emoji}</span><p className="section-kicker">LỊCH TRÌNH THÀNH PHỐ</p><h1>{activePlace.name}</h1><p>{activePlace.description}</p><strong>{cityHotels.length + cityStops.length} lựa chọn đã lưu</strong></div>
      <div className="planner-city-detail-list">
        {cityHotels.length > 0 && <section className="planner-selection-group"><div className="planner-selection-group-heading"><h2>🏨 Khách sạn</h2><span>{cityHotels.length} lựa chọn</span></div><div className="planner-selection-group-items">{cityHotels.map((hotel) => <article className="planner-city-selection" key={hotel.id}><span>LƯU TRÚ · {hotel.checkIn} → {hotel.checkOut} · {hotel.nights} đêm</span><h3>{hotel.name}</h3><p><span className="notranslate" translate="no">{formatKrw(hotel.nightlyRate)}</span> / đêm × {hotel.nights} đêm · Tổng dự kiến <span className="notranslate" translate="no">{formatKrw(hotel.totalCost)}</span></p><div className="planner-selection-actions"><a href={googleDirections(`${hotel.name}, ${hotel.destinationName}`)} target="_blank" rel="noreferrer">Chỉ đường ↗</a><button className="planner-remove-destination" onClick={() => onRemoveHotel(hotel.id)}>Xoá</button></div></article>)}</div></section>}
        {renderStopGroup('Ăn uống', '🍜', foodStops)}
        {renderStopGroup('Tham quan', '📍', sightseeingStops)}
        {renderStopGroup('Mua sắm', '🛍️', shoppingStops)}
        {renderStopGroup('Khác', '✨', otherStops)}
        {!cityHotels.length && !cityStops.length && <div className="trip-planner-empty"><span>♡</span><h2>Chưa có lựa chọn riêng ở {activePlace.name}</h2><p>Thêm khách sạn, món ăn hoặc điểm tham quan từ trang thành phố để chúng xuất hiện ở đây.</p></div>}
      </div>
    </section>;
  }
  return <section className="trip-planner-page">
    <button className="place-detail-back" onClick={onBack}>← Quay lại khám phá</button>
    <div className="trip-planner-hero"><span>✈</span><p className="section-kicker">KABOCHA · CHUYẾN ĐI CỦA BẠN</p><h1>Lịch trình của tôi</h1><p>Chọn một thành phố để mở lịch trình và các mục ngân sách đã lưu bên trong.</p><strong>{places.length} điểm đến</strong></div>
    {places.length ? <div className="trip-planner-list">{places.map((place, index) => {
      const savedCount = budgetStops.filter((stop) => stop.destinationId === place.id).length + hotelBookings.filter((hotel) => hotel.destinationId === place.id).length;
      return <article className="trip-planner-card" key={place.id}>
        <div className="trip-planner-photo"><RegionImage place={place} alt={place.name}/></div>
        <div className="trip-planner-card-copy"><span>ĐIỂM DỪNG {String(index + 1).padStart(2, '0')} · {place.days}</span><h2>{place.emoji} {place.name} <small>{place.englishName}</small></h2><p>{place.description}</p><div><button className="planner-open-destination" onClick={() => setActiveCityId(place.id)}>Mở lịch trình {place.name} · {savedCount} mục ↗</button><button className="planner-open-destination" onClick={() => onOpen(place.id)}>Mở hướng dẫn thành phố</button><button className="planner-remove-destination" onClick={() => onRemoveCity(place.id)}>Bỏ thành phố khỏi lịch trình</button></div></div>
      </article>;
    })}</div> : <div className="trip-planner-empty"><span>♡</span><h2>Lịch trình của bạn đang trống</h2><p>Quay lại bản đồ hoặc danh sách thành phố rồi nhấn “Thêm vào lịch trình” để lưu điểm đến yêu thích.</p><button className="button-primary" onClick={onBack}>Khám phá thành phố <span>↗</span></button></div>}
  </section>;
};

const BudgetTripChooser: React.FC<{ destination: Destination; guide: TravelGuide; level: number; total: number; budgetStops: BudgetItineraryStop[]; onOpenSpot: (spot: NearbyPlace) => void; onAddBudgetStop: (stop: BudgetItineraryStop) => void; onAddHotelBooking: (booking: HotelBooking) => void }> = ({ destination, guide, level, total, budgetStops, onOpenSpot, onAddBudgetStop, onAddHotelBooking }) => {
  const allocation = getBudgetBreakdown(total, level);
  const savedCount = budgetStops.filter((stop) => stop.destinationId === destination.id).length;
  const [hotelChoice, setHotelChoice] = useState<number | null>(null);
  const [foodChoicesSelected, setFoodChoicesSelected] = useState<string[]>([]);
  const [sightChoices, setSightChoices] = useState<string[]>([]);
  const [shoppingChoicesSelected, setShoppingChoicesSelected] = useState<string[]>([]);
  const [checkIn, setCheckIn] = useState(() => localDateInput(0));
  const [checkOut, setCheckOut] = useState(() => localDateInput(1));
  const [notice, setNotice] = useState('');
  const stayCandidates = [
    [
      { name: `Dorm/hostel tại ${guide.stayArea}`, type: 'Giường dorm · tiết kiệm', rate: 22000, rating: 4.1, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80', query: `${guide.stayArea} 게스트하우스 도미토리` },
      { name: `Guesthouse tại ${guide.stayArea}`, type: 'Phòng chung · gần ga', rate: 32000, rating: 4.3, image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80', query: `${guide.stayArea} 게스트하우스` },
      { name: `Phòng riêng bình dân · ${guide.stayArea}`, type: 'Phòng riêng · cơ bản', rate: 45000, rating: 4.4, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80', query: `${guide.stayArea} 저렴한 숙소 개인실` },
    ],
    [
      { name: `Guesthouse phòng riêng · ${guide.stayArea}`, type: 'Phòng riêng · tiện đi lại', rate: 45000, rating: 4.3, image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80', query: `${guide.stayArea} 게스트하우스 개인실` },
      { name: `Business hotel · ${guide.stayArea}`, type: 'Khách sạn 3 sao · tiện nghi', rate: 65000, rating: 4.5, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80', query: `${guide.stayArea} 비즈니스 호텔` },
      { name: `Hanok/boutique stay · ${guide.stayArea}`, type: 'Lưu trú đặc trưng địa phương', rate: 85000, rating: 4.6, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=900&q=80', query: `${guide.stayArea} 한옥 부티크 숙소` },
    ],
    [
      { name: `Khách sạn cao cấp · ${guide.stayArea}`, type: 'Khách sạn 4 sao · vị trí thuận tiện', rate: 100000, rating: 4.6, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80', query: `${guide.stayArea} 4성급 호텔` },
      { name: `Boutique hotel · ${guide.stayArea}`, type: 'Boutique · thiết kế riêng', rate: 140000, rating: 4.7, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=900&q=80', query: `${guide.stayArea} 부티크 호텔` },
      { name: `Resort/hanok premium · ${guide.stayArea}`, type: 'Nghỉ dưỡng · trải nghiệm đặc biệt', rate: 200000, rating: 4.8, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80', query: `${guide.stayArea} 리조트 고급 한옥` },
    ],
  ].map((group) => group.map((hotel) => ({ ...hotel, nameKR: hotel.query, addressKR: destination.englishName })));
  // Keep the tier's recommendations visible even when the user's lodging
  // allocation is too small; mark over-budget choices unavailable below.
  const stayChoices = stayCandidates[level];
  const localMeals = guide.localFood;
  const foodByLevel = [
    [
      { name: localMeals[1] || 'Mì địa phương bình dân', cost: 8000, type: 'Món địa phương', query: `${destination.englishName} ${localMeals[1] || '국수'} 가성비` },
      { name: 'Kimbap & bữa sáng nhanh', cost: 6000, type: 'Bữa sáng', query: `${destination.englishName} 김밥 아침식사` },
      { name: 'Tteokbokki, eomuk & đồ ăn đường phố', cost: 7000, type: 'Ăn vặt', query: `${destination.englishName} 떡볶이 어묵 분식` },
      { name: 'Suất ăn bình dân ở chợ truyền thống', cost: 9000, type: 'Chợ địa phương', query: `${destination.englishName} 전통시장 백반` },
      { name: 'Cửa hàng tiện lợi · bữa nhẹ', cost: 5000, type: 'Tiết kiệm', query: `${destination.englishName} 편의점 간편식` },
      { name: 'Americano & bánh ngọt nhỏ', cost: 6000, type: 'Cà phê', query: `${destination.englishName} 저렴한 카페 아메리카노` },
    ],
    [
      { name: localMeals[0] || 'Đặc sản nổi tiếng của vùng', cost: 15000, type: 'Đặc sản địa phương', query: `${destination.englishName} ${localMeals[0] || '현지 음식'} 맛집` },
      { name: localMeals[1] || 'Món ăn truyền thống địa phương', cost: 13000, type: 'Quán địa phương', query: `${destination.englishName} ${localMeals[1] || '향토 음식'} 맛집` },
      { name: localMeals[2] || 'Món nướng địa phương', cost: 20000, type: 'Bữa ăn đầy đủ', query: `${destination.englishName} ${localMeals[2] || '구이'} 식당` },
      { name: 'Thưởng thức nhiều món ở chợ', cost: 14000, type: 'Chợ · food tour tự túc', query: `${destination.englishName} 전통시장 먹거리` },
      { name: 'Cà phê đặc sản & món tráng miệng', cost: 11000, type: 'Cà phê · tráng miệng', query: `${destination.englishName} 로컬 카페 디저트` },
      { name: 'Bữa BBQ chia sẻ', cost: 24000, type: 'Trải nghiệm ẩm thực', query: `${destination.englishName} 고기구이 맛집` },
    ],
    [
      { name: `Set đặc sản tại nhà hàng chọn lọc`, cost: 35000, type: 'Bữa ăn trải nghiệm', query: `${destination.englishName} 프리미엄 향토음식 코스` },
      { name: 'BBQ Hàn Quốc chất lượng cao', cost: 45000, type: 'Thịt nướng', query: `${destination.englishName} 한우 프리미엄 고기집` },
      { name: 'Hải sản theo mùa / sashimi', cost: 50000, type: 'Hải sản', query: `${destination.englishName} 제철 해산물 코스` },
      { name: 'Hanjeongsik · bữa ăn nhiều món', cost: 55000, type: 'Ẩm thực truyền thống', query: `${destination.englishName} 한정식` },
      { name: 'Brunch tại khách sạn hoặc nhà hàng', cost: 30000, type: 'Brunch', query: `${destination.englishName} 호텔 브런치` },
      { name: 'Dessert & cà phê tại quán nổi tiếng', cost: 18000, type: 'Cà phê · dessert', query: `${destination.englishName} 유명 카페 디저트` },
    ],
  ].map((group) => group.map((food) => ({ ...food, nameKR: food.query, addressKR: destination.englishName })));
  const foodChoices = foodByLevel[level];
  const freePlacePattern = /park|beach|market|village|street|stream|bridge|walk|garden|square|hill|coast|forest|trail|해변|시장|마을|공원|거리|숲길|다리|산책|정원|광장/i;
  const sights = getBudgetPlaces(destination.id, level).map((spot) => {
    const isFree = freePlacePattern.test(`${spot.name} ${spot.koreanName}`);
    const estimatedCost = isFree ? 0 : level === 0 ? 5000 : level === 1 ? 12000 : 25000;
    return { ...spot, estimatedCost };
  });
  const shoppingByLevel = [
    [
      { name: 'Quà ăn vặt từ chợ địa phương', query: `${destination.name} 전통시장 간식 선물`, cost: 3000, description: 'Mua bánh kẹo, rong biển hoặc món ăn đóng gói làm quà nhỏ.' },
      { name: 'Móc khóa & postcard', query: `${destination.name} 엽서 기념품`, cost: 4000, description: 'Quà lưu niệm gọn nhẹ, giá thấp.' },
      { name: 'Văn phòng phẩm kiểu Hàn', query: `${destination.name} 문구점 저렴한 문구`, cost: 5000, description: 'Sổ, sticker và đồ dùng nhỏ ở cửa hàng văn phòng phẩm.' },
      { name: 'Đồ second-hand & phụ kiện nhỏ', query: `${destination.name} 빈티지 소품`, cost: 7000, description: 'Săn phụ kiện hoặc món đồ vintage với ngân sách tiết kiệm.' },
    ],
    [
      { name: `Đặc sản đóng gói ${destination.name}`, query: `${destination.name} 특산품 기념품`, cost: 9000, description: 'Chọn đặc sản địa phương và quà mang về.' },
      { name: 'Mỹ phẩm Hàn phổ biến', query: `${destination.name} 올리브영 화장품`, cost: 15000, description: 'Mặt nạ, kem chống nắng và mỹ phẩm thiết yếu.' },
      { name: 'Cửa hàng thiết kế & phụ kiện', query: `${destination.name} 편집숍 액세서리`, cost: 18000, description: 'Khám phá phụ kiện và sản phẩm của thương hiệu nội địa.' },
      { name: 'Đồ thủ công / quà lưu niệm', query: `${destination.name} 공예 기념품`, cost: 12000, description: 'Món đồ thủ công nhỏ mang nét đặc trưng của vùng.' },
    ],
    [
      { name: 'Mỹ phẩm premium & skincare', query: `${destination.name} 프리미엄 화장품 쇼핑`, cost: 35000, description: 'Dành ngân sách cho sản phẩm chăm sóc da cao cấp.' },
      { name: 'Thời trang & phụ kiện designer', query: `${destination.name} 디자이너 브랜드 편집숍`, cost: 60000, description: 'Ghé cửa hàng chọn lọc và tìm món đồ thiết kế.' },
      { name: 'Quà đặc sản cao cấp', query: `${destination.name} 프리미엄 특산품 선물`, cost: 30000, description: 'Chọn hộp quà địa phương hoặc đặc sản tuyển chọn.' },
      { name: 'Lifestyle, đồ gốm & thủ công', query: `${destination.name} 라이프스타일 도자기 공예`, cost: 45000, description: 'Mua đồ gốm, trang trí nhà cửa hoặc sản phẩm thủ công.' },
    ],
  ];
  const shoppingChoices = shoppingByLevel[level];
  const selectedFoodCost = foodChoices.filter((item) => foodChoicesSelected.includes(item.name)).reduce((sum, item) => sum + item.cost, 0);
  const selectedSightCost = sights.filter((item) => sightChoices.includes(item.koreanName)).reduce((sum, item) => sum + item.estimatedCost, 0);
  const selectedShoppingCost = shoppingChoices.filter((item) => shoppingChoicesSelected.includes(item.name)).reduce((sum, item) => sum + item.cost, 0);
  const foodOverBudget = selectedFoodCost > allocation.food;
  const sightsOverBudget = selectedSightCost > allocation.activities;
  const shoppingOverBudget = selectedShoppingCost > allocation.extras;
  const saveCompletePlan = () => {
    if (checkOut <= checkIn && hotelChoice !== null) return;
    const budget = `${formatKrw(total)} / người / ngày`;
    if (hotelChoice !== null) {
      const hotel = stayChoices[hotelChoice];
      const nights = Math.round((new Date(`${checkOut}T12:00:00`).getTime() - new Date(`${checkIn}T12:00:00`).getTime()) / 86400000);
      onAddHotelBooking({ id: `budget-${destination.id}-${hotelChoice}-${checkIn}`, destinationId: destination.id, destinationName: destination.name, name: hotel.name, image: hotel.image, nightlyRate: hotel.rate, rating: hotel.rating, checkIn, checkOut, nights, totalCost: hotel.rate * nights });
    }
    foodChoices.filter((food) => foodChoicesSelected.includes(food.name)).forEach((food) => onAddBudgetStop({ destinationId: destination.id, name: food.name, koreanName: `food:${food.name}`, description: `${food.type} · Dự kiến ${formatKrw(food.cost)} trong khoản ăn uống ${formatKrw(allocation.food)} mỗi ngày.`, budget, category: '🍜 Ăn uống', estimatedCost: food.cost }));
    sightChoices.forEach((key) => {
      const sight = sights.find((spot) => spot.koreanName === key);
      if (sight) onAddBudgetStop({ destinationId: destination.id, name: sight.name, koreanName: `sight:${sight.koreanName}`, description: sight.description, budget, category: '📍 Tham quan', estimatedCost: sight.estimatedCost });
    });
    shoppingChoices.filter((item) => shoppingChoicesSelected.includes(item.name)).forEach((shopping) => onAddBudgetStop({ destinationId: destination.id, name: shopping.name, koreanName: `shopping:${shopping.query}`, description: shopping.description, budget, category: '🛍️ Mua sắm', estimatedCost: shopping.cost }));
    const count = Number(hotelChoice !== null) + foodChoicesSelected.length + sightChoices.length + shoppingChoicesSelected.length;
    setNotice(`Đã thêm ${count} lựa chọn cho ${destination.name} vào 내 일정.`);
  };
  const toggleWithinBudget = (key: string, selected: string[], setSelected: React.Dispatch<React.SetStateAction<string[]>>, cost: number, currentCost: number, limit: number, category: string) => {
    if (selected.includes(key)) { setNotice(''); setSelected((current) => current.filter((item) => item !== key)); }
    else if (currentCost + cost <= limit) { setNotice(''); setSelected((current) => [...current, key]); }
    else setNotice(`Lựa chọn này vượt phần ngân sách ${category} còn lại (${formatKrw(Math.max(0, limit - currentCost))}).`);
  };
  return <div className="budget-trip-chooser">
    <div className="budget-trip-heading"><div><p className="section-kicker">CHỌN TRẢI NGHIỆM TRONG NGÂN SÁCH</p><h3><span className="notranslate" translate="no">{formatKRW(total)}</span> sẽ đi vào những đâu?</h3></div><p>Chọn khách sạn, món ăn, điểm tham quan và mua sắm. Sau đó lưu cả kế hoạch một lần.{savedCount > 0 && ` Bạn đã có ${savedCount} lựa chọn ngân sách ở ${destination.name} trong lịch trình.`}</p></div>
    <section className="budget-choice-section"><div className="budget-choice-title"><h4>🏨 Khách sạn · chọn 1 · {['Tiết kiệm', 'Cân bằng', 'Thoải mái'][level]}</h4><span>Phần lưu trú: <span className="notranslate" translate="no">{formatKrw(allocation.stay)}</span> / đêm</span></div><div className="budget-choice-grid">{stayChoices.map((hotel, index) => { const exceedsStay = hotel.rate > allocation.stay; return <article className={`budget-choice-card${hotelChoice === index ? ' selected' : ''}`} key={hotel.name}><img src={hotel.image} alt={hotel.name}/><div><b>{hotel.name}</b><span>{hotel.type} · ⭐ {hotel.rating} minh họa</span><strong><span className="notranslate" translate="no">{formatKrw(hotel.rate)}</span> / đêm · giá tham khảo</strong><a href={naverSearch(hotel.nameKR, hotel.addressKR)} target="_blank" rel="noreferrer">Tìm nơi lưu trú trên bản đồ ↗</a><button type="button" disabled={exceedsStay} onClick={() => setHotelChoice(hotelChoice === index ? null : index)}>{exceedsStay ? 'Vượt phần lưu trú' : hotelChoice === index ? '✓ Đã chọn' : 'Chọn khách sạn'}</button></div></article>; })}</div>{hotelChoice !== null && <div className="budget-date-fields"><label>Check-in<input type="date" min={localDateInput(0)} value={checkIn} onChange={(event) => setCheckIn(event.target.value)}/></label><label>Check-out<input type="date" min={checkIn} value={checkOut} onChange={(event) => setCheckOut(event.target.value)}/></label><strong>Tổng tiền phòng: <span className="notranslate" translate="no">{formatKrw(stayChoices[hotelChoice].rate * Math.max(1, Math.round((new Date(`${checkOut}T12:00:00`).getTime() - new Date(`${checkIn}T12:00:00`).getTime()) / 86400000)))}</span></strong></div>}</section>
    <section className="budget-choice-section"><div className="budget-choice-title"><h4>🍜 Ăn uống · {['Món bình dân', 'Đặc sản địa phương', 'Ẩm thực trải nghiệm'][level]} · chọn nhiều</h4><span>Đã chọn <span className="notranslate" translate="no">{formatKrw(selectedFoodCost)}</span> / <span className="notranslate" translate="no">{formatKrw(allocation.food)}</span></span></div><div className="budget-choice-pills budget-food-choice-list">{foodChoices.length ? foodChoices.map((food) => { const chosen = foodChoicesSelected.includes(food.name); const tooExpensive = !chosen && selectedFoodCost + food.cost > allocation.food; return <div className="budget-food-choice" key={food.name}><button type="button" title={food.type} disabled={tooExpensive} className={chosen ? 'selected' : ''} onClick={() => toggleWithinBudget(food.name, foodChoicesSelected, setFoodChoicesSelected, food.cost, selectedFoodCost, allocation.food, 'ăn uống')}><span>{food.type} · <span className="notranslate" translate="no">{formatKrw(food.cost)}</span></span><strong>{food.name} {chosen ? '✓' : '+'}</strong></button><a href={naverSearch(food.nameKR, food.addressKR)} target="_blank" rel="noreferrer">Xem bản đồ ↗</a></div>; }) : <p className="budget-no-choice">Hạn mức ăn uống quá thấp để gợi ý món. Hãy tăng tổng ngân sách.</p>}</div></section>
    <section className="budget-choice-section"><div className="budget-choice-title"><h4>📍 Đi chơi & tham quan · {['Điểm miễn phí, công viên, chợ', 'Điểm văn hóa & trải nghiệm', 'Vé tham quan & hoạt động đặc biệt'][level]} · chọn nhiều</h4><span>Đã chọn <span className="notranslate" translate="no">{formatKrw(selectedSightCost)}</span> / <span className="notranslate" translate="no">{formatKrw(allocation.activities)}</span></span></div><div className="budget-choice-pills budget-sight-choice-list">{sights.map((spot) => { const chosen = sightChoices.includes(spot.koreanName); const tooExpensive = !chosen && selectedSightCost + spot.estimatedCost > allocation.activities; return <div className="budget-choice-sight" key={spot.koreanName}><button type="button" onClick={() => onOpenSpot(spot)}>{spot.name} · {spot.estimatedCost ? <span className="notranslate" translate="no">{formatKrw(spot.estimatedCost)}</span> : 'Miễn phí'}</button><a href={getNaverMapUrl(spot.nameKR || spot.koreanName, spot.addressKR || destination.englishName)} target="_blank" rel="noreferrer">Bản đồ ↗</a><button type="button" disabled={tooExpensive} className={chosen ? 'selected' : ''} onClick={() => toggleWithinBudget(spot.koreanName, sightChoices, setSightChoices, spot.estimatedCost, selectedSightCost, allocation.activities, 'tham quan')}>{chosen ? '✓ Đã chọn' : '+ Chọn'}</button></div>; })}</div></section>
    <section className="budget-choice-section"><div className="budget-choice-title"><h4>🛍️ Mua sắm · {['Quà nhỏ, chợ & đồ giá mềm', 'Đặc sản & mỹ phẩm', 'Thương hiệu & quà cao cấp'][level]} · chọn nhiều</h4><span>Đã chọn <span className="notranslate" translate="no">{formatKrw(selectedShoppingCost)}</span> / <span className="notranslate" translate="no">{formatKrw(allocation.extras)}</span></span></div><div className="budget-choice-pills">{shoppingChoices.length ? shoppingChoices.map((item) => { const chosen = shoppingChoicesSelected.includes(item.name); const tooExpensive = !chosen && selectedShoppingCost + item.cost > allocation.extras; return <button type="button" key={item.name} disabled={tooExpensive} className={chosen ? 'selected' : ''} onClick={() => toggleWithinBudget(item.name, shoppingChoicesSelected, setShoppingChoicesSelected, item.cost, selectedShoppingCost, allocation.extras, 'mua sắm')}>{item.name} · <span className="notranslate" translate="no">{formatKrw(item.cost)}</span> {chosen ? '✓' : '+'}</button>; }) : <p className="budget-no-choice">Hạn mức mua sắm không có gợi ý phù hợp; hãy tăng ngân sách hoặc để dành khoản này.</p>}</div></section>
    {notice && <p className="hotel-save-notice" role="status">{notice}</p>}
    <div className="budget-itinerary-action"><div><b>{Number(hotelChoice !== null) + foodChoicesSelected.length + sightChoices.length + shoppingChoicesSelected.length} lựa chọn đã sẵn sàng</b><span>Chi tiêu chọn/ngày: ăn <span className="notranslate" translate="no">{formatKrw(selectedFoodCost)}</span>, tham quan <span className="notranslate" translate="no">{formatKrw(selectedSightCost)}</span>, mua sắm <span className="notranslate" translate="no">{formatKrw(selectedShoppingCost)}</span>. Mỗi nhóm không vượt ngân sách được chia.</span></div><button type="button" className="budget-itinerary-add-button" onClick={saveCompletePlan} disabled={!(hotelChoice !== null || foodChoicesSelected.length || sightChoices.length || shoppingChoicesSelected.length) || (hotelChoice !== null && checkOut <= checkIn) || foodOverBudget || sightsOverBudget || shoppingOverBudget}>Thêm toàn bộ vào lịch trình của tôi <span>↗</span></button></div>
  </div>;
};

const ServiceDetailPage: React.FC<{ service: ServiceKind; destination: Destination; guide: TravelGuide; budgetLevel: number; onBudgetChange: (level: number) => void; customBudget: string; onCustomBudgetChange: (value: string) => void; onBack: () => void; onOpenSpot: (spot: NearbyPlace) => void; budgetStops: BudgetItineraryStop[]; onAddBudgetStop: (stop: BudgetItineraryStop) => void; onAddHotelBooking: (booking: HotelBooking) => void }> = ({ service, destination, guide, budgetLevel, onBudgetChange, customBudget, onCustomBudgetChange, onBack, onOpenSpot, budgetStops, onAddBudgetStop, onAddHotelBooking }) => {
  const customBudgetValue = Number(customBudget);
  const effectiveBudgetLevel = customBudget.trim() ? customBudgetValue < 120000 ? 0 : customBudgetValue < 250000 ? 1 : 2 : budgetLevel;
  const selectedBudgetOption = budgetOptions[effectiveBudgetLevel];
  const dailyBudgetTotal = customBudget.trim() && customBudgetValue > 0 ? customBudgetValue : null;
  const recommendedFood = getBudgetVenues(destination.id, effectiveBudgetLevel, guide.localFood, guide.stayArea).food;
  const foodRecommendations = [
    recommendedFood,
    ...guide.localFood.map((food) => ({
      name: food,
      description: `Đặc sản ${destination.name} đáng thử với mức chi tiêu ${selectedBudgetOption.name.toLowerCase()}.`,
      query: `${destination.name} ${food} ${selectedBudgetOption.foodSearch}`,
    })),
  ].filter((food, index, foods) => foods.findIndex((item) => item.name.toLocaleLowerCase() === food.name.toLocaleLowerCase()) === index);
  const titles: Record<ServiceKind, { title: string; intro: string; icon: string }> = {
    hotels: { title: `Nơi lưu trú ở ${destination.name}`, intro: 'Chọn khu vực hợp lịch trình và ngân sách để xem các lựa chọn gần đó.', icon: '🏨' },
    food: { title: `Ăn uống ở ${destination.name}`, intro: 'Tìm món bạn muốn thử và khám phá quán ăn quanh điểm đến.', icon: '🍜' },
    culture: { title: `Trải nghiệm văn hoá ở ${destination.name}`, intro: 'Chọn hoạt động để tìm hiểu sâu hơn về văn hoá địa phương.', icon: '🎎' },
    sights: { title: `Đi đâu ở ${destination.name}?`, intro: 'Mở từng địa điểm để xem giới thiệu, kinh nghiệm và thông tin hữu ích.', icon: '📍' },
    transport: { title: `Di chuyển ở ${destination.name}`, intro: 'Xem gợi ý phương tiện và mở bản đồ để lên đường.', icon: '🚇' },
    budget: { title: `Lên ngân sách cho ${destination.name}`, intro: 'Chọn mức chi tiêu để xem gợi ý tham quan, ăn uống và mua sắm phù hợp.', icon: '₩' },
    itinerary: { title: `Lịch trình thông minh ở ${destination.name}`, intro: 'Chọn số ngày và phong cách để tạo thời gian biểu chi tiết riêng cho thành phố này.', icon: '🗓️' },
    reviews: { title: `Kinh nghiệm ở ${destination.name}`, intro: 'Đọc đánh giá công khai hoặc ghi lại chuyến đi để giúp những người đến sau.', icon: '✍️' },
  };
  const cultureActivities = [
    ['Mặc hanbok dạo cung cổ', 'Thuê trang phục truyền thống, dạo cung điện và chụp ảnh giữa mái ngói cổ.', '경복궁 한복 대여 체험'],
    ['Thưởng trà và học 다도', 'Tìm hiểu phép trà đạo và thưởng thức trà bánh trong không gian yên tĩnh.', '인사동 전통 다도 체험'],
    ['Tự tay làm kimchi', 'Học cách ướp cải thảo và tìm hiểu món ăn gắn liền với bữa cơm Hàn.', '서울 김치 만들기 쿠킹 클래스'],
    ['Một ngày ở chùa', 'Trải nghiệm thiền, món chay và sinh hoạt tại chùa trong chương trình templestay.', '조계사 템플스테이 체험'],
    ['Làm đồ thủ công truyền thống', 'Thử thắt nút maedeup hoặc làm con dấu mang hoạ tiết Hàn Quốc.', '북촌 전통 공예 체험 매듭'],
    ['Thử một lớp nhảy K-pop', 'Học một đoạn vũ đạo và khám phá văn hoá âm nhạc hiện đại.', '홍대 케이팝 댄스 원데이 클래스'],
  ];
  const header = <><button className="place-detail-back" onClick={onBack}>← Quay lại {destination.name}</button><div className="service-detail-hero"><span>{titles[service].icon}</span><p className="section-kicker">KABOCHA · {destination.name.toUpperCase()}</p><h1>{titles[service].title}</h1><p>{titles[service].intro}</p></div></>;
  return <section className="place-detail-page service-detail-page" aria-live="polite">{header}
    {service === 'hotels' && <LocalExperienceGuide destination={destination} guide={guide} mode="hotels" onAddHotelBooking={onAddHotelBooking}/>}
    {service === 'food' && <LocalExperienceGuide destination={destination} guide={guide} mode="food"/>}
    {service === 'reviews' && <TravelerExperiences key={`${destination.id}-reviews`} destination={destination}/>}
    {service === 'itinerary' && <InteractiveTravelFeatures key={`service-planner-${destination.id}`} initialCityId={destination.id} cityLocked/>}
    {service === 'culture' && <div className="service-culture-grid">{cultureActivities.map(([title, description, query], index) => <article className="service-culture-card" key={title}><span>{String(index + 1).padStart(2, '0')} · CULTURE</span><h2>{title}</h2><p>{description}</p><a href={naverSearch(`${destination.name} ${query}`)} target="_blank" rel="noreferrer">Tìm trải nghiệm gần đây ↗</a></article>)}</div>}
    {service === 'sights' && <div className="nearby-place-grid">{allNearbyPlaces(destination.id).map((spot, index) => <NearbyPlaceCard key={spot.koreanName} spot={spot} destination={destination} index={index} onOpen={onOpenSpot}/>)}</div>}
    {service === 'transport' && <div className="service-transport-grid"><article className="place-info-card"><div className="place-info-icon">🚇</div><div><p className="section-kicker">PHƯƠNG TIỆN CÔNG CỘNG</p><h2>Đi lại quanh thành phố</h2><p>{guide.transit}</p><a className="place-info-link" href={naverSearch(`${destination.name} station bus route`)} target="_blank" rel="noreferrer">Xem tuyến đường trên Naver Maps ↗</a></div></article><article className="place-info-card taxi-info-card"><div className="place-info-icon">🚕</div><div><p className="section-kicker">DI CHUYỂN LINH HOẠT</p><h2>Đặt taxi bằng k.ride</h2><p>Dùng k.ride để gọi xe, xem giá ước tính và nhập điểm đến bằng tiếng Anh.</p><a className="place-info-link" href="https://utility.kride.kakaomobility.com/?lang=en" target="_blank" rel="noreferrer">Mở k.ride ↗</a></div></article></div>}
    {service === 'budget' && <section className="budget-planner service-budget">
      <div className="budget-planner-heading"><span className="budget-icon">₩</span><div><p className="section-kicker">CHI TIÊU DỰ KIẾN MỖI NGÀY</p><h2>Ngân sách của bạn là bao nhiêu?</h2><p>Ngân sách được chia cho lưu trú, ăn uống, đi lại, tham quan và mua sắm.</p></div></div>
      <label className="custom-budget-label" htmlFor="custom-budget">Tổng ngân sách (₩ / người / ngày)</label>
      <div className="custom-budget-input"><span>₩</span><input id="custom-budget" type="number" min="10000" step="10000" inputMode="numeric" value={customBudget} onChange={(event) => onCustomBudgetChange(event.target.value)} placeholder="Ví dụ: 200000"/><button type="button" onClick={() => onCustomBudgetChange('')}>Xoá</button></div>
      <small className="custom-budget-hint">Số tiền nhập là tổng chi phí tại Hàn Quốc. Chưa gồm vé máy bay quốc tế và chặng di chuyển liên tỉnh.</small>
      <div className="budget-level-buttons" role="group" aria-label="Chọn mức ngân sách">{budgetOptions.map((option, index) => <button key={option.name} className={effectiveBudgetLevel === index ? 'budget-level active' : 'budget-level'} onClick={() => { onCustomBudgetChange(''); onBudgetChange(index); }} aria-pressed={effectiveBudgetLevel === index}><span>{option.name}</span><small>{option.range}</small></button>)}</div>
      <div className="budget-plan-result"><div><span className="budget-result-label">GỢI Ý CHO {destination.name.toUpperCase()} · {selectedBudgetOption.name.toUpperCase()}</span><strong>{dailyBudgetTotal ? <span className="notranslate" translate="no">{formatKrw(dailyBudgetTotal)}</span> : 'Chưa nhập ngân sách'}{dailyBudgetTotal && <small> / người / ngày</small>}</strong></div><p>{selectedBudgetOption.description}</p>{dailyBudgetTotal ? <BudgetBreakdown total={dailyBudgetTotal} level={effectiveBudgetLevel}/> : <p className="budget-empty-hint">Nhập ngân sách cụ thể để xem phân bổ và chọn các gợi ý phù hợp với số tiền của bạn.</p>}</div>
      {dailyBudgetTotal && <BudgetTripChooser key={`${destination.id}-${effectiveBudgetLevel}-${dailyBudgetTotal}`} destination={destination} guide={guide} level={effectiveBudgetLevel} total={dailyBudgetTotal} budgetStops={budgetStops} onOpenSpot={onOpenSpot} onAddBudgetStop={onAddBudgetStop} onAddHotelBooking={onAddHotelBooking}/>}
    </section>}
  </section>;
};

const TravelerExperiences: React.FC<{ destination: Destination; spot?: NearbyPlace; shared?: boolean }> = ({ destination, spot, shared = false }) => {
  const locationName = spot?.name || destination.name;
  const guide = travelGuides[destination.id];
  const storageKey = `kabocha-experiences-${destination.id}-${spot?.koreanName || 'city'}`;
  const [reviews, setReviews] = useState<TravelReview[]>(() => {
    const stored = readStoredJSON<unknown>(storageKey, []);
    return Array.isArray(stored) ? stored.filter((item): item is TravelReview => !!item && typeof item === 'object' && typeof (item as TravelReview).author === 'string' && typeof (item as TravelReview).text === 'string' && typeof (item as TravelReview).rating === 'number' && Number.isInteger((item as TravelReview).rating) && (item as TravelReview).rating >= 1 && (item as TravelReview).rating <= 5 && typeof (item as TravelReview).createdAt === 'string' && Number.isFinite(Date.parse((item as TravelReview).createdAt))) : [];
  });
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');
  const average = reviews.length ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) : null;
  const editorialReviews = [
    { title: 'Điểm nhấn tham quan', rating: 4.8, text: spot ? `${spot.description} Nếu có thể, hãy dành thời gian đi bộ quanh khu vực để cảm nhận không khí địa phương và chụp ảnh lúc ánh sáng dịu.` : `${destination.description} Lịch ${destination.days} khá hợp để khám phá theo nhịp thong thả; nên chọn vài điểm chính trong cùng khu vực thay vì cố đi thật nhiều nơi trong một ngày.` },
    { title: 'Ăn uống địa phương', rating: 4.7, text: `Ở ${locationName}, thử một món đặc trưng trong danh sách như ${guide.localFood.join(', ')}. Chia sẻ món ăn theo nhóm sẽ giúp thử được nhiều vị hơn; nhớ kiểm tra giờ mở cửa và hỏi thành phần nếu có dị ứng.` },
    { title: 'Đi lại & sắp xếp lịch', rating: 4.6, text: `Khu vực lưu trú gợi ý: ${guide.stayArea}. ${guide.transit} Gom các điểm gần nhau vào một buổi, chừa thời gian nghỉ và kiểm tra tuyến về nơi ở trước buổi tối.` },
  ];
  const googleReviews = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${spot?.koreanName || destination.englishName} ${destination.englishName}`)}`;
  const submitReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = reviewText.trim();
    if (!text) return;
    const nextReviews = [{ author: author.trim() || 'Du khách', rating, text, createdAt: new Date().toISOString() }, ...reviews];
    setReviews(nextReviews);
    const persisted = writeStoredJSON(storageKey, nextReviews);
    setAuthor('');
    setReviewText('');
    setReviewNotice(persisted ? 'Đã lưu chia sẻ trong trình duyệt trên thiết bị này.' : 'Đã thêm chia sẻ trong phiên hiện tại, nhưng trình duyệt không cho phép lưu lại sau khi đóng trang.');
  };
  return <section className="traveler-experiences" aria-labelledby="traveler-experiences-title">
    {!shared && <div className="traveler-experiences-heading"><div><p className="section-kicker">CHIA SẺ TỪ NHỮNG CHUYẾN ĐI <span>✳</span></p><h2 id="traveler-experiences-title">Kinh nghiệm ở {locationName}</h2><p>Đọc trải nghiệm cộng đồng hoặc ghi lại hành trình của bạn để giúp người đi sau.</p></div><a href={googleReviews} target="_blank" rel="noreferrer">Đọc đánh giá trên Google Maps ↗</a></div>}
    <div className="traveler-editorial"><div className="traveler-editorial-heading"><div><p className="section-kicker">KABOCHA BIÊN SOẠN</p><h3>Kinh nghiệm tham khảo tại {locationName}</h3></div><span>3 gợi ý</span></div><p className="traveler-editorial-note">Nội dung và điểm sao dưới đây là gợi ý minh hoạ do KABOCHA biên soạn, không phải đánh giá xác minh từ du khách.</p><div className="traveler-editorial-grid">{editorialReviews.map((review) => <article className="traveler-editorial-card" key={review.title}><div className="traveler-review-meta"><strong>{review.title}</strong><span>★ {review.rating.toFixed(1)} <small>/ 5 · tham khảo</small></span></div><p>{review.text}</p><small>KABOCHA · Cẩm nang địa phương</small></article>)}</div></div>
    <div className="traveler-experiences-content">
      <form className="traveler-review-form" onSubmit={submitReview}>
        <h3>Chia sẻ trải nghiệm của bạn</h3>
        <label htmlFor={`review-author-${destination.id}`}>Tên hiển thị <span>(không bắt buộc)</span></label>
        <input id={`review-author-${destination.id}`} value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Ví dụ: Linh Nguyễn" maxLength={40}/>
        <label htmlFor={`review-rating-${destination.id}`}>Bạn đánh giá thế nào?</label>
        <select id={`review-rating-${destination.id}`} value={rating} onChange={(event) => setRating(Number(event.target.value))}><option value={5}>★★★★★ · Rất tuyệt</option><option value={4}>★★★★☆ · Đáng ghé</option><option value={3}>★★★☆☆ · Bình thường</option><option value={2}>★★☆☆☆ · Chưa phù hợp</option><option value={1}>★☆☆☆☆ · Không như mong đợi</option></select>
        <label htmlFor={`review-text-${destination.id}`}>Kinh nghiệm của bạn</label>
        <textarea id={`review-text-${destination.id}`} value={reviewText} onChange={(event) => { setReviewText(event.target.value); setReviewNotice(''); }} placeholder="Bạn đã đi đâu, điều gì đáng nhớ, có mẹo nào hữu ích cho người đi sau?" rows={4} maxLength={1000} required/>
        <button type="submit">Đăng chia sẻ <span>↗</span></button>
        {reviewNotice && <small className="review-success" role="status">{reviewNotice}</small>}
      </form>
      <div className="traveler-review-list">
        <div className="traveler-review-summary"><div><strong>{average || '—'}</strong><span>{average ? '★★★★★' : '☆☆☆☆☆'}</span></div><p>{reviews.length ? `${reviews.length} trải nghiệm do khách truy cập trang này chia sẻ` : 'Chưa có đánh giá do người dùng gửi. Bạn có thể là người đầu tiên chia sẻ.'}</p></div>
        {reviews.length > 0 ? reviews.map((review, index) => <article className="traveler-review-card" key={`${review.createdAt}-${index}`}><div className="traveler-review-meta"><strong>{review.author}</strong><span>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span><time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString('vi-VN')}</time></div><p>{review.text}</p></article>) : <div className="traveler-review-empty"><span aria-hidden="true">✍️</span><p>Chưa có kinh nghiệm nào được đăng trên thiết bị này. Bạn có thể xem đánh giá công khai trên Google Maps hoặc chia sẻ chuyến đi của mình.</p></div>}
      </div>
    </div>
    <small className="traveler-review-note">Bài viết bạn gửi hiện được lưu trong trình duyệt trên thiết bị này; đánh giá Google Maps mở nguồn công khai bên ngoài.</small>
  </section>;
};

const LocalExperienceGuide: React.FC<{ destination: Destination; guide: TravelGuide; spot?: NearbyPlace; mode?: 'all' | 'hotels' | 'food'; onAddHotelBooking?: (booking: HotelBooking) => void }> = ({ destination, guide, spot, mode = 'all', onAddHotelBooking }) => {
  const [foodSearch, setFoodSearch] = useState('');
  const [searchedFood, setSearchedFood] = useState('');
  const [areaSearch, setAreaSearch] = useState('');
  const [searchedArea, setSearchedArea] = useState('');
  const [hotelFilter, setHotelFilter] = useState('all');
  const [selectedHotelId, setSelectedHotelId] = useState<string | null>(null);
  const [checkIn, setCheckIn] = useState(() => localDateInput(0));
  const [checkOut, setCheckOut] = useState(() => localDateInput(1));
  const [hotelSaveNotice, setHotelSaveNotice] = useState('');
  const isResortCity = [1, 2, 3, 6, 7, 11, 22, 24, 26, 27].includes(destination.id);
  const hotelPrices = isResortCity ? ['₩55,000–₩100,000', '₩120,000–₩260,000'] : ['₩35,000–₩75,000', '₩80,000–₩180,000'];
  const foods = guide.localFood.length ? guide.localFood.slice(0, 3) : ['Món đặc sản địa phương'];
  const drinkByCity: Record<number, string> = { 1: 'Trà yuja mật ong', 2: 'Sikhye mát lạnh', 3: 'Hallabong ade', 4: 'Trà omija', 6: 'Cà phê rang Gangneung', 8: 'Trà omija Jeonju', 26: 'Trà yuja mật ong', 27: 'Cà phê thủ công Hongdae', 29: 'Trà xanh Boseong' };
  const localDrink = drinkByCity[destination.id] || 'Americano hoặc trà trái cây địa phương';
  const foodImage = (food: string) => /hải sản|cá|cua|bào ngư|sashimi|mulhoe/i.test(food) ? 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=80' : /mì|noodle|kalguksu|milmyeon/i.test(food) ? 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80' : /bibimbap|cơm|ssambap|gimbap/i.test(food) ? 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80' : 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80';
  const drinkImage = [6, 27].includes(destination.id) ? 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80' : 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80';
  const target = spot ? `${spot.koreanName} ${destination.englishName}` : destination.englishName;
  const searchFood = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = foodSearch.trim();
    if (query) setSearchedFood(query);
  };
  const seoulAreas = [
    { name: 'Myeongdong · 명동', query: '명동', type: 'TRUNG TÂM · MUA SẮM', price: '₩80,000–₩220,000', nightlyRate: 80000, rating: 4.4, note: 'Thuận tiện mua sắm, ăn uống và di chuyển đến các điểm trung tâm.' },
    { name: 'Hongdae · 홍대', query: '홍대', type: 'TRẺ TRUNG · ĐÊM VUI', price: '₩55,000–₩180,000', nightlyRate: 55000, rating: 4.5, note: 'Nhiều guesthouse, quán cà phê và phố đêm; tiện đi sân bay bằng AREX.' },
    { name: 'Jongno · 종로', query: '종로', type: 'CUNG ĐIỆN · HANOK', price: '₩65,000–₩210,000', nightlyRate: 65000, rating: 4.6, note: 'Gần Gyeongbokgung, Insadong và những con phố mang nét Seoul xưa.' },
    { name: 'Gangnam · 강남', query: '강남', type: 'HIỆN ĐẠI · CAO CẤP', price: '₩100,000–₩350,000', nightlyRate: 100000, rating: 4.5, note: 'Hợp với lịch trình mua sắm, làm đẹp và trải nghiệm Seoul hiện đại.' },
    { name: 'Itaewon · 이태원', query: '이태원', type: 'ẨM THỰC · QUỐC TẾ', price: '₩70,000–₩240,000', nightlyRate: 70000, rating: 4.3, note: 'Đa dạng nhà hàng quốc tế, quán bar và điểm ngắm cảnh Namsan.' },
    { name: 'Dongdaemun · 동대문', query: '동대문', type: 'MUA SẮM · GIAO THÔNG', price: '₩60,000–₩200,000', nightlyRate: 60000, rating: 4.2, note: 'Gần chợ và trung tâm mua sắm mở muộn, thuận tiện đi tàu điện.' },
    { name: 'Seongsu · 성수', query: '성수', type: 'SÁNG TẠO · CÀ PHÊ', price: '₩80,000–₩260,000', nightlyRate: 80000, rating: 4.5, note: 'Gần các cửa hàng thiết kế, popup store và quán cà phê phong cách.' },
    { name: 'Yeouido · 여의도', query: '여의도', type: 'CÔNG VIÊN · SÔNG HÀN', price: '₩90,000–₩280,000', nightlyRate: 90000, rating: 4.4, note: 'Không gian rộng, gần công viên Yeouido và các tuyến tàu thuận tiện.' },
    { name: 'Sinchon · 신촌', query: '신촌', type: 'GUESTHOUSE · GIÁ MỀM', price: '₩45,000–₩90,000', nightlyRate: 45000, rating: 4.2, note: 'Nhiều lựa chọn guesthouse gần các trường đại học, tiện đi Hongdae và trung tâm.' },
    { name: 'Jamsil · 잠실', query: '잠실', type: 'KHÁCH SẠN · TIỆN NGHI', price: '₩135,000–₩320,000', nightlyRate: 135000, rating: 4.6, note: 'Phù hợp khi ghé Lotte World, khu mua sắm và các điểm phía Đông Seoul.' },
  ];
  const allHotelCards = (destination.id === 1 && !spot ? seoulAreas.map((area) => ({ type: area.type, title: `Khách sạn & guesthouse tại ${area.name}`, price: `${area.price} / phòng / đêm`, nightlyRate: area.nightlyRate, rating: area.rating, image: area.query === '강남' || area.query === '여의도' || area.query === '잠실' ? 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80' : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80', alt: `Khách sạn tại ${area.name}, Seoul`, query: `${area.query} 서울 호텔 게스트하우스`, note: area.note, area: `${area.name} ${area.query}` })) : [
    { type: 'GUESTHOUSE · TIẾT KIỆM', title: `Guesthouse quanh ${spot?.name || guide.stayArea}`, price: '₩35,000–₩49,000 / phòng / đêm', nightlyRate: 45000, rating: 4.2, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80', alt: 'Phòng lưu trú ấm cúng', query: `${target} 게스트하우스`, note: 'Gợi ý chỗ ở tiết kiệm gần khu vực tham quan; giá và điểm đánh giá là minh họa tham khảo.' },
    { type: 'LƯU TRÚ · TẦM TRUNG', title: `Nơi lưu trú quanh ${spot?.name || guide.stayArea}`, price: `${hotelPrices[0]} / phòng / đêm`, nightlyRate: 75000, rating: 4.4, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80', alt: 'Nơi lưu trú tại Hàn Quốc', query: `${target} 숙소`, note: 'Lựa chọn tầm trung thuận tiện đi lại; kiểm tra giá theo ngày trước khi đặt.' },
    { type: 'KHÁCH SẠN · THOẢI MÁI', title: `Khách sạn gần ${spot?.name || guide.stayArea}`, price: '₩120,000–₩260,000 / phòng / đêm', nightlyRate: 150000, rating: 4.6, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80', alt: 'Khách sạn nghỉ dưỡng tại Hàn Quốc', query: `${target} 호텔`, note: 'Gợi ý khách sạn tiện nghi; giá và điểm đánh giá là minh họa, hãy kiểm tra ngày lưu trú.' },
  ]).map((hotel) => ({ ...hotel, nameKR: hotel.query, addressKR: destination.englishName }));
  const hotelCardsByArea = searchedArea ? allHotelCards.filter((card) => String('area' in card ? card.area : card.title).toLocaleLowerCase().includes(searchedArea.toLocaleLowerCase())) : allHotelCards;
  const hotelCards = hotelCardsByArea.filter((card) => hotelFilter === 'all' || hotelFilter === 'under50' && card.nightlyRate < 50000 || hotelFilter === '50to100' && card.nightlyRate >= 50000 && card.nightlyRate <= 100000 || hotelFilter === 'over100' && card.nightlyRate > 100000);
  const hotelSearchQuery = searchedArea ? `${searchedArea} ${target} 호텔 숙소` : '';
  const searchArea = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearchedArea(areaSearch.trim());
  };
  const selectedHotel = allHotelCards.find((hotel) => hotel.title === selectedHotelId);
  const saveHotelBooking = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedHotel || !onAddHotelBooking) return;
    const nights = Math.round((new Date(`${checkOut}T12:00:00`).getTime() - new Date(`${checkIn}T12:00:00`).getTime()) / 86400000);
    if (nights < 1) return;
    onAddHotelBooking({ id: `${destination.id}-${selectedHotel.title}-${checkIn}`, destinationId: destination.id, destinationName: destination.name, name: selectedHotel.title, image: selectedHotel.image, nightlyRate: selectedHotel.nightlyRate, rating: selectedHotel.rating, checkIn, checkOut, nights, totalCost: selectedHotel.nightlyRate * nights });
    setHotelSaveNotice(`Đã thêm ${selectedHotel.title} (${nights} đêm, tổng ${formatKrw(selectedHotel.nightlyRate * nights)}) vào 내 일정.`);
    setSelectedHotelId(null);
  };
  const renderHotelCards = () => <div className="local-experience-grid">{hotelCards.map((hotel) => <article className="local-experience-card hotel-option-card" key={hotel.title}>
    <div className="local-experience-image"><img src={hotel.image} alt={hotel.alt} loading="lazy"/><span>{hotel.type}</span></div>
    <div className="local-experience-card-body"><h3>{hotel.title}</h3><div className="hotel-rating-price"><span>⭐ {hotel.rating.toFixed(1)} <small>đánh giá tham khảo</small></span><strong><span className="notranslate" translate="no">{formatKrw(hotel.nightlyRate)}</span> <small>/ phòng / đêm</small></strong></div><p>{hotel.note}</p><a href={naverSearch(hotel.nameKR || hotel.query, hotel.addressKR)} target="_blank" rel="noreferrer">Xem nơi lưu trú trên bản đồ ↗</a><button className="hotel-add-button" type="button" onClick={() => { setHotelSaveNotice(''); setSelectedHotelId(hotel.title); }}>＋ Thêm vào 내 일정</button></div>
  </article>)}</div>;
  const foodDrinkCards = [
    ...foods.map((food) => ({ type: 'MÓN ĐỊA PHƯƠNG', title: food, price: /nướng|thịt|hải sản|sườn|흑돼지|불고기/i.test(food) ? '₩15,000–₩35,000 / người' : '₩8,000–₩18,000 / người', image: foodImage(food), alt: `Ảnh minh họa món ${food}`, query: `${target} ${koreanFoodSearchTerm(food)}`, nameKR: `${target} ${koreanFoodSearchTerm(food)}`, addressKR: destination.englishName, note: `Đặc sản nên thử khi ghé ${spot?.name || destination.name}. Giá tùy quán và khẩu phần.` })),
    ...[localDrink, 'Cà phê hoặc trà trái cây tại quán gần đây'].map((drink, index) => ({ type: 'ĐỒ UỐNG GỢI Ý', title: drink, price: index === 0 ? '₩4,500–₩9,000 / ly' : '₩4,000–₩8,000 / ly', image: drinkImage, alt: `Ảnh minh họa ${drink}`, query: `${target} 카페 음료`, nameKR: `${target} 카페 음료`, addressKR: destination.englishName, note: 'Tìm quán cà phê gần điểm tham quan để nghỉ chân giữa lịch trình.' })),
  ];
  const renderCards = (items: typeof hotelCards | typeof foodDrinkCards) => <div className="local-experience-grid">{items.map((card) => <article className="local-experience-card" key={`${card.type}-${card.title}`}>
      <div className="local-experience-image"><img src={card.image} alt={card.alt} loading="lazy"/><span>{card.type}</span></div>
      <div className="local-experience-card-body"><h3>{card.title}</h3><strong>{card.price}</strong><p>{card.note}</p><a href={naverSearch(card.nameKR || card.query, card.addressKR)} target="_blank" rel="noreferrer">Xem lựa chọn gần đây ↗</a></div>
    </article>)}</div>;
  return <section className="local-experience-guide">
    <div className="local-experience-heading"><div><p className="section-kicker">GỢI Ý THEO ĐỊA ĐIỂM <span>✳</span></p><h2>Gợi ý quanh {spot?.name || destination.name}</h2><p>Khách sạn và quán ăn được chia riêng để bạn dễ lên lịch trình.</p></div><span className="local-experience-stamp">여행<br/>추천</span></div>
    {mode !== 'food' && <section className="recommendation-subsection lodging-recommendations">
      <div className="recommendation-subsection-heading"><span aria-hidden="true">🏨</span><div><h3>Khách sạn & nơi lưu trú</h3><p>Khu vực gợi ý: {guide.stayArea} · giá tham khảo mỗi phòng / đêm</p></div></div>
      <form className="area-search-form" onSubmit={searchArea}>
        <label htmlFor="stay-area-search">Bạn muốn tìm chỗ ở tại khu vực nào?</label>
        <div className="food-search-input-row"><span aria-hidden="true">⌕</span><input id="stay-area-search" type="search" value={areaSearch} onChange={(event) => setAreaSearch(event.target.value)} placeholder="Ví dụ: Myeongdong, Gangnam, Seongsu…"/><button type="submit">Tìm khu vực <span>↗</span></button></div>
        {destination.id === 1 && !spot && <div className="food-search-suggestions">{seoulAreas.map((area) => <button type="button" key={area.query} onClick={() => { setAreaSearch(area.name.split(' · ')[0]); setSearchedArea(area.name.split(' · ')[0]); }}>{area.name}</button>)}</div>}
      </form>
      {searchedArea && <div className="food-search-results" aria-live="polite"><div className="food-search-results-heading"><div><strong>Khách sạn quanh “{searchedArea}”</strong><p>Bản đồ hiển thị kết quả tìm kiếm mới nhất quanh khu vực bạn nhập.</p></div><div className="food-search-result-actions"><a href={naverSearch(hotelSearchQuery)} target="_blank" rel="noreferrer">Naver Maps <span>↗</span></a><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotelSearchQuery)}`} target="_blank" rel="noreferrer">Google Maps <span>↗</span></a></div></div><iframe className="food-search-map" title={`Khách sạn quanh ${searchedArea}`} src={`https://www.google.com/maps?q=${encodeURIComponent(hotelSearchQuery)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div>}
      <div className="hotel-budget-filter"><strong>Lọc giá phòng / đêm</strong><div role="group" aria-label="Lọc khách sạn theo giá">{[['all', 'Tất cả'], ['under50', 'Dưới ₩50.000'], ['50to100', '₩50.000–₩100.000'], ['over100', 'Trên ₩100.000']].map(([value, label]) => <button type="button" key={value} className={hotelFilter === value ? 'active' : ''} onClick={() => setHotelFilter(value)} aria-pressed={hotelFilter === value}>{label}</button>)}</div><small>Giá, điểm đánh giá và ảnh là thông tin minh họa tham khảo; giá phòng thực tế cần kiểm tra theo ngày đặt.</small></div>
      {hotelSaveNotice && <p className="hotel-save-notice" role="status">{hotelSaveNotice}</p>}
      {hotelCards.length ? renderHotelCards() : <div className="area-search-empty"><strong>Không có gợi ý lưu trú phù hợp với khu vực và mức giá này.</strong><p>Hãy đổi bộ lọc hoặc tìm khách sạn thực tế gần khu vực trên bản đồ.</p><a href={naverSearch(`${searchedArea || target} 호텔 게스트하우스`)} target="_blank" rel="noreferrer">Tìm trên Naver Maps ↗</a></div>}
    </section>}
    {mode !== 'hotels' && <section className="recommendation-subsection food-recommendations">
      <div className="recommendation-subsection-heading"><span aria-hidden="true">🍜</span><div><h3>Đồ ăn & thức uống</h3><p>Khám phá đặc sản địa phương và tìm quán gần {spot?.name || destination.name}.</p></div></div>
      <form className="food-search-form" onSubmit={searchFood}>
      <label htmlFor="food-search">Bạn muốn tìm món gì ở {spot?.name || destination.name}?</label>
      <div className="food-search-input-row"><span aria-hidden="true">⌕</span><input id="food-search" type="search" value={foodSearch} onChange={(event) => setFoodSearch(event.target.value)} placeholder="Ví dụ: mì kalguksu, đồ chay, gà rán…"/><button type="submit">Tìm quán <span>↗</span></button></div>
      <div className="food-search-suggestions">{guide.localFood.slice(0, 3).map((food) => <button type="button" key={food} onClick={() => { setFoodSearch(food); setSearchedFood(food); }}>{food}</button>)}</div>
      </form>
      {searchedFood && <div className="food-search-results" aria-live="polite"><div className="food-search-results-heading"><div><strong>Quán “{searchedFood}” gần {spot?.name || destination.name}</strong><p>Mở bản đồ để xem thông tin mà nhà cung cấp đang hiển thị; dữ liệu có thể thay đổi.</p></div><div className="food-search-result-actions"><a href={naverSearch(`${target} ${koreanFoodSearchTerm(searchedFood)}`, destination.englishName)} target="_blank" rel="noreferrer">Naver Maps <span>↗</span></a><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${target} ${searchedFood}`)}`} target="_blank" rel="noreferrer">Google Maps · đánh giá sao <span>↗</span></a></div></div><iframe className="food-search-map" title={`Quán ${searchedFood} gần ${spot?.name || destination.name}`} src={`https://www.google.com/maps?q=${encodeURIComponent(`${target} ${searchedFood}`)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div>}
      {renderCards(foodDrinkCards)}
    </section>}
    {mode === 'all' && <p className="local-experience-note">Giá ước tính để tham khảo, không phải giá trực tiếp theo ngày; giá thực tế thay đổi theo mùa, ngày trong tuần, loại phòng và quán.</p>}
    {selectedHotel && <div className="hotel-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedHotelId(null); }}><section className="hotel-date-modal" role="dialog" aria-modal="true" aria-labelledby="hotel-date-title"><button className="hotel-modal-close" type="button" onClick={() => setSelectedHotelId(null)} aria-label="Đóng">×</button><p className="section-kicker">THÊM CHỖ Ở VÀO 내 일정</p><h2 id="hotel-date-title">{selectedHotel.title}</h2><p>Giá tham khảo <span className="notranslate" translate="no">{formatKrw(selectedHotel.nightlyRate)}</span> / phòng / đêm · ⭐ {selectedHotel.rating.toFixed(1)}</p><form onSubmit={saveHotelBooking}><label>Check-in<input type="date" required min={localDateInput(0)} value={checkIn} onChange={(event) => setCheckIn(event.target.value)}/></label><label>Check-out<input type="date" required min={checkIn || localDateInput(1)} value={checkOut} onChange={(event) => setCheckOut(event.target.value)}/></label>{checkOut > checkIn && <div className="hotel-modal-total"><span>{Math.round((new Date(`${checkOut}T12:00:00`).getTime() - new Date(`${checkIn}T12:00:00`).getTime()) / 86400000)} đêm × <span className="notranslate" translate="no">{formatKrw(selectedHotel.nightlyRate)}</span></span><strong><span className="notranslate" translate="no">{formatKrw(selectedHotel.nightlyRate * Math.max(1, Math.round((new Date(`${checkOut}T12:00:00`).getTime() - new Date(`${checkIn}T12:00:00`).getTime()) / 86400000)))}</span></strong></div>}<button className="hotel-add-button" type="submit" disabled={checkOut <= checkIn}>Lưu khách sạn vào 내 일정</button></form></section></div>}
  </section>;
};

const SpotBudgetAnalysis: React.FC<{ spot: NearbyPlace; city: string; foods: string[]; level: number; onLevelChange: (level: number) => void }> = ({ spot, city, foods, level, onLevelChange }) => {
  const plan = getSpotBudgetPlan(spot, level, city, foods);
  return <section className="spot-budget-analysis">
    <div className="spot-budget-heading"><p className="section-kicker">NGÂN SÁCH RIÊNG CHO ĐỊA ĐIỂM NÀY</p><h2>Lên kế hoạch ở {spot.name}</h2><p>Gợi ý tập trung tại {spot.name}, thuộc {city}, và thay đổi theo mức chi tiêu.</p></div>
    <div className="budget-level-buttons" role="group" aria-label={`Chọn ngân sách cho ${spot.name}`}>{budgetOptions.map((option, index) => <button key={option.name} className={level === index ? 'budget-level active' : 'budget-level'} onClick={() => onLevelChange(index)} aria-pressed={level === index}><span>{option.name}</span><small>{option.range}</small></button>)}</div>
    <label className="budget-range-label" htmlFor="spot-budget-range"><span>Tiết kiệm</span><span>Thoải mái</span></label><input id="spot-budget-range" className="budget-range" type="range" min="0" max="2" step="1" value={level} onChange={(event) => onLevelChange(Number(event.target.value))} aria-valuetext={budgetOptions[level].name}/>
    <div className="spot-budget-summary"><span>NGÂN SÁCH THAM KHẢO</span><strong>{budgetOptions[level].range}<small> / người / ngày</small></strong><p>{plan.experience}</p></div>
    <div className="spot-budget-links"><article><span>🍜 ĂN UỐNG</span><h3>{plan.foodName}</h3><p>{plan.foodDescription}</p><a href={naverSearch(plan.foodQuery)} target="_blank" rel="noreferrer">Tìm địa chỉ gần đây ↗</a></article><article><span>🛍️ MUA SẮM</span><h3>{plan.shoppingName}</h3><p>{plan.shoppingDescription}</p><a href={naverSearch(plan.shoppingQuery)} target="_blank" rel="noreferrer">Xem trên Naver Maps ↗</a></article></div>
    <small className="budget-note">Gợi ý trải nghiệm theo từng khu vực; giá mở cửa, thực đơn và giờ hoạt động có thể thay đổi. Kiểm tra thông tin mới nhất trước khi đi.</small>
  </section>;
};

const mapCoordinates: Record<number, { left: string; top: string }> = {
  1: { left: '45%', top: '22%' },
  2: { left: '70%', top: '61%' },
  3: { left: '51%', top: '81%' },
  4: { left: '71%', top: '49%' },
  5: { left: '41%', top: '22%' },
  6: { left: '66%', top: '22%' },
  7: { left: '60%', top: '13%' },
  8: { left: '47%', top: '51%' },
  9: { left: '62%', top: '40%' },
  10: { left: '56%', top: '49%' },
  11: { left: '47%', top: '72%' },
  12: { left: '61%', top: '71%' },
  13: { left: '51%', top: '40%' },
  14: { left: '47%', top: '29%' },
  15: { left: '56%', top: '21%' },
  16: { left: '53%', top: '24%' },
  17: { left: '42%', top: '16%' },
  18: { left: '70%', top: '54%' },
  19: { left: '67%', top: '58%' },
  20: { left: '52%', top: '68%' },
  21: { left: '42%', top: '72%' },
  22: { left: '64%', top: '69%' },
  23: { left: '54%', top: '83%' },
  24: { left: '49%', top: '80%' },
  25: { left: '57%', top: '78%' },
  26: { left: '46%', top: '23%' },
  27: { left: '42%', top: '21%' },
  28: { left: '47%', top: '47%' },
  29: { left: '49%', top: '68%' },
};

const mapLabelSides: Record<number, 'left' | 'right'> = {
  1: 'left', 2: 'right', 3: 'left', 4: 'right', 5: 'left', 6: 'right', 7: 'right',
  8: 'left', 9: 'right', 10: 'left', 11: 'left', 12: 'right', 13: 'left', 14: 'left',
  15: 'right', 16: 'right', 17: 'left', 18: 'right', 19: 'right', 20: 'right', 21: 'left',
  22: 'right', 23: 'right', 24: 'right', 25: 'left', 26: 'right', 27: 'left', 28: 'left', 29: 'left',
};

const readTravelRoute = (): { placeId: number | null; spot: NearbyPlace | null; service: ServiceKind | null } => {
  const serviceMatch = window.location.pathname.match(/^\/destination\/(\d+)\/service\/(hotels|food|culture|sights|transport|budget|itinerary|reviews)\/?$/);
  if (serviceMatch) {
    const placeId = Number(serviceMatch[1]);
    if (destinations.some((place) => place.id === placeId)) return { placeId, spot: null, service: serviceMatch[2] as ServiceKind };
  }
  const match = window.location.pathname.match(/^\/destination\/(\d+)(?:\/([^/]+))?\/?$/);
  if (!match) return { placeId: null, spot: null, service: null };
  const placeId = Number(match[1]);
  if (!destinations.some((place) => place.id === placeId)) return { placeId: null, spot: null, service: null };
  if (!match[2]) return { placeId, spot: null, service: null };
  let koreanName = '';
  try { koreanName = decodeURIComponent(match[2]); } catch { return { placeId, spot: null, service: null }; }
  return { placeId, spot: allNearbyPlaces(placeId).find((spot) => spot.koreanName === koreanName) || null, service: null };
};

const budgetOptions = [
  { name: 'Tiết kiệm', range: '₩70.000–120.000', description: 'Ưu tiên trải nghiệm địa phương, đi bộ và dùng phương tiện công cộng để dành ngân sách cho những điều bạn thích.', stay: 'Hostel, guesthouse hoặc phòng đơn giản; cân nhắc ở gần ga để giảm thời gian và chi phí đi lại.', food: 'Quán ăn bình dân, chợ truyền thống và một vài món đặc sản.', transport: 'Tàu điện ngầm, xe buýt và đi bộ; dùng taxi khi thật cần thiết.', foodSearch: '가성비 맛집' },
  { name: 'Cân bằng', range: '₩120.000–250.000', description: 'Kết hợp thoải mái giữa khám phá, ăn uống và nghỉ ngơi mà vẫn chủ động kiểm soát chi phí.', stay: 'Guesthouse riêng hoặc khách sạn tầm trung ở khu thuận tiện.', food: 'Kết hợp quán địa phương, nhà hàng và cà phê.', transport: 'Phương tiện công cộng là chính, thỉnh thoảng đi taxi để tiết kiệm thời gian.', foodSearch: '현지 맛집' },
  { name: 'Thoải mái', range: 'Từ ₩250.000', description: 'Ưu tiên vị trí lưu trú thuận tiện, trải nghiệm ăn uống đa dạng và linh hoạt thời gian di chuyển.', stay: 'Khách sạn tiện nghi hoặc vị trí trung tâm; giá phòng có thể tăng mạnh vào cuối tuần và mùa cao điểm.', food: 'Thử nhiều nhà hàng, món đặc sản và quán cà phê.', transport: 'Kết hợp tàu điện, taxi và dịch vụ đưa đón tùy lịch trình.', foodSearch: '특별한 맛집' },
];

const getBudgetBreakdown = (total: number, level: number) => {
  const shares = [[0.45, 0.30, 0.10, 0.10], [0.38, 0.25, 0.10, 0.17], [0.40, 0.22, 0.08, 0.20]][level] || [0.38, 0.25, 0.10, 0.17];
  const [stay, food, transport, activities] = shares.map((share) => Math.floor((total * share) / 1000) * 1000);
  return { total, stay, food, transport, activities, extras: total - stay - food - transport - activities };
};
const formatKrw = formatKRW;
const koreanFoodSearchTerm = (food: string) => {
  const aliases: Array<[RegExp, string]> = [
    [/gà hầm sâm|samgyetang/i, '삼계탕'], [/kalguksu/i, '칼국수'], [/thịt nướng|bbq/i, '고기구이'], [/milmyeon/i, '밀면'], [/dwaeji.?gukbap/i, '돼지국밥'], [/jagalchi/i, '자갈치시장 해산물'], [/heo đen/i, '흑돼지'], [/bào ngư|abalone/i, '전복'], [/hallabong/i, '한라봉'], [/ssambap/i, '쌈밥'], [/hwangnam/i, '황남빵'], [/jjajangmyeon/i, '짜장면'], [/mandu/i, '만두'], [/sundubu/i, '순두부'], [/gamja.?jeon|khoai tây/i, '감자전'], [/ojingeo.?sundae/i, '오징어순대'], [/dakgangjeong/i, '닭강정'], [/bibimbap/i, '비빔밥'], [/kongnamul/i, '콩나물국밥'], [/choco pie|초코파이/i, 'PNB 초코파이'], [/jjimdak/i, '안동찜닭'], [/godeungeo|cá thu/i, '간고등어'], [/heotjesabap/i, '헛제사밥'], [/makchang/i, '막창'], [/napjak.?mandu/i, '납작만두'], [/jjolmyeon/i, '쫄면'], [/gejang|cơm cua/i, '게장'], [/gat.?kimchi/i, '갓김치'], [/chungmu.?gimbap/i, '충무김밥'], [/hàu|oyster/i, '굴요리'], [/japchae/i, '잡채'], [/suwon.?galbi/i, '수원갈비'], [/dakgalbi/i, '닭갈비'], [/makguksu/i, '막국수'], [/jangdan/i, '장단콩'], [/mulhoe/i, '물회'], [/gwamegi/i, '과메기'], [/eonyang.?bulgogi/i, '언양불고기'], [/lươn/i, '장어구이'], [/hongeo/i, '홍어'], [/galchi|cá hố/i, '갈치'], [/đậu phụ|tofu/i, '두부요리'], [/cà phê/i, '로컬 카페'], [/trà xanh/i, '녹차'], [/đồ ăn đường phố/i, '길거리음식'], [/tteokbokki/i, '떡볶이'], [/mì|noodle/i, '국수'], [/hải sản|sashimi/i, '해산물'],
  ];
  return aliases.find(([pattern]) => pattern.test(food))?.[1] || (/^[\u3131-\uD79D\s]+$/.test(food) ? food : '향토 음식');
};
const BudgetBreakdown: React.FC<{ total: number; level: number; reference?: boolean }> = ({ total, level, reference = false }) => {
  const costs = getBudgetBreakdown(total, level);
  const rows = [
    ['🏨', 'Lưu trú / đêm', costs.stay], ['🍜', 'Ăn uống', costs.food], ['🚇', 'Đi lại trong thành phố', costs.transport],
    ['🎟️', 'Vé tham quan & trải nghiệm', costs.activities], ['🛍️', 'Mua sắm & phát sinh', costs.extras],
  ] as const;
  return <div className="budget-cost-breakdown">
    <div className="budget-cost-heading"><b>Phân bổ dự kiến / người / ngày</b><span>{reference ? 'Mức đại diện' : 'Theo ngân sách bạn nhập'}</span></div>
    <div className="budget-cost-grid">{rows.map(([icon, label, amount]) => <div className="budget-cost-item" key={label}><span>{icon} {label}</span><strong><span className="notranslate" translate="no">{formatKrw(amount)}</span></strong></div>)}</div>
    <p className="budget-cost-note">Tổng các khoản bằng <span className="notranslate" translate="no">{formatKrw(costs.total)}</span>. Vé máy bay quốc tế và di chuyển liên tỉnh chưa tính; tiền phòng thực tế thay đổi theo ngày và loại phòng.</p>
  </div>;
};

const shoppingOptions = [
  { label: 'Chợ truyền thống, quà địa phương', query: '전통시장 기념품', description: 'Săn đồ ăn vặt và quà địa phương ở chợ, dễ lựa chọn món nhỏ hợp túi tiền.' },
  { label: 'Phố mua sắm, cửa hàng thiết kế', query: '쇼핑거리 편집숍', description: 'Dạo các phố mua sắm, ghé cửa hàng thời trang và tìm món đồ mang dấu ấn thành phố.' },
  { label: 'Trung tâm thương mại, thương hiệu cao cấp', query: '백화점 명품 쇼핑', description: 'Dành thời gian khám phá trung tâm thương mại, thương hiệu lớn và cửa hàng cao cấp.' },
];

const cityExperiencePlans: Record<number, { title: string; summary: string; style: string; steps: string[] }[]> = {
  1: [
    { title: 'Một ngày Seoul tự túc, nhẹ ví', summary: 'Ưu tiên phố đi bộ, không gian công cộng và một bữa ăn chợ; dành tiền cho trải nghiệm bạn thích nhất.', style: 'Đi bộ + tàu điện · tự khám phá · không cần đặt tour', steps: ['Sáng dạo Cheonggyecheon hoặc công viên gần trung tâm.', 'Trưa ghé Gwangjang Market, chọn món ăn tại các quầy địa phương.', 'Chiều đi bộ khám phá Insadong và ngắm phố cổ; dùng tàu điện để về.'] },
    { title: 'Một ngày Seoul cân bằng giữa cổ kính và thời thượng', summary: 'Chọn một điểm có vé vào cửa, kết hợp cà phê và một khu phố trẻ để cảm nhận nhiều sắc thái của Seoul.', style: 'Một hoạt động có vé · một quán cà phê · tàu điện kết hợp taxi', steps: ['Sáng tham quan Gyeongbokgung, cân nhắc thuê hanbok nếu muốn chụp ảnh.', 'Trưa thưởng thức kalguksu tại Myeongdong Kyoja.', 'Chiều ghé Seongsu-dong uống cà phê và xem các cửa hàng thiết kế.'] },
    { title: 'Một ngày Seoul cao cấp dành cho trải nghiệm đáng nhớ', summary: 'Dành ngân sách cho ẩm thực đặt trước, mua sắm chọn lọc và di chuyển thuận tiện giữa các khu vực.', style: 'Đặt chỗ trước · ẩm thực cao cấp · taxi khi cần', steps: ['Sáng khám phá một triển lãm hoặc trải nghiệm văn hóa có hướng dẫn.', 'Tối thưởng thức bữa fine dining tại SAN; kiểm tra lịch và đặt bàn trước.', 'Kết thúc ở The Hyundai Seoul hoặc ngắm thành phố từ một rooftop bar.'] },
  ],
  2: [
    { title: 'Một ngày Busan bình dị bên biển', summary: 'Đi dạo bờ biển, ăn tại khu chợ và ưu tiên xe buýt hoặc tàu điện.', style: 'Bãi biển + chợ địa phương · đi bộ · phương tiện công cộng', steps: ['Sáng dạo bãi biển Haeundae hoặc Gwangalli.', 'Trưa khám phá Gukje Market Food Street với các món ăn quầy chợ.', 'Chiều đi bộ khu Nampo-dong và ngắm biển lúc hoàng hôn.'] },
    { title: 'Một ngày Busan với điểm ngắm cảnh và món địa phương', summary: 'Kết hợp một điểm tham quan nổi bật, một bữa ăn ngồi tại quán và thời gian thư thả bên biển.', style: 'Một trải nghiệm có phí · quán địa phương · linh hoạt tàu điện/taxi', steps: ['Sáng khám phá Gamcheon Culture Village và các con hẻm nghệ thuật.', 'Trưa thử dwaeji-gukbap tại Yangsanjip gần khu chợ Kkangtong.', 'Chiều chọn cáp treo hoặc điểm ngắm biển, rồi dạo Gwangalli.'] },
    { title: 'Một ngày Busan thoải mái và nhiều trải nghiệm', summary: 'Dành thời gian cho bữa ăn theo set, trải nghiệm biển và mua sắm trong trung tâm lớn.', style: 'Nhà hàng đặt chỗ · trải nghiệm biển · taxi hoặc xe riêng', steps: ['Sáng thư thả ở Haeundae, có thể chọn du thuyền nếu lịch hoạt động phù hợp.', 'Trưa dùng bữa Hàn theo set tại Jeongnim Hanjeongsik.', 'Chiều mua sắm, nghỉ spa hoặc xem phim tại Shinsegae Centum City.'] },
  ],
  3: [
    { title: 'Một ngày Jeju chậm rãi, gần gũi thiên nhiên', summary: 'Chọn các cung đường dạo miễn phí và chợ địa phương; lên kế hoạch xe buýt kỹ vì thời gian di chuyển dài.', style: 'Đi bộ ven biển · chợ địa phương · xe buýt', steps: ['Sáng đi dạo một đoạn đường ven biển hoặc bãi biển gần nơi lưu trú.', 'Trưa ăn món địa phương tại Dongmun Traditional Market.', 'Chiều xem hoàng hôn ở bờ biển gần đó; kiểm tra giờ xe buýt về trước.'] },
    { title: 'Một ngày Jeju cân bằng giữa thiên nhiên và ẩm thực', summary: 'Kết hợp một điểm tham quan chính, đặc sản địa phương và một chuyến taxi ngắn để tiết kiệm thời gian.', style: 'Một điểm tham quan chính · món đặc sản · xe buýt + taxi', steps: ['Sáng tham quan Seongsan Ilchulbong hoặc một điểm thiên nhiên gần khu lưu trú.', 'Trưa ghé Eondeokjip Guksu ở Aewol để thử món mì thịt heo địa phương.', 'Chiều dạo một quán cà phê ven biển rồi quay về trước chuyến xe cuối.'] },
    { title: 'Một ngày Jeju thoải mái, khám phá nhiều vùng hơn', summary: 'Thuê xe hoặc đặt xe theo chặng để nối các điểm xa nhau, dành ngân sách cho hải sản và đặc sản đảo.', style: 'Thuê xe/đặt xe · bữa ăn trải nghiệm · nhiều điểm trong ngày', steps: ['Sáng đi sớm đến một điểm ngắm cảnh hoặc cung đường ven biển.', 'Trưa thưởng thức heukdwaeji tại Dombedon; xem thực đơn và đặt chỗ nếu cần.', 'Chiều chọn thêm một điểm tham quan xa, rồi ghé cửa hàng đặc sản Jeju.'] },
  ],
};

const getBudgetVenues = (placeId: number, level: number, foods: string[], stayArea: string): BudgetVenuePair => {
  const featuredPlaceId = placeId === 26 ? 1 : placeId;
  const featured = featuredBudgetPlaces[featuredPlaceId]?.[level];
  const destination = destinations.find((place) => place.id === placeId);
  const withKoreanMapFields = (venues: BudgetVenuePair): BudgetVenuePair => ({
    food: { ...venues.food, nameKR: venues.food.nameKR || venues.food.koreanName || venues.food.query, addressKR: venues.food.addressKR || destination?.englishName },
    shopping: { ...venues.shopping, nameKR: venues.shopping.nameKR || venues.shopping.koreanName || venues.shopping.query, addressKR: venues.shopping.addressKR || destination?.englishName },
  });
  if (featured) return withKoreanMapFields(featured);

  const city = destination?.name || 'địa phương';
  const food = getBudgetFood(foods, level)[0] || foods[0] || 'món địa phương';
  const market = allNearbyPlaces(placeId).find((spot) => /market|시장/i.test(`${spot.name} ${spot.koreanName}`));
  const district = stayArea.split(/ hoặc | \/ /)[0];
  const foodArea = level === 0 && market ? market.name : district;
  const shoppingSpot = level === 0 && market ? market : null;
  return withKoreanMapFields({
    food: { name: `${food} · ${foodArea}`, koreanName: food, description: `Gợi ý tìm món ${food} tại khu ${foodArea}; xem quán cụ thể, địa chỉ và đánh giá trên bản đồ.`, query: `${foodArea} ${food} ${budgetOptions[level].foodSearch}` },
    shopping: shoppingSpot
      ? { name: shoppingSpot.name, koreanName: shoppingSpot.koreanName, description: `Chợ địa phương ở ${city} với quầy hàng và đặc sản; kiểm tra giờ mở cửa trước khi ghé.`, query: `${shoppingSpot.koreanName} ${city}` }
      : level === 1
        ? { name: `${district} · phố mua sắm`, koreanName: `${district} 쇼핑거리`, description: `Khu vực thuận tiện để ghé các cửa hàng địa phương ở ${city}.`, query: `${district} 쇼핑거리` }
        : { name: `Trung tâm thương mại ở ${city}`, koreanName: `${city} 백화점`, description: `Tìm trung tâm thương mại và cửa hàng lớn tại ${city}; kiểm tra chi nhánh gần tuyến đi của bạn.`, query: `${city} 백화점` },
  });
};

const getBudgetExperience = (placeId: number, level: number, places: NearbyPlace[], venues: BudgetVenuePair) => {
  const cityId = placeId === 26 ? 1 : placeId;
  const featuredPlan = cityExperiencePlans[cityId]?.[level];
  if (featuredPlan) return featuredPlan;
  const first = places[0]?.name || 'điểm tham quan trung tâm';
  const second = places[1]?.name || 'khu phố địa phương';
  const city = destinations.find((place) => place.id === placeId)?.name || 'thành phố';
  if (level === 0) return { title: `Một ngày ${city} tự túc, ưu tiên trải nghiệm miễn phí`, summary: 'Đi bộ, ghé chợ và dùng phương tiện công cộng để giảm chi phí mà vẫn cảm nhận được nhịp sống địa phương.', style: 'Tự khám phá · đi bộ/xe buýt · ăn quán bình dân', steps: [`Bắt đầu ở ${first}, ưu tiên khu vực công cộng hoặc lối đi bộ.`, `Ăn món địa phương tại ${venues.food.name}.`, `Dạo ${venues.shopping.name} và chọn quà nhỏ trong ngân sách.`] };
  if (level === 1) return { title: `Một ngày ${city} cân bằng giữa tham quan và nghỉ ngơi`, summary: 'Chọn một điểm nổi bật, dành thời gian cho quán cà phê và cân nhắc taxi ở chặng cần tiết kiệm thời gian.', style: 'Một hoạt động chính · quán địa phương · kết hợp tàu/bus và taxi', steps: [`Tham quan ${first} vào buổi sáng.`, `Nghỉ trưa và thử món đặc sản tại ${venues.food.name}.`, `Buổi chiều khám phá ${second}, sau đó ghé ${venues.shopping.name}.`] };
  return { title: `Một ngày ${city} thoải mái với trải nghiệm chọn lọc`, summary: 'Dành ngân sách cho một hoạt động đặc biệt, bữa ăn đáng nhớ và phương tiện thuận tiện hơn.', style: 'Trải nghiệm cao cấp · nhà hàng chọn lọc · taxi/xe riêng khi cần', steps: [`Bắt đầu với điểm ngắm cảnh hoặc hoạt động nổi bật: ${first}.`, `Dành thời gian cho bữa ăn tại ${venues.food.name}; kiểm tra giá và đặt trước.`, `Kết thúc ở ${second} hoặc ${venues.shopping.name}, gọi xe để chủ động thời gian.`] };
};

const spotCoverImage = (spot: NearbyPlace, destination: Destination) => {
  const name = `${spot.name} ${spot.koreanName} ${spot.description}`.toLowerCase();
  const covers: Array<[string[], string]> = [
    [['명동', 'myeongdong'], 'https://lp-cms-production.imgix.net/2025-04/GettyRF1134630809.jpg?auto=format%2Ccompress&fit=crop&q=80'],
    [['감천', 'gamcheon'], 'https://koreaagain.net/wp-content/uploads/2023/06/gamcheon-culture-village-6591589_640.jpg'],
    [['경복궁', 'gyeongbokgung'], 'https://korealink.edu.vn/cms/static/site/korealink/uploads/ckeditor/images.thumb.819c4f17-6ec4-4866-b278-20f7a937dbf8.jpg'],
    [['전주한옥', 'jeonju hanok'], 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=85'],
    [['한옥마을', 'hanok village', '하회마을'], 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=85'],
    [['해운대', '광안리', '해변', 'beach'], 'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?auto=format&fit=crop&w=1600&q=85'],
    [['성산일출봉', 'hallasan', '한라산', '오름'], 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1600&q=85'],
    [['시장', 'market'], 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1600&q=85'],
    [['홍대', 'hongdae', '성수', 'seongsu'], 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=85'],
    [['cafe', '카페'], 'https://images.unsplash.com/photo-1445116572660-38c4e0fce9f?auto=format&fit=crop&w=1600&q=85'],
    [['temple', '사찰', '신사', 'tomb', '고분', 'fortress', '성곽'], 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=85'],
    [['mountain', '산', 'forest', '숲', '자연', 'national park'], 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1600&q=85'],
    [['garden', '정원', 'flower', '꽃', 'park', '공원'], 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1600&q=85'],
    [['museum', '박물관', 'art', '미술관'], 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1600&q=85'],
    [['cable car', '케이블카', 'observatory', '전망대', 'tower', '타워', 'skywalk'], 'https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1600&q=85'],
    [['waterfall', '폭포', 'cliff', '절벽', 'coast', 'coastal'], 'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1600&q=85'],
  ];
  return covers.find(([keywords]) => keywords.some((keyword) => name.includes(keyword)))?.[1] || destination.imageUrl;
};

const spotMood = (spot: NearbyPlace) => {
  const name = `${spot.name} ${spot.koreanName}`.toLowerCase();
  if (/궁|hanok|한옥|temple|사찰|palace|궁전|사당/.test(name)) return 'linear-gradient(100deg,rgba(83,32,37,.82),rgba(177,55,48,.16)),linear-gradient(135deg,rgba(245,187,65,.34),transparent 60%)';
  if (/beach|해변|바다|coast|섬|island/.test(name)) return 'linear-gradient(100deg,rgba(13,62,78,.74),rgba(21,133,151,.1)),linear-gradient(135deg,rgba(242,196,105,.3),transparent 58%)';
  if (/market|시장|food|먹거리/.test(name)) return 'linear-gradient(100deg,rgba(94,40,31,.8),rgba(185,84,39,.14)),linear-gradient(135deg,rgba(245,183,69,.35),transparent 58%)';
  if (/hongdae|홍대|성수|street|거리|village|마을/.test(name)) return 'linear-gradient(100deg,rgba(67,36,72,.78),rgba(176,66,106,.18)),linear-gradient(135deg,rgba(238,173,74,.25),transparent 58%)';
  return 'linear-gradient(100deg,rgba(29,62,47,.8),rgba(65,126,84,.14)),linear-gradient(135deg,rgba(226,180,71,.25),transparent 58%)';
};

const NearbyPlaceCard: React.FC<{ spot: NearbyPlace; destination: Destination; index: number; onOpen: (spot: NearbyPlace) => void }> = ({ spot, destination, index, onOpen }) => <article className="nearby-place-card-wrap">
  <button className="nearby-place-card" type="button" onClick={() => onOpen(spot)}>
    <span className="nearby-place-thumb"><img src={spotCoverImage(spot, destination)} alt={`Ảnh minh họa ${spot.name}`} loading="lazy"/><span className="nearby-place-number">{String(index + 1).padStart(2, '0')}</span><i>↗</i></span>
    <span className="nearby-place-card-copy"><h3>{spot.name} <span>{spot.nameKR || spot.koreanName}</span></h3><p>{spot.description}</p><span className="nearby-place-open">Xem giới thiệu ↗</span></span>
  </button>
  <a className="nearby-place-map-link" href={getNaverMapUrl(spot.nameKR || spot.koreanName, spot.addressKR || destination.englishName)} target="_blank" rel="noreferrer">지도 보기 · Xem trên Naver Map ↗</a>
</article>;

const destinationMood = (place: Destination) => {
  if (place.category === 'Biển') return 'linear-gradient(100deg,rgba(12,58,77,.8),rgba(20,124,140,.12)),linear-gradient(130deg,rgba(250,196,101,.2),transparent 55%)';
  if (place.category === 'Thiên nhiên') return 'linear-gradient(100deg,rgba(26,67,49,.8),rgba(50,123,80,.1)),linear-gradient(130deg,rgba(237,190,82,.2),transparent 55%)';
  if (place.category === 'Ẩm thực') return 'linear-gradient(100deg,rgba(104,45,37,.8),rgba(175,87,42,.12)),linear-gradient(130deg,rgba(244,190,81,.22),transparent 55%)';
  return 'linear-gradient(100deg,rgba(67,35,50,.82),rgba(160,68,68,.12)),linear-gradient(130deg,rgba(223,177,76,.2),transparent 55%)';
};

const allNearbyPlaces = (placeId: number): NearbyPlace[] => {
  const seen = new Set<string>();
  const destination = destinations.find((place) => place.id === placeId);
  return [...(nearbyPlaces[placeId] || []), ...(nearbyPlacesExtra[placeId] || []), ...(nearbyPlacesMore[placeId] || [])].filter((spot) => {
    const key = spot.koreanName.replace(/\s/g, '');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map((spot) => ({ ...spot, nameKR: spot.nameKR || spot.koreanName, addressKR: spot.addressKR || destination?.addressKR || destination?.englishName }));
};

const styleKeywords: Record<Exclude<TripStyleKey, 'all'>, RegExp> = {
  healing: /park|beach|coast|lake|garden|forest|cafe|coffee|walk|hill|해변|공원|호수|정원|숲|산책|카페|커피|바다/i,
  food: /market|food|street|seafood|restaurant|cafe|시장|먹거리|음식|맛집|수산|포차|거리|카페/i,
  kculture: /k-pop|pop|fashion|shopping|design|trend|art|music|홍대|성수|명동|케이팝|패션|쇼핑|예술|문화|거리/i,
  adventure: /mountain|national park|trail|hike|cable|climb|beach|surf|bike|rail|한라산|국립공원|설악산|산|등산|해변|레일|케이블|트레킹/i,
  nightlife: /night|evening|bridge|bar|club|light|view|夜|야경|밤|야시장|광안대교|다리|전망|홍대|이태원/i,
  budget: /market|park|beach|street|village|walk|square|시장|공원|해변|거리|마을|산책|광장/i,
  cultural: /palace|temple|museum|hanok|village|shrine|historic|traditional|궁|전각|사찰|절|박물관|한옥|마을|역사|전통|문화재/i,
};

const getStylePlaces = (placeId: number, style: TripStyleKey): NearbyPlace[] => {
  const places = allNearbyPlaces(placeId);
  if (style === 'all') return places;
  const matcher = styleKeywords[style];
  const matches = places.filter((place) => matcher.test(`${place.name} ${place.koreanName} ${place.description}`));
  const others = places.filter((place) => !matches.includes(place));
  return [...matches, ...others.slice(0, Math.max(0, 4 - matches.length))].slice(0, 8);
};

const getBudgetFood = (foods: string[], level: number): string[] => {
  const indexByLevel = [1, 0, 2];
  const food = foods[indexByLevel[level]] || foods[0];
  return food ? [food] : [];
};

const getBudgetPlaces = (placeId: number, level: number): NearbyPlace[] => {
  const places = allNearbyPlaces(placeId);
  const freeActivity = /park|beach|market|village|street|stream|bridge|walk|garden|square|hill|coast|forest|trail|해변|시장|마을|공원|거리|숲길|다리|산책|정원|광장/i;
  const paidActivity = /museum|cable|aquarium|observatory|theme|art world|rail bike|오월드|케이블|박물관|아쿠아|전망대|레일파크|이월드|아트/i;
  const keys = (place: NearbyPlace) => `${place.name} ${place.koreanName}`;
  const low = places.filter((place) => freeActivity.test(keys(place)));
  const high = places.filter((place) => paidActivity.test(keys(place)) && !low.includes(place));
  const middle = places.filter((place) => !low.includes(place) && !high.includes(place));
  const groups = [low, middle, high].map((group) => group.slice(0, 4));
  const used = new Set<string>(
    groups.flat().map((place) => place.koreanName),
  );
  const unassigned = places.filter((place) => !used.has(place.koreanName));
  groups.forEach((group) => {
      while (group.length < 4 && unassigned.length) group.push(unassigned.shift() as NearbyPlace);
  });
  return groups[level];
};

const naverSearch = (query: string, addressKR?: string) => getNaverMapUrl(query, addressKR);

const MapLocation: React.FC<{place: Destination; active: boolean; onHover: () => void; onClick: () => void}> = ({place, active, onHover, onClick}) => {
  const coordinates = mapCoordinates[place.id];
  const left = coordinates.left;
  return <button
  className={`map-location label-${mapLabelSides[place.id] || 'right'}${active ? ' active' : ''}`}
  style={{ left, top: coordinates.top }}
  onClick={onClick}
  onMouseEnter={onHover}
  onFocus={onHover}
  title={place.name}
  aria-label={`Xem thông tin ${place.name}`}
  aria-pressed={active}
><span className="location-name">{place.name}</span></button>;
};
export default HomePage;
