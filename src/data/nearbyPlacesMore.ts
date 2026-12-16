import { NearbyPlace } from './nearbyPlaces';

const nearbyPlacesMore: Record<number, NearbyPlace[]> = {
  1: [
    { name: 'Changdeokgung Palace & Secret Garden', koreanName: '창덕궁과 후원', description: 'Di sản hoàng cung nổi tiếng với khu vườn bí mật, hợp để khám phá lịch sử và kiến trúc Joseon.' },
    { name: 'Seoul Forest', koreanName: '서울숲', description: 'Công viên rộng giữa thành phố, có vườn cây, lối đi bộ và nhiều quán cà phê quanh Seongsu.' },
    { name: 'Banpo Hangang Park', koreanName: '반포한강공원', description: 'Công viên ven sông thích hợp picnic, đạp xe và ngắm cầu Banpo lên đèn buổi tối.' },
  ],
  2: [
    { name: 'Taejongdae Resort Park', koreanName: '태종대', description: 'Vách đá ven biển ở Yeongdo với đường tàu Danubi, hải đăng và tầm nhìn rộng ra đại dương.' },
    { name: 'Songdo Yonggung Suspension Bridge', koreanName: '송도용궁구름다리', description: 'Cầu đi bộ trên biển với góc nhìn gần các ghềnh đá và đường bờ biển Songdo.' },
    { name: 'Bupyeong Kkangtong Market', koreanName: '부평깡통시장', description: 'Chợ đêm nhiều quầy ăn, đồ ăn vặt và đặc sản Busan; nên ghé khi phố bắt đầu lên đèn.' },
  ],
  3: [
    { name: 'Yongduam Rock', koreanName: '용두암', description: 'Mỏm đá núi lửa có hình đầu rồng gần trung tâm Jeju City, dễ ghé trong lịch trình ngắn.' },
    { name: 'Samseonghyeol', koreanName: '삼성혈', description: 'Di tích gắn với truyền thuyết lập đảo Jeju, nằm trong khu rừng yên tĩnh giữa thành phố.' },
    { name: 'Sanbangsan Mountain', koreanName: '산방산', description: 'Ngọn núi đá núi lửa nổi bật ở phía Nam đảo, có hang động và cảnh biển ở chân núi.' },
  ],
  4: [
    { name: 'Gyochon Traditional Village', koreanName: '경주교촌마을', description: 'Khu làng truyền thống gần Woljeonggyo, có nhà cổ, trải nghiệm văn hóa và món ăn địa phương.' },
    { name: 'Bomun Lake Resort', koreanName: '보문관광단지', description: 'Khu nghỉ dưỡng quanh hồ với đường dạo, xe đạp, khách sạn và hoạt động giải trí theo mùa.' },
    { name: 'Gyeongju National Museum', koreanName: '국립경주박물관', description: 'Bảo tàng lưu giữ nhiều hiện vật Silla, phù hợp để hiểu thêm về lịch sử cố đô.' },
  ],
  5: [
    { name: 'Incheon Grand Park', koreanName: '인천대공원', description: 'Công viên lớn có vườn thực vật, hồ và đường đi bộ; đẹp vào mùa hoa và mùa lá đổi màu.' },
    { name: 'Songdo Triple Street', koreanName: '송도 트리플스트리트', description: 'Tổ hợp mua sắm ngoài trời với nhà hàng, cửa hàng thời trang và không gian giải trí.' },
    { name: 'Incheon Landing Operation Memorial Hall', koreanName: '인천상륙작전기념관', description: 'Bảo tàng và đài tưởng niệm nhìn ra cảng, giúp tìm hiểu một dấu mốc lịch sử của thành phố.' },
  ],
  6: [
    { name: 'Gangneung Seongyojang House', koreanName: '강릉선교장', description: 'Nhà cổ quý tộc được bảo tồn với sân vườn và kiến trúc hanok truyền thống.' },
    { name: 'Gyeongpo Lake', koreanName: '경포호', description: 'Hồ nước cạnh biển Gyeongpo với cung đường dạo bộ, đạp xe và ngắm cảnh theo mùa.' },
    { name: 'Gangneung Olympic Park', koreanName: '강릉올림픽파크', description: 'Khu liên hợp thể thao Olympic, có kiến trúc hiện đại và không gian công cộng rộng.' },
  ],
  7: [
    { name: 'Yeongnangho Lake', koreanName: '영랑호', description: 'Hồ nước yên bình có đường đi bộ và đạp xe, nhìn ra núi Seorak vào ngày trời quang.' },
    { name: 'Sinheungsa Temple', koreanName: '신흥사', description: 'Ngôi chùa cổ nằm trong công viên Seoraksan, có thể kết hợp với chuyến đi bộ ngắm núi.' },
    { name: 'Sokcho Expo Tower', koreanName: '속초 엑스포타워', description: 'Tháp quan sát gần hồ Cheongcho, ngắm thành phố, biển và núi từ trên cao.' },
  ],
  8: [
    { name: 'Jeonju Makgeolli Alley', koreanName: '전주막걸리골목', description: 'Con phố quán makgeolli truyền thống, thường phục vụ đồ uống cùng nhiều món ăn kèm.' },
    { name: 'Jeonju Zoo', koreanName: '전주동물원', description: 'Vườn thú lâu đời với khuôn viên nhiều cây xanh, thích hợp cho chuyến đi gia đình.' },
    { name: 'Omokdae Pavilion', koreanName: '오목대', description: 'Đài vọng cảnh trên cao nhìn xuống mái hanok, đặc biệt đẹp vào lúc chiều muộn.' },
  ],
  9: [
    { name: 'Byeongsanseowon Confucian Academy', koreanName: '병산서원', description: 'Học viện Nho giáo cổ bên sông Nakdong, nổi bật với kiến trúc gỗ và khung cảnh núi.' },
    { name: 'Bongjeongsa Temple', koreanName: '봉정사', description: 'Ngôi chùa cổ giữa rừng núi, có các điện gỗ lịch sử và không gian tĩnh lặng.' },
    { name: 'Manhyujeong Pavilion', koreanName: '만휴정', description: 'Nhà nghỉ cổ bên khe suối và thác nhỏ, được bao quanh bởi cây rừng.' },
  ],
  10: [
    { name: 'Suseongmot Lake', koreanName: '수성못', description: 'Hồ đô thị có đường dạo, quán cà phê và khu vui chơi, nhộn nhịp vào buổi tối.' },
    { name: 'Gyesan Catholic Cathedral', koreanName: '계산성당', description: 'Nhà thờ Công giáo kiến trúc Gothic giữa khu phố lịch sử Daegu.' },
    { name: 'Duryu Park', koreanName: '두류공원', description: 'Công viên lớn có tháp 83 Tower, đường dạo và các khu vui chơi ngoài trời.' },
  ],
  11: [
    { name: 'Yeosu Romantic Pocha Street', koreanName: '여수 낭만포차거리', description: 'Dãy quán ăn ven biển sôi động, nổi tiếng với hải sản và không khí buổi tối.' },
    { name: 'Geobukseon Bridge', koreanName: '거북선대교', description: 'Cây cầu nối các khu ven biển, có góc nhìn đẹp về cảng và thành phố khi lên đèn.' },
    { name: 'Yeosu Expo Sky Tower', koreanName: '여수 엑스포 스카이타워', description: 'Điểm ngắm cảnh trong khu Expo, nhìn ra bến cảng và các đảo ngoài khơi.' },
  ],
  12: [
    { name: 'Mireuksan Mountain', koreanName: '미륵산', description: 'Ngọn núi nhìn ra quần đảo phía Nam; có thể đi cáp treo rồi tiếp tục lên điểm ngắm cảnh.' },
    { name: 'Skyline Luge Tongyeong', koreanName: '스카이라인 루지 통영', description: 'Đường trượt xe luge nhiều khúc cua, phù hợp cho nhóm bạn và gia đình.' },
    { name: 'Hansan Island', koreanName: '한산도', description: 'Đảo gắn với lịch sử hải quân Hàn Quốc, có thể đến bằng phà từ cảng Tongyeong.' },
  ],
  13: [
    { name: 'Sungsimdang Bakery', koreanName: '성심당 본점', description: 'Tiệm bánh nổi tiếng của Daejeon, thường đông khách; thử bánh đặc trưng và mua mang đi.' },
    { name: 'Daejeon Skyroad', koreanName: '대전 스카이로드', description: 'Phố mua sắm trung tâm với mái màn hình LED lớn, nhiều quán ăn và cửa hàng.' },
    { name: 'Daejeon Museum of Art', koreanName: '대전시립미술관', description: 'Bảo tàng nghệ thuật trong khu công viên, thường có triển lãm và chương trình theo mùa.' },
  ],
  14: [
    { name: 'Paldalmun Gate', koreanName: '팔달문', description: 'Cổng phía Nam của thành Hwaseong, nằm giữa khu phố thương mại và chợ truyền thống.' },
    { name: 'Banghwasuryujeong Pavilion', koreanName: '방화수류정', description: 'Đài vọng cảnh bên hồ trong thành Suwon, là điểm dừng đẹp khi đi bộ trên tường thành.' },
    { name: 'Suwon Chicken Street', koreanName: '수원 통닭거리', description: 'Phố tập trung các quán gà rán kiểu Suwon, tiện ghé sau khi tham quan pháo đài.' },
  ],
  15: [
    { name: 'LEGOLAND Korea Resort', koreanName: '레고랜드 코리아 리조트', description: 'Công viên chủ đề trên đảo Jungdo với trò chơi, khu mô hình và hoạt động cho trẻ em.' },
    { name: 'Soyang Dam', koreanName: '소양강댐', description: 'Đập nước lớn và điểm ngắm hồ, thường kết hợp với chuyến phà đến chùa Cheongpyeongsa.' },
    { name: 'Gugok Falls', koreanName: '구곡폭포', description: 'Thác nước giữa rừng, có đường đi bộ ngắn và phong cảnh thay đổi theo mùa.' },
  ],
  16: [
    { name: 'Jarasum Island', koreanName: '자라섬', description: 'Đảo ven sông có bãi cỏ và khu cắm trại, nổi bật với lễ hội âm nhạc và hoa theo mùa.' },
    { name: 'Cheongpyeong Lake', koreanName: '청평호', description: 'Hồ rộng với các hoạt động ngắm cảnh và vui chơi dưới nước vào mùa ấm.' },
    { name: 'Ewhawon Garden', koreanName: '이화원', description: 'Vườn thực vật trong nhà kính, có các khu cây nhiệt đới và không gian thư giãn.' },
  ],
  17: [
    { name: 'Paju Premium Outlets', koreanName: '파주 프리미엄 아울렛', description: 'Khu mua sắm ngoài trời với nhiều thương hiệu, nhà hàng và khu nghỉ chân.' },
    { name: 'First Garden', koreanName: '퍼스트가든', description: 'Khu vườn theo chủ đề có đèn trang trí buổi tối, nhà hàng và hoạt động gia đình.' },
    { name: 'Imjingak Peace Gondola', koreanName: '임진각 평화곤돌라', description: 'Cáp treo qua sông Imjin, đưa du khách đến khu tham quan có chủ đề hòa bình và lịch sử.' },
  ],
  18: [
    { name: 'Hwanho Park', koreanName: '환호공원', description: 'Công viên ven biển rộng, có lối dạo và điểm tham quan nghệ thuật Space Walk.' },
    { name: 'Pohang Canal', koreanName: '포항운하', description: 'Kênh đào trong thành phố với lối đi ven nước và các chuyến thuyền ngắm cảnh.' },
    { name: 'Oeosa Temple', koreanName: '오어사', description: 'Ngôi chùa bên hồ và núi ở ngoại ô Pohang, hợp với chuyến đi thiên nhiên nửa ngày.' },
  ],
  19: [
    { name: 'Bangudae Petroglyphs', koreanName: '반구대 암각화', description: 'Di tích tranh khắc đá tiền sử bên sông, phản ánh đời sống săn bắt và biển cổ đại.' },
    { name: 'Seuldo Island', koreanName: '슬도', description: 'Đảo nhỏ nối với bờ bằng lối đi bộ, có hải đăng và cảnh sóng vỗ vào ghềnh đá.' },
    { name: 'Ulsan Museum', koreanName: '울산박물관', description: 'Bảo tàng kể về lịch sử công nghiệp, văn hóa và đời sống của thành phố Ulsan.' },
  ],
  20: [
    { name: 'Waon Beach', koreanName: '와온해변', description: 'Bãi bùn ven biển nổi tiếng với hoàng hôn và cảnh các đảo nhỏ ngoài vịnh.' },
    { name: 'Jukdobong Park', koreanName: '죽도봉공원', description: 'Công viên trên đồi nhìn xuống trung tâm Suncheon và khu vực sông.' },
    { name: 'Suncheon Bay SkyCube', koreanName: '순천만 스카이큐브', description: 'Tàu điện tự động nối khu vườn quốc gia với vùng đầm lầy, giúp ngắm cảnh dọc đường.' },
  ],
  21: [
    { name: 'Mokpo Dancing Sea Fountain', koreanName: '목포 춤추는 바다분수', description: 'Đài phun nước trình diễn ánh sáng và âm nhạc bên bờ biển, lịch diễn thay đổi theo mùa.' },
    { name: 'Mokpo Bridge', koreanName: '목포대교', description: 'Cây cầu dây văng lớn bắc qua biển, đẹp khi ngắm từ bờ Yudalsan hoặc cáp treo.' },
    { name: 'Namnong Memorial Hall', koreanName: '남농기념관', description: 'Không gian trưng bày mỹ thuật truyền thống và tác phẩm của các họa sĩ vùng Mokpo.' },
  ],
  22: [
    { name: 'Geoje Botanical Garden Jungle Dome', koreanName: '거제식물원 정글돔', description: 'Nhà kính nhiệt đới quy mô lớn với thác nước, cây xanh và lối tham quan trong nhà.' },
    { name: 'Gujora Beach', koreanName: '구조라해수욕장', description: 'Bãi cát có làn nước nông và bến thuyền, thích hợp nghỉ biển cùng gia đình.' },
    { name: 'Geoje Sea World', koreanName: '거제씨월드', description: 'Khu trải nghiệm sinh vật biển và chương trình giáo dục trong nhà.' },
  ],
  23: [
    { name: 'Udo Bongsudae Peak', koreanName: '우도봉', description: 'Điểm cao trên đảo Udo, nhìn bao quát đồng cỏ, làng chài và bờ biển xanh.' },
    { name: 'Tolkani Coastal Walk', koreanName: '톨칸이', description: 'Góc bờ biển yên tĩnh với đá núi lửa và nước trong, hợp để đi bộ ngắm cảnh.' },
    { name: 'Udo Coral Sand Beach', koreanName: '우도 홍조단괴해빈', description: 'Bãi biển đặc biệt với cát san hô trắng, nước xanh và cảnh quan địa chất hiếm có.' },
  ],
  24: [
    { name: 'Seogwipo Maeil Olle Market', koreanName: '서귀포매일올레시장', description: 'Chợ trung tâm có hải sản, quýt Jeju và các món ăn nhẹ để thử hoặc mua làm quà.' },
    { name: 'Jusangjeolli Cliff', koreanName: '주상절리대', description: 'Bờ đá núi lửa có các cột đá lục giác xếp thành vách bên bờ biển.' },
    { name: 'Camellia Hill', koreanName: '카멜리아힐', description: 'Vườn thực vật nhiều hoa và đường dạo, đặc biệt được yêu thích vào mùa hoa trà.' },
  ],
  25: [
    { name: 'Jeju Stone Park', koreanName: '제주돌문화공원', description: 'Công viên ngoài trời về văn hóa đá, thần thoại và đời sống truyền thống trên đảo Jeju.' },
    { name: 'Udo Island', koreanName: '우도', description: 'Đảo nhỏ ngoài khơi Seongsan, có thể đi phà trong ngày để ngắm biển và làng chài.' },
    { name: 'Sehwa Beach', koreanName: '세화해변', description: 'Bãi biển phía Đông Jeju có nước xanh, chợ nhỏ và quán cà phê ven đường.' },
    { name: 'Jeju Haenyeo Museum', koreanName: '제주해녀박물관', description: 'Bảo tàng kể về văn hóa và cuộc sống của nữ thợ lặn Haenyeo, một nét di sản đặc trưng của Jeju.' },
  ],
  26: [
    { name: 'Gwangjang Market', koreanName: '광장시장', description: 'Chợ lâu đời với quầy bindaetteok, may mặc truyền thống và các món ăn đường phố.' },
    { name: 'Lotte Department Store Main Branch', koreanName: '롯데백화점 본점', description: 'Trung tâm mua sắm lớn ngay cạnh Myeongdong, có thời trang, mỹ phẩm và ẩm thực.' },
    { name: 'Namsan Cable Car', koreanName: '남산 케이블카', description: 'Cáp treo lên Namsan, giúp ngắm đường chân trời Seoul trên đường đến tháp N Seoul.' },
  ],
  27: [
    { name: 'Gyeongui Line Book Street', koreanName: '경의선 책거리', description: 'Lối đi bộ xanh với hiệu sách, gian trưng bày và các góc đọc sách ngoài trời.' },
    { name: 'KT&G Sangsang Madang Hongdae', koreanName: 'KT&G 상상마당 홍대', description: 'Không gian văn hóa có triển lãm, biểu diễn, phim và cửa hàng thiết kế độc lập.' },
    { name: 'Mangwon Hangang Park', koreanName: '망원한강공원', description: 'Công viên bờ sông rộng, thích hợp picnic, đạp xe và ngắm hoàng hôn gần Hongdae.' },
  ],
  28: [
    { name: 'Buyeo National Museum', koreanName: '국립부여박물관', description: 'Bảo tàng trưng bày di vật Baekje, trong đó có các hiện vật vàng và nghệ thuật Phật giáo.' },
    { name: 'Baengmagang River Cruise', koreanName: '백마강 유람선', description: 'Chuyến thuyền trên sông Baengma, thường kết hợp với Busosanseong và các di tích ven sông.' },
    { name: 'Seodongyo Theme Park', koreanName: '서동요 테마파크', description: 'Phim trường ngoài trời tái hiện bối cảnh lịch sử, có khu nhà cổ và góc chụp ảnh.' },
  ],
  29: [
    { name: 'Yulpo Green Tea Center', koreanName: '율포해수녹차센터', description: 'Khu tắm khoáng và nghỉ ngơi gần biển, nổi tiếng với trải nghiệm nước trà xanh.' },
    { name: 'Daewonsa Temple', koreanName: '대원사', description: 'Ngôi chùa trong thung lũng xanh, có lối dạo yên tĩnh giữa rừng và suối.' },
    { name: 'Boseong Gang골 Traditional Village', koreanName: '보성 강골마을', description: 'Làng cổ với nhà hanok và nhà đất truyền thống, mang đến góc nhìn đời sống vùng trà.' },
    { name: 'Korean Tea Museum', koreanName: '한국차박물관', description: 'Bảo tàng tìm hiểu lịch sử trà Hàn Quốc, có khu trưng bày và trải nghiệm văn hóa trà.' },
  ],
};

export default nearbyPlacesMore;
