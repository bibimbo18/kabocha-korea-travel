import React, { FormEvent, useEffect, useState } from 'react';
import destinations, { Destination } from '../data/destinations';
import { TravelGuide } from '../data/travelGuides';
import { NearbyPlace } from '../data/nearbyPlaces';
import TravelStyleDetails from './TravelStyleDetails';
import { getNaverMapUrl } from '../utils/naverMaps';
import { formatKRW } from '../utils/currency';
import { ServiceKind, TripStyleKey, BudgetItineraryStop, HotelBooking, BudgetExpense, ItineraryPlan } from '../types';
import { localDateInput } from '../utils/storage';
import { tripStyleOptions, tripStyleExperiences } from '../data/tripStyleCatalog';
import { RegionImage } from './RegionImage';
import { googleDirections, googleRouteDirections, getBudgetBreakdown, formatKrw, getBudgetPlaces, naverSearch } from '../utils/travelHelpers';
import { expenseCategories, expenseKinds, readBudgetTrackerResult, validateExpenseDraft, ExpenseDraft, ExpenseErrors, calculateBudgetSummary, removeBudgetExpense, upsertBudgetExpense, writeBudgetTracker } from '../utils/budgetTracker';
import { getTravelDayCount, moveItineraryStop, reconcileItineraryStops, validateItineraryStopDate, validateTravelDateRange } from '../utils/itinerary';
import { getDealStop } from '../utils/travelDeals';
import { ImportedDealStop } from '../types/travelDeals';
import { findTravelDeal } from '../data/travelDeals';
import { readSharedItineraryResult, saveSharedPlannerPlan, SharedCityItinerary, subscribeToSharedItinerary } from '../utils/sharedItinerary';
import { useLanguage } from '../i18n/LanguageContext';

export const TripStylePicker: React.FC<{ city: string; selected: TripStyleKey; onSelect: (style: TripStyleKey) => void; places: NearbyPlace[]; customBudget: string }> = ({ city, selected, onSelect, places, customBudget }) => {
  const activeStyle = tripStyleOptions.find((style) => style.key === selected) || tripStyleOptions[0];
  return <section className="trip-style-picker" aria-label={`Chọn phong cách chuyến đi ở ${city}`}>
    <div className="trip-style-heading"><div><p className="section-kicker">LỊCH TRÌNH THEO GU CỦA BẠN</p><h2>Phong cách chuyến đi</h2><p>Chọn một kiểu khám phá, các địa điểm bên dưới sẽ được gợi ý theo sở thích.</p></div><span>{activeStyle.icon}</span></div>
    <div className="trip-style-options" role="group" aria-label="Phong cách chuyến đi">{tripStyleOptions.map((style) => <button type="button" key={style.key} className={selected === style.key ? 'trip-style-option active' : 'trip-style-option'} onClick={() => onSelect(style.key)} aria-pressed={selected === style.key}><span>{style.icon}</span>{style.label}</button>)}</div>
    <div className="trip-style-summary"><p>{activeStyle.description}</p><span>{selected === 'all' ? `${places.length} địa điểm` : `Đã chọn ${places.length} gợi ý`}</span></div>
    {selected !== 'all' && <div className="trip-style-experiences"><h3>Trải nghiệm hợp gu ở {city}</h3><div className="trip-style-experience-grid">{tripStyleExperiences[selected].map((experience) => <a key={experience.title} className="trip-style-experience" href={naverSearch(`${city} ${experience.query}`)} target="_blank" rel="noreferrer"><span>{experience.icon}</span><div><strong>{experience.title}</strong><p>{experience.detail}</p><small>Tìm địa điểm gần đây ↗</small></div></a>)}</div></div>}
    {selected !== 'all' && <TravelStyleDetails id={selected} city={city} customBudget={customBudget}/>}
  </section>;
};

export const ServiceNavigation: React.FC<{ place: Destination; onOpen: (service: ServiceKind) => void }> = ({ place, onOpen }) => {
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

export const TripPlannerPage: React.FC<{ places: Destination[]; budgetStops: BudgetItineraryStop[]; hotelBookings: HotelBooking[]; importedDealStops: ImportedDealStop[]; importedDealStorageError?: string; sharedCityPlans: SharedCityItinerary[]; onClearSharedCityItinerary: (cityId: number) => void; onUpdateImportedDealStop: (id: string, schedule: string) => void; onRemoveImportedDealStop: (id: string) => void; onRemoveHotel: (id: string) => void; onRemoveBudgetStop: (stop: BudgetItineraryStop) => void; onBack: () => void; onRemoveCity: (id: number) => void; onAddCity: (id: number) => void; onOpen: (id: number) => void }> = ({ places, budgetStops, hotelBookings, importedDealStops, importedDealStorageError, sharedCityPlans, onClearSharedCityItinerary, onUpdateImportedDealStop, onRemoveImportedDealStop, onRemoveHotel, onRemoveBudgetStop, onBack, onRemoveCity, onAddCity, onOpen }) => {
  const { t } = useLanguage();
  const [activeCityId, setActiveCityId] = useState<number | null>(null);
  const [newDestinationId, setNewDestinationId] = useState('');
  const [initialSharedState] = useState(readSharedItineraryResult);
  const [itineraryPlan, setItineraryPlan] = useState<ItineraryPlan>(initialSharedState.state.planner);
  const [planDirty, setPlanDirty] = useState(false);
  const [planStorageError, setPlanStorageError] = useState(initialSharedState.error ? 'Dữ liệu lịch trình đã lưu không đọc được. Thay đổi mới sẽ lưu lại lịch trình.' : '');
  useEffect(() => {
    const reconciled = reconcileItineraryStops(itineraryPlan, places.map((place) => place.id));
    if (reconciled !== itineraryPlan) {
      setItineraryPlan(reconciled);
      setPlanDirty(true);
    }
  }, [places, itineraryPlan]);
  useEffect(() => subscribeToSharedItinerary((result) => {
    setItineraryPlan((current) => JSON.stringify(current) === JSON.stringify(result.state.planner) ? current : result.state.planner);
    setPlanDirty(false);
    setPlanStorageError(result.error ? 'Dữ liệu lịch trình đã lưu không đọc được. Thay đổi mới sẽ lưu lại lịch trình.' : '');
  }), []);
  useEffect(() => {
    if (!planDirty) return;
    const result = saveSharedPlannerPlan(itineraryPlan);
    setPlanStorageError(result.saved ? '' : 'Không thể lưu lịch trình vào bộ nhớ thiết bị.');
  }, [itineraryPlan, planDirty]);
  const dateErrors = validateTravelDateRange(itineraryPlan.startDate, itineraryPlan.endDate);
  const travelDays = getTravelDayCount(itineraryPlan.startDate, itineraryPlan.endDate);
  const availableDestinations = destinations.filter((place) => !places.some((saved) => saved.id === place.id));
  const placeById = new Map(places.map((place) => [place.id, place]));
  const orderedPlaces = [
    ...itineraryPlan.stops.flatMap((stop) => {
      const place = placeById.get(stop.destinationId);
      return place ? [place] : [];
    }),
    ...places.filter((place) => !itineraryPlan.stops.some((stop) => stop.destinationId === place.id)),
  ];
  const updateTravelDate = (field: 'startDate' | 'endDate', value: string) => {
    setPlanDirty(true);
    setItineraryPlan((current) => ({ ...current, [field]: value }));
  };
  const updateItineraryStop = (destinationId: number, patch: { date?: string; schedule?: string }) => {
    setPlanDirty(true);
    setItineraryPlan((current) => ({
      ...current,
      stops: current.stops.map((stop) => stop.destinationId === destinationId ? { ...stop, ...patch } : stop),
    }));
  };
  const handleAddDestination = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = Number(newDestinationId);
    if (!Number.isInteger(id) || !availableDestinations.some((place) => place.id === id)) return;
    setPlanDirty(true);
    onAddCity(id);
    setNewDestinationId('');
  };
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
        {typeof stop.estimatedCost === 'number' && <strong>Chi phí dự kiến: {formatKrw(stop.estimatedCost)}</strong>}
        <div className="planner-selection-actions"><a href={googleDirections(`${stop.name}, ${activePlace.name}, South Korea`)} target="_blank" rel="noreferrer">Chỉ đường ↗</a><button className="planner-remove-destination" onClick={() => onRemoveBudgetStop(stop)}>Bỏ lựa chọn</button></div>
      </article>)}</div>
    </section>;
    return <section className="trip-planner-page">
      <button className="place-detail-back" onClick={() => setActiveCityId(null)}>← Quay lại các thành phố</button>
      <div className="trip-planner-hero"><span>{activePlace.emoji}</span><p className="section-kicker">LỊCH TRÌNH THÀNH PHỐ</p><h1>{activePlace.name}</h1><p>{activePlace.description}</p><strong>{cityHotels.length + cityStops.length} lựa chọn đã lưu</strong></div>
      <div className="planner-city-detail-list">
        {cityHotels.length > 0 && <section className="planner-selection-group"><div className="planner-selection-group-heading"><h2>🏨 Khách sạn</h2><span>{cityHotels.length} lựa chọn</span></div><div className="planner-selection-group-items">{cityHotels.map((hotel) => <article className="planner-city-selection" key={hotel.id}><span>LƯU TRÚ · {hotel.checkIn} → {hotel.checkOut} · {hotel.nights} đêm</span><h3>{hotel.name}</h3><p>{formatKrw(hotel.nightlyRate)} / đêm × {hotel.nights} đêm · Tổng dự kiến {formatKrw(hotel.totalCost)}</p><div className="planner-selection-actions"><a href={googleDirections(`${hotel.name}, ${hotel.destinationName}`)} target="_blank" rel="noreferrer">Chỉ đường ↗</a><button className="planner-remove-destination" onClick={() => onRemoveHotel(hotel.id)}>Xoá</button></div></article>)}</div></section>}
        {renderStopGroup('Ăn uống', '🍜', foodStops)}
        {renderStopGroup('Tham quan', '📍', sightseeingStops)}
        {renderStopGroup('Mua sắm', '🛍️', shoppingStops)}
        {renderStopGroup('Khác', '✨', otherStops)}
        {!cityHotels.length && !cityStops.length && <div className="trip-planner-empty"><span>♡</span><h2>Chưa có lựa chọn riêng ở {activePlace.name}</h2><p>Thêm khách sạn, món ăn hoặc điểm tham quan từ trang thành phố để chúng xuất hiện ở đây.</p></div>}
      </div>
    </section>;
  }
  return <section className="trip-planner-page">
    <button className="place-detail-back" onClick={onBack}>← {t('planner.backExplore')}</button>
    <div className="trip-planner-hero"><span>✈</span><p className="section-kicker">KABOCHA · {t('nav.planner')}</p><h1>{t('planner.title')}</h1><p>{t('planner.emptyMessage')}</p><strong>{places.length} · {t('nav.destinations')}</strong></div>
    <section className="planner-date-range" aria-labelledby="planner-date-range-title">
      <div><p className="section-kicker">{t('planner.tripDates')}</p><h2 id="planner-date-range-title">{t('planner.chooseDeparture')}</h2><p>{t('planner.dateHint')}</p></div>
      <div className="planner-date-inputs">
        <label htmlFor="planner-start-date">{t('planner.departure')}<input id="planner-start-date" type="date" value={itineraryPlan.startDate} onChange={(event) => updateTravelDate('startDate', event.target.value)}/></label>
        <label htmlFor="planner-end-date">{t('planner.returnDate')}<input id="planner-end-date" type="date" min={itineraryPlan.startDate || undefined} value={itineraryPlan.endDate} onChange={(event) => updateTravelDate('endDate', event.target.value)}/></label>
      </div>
      {dateErrors.startDate && <p className="planner-validation-error" role="alert">{dateErrors.startDate}</p>}
      {dateErrors.endDate && <p className="planner-validation-error" role="alert">{dateErrors.endDate}</p>}
      {planStorageError && <p className="planner-validation-error" role="alert">{planStorageError}</p>}
    </section>
    {importedDealStops.length > 0 && <section className="planner-imported-deals" aria-labelledby="planner-imported-deals-title">
      <div className="planner-imported-deals-heading"><div><p className="section-kicker">KABOCHA TRAVEL DEALS</p><h2 id="planner-imported-deals-title">Điểm dừng từ gói lịch trình</h2></div><span>{importedDealStops.length} mục</span></div>
      <p className="planner-imported-deals-note">Lịch trình số gợi ý; các mục này có thể chỉnh sửa hoặc xóa riêng. Thời điểm và thời lượng không phải lịch vận hành được xác nhận.</p>
      {importedDealStorageError && <p className="planner-validation-error" role="alert">{importedDealStorageError}</p>}
      <div className="planner-imported-deal-list">{importedDealStops.map((importedStop) => {
        const stop = getDealStop(importedStop);
        if (!stop) return null;
        const packageTitle = findTravelDeal(importedStop.packageId)?.title;
        return <article className="planner-imported-deal-stop" key={importedStop.id}>
          <div><span>{`NGÀY ${importedStop.day} · ${importedStop.schedule}`}</span><h3>{stop.placeName}</h3><p>{stop.description}</p><small>{stop.duration} · thời gian di chuyển chưa được xác minh</small><a href={stop.mapUrl} target="_blank" rel="noreferrer">Mở vị trí trên bản đồ ↗</a></div>
          <label htmlFor={`deal-stop-schedule-${importedStop.id}`}>Lịch gợi ý<input id={`deal-stop-schedule-${importedStop.id}`} type="text" maxLength={500} value={importedStop.schedule} onChange={(event) => onUpdateImportedDealStop(importedStop.id, event.target.value)}/></label>
          <button type="button" className="planner-remove-destination" onClick={() => onRemoveImportedDealStop(importedStop.id)} aria-label={`Xóa ${stop.placeName} khỏi lịch trình`}>Xóa điểm dừng</button>
          {packageTitle && <span className="planner-imported-deal-package">{packageTitle}</span>}
        </article>;
      })}</div>
    </section>}
    <BudgetExpenseTracker travelDays={travelDays}/>
    <form className="planner-add-destination-form" onSubmit={handleAddDestination}>
      <label htmlFor="planner-add-destination">{t('planner.addCity')}<select id="planner-add-destination" value={newDestinationId} onChange={(event) => setNewDestinationId(event.target.value)} disabled={!availableDestinations.length}>
        <option value="">{t('planner.chooseCity')}</option>
        {availableDestinations.map((place) => <option key={place.id} value={place.id}>{place.name} · {place.region}</option>)}
      </select></label>
      <button type="submit" className="button-primary" disabled={!newDestinationId}>{t('planner.addButton')} <span>＋</span></button>
      {!availableDestinations.length && <p role="status">Tất cả điểm đến hiện có đã được thêm.</p>}
    </form>
    {orderedPlaces.length ? <div className="trip-planner-list">{orderedPlaces.map((place, index) => {
      const stop = itineraryPlan.stops.find((item) => item.destinationId === place.id);
      const previousPlace = index > 0 ? orderedPlaces[index - 1] : null;
      const savedCount = budgetStops.filter((stop) => stop.destinationId === place.id).length + hotelBookings.filter((hotel) => hotel.destinationId === place.id).length;
      return <article className="trip-planner-card" key={place.id}>
        <div className="trip-planner-photo"><RegionImage place={place} alt={place.name}/></div>
        <div className="trip-planner-card-copy">
          <span>ĐIỂM DỪNG {String(index + 1).padStart(2, '0')} · {place.days} gợi ý</span>
          <h2>{place.emoji} {place.name} <small>{place.koreanName}</small></h2>
          <p>{place.description}</p>
          {previousPlace && <p className="planner-route-note">Thời gian chặng chưa có dữ liệu định tuyến đáng tin cậy. <a href={googleRouteDirections(previousPlace.name, place.name)} target="_blank" rel="noreferrer">Kiểm tra tuyến và thời gian hiện tại trên Google Maps ↗</a></p>}
          <div className="planner-stop-fields">
            <label htmlFor={`planner-stop-date-${place.id}`}>Ngày tại {place.name}<input id={`planner-stop-date-${place.id}`} type="date" min={itineraryPlan.startDate || undefined} max={itineraryPlan.endDate || undefined} value={stop?.date || ''} onChange={(event) => updateItineraryStop(place.id, { date: event.target.value })}/></label>
            <label htmlFor={`planner-stop-schedule-${place.id}`}>Lịch trong ngày<textarea id={`planner-stop-schedule-${place.id}`} maxLength={2000} rows={3} value={stop?.schedule || ''} onChange={(event) => updateItineraryStop(place.id, { schedule: event.target.value })} placeholder="Ví dụ: Sáng tham quan · trưa ăn gần đây · chiều nghỉ ngơi"/></label>
          </div>
          {stop && validateItineraryStopDate(stop.date, itineraryPlan.startDate, itineraryPlan.endDate) && <p className="planner-validation-error" role="alert">{validateItineraryStopDate(stop.date, itineraryPlan.startDate, itineraryPlan.endDate)}</p>}
          <div className="planner-card-actions">
            <button type="button" className="planner-open-destination" onClick={() => setActiveCityId(place.id)}>Mở lịch trình {place.name} · {savedCount} mục ↗</button>
            <button type="button" className="planner-open-destination" onClick={() => onOpen(place.id)}>Mở hướng dẫn thành phố</button>
            <button type="button" className="planner-order-button" onClick={() => { setPlanDirty(true); setItineraryPlan((current) => ({ ...current, stops: moveItineraryStop(current.stops, place.id, -1) })); }} disabled={index === 0} aria-label={`Đưa ${place.name} lên trước`}>↑</button>
            <button type="button" className="planner-order-button" onClick={() => { setPlanDirty(true); setItineraryPlan((current) => ({ ...current, stops: moveItineraryStop(current.stops, place.id, 1) })); }} disabled={index === orderedPlaces.length - 1} aria-label={`Đưa ${place.name} xuống sau`}>↓</button>
            <button type="button" className="planner-remove-destination" onClick={() => { setPlanDirty(true); onRemoveCity(place.id); }}>Bỏ thành phố khỏi lịch trình</button>
          </div>
        </div>
      </article>;
    })}</div> : <div className="trip-planner-empty"><span>♡</span><h2>{t('planner.emptyTitle')}</h2><p>{t('planner.emptyMessage')}</p><button className="button-primary" onClick={onBack}>{t('home.exploreDestinations')} <span>↗</span></button></div>}
    {sharedCityPlans.length > 0 && <section className="planner-shared-itineraries" aria-labelledby="planner-shared-itineraries-title">
      <div className="planner-imported-deals-heading"><div><p className="section-kicker">MY ITINERARY · ĐỒNG BỘ</p><h2 id="planner-shared-itineraries-title">Lịch trình chi tiết đã tạo</h2></div><span>{sharedCityPlans.length} lịch</span></div>
      <p className="planner-imported-deals-note">Lịch trình được lưu chung trên thiết bị này. Chỉnh sửa ngày và ghi chú tại các điểm dừng bên trên sẽ đồng bộ ngược lại với My Itinerary.</p>
      {sharedCityPlans.map((plan) => {
        const city = destinations.find((place) => place.id === plan.cityId);
        if (!city) return null;
        return <article className="planner-shared-city-plan" key={plan.cityId}>
          <header><div><span>{plan.days} ngày · {city.region}</span><h3>{city.emoji} {city.name}</h3></div>
            <button type="button" className="planner-remove-destination" onClick={() => onClearSharedCityItinerary(plan.cityId)}>Xóa lịch trình chi tiết</button>
          </header>
          {plan.itinerary.map((day, index) => {
            const destination = destinations.find((place) => place.id === day.destinationId);
            return <section className="planner-shared-day" key={`${plan.cityId}-${index}-${day.destinationId}`}>
              <h4>Ngày {index + 1} · {day.theme}{destination ? ` · ${destination.name}` : ''}</h4>
              <p>{day.intro}</p>
              {day.items.length > 0 && <ol>{day.items.map((item, itemIndex) => <li key={`${item.time}-${itemIndex}`}><time>{item.time}</time> <strong>{item.title}</strong><span> · {item.duration}</span><p>{item.detail}</p></li>)}</ol>}
            </section>;
          })}
        </article>;
      })}
    </section>}
  </section>;
};

export const BudgetExpenseTracker: React.FC<{ travelDays: number }> = ({ travelDays }) => {
  const [initialTracker] = useState(readBudgetTrackerResult);
  const [tracker, setTracker] = useState(initialTracker.tracker);
  const [trackerDirty, setTrackerDirty] = useState(false);
  const [draft, setDraft] = useState<ExpenseDraft>({ title: '', amount: '', category: 'food', kind: 'estimated', date: '' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<ExpenseErrors>({});
  const [travelerError, setTravelerError] = useState('');
  const [storageError, setStorageError] = useState(initialTracker.error ? 'Dữ liệu chi phí đã lưu không đọc được. Thay đổi mới sẽ lưu lại sổ chi phí.' : '');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!trackerDirty) return;
    setStorageError(writeBudgetTracker(tracker) ? '' : 'Không thể lưu chi phí vào bộ nhớ thiết bị.');
  }, [tracker, trackerDirty]);

  const summary = calculateBudgetSummary(tracker.expenses, tracker.travelerCount, travelDays);
  const updateDraft = <K extends keyof ExpenseDraft>(key: K, value: ExpenseDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setNotice('');
  };
  const submitExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateExpenseDraft(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const category = expenseCategories.find((item) => item.id === draft.category);
    const kind = expenseKinds.find((item) => item.id === draft.kind);
    if (!category || !kind) return;
    const expense: BudgetExpense = {
      id: editingId || globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: draft.title.trim(),
      amount: Number(draft.amount),
      category: category.id,
      kind: kind.id,
      date: draft.date,
    };
    setTrackerDirty(true);
    setTracker((current) => ({ ...current, expenses: upsertBudgetExpense(current.expenses, expense) }));
    setEditingId(null);
    setDraft({ title: '', amount: '', category: 'food', kind: 'estimated', date: '' });
    setErrors({});
    setNotice(editingId ? 'Đã cập nhật khoản chi.' : 'Đã thêm khoản chi.');
  };
  const editExpense = (expense: BudgetExpense) => {
    setEditingId(expense.id);
    setDraft({ title: expense.title, amount: String(expense.amount), category: expense.category, kind: expense.kind, date: expense.date });
    setErrors({});
    setNotice('');
  };
  const cancelEdit = () => {
    setEditingId(null);
    setDraft({ title: '', amount: '', category: 'food', kind: 'estimated', date: '' });
    setErrors({});
  };
  const updateTravelerCount = (value: string) => {
    const count = Number(value);
    if (!Number.isInteger(count) || count < 1 || count > 30) {
      setTravelerError('Số người đi phải từ 1 đến 30.');
      return;
    }
    setTravelerError('');
    setTrackerDirty(true);
    setTracker((current) => ({ ...current, travelerCount: count }));
  };

  return <section className="budget-tracker" aria-labelledby="budget-tracker-title">
    <div className="budget-tracker-heading">
      <div><p className="section-kicker">CHI PHÍ CHUYẾN ĐI</p><h2 id="budget-tracker-title">Theo dõi ngân sách</h2><p>Ghi riêng khoản dự kiến và số tiền thực chi. Đơn vị chính: KRW (₩).</p></div>
      <label htmlFor="budget-traveler-count">Số người đi<input id="budget-traveler-count" type="number" min="1" max="30" step="1" value={tracker.travelerCount} onChange={(event) => updateTravelerCount(event.target.value)} aria-invalid={Boolean(travelerError)}/></label>
    </div>
    {travelerError && <p className="budget-tracker-error" role="alert">{travelerError}</p>}
    <div className="budget-tracker-summary" aria-live="polite">
      <article><span>Tổng cộng</span><strong>{formatKRW(summary.total)}</strong></article>
      <article><span>Dự kiến</span><strong>{formatKRW(summary.estimatedTotal)}</strong></article>
      <article><span>Thực chi</span><strong>{formatKRW(summary.actualTotal)}</strong></article>
      <article><span>Trung bình / ngày</span><strong>{summary.dailyAverage === null ? 'Chọn ngày đi' : formatKRW(summary.dailyAverage)}</strong></article>
      <article><span>Mỗi người</span><strong>{formatKRW(summary.perPersonTotal)}</strong><small>{summary.perPersonDailyAverage === null ? 'Tổng / số người' : `${formatKRW(summary.perPersonDailyAverage)} / người / ngày`}</small></article>
    </div>
    <div className="budget-tracker-categories">{expenseCategories.map((category) => <div key={category.id}><span>{category.label}</span><strong>{formatKRW(summary.categoryTotals[category.id])}</strong></div>)}</div>
    <form className="budget-expense-form" onSubmit={submitExpense} noValidate>
      <label htmlFor="budget-expense-title">Khoản chi<input id="budget-expense-title" value={draft.title} maxLength={80} onChange={(event) => updateDraft('title', event.target.value)} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'budget-expense-title-error' : undefined} placeholder="Ví dụ: Vé tàu điện"/></label>
      {errors.title && <p id="budget-expense-title-error" className="budget-tracker-error" role="alert">{errors.title}</p>}
      <label htmlFor="budget-expense-amount">Số tiền (₩)<input id="budget-expense-amount" type="number" min="1" max="1000000000" step="1" inputMode="numeric" value={draft.amount} onChange={(event) => updateDraft('amount', event.target.value)} aria-invalid={Boolean(errors.amount)} aria-describedby={errors.amount ? 'budget-expense-amount-error' : undefined} placeholder="Ví dụ: 12000"/></label>
      {errors.amount && <p id="budget-expense-amount-error" className="budget-tracker-error" role="alert">{errors.amount}</p>}
      <label htmlFor="budget-expense-category">Nhóm chi phí<select id="budget-expense-category" value={draft.category} onChange={(event) => updateDraft('category', event.target.value)}>{expenseCategories.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}</select></label>
      <label htmlFor="budget-expense-kind">Loại khoản chi<select id="budget-expense-kind" value={draft.kind} onChange={(event) => updateDraft('kind', event.target.value)}>{expenseKinds.map((kind) => <option key={kind.id} value={kind.id}>{kind.label}</option>)}</select></label>
      <label htmlFor="budget-expense-date">Ngày chi<input id="budget-expense-date" type="date" value={draft.date} onChange={(event) => updateDraft('date', event.target.value)} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? 'budget-expense-date-error' : undefined}/></label>
      {errors.date && <p id="budget-expense-date-error" className="budget-tracker-error" role="alert">{errors.date}</p>}
      <div className="budget-expense-form-actions"><button type="submit" className="button-primary">{editingId ? 'Lưu thay đổi' : 'Thêm khoản chi'} <span>{editingId ? '✓' : '＋'}</span></button>{editingId && <button type="button" className="planner-remove-destination" onClick={cancelEdit}>Huỷ sửa</button>}</div>
    </form>
    {notice && <p className="budget-tracker-notice" role="status">{notice}</p>}
    {storageError && <p className="budget-tracker-error" role="alert">{storageError} Dữ liệu hiện chỉ còn trong phiên này.</p>}
    {tracker.expenses.length ? <div className="budget-expense-list">
      {tracker.expenses.map((expense) => <article className="budget-expense-item" key={expense.id}>
        <div><span>{expenseCategories.find((category) => category.id === expense.category)?.label} · {expenseKinds.find((kind) => kind.id === expense.kind)?.label}{expense.date ? ` · ${expense.date}` : ''}</span><h3>{expense.title}</h3></div>
        <strong>{formatKRW(expense.amount)}</strong>
        <div><button type="button" onClick={() => editExpense(expense)} aria-label={`Sửa ${expense.title}`}>Sửa</button><button type="button" onClick={() => { setTrackerDirty(true); setTracker((current) => ({ ...current, expenses: removeBudgetExpense(current.expenses, expense.id) })); setNotice(`Đã xoá ${expense.title}.`); }}>Xoá</button></div>
      </article>)}
    </div> : <div className="budget-expense-empty"><span aria-hidden="true">₩</span><p>Chưa có khoản chi nào. Thêm một khoản dự kiến hoặc thực chi để bắt đầu theo dõi.</p></div>}
  </section>;
};

export const BudgetTripChooser: React.FC<{ destination: Destination; guide: TravelGuide; level: number; total: number; budgetStops: BudgetItineraryStop[]; onOpenSpot: (spot: NearbyPlace) => void; onAddBudgetStop: (stop: BudgetItineraryStop) => void; onAddHotelBooking: (booking: HotelBooking) => void }> = ({ destination, guide, level, total, budgetStops, onOpenSpot, onAddBudgetStop, onAddHotelBooking }) => {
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
  ].map((group) => group.map((hotel) => ({ ...hotel, nameKR: hotel.query, addressKR: destination.koreanName })));
  // Keep the tier's recommendations visible even when the user's lodging
  // allocation is too small; mark over-budget choices unavailable below.
  const stayChoices = stayCandidates[level];
  const localMeals = guide.localFood;
  const foodByLevel = [
    [
      { name: localMeals[1] || 'Mì địa phương bình dân', cost: 8000, type: 'Món địa phương', query: `${destination.koreanName} ${localMeals[1] || '국수'} 가성비` },
      { name: 'Kimbap & bữa sáng nhanh', cost: 6000, type: 'Bữa sáng', query: `${destination.koreanName} 김밥 아침식사` },
      { name: 'Tteokbokki, eomuk & đồ ăn đường phố', cost: 7000, type: 'Ăn vặt', query: `${destination.koreanName} 떡볶이 어묵 분식` },
      { name: 'Suất ăn bình dân ở chợ truyền thống', cost: 9000, type: 'Chợ địa phương', query: `${destination.koreanName} 전통시장 백반` },
      { name: 'Cửa hàng tiện lợi · bữa nhẹ', cost: 5000, type: 'Tiết kiệm', query: `${destination.koreanName} 편의점 간편식` },
      { name: 'Americano & bánh ngọt nhỏ', cost: 6000, type: 'Cà phê', query: `${destination.koreanName} 저렴한 카페 아메리카노` },
    ],
    [
      { name: localMeals[0] || 'Đặc sản nổi tiếng của vùng', cost: 15000, type: 'Đặc sản địa phương', query: `${destination.koreanName} ${localMeals[0] || '현지 음식'} 맛집` },
      { name: localMeals[1] || 'Món ăn truyền thống địa phương', cost: 13000, type: 'Quán địa phương', query: `${destination.koreanName} ${localMeals[1] || '향토 음식'} 맛집` },
      { name: localMeals[2] || 'Món nướng địa phương', cost: 20000, type: 'Bữa ăn đầy đủ', query: `${destination.koreanName} ${localMeals[2] || '구이'} 식당` },
      { name: 'Thưởng thức nhiều món ở chợ', cost: 14000, type: 'Chợ · food tour tự túc', query: `${destination.koreanName} 전통시장 먹거리` },
      { name: 'Cà phê đặc sản & món tráng miệng', cost: 11000, type: 'Cà phê · tráng miệng', query: `${destination.koreanName} 로컬 카페 디저트` },
      { name: 'Bữa BBQ chia sẻ', cost: 24000, type: 'Trải nghiệm ẩm thực', query: `${destination.koreanName} 고기구이 맛집` },
    ],
    [
      { name: `Set đặc sản tại nhà hàng chọn lọc`, cost: 35000, type: 'Bữa ăn trải nghiệm', query: `${destination.koreanName} 프리미엄 향토음식 코스` },
      { name: 'BBQ Hàn Quốc chất lượng cao', cost: 45000, type: 'Thịt nướng', query: `${destination.koreanName} 한우 프리미엄 고기집` },
      { name: 'Hải sản theo mùa / sashimi', cost: 50000, type: 'Hải sản', query: `${destination.koreanName} 제철 해산물 코스` },
      { name: 'Hanjeongsik · bữa ăn nhiều món', cost: 55000, type: 'Ẩm thực truyền thống', query: `${destination.koreanName} 한정식` },
      { name: 'Brunch tại khách sạn hoặc nhà hàng', cost: 30000, type: 'Brunch', query: `${destination.koreanName} 호텔 브런치` },
      { name: 'Dessert & cà phê tại quán nổi tiếng', cost: 18000, type: 'Cà phê · dessert', query: `${destination.koreanName} 유명 카페 디저트` },
    ],
  ].map((group) => group.map((food) => ({ ...food, nameKR: food.query, addressKR: destination.koreanName })));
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
    <div className="budget-trip-heading"><div><p className="section-kicker">CHỌN TRẢI NGHIỆM TRONG NGÂN SÁCH</p><h3>{formatKRW(total)} sẽ đi vào những đâu?</h3></div><p>Chọn khách sạn, món ăn, điểm tham quan và mua sắm. Sau đó lưu cả kế hoạch một lần.{savedCount > 0 && ` Bạn đã có ${savedCount} lựa chọn ngân sách ở ${destination.name} trong lịch trình.`}</p></div>
    <section className="budget-choice-section"><div className="budget-choice-title"><h4>🏨 Khách sạn · chọn 1 · {['Tiết kiệm', 'Cân bằng', 'Thoải mái'][level]}</h4><span>Phần lưu trú: {formatKrw(allocation.stay)} / đêm</span></div><div className="budget-choice-grid">{stayChoices.map((hotel, index) => { const exceedsStay = hotel.rate > allocation.stay; return <article className={`budget-choice-card${hotelChoice === index ? ' selected' : ''}`} key={hotel.name}><img src={hotel.image} alt={hotel.name}/><div><b>{hotel.name}</b><span>{hotel.type} · ⭐ {hotel.rating} minh họa</span><strong>{formatKrw(hotel.rate)} / đêm · giá tham khảo</strong><a href={naverSearch(hotel.nameKR, hotel.addressKR)} target="_blank" rel="noreferrer">Tìm nơi lưu trú trên bản đồ ↗</a><button type="button" disabled={exceedsStay} onClick={() => setHotelChoice(hotelChoice === index ? null : index)}>{exceedsStay ? 'Vượt phần lưu trú' : hotelChoice === index ? '✓ Đã chọn' : 'Chọn khách sạn'}</button></div></article>; })}</div>{hotelChoice !== null && <div className="budget-date-fields"><label>Check-in<input type="date" min={localDateInput(0)} value={checkIn} onChange={(event) => setCheckIn(event.target.value)}/></label><label>Check-out<input type="date" min={checkIn} value={checkOut} onChange={(event) => setCheckOut(event.target.value)}/></label><strong>Tổng tiền phòng: {formatKrw(stayChoices[hotelChoice].rate * Math.max(1, Math.round((new Date(`${checkOut}T12:00:00`).getTime() - new Date(`${checkIn}T12:00:00`).getTime()) / 86400000)))}</strong></div>}</section>
    <section className="budget-choice-section"><div className="budget-choice-title"><h4>🍜 Ăn uống · {['Món bình dân', 'Đặc sản địa phương', 'Ẩm thực trải nghiệm'][level]} · chọn nhiều</h4><span>Đã chọn {formatKrw(selectedFoodCost)} / {formatKrw(allocation.food)}</span></div><div className="budget-choice-pills budget-food-choice-list">{foodChoices.length ? foodChoices.map((food) => { const chosen = foodChoicesSelected.includes(food.name); const tooExpensive = !chosen && selectedFoodCost + food.cost > allocation.food; return <div className="budget-food-choice" key={food.name}><button type="button" title={food.type} disabled={tooExpensive} className={chosen ? 'selected' : ''} onClick={() => toggleWithinBudget(food.name, foodChoicesSelected, setFoodChoicesSelected, food.cost, selectedFoodCost, allocation.food, 'ăn uống')}><span>{food.type} · {formatKrw(food.cost)}</span><strong>{food.name} {chosen ? '✓' : '+'}</strong></button><a href={naverSearch(food.nameKR, food.addressKR)} target="_blank" rel="noreferrer">Xem bản đồ ↗</a></div>; }) : <p className="budget-no-choice">Hạn mức ăn uống quá thấp để gợi ý món. Hãy tăng tổng ngân sách.</p>}</div></section>
    <section className="budget-choice-section"><div className="budget-choice-title"><h4>📍 Đi chơi & tham quan · {['Điểm miễn phí, công viên, chợ', 'Điểm văn hóa & trải nghiệm', 'Vé tham quan & hoạt động đặc biệt'][level]} · chọn nhiều</h4><span>Đã chọn {formatKrw(selectedSightCost)} / {formatKrw(allocation.activities)}</span></div><div className="budget-choice-pills budget-sight-choice-list">{sights.map((spot) => { const chosen = sightChoices.includes(spot.koreanName); const tooExpensive = !chosen && selectedSightCost + spot.estimatedCost > allocation.activities; return <div className="budget-choice-sight" key={spot.koreanName}><button type="button" onClick={() => onOpenSpot(spot)}>{spot.name} · {spot.estimatedCost ? formatKrw(spot.estimatedCost) : 'Miễn phí'}</button><a href={getNaverMapUrl(spot.nameKR || spot.koreanName, spot.addressKR || destination.koreanName)} target="_blank" rel="noreferrer">Bản đồ ↗</a><button type="button" disabled={tooExpensive} className={chosen ? 'selected' : ''} onClick={() => toggleWithinBudget(spot.koreanName, sightChoices, setSightChoices, spot.estimatedCost, selectedSightCost, allocation.activities, 'tham quan')}>{chosen ? '✓ Đã chọn' : '+ Chọn'}</button></div>; })}</div></section>
    <section className="budget-choice-section"><div className="budget-choice-title"><h4>🛍️ Mua sắm · {['Quà nhỏ, chợ & đồ giá mềm', 'Đặc sản & mỹ phẩm', 'Thương hiệu & quà cao cấp'][level]} · chọn nhiều</h4><span>Đã chọn {formatKrw(selectedShoppingCost)} / {formatKrw(allocation.extras)}</span></div><div className="budget-choice-pills">{shoppingChoices.length ? shoppingChoices.map((item) => { const chosen = shoppingChoicesSelected.includes(item.name); const tooExpensive = !chosen && selectedShoppingCost + item.cost > allocation.extras; return <button type="button" key={item.name} disabled={tooExpensive} className={chosen ? 'selected' : ''} onClick={() => toggleWithinBudget(item.name, shoppingChoicesSelected, setShoppingChoicesSelected, item.cost, selectedShoppingCost, allocation.extras, 'mua sắm')}>{item.name} · {formatKrw(item.cost)} {chosen ? '✓' : '+'}</button>; }) : <p className="budget-no-choice">Hạn mức mua sắm không có gợi ý phù hợp; hãy tăng ngân sách hoặc để dành khoản này.</p>}</div></section>
    {notice && <p className="hotel-save-notice" role="status">{notice}</p>}
    <div className="budget-itinerary-action"><div><b>{Number(hotelChoice !== null) + foodChoicesSelected.length + sightChoices.length + shoppingChoicesSelected.length} lựa chọn đã sẵn sàng</b><span>Chi tiêu chọn/ngày: ăn {formatKrw(selectedFoodCost)}, tham quan {formatKrw(selectedSightCost)}, mua sắm {formatKrw(selectedShoppingCost)}. Mỗi nhóm không vượt ngân sách được chia.</span></div><button type="button" className="budget-itinerary-add-button" onClick={saveCompletePlan} disabled={!(hotelChoice !== null || foodChoicesSelected.length || sightChoices.length || shoppingChoicesSelected.length) || (hotelChoice !== null && checkOut <= checkIn) || foodOverBudget || sightsOverBudget || shoppingOverBudget}>Thêm toàn bộ vào lịch trình của tôi <span>↗</span></button></div>
  </div>;
};
