import destinations, { Destination } from '../data/destinations';
import nearbyPlaces from '../data/nearbyPlaces';
import nearbyPlacesExtra from '../data/nearbyPlacesExtra';
import nearbyPlacesMore from '../data/nearbyPlacesMore';
import featuredBudgetPlaces, { BudgetVenuePair } from '../data/featuredBudgetPlaces';
import { NearbyPlace } from '../data/nearbyPlaces';
import { getNaverMapUrl } from './naverMaps';
import { formatKRW } from './currency';
import { ServiceKind, TripStyleKey } from '../types';

export const googleRouteDirections = (origin: string, destination: string) => {
  const params = new URLSearchParams({ destination });
  if (origin) params.set('origin', origin);
  return `https://www.google.com/maps/dir/?api=1&${params.toString()}`;
};

export const googleDirections = (query: string) => googleRouteDirections('', query);

export const mapCoordinates: Record<number, { left: string; top: string }> = {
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

export const mapLabelSides: Record<number, 'left' | 'right'> = {
  1: 'left', 2: 'right', 3: 'left', 4: 'right', 5: 'left', 6: 'right', 7: 'right',
  8: 'left', 9: 'right', 10: 'left', 11: 'left', 12: 'right', 13: 'left', 14: 'left',
  15: 'right', 16: 'right', 17: 'left', 18: 'right', 19: 'right', 20: 'right', 21: 'left',
  22: 'right', 23: 'right', 24: 'right', 25: 'left', 26: 'right', 27: 'left', 28: 'left', 29: 'left',
};

export const readTravelRoute = (): { placeId: number | null; spot: NearbyPlace | null; service: ServiceKind | null } => {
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

export const budgetOptions = [
  { name: 'Tiết kiệm', range: '₩70.000–120.000', description: 'Ưu tiên trải nghiệm địa phương, đi bộ và dùng phương tiện công cộng để dành ngân sách cho những điều bạn thích.', stay: 'Hostel, guesthouse hoặc phòng đơn giản; cân nhắc ở gần ga để giảm thời gian và chi phí đi lại.', food: 'Quán ăn bình dân, chợ truyền thống và một vài món đặc sản.', transport: 'Tàu điện ngầm, xe buýt và đi bộ; dùng taxi khi thật cần thiết.', foodSearch: '가성비 맛집' },
  { name: 'Cân bằng', range: '₩120.000–250.000', description: 'Kết hợp thoải mái giữa khám phá, ăn uống và nghỉ ngơi mà vẫn chủ động kiểm soát chi phí.', stay: 'Guesthouse riêng hoặc khách sạn tầm trung ở khu thuận tiện.', food: 'Kết hợp quán địa phương, nhà hàng và cà phê.', transport: 'Phương tiện công cộng là chính, thỉnh thoảng đi taxi để tiết kiệm thời gian.', foodSearch: '현지 맛집' },
  { name: 'Thoải mái', range: 'Từ ₩250.000', description: 'Ưu tiên vị trí lưu trú thuận tiện, trải nghiệm ăn uống đa dạng và linh hoạt thời gian di chuyển.', stay: 'Khách sạn tiện nghi hoặc vị trí trung tâm; giá phòng có thể tăng mạnh vào cuối tuần và mùa cao điểm.', food: 'Thử nhiều nhà hàng, món đặc sản và quán cà phê.', transport: 'Kết hợp tàu điện, taxi và dịch vụ đưa đón tùy lịch trình.', foodSearch: '특별한 맛집' },
];

export const getBudgetBreakdown = (total: number, level: number) => {
  const shares = [[0.45, 0.30, 0.10, 0.10], [0.38, 0.25, 0.10, 0.17], [0.40, 0.22, 0.08, 0.20]][level] || [0.38, 0.25, 0.10, 0.17];
  const [stay, food, transport, activities] = shares.map((share) => Math.floor((total * share) / 1000) * 1000);
  return { total, stay, food, transport, activities, extras: total - stay - food - transport - activities };
};

export const formatKrw = formatKRW;

export const koreanFoodSearchTerm = (food: string) => {
  const aliases: Array<[RegExp, string]> = [
    [/gà hầm sâm|samgyetang/i, '삼계탕'], [/kalguksu/i, '칼국수'], [/thịt nướng|bbq/i, '고기구이'], [/milmyeon/i, '밀면'], [/dwaeji.?gukbap/i, '돼지국밥'], [/jagalchi/i, '자갈치시장 해산물'], [/heo đen/i, '흑돼지'], [/bào ngư|abalone/i, '전복'], [/hallabong/i, '한라봉'], [/ssambap/i, '쌈밥'], [/hwangnam/i, '황남빵'], [/jjajangmyeon/i, '짜장면'], [/mandu/i, '만두'], [/sundubu/i, '순두부'], [/gamja.?jeon|khoai tây/i, '감자전'], [/ojingeo.?sundae/i, '오징어순대'], [/dakgangjeong/i, '닭강정'], [/bibimbap/i, '비빔밥'], [/kongnamul/i, '콩나물국밥'], [/choco pie|초코파이/i, 'PNB 초코파이'], [/jjimdak/i, '안동찜닭'], [/godeungeo|cá thu/i, '간고등어'], [/heotjesabap/i, '헛제사밥'], [/makchang/i, '막창'], [/napjak.?mandu/i, '납작만두'], [/jjolmyeon/i, '쫄면'], [/gejang|cơm cua/i, '게장'], [/gat.?kimchi/i, '갓김치'], [/chungmu.?gimbap/i, '충무김밥'], [/hàu|oyster/i, '굴요리'], [/japchae/i, '잡채'], [/suwon.?galbi/i, '수원갈비'], [/dakgalbi/i, '닭갈비'], [/makguksu/i, '막국수'], [/jangdan/i, '장단콩'], [/mulhoe/i, '물회'], [/gwamegi/i, '과메기'], [/eonyang.?bulgogi/i, '언양불고기'], [/lươn/i, '장어구이'], [/hongeo/i, '홍어'], [/galchi|cá hố/i, '갈치'], [/đậu phụ|tofu/i, '두부요리'], [/cà phê/i, '로컬 카페'], [/trà xanh/i, '녹차'], [/đồ ăn đường phố/i, '길거리음식'], [/tteokbokki/i, '떡볶이'], [/mì|noodle/i, '국수'], [/hải sản|sashimi/i, '해산물'],
  ];
  return aliases.find(([pattern]) => pattern.test(food))?.[1] || (/^[\u3131-\uD79D\s]+$/.test(food) ? food : '향토 음식');
};

export const shoppingOptions = [
  { label: 'Chợ truyền thống, quà địa phương', query: '전통시장 기념품', description: 'Săn đồ ăn vặt và quà địa phương ở chợ, dễ lựa chọn món nhỏ hợp túi tiền.' },
  { label: 'Phố mua sắm, cửa hàng thiết kế', query: '쇼핑거리 편집숍', description: 'Dạo các phố mua sắm, ghé cửa hàng thời trang và tìm món đồ mang dấu ấn thành phố.' },
  { label: 'Trung tâm thương mại, thương hiệu cao cấp', query: '백화점 명품 쇼핑', description: 'Dành thời gian khám phá trung tâm thương mại, thương hiệu lớn và cửa hàng cao cấp.' },
];

export const cityExperiencePlans: Record<number, { title: string; summary: string; style: string; steps: string[] }[]> = {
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

export const getBudgetVenues = (placeId: number, level: number, foods: string[], stayArea: string): BudgetVenuePair => {
  const featuredPlaceId = placeId === 26 ? 1 : placeId;
  const featured = featuredBudgetPlaces[featuredPlaceId]?.[level];
  const destination = destinations.find((place) => place.id === placeId);
  const withKoreanMapFields = (venues: BudgetVenuePair): BudgetVenuePair => ({
    food: { ...venues.food, nameKR: venues.food.nameKR || venues.food.koreanName || venues.food.query, addressKR: venues.food.addressKR || destination?.koreanName },
    shopping: { ...venues.shopping, nameKR: venues.shopping.nameKR || venues.shopping.koreanName || venues.shopping.query, addressKR: venues.shopping.addressKR || destination?.koreanName },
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

export const getBudgetExperience = (placeId: number, level: number, places: NearbyPlace[], venues: BudgetVenuePair) => {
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

export const spotCoverImage = (spot: NearbyPlace, destination: Destination) => {
  const name = `${spot.name} ${spot.koreanName} ${spot.description}`.toLowerCase();
  const covers: Array<[string[], string]> = [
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

export const spotMood = (spot: NearbyPlace) => {
  const name = `${spot.name} ${spot.koreanName}`.toLowerCase();
  if (/궁|hanok|한옥|temple|사찰|palace|궁전|사당/.test(name)) return 'linear-gradient(100deg,rgba(83,32,37,.82),rgba(177,55,48,.16)),linear-gradient(135deg,rgba(245,187,65,.34),transparent 60%)';
  if (/beach|해변|바다|coast|섬|island/.test(name)) return 'linear-gradient(100deg,rgba(13,62,78,.74),rgba(21,133,151,.1)),linear-gradient(135deg,rgba(242,196,105,.3),transparent 58%)';
  if (/market|시장|food|먹거리/.test(name)) return 'linear-gradient(100deg,rgba(94,40,31,.8),rgba(185,84,39,.14)),linear-gradient(135deg,rgba(245,183,69,.35),transparent 58%)';
  if (/hongdae|홍대|성수|street|거리|village|마을/.test(name)) return 'linear-gradient(100deg,rgba(67,36,72,.78),rgba(176,66,106,.18)),linear-gradient(135deg,rgba(238,173,74,.25),transparent 58%)';
  return 'linear-gradient(100deg,rgba(29,62,47,.8),rgba(65,126,84,.14)),linear-gradient(135deg,rgba(226,180,71,.25),transparent 58%)';
};

export const destinationMood = (place: Destination) => {
  if (place.category === 'Biển') return 'linear-gradient(100deg,rgba(12,58,77,.8),rgba(20,124,140,.12)),linear-gradient(130deg,rgba(250,196,101,.2),transparent 55%)';
  if (place.category === 'Thiên nhiên') return 'linear-gradient(100deg,rgba(26,67,49,.8),rgba(50,123,80,.1)),linear-gradient(130deg,rgba(237,190,82,.2),transparent 55%)';
  if (place.category === 'Ẩm thực') return 'linear-gradient(100deg,rgba(104,45,37,.8),rgba(175,87,42,.12)),linear-gradient(130deg,rgba(244,190,81,.22),transparent 55%)';
  return 'linear-gradient(100deg,rgba(67,35,50,.82),rgba(160,68,68,.12)),linear-gradient(130deg,rgba(223,177,76,.2),transparent 55%)';
};

export const allNearbyPlaces = (placeId: number): NearbyPlace[] => {
  const seen = new Set<string>();
  const destination = destinations.find((place) => place.id === placeId);
  return [...(nearbyPlaces[placeId] || []), ...(nearbyPlacesExtra[placeId] || []), ...(nearbyPlacesMore[placeId] || [])].filter((spot) => {
    const key = spot.koreanName.replace(/\s/g, '');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map((spot) => ({ ...spot, nameKR: spot.nameKR || spot.koreanName, addressKR: spot.addressKR || destination?.addressKR || destination?.koreanName }));
};

export const styleKeywords: Record<Exclude<TripStyleKey, 'all'>, RegExp> = {
  healing: /park|beach|coast|lake|garden|forest|cafe|coffee|walk|hill|해변|공원|호수|정원|숲|산책|카페|커피|바다/i,
  food: /market|food|street|seafood|restaurant|cafe|시장|먹거리|음식|맛집|수산|포차|거리|카페/i,
  kculture: /k-pop|pop|fashion|shopping|design|trend|art|music|홍대|성수|명동|케이팝|패션|쇼핑|예술|문화|거리/i,
  adventure: /mountain|national park|trail|hike|cable|climb|beach|surf|bike|rail|한라산|국립공원|설악산|산|등산|해변|레일|케이블|트레킹/i,
  nightlife: /night|evening|bridge|bar|club|light|view|夜|야경|밤|야시장|광안대교|다리|전망|홍대|이태원/i,
  budget: /market|park|beach|street|village|walk|square|시장|공원|해변|거리|마을|산책|광장/i,
  cultural: /palace|temple|museum|hanok|village|shrine|historic|traditional|궁|전각|사찰|절|박물관|한옥|마을|역사|전통|문화재/i,
};

export const getStylePlaces = (placeId: number, style: TripStyleKey): NearbyPlace[] => {
  const places = allNearbyPlaces(placeId);
  if (style === 'all') return places;
  const matcher = styleKeywords[style];
  const matches = places.filter((place) => matcher.test(`${place.name} ${place.koreanName} ${place.description}`));
  const others = places.filter((place) => !matches.includes(place));
  return [...matches, ...others.slice(0, Math.max(0, 4 - matches.length))].slice(0, 8);
};

export const getBudgetFood = (foods: string[], level: number): string[] => {
  const indexByLevel = [1, 0, 2];
  const food = foods[indexByLevel[level]] || foods[0];
  return food ? [food] : [];
};

export const getBudgetPlaces = (placeId: number, level: number): NearbyPlace[] => {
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

export const naverSearch = (query: string, addressKR?: string) => getNaverMapUrl(query, addressKR);
