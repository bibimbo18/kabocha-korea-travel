import { NearbyPlace } from './nearbyPlaces';

const nearbyPlacesExtra: Record<number, NearbyPlace[]> = {
  1: [
    { name: 'Bukchon Hanok Village', koreanName: '북촌한옥마을', description: 'Khu dân cư hanok cổ nằm giữa hai cung điện; hãy giữ yên tĩnh vì đây vẫn là nơi người dân sinh sống.' },
    { name: 'Insadong', koreanName: '인사동', description: 'Phố văn hóa với cửa hàng thủ công, phòng trà và phòng trưng bày nhỏ.' },
    { name: 'Cheonggyecheon Stream', koreanName: '청계천', description: 'Lối đi bộ ven suối giữa trung tâm, thích hợp nghỉ chân sau một ngày tham quan.' },
  ],
  2: [
    { name: 'Haedong Yonggungsa Temple', koreanName: '해동용궁사', description: 'Ngôi chùa ven biển có vị trí đặc biệt bên vách đá và sóng biển.' },
    { name: 'BIFF Square', koreanName: 'BIFF 광장', description: 'Khu phố điện ảnh sôi động gần chợ Gukje và nhiều hàng ăn.' },
    { name: 'Oryukdo Skywalk', koreanName: '오륙도 스카이워크', description: 'Lối đi kính nhìn ra biển và cụm đảo Oryukdo.' },
  ],
  3: [
    { name: 'Seopjikoji', koreanName: '섭지코지', description: 'Mũi đất ven biển với đồng cỏ, đường đi bộ và hải đăng.' },
    { name: 'Manjanggul Lava Tube', koreanName: '만장굴', description: 'Hang dung nham núi lửa nổi tiếng; kiểm tra tình trạng mở cửa trước khi đến.' },
    { name: 'O’Sulloc Tea Museum', koreanName: '오설록 티뮤지엄', description: 'Không gian tìm hiểu trà xanh Jeju cạnh những cánh đồng trà.' },
  ],
  4: [
    { name: 'Cheomseongdae Observatory', koreanName: '첨성대', description: 'Đài thiên văn cổ giữa cánh đồng hoa theo mùa.' },
    { name: 'Woljeonggyo Bridge', koreanName: '월정교', description: 'Cầu gỗ truyền thống bắc qua sông, lung linh khi được thắp sáng.' },
    { name: 'Hwangnidan-gil', koreanName: '황리단길', description: 'Con phố nhỏ có quán cà phê, tiệm bánh và cửa hàng trong nhà hanok.' },
  ],
  5: [
    { name: 'Wolmido Island', koreanName: '월미도', description: 'Khu ven biển có lối dạo bộ, quán ăn và công viên giải trí nhỏ.' },
    { name: 'Incheon Open Port Area', koreanName: '인천 개항장거리', description: 'Khu phố cảng cũ với kiến trúc lịch sử và bảo tàng.' },
    { name: 'Sorae Ecology Park', koreanName: '소래습지생태공원', description: 'Công viên sinh thái với cối xay gió, đầm lầy và đường đi bộ.' },
  ],
  6: [
    { name: 'Jumunjin Breakwater', koreanName: '주문진 방사제', description: 'Bờ chắn sóng nổi tiếng với cảnh biển và góc chụp ảnh.' },
    { name: 'Haslla Art World', koreanName: '하슬라아트월드', description: 'Bảo tàng và công viên điêu khắc hướng ra biển.' },
    { name: 'Jeongdongjin Rail Bike', koreanName: '정동진 레일바이크', description: 'Trải nghiệm đạp xe đường ray ngắm bờ biển; nên kiểm tra lịch hoạt động.' },
  ],
  7: [
    { name: 'Abai Village', koreanName: '아바이마을', description: 'Khu làng ven biển có nét văn hóa riêng và các quán ăn địa phương.' },
    { name: 'Sokcho Beach', koreanName: '속초해수욕장', description: 'Bãi biển gần trung tâm, thuận tiện đi dạo và ngắm bình minh.' },
    { name: 'Seorak Cable Car', koreanName: '설악 케이블카', description: 'Cáp treo đưa khách lên điểm ngắm cảnh trong công viên Seoraksan; hoạt động tùy thời tiết.' },
  ],
  8: [
    { name: 'Jaman Mural Village', koreanName: '자만벽화마을', description: 'Làng nhỏ trên sườn đồi với tranh tường và góc nhìn xuống mái hanok.' },
    { name: 'Deokjin Park', koreanName: '덕진공원', description: 'Công viên hồ nổi tiếng với cầu gỗ và hoa sen theo mùa.' },
    { name: 'Jeondong Catholic Cathedral', koreanName: '전동성당', description: 'Nhà thờ kiến trúc Romanesque gần cổng làng Hanok.' },
  ],
  9: [
    { name: 'Dosan Seowon', koreanName: '도산서원', description: 'Học viện Nho giáo cổ trong khung cảnh yên tĩnh bên núi và sông.' },
    { name: 'Woryeonggyo Bridge', koreanName: '월영교', description: 'Cầu gỗ dài bắc qua hồ, đẹp khi dạo buổi tối.' },
    { name: 'Andong Soju Museum', koreanName: '안동소주박물관', description: 'Bảo tàng giới thiệu lịch sử và cách làm rượu truyền thống Andong.' },
  ],
  10: [
    { name: 'E-World', koreanName: '이월드', description: 'Công viên giải trí với tháp quan sát và lễ hội theo mùa.' },
    { name: 'Daegu Modern History Museum', koreanName: '대구근대역사관', description: 'Bảo tàng nhỏ trong tòa nhà lịch sử, kể câu chuyện thành phố.' },
    { name: 'Palgongsan Natural Park', koreanName: '팔공산도립공원', description: 'Vùng núi có đền chùa, đường đi bộ và cảnh thiên nhiên.' },
  ],
  11: [
    { name: 'Dolsan Park', koreanName: '돌산공원', description: 'Công viên trên cao có góc nhìn ra cầu Dolsan và cảng Yeosu.' },
    { name: 'Hyangiram Hermitage', koreanName: '향일암', description: 'Ngôi am trên vách đá ven biển, nổi tiếng với cảnh bình minh.' },
    { name: 'Aqua Planet Yeosu', koreanName: '아쿠아플라넷 여수', description: 'Thủy cung gần khu Expo, phù hợp cho chuyến đi cùng gia đình.' },
  ],
  12: [
    { name: 'Ssamjinhwa Market', koreanName: '통영 서호시장', description: 'Chợ địa phương gần bến xe, nhộn nhịp vào buổi sáng.' },
    { name: 'Yi Sun-sin Park', koreanName: '이순신공원', description: 'Công viên ven biển có tượng đài và lối đi dạo nhìn ra vịnh.' },
    { name: 'Somaemuldo Island', koreanName: '소매물도', description: 'Đảo nhỏ có đường mòn ven biển; cần xem trước giờ tàu và thủy triều.' },
  ],
  13: [
    { name: 'Expo Science Park', koreanName: '엑스포과학공원', description: 'Không gian công viên khoa học và biểu tượng Expo của Daejeon.' },
    { name: 'Yuseong Hot Springs', koreanName: '유성온천', description: 'Khu suối nước nóng đô thị với lối ngâm chân công cộng.' },
    { name: 'Daecheong Lake', koreanName: '대청호', description: 'Hồ lớn có cung đường ngắm cảnh và các điểm dừng ven bờ.' },
  ],
  14: [
    { name: 'Suwon Museum of Art', koreanName: '수원시립미술관', description: 'Bảo tàng nghệ thuật hiện đại nằm cạnh khu pháo đài.' },
    { name: 'Gwanggyo Lake Park', koreanName: '광교호수공원', description: 'Công viên hồ rộng với đường chạy bộ và cảnh quan đô thị.' },
    { name: 'Starfield Library Suwon', koreanName: '별마당도서관 수원', description: 'Không gian thư viện mở ấn tượng bên trong trung tâm thương mại.' },
  ],
  15: [
    { name: 'Nami Island', koreanName: '남이섬', description: 'Đảo nghỉ dưỡng với hàng cây theo mùa, có thể đi trong ngày từ Chuncheon.' },
    { name: 'Gangchon Rail Park', koreanName: '강촌레일파크', description: 'Đạp xe đường ray qua cảnh đồng quê và đường hầm.' },
    { name: 'Cheongpyeongsa Temple', koreanName: '청평사', description: 'Ngôi chùa cổ nằm cạnh hồ Soyang, có thể kết hợp chuyến phà.' },
  ],
  16: [
    { name: 'Garden of Morning Calm', koreanName: '아침고요수목원', description: 'Vườn thực vật nổi tiếng với cảnh quan và trang trí theo mùa.' },
    { name: 'Petite France', koreanName: '쁘띠프랑스', description: 'Không gian tham quan theo phong cách làng Pháp bên hồ Cheongpyeong.' },
    { name: 'Gapyeong Rail Park', koreanName: '가평레일파크', description: 'Tuyến xe đạp đường ray ngắm sông và vùng nông thôn.' },
  ],
  17: [
    { name: 'Odusan Unification Observatory', koreanName: '오두산 통일전망대', description: 'Đài quan sát và triển lãm về bán đảo Triều Tiên; kiểm tra quy định tham quan.' },
    { name: 'Provence Village', koreanName: '파주 프로방스마을', description: 'Khu phố tham quan với nhà hàng, tiệm bánh và cửa hàng phong cách châu Âu.' },
    { name: 'Majang Lake Suspension Bridge', koreanName: '마장호수 출렁다리', description: 'Cầu treo đi bộ qua hồ giữa khung cảnh núi rừng.' },
  ],
  18: [
    { name: 'Yeongildae Beach', koreanName: '영일대해수욕장', description: 'Bãi biển thành phố với cầu pavilion nhìn ra vịnh.' },
    { name: 'Guryongpo Japanese House Street', koreanName: '구룡포 일본인가옥거리', description: 'Con phố nhà gỗ lịch sử bên cảng Guryongpo.' },
    { name: 'Igari Anchor Observatory', koreanName: '이가리 닻 전망대', description: 'Đài ngắm cảnh có hình mỏ neo vươn ra biển.' },
  ],
  19: [
    { name: 'Jangsaengpo Whale Culture Village', koreanName: '장생포 고래문화마을', description: 'Khu tái hiện phố cảng xưa và văn hóa cá voi.' },
    { name: 'Ilsan Beach', koreanName: '일산해수욕장', description: 'Bãi biển gần khu Daewangam, có lối đi dạo và hàng quán.' },
    { name: 'Ulsan Grand Park', koreanName: '울산대공원', description: 'Công viên đô thị rộng với vườn hoa, hồ và đường đi bộ.' },
  ],
  20: [
    { name: 'Suncheon Open Film Set', koreanName: '순천 드라마촬영장', description: 'Phim trường ngoài trời tái hiện các khu phố Hàn Quốc qua nhiều thời kỳ.' },
    { name: 'Seonamsa Temple', koreanName: '선암사', description: 'Ngôi chùa cổ trong rừng, có lối đi bộ xanh mát.' },
    { name: 'Suncheon Literature Museum', koreanName: '순천문학관', description: 'Không gian nhỏ tìm hiểu văn học địa phương cạnh vùng đầm lầy.' },
  ],
  21: [
    { name: 'Gatbawi Rock', koreanName: '갓바위', description: 'Khối đá ven biển có hình dáng đặc biệt, cạnh lối đi dạo.' },
    { name: 'Mokpo Modern History Hall 1', koreanName: '목포근대역사관 1관', description: 'Tòa nhà lịch sử trưng bày tư liệu về quá khứ thành phố cảng.' },
    { name: 'Samhakdo Park', koreanName: '삼학도공원', description: 'Công viên đảo nhỏ nối với trung tâm bằng lối đi bộ.' },
  ],
  22: [
    { name: 'Geoje POW Camp Historic Park', koreanName: '거제포로수용소유적공원', description: 'Công viên lịch sử trưng bày tư liệu về chiến tranh Triều Tiên.' },
    { name: 'Maemiseong Fortress', koreanName: '매미성', description: 'Công trình đá ven biển được xây dựng như một bức tường chắn sóng.' },
    { name: 'Hakdong Mongdol Beach', koreanName: '학동몽돌해변', description: 'Bãi biển sỏi đen với tiếng sóng đặc trưng.' },
  ],
  23: [
    { name: 'Udo Peanut Ice Cream Street', koreanName: '우도 땅콩아이스크림', description: 'Dừng chân thử kem đậu phộng và các món ăn nhẹ đặc sản đảo.' },
    { name: 'Dapdanitap Lighthouse', koreanName: '답다니탑망대', description: 'Ngọn hải đăng đá nhỏ giữa cảnh biển và đồng cỏ.' },
    { name: 'Hagosudong Beach', koreanName: '하고수동해수욕장', description: 'Bãi biển yên bình có làn nước nông và cát sáng.' },
  ],
  24: [
    { name: 'Oedolgae Rock', koreanName: '외돌개', description: 'Mỏm đá đứng riêng ngoài biển, cuối một cung đường đi bộ ven bờ.' },
    { name: 'Saeyeongyo Bridge', koreanName: '새연교', description: 'Cầu đi bộ nối cảng Seogwipo với đảo Saeseom.' },
    { name: 'Soesokkak Estuary', koreanName: '쇠소깍', description: 'Cửa sông có mặt nước trong, có hoạt động chèo thuyền theo điều kiện.' },
  ],
  25: [
    { name: 'Seopjikoji Coast', koreanName: '섭지코지', description: 'Mũi đất ven biển có đồng cỏ, lối đi bộ và ngọn hải đăng.' },
    { name: 'Seongsan Port', koreanName: '성산항', description: 'Bến phà chính đi đảo Udo, nên kiểm tra chuyến và thời tiết.' },
    { name: 'Aqua Planet Jeju', koreanName: '아쿠아플라넷 제주', description: 'Thủy cung lớn gần Seongsan, phù hợp khi đi cùng gia đình.' },
  ],
  26: [
    { name: 'Namdaemun Market', koreanName: '남대문시장', description: 'Chợ truyền thống lớn với quần áo, đồ gia dụng và món ăn bình dân.' },
    { name: 'Deoksugung Palace', koreanName: '덕수궁', description: 'Cung điện nằm giữa trung tâm hiện đại, có con đường tường đá nổi tiếng.' },
    { name: 'Namsangol Hanok Village', koreanName: '남산골한옥마을', description: 'Khu nhà hanok và vườn truyền thống ở chân núi Namsan.' },
  ],
  27: [
    { name: 'Mangwon Market', koreanName: '망원시장', description: 'Chợ khu phố được yêu thích với đồ ăn vặt và món mang đi.' },
    { name: 'Sangsu-dong', koreanName: '상수동', description: 'Khu phố yên tĩnh hơn Hongdae với quán cà phê và cửa hàng độc lập.' },
    { name: 'Haneul Park', koreanName: '하늘공원', description: 'Công viên trên đồi nổi tiếng với đồng cỏ lau và tầm nhìn thành phố.' },
  ],
  28: [
    { name: 'Jeongnimsa Temple Site', koreanName: '정림사지', description: 'Di tích chùa Baekje với bảo tàng và ngôi tháp đá năm tầng.' },
    { name: 'Baekje Royal Tombs', koreanName: '능산리고분군', description: 'Cụm lăng mộ hoàng gia trong khu di sản Baekje.' },
    { name: 'Seongheungsanseong Fortress', koreanName: '성흥산성', description: 'Pháo đài trên núi với cây cổ thụ và điểm nhìn ra vùng đồng bằng.' },
  ],
  29: [
    { name: 'Yulpo Solbat Beach', koreanName: '율포솔밭해변', description: 'Bãi biển nhỏ có rừng thông và không khí thư thái.' },
    { name: 'Korean Tea Culture Park', koreanName: '한국차문화공원', description: 'Không gian tìm hiểu văn hóa trà và lịch sử vùng Boseong.' },
    { name: 'Boseong Green Tea Festival Site', koreanName: '보성 녹차밭', description: 'Khu đồi trà và điểm dừng tham quan nổi tiếng, khung cảnh thay đổi theo mùa.' },
  ],
};

export default nearbyPlacesExtra;
