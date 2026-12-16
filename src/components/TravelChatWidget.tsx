import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { getTravelReply, TravelReplyKind } from '../utils/travelReply';
import { useLanguage } from '../i18n/LanguageContext';
import { TranslationKey } from '../i18n/translations';

type ChatMessage = { id: number; role: 'assistant' | 'user'; text: string; kind?: TravelReplyKind };
const quickQuestionKeys: TranslationKey[] = ['chat.quickSeoul', 'chat.quickBusan', 'chat.quickJeju'];
const replyLabelKeys: Record<TravelReplyKind, TranslationKey> = {
  guide: 'chat.guideLabel',
  estimate: 'chat.estimateLabel',
  unavailable: 'chat.unavailableLabel',
  clarification: 'chat.clarificationLabel',
};

const TravelChatWidget: React.FC = () => {
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [currentCityId, setCurrentCityId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 1, role: 'assistant', kind: 'guide', text: t('chat.greeting') }]);
  const messageListRef = useRef<HTMLDivElement>(null);
  const nextMessageId = useRef(2);

  useEffect(() => {
    setMessages((current) => current.map((message) => message.id === 1 ? { ...message, text: t('chat.greeting') } : message));
  }, [language, t]);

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
    {open && <section className="travel-chat-panel" aria-label={t('chat.title')}>
      <header className="travel-chat-header"><span className="travel-chat-avatar">🎒</span><div><strong>{t('chat.title')}</strong><small>{t('chat.subtitle')}</small></div><button type="button" onClick={() => setOpen(false)} aria-label={t('chat.close')}>×</button></header>
      <div className="travel-chat-messages" ref={messageListRef} role="log" aria-live="polite">{messages.map((message) => <div className={`travel-chat-message ${message.role}`} key={message.id}><p>{message.text}</p>{message.role === 'assistant' && message.kind && <small className={`travel-chat-source ${message.kind}`}>{t(replyLabelKeys[message.kind])}</small>}</div>)}</div>
      <div className="travel-chat-quick-prompts">{quickQuestionKeys.map((key) => <button type="button" key={key} onClick={() => sendMessage(t(key))}>{t(key)}</button>)}</div>
      <form className="travel-chat-form" onSubmit={handleSubmit}><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t('chat.input')} aria-label={t('chat.input')}/><button type="submit" aria-label={t('chat.send')} disabled={!draft.trim()}>➤</button></form>
      <small className="travel-chat-note">{t('chat.disclosure')}</small>
    </section>}
    <button className={`travel-chat-launcher${open ? ' is-open' : ''}`} type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? t('chat.close') : t('chat.open')} aria-expanded={open}>
      <span>{open ? '×' : '✦'}</span>{!open && <b>{t('chat.launcherOpen')}</b>}
    </button>
  </div>;
};

export default TravelChatWidget;
