import React, { useEffect, useState } from 'react';
import destinations from '../data/destinations';
import nearbyPlaces from '../data/nearbyPlaces';
import nearbyPlacesExtra from '../data/nearbyPlacesExtra';
import nearbyPlacesMore from '../data/nearbyPlacesMore';
import travelGuides from '../data/travelGuides';
import { getNaverMapUrl } from '../utils/naverMaps';
import { formatKRW } from '../utils/currency';
import {
  clearSharedCityItinerary,
  MyItineraryScheduleItem,
  MyItineraryStyle,
  readSharedItineraryResult,
  saveGeneratedCityItinerary,
  SharedItineraryDay,
  subscribeToSharedItinerary,
  updateSharedPlannerStop,
} from '../utils/sharedItinerary';

type StyleKey = MyItineraryStyle;
type ScheduleItem = MyItineraryScheduleItem;
type ItineraryDay = SharedItineraryDay & { destination: typeof destinations[number] };

const restoreItineraryDays = (days: SharedItineraryDay[]): ItineraryDay[] =>
  days.flatMap((day) => {
    const destination = destinations.find((place) => place.id === day.destinationId);
    return destination ? [{ ...day, destination }] : [];
  });

const storeItineraryDays = (days: ItineraryDay[]): SharedItineraryDay[] =>
  days.map(({ destination, ...day }) => ({ ...day, destinationId: destination.id }));
const themeWords: Record<StyleKey, string[]> = {
  food: ['chợ','market','food','món','ẩm thực','quán','ăn','café','cà phê'], shopping: ['mua sắm','shopping','phố','cửa hàng','shop','pop-up'],
  history: ['cung','đền','chùa','làng','di tích','bảo tàng','cổ','văn hóa','hanok','palace','temple'], nature: ['biển','bãi','núi','công viên','đảo','rừng','đường mòn','thác','vườn','national park','nature'],
};
const regionalDayTrips: Record<number, number[]> = {
  1:[14,5,17,16,15],2:[4,22,12,11,18],3:[24,25,23],4:[2,10,9,18],5:[1,17,14],6:[7,15,18],7:[6,15,18],8:[28,20,21,29],9:[4,10,28],10:[4,2,9,18],
  11:[20,12,21,29],12:[22,2,11,20],13:[28,14,8],14:[1,5,17,16],15:[16,7,1,14],16:[15,1,7],17:[1,5,14,16],18:[4,2,10],19:[2,4,10],20:[11,29,21,8],
  21:[20,29,11,8],22:[12,2,11],23:[25,24,3],24:[3,25,23],25:[23,24,3],26:[1,5,14,17],27:[1,5,14,17],28:[13,8,9,20],29:[20,11,21,8],
};
const styleExperience: Record<StyleKey, { label: string; title: string; description: string }> = {
  food: { label: 'Foodie mission', title: 'Thử thách săn món địa phương', description: 'Chọn một món đặc sản chưa thử, ghé chợ hoặc quán gia đình và ghi lại tên món bằng tiếng Hàn để tìm lần sau.' },
  shopping: { label: 'Local shopping', title: 'Săn món quà chỉ vùng này mới có', description: 'Dạo cửa hàng địa phương, xem đồ thủ công hoặc đặc sản đóng gói; so sánh giá và hỏi chính sách hoàn thuế nếu đủ điều kiện.' },
  history: { label: 'Cultural moment', title: 'Chạm vào câu chuyện bản địa', description: 'Dành thời gian đọc bảng giới thiệu, thử workshop hoặc trải nghiệm trang phục truyền thống nếu có tại điểm đến.' },
  nature: { label: 'Slow travel', title: 'Khoảng nghỉ giữa thiên nhiên', description: 'Đi bộ một đoạn ngắn, ngắm cảnh và dành thời gian nghỉ tại công viên, bờ biển hoặc quán cà phê có tầm nhìn.' },
};

const quizzes: Record<string, { question: string; choices: string[]; answer: number; fact: string }> = {
  seoul: { question: 'Món ăn nổi tiếng thường được thưởng thức ở Chợ Gwangjang là gì?', choices: ['Bindaetteok (bánh đậu xanh)', 'Heuk dwaeji (thịt heo đen)', 'Dwaeji gukbap (canh cơm thịt heo)', 'Galchi jorim (cá hầm cay)'], answer: 0, fact: 'Bindaetteok nóng giòn là món ăn quen thuộc ở Chợ Gwangjang, Seoul.' },
  busan: { question: 'Món mì lạnh nào là đặc sản được yêu thích ở Busan?', choices: ['Naengmyeon', 'Milmyeon', 'Jajangmyeon', 'Kalguksu'], answer: 1, fact: 'Milmyeon là món mì lúa mì mát lạnh gắn liền với Busan.' },
  jeju: { question: 'Loại thịt nào là đặc sản nổi tiếng của đảo Jeju?', choices: ['Bò Hanwoo', 'Vịt hun khói', 'Heo đen Jeju', 'Gà dakgalbi'], answer: 2, fact: 'Heuk dwaeji, hay thịt heo đen Jeju, thường được nướng và ăn cùng rau cuốn.' },
};
const quizCityNames: Record<string, string> = { seoul: 'Seoul', busan: 'Busan', jeju: 'Jeju' };

const styleOptions: { key: StyleKey; label: string; icon: string }[] = [
  { key: 'food', label: 'Ẩm thực', icon: '🍜' }, { key: 'shopping', label: 'Mua sắm', icon: '🛍️' },
  { key: 'history', label: 'Lịch sử', icon: '🏯' }, { key: 'nature', label: 'Thiên nhiên', icon: '🌿' },
];
const formatKrw = formatKRW;
// Reference estimates, not live provider prices. Amounts are KRW per person unless noted otherwise.
const estimateStopCost = (item: ScheduleItem) => {
  if (/ăn sáng/i.test(item.title)) return 10000;
  if (/ăn trưa/i.test(item.title)) return 16000;
  if (/bữa tối/i.test(item.title)) return 18000;
  if (/ăn nhẹ|chợ địa phương/i.test(item.title)) return 9000;
  if (/di chuyển/i.test(item.category)) return /đến /i.test(item.title) ? 45000 : 4000;
  if (/tham quan/i.test(item.category)) return 10000;
  if (/foodie/i.test(item.category)) return 15000;
  if (/shopping/i.test(item.category)) return 25000;
  if (/cultural/i.test(item.category)) return 18000;
  if (/slow travel/i.test(item.category)) return 5000;
  return 12000;
};
const estimateNightlyStay = (cityId: number) => cityId === 1 ? 45000 : cityId === 2 || cityId === 3 ? 40000 : 35000;

const InteractiveTravelFeatures: React.FC<{ initialCityId?: number; cityLocked?: boolean }> = ({ initialCityId, cityLocked = false }) => {
  const [sharedSnapshot, setSharedSnapshot] = useState(readSharedItineraryResult);
  const initialCityPlan = initialCityId
    ? sharedSnapshot.state.cityPlans[String(initialCityId)]
    : Object.values(sharedSnapshot.state.cityPlans).find((plan) => plan.itinerary.length > 0);
  const [activeQuiz, setActiveQuiz] = useState<string | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const [earned, setEarned] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [cityId, setCityId] = useState(initialCityId || initialCityPlan?.cityId || sharedSnapshot.state.selectedDestinationIds[0] || 1);
  const [days, setDays] = useState<number>(initialCityPlan?.days || 3);
  const [styles, setStyles] = useState<StyleKey[]>(initialCityPlan?.styles || ['food', 'history']);
  const [itinerary, setItinerary] = useState<ItineraryDay[]>(restoreItineraryDays(initialCityPlan?.itinerary || []));
  const [itineraryStorageError, setItineraryStorageError] = useState(sharedSnapshot.error ? 'Lịch trình đã lưu không đọc được.' : '');
  const city = destinations.find((place) => place.id === cityId) || destinations[0];
  const stayPerNight = estimateNightlyStay(cityId);
  const overnightCount = Math.max(0, itinerary.length - 1);
  const estimatedStayCost = stayPerNight * overnightCount;
  const dailyStopCosts = itinerary.map((day) => day.items.reduce((sum, item) => sum + estimateStopCost(item), 0));
  const estimatedFoodCost = itinerary.flatMap((day) => day.items).filter((item) => /ăn sáng|ăn trưa|bữa tối|ăn nhẹ|chợ địa phương/i.test(item.title)).reduce((sum, item) => sum + estimateStopCost(item), 0);
  const estimatedTransitCost = itinerary.flatMap((day) => day.items).filter((item) => /di chuyển/i.test(item.category)).reduce((sum, item) => sum + estimateStopCost(item), 0);
  const estimatedActivityCost = itinerary.flatMap((day) => day.items).filter((item) => !/ăn sáng|ăn trưa|bữa tối|ăn nhẹ|chợ địa phương/i.test(item.title) && !/di chuyển/i.test(item.category)).reduce((sum, item) => sum + estimateStopCost(item), 0);
  const estimatedTripCost = estimatedStayCost + estimatedFoodCost + estimatedTransitCost + estimatedActivityCost;
  const extraDayTripCount = Math.min(Math.max(days - 3, 0), regionalDayTrips[cityId]?.length || 0);
  const itineraryLengthHint = days === 2
    ? '2 ngày: ngày đầu khám phá khu trung tâm, ngày thứ hai đổi sang khu vực khác và thử thêm món địa phương.'
    : days === 3
      ? '3 ngày tập trung vào các điểm nổi bật, món địa phương và khu phố trong thành phố.'
      : `${days} ngày gồm 3 ngày khám phá trung tâm${extraDayTripCount ? ` và ${extraDayTripCount} chuyến đi trong ngày đến điểm lân cận` : ''}${days - 3 > extraDayTripCount ? ', thêm ngày tự do để nghỉ hoặc trải nghiệm sâu hơn' : ''}.`;

  useEffect(() => {
    return subscribeToSharedItinerary((result) => {
      setSharedSnapshot(result);
      setItineraryStorageError(result.error ? 'Lịch trình đã lưu không đọc được.' : '');
    });
  }, []);

  useEffect(() => {
    const saved = sharedSnapshot.state.cityPlans[String(cityId)];
    if (saved) {
      setDays((current) => current === saved.days ? current : saved.days);
      setStyles((current) => JSON.stringify(current) === JSON.stringify(saved.styles) ? current : saved.styles);
    }
    const restored = restoreItineraryDays(saved?.itinerary || []);
    setItinerary((current) => JSON.stringify(current) === JSON.stringify(restored) ? current : restored);
  }, [cityId, sharedSnapshot]);

  useEffect(() => {
    if (!itinerary.length) return;
    const result = saveGeneratedCityItinerary({
      cityId,
      days: days as 2 | 3 | 5 | 7,
      styles,
      itinerary: storeItineraryDays(itinerary),
    });
    setItineraryStorageError(result.saved ? '' : 'Không thể lưu lịch trình vào bộ nhớ thiết bị.');
  }, [cityId, days, styles, itinerary]);

  const toggleStyle = (key: StyleKey) => setStyles((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  const clearCurrentItinerary = () => {
    clearSharedCityItinerary(cityId);
    setItinerary([]);
  };
  const selectCity = (nextCityId: number) => {
    const saved = readSharedItineraryResult().state.cityPlans[String(nextCityId)];
    setCityId(nextCityId);
    setDays(saved?.days || 3);
    setStyles(saved?.styles || ['food', 'history']);
    setItinerary(restoreItineraryDays(saved?.itinerary || []));
  };
  const makePlan = () => {
    const selectedStyles = styles.length ? styles : ['food', 'history'] as StyleKey[];
    const tripIds = regionalDayTrips[cityId] || [];
    const usedSpotKeys = new Set<string>();
    const rankedSpots = (destinationId: number) => {
      const raw = [...(nearbyPlaces[destinationId] || []), ...(nearbyPlacesExtra[destinationId] || []), ...(nearbyPlacesMore[destinationId] || [])];
      const unique = raw.filter((place, index) => raw.findIndex((candidate) => candidate.koreanName === place.koreanName) === index);
      return unique.sort((a, b) => {
        const score = (place: typeof a) => selectedStyles.reduce((total, key) => total + (themeWords[key].some((word) => `${place.name} ${place.description}`.toLowerCase().includes(word)) ? 1 : 0), 0);
        return score(b) - score(a);
      });
    };
    const ownSpots = rankedSpots(cityId);
    const plan: ItineraryDay[] = Array.from({ length: days }, (_, dayIndex) => {
      const tripId = dayIndex >= 3 ? tripIds[dayIndex - 3] : undefined;
      const dayDestination = destinations.find((place) => place.id === tripId) || city;
      const guide = travelGuides[dayDestination.id] || travelGuides[cityId] || travelGuides[1];
      const areaSpots = tripId ? rankedSpots(tripId) : ownSpots;
      const startAt = tripId ? 0 : dayIndex * 3;
      const pickSpot = (slot: number) => {
        for (let offset = 0; offset < areaSpots.length; offset += 1) {
          const candidate = areaSpots[(startAt + slot + offset) % areaSpots.length];
          const key = candidate.koreanName.trim().toLocaleLowerCase();
          if (key && !usedSpotKeys.has(key)) {
            usedSpotKeys.add(key);
            return candidate;
          }
        }
        return { name: `Khám phá tự do tại ${dayDestination.name}`, koreanName: '', description: `Dành thời gian nghỉ ngơi hoặc chọn một điểm phù hợp gần nơi bạn đang ở tại ${dayDestination.name}.` };
      };
      const first = pickSpot(0);
      const second = pickSpot(1);
      const third = pickSpot(2);
      const dishes = guide.localFood.filter((dish) => typeof dish === 'string' && dish.trim());
      const localDish = (offset: number) => dishes.length ? dishes[(dayIndex + offset) % dishes.length] : 'món ăn địa phương';
      const focus = selectedStyles[dayIndex % selectedStyles.length];
      const experience = styleExperience[focus];
      const isDayTrip = Boolean(tripId);
      const isFlexibleDay = dayIndex >= 3 && !tripId;
      const dayTheme = isDayTrip ? `Ngoại ô · ${dayDestination.name}` : isFlexibleDay ? 'Ngày tự do · trải nghiệm sâu' : ['Làm quen thành phố', 'Ăn ngon & khám phá khu phố', 'Trải nghiệm theo sở thích'][dayIndex % 3];
      const intro = isDayTrip
        ? `Đổi không khí với chuyến đi trong ngày từ ${city.name} đến ${dayDestination.name}. Tập trung vào các điểm cùng khu vực; dành thêm thời gian cho chặng tàu/bus và kiểm tra chuyến về cuối ngày.`
        : isFlexibleDay
          ? `Ngày bổ sung ở ${city.name}: chọn lại khu vực yêu thích, ghé những điểm chưa kịp thăm hoặc đổi lịch theo thời tiết. Giữ khoảng nghỉ dài để chuyến đi 7 ngày thoải mái hơn.`
          : [`Khám phá những điểm tiêu biểu gần trung tâm ${city.name}, đi bộ vừa phải và làm quen nhịp sống địa phương.`, `Dành một ngày cho ẩm thực, khu phố và các trải nghiệm được chọn theo gu ${styleOptions.find((item) => item.key === focus)?.label.toLowerCase()}.`, `Đi chậm hơn, ghé các điểm còn lại và dành thời gian thư giãn thay vì chạy theo quá nhiều nơi.`][dayIndex % 3];
      const transit = isDayTrip
        ? `Đi sớm bằng tàu hoặc xe liên tỉnh; kiểm tra lịch chạy và mua vé khứ hồi nếu cần. Tại ${dayDestination.name}, ${guide.transit}`
        : `Gom các điểm gần nhau trong cùng buổi. ${guide.transit}`;
      const items: ScheduleItem[] = [
        { time: isDayTrip ? '07:00' : '08:00', duration: '60 phút', title: `Ăn sáng · ${localDish(0)}`, detail: `Chọn quán gần nơi lưu trú tại ${dayDestination.name}; ngày đi xa nên ăn sớm và chuẩn bị nước uống.`, category: 'Ăn uống' },
        { time: isDayTrip ? '08:00' : '09:15', duration: isDayTrip ? '60–120 phút' : '90 phút', title: isDayTrip ? `Di chuyển đến ${dayDestination.name}` : `${first.name} · điểm dừng buổi sáng`, detail: isDayTrip ? transit : `${first.description} Dành khoảng 1–1,5 giờ để tham quan, chụp ảnh và khám phá quanh điểm này.`, category: isDayTrip ? 'Di chuyển' : 'Tham quan', mapQuery: isDayTrip ? dayDestination.name : first.koreanName },
        { time: isDayTrip ? '10:00' : '11:00', duration: '75 phút', title: isDayTrip ? `${first.name} · khám phá vùng mới` : `Ăn nhẹ / chợ địa phương · ${localDish(1)}`, detail: isDayTrip ? `${first.description} Đây là điểm chính của chuyến đi trong ngày; kiểm tra giờ mở cửa và thời gian quay lại ga.` : `Thử món ${localDish(1)} gần khu vực đang tham quan, nghỉ ngắn trước chặng tiếp theo.`, category: isDayTrip ? 'Tham quan' : 'Ẩm thực', mapQuery: isDayTrip ? first.koreanName : undefined },
        { time: '12:15', duration: '75 phút', title: `Ăn trưa · ${localDish(1)}`, detail: `Ưu tiên món đặc trưng của ${dayDestination.name}; xem thực đơn và giá trước khi gọi món.`, category: 'Ăn uống' },
        { time: '13:45', duration: '120 phút', title: `${second.name} · trải nghiệm buổi chiều`, detail: `${second.description} Dành thời gian đi bộ, tham quan hoặc chụp ảnh, không xếp lịch quá sát.`, category: 'Trải nghiệm', mapQuery: second.koreanName },
        { time: '16:00', duration: '60 phút', title: `${experience.title} · ${dayDestination.name}`, detail: experience.description, category: experience.label },
        { time: '17:15', duration: '75 phút', title: `${third.name} · ngắm cảnh cuối ngày`, detail: `${third.description} Ánh sáng cuối chiều thường hợp để dạo bộ; kiểm tra giờ đóng cửa nếu là điểm có vé.`, category: 'Tham quan', mapQuery: third.koreanName },
        { time: '19:00', duration: isDayTrip ? '90 phút + chặng về' : '90 phút', title: `Bữa tối · ${localDish(2)}`, detail: isDayTrip ? `Ăn tối sớm gần ga hoặc khu trung tâm ${dayDestination.name}, sau đó quay về ${city.name} theo chuyến đã kiểm tra trước.` : `Khép lại ngày bằng món địa phương khác bữa trưa rồi trở về nơi lưu trú bằng phương tiện công cộng hoặc taxi.`, category: 'Ăn uống' },
      ];
      return { destinationId: dayDestination.id, destination: dayDestination, theme: dayTheme, intro, items, plannerSchedule: '' };
    });
    setItinerary(plan);
    const result = saveGeneratedCityItinerary({
      cityId,
      days: days as 2 | 3 | 5 | 7,
      styles,
      itinerary: storeItineraryDays(plan),
    }, true);
    setItineraryStorageError(result.saved ? '' : 'Không thể lưu lịch trình vào bộ nhớ thiết bị.');
  };
  const quiz = activeQuiz ? quizzes[activeQuiz] : null;
  // Accessibility: close the dialog with the Escape key.
  useEffect(() => {
    if (!quiz) return undefined;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setActiveQuiz(null); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quiz]);
  const chooseAnswer = (index: number) => {
    if (!quiz || answer !== null) return;
    setAnswer(index);
    if (index === quiz.answer && activeQuiz && !earned.includes(activeQuiz)) { setScore((points) => points + 10); setEarned((list) => [...list, activeQuiz]); }
  };

  return <section className={`interactive-travel section-wrap${cityLocked ? ' city-itinerary-embedded' : ''}`} id={cityLocked ? undefined : 'interactive-map'}>
    <div className="interactive-heading"><div><p className="section-kicker">KHÁM PHÁ THEO CÁCH CỦA BẠN <span>✳</span></p><h2>Lên lịch trình,<br/><em>đi theo gu của bạn.</em></h2></div><p>{cityLocked ? `Thiết kế lịch trình chi tiết riêng cho ${city.name}: chọn số ngày, sở thích và xem gợi ý theo từng khung giờ.` : 'Chọn một trong 29 điểm đến trên bản đồ chính, rồi tạo lịch trình theo từng khung giờ. Thử thách du lịch vẫn có thể mở tại đây.'}</p></div>
    {!cityLocked && <div className="detective-quick-start"><div><strong>🕵️ Thám tử du lịch</strong><span>Trả lời câu hỏi về ẩm thực địa phương để ghi điểm.</span></div>{(['seoul', 'busan', 'jeju'] as const).map((quizId) => <button key={quizId} onClick={() => { selectCity(({ seoul: 1, busan: 2, jeju: 3 })[quizId]); setActiveQuiz(quizId); setAnswer(null); }}>{quizCityNames[quizId]} · Chơi +10 ↗</button>)}<b>⭐ {score} điểm</b></div>}
    <div className="itinerary-builder" id={cityLocked ? undefined : 'itinerary-builder'}><div className="itinerary-builder-heading"><span>✈</span><div><p className="section-kicker">LỊCH TRÌNH THÔNG MINH</p><h3>Lịch trình chi tiết tại {city.name}</h3><p>{cityLocked ? 'Chọn số ngày và sở thích. Lịch trình gồm giờ tham quan, ăn uống, nghỉ chân và cách di chuyển tại thành phố này.' : 'Chọn một trong 29 điểm đến, số ngày và sở thích. Lịch trình gồm giờ tham quan, ăn uống, nghỉ chân và cách di chuyển.'}</p></div></div>
      <div className="itinerary-controls">{cityLocked ? <div className="itinerary-city-fixed"><span>📍 Thành phố</span><strong>{city.emoji} {city.name}</strong><small>{city.koreanName} · lịch trình sẽ tập trung ở đây</small></div> : <label>Thành phố / điểm đến<select value={cityId} onChange={(event) => selectCity(Number(event.target.value))}>{destinations.map((place) => <option key={place.id} value={place.id}>{place.emoji} {place.name} · {place.koreanName}</option>)}</select></label>}<label>Số ngày<select value={days} onChange={(event) => { clearCurrentItinerary(); setDays(Number(event.target.value)); }}><option value={2}>2 ngày</option><option value={3}>3 ngày</option><option value={5}>5 ngày</option><option value={7}>7 ngày</option></select></label></div><p className="itinerary-days-hint">{itineraryLengthHint}</p>
      <fieldset className="itinerary-styles"><legend>Phong cách chuyến đi</legend>{styleOptions.map((option) => <label key={option.key}><input type="checkbox" checked={styles.includes(option.key)} onChange={() => toggleStyle(option.key)}/><span>{option.icon} {option.label}</span></label>)}</fieldset>
      <button className="itinerary-submit" onClick={makePlan}>Tạo lịch trình <span>↗</span></button>
      <section className="itinerary-planner-sync" aria-labelledby="itinerary-planner-sync-title">
        <div><p className="section-kicker">DỮ LIỆU DÙNG CHUNG</p><h4 id="itinerary-planner-sync-title">Lịch trình trong My Planner</h4>
          <p>Ngày chuyến đi và ghi chú theo thành phố được đồng bộ hai chiều với trang Planner.</p>
          <p>Thời gian chuyến đi: {sharedSnapshot.state.planner.startDate || 'chưa chọn'} → {sharedSnapshot.state.planner.endDate || 'chưa chọn'}</p>
        </div>
        {itineraryStorageError && <p className="planner-validation-error" role="alert">{itineraryStorageError}</p>}
        <div className="planner-stop-fields">
          {Array.from(new Set([cityId, ...itinerary.map((day) => day.destinationId)])).map((destinationId) => {
            const stop = sharedSnapshot.state.planner.stops.find((item) => item.destinationId === destinationId);
            const destination = destinations.find((place) => place.id === destinationId);
            if (!destination) return null;
            return <div key={destinationId}>
              <h5>{destination.name}</h5>
              <label htmlFor={`shared-itinerary-date-${destinationId}`}>Ngày tại {destination.name}
                <input id={`shared-itinerary-date-${destinationId}`} type="date" min={sharedSnapshot.state.planner.startDate || undefined} max={sharedSnapshot.state.planner.endDate || undefined} value={stop?.date || ''} onChange={(event) => updateSharedPlannerStop(destinationId, { date: event.target.value })}/>
              </label>
              <label htmlFor={`shared-itinerary-schedule-${destinationId}`}>Ghi chú lịch trong ngày
                <textarea id={`shared-itinerary-schedule-${destinationId}`} rows={3} maxLength={2000} value={stop?.schedule || ''} onChange={(event) => updateSharedPlannerStop(destinationId, { schedule: event.target.value })} placeholder="Nhập ghi chú để đồng bộ với Planner"/>
              </label>
            </div>;
          })}
        </div>
      </section>
      {itinerary.length > 0 && <div className="itinerary-results detailed-itinerary" aria-live="polite">
        <div className="itinerary-results-title"><h4>{days} ngày · {city.name} và vùng lân cận</h4><button onClick={clearCurrentItinerary}>Xoá lịch trình</button></div>
        <section className="itinerary-cost-summary" aria-label="Tổng chi phí ước tính">
          <div className="itinerary-cost-total"><span>TỔNG CHI PHÍ ƯỚC TÍNH · {overnightCount} ĐÊM</span><strong>{formatKrw(estimatedTripCost)}</strong><small>Ước tính cho 1 người, giả định chia sẻ phòng đôi; chưa gồm vé máy bay và chi tiêu cá nhân. Thời gian di chuyển chưa lấy từ dữ liệu giao thông trực tiếp.</small></div>
          <div className="itinerary-cost-breakdown"><span>🏨 Lưu trú <b>{formatKrw(estimatedStayCost)}</b><small>{formatKrw(stayPerNight)} / người / đêm × {overnightCount} đêm</small></span><span>🍜 Ăn uống <b>{formatKrw(estimatedFoodCost)}</b></span><span>🚇 Di chuyển <b>{formatKrw(estimatedTransitCost)}</b></span><span>🎟️ Tham quan & trải nghiệm <b>{formatKrw(estimatedActivityCost)}</b></span></div>
        </section>
        {itinerary.map((day, index) => <article className="itinerary-day" key={index}>
          <header><b>NGÀY {index + 1} · {day.theme}</b><span>{day.destination.name} · {day.destination.region}<strong> · Ước tính {formatKrw(dailyStopCosts[index] + (index < overnightCount ? stayPerNight : 0))}</strong></span></header>
          <p className="itinerary-day-intro">{day.intro}</p>
          <div className="itinerary-timeline">{day.items.map((item, itemIndex) => <div className="itinerary-stop" key={`${item.time}-${itemIndex}`}>
            <time>{item.time}<small>{item.duration}</small></time>
            <div><span>{item.category}</span><h5>{item.title}</h5><p>{item.detail}</p><small className="itinerary-stop-cost">Chi phí dự kiến: {formatKrw(estimateStopCost(item))}</small>{item.mapQuery && <a href={getNaverMapUrl(item.mapQuery, day.destination.koreanName)} target="_blank" rel="noreferrer">Mở vị trí trên Naver Map ↗</a>}</div>
          </div>)}</div>
        </article>)}
      </div>}
    </div>
    {quiz && <div className="quiz-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveQuiz(null); }}><section className="quiz-modal" role="dialog" aria-modal="true" aria-labelledby="quiz-title"><button className="quiz-close" onClick={() => setActiveQuiz(null)} aria-label="Đóng">×</button><span className="quiz-stamp">+10</span><p className="section-kicker">THÁM TỬ DU LỊCH · {quizCityNames[activeQuiz || '']?.toUpperCase()}</p><h3 id="quiz-title">{quiz.question}</h3><div className="quiz-choices">{quiz.choices.map((choice, index) => <button key={choice} onClick={() => chooseAnswer(index)} disabled={answer !== null} className={answer === index ? (index === quiz.answer ? 'correct' : 'incorrect') : answer !== null && index === quiz.answer ? 'correct' : ''}><span>{String.fromCharCode(65 + index)}</span>{choice}</button>)}</div>{answer !== null && <div className={answer === quiz.answer ? 'quiz-feedback success' : 'quiz-feedback'}>{answer === quiz.answer ? <><b>{activeQuiz && earned.includes(activeQuiz) ? 'Bạn đã trả lời đúng!' : 'Chính xác! +10 điểm 🎉'}</b><span>{quiz.fact}</span></> : <><b>Chưa đúng rồi, thử câu khác nhé!</b><button onClick={() => setAnswer(null)}>Chọn lại ↻</button></>}</div>}<small>Điểm hiện tại: ⭐ {score}</small></section></div>}
  </section>;
};

export default InteractiveTravelFeatures;
