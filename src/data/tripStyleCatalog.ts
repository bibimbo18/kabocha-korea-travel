import { TripStyleKey } from '../types';

export const tripStyleOptions: { key: TripStyleKey; label: string; icon: string; description: string }[] = [
  { key: 'all', label: 'Tất cả phong cách', icon: '✳', description: 'Xem mọi gợi ý nổi bật của thành phố.' },
  { key: 'healing', label: 'Healing', icon: '🌿', description: 'Công viên, bờ biển, quán cà phê yên bình và những nơi thích hợp để đi chậm.' },
  { key: 'food', label: 'Food hunter', icon: '🍜', description: 'Chợ, phố ẩm thực và những khu vực dễ khám phá món ngon địa phương.' },
  { key: 'kculture', label: 'K-culture', icon: '🎤', description: 'K-pop, thời trang, cửa hàng xu hướng và những góc phố trẻ trung.' },
  { key: 'adventure', label: 'Adventure', icon: '🥾', description: 'Núi, đường mòn, biển và những hoạt động ngoài trời đáng thử.' },
  { key: 'nightlife', label: 'Nightlife', icon: '🌙', description: 'Phố đêm, cầu ngắm cảnh, khu vui chơi và những nơi nhộn nhịp sau hoàng hôn.' },
  { key: 'budget', label: 'Budget', icon: '₩', description: 'Chợ, phố đi bộ và điểm công cộng giúp trải nghiệm thành phố với chi phí dễ chịu.' },
  { key: 'cultural', label: 'Cultural experience', icon: '🏯', description: 'Cung điện, làng truyền thống, bảo tàng và không gian văn hóa bản địa.' },
];

export const tripStyleExperiences: Record<Exclude<TripStyleKey, 'all'>, { icon: string; title: string; detail: string; query: string }[]> = {
  healing: [
    { icon: '🧖', title: 'Xông hơi jjimjilbang', detail: 'Thử phòng xông hơi Hàn Quốc, khu nghỉ thư giãn và đồ ăn nhẹ sau khi tắm.', query: '찜질방' },
    { icon: '🫧', title: 'Chăm sóc da & spa', detail: 'Tìm liệu trình chăm sóc da, massage hoặc spa phù hợp để thư giãn.', query: '피부관리 에스테틱 스파' },
    { icon: '💆', title: 'Hair spa & chăm sóc tóc', detail: 'Thư giãn với gội đầu dưỡng sinh, scalp spa hoặc chăm sóc tóc chuyên sâu.', query: '헤드스파 두피케어' },
  ],
  food: [
    { icon: '🥢', title: 'Dạo chợ truyền thống', detail: 'Thử nhiều món ăn vặt, đặc sản và nguyên liệu địa phương trong một chuyến đi.', query: '전통시장 먹거리' },
    { icon: '🍲', title: 'Săn món đặc sản', detail: 'Tìm quán chuyên món bản địa được người dân yêu thích quanh thành phố.', query: '현지인 맛집 향토음식' },
    { icon: '👩‍🍳', title: 'Lớp học nấu món Hàn', detail: 'Tự tay làm món Hàn và tìm hiểu cách người địa phương chuẩn bị nguyên liệu.', query: '한식 쿠킹 클래스' },
  ],
  kculture: [
    { icon: '🎤', title: 'Học nhảy K-pop', detail: 'Thử một buổi học vũ đạo K-pop dành cho khách du lịch và người mới bắt đầu.', query: 'K-pop dance class 체험' },
    { icon: '📸', title: 'Chụp photobooth kiểu Hàn', detail: 'Lưu ảnh chuyến đi tại các studio ảnh tự động với phụ kiện và phông nền vui nhộn.', query: '인생네컷 셀프사진관' },
    { icon: '🛍️', title: 'Săn pop-up & cửa hàng xu hướng', detail: 'Khám phá cửa hàng pop-up, mỹ phẩm, thời trang và sản phẩm văn hóa đại chúng.', query: '팝업스토어 K-pop 굿즈' },
  ],
  adventure: [
    { icon: '🥾', title: 'Đi bộ đường núi', detail: 'Chọn tuyến trekking phù hợp thể lực và kiểm tra tình trạng đường trước khi xuất phát.', query: '등산 트레킹 코스' },
    { icon: '🚴', title: 'Đạp xe ngắm cảnh', detail: 'Thuê xe đạp và khám phá công viên, bờ sông hoặc cung đường ven biển.', query: '자전거 대여 라이딩 코스' },
    { icon: '🛶', title: 'Thử hoạt động ngoài trời', detail: 'Tìm trải nghiệm như kayak, lướt sóng, zipline hoặc đường ray xe đạp gần thành phố.', query: '액티비티 체험 카약 서핑' },
  ],
  nightlife: [
    { icon: '🌃', title: 'Ngắm thành phố về đêm', detail: 'Tìm điểm ngắm cảnh, cầu hoặc đài quan sát đẹp khi thành phố lên đèn.', query: '야경 명소 전망대' },
    { icon: '🎶', title: 'Nghe nhạc live', detail: 'Khám phá quán nhạc sống, jazz bar hoặc sân khấu biểu diễn buổi tối.', query: '라이브 음악 재즈 바' },
    { icon: '🍻', title: 'Khám phá phố đêm', detail: 'Tìm khu phố có quán ăn tối, pub và hoạt động về đêm phù hợp sở thích.', query: '밤거리 야시장 펍' },
  ],
  budget: [
    { icon: '🚶', title: 'Tản bộ miễn phí', detail: 'Ghé công viên, quảng trường và các tuyến phố đi bộ để khám phá thành phố tiết kiệm.', query: '무료 공원 산책 명소' },
    { icon: '🥟', title: 'Ăn ngon giá hợp lý', detail: 'Tìm quán bình dân, chợ và món ăn đường phố để dành ngân sách cho trải nghiệm khác.', query: '가성비 맛집 분식' },
    { icon: '🚌', title: 'Đi chợ địa phương', detail: 'Mua quà nhỏ, thử món ăn và quan sát nhịp sống thường ngày mà không cần lịch trình tốn kém.', query: '전통시장 저렴한 먹거리' },
  ],
  cultural: [
    { icon: '👘', title: 'Mặc hanbok tham quan', detail: 'Thuê hanbok và dạo cung điện hoặc khu phố cổ để trải nghiệm không gian truyền thống.', query: '한복 대여 체험' },
    { icon: '🏺', title: 'Thử làm đồ thủ công', detail: 'Tham gia workshop làm gốm, đồ thủ công hoặc vật phẩm lấy cảm hứng từ văn hóa Hàn.', query: '전통 공예 원데이 클래스' },
    { icon: '🍵', title: 'Thưởng trà & 다도', detail: 'Tìm lớp trà đạo hoặc không gian trà truyền thống để tìm hiểu nghi thức thưởng trà.', query: '전통 다도 체험 찻집' },
  ],
};
