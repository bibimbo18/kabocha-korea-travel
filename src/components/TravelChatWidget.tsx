import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { getTravelReply, TravelReplyKind } from '../utils/travelReply';

type ChatMessage = { id: number; role: 'assistant' | 'user'; text: string; kind?: TravelReplyKind };
const quickQuestions = ['Đi đâu ở Seoul?', 'Busan nên ăn món gì?', 'Chi phí ở Jeju khoảng bao nhiêu?'];
const replyLabels: Record<TravelReplyKind, string> = {
  guide: 'Cẩm nang KABOCHA · không cập nhật trực tiếp',
  estimate: 'Ước tính tham khảo · không phải báo giá',
  unavailable: 'Không có dữ liệu thời gian thực',
  clarification: 'Cần thêm thông tin',
};

const TravelChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [currentCityId, setCurrentCityId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 1, role: 'assistant', kind: 'guide', text: 'Xin chào! Mình có thể gợi ý món ăn, điểm tham quan, đi lại và ngân sách dựa trên cẩm nang KABOCHA. Bạn đang quan tâm thành phố nào?' }]);
  const messageListRef = useRef<HTMLDivElement>(null);
  const nextMessageId = useRef(2);

  useEffect(() => {
    if (open && messageListRef.current) messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
  }, [messages, open]);

  const sendMessage = (text: string) => {
    const question = text.trim();
    if (!question) return;
    const id = nextMessageId.current;
    nextMessageId.current += 2;
    const reply = getTravelReply(question, currentCityId);
    setCurrentCityId(reply.cityId);
    setMessages((current) => [...current, { id, role: 'user', text: question }, { id: id + 1, role: 'assistant', text: reply.text, kind: reply.kind }]);
    setDraft('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(draft);
  };

  return <div className="travel-chat-widget">
    {open && <section className="travel-chat-panel" aria-label="Trợ lý du lịch KABOCHA">
      <header className="travel-chat-header"><span className="travel-chat-avatar">🎒</span><div><strong>Trợ lý KABOCHA</strong><small>Gợi ý du lịch Hàn Quốc</small></div><button type="button" onClick={() => setOpen(false)} aria-label="Đóng khung chat">×</button></header>
      <div className="travel-chat-messages" ref={messageListRef} role="log" aria-live="polite">{messages.map((message) => <div className={`travel-chat-message ${message.role}`} key={message.id}><p>{message.text}</p>{message.role === 'assistant' && message.kind && <small className={`travel-chat-source ${message.kind}`}>{replyLabels[message.kind]}</small>}</div>)}</div>
      <div className="travel-chat-quick-prompts">{quickQuestions.map((question) => <button type="button" key={question} onClick={() => sendMessage(question)}>{question}</button>)}</div>
      <form className="travel-chat-form" onSubmit={handleSubmit}><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Hỏi về chuyến đi của bạn..." aria-label="Nhập câu hỏi"/><button type="submit" aria-label="Gửi tin nhắn" disabled={!draft.trim()}>➤</button></form>
      <small className="travel-chat-note">Trả lời theo dữ liệu cẩm nang có sẵn; không kết nối API trực tiếp.</small>
    </section>}
    <button className={`travel-chat-launcher${open ? ' is-open' : ''}`} type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Đóng trợ lý chat' : 'Mở trợ lý chat'} aria-expanded={open}>
      <span>{open ? '×' : '✦'}</span>{!open && <b>Chat với KABOCHA</b>}
    </button>
  </div>;
};

export default TravelChatWidget;
