import React, { FormEvent, useEffect, useRef, useState } from 'react';
import destinations from '../data/destinations';
import travelGuides from '../data/travelGuides';

type ChatMessage = { id: number; role: 'assistant' | 'user'; text: string };
const quickQuestions = ['Seoul nên ăn món gì?', 'Khu nào nên đặt khách sạn?', 'Đi lại bằng gì?'];

const getTravelReply = (question: string, previousCityId: number | null): { cityId: number | null; text: string } => {
  const normalized = question.toLocaleLowerCase().normalize('NFC');
  const destination = destinations.find((place) => [place.name, place.englishName, place.nameKR].some((name) => name && normalized.includes(name.toLocaleLowerCase().normalize('NFC'))))
    || destinations.find((place) => place.id === previousCityId);
  if (!destination) {
    return { cityId: null, text: 'Bạn muốn hỏi về thành phố nào? Hãy ghi tên nơi đến như Seoul, Busan hoặc Jeju để mình chọn đúng thông tin trong cẩm nang.' };
  }
  const guide = travelGuides[destination.id] || travelGuides[1];
  const city = destination.name;

  // Match explicit topics only. For example, "ăn ở đâu?" is a food question, not a hotel question.
  if (/ngân sách|chi phí|tốn bao nhiêu|giá cả|budget|cost|비용|예산/.test(normalized)) {
    return { cityId: destination.id, text: `Để ước tính chi phí ở ${city}, hãy tính riêng lưu trú, ăn uống, đi lại và vé tham quan. Mức giá thay đổi theo mùa và ngày đặt; mục “Ngân sách” trong trang thành phố có thể lọc gợi ý theo số tiền bạn nhập.` };
  }
  if (/khách sạn|hotel|hostel|guesthouse|nơi ở|chỗ ở|lưu trú|숙소|호텔|게스트하우스|어디서 자/.test(normalized)) {
    return { cityId: destination.id, text: `Ở ${city}, bạn có thể ưu tiên khu ${guide.stayArea}. Hãy chọn nơi gần ga tàu hoặc trạm xe buýt để đi lại thuận tiện; giá phòng thường thay đổi theo ngày và mùa.` };
  }
  if (/ăn|món|food|quán|nhà hàng|ẩm thực|đồ ăn|ăn gì|ăn ở đâu|맛집|음식|먹거리|뭐 먹|식당/.test(normalized)) {
    return { cityId: destination.id, text: `Một vài món nên thử ở ${city}: ${guide.localFood.join(', ')}. Bạn có thể tìm từng món hoặc quán gần chỗ mình ở trên Naver Map; nhớ xem giờ mở cửa và đánh giá mới nhất trước khi đi.` };
  }
  if (/đi lại|di chuyển|tàu|xe buýt|taxi|transport|교통|지하철|버스|택시|이동/.test(normalized)) {
    return { cityId: destination.id, text: `Ở ${city}, ${guide.transit} Nếu lịch trình có nhiều điểm xa nhau, hãy kiểm tra thời gian di chuyển trên bản đồ trước khi xếp lịch.` };
  }
  if (/lịch trình|mấy ngày|địa điểm|đi đâu|tham quan|itinerary|일정|여행 코스|관광|가볼 곳|며칠/.test(normalized)) {
    return { cityId: destination.id, text: `Với ${city}, bạn có thể mở mục “Lịch trình thông minh”, chọn số ngày và phong cách để tạo thời gian biểu. Khu lưu trú gợi ý: ${guide.stayArea}.` };
  }
  return { cityId: destination.id, text: `Mình chưa hiểu đúng ý câu hỏi nên chưa muốn đoán. Bạn có thể hỏi về món ăn/quán ăn, khách sạn, đi lại, ngân sách hoặc lịch trình ở ${city}; ví dụ: “Ăn gì ở Busan?”` };
};

const TravelChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [currentCityId, setCurrentCityId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 1, role: 'assistant', text: 'Xin chào! Mình có thể giúp bạn tìm món ngon, nơi lưu trú, cách đi lại và lên lịch trình ở Hàn Quốc. Bạn đang quan tâm thành phố nào?' }]);
  const messageListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && messageListRef.current) messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
  }, [messages, open]);

  const sendMessage = (text: string) => {
    const question = text.trim();
    if (!question) return;
    const id = Date.now();
    const reply = getTravelReply(question, currentCityId);
    setCurrentCityId(reply.cityId);
    setMessages((current) => [...current, { id, role: 'user', text: question }, { id: id + 1, role: 'assistant', text: reply.text }]);
    setDraft('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(draft);
  };

  return <div className="travel-chat-widget">
    {open && <section className="travel-chat-panel" aria-label="Trợ lý du lịch KABOCHA">
      <header className="travel-chat-header"><span className="travel-chat-avatar">🎒</span><div><strong>KABOCHA 여행 도우미</strong><small>Trợ lý khám phá Hàn Quốc</small></div><button type="button" onClick={() => setOpen(false)} aria-label="Đóng khung chat">×</button></header>
      <div className="travel-chat-messages" ref={messageListRef} role="log" aria-live="polite">{messages.map((message) => <p className={`travel-chat-message ${message.role}`} key={message.id}>{message.text}</p>)}</div>
      <div className="travel-chat-quick-prompts">{quickQuestions.map((question) => <button type="button" key={question} onClick={() => sendMessage(question)}>{question}</button>)}</div>
      <form className="travel-chat-form" onSubmit={handleSubmit}><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Hỏi về chuyến đi của bạn..." aria-label="Nhập câu hỏi"/><button type="submit" aria-label="Gửi tin nhắn" disabled={!draft.trim()}>➤</button></form>
      <small className="travel-chat-note">Gợi ý dựa trên cẩm nang du lịch KABOCHA</small>
    </section>}
    <button className={`travel-chat-launcher${open ? ' is-open' : ''}`} type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Đóng trợ lý chat' : 'Mở trợ lý chat'} aria-expanded={open}>
      <span>{open ? '×' : '✦'}</span>{!open && <b>Chat với KABOCHA</b>}
    </button>
  </div>;
};

export default TravelChatWidget;
