import React, { useEffect, useRef, useState } from 'react';
import { Copy, Flag, Send, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { SAFE_QUICK_MESSAGES, sanitizeFamilyMessage } from '../catalog';
import { WorldState } from '../schema';
import { TURKEY_81_PROVINCES as TURKEY_PROVINCES } from '../../esnaf/turkey81';

interface ServerRoomSummary {
  roomCode: string;
  gameId: string;
  maxPlayers: number;
  memberCount: number;
  hostName: string;
  status: string;
}

interface ActiveRoom {
  roomCode: string;
  gameId: string;
  hostCode: string;
  isPrivate: boolean;
  maxPlayers: number;
  status: 'lobby' | 'playing' | 'finished';
  members: Array<{ playerCode: string; displayName: string; seat: number }>;
  gameState: unknown;
  winnerCode: string | null;
}

interface ChatMsg {
  id: string;
  playerCode: string;
  displayName: string;
  text: string;
  createdAt: string;
}

export function SocialMultiplayerView({
  state,
  onToast,
}: {
  state: WorldState;
  onToast: (msg: string) => void;
}) {
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [friends, setFriends] = useState<Array<{ playerCode: string; displayName: string; cityName: string }>>([]);
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [publicRooms, setPublicRooms] = useState<ServerRoomSummary[]>([]);
  const [matches, setMatches] = useState<Array<{ id: string; gameId: string; finishedAt: string; players: Array<{ displayName: string; result: string }> }>>([]);
  const [createGame, setCreateGame] = useState<'xox' | 'satranc' | 'tavla' | 'renk_karti' | 'okey' | 'okey101'>('xox');
  const [isPrivate, setIsPrivate] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [activeRoom, setActiveRoom] = useState<ActiveRoom | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [chatText, setChatText] = useState('');
  const [blockedCodes, setBlockedCodes] = useState<string[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  const cityName = TURKEY_PROVINCES.find((p) => p.plate === state.user.cityPlate)?.name || 'İstanbul';

  const refreshServerData = async () => {
    try {
      const h = await fetch('/api/health');
      if (!h.ok) throw new Error('offline');
      setServerOnline(true);
      await fetch('/api/player/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerCode: state.user.playerCode, displayName: state.user.displayName, cityName }),
      });
      const [frRes, rmRes, mtRes] = await Promise.all([
        fetch(`/api/friends?playerCode=${encodeURIComponent(state.user.playerCode)}`),
        fetch('/api/rooms'),
        fetch(`/api/matches?playerCode=${encodeURIComponent(state.user.playerCode)}`),
      ]);
      const fr = await frRes.json();
      const rm = await rmRes.json();
      const mt = await mtRes.json();
      setFriends(fr.friends || []);
      setPublicRooms(rm.rooms || []);
      setMatches(mt.matches || []);
    } catch {
      setServerOnline(false);
    }
  };

  useEffect(() => {
    refreshServerData();
    return () => {
      wsRef.current?.close();
    };
  }, [state.user.playerCode]);

  const connectRoomWs = (roomCode: string) => {
    wsRef.current?.close();
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${window.location.host}/ws`);
    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'room:join',
        roomCode,
        playerCode: state.user.playerCode,
        displayName: state.user.displayName,
      }));
    };
    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(String(ev.data));
        if (data.type === 'room:state' && data.room) {
          setActiveRoom(data.room);
          if (data.messages) setMessages(data.messages);
        } else if (data.type === 'chat:msg' && data.message) {
          setMessages((prev) => [...prev.slice(-40), data.message]);
        } else if (data.type === 'error' && data.message) {
          onToast(data.message);
        }
      } catch {
        // ignore invalid payload
      }
    };
    wsRef.current = ws;
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/friends/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromCode: state.user.playerCode, toCode: friendCodeInput.trim().toUpperCase() }),
      });
      const json = await res.json();
      if (!json.ok) { onToast(json.error || 'Eklenemedi.'); return; }
      setFriendCodeInput('');
      onToast(`${json.friend.displayName} arkadaş listenize eklendi.`);
      refreshServerData();
    } catch {
      onToast('Sunucuya bağlanılamadı.');
    }
  };

  const handleCreateRoom = async () => {
    try {
      const maxPlayers = createGame === 'okey' || createGame === 'okey101' ? 4 : 2;
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: createGame,
          playerCode: state.user.playerCode,
          displayName: state.user.displayName,
          isPrivate,
          maxPlayers,
        }),
      });
      const json = await res.json();
      if (!json.ok) { onToast(json.error || 'Oda kurulamadı.'); return; }
      connectRoomWs(json.room.roomCode);
      onToast(`Oda açıldı: ${json.room.roomCode}`);
    } catch {
      onToast('Çevrimiçi sunucu şu an erişilebilir değil.');
    }
  };

  const handleMatchmake = async () => {
    try {
      const res = await fetch('/api/rooms/matchmake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: createGame,
          playerCode: state.user.playerCode,
          displayName: state.user.displayName,
        }),
      });
      const json = await res.json();
      if (!json.ok) return;
      connectRoomWs(json.room.roomCode);
      onToast(json.matched ? `Rakip bulundu! Oda: ${json.room.roomCode}` : `Eşleşme odası açıldı: ${json.room.roomCode}`);
    } catch {
      onToast('Çevrimiçi sunucuya ulaşılamadı.');
    }
  };

  const sendChat = (textToSend: string) => {
    const check = sanitizeFamilyMessage(textToSend);
    if (!check.ok) { onToast(check.reason || 'Mesaj engellendi.'); return; }
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      onToast('Mesaj göndermek için önce bir odaya bağlanın.');
      return;
    }
    wsRef.current.send(JSON.stringify({
      type: 'chat:send',
      playerCode: state.user.playerCode,
      displayName: state.user.displayName,
      text: check.text,
    }));
    setChatText('');
  };

  const sendGameAction = (action: Record<string, unknown>) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({
      type: 'game:action',
      playerCode: state.user.playerCode,
      action,
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2"><Users className="h-5 w-5 text-emerald-600" /> Arkadaşlarım ve Çevrimiçi Odalar</h2>
          <p className="text-xs text-slate-500">Sahte çevrimiçi oyuncu gösterilmez. Tüm oda hamleleri sunucu tarafından doğrulanır.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { navigator.clipboard?.writeText(state.user.playerCode); onToast('Oyuncu kodunuz kopyalandı.'); }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 text-xs font-mono font-bold text-slate-900 dark:text-white"
          >
            Kod: {state.user.playerCode} <Copy className="h-3.5 w-3.5" />
          </button>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {serverOnline === null ? 'Kontrol ediliyor...' : serverOnline ? 'Sunucu Bağlı' : 'Çevrimdışı'}
          </span>
        </div>
      </div>

      {activeRoom && (
        <div className="rounded-3xl border-2 border-emerald-500 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Oda: <span className="font-mono">{activeRoom.roomCode}</span> · {activeRoom.gameId.toUpperCase()}
              </h3>
              <p className="text-xs text-slate-500">
                Oyuncular ({activeRoom.members.length}/{activeRoom.maxPlayers}): {activeRoom.members.map((m) => m.displayName).join(', ')}
              </p>
            </div>
            <div className="flex gap-2">
              {activeRoom.status === 'lobby' && activeRoom.hostCode === state.user.playerCode && (
                <button
                  onClick={() => wsRef.current?.send(JSON.stringify({ type: 'room:start', playerCode: state.user.playerCode }))}
                  className="min-h-[42px] rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white"
                >
                  Maçı Başlat
                </button>
              )}
              <button onClick={() => { wsRef.current?.close(); setActiveRoom(null); }} className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold">
                Odadan Ayrıl
              </button>
            </div>
          </div>

          {activeRoom.gameId === 'xox' && activeRoom.status === 'playing' && Boolean(activeRoom.gameState) && (
            <div className="mx-auto max-w-xs grid grid-cols-3 gap-2">
              {((activeRoom.gameState as { board: Array<string | null> }).board || []).map((cell, i) => (
                <button
                  key={i}
                  onClick={() => sendGameAction({ index: i })}
                  className="flex aspect-square items-center justify-center rounded-xl border-2 border-slate-200 dark:border-slate-700 text-3xl font-bold"
                >
                  {cell}
                </button>
              ))}
            </div>
          )}

          {/* Safe Moderated Room Chat */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Güvenli Aile Sohbeti</span>
              <span className="text-[11px] text-slate-500">Telefon, e-posta ve bağlantılar engellenir</span>
            </div>
            <div className="max-h-36 overflow-y-auto space-y-1.5 text-xs">
              {messages.filter((m) => !blockedCodes.includes(m.playerCode)).map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 rounded-lg bg-white dark:bg-slate-900 px-3 py-1.5">
                  <span><strong>{m.displayName}:</strong> {m.text}</span>
                  {m.playerCode !== state.user.playerCode && (
                    <button
                      onClick={() => { setBlockedCodes((b) => [...b, m.playerCode]); onToast(`${m.displayName} engellendi.`); }}
                      className="text-slate-400 hover:text-rose-600"
                      title="Engelle / Şikâyet Et"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SAFE_QUICK_MESSAGES.slice(0, 3).map((q) => (
                <button key={q} onClick={() => sendChat(q)} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-medium">
                  {q}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Güvenli mesaj yazın..." className="flex-1 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs outline-none" />
              <button onClick={() => sendChat(chatText)} className="inline-flex min-h-[42px] items-center gap-1 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white"><Send className="h-3.5 w-3.5" /> Gönder</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Oda Kur / Rastgele Rakip Bul</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <select value={createGame} onChange={(e) => setCreateGame(e.target.value as typeof createGame)} className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs font-semibold">
              <option value="xox">XOX</option>
              <option value="satranc">Satranç</option>
              <option value="tavla">Tavla</option>
              <option value="renk_karti">Renk Kartı</option>
              <option value="okey">Klasik Okey</option>
              <option value="okey101">101 Okey</option>
            </select>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 px-2">
              <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
              Özel Masa (Sadece kod ile)
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleCreateRoom} className="min-h-[44px] rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white">Oda Oluştur</button>
            <button onClick={handleMatchmake} className="min-h-[44px] rounded-xl bg-blue-600 px-5 text-xs font-semibold text-white">Rastgele Rakip</button>
          </div>
          <div className="flex gap-2 pt-1">
            <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="Oda Kodu (ör: AB12CD)" className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs font-mono uppercase outline-none" />
            <button onClick={() => { if (joinCode.trim().length >= 4) connectRoomWs(joinCode.trim()); }} className="min-h-[44px] rounded-xl bg-slate-900 dark:bg-slate-700 px-4 text-xs font-semibold text-white">Katıl</button>
          </div>

          <div className="space-y-2 pt-2">
            <div className="text-xs font-semibold text-slate-500">Açık Odalar ({publicRooms.length})</div>
            {publicRooms.length === 0 ? (
              <p className="text-xs text-slate-400">Şu an açık lobi odası yok. İlk odayı siz oluşturabilirsiniz.</p>
            ) : (
              publicRooms.map((r) => (
                <div key={r.roomCode} className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
                  <span><strong>{r.gameId.toUpperCase()}</strong> · {r.hostName} ({r.memberCount}/{r.maxPlayers})</span>
                  <button onClick={() => connectRoomWs(r.roomCode)} className="min-h-[34px] rounded-lg bg-emerald-600 px-3 font-semibold text-white">Gir</button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4">
          <form onSubmit={handleAddFriend} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><UserPlus className="h-4 w-4 text-emerald-600" /> Arkadaş Ekle</h3>
            <div className="flex gap-2">
              <input value={friendCodeInput} onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())} placeholder="Arkadaş kodu (ESN-XXXXXX)" className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs font-mono outline-none" />
              <button type="submit" className="min-h-[44px] rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white">Ekle</button>
            </div>
            {friends.length === 0 ? (
              <p className="text-xs text-slate-400">Henüz ekli gerçek arkadaşınız yok. Kod paylaşarak ekleyebilirsiniz.</p>
            ) : (
              <div className="space-y-1.5">
                {friends.map((f) => (
                  <div key={f.playerCode} className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
                    <span><strong>{f.displayName}</strong> · {f.cityName}</span>
                    <span className="font-mono text-slate-500">{f.playerCode}</span>
                  </div>
                ))}
              </div>
            )}
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Sunucu Doğrulamalı Maç Geçmişi</h3>
            {matches.length === 0 ? (
              <p className="text-xs text-slate-400">Henüz tamamlanmış çevrimiçi maç kaydı yok.</p>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {matches.map((m) => (
                  <div key={m.id} className="rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
                    <strong>{m.gameId.toUpperCase()}</strong> · {m.players.map((p) => `${p.displayName} (${p.result})`).join(' vs ')}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
