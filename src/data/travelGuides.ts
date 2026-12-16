export type TravelGuide = {
  stayArea: string;
  localFood: string[];
  transit: string;
};

const travelGuides: Record<number, TravelGuide> = {
  1: { stayArea: 'Myeongdong, City Hall hoặc Hongdae', localFood: ['Gà hầm sâm', 'Canh mì kalguksu', 'Thịt nướng Hàn Quốc'], transit: 'Tàu điện ngầm và xe buýt phủ khắp thành phố. Thẻ T-money giúp bạn chuyển tuyến thuận tiện.' },
  2: { stayArea: 'Seomyeon hoặc Haeundae', localFood: ['Mì lạnh milmyeon', 'Canh thịt heo dwaeji-gukbap', 'Hải sản ở Jagalchi'], transit: 'Tàu điện ngầm tiện cho các tuyến chính; xe buýt hữu ích khi đến bãi biển và làng ven đồi.' },
  3: { stayArea: 'Jeju City ở phía Bắc hoặc Seogwipo ở phía Nam', localFood: ['Thịt heo đen Jeju', 'Cháo bào ngư', 'Trà và quýt Hallabong'], transit: 'Xe buýt nối các khu vực chính nhưng thời gian di chuyển khá dài. Thuê xe hoặc đi taxi sẽ linh hoạt hơn cho lịch trình nhiều điểm.' },
  4: { stayArea: 'Hwangnidan-gil hoặc khu hồ Bomun', localFood: ['Cơm cuốn lá ssambap', 'Bánh mì Hwangnam', 'Thịt bò nướng'], transit: 'Có thể đi bộ giữa các điểm ở trung tâm; xe buýt và taxi phù hợp để đến Bulguksa hoặc khu hồ Bomun.' },
  5: { stayArea: 'Songdo, khu ga Incheon hoặc gần Chinatown', localFood: ['Mì tương đen jjajangmyeon', 'Mandu kiểu Incheon', 'Hải sản tươi'], transit: 'Tàu điện ngầm và Airport Railroad kết nối các khu vực chính; xe buýt giúp đi đến những điểm ven biển.' },
  6: { stayArea: 'Gần bãi biển Gyeongpo hoặc phố cà phê Anmok', localFood: ['Đậu phụ sundubu', 'Bánh khoai tây gamja-jeon', 'Cà phê rang địa phương'], transit: 'Từ ga Gangneung có thể đi xe buýt nội thành; taxi tiện hơn nếu muốn ghé nhiều bãi biển trong ngày.' },
  7: { stayArea: 'Gần bãi biển Sokcho hoặc khu chợ trung tâm', localFood: ['Sundae mực ojingeo-sundae', 'Gà sốt dakgangjeong', 'Hải sản theo mùa'], transit: 'Xe buýt liên tỉnh đến Sokcho; trong thành phố dùng xe buýt địa phương hoặc taxi để nối bãi biển, chợ và núi Seorak.' },
  8: { stayArea: 'Làng Hanok hoặc quanh ga Jeonju', localFood: ['Bibimbap Jeonju', 'Canh giá đỗ kongnamul-gukbap', 'Bánh choco pie PNB'], transit: 'Khu làng Hanok có thể tham quan bằng cách đi bộ; xe buýt nội thành nối ga và các khu vực khác.' },
  9: { stayArea: 'Khu trung tâm Andong hoặc gần ga', localFood: ['Gà om Andong-jjimdak', 'Cá thu muối gan-godeungeo', 'Bánh heotjesabap'], transit: 'Tàu và xe buýt liên tỉnh đưa bạn đến Andong; xe buýt địa phương hoặc taxi hữu ích khi đi làng Hahoe.' },
  10: { stayArea: 'Dongseong-ro hoặc gần ga Banwoldang', localFood: ['Lòng nướng makchang', 'Mandu dẹt napjak-mandu', 'Mì cay jjolmyeon'], transit: 'Tàu điện ngầm Daegu thuận tiện ở trung tâm; xe buýt nội thành đến các điểm xa ga.' },
  11: { stayArea: 'Gần ga Yeosu-Expo hoặc khu cảng trung tâm', localFood: ['Cơm cua gejang', 'Kimchi lá cải gat-kimchi', 'Hải sản và cá nướng'], transit: 'Tàu KTX đến Yeosu-Expo; xe buýt và taxi phù hợp để đi giữa trung tâm, Odongdo và các điểm ven biển.' },
  12: { stayArea: 'Trung tâm Tongyeong hoặc gần chợ Jungang', localFood: ['Cơm cuộn Chungmu-gimbap', 'Hải sản và hàu địa phương', 'Mì cá ngừ japchae'], transit: 'Xe buýt liên tỉnh đến trung tâm; xe buýt nội thành hoặc taxi giúp kết nối chợ, cáp treo và bến phà.' },
  13: { stayArea: 'Dunsan hoặc gần ga Daejeon', localFood: ['Mì kalguksu', 'Bánh mì tiệm địa phương', 'Thịt nướng kiểu Daejeon'], transit: 'Tàu điện ngầm Daejeon phục vụ các tuyến trung tâm; xe buýt kết nối ga và những khu vực còn lại.' },
  14: { stayArea: 'Gần ga Suwon hoặc khu pháo đài Hwaseong', localFood: ['Sườn bò Suwon-galbi', 'Gà chiên phố gà Suwon', 'Mì lạnh naengmyeon'], transit: 'Tàu điện ngầm và tàu hỏa nối Suwon với Seoul; xe buýt nội thành tiện cho vòng quanh pháo đài.' },
  15: { stayArea: 'Khu Myeongdong Chuncheon hoặc ga Namchuncheon', localFood: ['Gà xào dakgalbi', 'Mì kiều mạch makguksu', 'Bánh khoai tây'], transit: 'Tàu ITX-Cheongchun và tàu điện đưa bạn đến Chuncheon; xe buýt hoặc taxi nối khu hồ và trung tâm.' },
  16: { stayArea: 'Gapyeong hoặc gần bến phà đi đảo', localFood: ['Dakgalbi Gapyeong', 'Mì kiều mạch makguksu', 'Món ăn nhẹ trong đảo'], transit: 'Đi tàu đến ga Gapyeong rồi nối bằng xe buýt hoặc taxi đến bến phà. Trong đảo có thể đi bộ hoặc thuê xe đạp.' },
  17: { stayArea: 'Unjeong hoặc gần các điểm tham quan ở Paju', localFood: ['Đậu tương Jangdan', 'Mì lạnh makguksu', 'Các món ăn vùng Gyeonggi'], transit: 'Tàu Gyeongui-Jungang đến một số khu vực; xe buýt địa phương hoặc taxi cần thiết để nối các điểm xa nhau.' },
  18: { stayArea: 'Jukdo Market hoặc trung tâm Pohang', localFood: ['Sashimi cá sống mulhoe', 'Cá trích gwamegi theo mùa', 'Hải sản ở chợ Jukdo'], transit: 'Xe buýt liên tỉnh và xe buýt nội thành phục vụ khu vực chính; taxi tiện khi đi ra Homigot hoặc các điểm ven biển.' },
  19: { stayArea: 'Samsan hoặc trung tâm Ulsan', localFood: ['Thịt bò nướng Eonyang-bulgogi', 'Hải sản địa phương', 'Mì lạnh'], transit: 'Xe buýt nội thành là lựa chọn phổ biến; taxi tiện hơn cho rừng tre Taehwagang và các công viên ven biển.' },
  20: { stayArea: 'Gần ga Suncheon hoặc khu trung tâm', localFood: ['Lươn nướng', 'Cơm cuộn địa phương', 'Món ăn theo mùa vùng Jeolla'], transit: 'Tàu và xe buýt liên tỉnh đến Suncheon; dùng xe buýt hoặc taxi để đến vườn quốc gia và vùng đầm lầy.' },
  21: { stayArea: 'Khu ga Mokpo hoặc Peace Square', localFood: ['Hải sản vùng Jeolla', 'Cá đuối lên men hongeo', 'Cá kho và món ăn kèm'], transit: 'Tàu KTX đến ga Mokpo; xe buýt nội thành hoặc taxi giúp đi đến cáp treo và các điểm trong phố.' },
  22: { stayArea: 'Gohyeon hoặc Jangseungpo', localFood: ['Hàu Geoje', 'Cá nướng và sashimi', 'Món hải sản theo mùa'], transit: 'Xe buýt liên tỉnh phục vụ các thị trấn chính; thuê xe hoặc gọi taxi giúp khám phá các bãi biển và vịnh.' },
  23: { stayArea: 'Seongsan ở Jeju trước khi qua đảo Udo', localFood: ['Kem đậu phộng Udo', 'Mì hải sản', 'Bào ngư địa phương'], transit: 'Đi phà từ cảng Seongsan. Trên đảo có xe buýt, xe đạp và xe điện nhỏ; kiểm tra lịch phà trước khi đi.' },
  24: { stayArea: 'Trung tâm Seogwipo hoặc khu Jungmun', localFood: ['Thịt heo đen Jeju', 'Cá hố galchi', 'Quýt và món ăn từ quýt'], transit: 'Xe buýt nối các điểm chính ở Jeju; taxi thuận tiện hơn cho thác nước và các bãi biển xa nhau.' },
  25: { stayArea: 'Khu Seongsan hoặc gần cảng Seongsan', localFood: ['Bào ngư', 'Mì hải sản', 'Cá hố nướng'], transit: 'Xe buýt Jeju có tuyến đến Seongsan; taxi giúp linh hoạt giờ ngắm bình minh và ghé các điểm lân cận.' },
  26: { stayArea: 'Myeongdong hoặc Euljiro', localFood: ['Đồ ăn đường phố', 'Mì kalguksu', 'Gà rán kiểu Hàn'], transit: 'Ga Myeongdong trên tuyến 4 và ga Euljiro 1-ga trên tuyến 2 đều gần khu phố.' },
  27: { stayArea: 'Hongdae hoặc Sinchon', localFood: ['Gà rán và bia', 'Bánh gạo cay tteokbokki', 'Thịt nướng'], transit: 'Ga Hongik University kết nối tuyến 2, Airport Railroad và Gyeongui-Jungang Line.' },
  28: { stayArea: 'Trung tâm Buyeo hoặc gần hồ Gungnamji', localFood: ['Món ăn từ sen', 'Cơm cuốn lá ssambap', 'Mì và món ăn địa phương'], transit: 'Xe buýt liên tỉnh đến Buyeo; xe buýt địa phương hoặc taxi phù hợp để đi giữa các di tích.' },
  29: { stayArea: 'Thị trấn Boseong hoặc gần đồi trà', localFood: ['Kem trà xanh', 'Trà xanh địa phương', 'Lươn nướng'], transit: 'Có thể đến Boseong bằng tàu hoặc xe buýt liên tỉnh; taxi hay xe thuê giúp tới các đồi trà thuận tiện hơn.' },
};

export default travelGuides;
