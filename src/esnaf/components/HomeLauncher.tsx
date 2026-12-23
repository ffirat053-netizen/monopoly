import { useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  Calendar,
  ChevronRight,
  Crown,
  Gift,
  Home,
  KeyRound,
  MessageCircle,
  Moon,
  Newspaper,
  PackageCheck,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import {
  CAREER_TITLES,
  DAILY_REWARDS,
  ESNAF_APPS,
  ESNAF_ASSETS,
  ESNAF_FOLDERS,
  EVENTS_CALENDAR,
  MAIN_HOME_APPS,
  SEASON_TIERS,
} from '../catalog';
import { formatTL, getXpForNextLevel } from '../storage';
import { getWorldConditions } from '../globalCatalog';
import { getProvinceByPlate } from '../turkey81';
import { EsnafAppId, EsnafFolderId, EsnafState } from '../types';
import { AppTileIcon } from './AppTileIcon';

interface HomeLauncherProps {
  state: EsnafState;
  muted: boolean;
  isAdmin?: boolean;
  authLabel?: string | null;
  onOpenAuth: () => void;
  onToggleTheme: () => void;
  onToggleMute: () => void;
  onClaimRent: () => void;
  onDeliverOrder: () => void;
  onClaimDailyReward: () => void;
  onOpenApp: (appId: EsnafAppId) => void;
  onOpenChat: () => void;
}

export function HomeLauncher({
  state,
  isAdmin = false,
  authLabel,
  onOpenAuth,
  onToggleTheme,
  onClaimRent,
  onDeliverOrder,
  onClaimDailyReward,
  onOpenApp,
  onOpenChat,
}: HomeLauncherProps) {
  const [openFolderId, setOpenFolderId] = useState<EsnafFolderId | null>('oyunlar');
  const [query, setQuery] = useState('');

  const readyFarmCount = state.farmPlots.filter(
    (p) => p.cropId && p.readyAt !== null && p.readyAt <= Date.now()
  ).length;
  const unreadOfferCount = state.offers.filter((o) => o.status === 'pending').length;
  const claimableQuests = state.quests.filter(
    (q) => !q.claimed && q.progress >= q.target
  ).length;
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;

  const badgeForApp = (id: EsnafAppId): number => {
    if (id === 'ciftlik') return readyFarmCount;
    if (id === 'mesajlasma') return unreadOfferCount;
    if (id === 'gorevler') return claimableQuests;
    if (id === 'bildirimler') return unreadNotifs;
    return 0;
  };

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return (Object.keys(ESNAF_APPS) as EsnafAppId[])
      .map((id) => ESNAF_APPS[id])
      .filter(
        (app) =>
          app.label.toLowerCase().includes(q) ||
          (app.sublabel?.toLowerCase().includes(q) ?? false) ||
          (app.keywords?.toLowerCase().includes(q) ?? false)
      )
      .slice(0, 8);
  }, [query]);

  const openFolder = ESNAF_FOLDERS.find((f) => f.id === openFolderId) ?? null;
  const lastChat = state.chat[state.chat.length - 1];
  const nextXp = getXpForNextLevel(state.level);
  const xpPct = Math.min(100, Math.round((state.xp / Math.max(1, nextXp)) * 100));
  const title = CAREER_TITLES[Math.min(CAREER_TITLES.length - 1, state.level - 1)];

  const canClaimDaily = Date.now() - state.dailyClaimedAt > 1000 * 60 * 60 * 12;
  const currentDayReward = DAILY_REWARDS[Math.min(6, (state.dailyStreak - 1) % 7)];
  const nextSeasonTier = SEASON_TIERS.find((t) => state.seasonXp < t.reqXp) ?? SEASON_TIERS[SEASON_TIERS.length - 1];
  const seasonPct = Math.min(100, Math.round((state.seasonXp / nextSeasonTier.reqXp) * 100));

  const isDark = state.theme === 'dark';
  const homeProv = getProvinceByPlate(state.homeProvincePlate ?? 55);
  const world = getWorldConditions();
  const activeShipCount = (state.activeShipments ?? []).length;
  const branchCount = (state.branches ?? []).length;

  return (
    <div className="min-h-[100dvh] w-full relative overflow-x-hidden pb-24">
      {/* Subtle luxury ambient glow in dark mode */}
      {isDark && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            background:
              'radial-gradient(circle at 12% 0%, rgba(13,153,114,0.14) 0%, transparent 42%), radial-gradient(circle at 92% 10%, rgba(213,173,99,0.12) 0%, transparent 38%)',
          }}
        />
      )}

      {/* Premium Sticky Player Header */}
      <header className="sticky top-0 z-30 es-header-blur safe-header">
        <div className="max-w-5xl mx-auto px-1 sm:px-3 py-2.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            {/* Avatar + Name + Title + Reputation */}
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
            >
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#D5AD63] to-[#8F6B28] p-[2px] shadow-md">
                  <div className="w-full h-full rounded-[14px] bg-[#182536] flex items-center justify-center text-[#F2F4F7] font-bold text-[15px]">
                    {state.playerName.slice(0, 1).toUpperCase()}
                  </div>
                </div>
                <span className="absolute -bottom-1 -right-1 px-1.5 py-[1px] rounded-md bg-[#0D9972] text-white text-[9px] font-black font-mono leading-tight shadow">
                  {state.level}
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-[14px] sm:text-[15px] font-bold truncate">
                    {state.playerName}
                  </span>
                  {isAdmin && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-md bg-[#0D9972]/20 border border-[#0D9972]/50 text-[#0D9972] text-[9.5px] font-bold shrink-0">
                      <ShieldCheck className="w-3 h-3" />
                      Admin
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[10.5px] text-[var(--es-muted)] leading-tight">
                  <span className="truncate font-semibold text-[var(--es-gold)]">{title}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 shrink-0">
                    <Crown className="w-3 h-3 text-[var(--es-gold)]" />
                    {state.reputation}
                  </span>
                  {authLabel && (
                    <>
                      <span className="hidden sm:inline">·</span>
                      <span className="hidden sm:inline truncate">{authLabel}</span>
                    </>
                  )}
                </div>
              </div>
            </button>

            {/* Right controls: Balance + Top-up + Theme + Notif + Settings */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center rounded-xl bg-[var(--es-surface-2)] border border-[var(--es-border)] pl-2.5 pr-1 py-1 gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenApp('banka')}
                  className="text-[12px] sm:text-[13.5px] font-bold font-mono tabular-nums text-[var(--es-emerald)] cursor-pointer whitespace-nowrap"
                >
                  {formatTL(state.cash)}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenApp('banka')}
                  className="w-6 h-6 rounded-lg bg-[#0D9972] hover:bg-[#0B8361] text-white flex items-center justify-center cursor-pointer"
                  aria-label="Bakiye ve Banka"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                className="w-8 h-8 rounded-xl es-card flex items-center justify-center cursor-pointer"
                aria-label={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-[#D5AD63]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#101B2D]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onOpenApp('bildirimler')}
                className="relative w-8 h-8 rounded-xl es-card flex items-center justify-center cursor-pointer"
                aria-label="Bildirimler"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#EF4444] text-white text-[9.5px] font-bold font-mono flex items-center justify-center">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onOpenApp('ayarlar')}
                className="w-8 h-8 rounded-xl es-card flex items-center justify-center cursor-pointer"
                aria-label="Ayarlar"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Slim XP progress bar */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-[var(--es-muted)] shrink-0">
              SV {state.level}
            </span>
            <div className="flex-1 h-1.5 rounded-full bg-[var(--es-surface-2)] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0D9972] via-[#27C298] to-[#D5AD63] transition-all duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
            <span className="text-[10px] font-mono text-[var(--es-muted)] shrink-0 tabular-nums">
              {state.xp}/{nextXp} XP
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-3 sm:px-5 pt-3.5 flex flex-col gap-4">
        {/* Hero Luxury Showcase Banner */}
        <section className="relative w-full h-[168px] sm:h-[214px] rounded-3xl overflow-hidden border border-[#D5AD63]/30 shadow-[var(--es-shadow)] es-fade-up">
          <img
            src={ESNAF_ASSETS.heroBanner}
            alt="Esnaf Simülatör Executive Penthouse"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A1220]/92 via-[#0A1220]/58 to-transparent" />
          <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.08em] uppercase text-[#D5AD63]">
                  <Sparkles className="w-3.5 h-3.5" />
                  ESNAF SİMÜLATÖR · SEZON 1
                </div>
                <h1
                  className="text-[22px] sm:text-[32px] font-bold text-white leading-tight mt-0.5"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  İmparatorluğunu Büyüt
                </h1>
              </div>

              <button
                type="button"
                onClick={() => onOpenApp('kariyer')}
                className="shrink-0 rounded-xl bg-[#101B2D]/82 border border-[#D5AD63]/40 px-2.5 py-1.5 backdrop-blur-md text-right cursor-pointer hover:bg-[#182536]"
              >
                <div className="text-[10px] font-semibold text-[#D5AD63]">Sezon Pass</div>
                <div className="w-16 h-1.5 rounded-full bg-white/15 mt-1 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#0D9972] to-[#D5AD63]"
                    style={{ width: `${seasonPct}%` }}
                  />
                </div>
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onOpenApp('monopoly')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0D9972] hover:bg-[#0B8361] text-white text-[12.5px] font-bold shadow-lg cursor-pointer whitespace-nowrap transition-transform active:scale-[0.98]"
              >
                Monopoly Oyna (+50.000 ₺)
              </button>
              <button
                type="button"
                onClick={() => onOpenApp('tezgah')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#D5AD63] hover:bg-[#C69C4F] text-[#101B2D] text-[12.5px] font-bold shadow-lg cursor-pointer whitespace-nowrap transition-transform active:scale-[0.98]"
              >
                Villa &amp; Araba Tezgâhı
              </button>
            </div>
          </div>
        </section>

        {/* Daily Rewards Compact Strip */}
        <section className="es-card-gold rounded-2xl p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D5AD63] to-[#9A7124] flex items-center justify-center text-[#101B2D] shrink-0 shadow">
              <Gift className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-bold truncate">
                Günlük Ödül · {currentDayReward.label}
              </div>
              <div className="text-[11.5px] text-[var(--es-muted)] truncate">
                +{formatTL(currentDayReward.cash)} · +{currentDayReward.xp} XP · Seri: {state.dailyStreak} gün
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={!canClaimDaily}
            onClick={onClaimDailyReward}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#D5AD63] hover:bg-[#C69C4F] disabled:opacity-40 text-[#101B2D] text-[12px] font-extrabold shrink-0 cursor-pointer whitespace-nowrap"
          >
            {canClaimDaily ? 'Ödülü Al' : 'Alındı'}
          </button>
        </section>

        {/* Live Menu Search Input */}
        <section className="relative">
          <div className="es-card rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <Search className="w-4 h-4 text-[var(--es-muted)] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Modül veya ekran ara (ör. Banka, Borsa, Monopoly, Hurdalar)..."
              className="w-full bg-transparent text-[13px] placeholder:text-[var(--es-muted)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[var(--es-muted)] hover:text-[var(--es-text)] cursor-pointer"
                aria-label="Aramayı temizle"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          {searchResults.length > 0 && (
            <div className="mt-2 es-card rounded-2xl p-2 grid grid-cols-2 sm:grid-cols-4 gap-2 shadow-xl">
              {searchResults.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    setQuery('');
                    onOpenApp(app.id);
                  }}
                  className="flex items-center gap-2 p-2 rounded-xl hover:bg-[var(--es-surface-2)] text-left cursor-pointer"
                >
                  <AppTileIcon appId={app.id} size="mini" />
                  <span className="text-[12px] font-semibold truncate">{app.label}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Pending Actions (REQUIRED 2 interactive cards: Kiran birikti & Siparişin hazır) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="Bekleyen İşlemler">
          {/* Card 1: Kiran birikti */}
          <div className="es-card rounded-2xl p-4 flex flex-col justify-between gap-3 relative overflow-hidden">
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 w-1 h-full bg-[#0D9972]"
            />
            <div className="flex items-start justify-between gap-2 pl-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--es-emerald-soft)] text-[var(--es-emerald)] flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-bold">Kiran birikti</div>
                  <div className="text-[11.5px] text-[var(--es-muted)]">
                    {state.pendingRent.propertyCount + state.assets.filter((a) => (a.rentPerMin ?? 0) > 0).length} mülkten tahsilat bekliyor
                  </div>
                </div>
              </div>
              <span className="text-[15px] font-extrabold font-mono tabular-nums text-[var(--es-emerald)] shrink-0">
                {formatTL(state.pendingRent.amount)}
              </span>
            </div>
            <button
              type="button"
              disabled={state.pendingRent.amount <= 0}
              onClick={onClaimRent}
              className="ml-2 min-h-[40px] rounded-xl bg-[#0D9972] hover:bg-[#0B8361] disabled:opacity-40 text-white text-[12.5px] font-bold cursor-pointer transition-transform active:scale-[0.98]"
            >
              {state.pendingRent.amount > 0 ? 'Kirayı Topla' : 'Birikim Bekleniyor'}
            </button>
          </div>

          {/* Card 2: Siparişin hazır */}
          <div className="es-card rounded-2xl p-4 flex flex-col justify-between gap-3 relative overflow-hidden">
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 w-1 h-full bg-[#D5AD63]"
            />
            <div className="flex items-start justify-between gap-2 pl-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--es-gold-soft)] text-[var(--es-gold)] flex items-center justify-center shrink-0">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-bold">Siparişin hazır</div>
                  <div className="text-[11.5px] text-[var(--es-muted)] truncate">
                    {state.pendingOrder
                      ? `${state.pendingOrder.product} · ×${state.pendingOrder.quantity}`
                      : 'Yeni sipariş hazırlanıyor…'}
                  </div>
                </div>
              </div>
              {state.pendingOrder && (
                <span className="text-[15px] font-extrabold font-mono tabular-nums text-[var(--es-gold)] shrink-0">
                  +{formatTL(state.pendingOrder.reward)}
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={!state.pendingOrder}
              onClick={onDeliverOrder}
              className="ml-2 min-h-[40px] rounded-xl bg-[#D5AD63] hover:bg-[#C69C4F] disabled:opacity-40 text-[#101B2D] text-[12.5px] font-extrabold cursor-pointer transition-transform active:scale-[0.98]"
            >
              {state.pendingOrder ? 'Teslim Et' : 'Bekleniyor'}
            </button>
          </div>
        </section>

        {/* Live Global Status Strip (unboxed typography) */}
        <button
          type="button"
          onClick={() => onOpenApp('sehirlerarasi')}
          className="w-full es-card rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11.5px] cursor-pointer hover:border-[#D5AD63]/45 transition-colors text-left"
        >
          <span className="flex items-center gap-1.5 font-semibold truncate">
            <span className="text-[#D5AD63]">
              {String(homeProv.plate).padStart(2, '0')} {homeProv.name} / {state.homeDistrict}
            </span>
            <span className="text-[var(--es-muted)]">·</span>
            <span>{world.season}</span>
            <span className="text-[var(--es-muted)]">·</span>
            <span className="text-[var(--es-muted)]">{branchCount} şube</span>
          </span>
          <span className="font-mono tabular-nums text-[11px] text-[var(--es-emerald)] shrink-0">
            81 İl · Enerji ×{world.energyMult.toFixed(2)}
            {activeShipCount > 0 ? ` · ${activeShipCount} sevkiyat` : ''}
          </span>
        </button>

        {/* Real-World Commerce Quick Strip */}
        <section aria-label="Gerçek Dünya Ticareti" className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[12.5px] font-extrabold tracking-[0.06em] uppercase text-[var(--es-muted)]">
              Gerçek Dünya Ticareti
            </h2>
            <span className="text-[11px] text-[var(--es-gold)] font-semibold">
              81 İl &amp; Küresel Ağ
            </span>
          </div>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'sehirlerarasi', title: 'Türkiye 81 İl', sub: '81 il · Şube & harita' },
                { id: 'bayi', title: 'Oto Galeri', sub: 'Gerçek modeller' },
                { id: 'piyasa', title: 'Küresel Pazar', sub: 'Gıda, moda & oyuncu' },
                { id: 'emlak', title: 'Emlak Portalı', sub: 'Villa, otel & AVM' },
                { id: 'sanayi', title: 'Sanayi & CNC', sub: 'İş makineleri' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenApp(item.id)}
                className="group shrink-0 min-w-[144px] es-card hover:border-[#D5AD63]/55 active:scale-[0.97] rounded-2xl p-2.5 flex items-center gap-2.5 transition-all cursor-pointer text-left"
              >
                <div className="group-hover:scale-[1.06] transition-transform shrink-0">
                  <AppTileIcon appId={item.id} size="sm" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-bold truncate leading-tight">
                    {item.title}
                  </div>
                  <div className="text-[10.5px] text-[var(--es-muted)] truncate mt-0.5">
                    {item.sub}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Main 12-Module Grid (4 cols mobile / 6 cols desktop) */}
        <section aria-label="Ana Modüller" className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[12.5px] font-extrabold tracking-[0.06em] uppercase text-[var(--es-muted)]">
              Ana Modüller
            </h2>
            <span className="text-[11px] text-[var(--es-emerald)] font-semibold">
              12 Aktif Ekran
            </span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 sm:gap-3">
            {MAIN_HOME_APPS.map((id) => {
              const app = ESNAF_APPS[id];
              const badge = badgeForApp(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onOpenApp(id)}
                  className="group relative es-card hover:border-[#D5AD63]/50 active:scale-[0.96] rounded-2xl px-1.5 py-2.5 sm:py-3.5 flex flex-col items-center justify-between gap-1.5 min-h-[96px] sm:min-h-[112px] transition-all cursor-pointer"
                >
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold font-mono flex items-center justify-center shadow-md">
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                  <div className="flex-1 flex items-center justify-center group-hover:scale-[1.06] transition-transform">
                    <AppTileIcon appId={id} />
                  </div>
                  <div className="text-center leading-tight w-full px-0.5">
                    <div className="text-[10.5px] sm:text-[11.5px] font-semibold truncate">
                      {app.label}
                    </div>
                    {app.sublabel && (
                      <div className="text-[9.5px] text-[var(--es-muted)] leading-none mt-0.5">
                        {app.sublabel}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Expandable KLASÖRLER Section */}
        <section aria-label="Klasörler" className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[12.5px] font-extrabold tracking-[0.06em] uppercase text-[var(--es-muted)]">
              Klasörler
            </h2>
            <span className="text-[11px] text-[var(--es-gold)] font-semibold">
              Oyunlar klasöründe Monopoly hazır
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
            {ESNAF_FOLDERS.map((folder) => {
              const isOpen = openFolderId === folder.id;
              const folderBadge = folder.apps.reduce((acc, aid) => acc + badgeForApp(aid), 0);
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => setOpenFolderId(isOpen ? null : folder.id)}
                  className={`relative rounded-2xl p-2 flex flex-col items-center justify-between gap-1.5 min-h-[92px] transition-all cursor-pointer border ${
                    isOpen
                      ? 'bg-[var(--es-surface-2)] border-[#D5AD63] shadow-[0_8px_22px_rgba(213,173,99,0.2)]'
                      : 'es-card hover:border-[#D5AD63]/35'
                  }`}
                >
                  {folderBadge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold font-mono flex items-center justify-center">
                      {folderBadge}
                    </span>
                  )}
                  <div className="w-[52px] h-[52px] rounded-xl bg-[var(--es-bg)]/70 border border-[var(--es-border-subtle)] p-1 grid grid-cols-2 gap-1 place-items-center">
                    {folder.apps.slice(0, 4).map((aid) => (
                      <AppTileIcon key={aid} appId={aid} size="mini" />
                    ))}
                  </div>
                  <span className="text-[10.5px] font-semibold leading-tight text-center truncate w-full">
                    {folder.label}
                  </span>
                </button>
              );
            })}
          </div>

          {openFolder && (
            <div className="mt-0.5 rounded-2xl es-card-gold p-3.5 sm:p-4 es-fade-up">
              <div className="flex items-center justify-between mb-3 gap-2">
                <div>
                  <h3 className="text-[15.5px] font-bold flex items-center gap-2">
                    <span>{openFolder.label}</span>
                    {openFolder.id === 'oyunlar' && (
                      <span className="px-2 py-0.5 rounded-md bg-[#0D9972]/20 text-[#0D9972] text-[10px] font-bold">
                        Canlı
                      </span>
                    )}
                  </h3>
                  <p className="text-[11.5px] text-[var(--es-muted)]">{openFolder.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenFolderId(null)}
                  className="w-8 h-8 rounded-full bg-[var(--es-surface-2)] hover:opacity-80 flex items-center justify-center cursor-pointer"
                  aria-label="Klasörü kapat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                {openFolder.apps.map((aid) => {
                  const app = ESNAF_APPS[aid];
                  const badge = badgeForApp(aid);
                  return (
                    <button
                      key={aid}
                      type="button"
                      onClick={() => onOpenApp(aid)}
                      className={`relative rounded-2xl border px-2 py-2.5 flex flex-col items-center justify-between gap-1.5 min-h-[90px] transition-all active:scale-[0.96] cursor-pointer ${
                        aid === 'monopoly'
                          ? 'bg-[#0D9972]/15 border-[#0D9972] hover:bg-[#0D9972]/25'
                          : 'bg-[var(--es-surface-2)] border-[var(--es-border-subtle)] hover:border-[#D5AD63]/50'
                      }`}
                    >
                      {badge > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold font-mono flex items-center justify-center">
                          {badge}
                        </span>
                      )}
                      <AppTileIcon appId={aid} size="sm" />
                      <div className="text-center leading-tight w-full">
                        <div className="text-[10.5px] font-semibold truncate">{app.label}</div>
                        {app.sublabel && (
                          <div className="text-[9.5px] text-[var(--es-gold)] leading-none mt-0.5">
                            {app.sublabel}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Events Calendar & Active Season Strip */}
        <section className="es-card rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--es-gold)]" />
              <h2 className="text-[13.5px] font-extrabold tracking-[0.03em] uppercase">
                Etkinlik Takvimi
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenApp('etkinlikler')}
              className="text-[12px] font-semibold text-[var(--es-gold)] inline-flex items-center gap-0.5 cursor-pointer"
            >
              Tümü <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {EVENTS_CALENDAR.slice(0, 2).map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onOpenApp('etkinlikler')}
                className="text-left rounded-2xl bg-[var(--es-surface-2)] border border-[var(--es-border-subtle)] hover:border-[#D5AD63]/40 p-3 flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-bold truncate">{ev.title}</div>
                  <div className="text-[11px] text-[var(--es-muted)]">{ev.date} · {ev.bonus}</div>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-[#0D9972]/20 text-[#0D9972] text-[10px] font-bold shrink-0">
                  Aktif
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Şehirden Haberler & Duyurular */}
        <section className="es-card rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-[var(--es-emerald)]" />
              <h2 className="text-[13.5px] font-extrabold tracking-[0.03em] uppercase">
                Şehirden Haberler
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenApp('haberler')}
              className="text-[12px] font-semibold text-[var(--es-muted)] hover:text-[var(--es-text)] inline-flex items-center gap-0.5 cursor-pointer"
            >
              Tüm Haberler <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {state.news.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenApp('haberler')}
                className="text-left group flex sm:flex-col gap-3 sm:gap-2 rounded-2xl overflow-hidden bg-[var(--es-surface-2)] hover:border-[#D5AD63]/40 border border-[var(--es-border-subtle)] p-2 transition-colors cursor-pointer"
              >
                <div className="w-24 h-20 sm:w-full sm:h-28 rounded-xl overflow-hidden shrink-0 bg-[#101B2D]">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.headline}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--es-muted)]">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                  )}
                </div>
                <div className="flex flex-col justify-between min-w-0 py-0.5">
                  <p className="text-[12.5px] font-semibold line-clamp-2 leading-snug">
                    {item.headline}
                  </p>
                  <span className="text-[10.5px] text-[var(--es-muted)] mt-1">
                    {item.category ? `${item.category} · ` : ''}{item.time}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Sticky Bottom Navigation Bar */}
      <nav
        aria-label="Alt Navigasyon"
        className="fixed bottom-0 inset-x-0 z-30 es-header-blur border-t border-[var(--es-border-subtle)] pb-[max(0.45rem,env(safe-area-inset-bottom))]"
      >
        <div className="max-w-5xl mx-auto px-2 py-1.5 grid grid-cols-5 gap-1">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[var(--es-gold)] font-bold cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px]">Ana Sayfa</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenApp('sirketim')}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[var(--es-muted)] hover:text-[var(--es-text)] cursor-pointer"
          >
            <Building2 className="w-5 h-5" />
            <span className="text-[10px] font-medium">İşletmeler</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenApp('tezgah')}
            className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[var(--es-muted)] hover:text-[var(--es-text)] cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="text-[10px] font-medium">Pazar</span>
            <span className="absolute top-1 right-4 min-w-[16px] h-[16px] px-1 rounded-full bg-[#0D9972] text-white text-[9px] font-bold font-mono flex items-center justify-center">
              {state.listings.length}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenChat}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[var(--es-muted)] hover:text-[var(--es-text)] cursor-pointer"
            title={lastChat ? `${lastChat.user}: ${lastChat.text}` : 'Meydan Sohbeti'}
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-[10px] font-medium">Sohbet</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenApp('kariyer')}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[var(--es-muted)] hover:text-[var(--es-text)] cursor-pointer"
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[10px] font-medium">Kariyer</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
