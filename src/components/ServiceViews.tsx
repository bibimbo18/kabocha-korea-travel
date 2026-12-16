import React, { useEffect, useState } from 'react';
import { Destination } from '../data/destinations';
import travelGuides, { TravelGuide } from '../data/travelGuides';
import { NearbyPlace } from '../data/nearbyPlaces';
import InteractiveTravelFeatures from './InteractiveTravelFeatures';
import { ServiceKind, BudgetItineraryStop, HotelBooking, TravelReview } from '../types';
import { readStoredJSON, writeStoredJSON, localDateInput } from '../utils/storage';
import { getSpotBudgetPlan } from '../data/spotBudgetPlans';
import { budgetOptions, getBudgetBreakdown, formatKrw, koreanFoodSearchTerm, allNearbyPlaces, naverSearch } from '../utils/travelHelpers';
import { BudgetTripChooser } from './TripPlanning';
import { NearbyPlaceCard } from './MapParts';

export const ServiceDetailPage: React.FC<{ service: ServiceKind; destination: Destination; guide: TravelGuide; budgetLevel: number; onBudgetChange: (level: number) => void; customBudget: string; onCustomBudgetChange: (value: string) => void; onBack: () => void; onOpenSpot: (spot: NearbyPlace) => void; budgetStops: BudgetItineraryStop[]; onAddBudgetStop: (stop: BudgetItineraryStop) => void; onAddHotelBooking: (booking: HotelBooking) => void }> = ({ service, destination, guide, budgetLevel, onBudgetChange, customBudget, onCustomBudgetChange, onBack, onOpenSpot, budgetStops, onAddBudgetStop, onAddHotelBooking }) => {
  const customBudgetValue = Number(customBudget);
  const effectiveBudgetLevel = customBudget.trim() ? customBudgetValue < 120000 ? 0 : customBudgetValue < 250000 ? 1 : 2 : budgetLevel;
  const selectedBudgetOption = budgetOptions[effectiveBudgetLevel];
  const dailyBudgetTotal = customBudget.trim() && customBudgetValue > 0 ? customBudgetValue : null;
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
      <div className="budget-plan-result"><div><span className="budget-result-label">GỢI Ý CHO {destination.name.toUpperCase()} · {selectedBudgetOption.name.toUpperCase()}</span><strong>{dailyBudgetTotal ? formatKrw(dailyBudgetTotal) : 'Chưa nhập ngân sách'}{dailyBudgetTotal && <small> / người / ngày</small>}</strong></div><p>{selectedBudgetOption.description}</p>{dailyBudgetTotal ? <BudgetBreakdown total={dailyBudgetTotal} level={effectiveBudgetLevel}/> : <p className="budget-empty-hint">Nhập ngân sách cụ thể để xem phân bổ và chọn các gợi ý phù hợp với số tiền của bạn.</p>}</div>
      {dailyBudgetTotal && <BudgetTripChooser key={`${destination.id}-${effectiveBudgetLevel}-${dailyBudgetTotal}`} destination={destination} guide={guide} level={effectiveBudgetLevel} total={dailyBudgetTotal} budgetStops={budgetStops} onOpenSpot={onOpenSpot} onAddBudgetStop={onAddBudgetStop} onAddHotelBooking={onAddHotelBooking}/>}
    </section>}
  </section>;
};

export const TravelerExperiences: React.FC<{ destination: Destination; spot?: NearbyPlace; shared?: boolean }> = ({ destination, spot, shared = false }) => {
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
  const googleReviews = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${spot?.koreanName || destination.koreanName} ${destination.koreanName}`)}`;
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

export const LocalExperienceGuide: React.FC<{ destination: Destination; guide: TravelGuide; spot?: NearbyPlace; mode?: 'all' | 'hotels' | 'food'; onAddHotelBooking?: (booking: HotelBooking) => void }> = ({ destination, guide, spot, mode = 'all', onAddHotelBooking }) => {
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
  const target = spot ? `${spot.koreanName} ${destination.koreanName}` : destination.koreanName;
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
  ]).map((hotel) => ({ ...hotel, nameKR: hotel.query, addressKR: destination.koreanName }));
  const hotelCardsByArea = searchedArea ? allHotelCards.filter((card) => String('area' in card ? card.area : card.title).toLocaleLowerCase().includes(searchedArea.toLocaleLowerCase())) : allHotelCards;
  const hotelCards = hotelCardsByArea.filter((card) => hotelFilter === 'all' || hotelFilter === 'under50' && card.nightlyRate < 50000 || hotelFilter === '50to100' && card.nightlyRate >= 50000 && card.nightlyRate <= 100000 || hotelFilter === 'over100' && card.nightlyRate > 100000);
  const hotelSearchQuery = searchedArea ? `${searchedArea} ${target} 호텔 숙소` : '';
  const searchArea = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearchedArea(areaSearch.trim());
  };
  const selectedHotel = allHotelCards.find((hotel) => hotel.title === selectedHotelId);
  // Accessibility: close the dialog with the Escape key.
  useEffect(() => {
    if (!selectedHotel) return undefined;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelectedHotelId(null); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedHotel]);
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
    <div className="local-experience-card-body"><h3>{hotel.title}</h3><div className="hotel-rating-price"><span>⭐ {hotel.rating.toFixed(1)} <small>đánh giá tham khảo</small></span><strong>{formatKrw(hotel.nightlyRate)} <small>/ phòng / đêm</small></strong></div><p>{hotel.note}</p><a href={naverSearch(hotel.nameKR || hotel.query, hotel.addressKR)} target="_blank" rel="noreferrer">Xem nơi lưu trú trên bản đồ ↗</a><button className="hotel-add-button" type="button" onClick={() => { setHotelSaveNotice(''); setSelectedHotelId(hotel.title); }}>＋ Thêm vào 내 일정</button></div>
  </article>)}</div>;
  const foodDrinkCards = [
    ...foods.map((food) => ({ type: 'MÓN ĐỊA PHƯƠNG', title: food, price: /nướng|thịt|hải sản|sườn|흑돼지|불고기/i.test(food) ? '₩15,000–₩35,000 / người' : '₩8,000–₩18,000 / người', image: foodImage(food), alt: `Ảnh minh họa món ${food}`, query: `${target} ${koreanFoodSearchTerm(food)}`, nameKR: `${target} ${koreanFoodSearchTerm(food)}`, addressKR: destination.koreanName, note: `Đặc sản nên thử khi ghé ${spot?.name || destination.name}. Giá tùy quán và khẩu phần.` })),
    ...[localDrink, 'Cà phê hoặc trà trái cây tại quán gần đây'].map((drink, index) => ({ type: 'ĐỒ UỐNG GỢI Ý', title: drink, price: index === 0 ? '₩4,500–₩9,000 / ly' : '₩4,000–₩8,000 / ly', image: drinkImage, alt: `Ảnh minh họa ${drink}`, query: `${target} 카페 음료`, nameKR: `${target} 카페 음료`, addressKR: destination.koreanName, note: 'Tìm quán cà phê gần điểm tham quan để nghỉ chân giữa lịch trình.' })),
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
      {searchedFood && <div className="food-search-results" aria-live="polite"><div className="food-search-results-heading"><div><strong>Quán “{searchedFood}” gần {spot?.name || destination.name}</strong><p>Mở bản đồ để xem thông tin mà nhà cung cấp đang hiển thị; dữ liệu có thể thay đổi.</p></div><div className="food-search-result-actions"><a href={naverSearch(`${target} ${koreanFoodSearchTerm(searchedFood)}`, destination.koreanName)} target="_blank" rel="noreferrer">Naver Maps <span>↗</span></a><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${target} ${searchedFood}`)}`} target="_blank" rel="noreferrer">Google Maps · đánh giá sao <span>↗</span></a></div></div><iframe className="food-search-map" title={`Quán ${searchedFood} gần ${spot?.name || destination.name}`} src={`https://www.google.com/maps?q=${encodeURIComponent(`${target} ${searchedFood}`)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div>}
      {renderCards(foodDrinkCards)}
    </section>}
    {mode === 'all' && <p className="local-experience-note">Giá ước tính để tham khảo, không phải giá trực tiếp theo ngày; giá thực tế thay đổi theo mùa, ngày trong tuần, loại phòng và quán.</p>}
    {selectedHotel && <div className="hotel-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedHotelId(null); }}><section className="hotel-date-modal" role="dialog" aria-modal="true" aria-labelledby="hotel-date-title"><button className="hotel-modal-close" type="button" onClick={() => setSelectedHotelId(null)} aria-label="Đóng">×</button><p className="section-kicker">THÊM CHỖ Ở VÀO 내 일정</p><h2 id="hotel-date-title">{selectedHotel.title}</h2><p>Giá tham khảo {formatKrw(selectedHotel.nightlyRate)} / phòng / đêm · ⭐ {selectedHotel.rating.toFixed(1)}</p><form onSubmit={saveHotelBooking}><label>Check-in<input type="date" required min={localDateInput(0)} value={checkIn} onChange={(event) => setCheckIn(event.target.value)}/></label><label>Check-out<input type="date" required min={checkIn || localDateInput(1)} value={checkOut} onChange={(event) => setCheckOut(event.target.value)}/></label>{checkOut > checkIn && <div className="hotel-modal-total"><span>{Math.round((new Date(`${checkOut}T12:00:00`).getTime() - new Date(`${checkIn}T12:00:00`).getTime()) / 86400000)} đêm × {formatKrw(selectedHotel.nightlyRate)}</span><strong>{formatKrw(selectedHotel.nightlyRate * Math.max(1, Math.round((new Date(`${checkOut}T12:00:00`).getTime() - new Date(`${checkIn}T12:00:00`).getTime()) / 86400000)))}</strong></div>}<button className="hotel-add-button" type="submit" disabled={checkOut <= checkIn}>Lưu khách sạn vào 내 일정</button></form></section></div>}
  </section>;
};

export const SpotBudgetAnalysis: React.FC<{ spot: NearbyPlace; city: string; foods: string[]; level: number; onLevelChange: (level: number) => void }> = ({ spot, city, foods, level, onLevelChange }) => {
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

export const BudgetBreakdown: React.FC<{ total: number; level: number; reference?: boolean }> = ({ total, level, reference = false }) => {
  const costs = getBudgetBreakdown(total, level);
  const rows = [
    ['🏨', 'Lưu trú / đêm', costs.stay], ['🍜', 'Ăn uống', costs.food], ['🚇', 'Đi lại trong thành phố', costs.transport],
    ['🎟️', 'Vé tham quan & trải nghiệm', costs.activities], ['🛍️', 'Mua sắm & phát sinh', costs.extras],
  ] as const;
  return <div className="budget-cost-breakdown">
    <div className="budget-cost-heading"><b>Phân bổ dự kiến / người / ngày</b><span>{reference ? 'Mức đại diện' : 'Theo ngân sách bạn nhập'}</span></div>
    <div className="budget-cost-grid">{rows.map(([icon, label, amount]) => <div className="budget-cost-item" key={label}><span>{icon} {label}</span><strong>{formatKrw(amount)}</strong></div>)}</div>
    <p className="budget-cost-note">Tổng các khoản bằng {formatKrw(costs.total)}. Vé máy bay quốc tế và di chuyển liên tỉnh chưa tính; tiền phòng thực tế thay đổi theo ngày và loại phòng.</p>
  </div>;
};
