export type BudgetVenue = {
  name: string;
  koreanName: string;
  nameKR?: string;
  addressKR?: string;
  description: string;
  query: string;
};

export type BudgetVenuePair = { food: BudgetVenue; shopping: BudgetVenue };

const featuredBudgetPlaces: Record<number, BudgetVenuePair[]> = {
  1: [
    {
      food: { name: 'Soonheenae Bindaetteok · Gwangjang Market', koreanName: '순희네빈대떡 광장시장', description: 'Bánh đậu xanh chiên và thịt viên trong khu chợ ẩm thực truyền thống.', query: '순희네빈대떡 광장시장' },
      shopping: { name: 'Gwangjang Market', koreanName: '광장시장', description: 'Chợ lâu đời có phố đồ ăn, hàng vải, đồ truyền thống và quà lưu niệm.', query: '광장시장' },
    },
    {
      food: { name: 'Myeongdong Kyoja', koreanName: '명동교자', description: 'Quán lâu năm nổi tiếng với mì kalguksu thủ công và mandu.', query: '명동교자' },
      shopping: { name: 'Myeongdong Shopping Street', koreanName: '명동거리', description: 'Phố mỹ phẩm, thời trang và cửa hàng thương hiệu ngay trung tâm Seoul.', query: '명동 쇼핑거리' },
    },
    {
      food: { name: 'SAN', koreanName: 'SAN 서울 파인다이닝', description: 'Trải nghiệm ẩm thực Hàn hiện đại theo phong cách fine dining; nên kiểm tra thực đơn và đặt chỗ trước.', query: 'SAN 서울 파인다이닝' },
      shopping: { name: 'The Hyundai Seoul', koreanName: '더현대서울', description: 'Trung tâm mua sắm lớn ở Yeouido với thương hiệu thời trang và cửa hàng pop-up.', query: '더현대서울' },
    },
  ],
  2: [
    {
      food: { name: 'Gukje Market Food Street', koreanName: '국제시장 먹자골목', description: 'Các quầy ăn truyền thống với tteokbokki, milmyeon, gimbap và món ăn vặt Busan.', query: '국제시장 먹자골목' },
      shopping: { name: 'Gukje Market', koreanName: '국제시장', description: 'Chợ lớn có hàng gia dụng, quần áo, quà lưu niệm và khu ẩm thực.', query: '부산 국제시장' },
    },
    {
      food: { name: 'Yangsanjip', koreanName: '양산집 부산 돼지국밥', description: 'Quán gukbap gần chợ Kkangtong; món cơm canh thịt heo là lựa chọn địa phương.', query: '양산집 부산 돼지국밥' },
      shopping: { name: 'Seomyeon Underground Shopping Center', koreanName: '서면 지하도상가', description: 'Khu mua sắm dưới lòng đất nối với ga Seomyeon, có nhiều cửa hàng thời trang.', query: '서면 지하도상가' },
    },
    {
      food: { name: 'Jeongnim Hanjeongsik', koreanName: '정림한정식 부산', description: 'Bữa ăn Hàn theo set với nhiều món ăn kèm; phù hợp cho một bữa ăn trải nghiệm.', query: '정림한정식 부산' },
      shopping: { name: 'Shinsegae Centum City', koreanName: '신세계백화점 센텀시티점', description: 'Trung tâm mua sắm lớn ở Haeundae với thương hiệu cao cấp và nhiều tiện ích.', query: '신세계백화점 센텀시티점' },
    },
  ],
  3: [
    {
      food: { name: 'Dongmun Traditional Market', koreanName: '동문재래시장 제주', description: 'Thử đồ ăn đường phố Jeju như xiên heo đen, gimbap bào ngư và nước quýt.', query: '제주 동문재래시장 먹거리' },
      shopping: { name: 'Dongmun Traditional Market', koreanName: '동문재래시장 제주', description: 'Chợ địa phương có nông sản, hải sản, đặc sản quýt và quà Jeju.', query: '제주 동문재래시장' },
    },
    {
      food: { name: 'Eondeokjip Guksu', koreanName: '언덕집국수 제주 애월', description: 'Quán mì gogi-guksu nấu từ nước dùng xương heo địa phương ở Aewol.', query: '언덕집국수 제주 애월' },
      shopping: { name: 'Seogwipo Maeil Olle Market', koreanName: '서귀포매일올레시장', description: 'Chợ có món ăn sẵn, hải sản và đặc sản địa phương ở trung tâm Seogwipo.', query: '서귀포매일올레시장' },
    },
    {
      food: { name: 'Dombedon', koreanName: '돔베돈 제주 흑돼지', description: 'Nhà hàng chuyên thịt heo đen Jeju, gần Dongmun Market; xem thực đơn và giá trước khi ghé.', query: '돔베돈 제주 흑돼지' },
      shopping: { name: 'Shilla Duty Free Jeju', koreanName: '신라면세점 제주점', description: 'Cửa hàng miễn thuế trong thành phố Jeju; kiểm tra điều kiện mua và giờ mở cửa.', query: '신라면세점 제주점' },
    },
  ],
};

export default featuredBudgetPlaces;
