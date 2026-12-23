import { useState } from 'react';
import { Bot, Check, Copy, LogOut, Play, Share2 } from 'lucide-react';
import { formatMoney } from '../game/boardData';
import { AIDifficulty, RoomStateDoc } from '../game/types';
import { TokenIcon } from './TokenIcon';

interface WaitingRoomProps {
  room: RoomStateDoc;
  myUid: string;
  onAddBot: (difficulty: AIDifficulty) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
}

export function WaitingRoom({
  room,
  myUid,
  onAddBot,
  onStartGame,
  onLeaveRoom,
}: WaitingRoomProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const isHost = room.hostUid === myUid;

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?room=${room.roomCode}`
      : `?room=${room.roomCode}`;

  const copyText = async (text: string, which: 'link' | 'code') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback silent
    }
    if (which === 'link') {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-[#120d09] overflow-hidden">
      <img
        src="/src/assets/images/monopoly_mahogany_table_1797848021780.jpg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/30 to-black/60 pointer-events-none" />
      <div className="parlor-panel relative z-10 w-full max-w-[480px] rounded-2xl p-6 flex flex-col gap-5 text-[#f7f2e8]">
        <div className="text-center">
          <div className="text-[11px] font-semibold tracking-[0.22em] text-[#e6c97c]">
            KARADENİZ MONOPOLY · BEKLEME ODASI
          </div>
          <div className="mt-3 flex items-center justify-center gap-3">
            <span className="font-mono text-[28px] sm:text-[36px] font-bold tracking-[0.14em] sm:tracking-[0.2em] text-[#fcfaf5] bg-[#100c08] px-4 sm:px-5 py-1.5 rounded-xl border border-[#d1aa52]/55 shadow-inner">
              {room.roomCode}
            </span>
            <button
              type="button"
              onClick={() => copyText(room.roomCode, 'code')}
              className="w-11 h-11 rounded-xl bg-[#271f17] hover:bg-[#33291e] flex items-center justify-center border border-[#c9a24b]/35 cursor-pointer"
              title="Oda kodunu kopyala"
            >
              {copiedCode ? <Check className="w-5 h-5 text-[#e6c97c]" /> : <Copy className="w-5 h-5 text-[#e8dfce]" />}
            </button>
          </div>
          <button
            type="button"
            onClick={() => copyText(inviteUrl, 'link')}
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#184f37] hover:bg-[#1f6245] text-[#f0dca0] text-[12.5px] font-semibold border border-[#c9a24b]/30 cursor-pointer"
          >
            {copiedLink ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            <span>{copiedLink ? 'Davet Linki Kopyalandı' : 'Davet Linki Kopyala'}</span>
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-[12px] text-[#bfd0c5]">
            <span>Oyuncular ({room.players.length}/4)</span>
            <span className="font-mono tabular-nums">Başlangıç: {formatMoney(room.startingCash)}</span>
          </div>
          {room.players.map((p, idx) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-xl bg-[#0a261b] border border-white/10 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <TokenIcon token={p.token} color={p.color} size={28} />
                <div>
                  <div className="text-[13.5px] font-semibold">{p.name}</div>
                  <div className="text-[11px] text-[#a7bfb0]">
                    {idx === 0 ? 'Oda Sahibi' : p.isAI ? 'Yapay Zeka' : 'Oyuncu'}
                  </div>
                </div>
              </div>
              {p.uid === myUid && (
                <span className="text-[11px] font-semibold text-[#e6c97c]">Sen</span>
              )}
            </div>
          ))}
        </div>

        {isHost && room.players.length < 4 && (
          <button
            type="button"
            onClick={() => onAddBot('medium')}
            className="w-full min-h-[40px] rounded-lg border border-dashed border-[#c9a24b]/45 text-[#e6c97c] hover:bg-[#c9a24b]/10 text-[12.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Yapay Zeka Oyuncu Ekle</span>
          </button>
        )}

        <div className="flex flex-col gap-2 pt-1">
          {isHost ? (
            <button
              type="button"
              disabled={room.players.length < 2}
              onClick={onStartGame}
              className="w-full min-h-[46px] rounded-lg bg-[#c9a24b] hover:bg-[#d8b461] text-[#0b2419] font-bold text-[14.5px] inline-flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Oyunu Başlat ({room.players.length} Oyuncu)</span>
            </button>
          ) : (
            <div className="text-center text-[13px] text-[#c7d8ce] py-2">
              Oda sahibinin oyunu başlatması bekleniyor…
            </div>
          )}

          <button
            type="button"
            onClick={onLeaveRoom}
            className="w-full min-h-[40px] rounded-lg bg-[#164230] hover:bg-[#1e543d] text-[#f0d0cd] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Odadan Çık</span>
          </button>
        </div>
      </div>
    </div>
  );
}
