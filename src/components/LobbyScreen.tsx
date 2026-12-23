import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  LogIn,
  Play,
  Plus,
  Smartphone,
  Trash2,
  Users,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ALL_TOKENS, PLAYER_COLORS, TOKEN_META } from '../game/boardData';
import { AIDifficulty, PlayerSetupConfig, TokenId } from '../game/types';
import { sanitizeRoomCode } from '../firebase/rooms';
import { TokenIcon } from './TokenIcon';

const TABLE_BG = '/src/assets/images/monopoly_mahogany_table_1797848021780.jpg';
const HERO_CARD = '/src/assets/images/monopoly_lobby_hero_1797848021326.jpg';

interface LobbyScreenProps {
  firebaseConfigured: boolean;
  firebaseStatusError: string | null;
  authUser: User | null;
  authReady: boolean;
  initialRoomCode: string;
  hasSavedLocalGame: boolean;
  busy: boolean;
  errorMsg: string | null;
  onSignInGoogle: () => void;
  onSignInApple?: () => void;
  onSignInGuest: (params: { name: string; token: TokenId; roomCode?: string }) => void;
  onSignOutGoogle: () => void;
  onCreateOnlineRoom: (params: {
    name: string;
    token: TokenId;
    startingCash: number;
    houseRulesFreeParking: boolean;
  }) => void;
  onJoinOnlineRoom: (params: { roomCode: string; name: string; token: TokenId }) => void;
  onStartLocalGame: (params: {
    players: PlayerSetupConfig[];
    startingCash: number;
    houseRulesFreeParking: boolean;
  }) => void;
  onResumeLocalGame: () => void;
  onOpenRules: () => void;
}

export function LobbyScreen({
  firebaseConfigured,
  firebaseStatusError,
  authUser,
  authReady,
  initialRoomCode,
  hasSavedLocalGame,
  busy,
  errorMsg,
  onSignInGoogle,
  onSignInApple,
  onSignInGuest,
  onSignOutGoogle,
  onCreateOnlineRoom,
  onJoinOnlineRoom,
  onStartLocalGame,
  onResumeLocalGame,
  onOpenRules,
}: LobbyScreenProps) {
  const [mode, setMode] = useState<'online' | 'local'>(
    initialRoomCode ? 'online' : 'online'
  );
  const [onlineName, setOnlineName] = useState(
    authUser?.displayName?.split(' ')[0] ?? ''
  );
  const [onlineToken, setOnlineToken] = useState<TokenId>('cay');
  const [joinCode, setJoinCode] = useState(initialRoomCode);
  const [startingCash, setStartingCash] = useState(15000);
  const [freeParkingPot, setFreeParkingPot] = useState(true);

  // Local Pass & Play setup
  const [localPlayers, setLocalPlayers] = useState<PlayerSetupConfig[]>([
    { name: 'Oyuncu 1', isAI: false, difficulty: 'medium', token: 'cay' },
    { name: 'Temel (Bot)', isAI: true, difficulty: 'medium', token: 'taka' },
    { name: 'Fadime (Bot)', isAI: true, difficulty: 'easy', token: 'kemence' },
  ]);

  const effectiveOnlineName =
    onlineName.trim() || authUser?.displayName?.split(' ')[0] || 'Oyuncu';

  const updateLocalPlayer = (idx: number, patch: Partial<PlayerSetupConfig>) => {
    setLocalPlayers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, ...patch } : p))
    );
  };

  const addLocalPlayer = () => {
    if (localPlayers.length >= 4) return;
    const used = new Set(localPlayers.map((p) => p.token));
    const nextToken = ALL_TOKENS.find((t) => !used.has(t)) ?? 'kasket';
    setLocalPlayers((prev) => [
      ...prev,
      {
        name: `Oyuncu ${prev.length + 1}`,
        isAI: false,
        difficulty: 'medium',
        token: nextToken,
      },
    ]);
  };

  const removeLocalPlayer = (idx: number) => {
    if (localPlayers.length <= 2) return;
    setLocalPlayers((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col items-center justify-center p-4 sm:p-6 bg-[#120d09]">
      {/* Luxury Mahogany & Emerald Felt Tabletop Backdrop */}
      <img
        src={TABLE_BG}
        alt="Maun çerçeveli zümrüt masa yüzeyi"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-85"
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(225,180,92,0.12)_0%,rgba(8,14,11,0.72)_60%,rgba(8,6,4,0.9)_100%)]" />

      <div className="relative z-10 w-full max-w-[1060px] grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left Hero Editorial Showcase */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#d1aa52]/40 shadow-[0_24px_60px_rgba(0,0,0,0.58)] min-h-[260px] lg:min-h-full flex flex-col justify-end">
          <img
            src={HERO_CARD}
            alt="Klasik ahşap masa oyunu, fildişi zarlar ve metal piyonlar"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a07]/95 via-[#0d0a07]/58 to-[#0d0a07]/15" />

          <div className="relative z-10 p-5 sm:p-7 flex flex-col items-start gap-2.5">
            <div className="monopoly-logo-plaque rounded-[4px] px-3.5 py-1 -rotate-[1deg] mb-0.5">
              <span className="text-[10.5px] font-black tracking-[0.22em] text-[#fffdf7] drop-shadow-[0_1px_0_rgba(80,10,8,0.85)]">
                MONOPOLY · KARADENİZ
              </span>
            </div>
            <h1
              className="text-[36px] sm:text-[46px] font-bold leading-[1.02] tracking-[-0.02em] text-[#fcf7ea]"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              Emlak Kralı
            </h1>
            <p className="text-[14px] leading-relaxed text-[#ded4c2] max-w-[380px]">
              Abant Yolu’ndan Uzungöl Bulvarı’na 40 karelik Karadeniz tahtasında arkadaşlarınla farklı telefonlardan aynı anda veya tek cihazda oyna.
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-[#cbbd9f] pt-0.5">
              <span>Çevrimiçi Oda</span>
              <span aria-hidden="true">·</span>
              <span>Pass & Play</span>
              <span aria-hidden="true">·</span>
              <span>40 Kare</span>
            </div>
            <button
              type="button"
              onClick={onOpenRules}
              className="mt-1.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#f0d589] hover:text-[#fae6ad] transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Oyun Kurallarını Gör</span>
            </button>
          </div>
        </div>

        {/* Right Interactive Setup Console */}
        <div className="parlor-panel lg:col-span-7 w-full rounded-2xl p-5 sm:p-6 flex flex-col justify-center">
          {/* Segmented Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#100c09] border border-[#c9a24b]/22 mb-5">
            <button
              type="button"
              onClick={() => setMode('online')}
              className={`min-h-[42px] rounded-lg inline-flex items-center justify-center gap-2 text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'online'
                  ? 'bg-gradient-to-b from-[#dfc06e] to-[#c1973c] text-[#140f0a] shadow-sm'
                  : 'text-[#c3b9a8] hover:text-[#fcf7ea]'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Çevrimiçi Oda</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('local')}
              className={`min-h-[42px] rounded-lg inline-flex items-center justify-center gap-2 text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'local'
                  ? 'bg-gradient-to-b from-[#dfc06e] to-[#c1973c] text-[#140f0a] shadow-sm'
                  : 'text-[#c3b9a8] hover:text-[#fcf7ea]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Aynı Cihazda Oyna</span>
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-lg bg-[#8c2723]/25 border border-[#e06a64]/50 px-3.5 py-2.5 text-[12.5px] text-[#ffd4d1] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#ff9994]" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'online' ? (
            <div className="flex flex-col gap-4">
              {(!firebaseConfigured || firebaseStatusError) && (
                <div className="rounded-lg bg-[#b37b17]/20 border border-[#e5b34c]/45 px-4 py-3 text-[13px] text-[#fce7b3] flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#f0be55]" />
                  <div>
                    <div className="font-bold">Firebase yapılandırması eksik</div>
                    <div className="text-[12px] opacity-90 mt-0.5">
                      {firebaseStatusError || 'Çevrimiçi oda kurmak için Firebase bağlantısı gereklidir. Kurulumsuz denemek için "Aynı Cihazda Oyna" modunu kullanabilirsiniz.'}
                    </div>
                  </div>
                </div>
              )}

              {firebaseConfigured && !authReady ? (
                <div className="py-8 text-center text-[13px] text-[#b9ccc1]">
                  Bağlantı kontrol ediliyor…
                </div>
              ) : firebaseConfigured && !authUser ? (
                <div className="flex flex-col gap-3">
                  {/* Guest Invite Code Flow */}
                  <div className="rounded-xl bg-[#241c15] border border-[#c9a24b]/35 p-4 flex flex-col gap-3">
                    <div>
                      <div className="text-[13px] font-bold text-[#f2dfb0]">
                        Misafir Olarak Oyna
                      </div>
                      <p className="text-[12px] text-[#c3d6ca] mt-0.5 leading-snug">
                        Hesap açmadan adını yaz; davet kodun varsa doğrudan odaya katıl veya yeni oda kur.
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <label className="flex flex-col gap-1 text-[11.5px] text-[#bfd0c5]">
                        <span>Adın</span>
                        <input
                          type="text"
                          maxLength={18}
                          placeholder="Örn. Ahmet"
                          value={onlineName}
                          onChange={(e) => setOnlineName(e.target.value)}
                          className="min-h-[40px] px-3 rounded-lg bg-[#120e0a] border border-white/15 text-[#fcfaf5] text-[13px] focus:outline-none focus:border-[#c9a24b]"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-[11.5px] text-[#bfd0c5]">
                        <span>Davet Kodu (İsteğe Bağlı)</span>
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="K7M2P9"
                          value={joinCode}
                          onChange={(e) => setJoinCode(sanitizeRoomCode(e.target.value))}
                          className="min-h-[40px] px-3 rounded-lg bg-[#120e0a] border border-white/15 text-[#fcfaf5] font-mono text-[14px] tracking-[0.18em] uppercase placeholder:tracking-normal placeholder:text-[#6f8578] focus:outline-none focus:border-[#c9a24b]"
                        />
                      </label>
                    </div>

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        {ALL_TOKENS.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setOnlineToken(t)}
                            title={TOKEN_META[t].label}
                            className={`p-0.5 rounded-full transition-transform cursor-pointer ${
                              onlineToken === t
                                ? 'ring-2 ring-[#c9a24b] scale-110'
                                : 'opacity-65 hover:opacity-100'
                            }`}
                          >
                            <TokenIcon token={t} color={PLAYER_COLORS[0]} size={24} />
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          onSignInGuest({
                            name: effectiveOnlineName,
                            token: onlineToken,
                            roomCode: sanitizeRoomCode(joinCode) || undefined,
                          })
                        }
                        className="min-h-[40px] px-4 py-2 rounded-lg bg-[#c9a24b] hover:bg-[#d8b461] text-[#0b2419] font-bold text-[12.5px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                      >
                        {busy
                          ? 'Bağlanılıyor…'
                          : sanitizeRoomCode(joinCode).length >= 4
                          ? 'Misafir Olarak Katıl'
                          : 'Misafir Olarak Başla'}
                      </button>
                    </div>
                  </div>

                  {/* Google Alternative */}
                  <div className="flex items-center gap-2 text-[11px] text-[#9eb5a7]">
                    <span className="h-px flex-1 bg-white/12" />
                    <span>veya</span>
                    <span className="h-px flex-1 bg-white/12" />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={onSignInGoogle}
                      disabled={busy}
                      className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-[#2d231a] hover:bg-[#3a2d21] text-[#f4f1ea] border border-white/15 font-semibold text-[13px] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <LogIn className="w-4 h-4 text-[#e6c97c]" />
                      <span>Google ile Giriş</span>
                    </button>
                    {onSignInApple && (
                      <button
                        type="button"
                        onClick={onSignInApple}
                        disabled={busy}
                        className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-[#111111] hover:bg-[#222222] text-white border border-white/20 font-semibold text-[13px] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                          <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                        </svg>
                        <span>Apple ile Giriş</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : firebaseConfigured && authUser ? (
                <>
                  {/* Signed in bar */}
                  <div className="flex items-center justify-between text-[12px] text-[#c3d4c9] pb-2 border-b border-white/10">
                    <span className="truncate">
                      {authUser.isAnonymous ? (
                        <>
                          Oturum: <strong className="text-[#f2dfb0]">Misafir Oyuncu</strong>
                        </>
                      ) : (
                        <>
                          Giriş: <strong className="text-[#fcfaf5]">{authUser.displayName || authUser.email}</strong>
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={onSignOutGoogle}
                      className="text-[#e6c97c] hover:underline cursor-pointer shrink-0"
                    >
                      Çıkış
                    </button>
                  </div>

                  {/* Player Name & Token */}
                  <div className="grid sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1 text-[12px] text-[#bfd0c5]">
                      <span>Oyun İçi Adın</span>
                      <input
                        type="text"
                        maxLength={18}
                        placeholder={authUser.displayName?.split(' ')[0] || 'Adın'}
                        value={onlineName}
                        onChange={(e) => setOnlineName(e.target.value)}
                        className="min-h-[40px] px-3 rounded-lg bg-[#120e0a] border border-white/15 text-[#fcfaf5] text-[13px] focus:outline-none focus:border-[#c9a24b]"
                      />
                    </label>
                    <div className="flex flex-col gap-1 text-[12px] text-[#bfd0c5]">
                      <span>Piyon Seç</span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {ALL_TOKENS.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setOnlineToken(t)}
                            title={TOKEN_META[t].label}
                            className={`p-1 rounded-full transition-transform cursor-pointer ${
                              onlineToken === t
                                ? 'ring-2 ring-[#c9a24b] scale-110'
                                : 'opacity-65 hover:opacity-100'
                            }`}
                          >
                            <TokenIcon token={t} color={PLAYER_COLORS[0]} size={26} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Join Existing Room */}
                  <div className="rounded-xl bg-[#241c15] border border-white/10 p-3.5 flex flex-col gap-2">
                    <div className="text-[12px] font-semibold text-[#e6c97c]">
                      Mevcut Odaya Katıl
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="KOD (örn. K7M2P9)"
                        value={joinCode}
                        onChange={(e) => setJoinCode(sanitizeRoomCode(e.target.value))}
                        className="flex-1 min-h-[42px] px-3 rounded-lg bg-[#120e0a] border border-white/15 text-[#fcfaf5] font-mono text-[15px] tracking-[0.18em] uppercase placeholder:tracking-normal placeholder:text-[#6f8578] focus:outline-none focus:border-[#c9a24b]"
                      />
                      <button
                        type="button"
                        disabled={busy || sanitizeRoomCode(joinCode).length < 4}
                        onClick={() =>
                          onJoinOnlineRoom({
                            roomCode: sanitizeRoomCode(joinCode),
                            name: effectiveOnlineName,
                            token: onlineToken,
                          })
                        }
                        className="min-h-[42px] px-5 rounded-lg bg-[#1d6e46] hover:bg-[#238253] text-white font-bold text-[13px] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        Katıl
                      </button>
                    </div>
                  </div>

                  {/* Create New Room */}
                  <div className="rounded-xl bg-[#241c15] border border-white/10 p-3.5 flex flex-col gap-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-[12px] font-semibold text-[#e6c97c]">
                        Yeni Oda Kur (6 Karakterli Kod)
                      </span>
                      <div className="flex items-center gap-1.5 text-[11px]">
                        {[15000, 20000, 25000].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setStartingCash(val)}
                            className={`px-2 py-1 rounded-md font-mono tabular-nums cursor-pointer ${
                              startingCash === val
                                ? 'bg-[#c9a24b] text-[#0b2419] font-bold'
                                : 'bg-[#120e0a] text-[#c3d4c9]'
                            }`}
                          >
                            {val.toLocaleString('tr-TR')}₺
                          </button>
                        ))}
                      </div>
                    </div>
                    <label className="inline-flex items-center gap-2 text-[12px] text-[#c9dad0] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={freeParkingPot}
                        onChange={(e) => setFreeParkingPot(e.target.checked)}
                        className="accent-[#c9a24b] w-4 h-4"
                      />
                      <span>Ücretsiz Otopark havuz kuralı (vergiler ortada birikir)</span>
                    </label>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        onCreateOnlineRoom({
                          name: effectiveOnlineName,
                          token: onlineToken,
                          startingCash,
                          houseRulesFreeParking: freeParkingPot,
                        })
                      }
                      className="w-full min-h-[44px] rounded-lg bg-[#c9a24b] hover:bg-[#d8b461] text-[#0b2419] font-bold text-[14px] disabled:opacity-50 cursor-pointer"
                    >
                      {busy ? 'Oda Oluşturuluyor…' : 'Yeni Oda Kur'}
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          ) : (
            /* Local Pass & Play Mode */
            <div className="flex flex-col gap-3.5">
              <div className="space-y-2 max-h-[260px] overflow-y-auto pr-0.5">
                {localPlayers.map((p, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#241c15] border border-white/10 p-2.5 flex items-center gap-2 flex-wrap sm:flex-nowrap"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (ALL_TOKENS.indexOf(p.token) + 1) % ALL_TOKENS.length;
                        updateLocalPlayer(idx, { token: ALL_TOKENS[nextIdx] });
                      }}
                      title={`Piyon değiştir: ${TOKEN_META[p.token].label}`}
                      className="cursor-pointer hover:scale-105 transition-transform"
                    >
                      <TokenIcon token={p.token} color={PLAYER_COLORS[idx]} size={30} />
                    </button>

                    <input
                      type="text"
                      maxLength={18}
                      value={p.name}
                      onChange={(e) => updateLocalPlayer(idx, { name: e.target.value })}
                      className="flex-1 min-w-[110px] min-h-[36px] px-2.5 rounded-lg bg-[#120e0a] border border-white/12 text-[#fcfaf5] text-[13px] focus:outline-none focus:border-[#c9a24b]"
                    />

                    <select
                      value={p.isAI ? p.difficulty : 'human'}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'human') {
                          updateLocalPlayer(idx, { isAI: false });
                        } else {
                          updateLocalPlayer(idx, {
                            isAI: true,
                            difficulty: val as AIDifficulty,
                          });
                        }
                      }}
                      className="min-h-[36px] px-2 rounded-lg bg-[#120e0a] border border-white/12 text-[#e6c97c] text-[12px] font-medium cursor-pointer"
                    >
                      <option value="human">İnsan</option>
                      <option value="easy">Bot · Kolay</option>
                      <option value="medium">Bot · Orta</option>
                      <option value="hard">Bot · Zor</option>
                    </select>

                    {localPlayers.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeLocalPlayer(idx)}
                        className="p-2 rounded-lg text-[#d98d88] hover:bg-[#8c2723]/30 cursor-pointer"
                        aria-label="Oyuncuyu çıkar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {localPlayers.length < 4 && (
                <button
                  type="button"
                  onClick={addLocalPlayer}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[36px] rounded-lg border border-dashed border-[#c9a24b]/45 text-[#e6c97c] hover:bg-[#c9a24b]/10 text-[12.5px] font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Oyuncu Ekle (En fazla 4)</span>
                </button>
              )}

              <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                <div className="flex items-center gap-1.5 text-[11.5px]">
                  <span className="text-[#b8cbbd]">Başlangıç:</span>
                  {[15000, 20000, 25000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStartingCash(val)}
                      className={`px-2 py-1 rounded-md font-mono tabular-nums cursor-pointer ${
                        startingCash === val
                          ? 'bg-[#c9a24b] text-[#0b2419] font-bold'
                          : 'bg-[#120e0a] text-[#c3d4c9]'
                      }`}
                    >
                      {val.toLocaleString('tr-TR')}₺
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 text-[11.5px] text-[#c9dad0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={freeParkingPot}
                    onChange={(e) => setFreeParkingPot(e.target.checked)}
                    className="accent-[#c9a24b] w-3.5 h-3.5"
                  />
                  <span>Otopark Havuzu</span>
                </label>
              </div>

              <button
                type="button"
                onClick={() =>
                  onStartLocalGame({
                    players: localPlayers,
                    startingCash,
                    houseRulesFreeParking: freeParkingPot,
                  })
                }
                className="w-full min-h-[46px] rounded-lg bg-[#c9a24b] hover:bg-[#d8b461] text-[#0b2419] font-bold text-[14.5px] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Oyunu Başlat</span>
              </button>

              {hasSavedLocalGame && (
                <button
                  type="button"
                  onClick={onResumeLocalGame}
                  className="w-full min-h-[38px] rounded-lg bg-[#2d231a] hover:bg-[#3a2d21] text-[#f2eee4] font-semibold text-[12.5px] border border-white/12 cursor-pointer"
                >
                  Kayıtlı Yerel Oyuna Devam Et
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
