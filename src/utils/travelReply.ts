import destinations from '../data/destinations';
import travelGuides from '../data/travelGuides';
import { allNearbyPlaces } from './travelHelpers';

export type TravelReplyKind = 'guide' | 'estimate' | 'unavailable' | 'clarification';

export type TravelReply = { cityId: number | null; text: string; kind: TravelReplyKind };

const localizedCityAliases: Record<number, string[]> = {
  1: ['сөүл', 'ဆိုးလ်'],
  2: ['пусан', 'ဘူဆန်'],
  3: ['жэжү', 'ဂျယ်ဂျူ'],
};

export const getTravelReply = (question: string, previousCityId: number | null): TravelReply => {
  const normalized = question.toLocaleLowerCase().normalize('NFC');
  const destination = destinations.find((place) => [
    place.name,
    place.englishName,
    place.koreanName,
    place.nameKR,
    ...(localizedCityAliases[place.id] || []),
  ].some((name) => name && normalized.includes(name.toLocaleLowerCase().normalize('NFC'))))
    || destinations.find((place) => place.id === previousCityId);
  if (!destination) {
    return { cityId: null, kind: 'clarification', text: 'Bạn muốn hỏi về thành phố nào? Hãy ghi tên nơi đến như Seoul, Busan hoặc Jeju để mình chọn đúng thông tin trong cẩm nang.' };
  }
  const guide = travelGuides[destination.id] || travelGuides[1];
  const city = destination.name;

  // Match explicit topics only. For example, "ăn ở đâu?" is a food question, not a hotel question.
  if (/thời tiết|weather|mưa|giờ mở cửa|mở cửa hôm nay|real.?time|hiện tại|오늘|날씨|영업 시간|цаг агаар|цагийн хуваарь|ရာသီဥတု|ဖွင့်ချိန်/.test(normalized)) {
    return { cityId: destination.id, kind: 'unavailable', text: `Mình không có dữ liệu thời tiết hoặc giờ mở cửa theo thời gian thực ở ${city}. Vui lòng kiểm tra dự báo và trang chính thức của địa điểm trước khi đi.` };
  }
  if (/ngân sách|chi phí|tốn bao nhiêu|giá cả|budget|cost|비용|예산|төсөв|зардал|үнэ|ဘတ်ဂျက်|ကုန်ကျစရိတ်|ဘယ်လောက်/.test(normalized)) {
    return { cityId: destination.id, kind: 'estimate', text: `Dự toán tham khảo ở ${city}: khoảng ₩70.000–250.000+ mỗi người/ngày, tuỳ cách lưu trú và trải nghiệm. Đây là khung gợi ý của KABOCHA, không phải báo giá hiện tại; chưa gồm vé máy bay và chặng liên tỉnh. Bạn có thể nhập chi phí thực tế trong Lịch trình của tôi.` };
  }
  if (/khách sạn|hotel|hostel|guesthouse|nơi ở|chỗ ở|lưu trú|숙소|호텔|게스트하우스|어디서 자|буудал|зочид буудал|байр|ဟိုတယ်|တည်းခို|တည်းခိုခန်း/.test(normalized)) {
    return { cityId: destination.id, kind: 'guide', text: `Khu vực lưu trú gợi ý ở ${city}: ${guide.stayArea}. Đây là gợi ý theo cẩm nang, không phải danh sách phòng còn trống; hãy xác nhận địa chỉ, giá và đánh giá mới nhất trên nền tảng đặt phòng.` };
  }
  if (/ăn|món|food|quán|nhà hàng|ẩm thực|đồ ăn|ăn gì|ăn ở đâu|맛집|음식|먹거리|뭐 먹|식당|хоол|идэх|ресторан|хоолны газар|အစားအစာ|စားသောက်|ဘာစား/.test(normalized)) {
    return { cityId: destination.id, kind: 'guide', text: `Món ăn gợi ý ở ${city}:\n${guide.localFood.map((food) => `• ${food}`).join('\n')}\n\nBạn có thể tìm món hoặc quán gần mình trên Naver Map. Đây là gợi ý trong cẩm nang, không phải xác nhận quán đang mở cửa; hãy kiểm tra giờ hoạt động và đánh giá mới nhất.` };
  }
  if (/đi lại|di chuyển|tàu|xe buýt|taxi|transport|교통|지하철|버스|택시|이동|тээвэр|автобус|галт тэрэг|явах|သွားလာရေး|ဘတ်စ်ကား|ရထား|တက္ကစီ/.test(normalized)) {
    return { cityId: destination.id, kind: 'guide', text: `Di chuyển ở ${city}: ${guide.transit}\n\nThời gian tuyến thay đổi theo giờ và dịch vụ; hãy kiểm tra bản đồ ngay trước khi khởi hành.` };
  }
  if (/lịch trình|mấy ngày|itinerary|일정|여행 코스|며칠|аяллын хөтөлбөр|хэдэн өдөр|ခရီးစဉ်အစီအစဉ်|ဘယ်နှရက်/.test(normalized)) {
    return { cityId: destination.id, kind: 'guide', text: `Cẩm nang gợi ý dành ${destination.days} cho ${city}. Thời lượng này mang tính tham khảo; mở “Lịch trình của tôi” để thêm ngày đi, sắp xếp thành phố và ghi lịch từng ngày. Khu vực lưu trú gợi ý: ${guide.stayArea}.` };
  }
  if (/tham quan|địa điểm|đi đâu|sights|attraction|관광|가볼 곳|хаашаа|үзэх|үзвэр|аялах газар|ямар газар|လည်ပတ်|ဘယ်နေရာ|လည်ပတ်စရာ/.test(normalized)) {
    const highlights = allNearbyPlaces(destination.id).slice(0, 4);
    const names = highlights.map((spot) => `• ${spot.name}`).join('\n');
    return { cityId: destination.id, kind: 'guide', text: `Một số điểm tham quan gợi ý ở ${city}:\n${names || '• Mở danh sách địa điểm trong cẩm nang thành phố.'}\n\nMô tả là nội dung tham khảo; hãy kiểm tra giờ mở cửa và điều kiện tham quan hiện tại.` };
  }
  return { cityId: destination.id, kind: 'clarification', text: `Mình chưa hiểu đúng ý câu hỏi nên chưa muốn đoán. Bạn có thể hỏi về điểm tham quan, món ăn, lưu trú, đi lại hoặc ngân sách ở ${city}; ví dụ: “Đi đâu ở ${city}?”` };
};
