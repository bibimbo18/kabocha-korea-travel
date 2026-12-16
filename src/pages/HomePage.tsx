import React, { useEffect, useMemo, useState } from 'react';
import destinations from '../data/destinations';
import travelGuides from '../data/travelGuides';
import { NearbyPlace } from '../data/nearbyPlaces';
import { getNaverMapUrl } from '../utils/naverMaps';
import { ServiceKind, TripStyleKey, BudgetItineraryStop, HotelBooking } from '../types';
import { LANGUAGE_STORAGE_KEY, readSiteLanguage, readStoredJSON, writeStoredJSON, BUDGET_ITINERARY_STORAGE_KEY, HOTEL_ITINERARY_STORAGE_KEY } from '../utils/storage';
import { applyGoogleLanguage } from '../utils/googleTranslate';
import { tripStyleOptions } from '../data/tripStyleCatalog';
import { useRegionPhoto } from '../components/RegionImage';
import { mapCoordinates, readTravelRoute, budgetOptions, formatKrw, shoppingOptions, getBudgetVenues, getBudgetExperience, spotCoverImage, spotMood, destinationMood, allNearbyPlaces, getStylePlaces, getBudgetFood, getBudgetPlaces, naverSearch } from '../utils/travelHelpers';
import { TripStylePicker, ServiceNavigation, TripPlannerPage } from '../components/TripPlanning';
import { ServiceDetailPage, TravelerExperiences, LocalExperienceGuide, SpotBudgetAnalysis, BudgetBreakdown } from '../components/ServiceViews';
import NotFoundPage from '../components/NotFoundPage';
import { NearbyPlaceCard, MapLocation } from '../components/MapParts';
import { TravelDealsCatalogPage, TravelDealDetailPage, TravelDealsHomeSection } from '../components/TravelDeals';
import { findTravelDeal } from '../data/travelDeals';
import { ImportedDealStop } from '../types/travelDeals';
import { addDealToPlanner, readDealFavorites, readImportedDealStops, removeImportedDealStop, updateImportedDealStop, writeDealFavorites, writeImportedDealStops } from '../utils/travelDeals';
import { readSharedItineraryResult, removeSharedPlannerDestination, setSharedSelectedDestinations, subscribeToSharedItinerary, clearSharedCityItinerary } from '../utils/sharedItinerary';
import { isSupportedTravelPath } from '../utils/pageRoutes';
import { useLanguage } from '../i18n/LanguageContext';
import { supportedLanguages } from '../i18n/translations';

const readTravelDealId = () => {
  const match = window.location.pathname.match(/^\/deals\/([^/]+)\/?$/);
  if (!match) return null;
  try {
    const packageId = decodeURIComponent(match[1]);
    return findTravelDeal(packageId) ? packageId : null;
  } catch {
    return null;
  }
};

const HomePage: React.FC = () => {
  const initialRoute = readTravelRoute();
  const [notFound, setNotFound] = useState(() => !isSupportedTravelPath(window.location.pathname));
  const [showPlanner, setShowPlanner] = useState(window.location.pathname.replace(/\/$/, '') === '/planner');
  const [showDeals, setShowDeals] = useState(window.location.pathname.replace(/\/$/, '') === '/deals');
  const [detailDealId, setDetailDealId] = useState<string | null>(readTravelDealId);
  const [initialDealFavorites] = useState(readDealFavorites);
  const [dealFavorites, setDealFavorites] = useState<string[]>(initialDealFavorites.favorites);
  const [dealFavoritesStorageError, setDealFavoritesStorageError] = useState(initialDealFavorites.error ? 'Dữ liệu gói đã lưu không hợp lệ hoặc không đọc được; danh sách đã lưu có thể cần được chọn lại.' : '');
  const [initialImportedDealStops] = useState(readImportedDealStops);
  const [importedDealStops, setImportedDealStops] = useState<ImportedDealStop[]>(initialImportedDealStops.stops);
  const [importedDealStorageError, setImportedDealStorageError] = useState(initialImportedDealStops.error ? 'Dữ liệu gói trong planner không hợp lệ hoặc không đọc được; các mục hợp lệ vẫn được giữ lại.' : '');
  const [detailService, setDetailService] = useState<ServiceKind | null>(initialRoute.service);
  const { language, setLanguage, t } = useLanguage();
  const [sharedItinerary, setSharedItinerary] = useState(readSharedItineraryResult);
  const [selected, setSelected] = useState<number[]>(() => sharedItinerary.state.selectedDestinationIds);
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
  useEffect(() => subscribeToSharedItinerary((result) => {
    setSharedItinerary(result);
    setSelected((current) => JSON.stringify(current) === JSON.stringify(result.state.selectedDestinationIds)
      ? current
      : result.state.selectedDestinationIds);
  }), []);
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
    if (!document.querySelector('script[data-mandu-translate]')) {
      const script = document.createElement('script');
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.onload = () => {
        if (window.google?.translate?.TranslateElement) window.googleTranslateElementInit?.();
      };
      script.dataset.manduTranslate = 'true';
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
    try { window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language); } catch { /* Keep selected language for this session if storage is unavailable. */ }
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
  const featuredDestinations = useMemo(() => destinations.slice(0, 3), []);
  const mapPlace = destinations.find((place) => place.id === mapPlaceId) || destinations[0];
  const mapHoverPlace = destinations.find((place) => place.id === mapHoverPlaceId);
  const detailPlace = destinations.find((place) => place.id === detailPlaceId);
  const detailDeal = detailDealId ? findTravelDeal(detailDealId) : null;
  const activeRegionPhoto = useRegionPhoto(detailPlace || mapPlace);
  const detailGuide = detailPlace ? travelGuides[detailPlace.id] : null;
  const destinationHighlights = detailPlace ? allNearbyPlaces(detailPlace.id).slice(0, 3) : [];
  const styledNearbyPlaces = detailPlace ? getStylePlaces(detailPlace.id, tripStyle) : [];
  const budgetVenues = detailPlace && detailGuide ? getBudgetVenues(detailPlace.id, activeBudgetLevel, detailGuide.localFood, detailGuide.stayArea) : null;
  const budgetExperience = detailPlace && budgetVenues ? getBudgetExperience(detailPlace.id, activeBudgetLevel, getBudgetPlaces(detailPlace.id, activeBudgetLevel), budgetVenues) : null;
  const toggle = (id: number) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const removeCityFromItinerary = (id: number) => {
    removeSharedPlannerDestination(id);
    setSelected((current) => current.filter((item) => item !== id));
    setBudgetItineraryStops((current) => current.filter((item) => item.destinationId !== id));
    setHotelBookings((current) => current.filter((item) => item.destinationId !== id));
    setImportedDealStops((current) => current.filter((stop) => findTravelDeal(stop.packageId)?.destinationId !== id));
  };
  useEffect(() => {
    if (JSON.stringify(selected) !== JSON.stringify(sharedItinerary.state.selectedDestinationIds)) {
      setSharedSelectedDestinations(selected);
    }
  }, [selected, sharedItinerary]);
  useEffect(() => {
    writeStoredJSON(BUDGET_ITINERARY_STORAGE_KEY, budgetItineraryStops);
  }, [budgetItineraryStops]);
  useEffect(() => {
    writeStoredJSON(HOTEL_ITINERARY_STORAGE_KEY, hotelBookings);
  }, [hotelBookings]);
  useEffect(() => {
    setDealFavoritesStorageError(writeDealFavorites(dealFavorites) ? '' : 'Không thể lưu các gói yêu thích vào bộ nhớ thiết bị.');
  }, [dealFavorites]);
  useEffect(() => {
    setImportedDealStorageError(writeImportedDealStops(importedDealStops) ? '' : 'Không thể lưu gói lịch trình vào bộ nhớ thiết bị.');
  }, [importedDealStops]);
  const toggleDealFavorite = (id: string) => setDealFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const addTravelDealToPlanner = (id: string) => {
    const deal = findTravelDeal(id);
    if (!deal) return false;
    const result = addDealToPlanner(importedDealStops, deal);
    if (!result.added) return false;
    setImportedDealStops(result.stops);
    setSelected((current) => current.includes(deal.destinationId) ? current : [...current, deal.destinationId]);
    return true;
  };
  const openDeals = () => {
    setNotFound(false);
    setShowPlanner(false);
    setShowDeals(true);
    setDetailDealId(null);
    setDetailPlaceId(null);
    setDetailSpot(null);
    setDetailService(null);
    window.history.pushState({}, '', '/deals');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openTravelDeal = (id: string) => {
    if (!findTravelDeal(id)) return;
    setNotFound(false);
    setShowPlanner(false);
    setShowDeals(false);
    setDetailDealId(id);
    setDetailPlaceId(null);
    setDetailSpot(null);
    setDetailService(null);
    window.history.pushState({}, '', `/deals/${encodeURIComponent(id)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const backToDeals = () => {
    setNotFound(false);
    setShowDeals(true);
    setDetailDealId(null);
    window.history.pushState({}, '', '/deals');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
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
    setNotFound(false);
    setShowPlanner(false);
    setShowDeals(false);
    setDetailDealId(null);
    setMapPlaceId(id);
    setDetailPlaceId(id);
    setDetailSpot(null);
    setDetailService(null);
    window.history.pushState({}, '', `/destination/${id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openSpot = (spot: NearbyPlace) => {
    if (!detailPlace) return;
    setNotFound(false);
    setDetailSpot(spot);
    setDetailService(null);
    window.history.pushState({}, '', `/destination/${detailPlace.id}/${encodeURIComponent(spot.koreanName)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const backToDestination = () => {
    if (!detailPlace) return;
    setNotFound(false);
    setDetailSpot(null);
    setDetailService(null);
    window.history.pushState({}, '', `/destination/${detailPlace.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const backToMap = () => {
    setNotFound(false);
    setShowPlanner(false);
    setShowDeals(false);
    setDetailDealId(null);
    setDetailSpot(null);
    setDetailService(null);
    setDetailPlaceId(null);
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openService = (service: ServiceKind, placeId = detailPlace?.id || mapPlaceId) => {
    setNotFound(false);
    setShowPlanner(false);
    setShowDeals(false);
    setDetailDealId(null);
    setDetailPlaceId(placeId);
    setMapPlaceId(placeId);
    setDetailSpot(null);
    setDetailService(service);
    window.history.pushState({}, '', `/destination/${placeId}/service/${service}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openPlanner = () => {
    setNotFound(false);
    setShowPlanner(true);
    setShowDeals(false);
    setDetailDealId(null);
    setDetailPlaceId(null);
    setDetailSpot(null);
    setDetailService(null);
    window.history.pushState({}, '', '/planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const closePlanner = () => {
    setNotFound(false);
    setShowPlanner(false);
    setShowDeals(false);
    setDetailDealId(null);
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  React.useEffect(() => {
    const syncRoute = () => {
      const route = readTravelRoute();
      const pathname = window.location.pathname.replace(/\/$/, '');
      setNotFound(!isSupportedTravelPath(window.location.pathname));
      setShowPlanner(pathname === '/planner');
      setShowDeals(pathname === '/deals');
      setDetailDealId(readTravelDealId());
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
      <a className="brand" href="/#home" aria-label="KABOCHA trang chủ"><span className="brand-mark">K</span><span>KABOCHA</span></a>
      <button className="menu-toggle" type="button" onClick={() => setMenuOpen((isOpen) => !isOpen)} aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'} aria-expanded={menuOpen} aria-controls="primary-navigation">☰</button>
      <nav id="primary-navigation" className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <a href="/#featured-destinations" onClick={() => setMenuOpen(false)}>{t('nav.destinations')}</a><a href="/#map" onClick={() => setMenuOpen(false)}>{t('nav.map')}</a><a href="/deals" onClick={(event) => { event.preventDefault(); setMenuOpen(false); openDeals(); }}>{t('nav.deals')}</a><a href="/#experiences" onClick={() => setMenuOpen(false)}>{t('nav.experiences')}</a><a href="/#culture" onClick={() => setMenuOpen(false)}>{t('nav.culture')}</a><a href="/planner" onClick={(event) => { event.preventDefault(); setMenuOpen(false); openPlanner(); }}>{t('nav.planner')}</a>
      </nav>
      <label className="language-picker notranslate" translate="no" aria-label={t('language.select')}><span aria-hidden="true">🌐</span><select value={language} onChange={(event) => setLanguage(event.target.value as typeof language)} aria-label={t('language.select')}>{supportedLanguages.map((option) => <option value={option.code} key={option.code}>{option.flag} {option.name}</option>)}</select></label>
      <a className="nav-cta" href="/deals" onClick={(event) => { event.preventDefault(); openDeals(); }}>{t('nav.explorePackages')} <span>↗</span></a>
    </header>

    <main id="home">
      {notFound ? <NotFoundPage onGoHome={backToMap}/> : showPlanner ? <TripPlannerPage places={destinations.filter((place) => selected.includes(place.id) || budgetItineraryStops.some((stop) => stop.destinationId === place.id) || hotelBookings.some((hotel) => hotel.destinationId === place.id) || importedDealStops.some((stop) => findTravelDeal(stop.packageId)?.destinationId === place.id))} budgetStops={budgetItineraryStops} hotelBookings={hotelBookings} importedDealStops={importedDealStops} importedDealStorageError={importedDealStorageError} sharedCityPlans={Object.values(sharedItinerary.state.cityPlans)} onClearSharedCityItinerary={clearSharedCityItinerary} onUpdateImportedDealStop={(id, schedule) => setImportedDealStops((current) => updateImportedDealStop(current, id, schedule))} onRemoveImportedDealStop={(id) => setImportedDealStops((current) => removeImportedDealStop(current, id))} onRemoveHotel={(id) => setHotelBookings((current) => current.filter((item) => item.id !== id))} onRemoveBudgetStop={(stop) => setBudgetItineraryStops((current) => current.filter((item) => !(item.destinationId === stop.destinationId && item.koreanName === stop.koreanName)))} onBack={closePlanner} onRemoveCity={removeCityFromItinerary} onAddCity={(id) => setSelected((current) => current.includes(id) ? current : [...current, id])} onOpen={openDestination}/> : detailDeal ? <TravelDealDetailPage deal={detailDeal} favorites={dealFavorites} importedPackageIds={Array.from(new Set(importedDealStops.map((stop) => stop.packageId)))} onToggleFavorite={toggleDealFavorite} onAddToPlanner={addTravelDealToPlanner} onOpenPlanner={openPlanner} onBack={backToDeals} storageError={dealFavoritesStorageError || importedDealStorageError}/> : showDeals ? <TravelDealsCatalogPage favorites={dealFavorites} onToggleFavorite={toggleDealFavorite} onOpenDeal={openTravelDeal} onBack={backToMap} storageError={dealFavoritesStorageError}/> : detailService && detailPlace && detailGuide ? <ServiceDetailPage service={detailService} destination={detailPlace} guide={detailGuide} budgetLevel={budgetLevel} onBudgetChange={setBudgetLevel} customBudget={customBudgetAmount} onCustomBudgetChange={setCustomBudgetAmount} onBack={backToDestination} onOpenSpot={openSpot} budgetStops={budgetItineraryStops} onAddBudgetStop={addBudgetStop} onAddHotelBooking={addHotelBooking}/> : detailSpot && detailPlace ? <section className="place-detail-page spot-overview" aria-live="polite">
        <button className="place-detail-back" onClick={backToDestination}>← Quay lại {detailPlace.name}</button>
        <div className="spot-detail-cover" style={{ backgroundImage: `${spotMood(detailSpot)},url("${spotCoverImage(detailSpot, detailPlace)}")` }}>
          <span className="place-detail-region">{detailPlace.name} · {detailSpot.koreanName}</span>
          <h1>{detailSpot.name}</h1>
          <p>{detailSpot.description}</p>
        </div>
        <ServiceNavigation place={detailPlace} onOpen={(service) => openService(service, detailPlace.id)}/>
        <div className="spot-detail-body"><span className="place-info-icon">📍</span><p className="section-kicker">ĐIỂM ĐẾN GỢI Ý <span>✳</span></p><h2>{detailSpot.name} <span>{detailSpot.nameKR || detailSpot.koreanName}</span></h2><p>{detailSpot.description}</p><p>Hãy kiểm tra giờ hoạt động và cách di chuyển trước chuyến đi. Bạn có thể xem vị trí chính xác và các địa điểm lân cận trên bản đồ.</p><div className="spot-detail-actions"><a className="button-primary" href={getNaverMapUrl(detailSpot.nameKR || detailSpot.koreanName, detailSpot.addressKR || detailPlace.koreanName)} target="_blank" rel="noreferrer">지도 보기 · Xem trên Naver Map ↗</a><button className="place-detail-back" onClick={backToDestination}>Quay lại danh sách</button></div></div>
        {detailGuide && <SpotBudgetAnalysis spot={detailSpot} city={detailPlace.name} foods={detailGuide.localFood} level={budgetLevel} onLevelChange={setBudgetLevel}/>}
        {detailGuide && <LocalExperienceGuide destination={detailPlace} guide={detailGuide} spot={detailSpot}/>}
        <div className="place-next"><div><p className="section-kicker">CÒN GÌ Ở {detailPlace.name.toUpperCase()}?</p><h2>Khám phá thêm</h2></div><div>{allNearbyPlaces(detailPlace.id).filter((spot) => spot.koreanName !== detailSpot.koreanName).slice(0, 4).map((spot) => <button key={spot.koreanName} onClick={() => openSpot(spot)}>{spot.name} ↗</button>)}</div></div>
      </section> : detailPlace && detailGuide ? <section className="place-detail-page place-overview" aria-live="polite">
        <button className="place-detail-back" onClick={backToMap}>← Quay lại bản đồ</button>
        <div className="place-detail-cover" style={{ backgroundImage: `${destinationMood(detailPlace)},url("${activeRegionPhoto?.url || detailPlace.imageUrl}")` }}>
          <span className="place-detail-region">{detailPlace.region} · {detailPlace.category}</span>
          <h1>{detailPlace.emoji} {detailPlace.name}</h1>
          <p>{detailPlace.koreanName} · {detailPlace.days}. {detailPlace.description}</p>
          {activeRegionPhoto && <a className="region-image-credit place-cover-credit" href={activeRegionPhoto.sourceUrl} target="_blank" rel="noreferrer" title={`Ảnh: ${activeRegionPhoto.credit} · ${activeRegionPhoto.license}`}>Ảnh: {activeRegionPhoto.credit} · {activeRegionPhoto.license}</a>}
        </div>
        <TripStylePicker city={detailPlace.name} selected={tripStyle} onSelect={setTripStyle} places={styledNearbyPlaces} customBudget={customBudgetAmount}/>
        <ServiceNavigation place={detailPlace} onOpen={(service) => openService(service, detailPlace.id)}/>
        <section className="destination-facts" aria-label={`Thông tin du lịch ${detailPlace.name}`}>
          <article><p className="section-kicker">ĐỊA CHỈ</p><h2>Tìm vị trí trên bản đồ</h2><p>Chưa có địa chỉ đường phố cụ thể trong cẩm nang. Mở tìm kiếm bản đồ để xác nhận vị trí và thông tin hiện hành.</p><a href={getNaverMapUrl(detailPlace.nameKR || detailPlace.koreanName, detailPlace.addressKR || detailPlace.koreanName)} target="_blank" rel="noreferrer">Tìm trên Naver Maps ↗</a></article>
          <article><p className="section-kicker">DI CHUYỂN</p><h2>Gợi ý đi lại</h2><p>{detailGuide.transit}</p><small>Thông tin cẩm nang; hãy kiểm tra tuyến chạy và giờ hoạt động trước khi khởi hành.</small></article>
          <article><p className="section-kicker">THỜI LƯỢNG GỢI Ý</p><h2>{detailPlace.days}</h2><p>Thời gian tham khảo theo cẩm nang, có thể thay đổi theo tốc độ và sở thích của bạn.</p></article>
          <article><p className="section-kicker">NGÂN SÁCH THAM KHẢO</p><h2>₩70.000–250.000+</h2><p>Khung dự toán do KABOCHA biên soạn mỗi người/ngày; không phải báo giá hiện tại, chưa gồm vé máy bay và chặng liên tỉnh.</p><button type="button" onClick={() => openService('budget', detailPlace.id)}>Mở công cụ ngân sách ↗</button></article>
          <div className="destination-facts-attractions"><div><p className="section-kicker">ĐIỂM THAM QUAN GỢI Ý</p><h2>Gần {detailPlace.name}</h2></div><div>{destinationHighlights.map((spot) => <button type="button" key={spot.koreanName} onClick={() => openSpot(spot)}>{spot.name} ↗</button>)}</div></div>
        </section>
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
              <div className="budget-plan-result"><div><span className="budget-result-label">GỢI Ý CHO {detailPlace.name.toUpperCase()}</span><strong>{activeBudgetTotal ? formatKrw(activeBudgetTotal) : 'Chưa nhập ngân sách'}{activeBudgetTotal && <small> / người / ngày</small>}</strong></div><p>{budgetOptions[activeBudgetLevel].description}</p>{activeBudgetTotal ? <BudgetBreakdown total={activeBudgetTotal} level={activeBudgetLevel}/> : <p className="budget-empty-hint">Nhập tổng ngân sách phía trên để xem tiền dự kiến cho từng khoản.</p>}</div>
              <small className="budget-note">Gợi ý tự điều chỉnh theo tổng tiền bạn nhập. Chưa gồm vé máy bay quốc tế và chặng di chuyển liên tỉnh.</small>
            </section>
            <section className="budget-recommendations">
              <div className="budget-recommendations-heading"><p className="section-kicker">GỢI Ý THEO MỨC {budgetOptions[activeBudgetLevel].name.toUpperCase()}</p><h2>Ăn gì, đi đâu, mua sắm ở đâu?</h2><p>Nhập ngân sách phía trên để điều chỉnh dự toán và xem gợi ý phù hợp.</p></div>
              <div className="budget-recommendation-grid">
                <article className="budget-recommendation-card"><span className="budget-recommendation-icon">🍜</span><h3>Ăn uống</h3><p>{activeBudgetLevel === 0 ? 'Món bình dân, dễ tìm ở chợ và quán địa phương.' : activeBudgetLevel === 1 ? 'Đặc sản tiêu biểu để thử tại quán được yêu thích.' : 'Món đặc sắc cho một bữa ăn trải nghiệm.'}</p><a className="budget-venue-link" href={naverSearch(budgetVenues?.food.nameKR || budgetVenues?.food.query || `${detailPlace.koreanName} 맛집`, budgetVenues?.food.addressKR || detailPlace.koreanName)} target="_blank" rel="noreferrer"><strong>{budgetVenues?.food.name}</strong><small>{budgetVenues?.food.description || getBudgetFood(detailGuide.localFood, activeBudgetLevel)[0]}</small><span>Xem địa chỉ trên bản đồ ↗</span></a></article>
                <article className="budget-recommendation-card"><span className="budget-recommendation-icon">📍</span><h3>Tham quan</h3><p>{activeBudgetLevel === 0 ? 'Công viên, chợ và lối dạo bộ dễ kết hợp trong ngày.' : activeBudgetLevel === 1 ? 'Điểm văn hóa và trải nghiệm tiêu biểu của thành phố.' : 'Trải nghiệm nổi bật, điểm ngắm cảnh và hoạt động đặc biệt.'}</p><div className="budget-suggestion-links">{getBudgetPlaces(detailPlace.id, activeBudgetLevel).map((spot) => <button key={spot.koreanName} onClick={() => openSpot(spot)}>{spot.name} <span>↗</span></button>)}</div></article>
                <article className="budget-recommendation-card"><span className="budget-recommendation-icon">🛍️</span><h3>Mua sắm</h3><p>{shoppingOptions[activeBudgetLevel].description}</p><a className="budget-venue-link" href={naverSearch(budgetVenues?.shopping.nameKR || budgetVenues?.shopping.query || shoppingOptions[activeBudgetLevel].query, budgetVenues?.shopping.addressKR || detailPlace.koreanName)} target="_blank" rel="noreferrer"><strong>{budgetVenues?.shopping.name || shoppingOptions[activeBudgetLevel].label}</strong><small>{budgetVenues?.shopping.description || `Gợi ý mua sắm ${budgetOptions[activeBudgetLevel].name.toLowerCase()} tại ${detailPlace.name}.`}</small><span>Xem vị trí trên bản đồ ↗</span></a></article>
              </div>
              {budgetExperience && <div className="budget-experience"><div className="budget-experience-heading"><span>✳ TRẢI NGHIỆM MỨC {budgetOptions[activeBudgetLevel].name.toUpperCase()}</span><h3>{budgetExperience.title}</h3><p>{budgetExperience.summary}</p></div><div className="experience-steps">{budgetExperience.steps.map((step, index) => <div className="experience-step" key={step}><span>{String(index + 1).padStart(2, '0')}</span><p>{step}</p></div>)}</div><div className="experience-style"><b>Phong cách:</b> {budgetExperience.style}</div></div>}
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
          <div className="eyebrow"><span className="eyebrow-dot"/>{t('home.eyebrow')} <span className="hangul notranslate" translate="no">여행 시작!</span></div>
          <h1>{t('home.titleFirst')}<br/><span>{t('home.titleSecond')}</span></h1>
          <p>{t('home.subtitle')}</p>
          <div className="map-hero-actions">
            <a className="map-hero-primary" href="#featured-destinations">{t('home.exploreDestinations')} <span>↗</span></a>
            <a className="map-hero-secondary" href="#map-explorer">{t('home.chooseOnMap')} ↓</a>
          </div>
        </div>
        <div className="map-explorer" id="map-explorer">
          <div className="map-stage" aria-label="Bản đồ các điểm đến tại Hàn Quốc" onMouseLeave={() => setMapHoverPlaceId(null)}>
            <div className="map-stage-grid"/>
            <img className="hero-korea-shape" src="/korea-travel-map.jpg" alt="Bản đồ Hàn Quốc, có nhãn EAST SEA và Yellow Sea" />
            {mapDestinations.map((place) => <MapLocation key={place.id} place={place} active={mapPlaceId === place.id} onHover={() => { setMapPlaceId(place.id); setMapHoverPlaceId(place.id); }} onClick={() => openDestination(place.id)}/>)}
            <span className="hero-map-flower flower-a">✿</span><span className="hero-map-flower flower-b">✦</span><span className="hero-map-compass">N<br/>✳</span>
            {mapHoverPlace && <article className={`map-hover-card${parseFloat(mapCoordinates[mapHoverPlace.id].left) > 42 ? ' left-of-pin' : ' right-of-pin'}${parseFloat(mapCoordinates[mapHoverPlace.id].top) > 68 ? ' above-pin' : ' below-pin'}`} style={{ left: mapCoordinates[mapHoverPlace.id].left, top: mapCoordinates[mapHoverPlace.id].top }} aria-live="polite"><img src={mapHoverPlace.imageUrl} alt={mapHoverPlace.name}/><div><span>{mapHoverPlace.region} · {mapHoverPlace.category}</span><h2>{mapHoverPlace.name} <small className="notranslate" translate="no">{mapHoverPlace.koreanName}</small></h2><p>{mapHoverPlace.description}</p><button onClick={() => openDestination(mapHoverPlace.id)}>Khám phá {mapHoverPlace.name} ↗</button></div></article>}
          </div>
        </div>
      </section>

      <section className="featured-destinations" id="featured-destinations" aria-labelledby="featured-destinations-title">
        <div className="featured-destinations-inner">
          <div className="featured-destinations-heading">
            <div><p className="section-kicker">BA ĐIỂM ĐẾN, BA SẮC THÁI <span>✳</span></p><h2 id="featured-destinations-title">{t('home.featuredTitle')}</h2></div>
            <p>Tìm cảm hứng cho hành trình tiếp theo — mỗi thành phố đều có nhịp điệu riêng để bạn khám phá.</p>
          </div>
          <div className="featured-destinations-grid">
            {featuredDestinations.map((place) => <article className="featured-destination-card" key={place.id}>
              <button className={selected.includes(place.id) ? 'featured-save saved' : 'featured-save'} type="button" onClick={() => toggle(place.id)} aria-label={selected.includes(place.id) ? `Bỏ lưu ${place.name}` : `Lưu ${place.name}`} aria-pressed={selected.includes(place.id)}>{selected.includes(place.id) ? '♥' : '♡'}</button>
              <button className="featured-destination-image" type="button" onClick={() => openDestination(place.id)} aria-label={`Khám phá ${place.name}`}>
                <img src={place.imageUrl} alt="" loading="lazy" decoding="async"/>
                <span>{place.emoji}</span>
              </button>
              <div className="featured-destination-content">
                <p className="featured-destination-meta">{place.region} <span>·</span> {place.category} <span>·</span> {place.days}</p>
                <h3>{place.name} <span className="notranslate" translate="no">{place.koreanName}</span></h3>
                <p className="featured-destination-description">{place.description}</p>
                <button className="featured-destination-link" type="button" onClick={() => openDestination(place.id)}>Mở cẩm nang <span>↗</span></button>
              </div>
            </article>)}
          </div>
        </div>
      </section>

      <TravelDealsHomeSection favorites={dealFavorites} onOpenDeals={openDeals} onOpenDeal={openTravelDeal} onToggleFavorite={toggleDealFavorite}/>

      <section className="intro-strip"><div><span className="strip-icon">✳</span><span>ĐI ĐÂU CŨNG ĐƯỢC, MIỄN LÀ ĐI CÙNG NHAU</span></div><div className="strip-items"><span className="notranslate" translate="no">맛있는 여행 <b>·</b></span><span>NHỮNG NGÀY ĐÁNG NHỚ <b>·</b></span><span className="notranslate" translate="no">다시 만나요</span></div></section>

      <section className="home-experiences section-wrap" id="experiences">
        <div className="home-experiences-heading"><div><p className="section-kicker">CHIA SẺ TỪ NHỮNG CHUYẾN ĐI <span>✳</span></p><h2>Kinh nghiệm du lịch</h2><p>Chọn thành phố để xem mẹo tham khảo và chia sẻ trải nghiệm của bạn.</p></div><label>Thành phố<select value={reviewPlaceId} onChange={(event) => setReviewPlaceId(Number(event.target.value))}>{destinations.filter((place) => travelGuides[place.id]).map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}</select></label></div>
        {travelGuides[reviewPlaceId] && <TravelerExperiences key={`home-review-${reviewPlaceId}`} destination={destinations.find((place) => place.id === reviewPlaceId) || destinations[0]} shared/>}
      </section>

      <section className="culture-section culture-overview" id="culture">
        <div className="culture-inner culture-overview-inner">
          <div className="culture-heading"><div><p className="section-kicker">CHẠM VÀO NHỊP SỐNG HÀN QUỐC <span>✳</span></p><h2>Văn hoá Hàn Quốc<br/><em>đang chờ bạn trải nghiệm.</em></h2><p>Hanbok, trà đạo, ẩm thực, templestay và nhiều hoạt động thú vị khác tại {mapPlace.name}.</p><button className="culture-explore-button" onClick={() => openService('culture', mapPlace.id)}>Khám phá trải nghiệm văn hoá <span>↗</span></button></div><span className="culture-seal notranslate" translate="no">문화<br/>여행</span></div>
        </div>
      </section>

      <section className="planner-section" id="planner"><div className="planner-inner"><span className="planner-stamp">KABOCHA<br/>TRIP<br/>✈</span><div><p className="section-kicker">YOUR LITTLE KOREA TRIP <span>✳</span></p><h2>{selected.length ? 'Lịch trình trong mơ' : 'Gom điểm đến,'}<br/><em>{selected.length ? 'đang thành hình!' : 'lên đường thôi!'}</em></h2><p>{selected.length ? `Bạn đã chọn ${selected.length} điểm đến. Thêm hoặc bỏ chọn điểm đến để tùy chỉnh chuyến đi nhé.` : 'Chạm trái tim ở những nơi bạn thích — KABOCHA sẽ giữ chúng lại cho chuyến đi sắp tới.'}</p></div><button className="planner-cta" onClick={openPlanner}>{selected.length ? `${selected.length} điểm đã lưu` : 'Mở lịch trình của tôi'} <span>↗</span></button></div>{selected.length > 0 && <div className="saved-places">{destinations.filter((place) => selected.includes(place.id)).map((place) => <span key={place.id}>{place.emoji} {place.name}<button onClick={() => toggle(place.id)} aria-label={`Bỏ ${place.name}`}>×</button></span>)}</div>}</section>
      </>}
    </main>
    <div id="google_translate_element" aria-hidden="true" />
    <footer className="footer"><a className="brand" href="/#home"><span className="brand-mark">K</span><span>KABOCHA</span></a><span>Đi để gặp những điều mình thương. <b className="notranslate" translate="no">사랑해, 한국!</b></span><a href="#home" className="back-top">Lên đầu trang ↑</a><small>© 2026 KABOCHA · MADE WITH ♡</small></footer>
  </div>;
};

export default HomePage;
