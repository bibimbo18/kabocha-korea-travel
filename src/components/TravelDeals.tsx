import React, { FormEvent, useMemo, useState } from 'react';
import destinations from '../data/destinations';
import { travelDeals } from '../data/travelDeals';
import { DealBudgetTier, DealCustomizationPreferences, DealStyle, TravelDeal } from '../types/travelDeals';
import { customizeDealItinerary, filterTravelDeals } from '../utils/travelDeals';
import { useLanguage } from '../i18n/LanguageContext';

const dealStyles: { value: DealStyle; label: string }[] = [
  { value: 'culture', label: 'Văn hoá' },
  { value: 'food', label: 'Ẩm thực & cà phê' },
  { value: 'shopping', label: 'Mua sắm' },
  { value: 'nature', label: 'Thiên nhiên' },
];

const travelerLabels: Record<string, string> = {
  solo: 'Đi một mình',
  couple: 'Cặp đôi',
  friends: 'Bạn bè',
  family: 'Gia đình',
};

const budgetTierLabels: Record<DealBudgetTier, string> = {
  budget: 'Budget',
  standard: 'Standard',
  comfort: 'Comfort',
};

const price = (amount: number) => `₩${amount.toLocaleString('ko-KR')}`;

type TravelDealsHomeSectionProps = {
  favorites: string[];
  onOpenDeals: () => void;
  onOpenDeal: (id: string) => void;
  onToggleFavorite: (id: string) => void;
};

export const TravelDealsHomeSection: React.FC<TravelDealsHomeSectionProps> = ({ favorites, onOpenDeals, onOpenDeal, onToggleFavorite }) => {
  const { t } = useLanguage();
  const featured = travelDeals.slice(0, 3);
  return <section className="travel-deals-home" id="travel-deals" aria-labelledby="travel-deals-home-title">
    <div className="travel-deals-home-copy">
      <p className="section-kicker">KABOCHA · {t('deals.catalogTitle')}</p>
      <h2 id="travel-deals-home-title">DISCOVER KOREA<br/><em>FOR ₩9,900</em></h2>
      <p>Curated travel experiences. Smart itineraries. Your own Korea journey.</p>
      <div className="travel-deals-home-actions"><button type="button" className="button-primary" onClick={onOpenDeals}>{t('deals.explore')} <span>↗</span></button><a href="#deal-how-it-works">{t('deals.howItWorks')} ↓</a></div>
      <div className="travel-deals-featured-price"><span>{t('deals.featured')}</span><strong>Seoul City Escape</strong><b>₩9,900</b><small>{t('deals.digitalOnly')}</small></div>
    </div>
    <div className="travel-deals-home-cards">{featured.map((deal) => {
      const destination = destinations.find((place) => place.id === deal.destinationId);
      return <article className="travel-deal-teaser-card" key={deal.id}>
        <button type="button" className="travel-deal-teaser-image" onClick={() => onOpenDeal(deal.id)} aria-label={`${t('deals.viewItinerary')}: ${deal.title}`}><img src={deal.coverImage} alt="" loading="lazy"/><span>{destination?.name}</span></button>
        <button type="button" className={`travel-deal-favorite${favorites.includes(deal.id) ? ' is-favorite' : ''}`} onClick={() => onToggleFavorite(deal.id)} aria-label={favorites.includes(deal.id) ? `Bỏ lưu ${deal.title}` : `Lưu ${deal.title}`} aria-pressed={favorites.includes(deal.id)}>{favorites.includes(deal.id) ? '♥' : '♡'}</button>
        <div className="travel-deal-teaser-copy"><span>{deal.durationDays} · {t('deals.duration')} · {dealStyles.find((style) => style.value === deal.category)?.label}</span><h3>{deal.title}</h3><button type="button" onClick={() => onOpenDeal(deal.id)}>{t('deals.viewItinerary')} <b>↗</b></button></div>
      </article>;
    })}</div>
    <div className="travel-deals-how" id="deal-how-it-works"><span>01</span><div><strong>{t('deals.step1Title')}</strong><p>{t('deals.step1Body')}</p></div><span>02</span><div><strong>{t('deals.step2Title')}</strong><p>{t('deals.step2Body')}</p></div><span>03</span><div><strong>{t('deals.step3Title')}</strong><p>{t('deals.step3Body')}</p></div></div>
  </section>;
};

type TravelDealsCatalogPageProps = {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenDeal: (id: string) => void;
  onBack: () => void;
  storageError?: string;
};

export const TravelDealsCatalogPage: React.FC<TravelDealsCatalogPageProps> = ({ favorites, onToggleFavorite, onOpenDeal, onBack, storageError }) => {
  const { t } = useLanguage();
  const [cityId, setCityId] = useState('');
  const [duration, setDuration] = useState('');
  const [style, setStyle] = useState('');
  const [traveler, setTraveler] = useState('');
  const [budget, setBudget] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const filteredDeals = useMemo(() => filterTravelDeals(travelDeals, {
    cityId: cityId ? Number(cityId) : undefined,
    durationDays: duration ? Number(duration) : undefined,
    style: style || undefined,
    travelerType: traveler || undefined,
    minDailyBudgetKrw: budget ? Number(budget) : undefined,
    favoritesOnly,
    favorites,
  }), [cityId, duration, style, traveler, budget, favoritesOnly, favorites]);

  return <section className="travel-deals-page" aria-labelledby="travel-deals-title">
    <button className="place-detail-back" type="button" onClick={onBack}>← {t('deals.backHome')}</button>
    <header className="travel-deals-hero">
      <div><p className="section-kicker">KABOCHA · {t('deals.catalogTitle')}</p><h1 id="travel-deals-title">{t('deals.title')}</h1><p>{t('home.subtitle')}</p><span className="travel-deals-price">{price(9900)} <small>· {t('deals.digitalOnly')}</small></span></div>
      <img src={travelDeals[0].coverImage} alt="Khung cảnh Seoul"/>
      <div className="travel-deals-hero-actions"><a className="button-primary" href="#deal-catalog">{t('deals.explore')} <span>↓</span></a><a href="#deal-how-it-works">{t('deals.howTitle')}</a></div>
    </header>
    <p className="travel-deals-disclaimer" role="note">{t('deals.disclaimer')}</p>
    {storageError && <p className="travel-deal-storage-error" role="status">{storageError}</p>}
    <section className="travel-deal-catalog" id="deal-catalog" aria-labelledby="deal-catalog-title">
      <div className="travel-deal-section-heading"><div><p className="section-kicker">KABOCHA TRAVEL DEALS</p><h2 id="deal-catalog-title">{t('deals.choosePace')}</h2></div><button type="button" className={favoritesOnly ? 'travel-deal-favorites-filter active' : 'travel-deal-favorites-filter'} aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly((value) => !value)}>♡ {favoritesOnly ? t('deals.viewingSaved') : t('deals.savedPackages')} ({favorites.length})</button></div>
      <div className="travel-deal-filters" aria-label={t('deals.catalogTitle')}>
        <label>{t('deals.cityFilter')}<select aria-label={t('deals.cityFilter')} value={cityId} onChange={(event) => setCityId(event.target.value)}><option value="">{t('deals.allCities')}</option>{travelDeals.map((deal) => <option key={deal.id} value={deal.destinationId}>{destinations.find((place) => place.id === deal.destinationId)?.name}</option>)}</select></label>
        <label>{t('deals.durationFilter')}<select aria-label={t('deals.durationFilter')} value={duration} onChange={(event) => setDuration(event.target.value)}><option value="">{t('deals.allDurations')}</option>{[1, 2, 3].map((days) => <option key={days} value={days}>{days} · {t('deals.duration')}</option>)}</select></label>
        <label>{t('deals.styleFilter')}<select aria-label={t('deals.styleFilter')} value={style} onChange={(event) => setStyle(event.target.value)}><option value="">{t('deals.allStyles')}</option>{dealStyles.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label>{t('deals.travelerFilter')}<select aria-label={t('deals.travelerFilter')} value={traveler} onChange={(event) => setTraveler(event.target.value)}><option value="">{t('deals.allTravelers')}</option>{Object.entries(travelerLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>{t('deals.budgetFilter')}<select aria-label={t('deals.filterBudgetAria')} value={budget} onChange={(event) => setBudget(event.target.value)}><option value="">{t('deals.allBudgets')}</option><option value="50000">₩50,000+ / day</option><option value="100000">₩100,000+ / day</option><option value="200000">₩200,000+ / day</option></select></label>
      </div>
      {filteredDeals.length ? <div className="travel-deal-grid">{filteredDeals.map((deal) => <DealCard key={deal.id} deal={deal} favorites={favorites} onToggleFavorite={onToggleFavorite} onOpenDeal={onOpenDeal}/>)}</div> : <div className="travel-deal-empty"><span>⌕</span><h3>{t('deals.noMatches')}</h3><p>{t('deals.noMatchesHint')}</p><button type="button" onClick={() => { setCityId(''); setDuration(''); setStyle(''); setTraveler(''); setBudget(''); setFavoritesOnly(false); }}>{t('deals.clearFilters')}</button></div>}
    </section>
    <section className="travel-deals-how travel-deals-how-page" id="deal-how-it-works" aria-labelledby="deal-how-title"><div className="travel-deal-section-heading"><div><p className="section-kicker">{t('deals.catalogTitle')}</p><h2 id="deal-how-title">{t('deals.howTitle')}</h2></div></div><span>01</span><div><strong>{t('deals.step1Title')}</strong><p>{t('deals.step1Body')}</p></div><span>02</span><div><strong>{t('deals.step2Title')}</strong><p>{t('deals.step2Body')}</p></div><span>03</span><div><strong>{t('deals.step3Title')}</strong><p>{t('deals.step3Body')}</p></div></section>
  </section>;
};

const DealCard: React.FC<{
  deal: TravelDeal;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenDeal: (id: string) => void;
}> = ({ deal, favorites, onToggleFavorite, onOpenDeal }) => {
  const { t } = useLanguage();
  const destination = destinations.find((place) => place.id === deal.destinationId);
  const favorite = favorites.includes(deal.id);
  return <article className="travel-deal-card">
    <div className="travel-deal-card-photo"><img src={deal.coverImage} alt={`${destination?.name} · ${deal.title}`} loading="lazy"/><span>{destination?.name}</span><button type="button" className={favorite ? 'travel-deal-favorite is-favorite' : 'travel-deal-favorite'} aria-label={`${favorite ? t('deals.removeSaved') : t('deals.savePackage')} ${deal.title}`} aria-pressed={favorite} onClick={() => onToggleFavorite(deal.id)}>{favorite ? '♥' : '♡'}</button></div>
    <div className="travel-deal-card-content"><p>{deal.durationDays} · {t('deals.duration')} <span>·</span> {dealStyles.find((item) => item.value === deal.category)?.label}</p><h3>{deal.title}</h3><p>{deal.description}</p><div className="travel-deal-card-bottom"><strong>{price(deal.priceKrw)}</strong><button type="button" onClick={() => onOpenDeal(deal.id)}>{t('deals.viewItinerary')} <span>↗</span></button></div></div>
  </article>;
};

type TravelDealDetailPageProps = {
  deal: TravelDeal;
  favorites: string[];
  importedPackageIds: string[];
  onToggleFavorite: (id: string) => void;
  onAddToPlanner: (id: string) => boolean;
  onOpenPlanner: () => void;
  onBack: () => void;
  storageError?: string;
};

export const TravelDealDetailPage: React.FC<TravelDealDetailPageProps> = ({ deal, favorites, importedPackageIds, onToggleFavorite, onAddToPlanner, onOpenPlanner, onBack, storageError }) => {
  const { t } = useLanguage();
  const [notice, setNotice] = useState('');
  const [preferences, setPreferences] = useState<DealCustomizationPreferences>({
    durationDays: Math.min(3, deal.durationDays) as 1 | 2 | 3,
    style: deal.category,
    dailyBudgetKrw: 150000,
    pace: 'normal',
  });
  const [customized, setCustomized] = useState<ReturnType<typeof customizeDealItinerary> | null>(null);
  const [budgetError, setBudgetError] = useState('');
  const destination = destinations.find((place) => place.id === deal.destinationId);
  const isFavorite = favorites.includes(deal.id);
  const alreadyImported = importedPackageIds.includes(deal.id);

  const generateItinerary = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!Number.isInteger(preferences.dailyBudgetKrw) || preferences.dailyBudgetKrw < 10000) {
      setBudgetError('Enter a target budget of at least ₩10,000.');
      return;
    }
    setBudgetError('');
    setCustomized(customizeDealItinerary(deal, preferences));
  };

  const handleAddToPlanner = () => {
    const added = onAddToPlanner(deal.id);
    setNotice(added ? t('deals.addedNotice') : t('deals.alreadyAdded'));
  };

  return <section className="travel-deal-detail" aria-labelledby="travel-deal-detail-title">
    <button type="button" className="place-detail-back" onClick={onBack}>← {t('deals.backToPackages')}</button>
    <header className="travel-deal-detail-hero"><img src={deal.coverImage} alt={`${deal.title} · ${destination?.name}`}/><div><p className="section-kicker">{destination?.name} · {deal.durationDays} · {t('deals.duration')} · {t('deals.digitalOnly')}</p><h1 id="travel-deal-detail-title">{deal.title}</h1><p>{deal.description}</p><strong>{price(deal.priceKrw)}</strong><small>{t('deals.digitalOnly')}</small><div className="travel-deal-detail-actions"><button type="button" className="button-primary" onClick={handleAddToPlanner} disabled={alreadyImported}>{alreadyImported ? t('deals.alreadyAdded') : t('deals.addToPlanner')} <span>＋</span></button><button type="button" className={isFavorite ? 'travel-deal-save is-favorite' : 'travel-deal-save'} onClick={() => onToggleFavorite(deal.id)} aria-pressed={isFavorite}>{isFavorite ? `♥ ${t('deals.savedPackages')}` : `♡ ${t('deals.savePackage')}`}</button><button type="button" className="travel-deal-open-planner" onClick={onOpenPlanner}>{t('nav.planner')} ↗</button></div>{notice && <p className="travel-deal-notice" role="status">{notice}</p>}{storageError && <p className="travel-deal-storage-error" role="status">{storageError}</p>}</div></header>
    <p className="travel-deals-disclaimer" role="note">{t('deals.disclaimer')}</p>
    <div className="travel-deal-detail-columns">
      <section className="travel-deal-itinerary" aria-labelledby="travel-deal-itinerary-title"><p className="section-kicker">ĐIỂM DỪNG ĐƯỢC GỢI Ý</p><h2 id="travel-deal-itinerary-title">Lịch trình theo ngày</h2><div className="travel-deal-map-note">Bản đồ điểm dừng · mở từng tìm kiếm địa điểm trên Naver Maps</div>
        {Array.from({ length: deal.durationDays }, (_, index) => {
          const day = index + 1;
          const stops = deal.itinerary.filter((stop) => stop.day === day);
          return <section className="travel-deal-day" key={day}><h3>Ngày {String(day).padStart(2, '0')} <span>{stops.length} điểm gợi ý</span></h3>{stops.map((stop) => <article className="travel-deal-stop" key={stop.koreanName}><img src={stop.imageUrl} alt="" loading="lazy"/><div><span>{stop.time}</span><h4>{stop.placeName} <small>{stop.koreanName}</small></h4><p>{stop.description}</p><div className="travel-deal-stop-meta"><span>Thời lượng gợi ý: {stop.duration}</span><span>{stop.transportationMinutes === null ? 'Thời gian di chuyển chưa được xác minh' : `Di chuyển khoảng ${stop.transportationMinutes} phút`}</span></div><a href={stop.mapUrl} target="_blank" rel="noreferrer">Mở vị trí trên Naver Maps ↗</a></div></article>)}</section>;
        })}
      </section>
      <aside className="travel-deal-aside">
        <section className="travel-deal-info-card"><p className="section-kicker">HỢP VỚI</p><div className="travel-deal-traveler-tags">{deal.travelerTypes.map((type) => <span key={type}>{travelerLabels[type]}</span>)}</div><p className="section-kicker">NGÂN SÁCH DU LỊCH THAM KHẢO</p><strong>{price(deal.dailyBudgetRangeKrw.min)}–{price(deal.dailyBudgetRangeKrw.max)} / người / ngày</strong><p>Ước tính khung rộng theo mức tham khảo chung của KABOCHA, không phải giá trực tiếp hay báo giá riêng cho địa điểm. Hãy xác minh chi phí hiện hành.</p><div className="travel-deal-cost-categories">{['Chỗ ở', 'Ăn uống', 'Đi lại', 'Vé tham quan', 'Mua sắm'].map((category) => <span key={category}>{category}<small>Chi phí riêng · thay đổi theo lựa chọn</small></span>)}</div></section>
        <section className="travel-deal-info-card"><p className="section-kicker">ĐÃ BAO GỒM TRONG NỘI DUNG SỐ</p><ul>{deal.includedBenefits.map((item) => <li key={item}>{item}</li>)}</ul><p className="section-kicker">KHÔNG BAO GỒM</p><ul>{deal.excludedCosts.map((item) => <li key={item}>{item}</li>)}</ul></section>
      </aside>
    </div>
    <DealCustomizer preferences={preferences} onPreferencesChange={setPreferences} onGenerate={generateItinerary} budgetError={budgetError} customized={customized}/>
  </section>;
};

const DealCustomizer: React.FC<{
  preferences: DealCustomizationPreferences;
  onPreferencesChange: (preferences: DealCustomizationPreferences) => void;
  onGenerate: (event: FormEvent<HTMLFormElement>) => void;
  budgetError: string;
  customized: ReturnType<typeof customizeDealItinerary> | null;
}> = ({ preferences, onPreferencesChange, onGenerate, budgetError, customized }) => {
  const { t } = useLanguage();
  const updatePreference = <K extends keyof DealCustomizationPreferences>(key: K, value: DealCustomizationPreferences[K]) =>
    onPreferencesChange({ ...preferences, [key]: value });
  return <section className="travel-deal-customizer" aria-labelledby="deal-customizer-title">
    <p className="section-kicker">MAKE IT YOUR TRIP</p><h2 id="deal-customizer-title">{t('deals.choosePace')}</h2><p>{t('deals.ruleBasedDisclosure')}</p>
    <form className="travel-deal-customizer-form" onSubmit={onGenerate}>
      <label>{t('deals.duration')}<select value={preferences.durationDays} onChange={(event) => updatePreference('durationDays', Number(event.target.value) as DealCustomizationPreferences['durationDays'])}>{[1, 2, 3].map((days) => <option key={days} value={days}>{days} · {t('deals.duration')}</option>)}</select></label>
      <label>{t('deals.styleFilter')}<select value={preferences.style} onChange={(event) => updatePreference('style', event.target.value as DealStyle)}>{dealStyles.map((style) => <option key={style.value} value={style.value}>{style.label}</option>)}</select></label>
      <label>{t('deals.budgetFilter')} / day (₩)<input type="number" min="10000" step="10000" value={preferences.dailyBudgetKrw} onChange={(event) => updatePreference('dailyBudgetKrw', Number(event.target.value))}/></label>
      <label>{t('deals.pace')}<select value={preferences.pace} onChange={(event) => updatePreference('pace', event.target.value as DealCustomizationPreferences['pace'])}><option value="relaxed">{t('deals.relaxed')}</option><option value="normal">{t('deals.normal')}</option><option value="active">{t('deals.active')}</option></select></label>
      <button type="submit" className="button-primary">{t('deals.generate')} <span>↗</span></button>
    </form>
    {budgetError && <p className="planner-validation-error" role="alert">{budgetError}</p>}
    {customized && <div className="travel-deal-customized-result" aria-live="polite"><div className="travel-deal-customized-heading"><strong>{customized.preferences.durationDays} ngày · {dealStyles.find((style) => style.value === customized.preferences.style)?.label} · {budgetTierLabels[customized.budgetTier]} · mục tiêu {price(customized.preferences.dailyBudgetKrw)}/ngày</strong><span>Gợi ý quy tắc · chi phí thực tế cần tự xác minh</span></div>{customized.styleFallback && <p className="travel-deal-customized-fallback">Không có điểm dừng gắn với phong cách này trong gói; các gợi ý gốc được giữ lại.</p>}<p className="travel-deal-customized-budget-note" role="note">{customized.budgetMessage} Nhóm hoạt động được ưu tiên theo loại địa điểm có sẵn, không phải giá xác minh.</p><div className="travel-deal-customized-days">{customized.days.map((day) => <article key={day.day}><h3>Ngày {day.day}</h3>{day.stops.length ? day.stops.map((stop) => <div key={stop.koreanName}><p>{stop.time} — {stop.placeName} <a href={stop.mapUrl} target="_blank" rel="noreferrer">Bản đồ ↗</a></p><small>{stop.costEstimateKrw === null ? 'Chi phí hoạt động: chưa có dữ liệu.' : `Chi phí tham khảo: ${price(stop.costEstimateKrw)}`}</small></div>) : <p>Ngày trống để nghỉ ngơi hoặc tự thêm điểm dừng.</p>}</article>)}</div></div>}
  </section>;
};

export default TravelDealsCatalogPage;
