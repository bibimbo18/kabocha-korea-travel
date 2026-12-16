export type NearbyPlace = { name: string; koreanName: string; nameKR?: string; addressKR?: string; description: string };

const nearbyPlaces: Record<number, NearbyPlace[]> = {
  1: [
    { name: 'Myeongdong', koreanName: '명동', description: 'Phố mua sắm nhộn nhịp, nổi tiếng với mỹ phẩm và các quầy đồ ăn đường phố.' },
    { name: 'Hongdae', koreanName: '홍대', description: 'Khu phố trẻ với cửa hàng độc lập, quán cà phê, nghệ thuật đường phố và âm nhạc về đêm.' },
    { name: 'Seongsu-dong', koreanName: '성수동', description: 'Những nhà xưởng cũ biến thành quán cà phê, cửa hàng thiết kế và không gian pop-up.' },
    { name: 'Gyeongbokgung Palace', koreanName: '경복궁', description: 'Cung điện hoàng gia tiêu biểu của Seoul, gần làng Bukchon và phố văn hóa Insadong.' },
    { name: 'Itaewon', koreanName: '이태원', description: 'Khu phố đa văn hóa với nhiều nhà hàng quốc tế và cửa hàng nhỏ.' },
  ],
  2: [
    { name: 'Haeundae Beach', koreanName: '해운대해수욕장', description: 'Bãi biển nổi tiếng với lối đi dạo và nhiều quán ăn ven biển.' },
    { name: 'Gamcheon Culture Village', koreanName: '감천문화마을', description: 'Làng sườn đồi nhiều màu sắc với những con hẻm nghệ thuật và điểm ngắm cảnh.' },
    { name: 'Jagalchi Market', koreanName: '자갈치시장', description: 'Chợ hải sản lâu đời để khám phá văn hóa ẩm thực Busan.' },
    { name: 'Gwangalli Beach', koreanName: '광안리해수욕장', description: 'Bãi biển có tầm nhìn hướng cầu Gwangan, đẹp khi lên đèn buổi tối.' },
  ],
  3: [
    { name: 'Hallasan National Park', koreanName: '한라산국립공원', description: 'Công viên quốc gia với các cung đường núi; hãy kiểm tra điều kiện và giờ vào tuyến trước khi đi.' },
    { name: 'Hamdeok Beach', koreanName: '함덕해수욕장', description: 'Bãi biển cát sáng và làn nước xanh gần thành phố Jeju.' },
    { name: 'Dongmun Market', koreanName: '동문시장', description: 'Khu chợ truyền thống để thử đồ ăn và mua đặc sản đảo.' },
    { name: 'Aewol Cafe Street', koreanName: '애월 카페거리', description: 'Cung đường ven biển có quán cà phê và điểm ngắm hoàng hôn.' },
  ],
  4: [
    { name: 'Daereungwon Tomb Complex', koreanName: '대릉원', description: 'Cụm lăng mộ cổ nằm giữa những bãi cỏ xanh ngay trung tâm Gyeongju.' },
    { name: 'Donggung Palace and Wolji Pond', koreanName: '동궁과 월지', description: 'Khu cung điện và hồ phản chiếu tuyệt đẹp khi được thắp sáng buổi tối.' },
    { name: 'Bulguksa Temple', koreanName: '불국사', description: 'Ngôi chùa lịch sử nổi tiếng nằm giữa khung cảnh núi rừng.' },
  ],
  5: [
    { name: 'Incheon Chinatown', koreanName: '인천 차이나타운', description: 'Khu phố Tàu lịch sử với cổng trang trí và nhiều món ăn đặc trưng.' },
    { name: 'Songwol-dong Fairy Tale Village', koreanName: '송월동 동화마을', description: 'Những con phố nhỏ được trang trí theo chủ đề truyện cổ tích.' },
    { name: 'Songdo Central Park', koreanName: '송도 센트럴파크', description: 'Công viên đô thị rộng rãi, thích hợp đi bộ ngắm kiến trúc Songdo.' },
  ],
  6: [
    { name: 'Anmok Coffee Street', koreanName: '안목해변 커피거리', description: 'Dãy quán cà phê ven biển, nơi có thể ngắm sóng và nghỉ chân.' },
    { name: 'Gyeongpo Beach', koreanName: '경포해변', description: 'Bãi biển dài gần hồ Gyeongpo, thích hợp dạo bộ và ngắm bình minh.' },
    { name: 'Ojukheon House', koreanName: '오죽헌', description: 'Nhà cổ và khu di tích gắn với lịch sử địa phương.' },
  ],
  7: [
    { name: 'Seoraksan National Park', koreanName: '설악산국립공원', description: 'Công viên núi có tuyến cáp treo và nhiều đường đi bộ theo mùa.' },
    { name: 'Sokcho Tourist & Fishery Market', koreanName: '속초관광수산시장', description: 'Khu chợ trung tâm nổi tiếng với hải sản và món ăn vặt.' },
    { name: 'Yeonggeumjeong Pavilion', koreanName: '영금정', description: 'Đài ngắm cảnh bên bờ biển, nghe tiếng sóng vỗ vào ghềnh đá.' },
  ],
  8: [
    { name: 'Jeonju Hanok Village', koreanName: '전주한옥마을', description: 'Khu phố nhà hanok truyền thống với tiệm trà, đồ thủ công và món ăn địa phương.' },
    { name: 'Gyeonggijeon Shrine', koreanName: '경기전', description: 'Điện thờ lịch sử nằm cạnh làng Hanok, có sân vườn yên tĩnh.' },
    { name: 'Nambu Market', koreanName: '남부시장', description: 'Chợ truyền thống để thử các món ăn Jeonju và khám phá nhịp sống bản địa.' },
  ],
  9: [
    { name: 'Andong Hahoe Folk Village', koreanName: '안동 하회마을', description: 'Ngôi làng cổ được bảo tồn bên khúc sông Nakdong.' },
    { name: 'Buyongdae Cliff', koreanName: '부용대', description: 'Điểm nhìn từ trên cao bao quát làng Hahoe và khúc sông uốn quanh.' },
    { name: 'Andong Folk Museum', koreanName: '안동민속박물관', description: 'Không gian tìm hiểu phong tục và văn hóa truyền thống vùng Andong.' },
  ],
  10: [
    { name: 'Seomun Market', koreanName: '서문시장', description: 'Khu chợ lớn để nếm thử đồ ăn đường phố và đặc sản Daegu.' },
    { name: 'Apsan Observatory', koreanName: '앞산전망대', description: 'Đài quan sát trên núi với tầm nhìn rộng ra thành phố.' },
    { name: 'Kim Gwangseok-gil Street', koreanName: '김광석 다시그리기 길', description: 'Con phố tranh tường và âm nhạc tưởng nhớ ca sĩ Kim Gwang-seok.' },
  ],
  11: [
    { name: 'Odongdo Island', koreanName: '오동도', description: 'Đảo nhỏ có đường đi bộ ven biển và rừng cây xanh.' },
    { name: 'Yeosu Maritime Cable Car', koreanName: '여수 해상케이블카', description: 'Cáp treo băng qua biển, ngắm toàn cảnh bờ vịnh.' },
    { name: 'Yi Sun-sin Square', koreanName: '이순신광장', description: 'Quảng trường trung tâm gần cảng, thuận tiện thử món ăn địa phương.' },
  ],
  12: [
    { name: 'Dongpirang Mural Village', koreanName: '동피랑벽화마을', description: 'Những con hẻm dốc với tranh tường và góc nhìn ra cảng.' },
    { name: 'Tongyeong Cable Car', koreanName: '통영케이블카', description: 'Cáp treo lên núi Mireuksan để ngắm quần đảo phía Nam.' },
    { name: 'Jungang Market', koreanName: '통영중앙시장', description: 'Chợ truyền thống gần bến cảng với hải sản và đồ ăn địa phương.' },
  ],
  13: [
    { name: 'National Science Museum', koreanName: '국립중앙과학관', description: 'Bảo tàng khoa học lớn với các khu trưng bày tương tác.' },
    { name: 'Hanbat Arboretum', koreanName: '한밭수목원', description: 'Vườn thực vật rộng, phù hợp đi dạo thư giãn.' },
    { name: 'Daejeon O-World', koreanName: '대전오월드', description: 'Tổ hợp công viên giải trí, vườn hoa và khu động vật.' },
  ],
  14: [
    { name: 'Hwaseong Fortress', koreanName: '수원화성', description: 'Di sản thành cổ với lối đi bộ trên tường thành và cổng đá.' },
    { name: 'Haenggung-dong', koreanName: '행궁동', description: 'Khu phố trẻ quanh cung tạm, có nhiều quán cà phê và cửa hàng nhỏ.' },
    { name: 'Hwaseong Haenggung Palace', koreanName: '화성행궁', description: 'Cung điện hoàng gia được xây trong thành Hwaseong.' },
  ],
  15: [
    { name: 'Soyanggang Skywalk', koreanName: '소양강 스카이워크', description: 'Lối đi kính nhìn xuống hồ Soyang và cảnh núi.' },
    { name: 'Gongjicheon Stream', koreanName: '공지천', description: 'Khu đi dạo ven nước gần trung tâm Chuncheon.' },
    { name: 'Samaksan Lake Cable Car', koreanName: '삼악산 호수케이블카', description: 'Cáp treo ngắm hồ Uiam và núi rừng từ trên cao.' },
  ],
  16: [
    { name: 'Metasequoia Lane', koreanName: '남이섬 메타세쿼이아길', description: 'Con đường hàng cây nổi tiếng, đổi sắc theo mùa.' },
    { name: 'Riverside Walk', koreanName: '남이섬 강변산책로', description: 'Lối đi bộ yên bình dọc bờ sông trên đảo.' },
    { name: 'Nami Island Garden', koreanName: '남이섬 정원', description: 'Các khu vườn nhỏ và tác phẩm nghệ thuật rải khắp đảo.' },
  ],
  17: [
    { name: 'Heyri Art Village', koreanName: '헤이리 예술마을', description: 'Không gian nghệ thuật với phòng trưng bày, nhà sách và quán cà phê.' },
    { name: 'Paju Book City', koreanName: '파주출판도시', description: 'Khu phố kiến trúc hiện đại tập trung nhà xuất bản và hiệu sách.' },
    { name: 'Imjingak Pyeonghwa Nuri Park', koreanName: '임진각 평화누리공원', description: 'Công viên tưởng niệm và không gian lịch sử gần khu DMZ.' },
  ],
  18: [
    { name: 'Homigot Sunrise Square', koreanName: '호미곶 해맞이광장', description: 'Quảng trường ven biển nổi tiếng với tác phẩm bàn tay vươn khỏi mặt nước.' },
    { name: 'Space Walk', koreanName: '스페이스워크', description: 'Lối đi bộ trên cao uốn lượn với tầm nhìn thành phố và biển.' },
    { name: 'Jukdo Market', koreanName: '죽도시장', description: 'Chợ truyền thống lớn để thưởng thức hải sản Pohang.' },
  ],
  19: [
    { name: 'Taehwagang National Garden', koreanName: '태화강 국가정원', description: 'Công viên ven sông với rừng tre và những khu vườn theo mùa.' },
    { name: 'Daewangam Park', koreanName: '대왕암공원', description: 'Công viên bờ biển có đường mòn qua rừng thông đến ghềnh đá.' },
    { name: 'Jangsaengpo Whale Museum', koreanName: '장생포고래박물관', description: 'Bảo tàng kể câu chuyện về lịch sử và sinh thái cá voi.' },
  ],
  20: [
    { name: 'Suncheon Bay Wetland Reserve', koreanName: '순천만습지', description: 'Vùng đầm lầy rộng với lối đi giữa lau sậy và điểm ngắm hoàng hôn.' },
    { name: 'Suncheon Bay National Garden', koreanName: '순천만국가정원', description: 'Khu vườn lớn với các khu cảnh quan theo chủ đề.' },
    { name: 'Naganeupseong Folk Village', koreanName: '낙안읍성', description: 'Làng pháo đài cổ với nhà truyền thống và đường làng yên bình.' },
  ],
  21: [
    { name: 'Mokpo Marine Cable Car', koreanName: '목포해상케이블카', description: 'Cáp treo băng qua biển và núi, nhìn xuống thành phố cảng.' },
    { name: 'Yudalsan Mountain', koreanName: '유달산', description: 'Ngọn núi trong thành phố với đường đi bộ và điểm ngắm cảnh.' },
    { name: 'Mokpo Modern History Museum', koreanName: '목포근대역사관', description: 'Bảo tàng trong tòa nhà lịch sử, giới thiệu quá khứ thành phố.' },
  ],
  22: [
    { name: 'Oedo Botania', koreanName: '외도 보타니아', description: 'Vườn thực vật trên đảo nhỏ, thường kết hợp với chuyến tàu tham quan.' },
    { name: 'Windy Hill', koreanName: '바람의 언덕', description: 'Ngọn đồi ven biển có cối xay gió và khung cảnh thoáng đãng.' },
    { name: 'Haegeumgang', koreanName: '해금강', description: 'Vùng ghềnh đá và đảo nhỏ thường được khám phá bằng thuyền.' },
  ],
  23: [
    { name: 'Seobin Baeksa Beach', koreanName: '서빈백사', description: 'Bãi biển san hô trắng độc đáo với làn nước trong.' },
    { name: 'Udo Lighthouse Park', koreanName: '우도등대공원', description: 'Ngọn hải đăng trên cao với góc nhìn ra đảo và biển.' },
    { name: 'Geommeolle Beach', koreanName: '검멀레해변', description: 'Bãi biển cát sẫm nhỏ nằm dưới chân vách đá.' },
  ],
  24: [
    { name: 'Jeongbang Waterfall', koreanName: '정방폭포', description: 'Thác nước đổ thẳng xuống biển, gần khu trung tâm Seogwipo.' },
    { name: 'Cheonjiyeon Waterfall', koreanName: '천지연폭포', description: 'Thác nước giữa thung lũng xanh với lối đi bộ dễ tiếp cận.' },
    { name: 'Jungmun Saekdal Beach', koreanName: '중문색달해변', description: 'Bãi biển phía Nam Jeju nép dưới vách đá.' },
  ],
  25: [
    { name: 'Seongsan Ilchulbong', koreanName: '성산일출봉', description: 'Miệng núi lửa ven biển nổi tiếng với cung đường lên đỉnh ngắm bình minh.' },
    { name: 'Gwangchigi Beach', koreanName: '광치기해변', description: 'Bãi biển có góc nhìn rộng hướng về đỉnh núi lửa.' },
    { name: 'Seopjikoji', koreanName: '섭지코지', description: 'Mũi đất ven biển có đường đi bộ, đồng cỏ và ngọn hải đăng.' },
  ],
  26: [
    { name: 'Myeongdong Shopping Street', koreanName: '명동거리', description: 'Phố mua sắm và đồ ăn đường phố sôi động, đặc biệt vào buổi tối.' },
    { name: 'Myeongdong Cathedral', koreanName: '명동성당', description: 'Nhà thờ lịch sử với kiến trúc Gothic giữa trung tâm thành phố.' },
    { name: 'Namsan Seoul Tower', koreanName: '남산서울타워', description: 'Tháp ngắm cảnh trên núi Namsan, có thể kết hợp đi cáp treo.' },
  ],
  27: [
    { name: 'Hongdae Shopping Street', koreanName: '홍대거리', description: 'Khu phố trẻ với biểu diễn đường phố, cửa hàng và quán ăn.' },
    { name: 'Yeonnam-dong', koreanName: '연남동', description: 'Những con phố nhỏ đầy quán cà phê và cửa hàng độc lập.' },
    { name: 'Gyeongui Line Forest Park', koreanName: '경의선숲길', description: 'Lối công viên tuyến tính xanh mát, nối Hongdae với Yeonnam.' },
  ],
  28: [
    { name: 'Busosanseong Fortress', koreanName: '부소산성', description: 'Pháo đài trên núi với đường mòn rợp cây và điểm nhìn ra sông.' },
    { name: 'Gungnamji Pond', koreanName: '궁남지', description: 'Ao sen lịch sử, đặc biệt rực rỡ vào mùa hoa sen.' },
    { name: 'Baekje Cultural Land', koreanName: '백제문화단지', description: 'Khu tái hiện kiến trúc và văn hóa vương quốc Baekje.' },
  ],
  29: [
    { name: 'Daehan Dawon Tea Plantation', koreanName: '대한다원', description: 'Đồi trà xanh nổi tiếng với lối đi xuyên qua các luống trà.' },
    { name: 'Boseong Green Tea Field', koreanName: '보성녹차밭', description: 'Cảnh quan đồi trà mở rộng theo triền núi, đẹp vào sáng sớm.' },
    { name: 'Yulpo Beach', koreanName: '율포해수욕장', description: 'Bãi biển yên bình gần vùng trồng trà, thích hợp nghỉ chân.' },
  ],
};

export default nearbyPlaces;
