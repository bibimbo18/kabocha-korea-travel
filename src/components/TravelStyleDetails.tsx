import React, { useState } from 'react';
import { getTravelStyle } from '../data/travelStyles';
import { getNaverMapUrl } from '../utils/naverMaps';
import { formatKRW } from '../utils/currency';

type HotelOption = { name: string; area: string; pricePerNight: number; image: string; query: string };
type Season = 'spring' | 'summer' | 'autumn' | 'winter';
const seasonOptions: { value: Season; label: string }[] = [
  { value: 'spring', label: '🌸 Mùa xuân' }, { value: 'summer', label: '☀️ Mùa hè' },
  { value: 'autumn', label: '🍁 Mùa thu' }, { value: 'winter', label: '❄️ Mùa đông' },
];
const currentSeason = (): Season => {
  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
};
const seasonalCityOutfits: Record<Season, Record<'Seoul' | 'Busan' | 'Jeju' | 'other', string>> = {
  spring: {
    Seoul: 'Ở Seoul, phối áo khoác mỏng hoặc cardigan với lớp trong dễ cởi; mang thêm áo nhẹ cho buổi tối và mùa hoa có thể chênh nhiệt độ.',
    Busan: 'Ở Busan, chọn lớp áo mỏng chắn gió biển; thêm khăn nhẹ nếu lịch trình có đi dạo bờ biển vào sáng sớm hoặc tối.',
    Jeju: 'Ở Jeju, ưu tiên áo khoác gió nhẹ có thể gấp gọn vì gió đảo đổi nhanh; chọn giày đế bám nếu ghé đường mòn.',
    other: 'Mùa xuân nên mặc nhiều lớp mỏng, mang cardigan hoặc áo khoác nhẹ để ứng phó khi trời chuyển mát vào chiều tối.',
  },
  summer: {
    Seoul: 'Ở Seoul, chọn chất liệu thoáng, nhanh khô, mũ và kính râm; mang ô gấp vì có thể mưa bất chợt trong mùa hè.',
    Busan: 'Ở Busan, ưu tiên đồ nhẹ nhanh khô, dép/giày dễ vệ sinh và áo khoác chống nắng mỏng cho lịch trình biển.',
    Jeju: 'Ở Jeju, dùng đồ thoáng cùng áo chống nắng và mũ rộng vành; chuẩn bị áo khoác mỏng chống gió khi ra bờ biển.',
    other: 'Mùa hè nên chọn vải nhẹ, thoáng khí, đội mũ và mang ô gấp; giày đi bộ thoải mái sẽ hữu ích khi trời nóng.',
  },
  autumn: {
    Seoul: 'Ở Seoul, phối cardigan hoặc blazer nhẹ; thêm áo khoác mỏng cho buổi tối và chọn giày êm để đi bộ ngắm lá thu.',
    Busan: 'Ở Busan, mặc nhiều lớp nhẹ và mang áo chắn gió cho các điểm ven biển; ban ngày có thể ấm hơn lúc tối.',
    Jeju: 'Ở Jeju, chọn áo khoác gió và lớp giữ ấm mỏng; giày đế bám hợp với cung ven biển hoặc đường đi bộ.',
    other: 'Mùa thu hợp với cardigan, áo khoác mỏng và giày đi bộ; mang thêm một lớp ấm nếu ở ngoài trời tới tối.',
  },
  winter: {
    Seoul: 'Ở Seoul, mặc áo giữ nhiệt, áo khoác dày, khăn và găng tay; chọn giày kín có đế chống trượt khi trời lạnh hoặc có tuyết.',
    Busan: 'Ở Busan, dùng áo khoác chắn gió, khăn và lớp giữ ấm vì gió biển có thể làm cảm giác lạnh hơn.',
    Jeju: 'Ở Jeju, ưu tiên áo khoác chống gió/chống nước, lớp giữ nhiệt và giày đế bám; kiểm tra gió mạnh trước khi đi biển.',
    other: 'Mùa đông nên mặc nhiều lớp giữ nhiệt, áo khoác ấm, khăn và giày kín; kiểm tra dự báo gió, mưa hoặc tuyết trước khi ra ngoài.',
  },
};

const hotelOptionsByCity: Record<string, HotelOption[]> = {
  Seoul: [
    { name: 'K-Guesthouse Myeongdong 1', area: 'Jung-gu · Seoul', pricePerNight: 45000, image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=700&q=80', query: 'K-Guesthouse Myeongdong 1 Seoul' },
    { name: 'Hotel PJ Myeongdong', area: 'Jung-gu · Seoul', pricePerNight: 85000, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=700&q=80', query: 'Hotel PJ Myeongdong Seoul' },
    { name: 'RYSE, Autograph Collection', area: 'Hongdae · Seoul', pricePerNight: 150000, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=700&q=80', query: 'RYSE Autograph Collection Seoul' },
  ],
  Busan: [
    { name: 'K-Guesthouse Premium Nampo', area: 'Jung-gu · Busan', pricePerNight: 40000, image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=700&q=80', query: 'K-Guesthouse Premium Nampo Busan' },
    { name: 'Arban Hotel', area: 'Seomyeon · Busan', pricePerNight: 75000, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=700&q=80', query: 'Arban Hotel Busan' },
    { name: 'Park Hyatt Busan', area: 'Haeundae · Busan', pricePerNight: 145000, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=700&q=80', query: 'Park Hyatt Busan' },
  ],
  Jeju: [
    { name: 'You & I Guest House', area: 'Jeju-si · Jeju', pricePerNight: 45000, image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=700&q=80', query: 'You and I Guest House Jeju' },
    { name: 'Hotel RegentMarine Jeju', area: 'Jeju-si · Jeju', pricePerNight: 90000, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=700&q=80', query: 'Hotel RegentMarine Jeju' },
    { name: 'Parnas Hotel Jeju', area: 'Jungmun · Seogwipo', pricePerNight: 175000, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=700&q=80', query: 'Parnas Hotel Jeju' },
  ],
};

const cityAliases: Record<'Seoul' | 'Busan' | 'Jeju', string[]> = {
  Seoul: ['seoul', '서울'], Busan: ['busan', '부산'], Jeju: ['jeju', '제주'],
};

const formatKrw = formatKRW;
const naverSearch = (query: string) => getNaverMapUrl(query);

type WeatherStop = { time: string; name: string; detail: string; priceKRW: number; mapQuery: string };
type WeatherPlan = { title: string; stops: WeatherStop[] };
const weatherPlansByCity: Record<string, { sunny: WeatherPlan; rainy: WeatherPlan }> = {
  Seoul: {
    sunny: { title: 'Plan A · Dạo phố và di tích ngoài trời', stops: [
      { time: '09:00', name: 'Cung Gyeongbokgung', detail: 'Tham quan cung điện và xem nghi lễ đổi gác nếu đúng lịch.', priceKRW: 3000, mapQuery: '경복궁 Seoul' },
      { time: '11:30', name: 'Làng Hanok Bukchon', detail: 'Đi bộ qua các con ngõ hanok, giữ yên tĩnh vì đây là khu dân cư.', priceKRW: 0, mapQuery: '북촌한옥마을 Seoul' },
      { time: '16:00', name: 'Công viên Hangang Yeouido', detail: 'Dạo ven sông và nghỉ ngơi ngoài trời lúc chiều dịu.', priceKRW: 0, mapQuery: '여의도 한강공원 Seoul' },
    ] },
    rainy: { title: 'Plan B · Bảo tàng và điểm tham quan có mái che', stops: [
      { time: '10:00', name: 'Bảo tàng Quốc gia Hàn Quốc', detail: 'Không gian trưng bày rộng, có thể dành vài giờ khám phá lịch sử.', priceKRW: 0, mapQuery: '국립중앙박물관 Seoul' },
      { time: '13:30', name: 'Starfield Library · COEX', detail: 'Thư viện trong trung tâm thương mại, thuận tiện nghỉ chân và ăn trưa.', priceKRW: 0, mapQuery: '별마당도서관 코엑스 Seoul' },
      { time: '16:00', name: 'COEX Aquarium', detail: 'Thủy cung trong nhà, phù hợp khi mưa hoặc trời lạnh.', priceKRW: 32000, mapQuery: '코엑스 아쿠아리움 Seoul' },
    ] },
  },
  Busan: {
    sunny: { title: 'Plan A · Biển và cảnh quan ngoài trời', stops: [
      { time: '09:00', name: 'Bãi biển Haeundae', detail: 'Đi dạo bờ biển và ngắm đường chân trời Busan.', priceKRW: 0, mapQuery: '해운대해수욕장 Busan' },
      { time: '11:30', name: 'Làng văn hóa Gamcheon', detail: 'Khám phá các con dốc, tranh tường và điểm nhìn ra khu làng.', priceKRW: 0, mapQuery: '감천문화마을 Busan' },
      { time: '15:30', name: 'Cáp treo biển Songdo', detail: 'Ngắm bờ biển từ cabin; kiểm tra vận hành theo thời tiết.', priceKRW: 17000, mapQuery: '송도해상케이블카 Busan' },
    ] },
    rainy: { title: 'Plan B · Thủy cung và trải nghiệm trong nhà', stops: [
      { time: '10:00', name: 'Bảo tàng Busan', detail: 'Tìm hiểu lịch sử và văn hóa địa phương trong không gian trong nhà.', priceKRW: 0, mapQuery: '부산박물관 Busan' },
      { time: '13:00', name: 'SEA LIFE Busan Aquarium', detail: 'Tham quan thủy cung trong nhà ngay khu Haeundae.', priceKRW: 30000, mapQuery: '씨라이프 부산 아쿠아리움' },
      { time: '16:00', name: 'Spa Land Centum City', detail: 'Nghỉ ngơi tại jjimjilbang; kiểm tra giá vé và giờ hoạt động.', priceKRW: 23000, mapQuery: '스파랜드 센텀시티 Busan' },
    ] },
  },
  Jeju: {
    sunny: { title: 'Plan A · Núi lửa và đường ven biển', stops: [
      { time: '08:00', name: 'Seongsan Ilchulbong', detail: 'Leo lối tham quan để ngắm miệng núi lửa và biển.', priceKRW: 5000, mapQuery: '성산일출봉 Jeju' },
      { time: '12:00', name: 'Bãi biển Hamdeok', detail: 'Nghỉ chân bên bờ biển, nhớ kiểm tra gió và tình trạng sóng.', priceKRW: 0, mapQuery: '함덕해수욕장 Jeju' },
      { time: '15:00', name: 'Jeju Olle Trail', detail: 'Chọn một đoạn đường đi bộ vừa sức, xem thời tiết trước khi khởi hành.', priceKRW: 0, mapQuery: '제주 올레길 Jeju' },
    ] },
    rainy: { title: 'Plan B · Thủy cung và điểm tham quan trong nhà', stops: [
      { time: '10:00', name: 'Aqua Planet Jeju', detail: 'Thủy cung và các chương trình trong nhà; xem lịch biểu diễn trước khi đến.', priceKRW: 43000, mapQuery: '아쿠아플라넷 제주' },
      { time: '13:30', name: 'Bảo tàng Nghệ thuật Jeju', detail: 'Tham quan phòng trưng bày trong nhà và nghỉ giữa ngày mưa.', priceKRW: 2000, mapQuery: '제주도립미술관' },
      { time: '16:00', name: 'O’sulloc Tea Museum', detail: 'Tìm hiểu văn hóa trà và thưởng thức đồ uống trong không gian có mái che.', priceKRW: 0, mapQuery: '오설록 티뮤지엄 Jeju' },
    ] },
  },
};

const genericWeatherPlan = (city: string, weather: 'sunny' | 'rainy'): WeatherPlan => weather === 'sunny'
  ? { title: 'Plan A · Không gian ngoài trời', stops: [
    { time: '09:00', name: `Công viên trung tâm ${city}`, detail: 'Đi bộ thư giãn, kiểm tra thời tiết và giờ mở cửa trước khi đi.', priceKRW: 0, mapQuery: `${city} 공원` },
    { time: '12:00', name: `Chợ địa phương ${city}`, detail: 'Dạo chợ và thử món ăn địa phương.', priceKRW: 10000, mapQuery: `${city} 전통시장` },
    { time: '15:00', name: `Đường dạo cảnh quan ${city}`, detail: 'Chọn cung đi bộ ngắn phù hợp với thời tiết trong ngày.', priceKRW: 0, mapQuery: `${city} 산책로` },
  ] }
  : { title: 'Plan B · Điểm tham quan trong nhà', stops: [
    { time: '10:00', name: `Bảo tàng địa phương ${city}`, detail: 'Tìm hiểu lịch sử vùng trong không gian có mái che.', priceKRW: 0, mapQuery: `${city} 박물관` },
    { time: '13:00', name: `Trung tâm mua sắm ${city}`, detail: 'Ăn trưa và nghỉ chân trong khu phức hợp trong nhà.', priceKRW: 0, mapQuery: `${city} 쇼핑몰` },
    { time: '16:00', name: `Quán trà địa phương ${city}`, detail: 'Thử đồ uống ấm và thư giãn trước khi kết thúc ngày.', priceKRW: 8000, mapQuery: `${city} 전통찻집` },
  ] };

const TravelStyleDetails: React.FC<{ id: string; city: string; customBudget: string }> = ({ id, city, customBudget }) => {
  const [weather, setWeather] = useState<'sunny' | 'rainy'>('sunny');
  const [season, setSeason] = useState<Season>(currentSeason);
  const style = getTravelStyle(id);
  if (!style) return null;

  const enteredAmount = Number(customBudget.replace(/[^\d.]/g, ''));
  const hasBudget = Number.isFinite(enteredAmount) && enteredAmount > 0;
  const hotelLimit = hasBudget ? enteredAmount * 0.4 : null;
  const mealLimit = hasBudget ? (enteredAmount * 0.3) / 3 : null;
  const activityLimit = hasBudget ? enteredAmount * 0.3 : null;
  const matchedCity = (Object.keys(cityAliases) as Array<keyof typeof cityAliases>).find((name) => cityAliases[name].some((alias) => city.toLowerCase().includes(alias)));
  const regionalClimate: keyof typeof seasonalCityOutfits.spring = matchedCity || 'other';
  const outfitSuggestion = `${style.photoGuide.recommendedOOTD} ${seasonalCityOutfits[season][regionalClimate]}`;
  const weatherPlan = (weatherPlansByCity[matchedCity || ''] || { sunny: genericWeatherPlan(city, 'sunny'), rainy: genericWeatherPlan(city, 'rainy') })[weather];
  const weatherPlanTotal = weatherPlan.stops.reduce((total, stop) => total + stop.priceKRW, 0);
  const hotelPool = hotelOptionsByCity[matchedCity || ''] || [
    { name: `Guesthouse tại ${city}`, area: `${city} · khu trung tâm`, pricePerNight: 40000, image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=700&q=80', query: `${city} 게스트하우스` },
    { name: `Business hotel tại ${city}`, area: `${city} · gần ga`, pricePerNight: 80000, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=700&q=80', query: `${city} 비즈니스 호텔` },
    { name: `Boutique stay tại ${city}`, area: `${city} · lưu trú trải nghiệm`, pricePerNight: 150000, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=700&q=80', query: `${city} 부티크 호텔` },
  ];
  const hotels = hotelPool.filter((hotel) => hotelLimit === null || hotel.pricePerNight <= hotelLimit);
  const cityFood = style.mustTryFoods.filter((food) => !matchedCity || cityAliases[matchedCity].some((alias) => `${food.where} ${food.name}`.toLowerCase().includes(alias)));
  const foodPool = cityFood.length ? cityFood : style.mustTryFoods;
  const foods = foodPool.filter((food) => mealLimit === null || food.pricePerMeal <= mealLimit);

  return <article className="travel-style-detail-card" aria-live="polite">
    <header className="travel-style-detail-heading">
      <div><p className="section-kicker">여행 스타일 · PHONG CÁCH DU LỊCH</p><h3>{style.title.vi}<span>{style.title.ko}</span></h3><p>{style.description}</p></div>
      <div className="travel-style-budget"><small>NGÂN SÁCH THAM KHẢO</small><b>{style.budgetRange.krwPerDay}</b><span>{style.budgetRange.level} · / người / ngày</span></div>
    </header>
    {hasBudget && <section className="style-budget-live" aria-live="polite"><div className="style-budget-live-heading"><strong>Đang lọc theo <span className="notranslate" translate="no">{formatKrw(enteredAmount)}</span> / ngày</strong><span>Phân bổ ngân sách</span></div><div className="style-budget-live-values"><span>🏨 Khách sạn tối đa <b><span className="notranslate" translate="no">{formatKrw(hotelLimit!)}</span> / đêm</b></span><span>🍜 Ăn uống tối đa <b><span className="notranslate" translate="no">{formatKrw(mealLimit!)}</span> / bữa</b></span><span>✨ Mua sắm & trải nghiệm <b><span className="notranslate" translate="no">{formatKrw(activityLimit!)}</span></b></span></div><div className="style-budget-progress">{[['Khách sạn', 40], ['Ăn uống', 30], ['Mua sắm & trải nghiệm', 30]].map(([label, share]) => <div className="style-budget-progress-item" key={label}><div><span>{label}</span><b>{share}%</b></div><i role="progressbar" aria-label={`${label}: ${share}% tổng ngân sách`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number(share)}><span style={{ width: `${share}%` }}/></i></div>)}</div></section>}
    <section className="weather-plan-card" aria-live="polite">
      <div className="weather-plan-heading"><div><p className="section-kicker">LỊCH TRÌNH LINH HOẠT THEO THỜI TIẾT</p><h4>Plan A / Plan B · {city}</h4><p>Đổi phương án để thay các điểm ngoài trời bằng lựa chọn có mái che.</p></div><span aria-hidden="true">{weather === 'sunny' ? '☀️' : '🌧️'}</span></div>
      <div className="weather-plan-toggle" role="group" aria-label="Chọn tình hình thời tiết"><button type="button" className={weather === 'sunny' ? 'active' : ''} aria-pressed={weather === 'sunny'} onClick={() => setWeather('sunny')}>☀️ Chơi đẹp (Sunny)</button><button type="button" className={weather === 'rainy' ? 'active rainy' : ''} aria-pressed={weather === 'rainy'} onClick={() => setWeather('rainy')}>🌧️ Mưa/Lạnh (Rainy/Cold)</button></div>
      {weather === 'rainy' && <span className="weather-plan-badge">✓ Đã chuyển sang Plan B (Tránh thời tiết xấu)</span>}
      <div className="weather-plan-summary"><strong>{weatherPlan.title}</strong><span>Tổng dự tính: <span className="notranslate" translate="no">{formatKrw(weatherPlanTotal)}</span> / người</span></div>
      <div className="weather-plan-stops">{weatherPlan.stops.map((stop) => <article key={stop.name}><time>{stop.time}</time><div><strong>{stop.name}</strong><p>{stop.detail}</p><a href={naverSearch(stop.mapQuery)} target="_blank" rel="noreferrer">Xem vị trí trên bản đồ ↗</a></div><b>{stop.priceKRW ? <span className="notranslate" translate="no">{formatKrw(stop.priceKRW)}</span> : 'Miễn phí'}</b></article>)}</div>
      <small className="weather-plan-note">Chi phí là mức tham khảo cho các điểm có vé/dịch vụ; chưa gồm ăn uống và di chuyển. Hãy kiểm tra giờ mở cửa, giá vé và dự báo thời tiết trước khi đi.</small>
    </section>
    <div className="travel-style-facts"><section><h4>✦ Trải nghiệm nên thử</h4><ul>{style.highlights.map((item) => <li key={item}>{item}</li>)}</ul></section><section><h4>🍂 Mùa phù hợp</h4><p>{style.bestSeason}</p><h4>✳ Mẹo địa phương</h4><ul>{style.localTips.map((tip) => <li key={tip}>{tip}</li>)}</ul></section></div>
    <section className="photo-guide-card">
      <header className="photo-guide-heading"><div><p className="section-kicker">PHOTO SPOT GUIDE · KABOCHA</p><h4>Gợi ý chụp ảnh & check-in</h4><p>Mẹo nhỏ để lưu lại đúng không khí của chuyến đi {style.title.vi.toLowerCase()}.</p><label className="photo-season-picker">Mùa đi du lịch<select value={season} onChange={(event) => setSeason(event.target.value as Season)}>{seasonOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label></div><span aria-hidden="true">📸</span></header>
      <div className="photo-guide-facts">
        <article><span aria-hidden="true">🕒</span><div><small>GOLDEN HOUR</small><strong>{style.photoGuide.goldenHour}</strong></div></article>
        <article><span aria-hidden="true">👕</span><div><small>OOTD · {seasonOptions.find((option) => option.value === season)?.label.toUpperCase()} · {city.toUpperCase()}</small><strong>{outfitSuggestion}</strong></div></article>
        <article><span aria-hidden="true">📷</span><div><small>GÓC MÁY & BỐ CỤC</small><strong>{style.photoGuide.angleTips}</strong></div></article>
      </div>
      <div className="photo-guide-inspiration">
        <article><h5>🧍 Dáng chụp tự nhiên</h5><ul>{style.photoGuide.poseIdeas.map((pose) => <li key={pose}>{pose}</li>)}</ul></article>
        <article><h5>🎨 Tông màu gợi ý</h5><p>{style.photoGuide.presetVibe}</p></article>
      </div>
      <div className="photo-guide-spots"><div className="photo-guide-spots-title"><h5>📍 Điểm check-in hợp phong cách</h5><span>{style.photoGuide.spotDetails.length} GỢI Ý</span></div><div className="photo-guide-spot-grid">{style.photoGuide.spotDetails.map((spot, index) => {
        const normalizedName = spot.spotName.toLocaleLowerCase();
        const exactImage = style.spotlights.find((candidate) => {
          const candidateName = candidate.name.toLocaleLowerCase();
          return candidateName.includes(normalizedName) || normalizedName.includes(candidateName);
        });
        const address = spot.address.toLocaleLowerCase();
        const cityKeyword = /seoul|서울/.test(address) ? /seoul|서울/ : /busan|부산/.test(address) ? /busan|부산/ : /jeju|제주/.test(address) ? /jeju|제주/ : /gyeongju|경주/.test(address) ? /gyeongju|경주/ : null;
        const regionalImage = cityKeyword ? style.spotlights.find((candidate) => cityKeyword.test(`${candidate.name} ${candidate.description}`.toLocaleLowerCase())) : undefined;
        const image = exactImage?.image || regionalImage?.image || style.spotlights[index % style.spotlights.length]?.image;
        return <article key={spot.spotName}><img src={image} alt={`Ảnh gợi ý tại ${spot.spotName}`} loading="lazy"/><div><strong>{spot.spotName}</strong><address>{spot.address}</address><p><b>Mẹo chụp:</b> {spot.photoTip}</p></div></article>;
      })}</div></div>
    </section>
    <section className="travel-style-recommendations">
      <div className="travel-style-foods"><div className="style-budget-section-heading"><div><h4>🍜 Quán ăn & món nên thử tại {city}</h4><p>{hasBudget ? `Giới hạn mỗi bữa ${formatKrw(mealLimit!)} · lọc tự động theo ngân sách` : 'Nhập ngân sách ở phía trên để lọc theo mức giá mỗi bữa.'}</p></div><span>{foods.length} GỢI Ý</span></div><div>{foods.map((food) => <article key={food.name}><strong>{food.name}</strong><span>{food.where}</span><b className="style-card-price">Khoảng <span className="notranslate" translate="no">{formatKrw(food.pricePerMeal)}</span> / bữa</b><p>{food.note}</p><a href={naverSearch(`${food.where} ${food.name}`)} target="_blank" rel="noreferrer">Xem quán trên bản đồ ↗</a></article>)}{foods.length === 0 && <p className="style-budget-empty">Chưa có quán ăn trong danh sách phù hợp với hạn mức mỗi bữa. Tăng ngân sách để xem thêm lựa chọn.</p>}</div></div>
      <section className="travel-style-hotels"><div className="style-budget-section-heading"><div><h4>🏨 Nơi lưu trú tại {city}</h4><p>{hasBudget ? `Tối đa ${formatKrw(hotelLimit!)} / đêm · chỉ hiện lựa chọn trong hạn mức` : 'Nhập ngân sách để lọc theo giá phòng mỗi đêm.'}</p></div><span>{hotels.length} GỢI Ý</span></div><div className="travel-style-hotel-grid">{hotels.map((hotel) => <article key={hotel.name}><img src={hotel.image} alt={hotel.name} loading="lazy"/><div><strong>{hotel.name}</strong><span>{hotel.area}</span><b><span className="notranslate" translate="no">{formatKrw(hotel.pricePerNight)}</span> / đêm · giá tham khảo</b><a href={naverSearch(hotel.query)} target="_blank" rel="noreferrer">Xem khu vực trên bản đồ ↗</a></div></article>)}{hotels.length === 0 && <p className="style-budget-empty">Ngân sách lưu trú chưa đủ cho các mức giá tham khảo này. Tăng số tiền để xem nơi ở phù hợp.</p>}</div></section>
    </section>
    <section className="travel-style-spotlights"><div className="travel-style-section-title"><div><h4>📍 Điểm nổi bật</h4><p>Gợi ý tiêu biểu cho phong cách này, có thể mở tọa độ trên bản đồ.</p></div><span>ĐANG XEM: {city.toUpperCase()}</span></div><div className="travel-style-spotlight-grid">{style.spotlights.map((spot) => <a key={spot.name} className="travel-style-spotlight" href={`https://www.google.com/maps?q=${spot.lat},${spot.lng}`} target="_blank" rel="noreferrer"><img src={spot.image} alt={spot.name} loading="lazy"/><div><strong>{spot.name}</strong><p>{spot.description}</p><small>{spot.lat.toFixed(4)}, {spot.lng.toFixed(4)} · Mở bản đồ ↗</small></div></a>)}</div></section>
    <p className="travel-style-budget-note">{style.budgetRange.note} Giá khách sạn và món ăn trên đây là mức tham khảo; hãy kiểm tra giá thực tế trước khi đặt.</p>
  </article>;
};

export default TravelStyleDetails;
