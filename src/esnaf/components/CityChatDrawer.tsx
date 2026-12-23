import { useState } from 'react';
import { Send, X } from 'lucide-react';
import { ChatMessage } from '../types';

interface CityChatDrawerProps {
  messages: ChatMessage[];
  playerName: string;
  onSend: (text: string) => void;
  onClose: () => void;
}

export function CityChatDrawer({ messages, playerName, onSend, onClose }: CityChatDrawerProps) {
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[82dvh] rounded-t-3xl es-card border-t border-[var(--es-border)] flex flex-col overflow-hidden es-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[var(--es-muted)]/40 mx-auto mt-2.5 mb-1 shrink-0" />
        <div className="px-4 py-2.5 border-b border-[var(--es-border-subtle)] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[15px] font-bold">Meydan Sohbeti</h2>
            <p className="text-[11px] text-[var(--es-muted)]">
              Şehir esnaflarıyla yerel sohbet · {playerName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[var(--es-surface-2)] flex items-center justify-center cursor-pointer"
            aria-label="Sohbeti kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${m.isMine ? 'flex-row-reverse' : ''}`}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0"
                style={{ backgroundColor: m.avatarColor }}
              >
                {m.user.replace('@', '').slice(0, 1).toUpperCase()}
              </div>
              <div
                className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-[13px] ${
                  m.isMine
                    ? 'bg-[#0D9972] text-white'
                    : 'bg-[var(--es-surface-2)] border border-[var(--es-border-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[10.5px] opacity-75 mb-0.5">
                  <span className="font-bold">{m.user}</span>
                  <span>{m.time}</span>
                </div>
                <p className="leading-snug">{m.text}</p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-3 border-t border-[var(--es-border-subtle)] flex items-center gap-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={140}
            placeholder="Mesaj yaz..."
            className="flex-1 min-h-[42px] px-3.5 rounded-xl es-input text-[13px]"
          />
          <button
            type="submit"
            className="w-11 h-11 rounded-xl bg-[#0D9972] hover:bg-[#0B8361] text-white flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Gönder"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
