import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Car,
  Gamepad2,
  Home,
  MapPin,
  Maximize2,
  Menu,
  Minimize2,
  PawPrint,
  Settings,
  ShoppingBag,
  Sparkles,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { useFullscreen } from '../hooks/useFullscreen';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isAdminEmail, signInWithApple, signInWithGoogle } from '../firebase/config';
import { TURKEY_81_PROVINCES as TURKEY_PROVINCES } from '../esnaf/turkey81';
import { FAMILY_MEDIA, MINI_GAMES_META } from './catalog';
import { MiniGameId, WorldState, WorldUserProfile } from './schema';
import {
  createInitialWorldState,
  formatTL,
  loadWorldState,
  recordMiniGameMatch,
  saveWorldState,
  unlockAchievement,
} from './storage';
import { setGameSoundEnabled } from './engines/sound';
import { WelcomeSetupModal } from './views/WelcomeSetupModal';
import { CityMapView } from './views/CityMapView';
import { HomesView, PetsView, ShoppingView, VehiclesView } from './views/LifeAssetsViews';
import { BusinessesView } from './views/BusinessesAndCentersView';
import { MiniGamesHubView } from './views/MiniGamesHubView';
import { SocialMultiplayerView } from './views/SocialMultiplayerView';
import {
  CollectionsView,
  ProfileAndBankView,
  SettingsView,
} from './views/ProfileCollectionsSettingsView';
import {
  BackgammonGameModule,
  ChessGameModule,
  TabooGameModule,
  XoxGameModule,
} from './games/BoardGamesView';
import {
  ClassicOkeyModule,
  ColorCardGameModule,
  Okey101GameModule,
} from './games/TileCardGamesView';
import { Bowling3DGameModule } from './games/Bowling3DView';
import { BilliardsGameModule } from './games/BilliardsCanvasView';

export type FamilySectionId =
  | 'sehrim'
  | 'evim'
  | 'araclarim'
  | 'isletmelerim'
  | 'alisveris'
  | 'patilerim'
  | 'eglence_merkezim'
  | 'mini_oyunlar'
  | 'arkadaslarim'
  | 'koleksiyonlarim'
  | 'karakterim'
  | 'ayarlar';

const NAV_ITEMS: Array<{ id: FamilySectionId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'sehrim', label: 'Şehrim', icon: MapPin },
  { id: 'evim', label: 'Evim', icon: Home },
  { id: 'araclarim', label: 'Araçlarım', icon: Car },
  { id: 'isletmelerim', label: 'İşletmelerim', icon: Building2 },
  { id: 'alisveris', label: 'Alışveriş', icon: ShoppingBag },
  { id: 'patilerim', label: 'Patilerim', icon: PawPrint },
  { id: 'eglence_merkezim', label: 'Eğlence Merkezim', icon: Sparkles },
  { id: 'mini_oyunlar', label: 'Mini Oyunlar', icon: Gamepad2 },
  { id: 'arkadaslarim', label: 'Arkadaşlarım', icon: Users },
  { id: 'koleksiyonlarim', label: 'Koleksiyonlarım', icon: Trophy },
  { id: 'karakterim', label: 'Karakterim', icon: User },
  { id: 'ayarlar', label: 'Ayarlar', icon: Settings },
];

export function FamilyWorldApp() {
  const [state, setState] = useState<WorldState>(() => loadWorldState());
  const [section, setSection] = useState<FamilySectionId>('sehrim');
  const [activeGame, setActiveGame] = useState<MiniGameId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    saveWorldState(state);
    setGameSoundEnabled(state.user.soundEnabled);
    document.documentElement.classList.toggle('dark', state.user.theme === 'dark');
  }, [state]);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser) return;
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          id: fbUser.uid,
          email: fbUser.email,
          displayName: prev.user.displayName === 'Misafir Oyuncu' && fbUser.displayName ? fbUser.displayName : prev.user.displayName,
          provider: fbUser.isAnonymous ? 'guest' : fbUser.providerData[0]?.providerId?.includes('apple') ? 'apple' : 'google',
          isAdmin: isAdminEmail(fbUser.email),
        },
      }));
    });
  }, []);

  const handleCompleteOnboarding = (patch: Partial<WorldUserProfile>) => {
    setState((prev) => {
      let next: WorldState = {
        ...prev,
        onboarded: true,
        user: { ...prev.user, ...patch },
        visitedCityPlates: prev.visitedCityPlates.includes(patch.cityPlate || prev.user.cityPlate)
          ? prev.visitedCityPlates
          : [...prev.visitedCityPlates, patch.cityPlate || prev.user.cityPlate],
      };
      next = unlockAchievement(next, 'ach-welcome');
      return next;
    });
    showToast('FAMILY WORLD dünyasına hoş geldiniz!');
  };

  const handleSelectCity = (plate: number, district: string) => {
    setState((prev) => {
      const visited = prev.visitedCityPlates.includes(plate)
        ? prev.visitedCityPlates
        : [...prev.visitedCityPlates, plate];
      let next: WorldState = {
        ...prev,
        user: { ...prev.user, cityPlate: plate, district },
        visitedCityPlates: visited,
      };
      if (visited.length >= 5) next = unlockAchievement(next, 'ach-traveler');
      return next;
    });
    const cityName = TURKEY_PROVINCES.find((p) => p.plate === plate)?.name || 'Şehir';
    showToast(`${cityName} / ${district} şehrine geçtiniz.`);
  };

  const handleMatchFinish = useCallback(
    (gameId: MiniGameId) => (result: 'win' | 'loss' | 'draw' | 'completed', score: number, opponent: string, pts: number) => {
      setState((prev) => recordMiniGameMatch(prev, gameId, 'offline_ai', result, score, opponent, pts, false));
      showToast(`Maç tamamlandı! +${pts} Eğlence Puanı kazandınız.`);
    },
    [showToast]
  );

  const cityName = TURKEY_PROVINCES.find((p) => p.plate === state.user.cityPlate)?.name || 'İstanbul';
  const openSection = (id: FamilySectionId) => {
    setActiveGame(null);
    setSection(id);
    setMobileMenuOpen(false);
  };

  const renderActiveGame = () => {
    const back = () => setActiveGame(null);
    switch (activeGame) {
      case 'xox':
        return <XoxGameModule onBack={back} onMatchFinish={handleMatchFinish('xox')} />;
      case 'satranc':
        return <ChessGameModule onBack={back} onMatchFinish={handleMatchFinish('satranc')} />;
      case 'tavla':
        return <BackgammonGameModule onBack={back} onMatchFinish={handleMatchFinish('tavla')} />;
      case 'tabu':
        return <TabooGameModule onBack={back} onMatchFinish={handleMatchFinish('tabu')} />;
      case 'okey':
        return <ClassicOkeyModule onBack={back} onMatchFinish={handleMatchFinish('okey')} />;
      case 'okey101':
        return <Okey101GameModule onBack={back} onMatchFinish={handleMatchFinish('okey101')} />;
      case 'renk_karti':
        return <ColorCardGameModule onBack={back} onMatchFinish={handleMatchFinish('renk_karti')} />;
      case 'bowling':
        return <Bowling3DGameModule onBack={back} onMatchFinish={handleMatchFinish('bowling')} />;
      case 'bilardo_8':
        return <BilliardsGameModule initialMode="8ball" onBack={back} onMatchFinish={handleMatchFinish('bilardo_8')} />;
      case 'bilardo_9':
        return <BilliardsGameModule initialMode="9ball" onBack={back} onMatchFinish={handleMatchFinish('bilardo_9')} />;
      default:
        return null;
    }
  };

  const activeGameMeta = MINI_GAMES_META.find((g) => g.id === activeGame);

  return (
    <div className="min-h-dvh bg-[#F4F8FC] dark:bg-[#0B1220] text-[#0F2744] dark:text-slate-100 transition-colors">
      {!state.onboarded && (
        <WelcomeSetupModal
          user={state.user}
          onComplete={handleCompleteOnboarding}
          onGoogleLogin={async () => { await signInWithGoogle(); }}
          onAppleLogin={async () => { await signInWithApple(); }}
        />
      )}

      {toast && (
        <div className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-slate-900 dark:bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="flex min-h-dvh">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
          <div className="mb-5 px-2">
            <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-white" style={{ fontFamily: 'var(--font-display)' }}>
              FAMILY WORLD
            </div>
            <div className="text-xs text-slate-500">Aile Yaşam &amp; Oyun Dünyası</div>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id && !activeGame;
              return (
                <button
                  key={item.id}
                  onClick={() => openSection(item.id)}
                  className={`flex w-full min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            onClick={() => openSection('karakterim')}
            className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-900 p-3 text-left border border-slate-200/70 dark:border-slate-800"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ backgroundColor: state.user.avatarColor }}>
              {state.user.displayName[0]?.toUpperCase() || 'F'}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-slate-900 dark:text-white">{state.user.displayName}</div>
              <div className="truncate text-[11px] text-slate-500 tabular-nums">{cityName} · Sv.{state.user.level}</div>
            </div>
          </button>
        </aside>

        {/* Main Workspace */}
        <div className="flex flex-1 flex-col min-w-0 pb-20 lg:pb-8">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 px-4 sm:px-6 h-14">
            <div className="flex items-center gap-3 min-w-0">
              <span className="lg:hidden text-base font-bold text-slate-900 dark:text-white whitespace-nowrap" style={{ fontFamily: 'var(--font-display)' }}>
                FAMILY WORLD
              </span>
              <span className="hidden lg:inline text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                {activeGameMeta ? activeGameMeta.title : NAV_ITEMS.find((n) => n.id === section)?.label}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs font-semibold tabular-nums shrink-0">
              <span className="hidden sm:inline text-slate-600 dark:text-slate-300">{cityName} / {state.user.district}</span>
              <span className="text-emerald-700 dark:text-emerald-400">{formatTL(state.cash)}</span>
              <span className="hidden sm:inline text-amber-600 dark:text-amber-400">{state.user.funPoints} EP</span>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
                aria-label={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 space-y-6">
            {activeGame ? (
              renderActiveGame()
            ) : (
              <>
                {section === 'sehrim' && (
                  <div className="space-y-6">
                    <div className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                      <img src={FAMILY_MEDIA.cityHero} alt="FAMILY WORLD şehir sahili ve yaşam alanı" className="h-52 sm:h-64 w-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent flex flex-col justify-end p-6">
                        <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
                          Merhaba, {state.user.displayName}
                        </h1>
                        <p className="mt-1 text-sm text-slate-200">
                          {cityName} / {state.user.district} · 81 il açık, aile dostu şehir yaşamı ve 9 gerçek mini oyun.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button onClick={() => openSection('mini_oyunlar')} className="min-h-[44px] rounded-xl bg-emerald-500 px-5 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap">
                            Mini Oyunları Aç
                          </button>
                          <button onClick={() => openSection('eglence_merkezim')} className="min-h-[44px] rounded-xl bg-white/90 px-5 text-xs font-bold text-slate-900 hover:bg-white whitespace-nowrap">
                            Eğlence Merkezim
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                        <div className="text-xs text-slate-500">Nakit Bakiye</div>
                        <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{formatTL(state.cash)}</div>
                      </div>
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                        <div className="text-xs text-slate-500">Ziyaret Edilen İl</div>
                        <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{state.visitedCityPlates.length} / 81</div>
                      </div>
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                        <div className="text-xs text-slate-500">Eğlence Puanı</div>
                        <div className="mt-1 text-lg font-bold text-amber-600">{state.user.funPoints} EP</div>
                      </div>
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                        <div className="text-xs text-slate-500">İşletme &amp; Ev</div>
                        <div className="mt-1 text-lg font-bold text-emerald-700 dark:text-emerald-400">{state.businesses.length + state.homes.length}</div>
                      </div>
                    </div>

                    <CityMapView
                      currentPlate={state.user.cityPlate}
                      currentDistrict={state.user.district}
                      visitedPlates={state.visitedCityPlates}
                      onSelectCity={handleSelectCity}
                      onLaunchGame={(id) => { setActiveGame(id); }}
                      onOpenEntertainment={() => openSection('eglence_merkezim')}
                    />
                  </div>
                )}

                {section === 'evim' && <HomesView state={state} onUpdate={setState} onToast={showToast} />}
                {section === 'araclarim' && <VehiclesView state={state} onUpdate={setState} onToast={showToast} />}
                {section === 'isletmelerim' && <BusinessesView state={state} entertainmentOnly={false} onUpdate={setState} onToast={showToast} />}
                {section === 'eglence_merkezim' && <BusinessesView state={state} entertainmentOnly={true} onUpdate={setState} onToast={showToast} />}
                {section === 'alisveris' && <ShoppingView state={state} onUpdate={setState} onToast={showToast} />}
                {section === 'patilerim' && <PetsView state={state} onUpdate={setState} onToast={showToast} />}
                {section === 'mini_oyunlar' && <MiniGamesHubView onLaunchGame={(id) => setActiveGame(id)} onOpenFriends={() => openSection('arkadaslarim')} />}
                {section === 'arkadaslarim' && <SocialMultiplayerView state={state} onToast={showToast} />}
                {section === 'koleksiyonlarim' && <CollectionsView state={state} />}
                {section === 'karakterim' && (
                  <ProfileAndBankView
                    state={state}
                    onUpdate={setState}
                    onGoogleLogin={async () => { await signInWithGoogle(); }}
                    onAppleLogin={async () => { await signInWithApple(); }}
                    onToast={showToast}
                  />
                )}
                {section === 'ayarlar' && (
                  <SettingsView
                    state={state}
                    onToggleTheme={() => setState((s) => ({ ...s, user: { ...s.user, theme: s.user.theme === 'light' ? 'dark' : 'light' } }))}
                    onToggleSound={() => setState((s) => ({ ...s, user: { ...s.user, soundEnabled: !s.user.soundEnabled } }))}
                    onResetWorld={() => { setState(createInitialWorldState()); showToast('Yeni dünya başlatıldı.'); }}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Compact Bottom Navigation (<= 15% cap) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 items-center h-16 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 pb-safe">
        {([
          ['sehrim', 'Şehrim', MapPin],
          ['evim', 'Evim', Home],
          ['mini_oyunlar', 'Oyunlar', Gamepad2],
          ['arkadaslarim', 'Arkadaş', Users],
        ] as const).map(([id, label, Icon]) => {
          const active = section === id && !activeGame;
          return (
            <button key={id} onClick={() => openSection(id)} className={`flex flex-col items-center justify-center min-h-[44px] ${active ? 'text-emerald-600' : 'text-slate-500'}`}>
              <Icon className="h-5 w-5" />
              <span className="mt-0.5 text-[10px] font-semibold">{label}</span>
            </button>
          );
        })}
        <button onClick={() => setMobileMenuOpen(true)} className="flex flex-col items-center justify-center min-h-[44px] text-slate-500">
          <Menu className="h-5 w-5" />
          <span className="mt-0.5 text-[10px] font-semibold">Menü</span>
        </button>
      </nav>

      {/* Mobile Full Section Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/50 lg:hidden">
          <div className="rounded-t-3xl bg-white dark:bg-slate-900 p-5 space-y-4 max-h-[82dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-slate-900 dark:text-white">Tüm Bölümler (12)</span>
              <button onClick={() => setMobileMenuOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => openSection(item.id)}
                    className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 text-left text-xs font-semibold ${
                      section === item.id ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300' : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
