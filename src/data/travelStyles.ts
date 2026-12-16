export type TravelStyleKey = 'healing' | 'food' | 'kculture' | 'adventure' | 'nightlife' | 'budget' | 'cultural';

export type TravelStyle = {
  id: TravelStyleKey;
  title: { vi: string; ko: string };
  description: string;
  photoGuide: {
    goldenHour: string;
    recommendedOOTD: string;
    angleTips: string;
    poseIdeas: string[];
    presetVibe: string;
    spotDetails: { spotName: string; address: string; photoTip: string }[];
  };
  highlights: string[];
  mustTryFoods: { name: string; where: string; note: string; pricePerMeal: number }[];
  budgetRange: { level: 'Thấp' | 'Trung bình' | 'Cao'; krwPerDay: string; note: string };
  bestSeason: string;
  localTips: string[];
  spotlights: { name: string; lat: number; lng: number; image: string; description: string }[];
};

export const travelStyles: TravelStyle[] = [
  {
    id: 'food', title: { vi: 'Ẩm thực & Foodie', ko: '미식 · 푸디 여행' },
    description: 'Dành cho người muốn hiểu một thành phố qua chợ, quán ăn gia đình và những món đặc sản theo mùa.',
    photoGuide: {
      goldenHour: '16:30–17:30: nắng xiên qua mái chợ, ánh sáng ấm mà các quầy vẫn còn nhộn nhịp.',
      recommendedOOTD: 'Áo sơ mi trắng hoặc be, quần denim và túi vải nhỏ; chọn đồ gọn để dễ len qua lối chợ.',
      angleTips: 'Chụp món từ góc 45° để thấy cả món ăn lẫn quầy phía sau; dùng khung dọc và lấy tay đang gắp món làm điểm nhấn.',
      poseIdeas: ['Cầm món ăn vừa mua, nhìn sang quầy như đang chọn món.', 'Ngồi cạnh bàn nhỏ, trò chuyện tự nhiên thay vì nhìn thẳng ống kính.', 'Cùng bạn bè cụng cốc nước hoặc chia nhau món ăn.'],
      presetVibe: 'Tông film ấm, màu đỏ và vàng vừa phải; giữ màu món ăn tươi, giảm nhẹ độ bão hòa nền.',
      spotDetails: [
        { spotName: 'Chợ Gwangjang', address: '88 Changgyeonggung-ro, Jongno-gu, Seoul', photoTip: 'Đứng ở đầu lối đi, chụp dọc theo dãy quầy để tạo chiều sâu; xin phép trước khi chụp cận người bán.' },
        { spotName: 'Chợ Jagalchi', address: '52 Jagalchihaean-ro, Jung-gu, Busan', photoTip: 'Lên tầng ngắm cảng, chụp quầy hải sản ở tiền cảnh và bến tàu phía sau.' },
        { spotName: 'Chợ Dongmun', address: '20 Gwandeok-ro 14-gil, Jeju-si, Jeju', photoTip: 'Chụp quầy đồ ăn lúc vừa lên đèn; lấy biển hiệu và khay món làm khung tự nhiên.' },
      ],
    },
    highlights: ['Thử món ăn ở chợ truyền thống', 'Ghé quán lâu năm do người địa phương yêu thích', 'Tham gia lớp học nấu món Hàn hoặc tour ẩm thực'],
    mustTryFoods: [
      { name: 'Bindaetteok & mayak gimbap', where: 'Chợ Gwangjang, Seoul', note: 'Ghé vào buổi trưa ngày thường để đỡ đông.', pricePerMeal: 12000 },
      { name: 'Milmyeon & ssiat hotteok', where: 'Nampo-dong, Busan', note: 'Hai món đặc trưng dễ kết hợp trong một buổi dạo chợ.', pricePerMeal: 18000 },
      { name: 'Heuk dwaeji (thịt heo đen)', where: 'Phố Heuk dwaeji, Jeju-si', note: 'Hỏi giá theo phần trước khi gọi và dùng kèm rau cuốn.', pricePerMeal: 35000 },
    ],
    budgetRange: { level: 'Trung bình', krwPerDay: '₩25.000–₩80.000', note: 'Ăn chợ tiết kiệm; nhà hàng đặc sản hoặc tasting menu làm chi phí tăng.' },
    bestSeason: 'Quanh năm; mùa thu có nhiều nông sản theo mùa và thời tiết thuận tiện đi chợ.',
    localTips: ['Quán nổi tiếng thường kín vào giờ ăn; đến sớm hoặc tránh khung 12:00–13:30.', 'Mang theo tiền mặt lẻ để mua ở một số quầy chợ.', 'Tìm tên quán bằng tiếng Hàn trên Naver Map để kiểm tra giờ mở cửa mới nhất.'],
    spotlights: [
      { name: 'Chợ Gwangjang', lat: 37.5701, lng: 126.9997, image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80', description: 'Chợ lâu đời ở Seoul nổi tiếng với quầy ăn, bindaetteok và món ăn nhẹ.' },
      { name: 'Chợ Jagalchi', lat: 35.0966, lng: 129.0306, image: 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=900&q=80', description: 'Khu chợ hải sản lớn của Busan, gần bến cảng và khu Nampo.' },
      { name: 'Chợ Dongmun', lat: 33.5116, lng: 126.5261, image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80', description: 'Chợ truyền thống ở Jeju-si có nông sản địa phương, quýt và đồ ăn mang đi.' },
    ],
  },
  {
    id: 'cultural', title: { vi: 'Lịch sử & Văn hóa', ko: '역사 · 문화 여행' },
    description: 'Hợp với người yêu kiến trúc, lịch sử và muốn tìm hiểu phong tục qua cung điện, làng cổ và bảo tàng.',
    photoGuide: {
      goldenHour: '08:00–10:00 hoặc 16:00–17:30: ánh sáng dịu trên mái ngói, ít gắt và thường dễ chụp hơn giữa trưa.',
      recommendedOOTD: 'Hanbok màu ngà, xanh nhạt hoặc hồng phấn; nếu mặc thường, chọn màu trơn trung tính để nổi bật giữa kiến trúc cổ.',
      angleTips: 'Hạ máy thấp nhẹ để đưa mái cung điện vào nền; tận dụng cổng và hành lang làm khung, giữ các đường ngang thẳng.',
      poseIdeas: ['Bước chậm qua cổng, chụp khoảnh khắc đang chuyển động.', 'Đứng nghiêng, nhìn lên mái nhà hoặc cầm nhẹ tay áo hanbok.', 'Ngồi nghỉ ở khoảng sân cho ảnh đời thường, không tạo dáng quá cứng.'],
      presetVibe: 'Tông film dịu, hơi ngả vàng kem; giảm tương phản nhẹ để giữ cảm giác hoài cổ và màu vải tự nhiên.',
      spotDetails: [
        { spotName: 'Cung Gyeongbokgung', address: '161 Sajik-ro, Jongno-gu, Seoul', photoTip: 'Đến gần giờ mở cửa để chụp sân trong thoáng; căn cổng Gwanghwamun hoặc Geunjeongjeon vào trục giữa ảnh.' },
        { spotName: 'Làng Hanok Bukchon', address: '37 Gyedong-gil, Jongno-gu, Seoul', photoTip: 'Chụp mái nhà theo đường dốc của con ngõ; giữ lối đi thông thoáng và tránh hướng máy vào nhà dân.' },
        { spotName: 'Donggung và Wolji', address: '102 Wonhwa-ro, Gyeongju, Gyeongsangbuk-do', photoTip: 'Chụp lúc trời xanh chuyển tối để bắt ánh đèn phản chiếu trên mặt hồ; đặt mặt nước ở nửa dưới khung.' },
      ],
    },
    highlights: ['Thử mặc Hanbok và thăm cung điện', 'Đi bộ qua làng hanok và khu phố cổ', 'Xem trình diễn hoặc tham gia workshop thủ công truyền thống'],
    mustTryFoods: [
      { name: 'Trà truyền thống và yakgwa', where: 'Insadong, Seoul', note: 'Chọn một tiệm trà trong ngõ để nghỉ giữa buổi tham quan.', pricePerMeal: 9000 },
      { name: 'Ssambap', where: 'Khu phố Ssambap, Gyeongju', note: 'Bữa cơm cuốn rau thường có nhiều món ăn kèm.', pricePerMeal: 15000 },
      { name: 'Bibimbap Jeonju', where: 'Làng Hanok Jeonju', note: 'So sánh các quán địa phương quanh khu Pungnam-dong.', pricePerMeal: 18000 },
    ],
    budgetRange: { level: 'Thấp', krwPerDay: '₩15.000–₩70.000', note: 'Nhiều làng cổ và không gian ngoài trời miễn phí; vé cung điện thường dễ chịu.' },
    bestSeason: 'Mùa xuân và mùa thu: dễ đi bộ, chụp ảnh hanbok và tham quan ngoài trời.',
    localTips: ['Một số cung điện miễn phí vé vào cửa khi mặc Hanbok đúng quy định.', 'Kiểm tra ngày đóng cửa cố định và giờ vào cửa cuối trước khi đi.', 'Nên đến làng hanok sáng sớm để chụp ảnh yên tĩnh và tôn trọng khu dân cư.'],
    spotlights: [
      { name: 'Cung Gyeongbokgung', lat: 37.5796, lng: 126.977, image: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=80', description: 'Cung điện hoàng gia tiêu biểu của Seoul với nghi lễ đổi gác và kiến trúc Joseon.' },
      { name: 'Làng Hanok Bukchon', lat: 37.5826, lng: 126.983, image: 'https://images.unsplash.com/photo-1609766418204-94wek8f38e9?auto=format&fit=crop&w=900&q=80', description: 'Những ngõ dốc với mái ngói truyền thống nằm giữa cung Gyeongbokgung và Changdeokgung.' },
      { name: 'Đài Cheomseongdae', lat: 35.8347, lng: 129.219, image: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=80', description: 'Đài thiên văn cổ nổi tiếng ở Gyeongju, đẹp khi dạo công viên vào buổi chiều.' },
    ],
  },
  {
    id: 'kculture', title: { vi: 'K-Culture & Sống ảo', ko: '케이컬처 · 인생샷 여행' },
    description: 'Dành cho fan K-pop, phim Hàn và người thích thời trang, quán cà phê đẹp, cửa hàng pop-up cùng những góc ảnh độc đáo.',
    photoGuide: {
      goldenHour: '15:30–17:30: ánh sáng cửa tiệm mềm, hợp chụp outfit và mặt tiền; ở Hongdae có thể chờ đến lúc biển hiệu lên đèn.',
      recommendedOOTD: 'Phong cách streetwear nhiều lớp, điểm một màu nổi như đỏ cherry hoặc xanh cobalt; phối phụ kiện nhỏ thay vì quá nhiều họa tiết.',
      angleTips: 'Chụp qua cửa kính hoặc gương để tạo lớp ảnh; dùng góc rộng vừa phải, đặt người lệch 1/3 khung và giữ thẳng các đường phố.',
      poseIdeas: ['Vừa bước ra khỏi cửa hàng, ngoái nhìn máy ảnh.', 'Cầm túi mua sắm hoặc album như khoảnh khắc bắt gặp trên phố.', 'Tạo dáng tự nhiên trước photobooth, biển hiệu hoặc poster pop-up.'],
      presetVibe: 'Tông sáng trong, hơi lạnh kiểu digital camera; tăng nhẹ độ sáng và giữ màu neon không bị cháy.',
      spotDetails: [
        { spotName: 'Seongsu-dong', address: 'Seongsu-dong 2-ga, Seongdong-gu, Seoul', photoTip: 'Tìm bức tường gạch hoặc cửa cuốn nhà xưởng làm nền; chụp rộng để giữ chất công nghiệp của phố.' },
        { spotName: 'Hongdae / Hongik University Street', address: 'Eoulmadang-ro, Mapo-gu, Seoul', photoTip: 'Canh lúc có nghệ sĩ đường phố nhưng đứng ngoài vòng khán giả; dùng chế độ chân dung để tách nền đèn phố.' },
        { spotName: 'Myeongdong', address: 'Myeongdong-gil, Jung-gu, Seoul', photoTip: 'Chụp từ đầu phố khi đèn bảng hiệu bắt đầu sáng; dùng tốc độ nhanh để giữ khoảnh khắc người qua lại.' },
      ],
    },
    highlights: ['Ghé khu phố thần tượng và cửa hàng album', 'Chụp photobooth kiểu Hàn', 'Săn pop-up, showroom và quán cà phê có concept'],
    mustTryFoods: [
      { name: 'Salt bread & cà phê', where: 'Seongsu-dong, Seoul', note: 'Xem giờ xếp hàng của tiệm bánh trước khi ghé.', pricePerMeal: 12000 },
      { name: 'Tteokbokki và gà rán', where: 'Hongdae, Seoul', note: 'Hợp cho bữa tối sau khi xem biểu diễn đường phố.', pricePerMeal: 18000 },
      { name: 'Dwaeji gukbap', where: 'Seomyeon, Busan', note: 'Món canh cơm nóng được người địa phương ưa chuộng.', pricePerMeal: 25000 },
    ],
    budgetRange: { level: 'Trung bình', krwPerDay: '₩30.000–₩150.000+', note: 'Phố đi bộ không tốn phí; mua album, mỹ phẩm và vé biểu diễn làm ngân sách thay đổi.' },
    bestSeason: 'Mùa xuân và mùa thu để đi bộ giữa các khu phố; pop-up và lịch biểu diễn thay đổi quanh năm.',
    localTips: ['Lịch pop-up thay đổi nhanh; kiểm tra Instagram hoặc Naver Map trong tuần đi.', 'Đặt vé concert và trải nghiệm có giờ trước; chỉ mua qua kênh chính thức.', 'Các góc ảnh nổi tiếng thường đông cuối tuần, hãy đến trước buổi trưa.'],
    spotlights: [
      { name: 'Seongsu-dong', lat: 37.5446, lng: 127.056, image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=80', description: 'Khu phố nhà xưởng cũ thành điểm hẹn của cửa hàng pop-up, showroom và quán cà phê.' },
      { name: 'Hongdae', lat: 37.5563, lng: 126.9236, image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80', description: 'Phố trẻ trung với nhạc sống, thời trang độc lập và photobooth mở đến tối.' },
      { name: 'Gamcheon Culture Village', lat: 35.0975, lng: 129.0106, image: 'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?auto=format&fit=crop&w=900&q=80', description: 'Những ngôi nhà nhiều màu trên sườn đồi Busan, có lối đi bộ và các điểm ngắm cảnh.' },
    ],
  },
  {
    id: 'healing', title: { vi: 'Nghỉ dưỡng & Thiên nhiên', ko: '힐링 · 자연 여행' },
    description: 'Hợp với người muốn chậm lại, đi dạo ngoài trời, ngâm mình ở jjimjilbang hoặc nghỉ dưỡng bên biển và rừng.',
    photoGuide: {
      goldenHour: '06:00–08:00 cho biển Jeju hoặc 16:30–18:00 cho công viên và bờ biển; kiểm tra giờ mặt trời lặn theo mùa.',
      recommendedOOTD: 'Vải linen, cardigan mỏng và màu trắng, kem, xanh sage; ưu tiên giày đi bộ và lớp áo dễ thích nghi với gió biển.',
      angleTips: 'Dùng khung rộng để giữ đường chân trời ở 1/3 trên hoặc dưới; đặt cành cây, lan can hay rèm quán ở tiền cảnh.',
      poseIdeas: ['Đi bộ quay lưng về phía biển, để tóc và áo chuyển động tự nhiên.', 'Ngồi nhìn ra cửa sổ hoặc mặt nước, chụp từ phía sau vai.', 'Dừng lại hít thở, nhắm mắt nhẹ thay vì tạo dáng cầu kỳ.'],
      presetVibe: 'Tông pastel mát, giảm tương phản và giữ màu xanh ngọc dịu; tránh làm da quá trắng hoặc biển quá bão hòa.',
      spotDetails: [
        { spotName: 'Seoul Forest', address: '273 Ttukseom-ro, Seongdong-gu, Seoul', photoTip: 'Chụp qua hàng cây hoặc lối đi dài để tạo khung xanh; buổi sáng cuối tuần thường ít người hơn.' },
        { spotName: 'Bãi biển Haeundae', address: '264 Haeundaehaebyeon-ro, Haeundae-gu, Busan', photoTip: 'Chụp dọc theo bờ nước vào cuối chiều; để đường chân trời thấp và dành khoảng trống cho bầu trời.' },
        { spotName: 'Seongsan Ilchulbong', address: '1 Seongsan-ri, Seongsan-eup, Seogwipo-si, Jeju', photoTip: 'Từ đường ven biển chụp núi lửa cùng sóng làm tiền cảnh; đến sớm và xem tình trạng lối tham quan trước khi đi.' },
      ],
    },
    highlights: ['Thư giãn ở jjimjilbang hoặc spa', 'Đi bộ đường mòn và ngắm biển', 'Dành thời gian ở công viên, rừng hoặc quán cà phê yên tĩnh'],
    mustTryFoods: [
      { name: 'Samgyetang', where: 'Seoul', note: 'Món gà hầm nhân sâm thường được ăn nóng sau buổi đi bộ.', pricePerMeal: 10000 },
      { name: 'Món cá và hải sản theo ngày', where: 'Haeundae hoặc Gijang, Busan', note: 'Hỏi giá theo cân hoặc theo phần trước khi gọi.', pricePerMeal: 22000 },
      { name: 'Cháo bào ngư', where: 'Jeju', note: 'Một lựa chọn nhẹ bụng sau khi đi bộ ven biển.', pricePerMeal: 30000 },
    ],
    budgetRange: { level: 'Trung bình', krwPerDay: '₩20.000–₩180.000+', note: 'Công viên và lối mòn tiết kiệm; spa, resort và trị liệu làm chi phí tăng.' },
    bestSeason: 'Mùa xuân và mùa thu để trekking; mùa hè hợp nghỉ biển, mùa đông hợp jjimjilbang.',
    localTips: ['Nếu đi trekking, xem dự báo thời tiết và giờ đóng đường mòn trong ngày.', 'Đặt spa hoặc resort cuối tuần trước; xác nhận có cần đặt lịch không.', 'Jeju và nhiều điểm ven biển thuận tiện hơn khi thuê xe hoặc chọn tour có lịch trình.'],
    spotlights: [
      { name: 'Seoul Forest', lat: 37.5444, lng: 127.0374, image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80', description: 'Công viên rộng ở Seoul, phù hợp picnic, đạp xe và đi bộ dưới tán cây.' },
      { name: 'Bãi biển Haeundae', lat: 35.1587, lng: 129.1604, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80', description: 'Bãi biển nổi tiếng của Busan, có lối dạo ven bờ và nhiều lựa chọn nghỉ ngơi.' },
      { name: 'Seongsan Ilchulbong', lat: 33.4581, lng: 126.9425, image: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=80', description: 'Miệng núi lửa ven biển Jeju, nổi tiếng với bình minh và đường lên đỉnh.' },
    ],
  },
  {
    id: 'adventure', title: { vi: 'Phiêu lưu & Vận động', ko: '모험 · 액티비티 여행' },
    description: 'Cho người thích vận động, thử thách bản thân bằng trekking, đạp xe, lướt sóng hoặc hoạt động ngoài trời.',
    photoGuide: {
      goldenHour: '07:00–09:00 khi bắt đầu trekking hoặc 16:00–17:30 trên cung ven biển; tránh đứng ở mép dốc để săn nắng.',
      recommendedOOTD: 'Áo khoác gió màu nổi vừa phải như cam đất hoặc xanh rêu, quần co giãn và giày trekking; phối đồ theo thời tiết thực tế.',
      angleTips: 'Dùng góc thấp để nhấn đường mòn và núi; chụp rộng có người làm mốc kích thước, bật tốc độ nhanh khi đang di chuyển.',
      poseIdeas: ['Bước lên dốc hoặc ngoái nhìn đồng đội phía sau.', 'Đứng ở điểm nghỉ, nhìn về hướng cảnh quan thay vì nhìn máy.', 'Giơ tay đón gió trên đoạn đường rộng, giữ khoảng cách an toàn với mép vực.'],
      presetVibe: 'Tông xanh tự nhiên, tương phản rõ vừa đủ; giữ chi tiết vùng trời và không tăng độ nét quá cao.',
      spotDetails: [
        { spotName: 'Vườn quốc gia Bukhansan', address: '262 Bogukmun-ro, Seongbuk-gu, Seoul', photoTip: 'Chụp dọc theo biển chỉ đường và đường đá để kể hành trình; dừng hẳn ở khu nghỉ trước khi lấy máy.' },
        { spotName: 'Taejongdae', address: '24 Jeonmang-ro, Yeongdo-gu, Busan', photoTip: 'Tận dụng lan can và đường cong vách biển làm đường dẫn; tránh lùi sát mép khi tạo khung rộng.' },
        { spotName: 'Jeju Olle Trail', address: 'Các chặng ven biển quanh đảo Jeju; điểm xuất phát tùy chặng', photoTip: 'Chụp biển báo Olle màu xanh cam cùng con đường phía trước để lưu lại chặng đã đi; kiểm tra số chặng trước.' },
      ],
    },
    highlights: ['Trekking một cung đường vừa sức', 'Đạp xe ven sông hoặc bờ biển', 'Thử lướt sóng, kayak hay tàu ngắm cảnh'],
    mustTryFoods: [
      { name: 'Kimbap và đồ ăn nhẹ mang theo', where: 'Cửa hàng tiện lợi gần ga xuất phát', note: 'Chuẩn bị nước và đồ ăn gọn nhẹ trước khi lên đường.', pricePerMeal: 8000 },
      { name: 'Dakgalbi', where: 'Chuncheon Myeongdong', note: 'Món gà xào cay nổi tiếng, phù hợp ăn cùng nhóm sau chuyến đi.', pricePerMeal: 14000 },
      { name: 'Haemul kalguksu', where: 'Các quán ven biển Jeju', note: 'Mì hải sản nóng giúp nạp năng lượng sau hoạt động ngoài trời.', pricePerMeal: 18000 },
    ],
    budgetRange: { level: 'Trung bình', krwPerDay: '₩25.000–₩160.000+', note: 'Đường mòn công cộng thường miễn phí; thuê thiết bị và tour làm tăng chi phí.' },
    bestSeason: 'Mùa xuân và mùa thu có thời tiết dễ chịu; hoạt động biển phụ thuộc mùa và điều kiện sóng.',
    localTips: ['Chọn lộ trình phù hợp thể lực và tải bản đồ offline trước khi đi núi.', 'Kiểm tra độ tuổi, cân nặng và điều kiện an toàn của hoạt động có thiết bị.', 'Đặt hoạt động ngoài trời qua đơn vị có thông tin hủy và thời tiết rõ ràng.'],
    spotlights: [
      { name: 'Bukhansan National Park', lat: 37.6586, lng: 126.977, image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=900&q=80', description: 'Vườn quốc gia ngay cạnh Seoul với nhiều tuyến leo núi có cấp độ khác nhau.' },
      { name: 'Taejongdae', lat: 35.0516, lng: 129.0876, image: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=900&q=80', description: 'Công viên ven biển Busan có vách đá, rừng thông và đường đi bộ nhìn ra biển.' },
      { name: 'Olle Trail', lat: 33.245, lng: 126.414, image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=80', description: 'Mạng lưới đường đi bộ quanh Jeju; có thể chọn từng chặng ngắn.' },
    ],
  },
  {
    id: 'nightlife', title: { vi: 'Phố đêm & Nightlife', ko: '나이트라이프 · 야경 여행' },
    description: 'Dành cho người muốn ngắm thành phố lên đèn, nghe nhạc live, dạo chợ đêm và khám phá phố ăn khuya.',
    photoGuide: {
      goldenHour: 'Chụp blue hour khoảng 20–30 phút sau hoàng hôn; trời còn xanh tím nhưng bảng hiệu và cầu đã lên đèn.',
      recommendedOOTD: 'Đen, navy hoặc đỏ rượu vang phối một phụ kiện bắt sáng; áo khoác gọn giúp ảnh phố đêm có chiều sâu.',
      angleTips: 'Giữ máy chắc hoặc tựa vào lan can khi chụp thiếu sáng; đặt cầu/đường đèn theo đường chéo và chạm lấy nét vào khuôn mặt.',
      poseIdeas: ['Đi ngang qua biển hiệu, để bạn bè chụp liên tiếp vài khung.', 'Tựa lan can nhìn ra cầu hoặc đường phố, không nhìn thẳng máy.', 'Cầm ly nước mang đi và trò chuyện dưới đèn phố.'],
      presetVibe: 'Tông neon film, đen sâu nhưng không mất chi tiết; nhấn ánh xanh tím và cam, giảm highlight của bảng hiệu.',
      spotDetails: [
        { spotName: 'N Seoul Tower', address: '105 Namsangongwon-gil, Yongsan-gu, Seoul', photoTip: 'Chụp skyline khi vừa lên đèn; dùng lan can làm tiền cảnh và tránh dùng flash hướng vào người khác.' },
        { spotName: 'Bãi biển Gwangalli', address: '219 Gwanganhaebyeon-ro, Suyeong-gu, Busan', photoTip: 'Căn cầu Gwangan ở phần ba trên ảnh, chụp sau khi trời chuyển xanh đậm để thấy cả biển lẫn đèn cầu.' },
        { spotName: 'Chợ đêm Dongmun', address: '20 Gwandeok-ro 14-gil, Jeju-si, Jeju', photoTip: 'Lấy biển hiệu và ánh quầy làm nền; dùng chế độ ban đêm, giữ máy ổn định và tránh chắn lối khách.' },
      ],
    },
    highlights: ['Ngắm Seoul từ Namsan hoặc sông Hàn', 'Nghe nhạc live và dạo phố Hongdae', 'Đi chợ đêm hoặc ngắm cầu Gwangan ở Busan'],
    mustTryFoods: [
      { name: 'Tteokbokki và eomuk', where: 'Hongdae hoặc Myeongdong, Seoul', note: 'Các quầy hàng thường nhộn nhịp vào chiều tối.', pricePerMeal: 10000 },
      { name: 'Gà rán và bia', where: 'Bãi biển Gwangalli, Busan', note: 'Có thể mua mang đi để ngắm cầu; giữ vệ sinh nơi công cộng.', pricePerMeal: 22000 },
      { name: 'Heuk dwaeji nướng', where: 'Jeju-si', note: 'Kiểm tra giờ nhận khách cuối vì nhiều quán đóng sớm hơn khu Seoul.', pricePerMeal: 35000 },
    ],
    budgetRange: { level: 'Trung bình', krwPerDay: '₩30.000–₩150.000+', note: 'Ngắm cảnh ngoài trời ít tốn phí; quán bar, show và taxi đêm tăng ngân sách.' },
    bestSeason: 'Mùa xuân và mùa thu để dạo phố lâu; mùa hè có nhiều hoạt động ven biển về đêm.',
    localTips: ['Kiểm tra chuyến tàu cuối trước khi ra ngoài; taxi đêm có thể khó gọi ở khu đông.', 'Một số quán có quy định độ tuổi và phụ thu; xem trước thông tin vào cửa.', 'Ưu tiên đi cùng bạn và lưu địa chỉ khách sạn bằng tiếng Hàn để về thuận tiện.'],
    spotlights: [
      { name: 'N Seoul Tower', lat: 37.5512, lng: 126.9882, image: 'https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=900&q=80', description: 'Đài quan sát trên núi Namsan với tầm nhìn Seoul khi thành phố lên đèn.' },
      { name: 'Gwangalli Beach', lat: 35.1532, lng: 129.1187, image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=900&q=80', description: 'Bờ biển Busan nổi tiếng với góc nhìn ra cầu Gwangan rực sáng buổi tối.' },
      { name: 'Dongmun Night Market', lat: 33.5116, lng: 126.5261, image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80', description: 'Khu chợ tối ở Jeju-si với quầy ăn địa phương và đặc sản đảo.' },
    ],
  },
  {
    id: 'budget', title: { vi: 'Du lịch tiết kiệm', ko: '가성비 · 알뜰 여행' },
    description: 'Phù hợp với người muốn trải nghiệm nhiều bằng phương tiện công cộng, điểm miễn phí và quán ăn hợp túi tiền.',
    photoGuide: {
      goldenHour: '09:00–11:00 hoặc 15:30–17:00: ánh sáng đẹp mà không cần thiết bị; chọn giờ thuận tuyến đi bộ để tiết kiệm thời gian.',
      recommendedOOTD: 'Trang phục thoải mái, màu trung tính dễ phối; mang một lớp áo khoác và giày đi bộ để cả ngày vẫn gọn gàng.',
      angleTips: 'Tận dụng ánh sáng tự nhiên, khung cửa, biển chỉ đường và kiến trúc có sẵn; bật lưới 3x3 để căn bố cục nhanh.',
      poseIdeas: ['Chụp ảnh đang xem bản đồ hoặc bảng chỉ đường.', 'Ngồi nghỉ ở công viên với đồ ăn mua tại cửa hàng tiện lợi.', 'Đi bộ qua con phố, chụp từ xa để ghi lại không khí chuyến đi.'],
      presetVibe: 'Tông film tự nhiên, sáng vừa phải và ít chỉnh; giữ màu da thật, không cần filter trả phí.',
      spotDetails: [
        { spotName: 'Công viên Hangang Yeouido', address: '330 Yeouidong-ro, Yeongdeungpo-gu, Seoul', photoTip: 'Dùng bờ sông và lối đi công cộng làm đường dẫn; hoàng hôn miễn phí nhưng nên đến sớm tìm chỗ thoáng.' },
        { spotName: 'Nampo-dong', address: 'Nampo-dong, Jung-gu, Busan', photoTip: 'Chụp bảng hiệu và ngõ phố bằng điện thoại ở chế độ thường; tránh các cửa hàng yêu cầu trả phí chụp.' },
        { spotName: 'Bãi biển Hamdeok', address: 'Hamdeok-ri, Jocheon-eup, Jeju-si, Jeju', photoTip: 'Chụp toàn cảnh từ lối đi công cộng cạnh bãi cát; kiểm tra xe buýt về trước khi nán lại chờ hoàng hôn.' },
      ],
    },
    highlights: ['Dùng T-money và tàu điện/bus', 'Thăm công viên, bờ sông và điểm tham quan miễn phí', 'Ăn ở chợ và cửa hàng tiện lợi khi cần tiết kiệm'],
    mustTryFoods: [
      { name: 'Gimbap và tteokbokki', where: 'Quán bunsik quanh ga tàu điện', note: 'Bữa ăn nhanh, phổ biến và thường có giá dễ chịu.', pricePerMeal: 7000 },
      { name: 'Milmyeon', where: 'Quán địa phương ở Busan', note: 'Tìm quán cách khu du lịch chính vài con phố để có thêm lựa chọn.', pricePerMeal: 10000 },
      { name: 'Mì ramen cửa hàng tiện lợi', where: 'Cửa hàng tiện lợi toàn quốc', note: 'Dùng khu ăn uống tại cửa hàng và phân loại rác đúng hướng dẫn.', pricePerMeal: 5000 },
    ],
    budgetRange: { level: 'Thấp', krwPerDay: '₩35.000–₩80.000', note: 'Ước tính ăn uống, giao thông và vài hoạt động; chưa gồm chỗ ở và vé liên tỉnh.' },
    bestSeason: 'Mùa xuân và mùa thu giúp ưu tiên hoạt động ngoài trời miễn phí, giảm chi phí di chuyển trong nhà.',
    localTips: ['Mua T-money và kiểm tra tuyến bus/tàu trước để giảm tiền taxi.', 'Ở guesthouse gần ga nhưng so sánh giá cuối tuần và chính sách hành lý.', 'Nhiều bảo tàng có ngày hoặc khu vực miễn phí; kiểm tra trang chính thức trước khi đi.'],
    spotlights: [
      { name: 'Công viên Hangang Yeouido', lat: 37.5284, lng: 126.9326, image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80', description: 'Công viên ven sông rộng, hợp picnic, đi bộ và ngắm thành phố miễn phí.' },
      { name: 'Nampo-dong', lat: 35.0985, lng: 129.0301, image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=80', description: 'Khu phố đi bộ gần chợ, có nhiều lựa chọn ăn uống và mua sắm giá đa dạng.' },
      { name: 'Bờ biển Hamdeok', lat: 33.543, lng: 126.669, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80', description: 'Bãi biển công cộng ở Jeju với làn nước xanh và lối dạo ven bờ.' },
    ],
  },
];

export const getTravelStyle = (id: string) => travelStyles.find((style) => style.id === id);
