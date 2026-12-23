import { useCallback, useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  firebaseConfigured,
  isAdminEmail,
  signInAsGuest,
  signInWithApple,
  signInWithGoogle,
  signOutUser,
} from './firebase/config';
import { sound } from './game/sound';
import MonopolyApp from './components/MonopolyApp';
import { DAILY_REWARDS, ESNAF_ASSETS } from './esnaf/catalog';
import {
  createInitialEsnafState,
  formatTL,
  grantXpAndTrack,
  loadEsnafState,
  nowClock,
  pushNews,
  randomPendingOrder,
  recordTx,
  saveEsnafState,
} from './esnaf/storage';
import { EsnafAppId, EsnafState, ListingCategory, MarketListing, OwnedAsset } from './esnaf/types';
import { HomeLauncher } from './esnaf/components/HomeLauncher';
import { MarketplaceView } from './esnaf/components/MarketplaceView';
import { MiniGamesView } from './esnaf/components/MiniGamesView';
import { BusinessViews, isBusinessApp } from './esnaf/components/BusinessViews';
import { RealShowroomViews, isRealShowroomApp } from './esnaf/components/RealShowroomViews';
import { PetsAndCollectionsView, isPetsCollectionsApp } from './esnaf/components/PetsAndCollectionsView';
import { FinanceAndSocialViews } from './esnaf/components/FinanceAndSocialViews';
import { CityChatDrawer } from './esnaf/components/CityChatDrawer';
import { AuthGateModal } from './esnaf/components/AuthGateModal';
import { ToastBanner, ToastNotice } from './esnaf/components/ToastBanner';

export default function App() {
  const [state, setState] = useState<EsnafState>(() => loadEsnafState());
  const [activeApp, setActiveApp] = useState<EsnafAppId | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('room') ? 'monopoly' : null;
    } catch {
      return null;
    }
  });
  const [chatOpen, setChatOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [muted, setMuted] = useState(sound.isMuted());
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const notify = useCallback((text: string, tone: 'ok' | 'err' | 'gold' = 'ok') => {
    setToast({ id: Date.now(), text, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    saveEsnafState(state);
  }, [state]);

  useEffect(() => {
    if (!firebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      if (user?.displayName) {
        const shortName = user.displayName.split(' ')[0];
        setState((prev) =>
          prev.playerName === 'Fırat Usta' ? { ...prev, playerName: shortName } : prev
        );
      }
    });
    return () => unsub();
  }, []);

  // Live passive income + rent accumulation + auto-orders + stock/gold ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      setState((prev) => {
        const staffPerMin = prev.staff
          .filter((s) => s.hired)
          .reduce((acc, s) => acc + s.incomePerMin, 0);
        const propPerMin = prev.assets.reduce((acc, a) => acc + (a.rentPerMin ?? 0), 0);
        const bizBonus = prev.businesses.length * 2500;
        const passiveGain = Math.round((staffPerMin + bizBonus) / 12);

        const rentMult = prev.upgrades.includes('rent_manager') ? 1.3 : 1;
        const rentTick = Math.round(((1800 + propPerMin) / 6) * rentMult);

        const nextStocks = prev.stocks.map((s) => {
          const delta = Math.round((Math.random() - 0.48) * Math.max(4, s.price * 0.04));
          const nextPrice = Math.max(30, s.price + delta);
          return {
            ...s,
            prevPrice: s.price,
            price: nextPrice,
            history: [...s.history.slice(-11), nextPrice],
          };
        });

        const goldDrift = Math.round((Math.random() - 0.49) * 45);
        const nextGold = Math.max(2200, Math.min(4800, prev.goldPrice + goldDrift));

        return {
          ...prev,
          cash: prev.cash + passiveGain,
          pendingRent: {
            ...prev.pendingRent,
            amount: Math.min(350000, prev.pendingRent.amount + rentTick),
          },
          pendingOrder: prev.pendingOrder ?? (Math.random() < 0.35 ? randomPendingOrder() : null),
          stocks: nextStocks,
          goldPrice: nextGold,
          lastIncomeTick: Date.now(),
        };
      });
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  const updateState = useCallback((updater: (prev: EsnafState) => EsnafState) => {
    setState(updater);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const handleToggleMute = useCallback(() => {
    const next = sound.toggleMute();
    setMuted(next);
  }, []);

  const handleClaimRent = useCallback(() => {
    const amt = state.pendingRent.amount;
    if (amt <= 0) return;
    setState((prev) =>
      recordTx(
        grantXpAndTrack(
          {
            ...prev,
            cash: prev.cash + prev.pendingRent.amount,
            reputation: prev.reputation + 5,
            pendingRent: { ...prev.pendingRent, amount: 0 },
          },
          25,
          'rent',
          1
        ),
        'Kira tahsilatı',
        prev.pendingRent.amount,
        'Kira'
      )
    );
    sound.buy();
    notify(`+${formatTL(amt)} kira toplandı!`);
  }, [state.pendingRent.amount, notify]);

  const handleDeliverOrder = useCallback(() => {
    if (!state.pendingOrder) return;
    const ord = state.pendingOrder;
    setState((prev) =>
      recordTx(
        grantXpAndTrack(
          {
            ...prev,
            cash: prev.cash + ord.reward,
            reputation: prev.reputation + 8,
            pendingOrder: null,
          },
          30,
          'orders',
          1
        ),
        `Sipariş teslimi: ${ord.product}`,
        ord.reward,
        'Sipariş'
      )
    );
    sound.buy();
    notify(`Sipariş teslim edildi! +${formatTL(ord.reward)}`, 'gold');
  }, [state.pendingOrder, notify]);

  const handleClaimDailyReward = useCallback(() => {
    const canClaim = Date.now() - state.dailyClaimedAt > 1000 * 60 * 60 * 12;
    if (!canClaim) return;
    const reward = DAILY_REWARDS[Math.min(6, (state.dailyStreak - 1) % 7)];
    setState((prev) =>
      recordTx(
        grantXpAndTrack(
          {
            ...prev,
            cash: prev.cash + reward.cash,
            dailyStreak: prev.dailyStreak + 1,
            dailyClaimedAt: Date.now(),
          },
          reward.xp
        ),
        `Günlük ödül (${reward.label})`,
        reward.cash,
        'Gelir'
      )
    );
    sound.buy();
    notify(`Günlük ödül alındı: +${formatTL(reward.cash)}!`, 'gold');
  }, [state.dailyClaimedAt, state.dailyStreak, notify]);

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithGoogle();
      setAuthModalOpen(false);
      notify('Google ile giriş yapıldı.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google girişi başarısız.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAppleLogin = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithApple();
      setAuthModalOpen(false);
      notify('Apple ile giriş yapıldı.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Apple girişi başarısız.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGuestLogin = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInAsGuest();
      setAuthModalOpen(false);
      notify('Misafir oturumu açıldı.', 'gold');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Misafir girişi başarısız.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signOutUser();
      notify('Çıkış yapıldı.', 'gold');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Çıkış yapılamadı.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendChat = (text: string) => {
    const userTag = `@${state.playerName.toLowerCase().replace(/\s+/g, '_')}`;
    setState((prev) => ({
      ...prev,
      chat: [
        ...prev.chat,
        {
          id: `c-${Date.now()}`,
          user: userTag,
          avatarColor: isAdminEmail(authUser?.email) ? '#0D9972' : '#D5AD63',
          text,
          time: nowClock(),
          isMine: true,
        },
      ].slice(-60),
    }));
  };

  const handleBuyListing = (listingId: string) => {
    const l = state.listings.find((x) => x.id === listingId);
    if (!l || state.cash < l.price) return notify('Yetersiz bakiye.', 'err');
    const asset: OwnedAsset = {
      id: `a-${Date.now()}`,
      name: l.title,
      category: l.category,
      purchasePrice: l.price,
      value: l.marketValue,
      rentPerMin: l.rentPerMin,
      repairCost: l.repairCost,
      restored: l.category !== 'hurda',
      image: l.image,
      boughtAt: Date.now(),
    };
    setState((prev) =>
      pushNews(
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash - l.price,
              reputation: prev.reputation + 10,
              assets: [asset, ...prev.assets],
              listings: prev.listings.filter((x) => x.id !== listingId),
            },
            40,
            'trades',
            1
          ),
          `${l.title} satın alımı`,
          -l.price,
          'Yatırım'
        ),
        `${prev.playerName}, ${l.title} için ${formatTL(l.price)} ödeme yaparak satın aldı!`,
        l.image,
        'Piyasa'
      )
    );
    sound.buy();
    notify(`${l.title} satın alındı!`);
  };

  const handleBidListing = (listingId: string) => {
    const l = state.listings.find((x) => x.id === listingId);
    if (!l) return;
    const nextPrice = Math.round(l.price * 1.08);
    if (state.cash < nextPrice) return notify('Teklif için bakiye yetersiz.', 'err');
    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((x) =>
        x.id === listingId ? { ...x, price: nextPrice, bidCount: (x.bidCount ?? 0) + 1 } : x
      ),
    }));
    notify(`Yeni teklif verildi: ${formatTL(nextPrice)}`, 'gold');
  };

  const handleToggleFavorite = (listingId: string) => {
    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((x) =>
        x.id === listingId ? { ...x, favorite: !x.favorite } : x
      ),
    }));
  };

  const handleCreateListing = (data: {
    category: ListingCategory;
    title: string;
    subtitle: string;
    price: number;
    location: string;
  }) => {
    const image =
      data.category === 'emlak' || data.category === 'magaza'
        ? ESNAF_ASSETS.villa
        : data.category === 'hurda'
        ? ESNAF_ASSETS.classicCar
        : ESNAF_ASSETS.luxuryCar;
    const item: MarketListing = {
      id: `l-mine-${Date.now()}`,
      category: data.category,
      title: data.title,
      subtitle: data.subtitle || 'Sahibinden temiz ilan.',
      price: data.price,
      marketValue: Math.round(data.price * 1.1),
      seller: state.playerName,
      location: data.location || 'Merkez',
      image,
      isMine: true,
    };
    setState((prev) => ({ ...prev, listings: [item, ...prev.listings] }));
    notify('İlanın vitrinde yayınlandı!');
  };

  const handleSellAsset = (assetId: string) => {
    const a = state.assets.find((x) => x.id === assetId);
    if (!a) return;
    const price = a.restored !== false ? a.value : Math.round(a.purchasePrice * 0.9);
    setState((prev) =>
      recordTx(
        grantXpAndTrack(
          { ...prev, cash: prev.cash + price, assets: prev.assets.filter((x) => x.id !== assetId) },
          30,
          'trades',
          1
        ),
        `${a.name} satışı`,
        price,
        'Gelir'
      )
    );
    notify(`+${formatTL(price)} satış geliri!`);
  };

  const handleRestoreAsset = (assetId: string) => {
    const a = state.assets.find((x) => x.id === assetId);
    if (!a || a.restored) return;
    const discount = state.upgrades.includes('auto_repair') ? 0.75 : 1;
    const cost = Math.round((a.repairCost ?? 15000) * discount);
    if (state.cash < cost) return notify('Tamir için bakiye yetersiz.', 'err');
    setState((prev) =>
      recordTx(
        grantXpAndTrack(
          {
            ...prev,
            cash: prev.cash - cost,
            assets: prev.assets.map((x) =>
              x.id === assetId ? { ...x, restored: true, value: Math.round(x.value * 1.15) } : x
            ),
          },
          35
        ),
        `${a.name} restorasyon`,
        -cost,
        'Gider'
      )
    );
    notify(`${a.name} restore edildi!`);
  };

  // Full Karadeniz Monopoly inside Oyunlar > Monopoly
  if (activeApp === 'monopoly') {
    return (
      <MonopolyApp
        onExitToHub={() => setActiveApp(null)}
        onWinPrize={(amount, summary) => {
          setState((prev) =>
            pushNews(
              recordTx(
                grantXpAndTrack(
                  { ...prev, cash: prev.cash + amount, reputation: prev.reputation + 25 },
                  120,
                  'monopoly',
                  1
                ),
                'Karadeniz Monopoly ödülü',
                amount,
                'Oyun'
              ),
              summary,
              ESNAF_ASSETS.heroBanner,
              'Etkinlik'
            )
          );
          notify(`Monopoly ödülü eklendi: +${formatTL(amount)}`, 'gold');
        }}
      />
    );
  }

  const isAdmin = isAdminEmail(authUser?.email);
  const authLabel = authUser
    ? authUser.displayName?.split(' ')[0] || (authUser.isAnonymous ? 'Misafir' : 'Hesap')
    : null;

  let content = (
    <HomeLauncher
      state={state}
      muted={muted}
      isAdmin={isAdmin}
      authLabel={authLabel}
      onOpenAuth={() => setAuthModalOpen(true)}
      onToggleTheme={handleToggleTheme}
      onToggleMute={handleToggleMute}
      onClaimRent={handleClaimRent}
      onDeliverOrder={handleDeliverOrder}
      onClaimDailyReward={handleClaimDailyReward}
      onOpenApp={(id) => setActiveApp(id)}
      onOpenChat={() => setChatOpen(true)}
    />
  );

  if (activeApp === 'tezgah') {
    content = (
      <MarketplaceView
        state={state}
        onBack={() => setActiveApp(null)}
        onBuyListing={handleBuyListing}
        onBidListing={handleBidListing}
        onToggleFavorite={handleToggleFavorite}
        onCreateListing={handleCreateListing}
        onSellAsset={handleSellAsset}
        onRestoreAsset={handleRestoreAsset}
      />
    );
  } else if (
    activeApp === 'yazi_tura' ||
    activeApp === 'zar_tahmini' ||
    activeApp === 'carkifelek'
  ) {
    content = (
      <MiniGamesView
        appId={activeApp}
        state={state}
        onBack={() => setActiveApp(null)}
        onCashChange={(delta, reason) => {
          setState((prev) =>
            recordTx(
              grantXpAndTrack(
                { ...prev, cash: Math.max(0, prev.cash + delta) },
                delta > 0 ? 15 : 5
              ),
              reason,
              delta,
              'Oyun'
            )
          );
          notify(delta >= 0 ? `+${formatTL(delta)}` : formatTL(delta), delta >= 0 ? 'ok' : 'err');
        }}
        onOpenMonopoly={() => setActiveApp('monopoly')}
      />
    );
  } else if (activeApp && isPetsCollectionsApp(activeApp)) {
    content = (
      <PetsAndCollectionsView
        appId={activeApp}
        state={state}
        onUpdateState={updateState}
        onNotify={notify}
        onBack={() => setActiveApp(null)}
      />
    );
  } else if (activeApp && isRealShowroomApp(activeApp)) {
    content = (
      <RealShowroomViews
        appId={activeApp}
        state={state}
        onUpdateState={updateState}
        onNotify={notify}
        onBack={() => setActiveApp(null)}
        onOpenApp={(id) => setActiveApp(id)}
      />
    );
  } else if (activeApp && isBusinessApp(activeApp)) {
    content = (
      <BusinessViews
        appId={activeApp}
        state={state}
        onUpdateState={updateState}
        onNotify={notify}
        onBack={() => setActiveApp(null)}
        onOpenApp={(id) => setActiveApp(id)}
      />
    );
  } else if (activeApp) {
    content = (
      <FinanceAndSocialViews
        appId={activeApp}
        state={state}
        authUser={authUser}
        muted={muted}
        onToggleMute={handleToggleMute}
        onToggleTheme={handleToggleTheme}
        onOpenAuth={() => setAuthModalOpen(true)}
        onResetSave={() => {
          setState(createInitialEsnafState());
          notify('Yerel oyun kaydı sıfırlandı.', 'gold');
        }}
        onUpdateState={updateState}
        onNotify={notify}
        onBack={() => setActiveApp(null)}
        onOpenApp={(id) => setActiveApp(id)}
      />
    );
  }

  return (
    <div
      className={`es-shell min-h-[100dvh] ${
        state.theme === 'dark' ? 'esnaf-theme-dark' : 'esnaf-theme-light'
      }`}
    >
      <ToastBanner toast={toast} />
      {content}
      {chatOpen && (
        <CityChatDrawer
          messages={state.chat}
          playerName={state.playerName}
          onSend={handleSendChat}
          onClose={() => setChatOpen(false)}
        />
      )}
      {authModalOpen && (
        <AuthGateModal
          authUser={authUser}
          busy={authBusy}
          errorMsg={authError}
          onGoogleLogin={handleGoogleLogin}
          onAppleLogin={handleAppleLogin}
          onGuestLogin={handleGuestLogin}
          onSignOut={handleSignOut}
          onClose={() => setAuthModalOpen(false)}
        />
      )}
    </div>
  );
}
