import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  Box,
  Clock,
  Cloud,
  History,
  LayoutGrid,
  LogOut,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Share2,
  Sun,
  Target,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  ALL_CARDS_BY_ID,
  CHANCE_CARDS,
  COMMUNITY_CARDS,
  PLAYER_COLORS,
  shuffleIds,
} from '../game/boardData';
import {
  aiMaxAuctionBid,
  aiPickBestBuildSquare,
  aiShouldBuy,
  aiShouldPayJail,
  canBuildHouse,
  createInitialProperties,
  evaluateTradeValue,
  getPlayerProperties,
  getSquare,
} from '../game/rules';
import {
  applyAuctionBid,
  applyAuctionPass,
  applyBuildHouse,
  applyBuyProperty,
  applyCardEffect,
  applyDeclareBankruptcy,
  applyDiceRoll,
  applyEndTurn,
  applyMortgage,
  applyPayDebt,
  applyPayJail,
  applySellHouse,
  applyStartAuction,
  applyTradeAccept,
  applyUnmortgage,
  applyUseJailCard,
  buildRematchState,
} from '../game/engine';
import { sound } from '../game/sound';
import {
  AIDifficulty,
  GameMode,
  Player,
  PlayerSetupConfig,
  PropertyState,
  RoomStateDoc,
  TokenId,
  TradeOffer,
} from '../game/types';
import {
  auth,
  db,
  firebaseConfigured,
  signInAsGuest,
  signInWithApple,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from '../firebase/config';
import {
  addBotToLobby,
  clearSessionRoomCode,
  createOnlineRoom,
  joinOnlineRoom,
  leaveOnlineRoom,
  loadSessionRoomCode,
  mutateOnlineRoom,
  sanitizeRoomCode,
  startOnlineGame,
  subscribeToRoom,
  toStringKeyedProperties,
} from '../firebase/rooms';
import { BoardView } from './BoardView';
import { Board3DView } from './Board3DView';
import { MobileActionDock } from './MobileActionDock';
import { SideGameRail, type CashDeltaNotice } from './SideGameRail';
import { PropertyDeedModal } from './PropertyDeedModal';
import { AuctionModal } from './AuctionModal';
import { TradeModal } from './TradeModal';
import { CardRevealModal, GameOverModal, LogModal, RulesModal } from './Modals';
import { LobbyScreen } from './LobbyScreen';
import { WaitingRoom } from './WaitingRoom';
import { KaradenizRadio } from './KaradenizRadio';
import { QuestsModal } from './QuestsModal';
import { GameCommentator } from './GameCommentator';
import { useFullscreen } from '../hooks/useFullscreen';
import {
  DAY_PHASE_INFO,
  PHASE_DURATION_SEC,
  formatCountdown,
  getActiveMarketEvent,
  getCurrentSeason,
  getDayPhaseFromHour,
  getIstanbulClockText,
  loadSavedQuests,
  saveQuests,
  spawnReplacementSprintQuest,
  type DayPhase,
  type QuestMetric,
  type TimeMode,
  type TimedQuest,
} from '../game/realLife';


const LOCAL_SAVE_KEY = 'emlak_krali_karadeniz_local_v1';

function toNumericProps(props: Record<string, PropertyState>): Record<number, PropertyState> {
  const out: Record<number, PropertyState> = {};
  for (const [k, v] of Object.entries(props)) {
    out[Number(k)] = v;
  }
  return out;
}

function getTimestampMs(val: unknown): number | null {
  if (!val) return null;
  if (typeof val === 'number') return val;
  if (typeof val === 'object' && val !== null && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return null;
}

function loadLocalSavedGame(): RoomStateDoc | null {
  try {
    const raw = localStorage.getItem(LOCAL_SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RoomStateDoc;
    if (!parsed || !Array.isArray(parsed.players) || parsed.players.length < 2) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface MonopolyAppProps {
  onExitToHub?: () => void;
  onWinPrize?: (amount: number, summary: string) => void;
}

export default function MonopolyApp({ onExitToHub, onWinPrize }: MonopolyAppProps = {}) {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!firebaseConfigured);
  const [firebaseStatusError, setFirebaseStatusError] = useState<string | null>(null);

  const awardedMatchRef = useRef<string | null>(null);
  const [mode, setMode] = useState<GameMode | null>(null);
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [roomState, setRoomState] = useState<RoomStateDoc | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [diceRolling, setDiceRolling] = useState(false);

  const [selectedSquareId, setSelectedSquareId] = useState<number | null>(null);
  const [tradeModalOpen, setTradeModalOpen] = useState(false);
  const [tradeReviewOpen, setTradeReviewOpen] = useState(false);
  const [dismissedTradeId, setDismissedTradeId] = useState<string | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [logsOpen, setLogsOpen] = useState(false);
  const [muted, setMuted] = useState(() => sound.isMuted());
  const [use3D, setUse3D] = useState(true);
  const [questsOpen, setQuestsOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [timeMode, setTimeMode] = useState<TimeMode>('live');
  const [quests, setQuests] = useState<TimedQuest[]>(() => loadSavedQuests(Date.now()));
  const [phaseStartedAt, setPhaseStartedAt] = useState(() => Date.now());
  const questSeedRef = useRef(1);
  const autoActKeyRef = useRef<string | null>(null);
  const [copiedToast, setCopiedToast] = useState(false);
  const [hasSavedLocal, setHasSavedLocal] = useState(() => Boolean(loadLocalSavedGame()));
  const [onlineStatus, setOnlineStatus] = useState<'online' | 'reconnecting' | 'offline'>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'online'
  );
  const [lastActivityAt, setLastActivityAt] = useState(() => Date.now());
  const [idleSeconds, setIdleSeconds] = useState(0);
  const [rotateHintToast, setRotateHintToast] = useState(false);
  const [cashDeltas, setCashDeltas] = useState<Record<number, CashDeltaNotice>>({});
  const prevCashRef = useRef<Record<number, number>>({});

  const {
    isFullscreen,
    isLandscape,
    toggleFullscreen,
    rotateOrientation,
  } = useFullscreen();

  const handleRotateScreen = useCallback(async () => {
    const locked = await rotateOrientation();
    if (!locked) {
      setRotateHintToast(true);
      window.setTimeout(() => setRotateHintToast(false), 2600);
    }
  }, [rotateOrientation]);

  const aiTimerRef = useRef<number | null>(null);

  // Track live cash deltas for floating +₺ / -₺ popups
  useEffect(() => {
    if (!roomState || roomState.status !== 'playing') {
      prevCashRef.current = {};
      setCashDeltas({});
      return;
    }
    const prev = prevCashRef.current;
    const nextDeltas: Record<number, CashDeltaNotice> = {};
    let changed = false;
    const now = Date.now();
    for (const p of roomState.players) {
      if (prev[p.id] !== undefined && prev[p.id] !== p.cash) {
        nextDeltas[p.id] = { id: now + p.id, amount: p.cash - prev[p.id] };
        changed = true;
      }
      prev[p.id] = p.cash;
    }
    if (changed) {
      setCashDeltas((cur) => ({ ...cur, ...nextDeltas }));
      const idsToClear = Object.keys(nextDeltas).map(Number);
      window.setTimeout(() => {
        setCashDeltas((cur) => {
          const copy = { ...cur };
          for (const id of idsToClear) {
            if (copy[id]?.id === nextDeltas[id].id) delete copy[id];
          }
          return copy;
        });
      }, 2200);
    }
  }, [roomState?.players, roomState?.status]);

  const urlRoomCode = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    return sanitizeRoomCode(params.get('room') || '');
  }, []);

  // Boot connection check & Auth subscription
  useEffect(() => {
    if (!firebaseConfigured || !auth) {
      setFirebaseStatusError('Firebase yapılandırması eksik');
      setAuthReady(true);
      return;
    }

    testConnection().then((res) => {
      if (!res.ok) setFirebaseStatusError(res.reason || 'Firebase bağlantısı kurulamadı.');
    });

    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Auto-reconnect saved online room from localStorage after reload/backgrounding
  useEffect(() => {
    if (!authReady || !authUser || !firebaseConfigured || activeRoomCode || mode === 'local') {
      return;
    }
    const savedCode = loadSessionRoomCode();
    if (savedCode) {
      setActiveRoomCode(savedCode);
      setMode('online');
    }
  }, [authReady, authUser, activeRoomCode, mode]);

  // Track browser network connectivity
  useEffect(() => {
    const handleOnline = () => {
      setOnlineStatus(mode === 'online' ? 'reconnecting' : 'online');
    };
    const handleOffline = () => {
      setOnlineStatus('offline');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [mode]);

  // Reset 60s inactivity & phase countdown timers on any game state update
  useEffect(() => {
    const now = Date.now();
    setLastActivityAt(now);
    setIdleSeconds(0);
    setPhaseStartedAt(now);
  }, [
    roomState?.stateVersion,
    roomState?.currentPlayerIndex,
    roomState?.phase,
    roomState?.auction?.turnIndex,
    roomState?.auction?.currentBid,
  ]);

  // Real-life 1-second Istanbul clock & live quest expiry ticker
  useEffect(() => {
    const timer = window.setInterval(() => {
      const t = Date.now();
      setNowMs(t);
      setQuests((prev) => {
        let changed = false;
        const next = prev.map((q) => {
          if (!q.claimed && q.progress < q.target && !q.expired && t >= q.expiresAtMs) {
            changed = true;
            return { ...q, expired: true };
          }
          return q;
        });
        if (changed) saveQuests(next, t);
        return changed ? next : prev;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Helper to advance matching active quests
  const advanceQuests = useCallback((metric: QuestMetric, delta = 1, absoluteValue?: number) => {
    const t = Date.now();
    setQuests((prev) => {
      let changed = false;
      const next = prev.map((q) => {
        if (q.claimed || q.expired || q.metric !== metric) return q;
        if (t >= q.expiresAtMs && q.progress < q.target) return q;
        const nextProg =
          absoluteValue !== undefined
            ? Math.max(q.progress, absoluteValue)
            : Math.min(q.target, q.progress + delta);
        if (nextProg !== q.progress) {
          changed = true;
          return { ...q, progress: nextProg };
        }
        return q;
      });
      if (changed) saveQuests(next, t);
      return changed ? next : prev;
    });
  }, []);

  // Tick inactivity seconds in online active games
  useEffect(() => {
    if (mode !== 'online' || roomState?.status !== 'playing') {
      setIdleSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setIdleSeconds(Math.floor((Date.now() - lastActivityAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, roomState?.status, lastActivityAt]);

  // Subscribe live to active Firestore room
  useEffect(() => {
    if (mode !== 'online' || !activeRoomCode || !authUser || !firebaseConfigured) return;

    setOnlineStatus(navigator.onLine ? 'reconnecting' : 'offline');

    const unsub = subscribeToRoom(
      activeRoomCode,
      (docData) => {
        if (!docData) {
          clearSessionRoomCode();
          setActiveRoomCode(null);
          setRoomState(null);
          setMode(null);
          setErrorMsg('Oda kapatıldı veya artık mevcut değil.');
          return;
        }
        setRoomState(docData);
        setOnlineStatus(navigator.onLine ? 'online' : 'offline');
        setErrorMsg((prev) => (prev?.startsWith('Senkronizasyon hatası') ? null : prev));
      },
      (err) => {
        setOnlineStatus(navigator.onLine ? 'reconnecting' : 'offline');
        setErrorMsg(`Senkronizasyon hatası: ${err.message}`);
      }
    );

    return unsub;
  }, [mode, activeRoomCode, authUser]);

  // Persist local Pass & Play state automatically (+ Firestore cloud backup when signed in with Google)
  useEffect(() => {
    if (mode !== 'local' || !roomState) return;
    try {
      localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(roomState));
      setHasSavedLocal(true);
    } catch {
      // ignore quota errors
    }

    if (!authUser || authUser.isAnonymous || !db) return;
    const firestore = db;
    const timer = window.setTimeout(async () => {
      try {
        await setDoc(
          doc(firestore, 'users', authUser.uid, 'monopoly_saves', 'latest'),
          {
            roomState: JSON.parse(JSON.stringify(roomState)),
            quests: JSON.parse(JSON.stringify(quests)),
            updatedAt: Date.now(),
            email: authUser.email ?? null,
          },
          { merge: true }
        );
      } catch {
        // Fallback silently to localStorage if offline or blocked by rules
      }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [mode, roomState, authUser, quests]);

  // Restore cloud save from Firestore when a Google user signs in
  useEffect(() => {
    if (!authUser || authUser.isAnonymous || !db) return;
    const firestore = db;
    let cancelled = false;
    (async () => {
      try {
        const snap = await getDoc(doc(firestore, 'users', authUser.uid, 'monopoly_saves', 'latest'));
        if (cancelled || !snap.exists()) return;
        const data = snap.data() as { roomState?: RoomStateDoc; quests?: TimedQuest[] };
        if (data.roomState && Array.isArray(data.roomState.players) && data.roomState.players.length >= 2) {
          try {
            localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(data.roomState));
          } catch {
            // ignore
          }
          setHasSavedLocal(true);
        }
        if (Array.isArray(data.quests) && data.quests.length > 0) {
          setQuests(data.quests);
          saveQuests(data.quests, Date.now());
        }
      } catch {
        // ignore rules / offline error gracefully
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authUser]);

  const applyMutation = useCallback(
    async (updater: (current: RoomStateDoc) => Partial<RoomStateDoc> | null) => {
      if (!mode) return;
      if (mode === 'local') {
        setRoomState((prev) => {
          if (!prev) return prev;
          const patch = updater(prev);
          if (!patch) return prev;
          return {
            ...prev,
            ...patch,
            stateVersion: (prev.stateVersion ?? 1) + 1,
          };
        });
      } else if (activeRoomCode) {
        await mutateOnlineRoom(activeRoomCode, updater);
      }
    },
    [mode, activeRoomCode]
  );

  // Determine my seat & turn authority
  const myPlayer = useMemo(() => {
    if (!roomState) return null;
    if (mode === 'local') {
      return roomState.players[roomState.currentPlayerIndex] ?? null;
    }
    if (!authUser) return null;
    return roomState.players.find((p) => p.uid === authUser.uid) ?? null;
  }, [roomState, mode, authUser]);

  const currentPlayer = roomState
    ? roomState.players[roomState.currentPlayerIndex] ?? roomState.players[0]
    : null;

  const isHost = Boolean(
    roomState && (mode === 'local' || (authUser && roomState.hostUid === authUser.uid))
  );

  const canActTurn = Boolean(
    roomState &&
      roomState.status === 'playing' &&
      currentPlayer &&
      !currentPlayer.isAI &&
      (mode === 'local' || (authUser && currentPlayer.uid === authUser.uid))
  );

  // Who controls AI turns? Host in online mode, always in local mode.
  const controlsAI = Boolean(
    roomState &&
      roomState.status === 'playing' &&
      (mode === 'local' || (authUser && roomState.hostUid === authUser.uid))
  );

  // --- Actions ---

  const handleRoll = useCallback(async () => {
    if (!roomState || diceRolling || roomState.phase !== 'ROLL') return;
    setDiceRolling(true);
    sound.diceRoll();

    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    advanceQuests('rolls', 1);
    if (d1 === d2) advanceQuests('doubles', 1);

    window.setTimeout(async () => {
      setDiceRolling(false);
      await applyMutation((cur) => {
        if (cur.phase !== 'ROLL') return null;
        return applyDiceRoll(cur, d1, d2);
      });
      sound.step();
    }, 520);
  }, [roomState, diceRolling, applyMutation, advanceQuests]);

  const handleBuy = useCallback(async () => {
    sound.buy();
    advanceQuests('buys', 1);
    await applyMutation((cur) => applyBuyProperty(cur));
  }, [applyMutation, advanceQuests]);

  const handleStartAuction = useCallback(async () => {
    await applyMutation((cur) => applyStartAuction(cur));
  }, [applyMutation]);

  const handleAuctionBid = useCallback(
    async (amount: number) => {
      sound.bid();
      advanceQuests('trades_or_auctions', 1);
      await applyMutation((cur) => applyAuctionBid(cur, amount));
    },
    [applyMutation, advanceQuests]
  );

  const handleAuctionPass = useCallback(async () => {
    await applyMutation((cur) => applyAuctionPass(cur));
  }, [applyMutation]);

  const handleApplyCard = useCallback(async () => {
    sound.card();
    advanceQuests('cards', 1);
    await applyMutation((cur) => applyCardEffect(cur));
  }, [applyMutation, advanceQuests]);

  const handleEndTurn = useCallback(async () => {
    await applyMutation((cur) => applyEndTurn(cur));
  }, [applyMutation]);

  const handlePayJail = useCallback(async () => {
    sound.pay();
    await applyMutation((cur) => applyPayJail(cur));
  }, [applyMutation]);

  const handleUseJailCard = useCallback(async () => {
    sound.card();
    await applyMutation((cur) => applyUseJailCard(cur));
  }, [applyMutation]);

  const handleBuild = useCallback(
    async (squareId: number) => {
      if (!myPlayer) return;
      sound.build();
      advanceQuests('builds', 1);
      await applyMutation((cur) => applyBuildHouse(cur, myPlayer.id, squareId));
    },
    [myPlayer, applyMutation, advanceQuests]
  );

  const handleSell = useCallback(
    async (squareId: number) => {
      if (!myPlayer) return;
      sound.cashIn();
      await applyMutation((cur) => applySellHouse(cur, myPlayer.id, squareId));
    },
    [myPlayer, applyMutation]
  );

  const handleMortgage = useCallback(
    async (squareId: number) => {
      if (!myPlayer) return;
      sound.cashIn();
      await applyMutation((cur) => applyMortgage(cur, myPlayer.id, squareId));
    },
    [myPlayer, applyMutation]
  );

  const handleUnmortgage = useCallback(
    async (squareId: number) => {
      if (!myPlayer) return;
      sound.pay();
      await applyMutation((cur) => applyUnmortgage(cur, myPlayer.id, squareId));
    },
    [myPlayer, applyMutation]
  );

  const handlePayDebt = useCallback(async () => {
    sound.pay();
    await applyMutation((cur) => applyPayDebt(cur));
  }, [applyMutation]);

  const handleDeclareBankruptcy = useCallback(async () => {
    sound.bankrupt();
    await applyMutation((cur) => applyDeclareBankruptcy(cur));
  }, [applyMutation]);

  const handleSendTrade = useCallback(
    async (offer: Omit<TradeOffer, 'id' | 'status'>) => {
      setTradeModalOpen(false);
      const target = roomState?.players.find((p) => p.id === offer.toPlayerId);
      const fullOffer: TradeOffer = {
        ...offer,
        id: `tr-${Date.now()}`,
        status: 'PENDING',
      };

      // If trading with an AI bot, evaluate immediately
      if (target?.isAI && roomState) {
        const value = evaluateTradeValue(
          fullOffer,
          target.id,
          toNumericProps(roomState.properties)
        );
        if (value >= -100) {
          sound.buy();
          await applyMutation((cur) => applyTradeAccept(cur, fullOffer));
        } else {
          await applyMutation((cur) => ({
            logs: [
              ...cur.logs,
              {
                id: Date.now(),
                turn: cur.turnCount,
                text: `${target.name} takas teklifini reddetti.`,
                tone: 'warn' as const,
                playerColor: target.color,
              },
            ].slice(-40),
          }));
        }
        return;
      }

      setDismissedTradeId(null);
      await applyMutation(() => ({ pendingTrade: fullOffer }));
    },
    [roomState, applyMutation]
  );

  const handleRespondTrade = useCallback(
    async (accept: boolean) => {
      if (!roomState?.pendingTrade) return;
      setTradeReviewOpen(false);
      setDismissedTradeId(null);
      if (accept) {
        sound.buy();
        await applyMutation((cur) =>
          cur.pendingTrade ? applyTradeAccept(cur, cur.pendingTrade) : null
        );
      } else {
        await applyMutation((cur) => ({
          pendingTrade: null,
          logs: [
            ...cur.logs,
            {
              id: Date.now(),
              turn: cur.turnCount,
              text: 'Takas teklifi reddedildi.',
              tone: 'warn' as const,
            },
          ].slice(-40),
        }));
      }
    },
    [roomState, applyMutation]
  );

  const handleCancelTrade = useCallback(async () => {
    if (!roomState?.pendingTrade) return;
    setTradeReviewOpen(false);
    setDismissedTradeId(null);
    await applyMutation((cur) => ({
      pendingTrade: null,
      logs: [
        ...cur.logs,
        {
          id: Date.now(),
          turn: cur.turnCount,
          text: 'Takas teklifi iptal edildi.',
          tone: 'warn' as const,
        },
      ].slice(-40),
    }));
  }, [roomState, applyMutation]);

  const handleHostTakeOverTurn = useCallback(async () => {
    if (!roomState || !isHost) return;
    const idlePlayer = roomState.players[roomState.currentPlayerIndex];
    if (!idlePlayer || idlePlayer.isAI || idlePlayer.bankrupt) return;

    await applyMutation((cur) => {
      const target = cur.players[cur.currentPlayerIndex];
      if (!target || target.isAI || target.bankrupt) return null;

      if (cur.phase === 'END_TURN') {
        const nextPatch = applyEndTurn(cur);
        return {
          ...nextPatch,
          logs: [
            ...(nextPatch.logs ?? cur.logs),
            {
              id: Date.now() + 1,
              turn: cur.turnCount,
              text: `${target.name} 60 sn hareketsiz kaldı; turu atlandı.`,
              tone: 'warn' as const,
              playerColor: target.color,
            },
          ].slice(-40),
        };
      }

      const players = cur.players.map((p) =>
        p.id === target.id ? { ...p, isAI: true, difficulty: 'medium' as const } : p
      );
      return {
        players,
        logs: [
          ...cur.logs,
          {
            id: Date.now(),
            turn: cur.turnCount,
            text: `${target.name} 60 sn hareketsiz kaldı; bot devraldı.`,
            tone: 'warn' as const,
            playerColor: target.color,
          },
        ].slice(-40),
      };
    });
    setIdleSeconds(0);
    setLastActivityAt(Date.now());
  }, [roomState, isHost, applyMutation]);

  const handleRematch = useCallback(async () => {
    await applyMutation((cur) => buildRematchState(cur));
    sound.victory();
  }, [applyMutation]);

  // Track cash peak quest progress automatically
  useEffect(() => {
    if (!myPlayer || roomState?.status !== 'playing') return;
    advanceQuests('cash_peak', 0, myPlayer.cash);
  }, [myPlayer?.cash, roomState?.status, advanceQuests]);

  const handleClaimQuest = useCallback(
    async (questId: string) => {
      const target = quests.find((q) => q.id === questId && !q.claimed && q.progress >= q.target);
      if (!target) return;
      const recipientId = myPlayer?.id ?? currentPlayer?.id;
      const t = Date.now();
      const updated = quests.map((q) => (q.id === questId ? { ...q, claimed: true } : q));
      setQuests(updated);
      saveQuests(updated, t);
      sound.cashIn();
      if (recipientId !== undefined) {
        await applyMutation((cur) => ({
          players: cur.players.map((p) =>
            p.id === recipientId ? { ...p, cash: p.cash + target.rewardCash } : p
          ),
          logs: [
            ...cur.logs,
            {
              id: Date.now(),
              turn: cur.turnCount,
              text: `Görev tamamlandı: "${target.title}" (+${target.rewardCash.toLocaleString('tr-TR')} ₺)`,
              tone: 'win' as const,
            },
          ].slice(-40),
        }));
      }
    },
    [quests, myPlayer, currentPlayer, applyMutation]
  );

  const handleRefreshSprintQuests = useCallback(() => {
    const t = Date.now();
    setQuests((prev) => {
      const daily = prev.filter((q) => q.kind === 'daily');
      const freshSprints = [0, 1, 2].map((i) => {
        questSeedRef.current += 1;
        return spawnReplacementSprintQuest(t, questSeedRef.current + i);
      });
      const next = [...daily, ...freshSprints];
      saveQuests(next, t);
      return next;
    });
  }, []);

  const cycleTimeMode = useCallback(() => {
    const order: TimeMode[] = ['live', 'sabah', 'gunduz', 'aksam', 'gece'];
    setTimeMode((cur) => order[(order.indexOf(cur) + 1) % order.length]);
  }, []);

  // Victory sound trigger
  useEffect(() => {
    if (roomState?.status === 'finished') {
      sound.victory();
    }
  }, [roomState?.status]);

  // Real-life clock & active phase countdown enforcement
  const istanbulClock = getIstanbulClockText(new Date(nowMs));
  const currentSeason = getCurrentSeason(new Date(nowMs));
  const effectiveDayPhase: DayPhase =
    timeMode === 'live' ? getDayPhaseFromHour(istanbulClock.hour) : timeMode;
  const activePhaseInfo = DAY_PHASE_INFO[effectiveDayPhase];
  const { event: activeMarketEvent, remainingSec: marketRemainingSec } =
    getActiveMarketEvent(nowMs);
  const claimableQuestCount = quests.filter((q) => !q.claimed && q.progress >= q.target).length;

  const phaseBudgetSec = roomState ? PHASE_DURATION_SEC[roomState.phase] : 45;
  const phaseElapsedSec = Math.max(0, Math.floor((nowMs - phaseStartedAt) / 1000));
  const phaseSecondsLeft = Math.max(0, phaseBudgetSec - phaseElapsedSec);
  const phaseLabelMap: Record<string, string> = {
    ROLL: 'Zar Süresi',
    BUY_DECISION: 'Satın Alma',
    AUCTION: 'Artırma',
    CARD_REVEAL: 'Kart Süresi',
    DEBT: 'Ödeme Süresi',
    END_TURN: 'Tur Bitirme',
  };

  useEffect(() => {
    if (!roomState || roomState.status !== 'playing' || diceRolling) return;
    if (phaseSecondsLeft > 0) return;

    const actionKey = `${roomState.stateVersion}_${roomState.phase}_${roomState.auction?.turnIndex ?? 0}`;
    if (autoActKeyRef.current === actionKey) return;

    if (roomState.phase === 'AUCTION' && roomState.auction) {
      const bidderId =
        roomState.auction.activeBidderIds[
          roomState.auction.turnIndex % Math.max(1, roomState.auction.activeBidderIds.length)
        ];
      const bidder = roomState.players.find((p) => p.id === bidderId);
      const canExpireBidder =
        bidder && !bidder.isAI && (mode === 'local' || myPlayer?.id === bidder.id);
      if (canExpireBidder) {
        autoActKeyRef.current = actionKey;
        handleAuctionPass();
      }
      return;
    }

    if (!canActTurn) return;
    autoActKeyRef.current = actionKey;

    if (roomState.phase === 'ROLL') handleRoll();
    else if (roomState.phase === 'BUY_DECISION') handleStartAuction();
    else if (roomState.phase === 'CARD_REVEAL') handleApplyCard();
    else if (roomState.phase === 'END_TURN') handleEndTurn();
    else if (
      roomState.phase === 'DEBT' &&
      roomState.pendingDebt &&
      currentPlayer &&
      currentPlayer.cash >= roomState.pendingDebt.amount
    ) {
      handlePayDebt();
    }
  }, [
    roomState,
    diceRolling,
    phaseSecondsLeft,
    mode,
    myPlayer,
    canActTurn,
    currentPlayer,
    handleRoll,
    handleStartAuction,
    handleApplyCard,
    handleEndTurn,
    handleAuctionPass,
    handlePayDebt,
  ]);

  // Automated AI Turn Loop (runs strictly on host device or local game)
  useEffect(() => {
    if (aiTimerRef.current) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (!roomState || roomState.status !== 'playing' || !controlsAI || diceRolling) return;

    // 1. Auction AI turn
    if (roomState.phase === 'AUCTION' && roomState.auction) {
      const auction = roomState.auction;
      const bidderId =
        auction.activeBidderIds[auction.turnIndex % Math.max(1, auction.activeBidderIds.length)];
      const bidder = roomState.players.find((p) => p.id === bidderId);
      if (bidder?.isAI) {
        aiTimerRef.current = window.setTimeout(() => {
          const maxBid = aiMaxAuctionBid(
            bidder,
            auction.squareId,
            toNumericProps(roomState.properties)
          );
          const nextBid = auction.highestBidderId === null ? 100 : auction.currentBid + 100;
          if (nextBid <= maxBid && bidder.cash >= nextBid) {
            sound.bid();
            applyMutation((cur) => applyAuctionBid(cur, nextBid));
          } else {
            applyMutation((cur) => applyAuctionPass(cur));
          }
        }, 680);
      }
      return;
    }

    const active = roomState.players[roomState.currentPlayerIndex];
    if (!active || !active.isAI || active.bankrupt) return;

    aiTimerRef.current = window.setTimeout(() => {
      const numProps = toNumericProps(roomState.properties);

      if (roomState.phase === 'ROLL') {
        if (active.inJail) {
          const jailMove = aiShouldPayJail(active, numProps);
          if (jailMove === 'CARD') {
            applyMutation((cur) => applyUseJailCard(cur));
            return;
          }
          if (jailMove === 'PAY' && active.cash >= 500) {
            applyMutation((cur) => applyPayJail(cur));
            return;
          }
        }
        handleRoll();
      } else if (roomState.phase === 'BUY_DECISION' && roomState.pendingBuy) {
        if (aiShouldBuy(active, roomState.pendingBuy.squareId, numProps)) {
          sound.buy();
          applyMutation((cur) => applyBuyProperty(cur));
        } else {
          applyMutation((cur) => applyStartAuction(cur));
        }
      } else if (roomState.phase === 'CARD_REVEAL') {
        sound.card();
        applyMutation((cur) => applyCardEffect(cur));
      } else if (roomState.phase === 'DEBT' && roomState.pendingDebt) {
        if (active.cash >= roomState.pendingDebt.amount) {
          applyMutation((cur) => applyPayDebt(cur));
        } else {
          // Try mortgaging an unimproved property
          const mortgageCandidate = Object.entries(roomState.properties).find(
            ([, prop]) => prop.ownerId === active.id && !prop.mortgaged && prop.houses === 0
          );
          if (mortgageCandidate) {
            applyMutation((cur) => applyMortgage(cur, active.id, Number(mortgageCandidate[0])));
          } else {
            sound.bankrupt();
            applyMutation((cur) => applyDeclareBankruptcy(cur));
          }
        }
      } else if (roomState.phase === 'END_TURN') {
        const buildId = aiPickBestBuildSquare(active, numProps);
        if (buildId !== null) {
          sound.build();
          applyMutation((cur) => applyBuildHouse(cur, active.id, buildId));
        } else {
          applyMutation((cur) => applyEndTurn(cur));
        }
      }
    }, 750);

    return () => {
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
    };
  }, [roomState, controlsAI, diceRolling, applyMutation, handleRoll]);

  // Auto-continue turn seamlessly after player finishes moving in END_TURN (no manual "Turu Bitir" needed)
  useEffect(() => {
    if (
      !roomState ||
      roomState.status !== 'playing' ||
      roomState.phase !== 'END_TURN' ||
      !canActTurn ||
      diceRolling ||
      selectedSquareId !== null ||
      tradeModalOpen ||
      rulesOpen ||
      logsOpen ||
      questsOpen
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      handleEndTurn();
    }, 1350);
    return () => window.clearTimeout(timer);
  }, [
    roomState,
    canActTurn,
    diceRolling,
    selectedSquareId,
    tradeModalOpen,
    rulesOpen,
    logsOpen,
    questsOpen,
    handleEndTurn,
  ]);

  // Keyboard shortcut: Space to Roll when active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || !canActTurn || !roomState) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (selectedSquareId !== null || tradeModalOpen || rulesOpen || logsOpen) return;
      e.preventDefault();
      if (roomState.phase === 'ROLL' && !diceRolling) handleRoll();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canActTurn, roomState, diceRolling, selectedSquareId, tradeModalOpen, rulesOpen, logsOpen, handleRoll]);

  // --- Lobby Handlers ---

  const handleSignInGoogle = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google girişi başarısız.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignInApple = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signInWithApple();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Apple girişi başarısız.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignInGuest = async (params: {
    name: string;
    token: TokenId;
    roomCode?: string;
  }) => {
    setErrorMsg(null);
    setBusy(true);
    try {
      const cred = await signInAsGuest();
      const uid = cred.user.uid;
      if (params.roomCode && params.roomCode.length >= 4) {
        const res = await joinOnlineRoom({
          roomCodeRaw: params.roomCode,
          uid,
          name: params.name,
          preferredToken: params.token,
        });
        setActiveRoomCode(res.roomCode);
        setMode('online');
        window.history.replaceState({}, '', `?room=${res.roomCode}`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Misafir girişi başarısız.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateOnlineRoom = async (params: {
    name: string;
    token: TokenId;
    startingCash: number;
    houseRulesFreeParking: boolean;
  }) => {
    if (!authUser) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const code = await createOnlineRoom({
        hostUid: authUser.uid,
        hostName: params.name,
        hostToken: params.token,
        startingCash: params.startingCash,
        houseRulesFreeParking: params.houseRulesFreeParking,
      });
      setActiveRoomCode(code);
      setMode('online');
      window.history.replaceState({}, '', `?room=${code}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Oda oluşturulamadı.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoinOnlineRoom = async (params: {
    roomCode: string;
    name: string;
    token: TokenId;
  }) => {
    if (!authUser) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await joinOnlineRoom({
        roomCodeRaw: params.roomCode,
        uid: authUser.uid,
        name: params.name,
        preferredToken: params.token,
      });
      setActiveRoomCode(res.roomCode);
      setMode('online');
      window.history.replaceState({}, '', `?room=${res.roomCode}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Odaya katılınamadı.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeaveRoom = async () => {
    if (mode === 'online' && activeRoomCode && authUser && roomState) {
      try {
        await leaveOnlineRoom(activeRoomCode, authUser.uid, isHost, roomState.status);
      } catch {
        // clean up local session regardless
      }
    }
    clearSessionRoomCode();
    setActiveRoomCode(null);
    setRoomState(null);
    setMode(null);
    setErrorMsg(null);
    window.history.replaceState({}, '', window.location.pathname);
  };

  const handleStartLocalGame = (params: {
    players: PlayerSetupConfig[];
    startingCash: number;
    houseRulesFreeParking: boolean;
  }) => {
    const players: Player[] = params.players.map((cfg, idx) => ({
      id: idx,
      uid: null,
      name: cfg.name.trim() || `Oyuncu ${idx + 1}`,
      isAI: cfg.isAI,
      difficulty: cfg.difficulty,
      token: cfg.token,
      color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
      cash: params.startingCash,
      position: 0,
      inJail: false,
      jailTurns: 0,
      jailFreeCards: 0,
      bankrupt: false,
      doublesCount: 0,
    }));

    const localDoc: RoomStateDoc = {
      roomCode: 'YEREL',
      hostUid: 'local',
      memberUids: ['local'],
      status: 'playing',
      startingCash: params.startingCash,
      houseRulesFreeParking: params.houseRulesFreeParking,
      startedAt: Date.now(),
      finishedAt: null,
      turnCount: 1,
      currentPlayerIndex: 0,
      players,
      properties: toStringKeyedProperties(createInitialProperties()),
      dice: [1, 1],
      hasRolledThisTurn: false,
      lastRollWasDouble: false,
      phase: 'ROLL',
      pendingBuy: null,
      pendingDebt: null,
      activeCardId: null,
      auction: null,
      pendingTrade: null,
      chanceDeck: shuffleIds(CHANCE_CARDS.map((c) => c.id)),
      communityDeck: shuffleIds(COMMUNITY_CARDS.map((c) => c.id)),
      freeParkingPot: 0,
      logs: [
        {
          id: Date.now(),
          turn: 1,
          text: `Karadeniz Monopoly başladı! İlk sıra: ${players[0].name}.`,
          tone: 'win',
          playerColor: players[0].color,
        },
      ],
      winnerId: null,
      stateVersion: 1,
    };

    setRoomState(localDoc);
    setMode('local');
    setActiveRoomCode(null);
    setErrorMsg(null);
  };

  const handleResumeLocal = () => {
    const saved = loadLocalSavedGame();
    if (!saved) return;
    setRoomState(saved);
    setMode('local');
    setActiveRoomCode(null);
  };

  const handleCopyInviteLink = async () => {
    if (!activeRoomCode) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${activeRoomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 1800);
    } catch {
      // ignore clipboard refusal
    }
  };

  const toggleMute = () => {
    const next = sound.toggleMute();
    setMuted(next);
  };

  // --- Screens ---

  let screenContent: ReactNode;

  if (!mode || !roomState) {
    screenContent = (
      <>
        <LobbyScreen
          firebaseConfigured={firebaseConfigured}
          firebaseStatusError={firebaseStatusError}
          authUser={authUser}
          authReady={authReady}
          initialRoomCode={urlRoomCode}
          hasSavedLocalGame={hasSavedLocal}
          busy={busy}
          errorMsg={errorMsg}
          onSignInGoogle={handleSignInGoogle}
          onSignInApple={handleSignInApple}
          onSignInGuest={handleSignInGuest}
          onSignOutGoogle={signOutUser}
          onCreateOnlineRoom={handleCreateOnlineRoom}
          onJoinOnlineRoom={handleJoinOnlineRoom}
          onStartLocalGame={handleStartLocalGame}
          onResumeLocalGame={handleResumeLocal}
          onOpenRules={() => setRulesOpen(true)}
        />
        {rulesOpen && <RulesModal onClose={() => setRulesOpen(false)} />}
      </>
    );
  } else if (mode === 'online' && roomState.status === 'lobby' && authUser) {
    screenContent = (
      <WaitingRoom
        room={roomState}
        myUid={authUser.uid}
        onAddBot={(diff: AIDifficulty) => {
          if (activeRoomCode) addBotToLobby(activeRoomCode, diff);
        }}
        onStartGame={() => {
          if (activeRoomCode) startOnlineGame(activeRoomCode);
        }}
        onLeaveRoom={handleLeaveRoom}
      />
    );
  } else {
    screenContent = null;
  }

  if (screenContent !== null || !mode || !roomState) {
    return (
      <>
        {screenContent}
        {onExitToHub && (
          <button
            type="button"
            onClick={onExitToHub}
            className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-[max(0.75rem,env(safe-area-inset-left))] z-30 inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#fffdf7]/95 hover:bg-white border border-[#d6b368] text-[#1f2421] text-[12.5px] font-bold shadow-lg cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Diğer Oyunlar</span>
          </button>
        )}
        <button
          type="button"
          onClick={toggleFullscreen}
          className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] z-30 w-9 h-9 rounded-lg bg-[#0d2d20]/90 hover:bg-[#174633] border border-[#c9a24b]/45 text-[#e6c97c] shadow-lg flex items-center justify-center cursor-pointer"
          title={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
          aria-label={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
        <KaradenizRadio />
      </>
    );
  }

  const pendingBuySq = roomState.pendingBuy ? getSquare(roomState.pendingBuy.squareId) : null;
  const activeCard = roomState.activeCardId ? ALL_CARDS_BY_ID[roomState.activeCardId] : null;
  const selectedProp = selectedSquareId !== null ? roomState.properties[String(selectedSquareId)] : undefined;
  const selectedOwner =
    selectedProp?.ownerId !== null && selectedProp?.ownerId !== undefined
      ? roomState.players.find((p) => p.id === selectedProp.ownerId)
      : undefined;

  const activePendingTrade =
    roomState.pendingTrade && roomState.pendingTrade.status === 'PENDING'
      ? roomState.pendingTrade
      : null;

  const isIncomingTrade = Boolean(
    activePendingTrade &&
      myPlayer &&
      (mode === 'local' || activePendingTrade.toPlayerId === myPlayer.id)
  );
  const isOutgoingTrade = Boolean(
    activePendingTrade &&
      myPlayer &&
      mode === 'online' &&
      activePendingTrade.fromPlayerId === myPlayer.id
  );
  const pendingTradeBadgeCount = isIncomingTrade || isOutgoingTrade ? 1 : 0;

  const showTradeReviewModal = Boolean(
    activePendingTrade &&
      myPlayer &&
      (tradeReviewOpen || (isIncomingTrade && dismissedTradeId !== activePendingTrade.id))
  );

  const showHostIdleControl = Boolean(
    mode === 'online' &&
      isHost &&
      roomState.status === 'playing' &&
      currentPlayer &&
      !currentPlayer.isAI &&
      !currentPlayer.bankrupt &&
      idleSeconds >= 60
  );

  const auctionActiveBidderId = roomState.auction
    ? roomState.auction.activeBidderIds[
        roomState.auction.turnIndex % Math.max(1, roomState.auction.activeBidderIds.length)
      ]
    : null;
  const canBidNow = Boolean(
    roomState.auction &&
      auctionActiveBidderId !== null &&
      (() => {
        const bidder = roomState.players.find((p) => p.id === auctionActiveBidderId);
        if (!bidder || bidder.isAI) return false;
        return mode === 'local' || myPlayer?.id === bidder.id;
      })()
  );

  const startedAtMs = getTimestampMs(roomState.startedAt) ?? Date.now();
  const finishedAtMs = getTimestampMs(roomState.finishedAt) ?? Date.now();

  const numericPropsForBuild = toNumericProps(roomState.properties);
  const myBuildableIds =
    myPlayer && roomState.status === 'playing'
      ? getPlayerProperties(myPlayer.id, numericPropsForBuild).filter(
          (id) => canBuildHouse(myPlayer, id, numericPropsForBuild).allowed
        )
      : [];
  const firstBuildableId = myBuildableIds.length > 0 ? myBuildableIds[0] : null;
  const firstBuildableSq = firstBuildableId !== null ? getSquare(firstBuildableId) : null;
  const firstBuildableHouses =
    firstBuildableId !== null ? numericPropsForBuild[firstBuildableId]?.houses ?? 0 : 0;
  const firstBuildableLabel = firstBuildableSq
    ? firstBuildableHouses === 4
      ? `Otel Kur: ${firstBuildableSq.shortName}`
      : `Ev Kur: ${firstBuildableSq.shortName} (${myBuildableIds.length})`
    : undefined;

  return (
    <div className="game-root-shell relative min-h-screen w-full overflow-x-hidden flex flex-col bg-[#1b3a2b] text-[#f7f2e8]">
      {/* Calm classic matte green tabletop backdrop letting the pale-mint board pop */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_45%_20%,#295740_0%,#1c3d2d_55%,#12281d_100%)] pointer-events-none" />

      {/* Minimal Parlor Top Bar */}
      <header className="game-header-bar safe-header relative z-20 flex items-center justify-between gap-1.5 sm:gap-4 py-2 bg-[#11241b]/94 backdrop-blur-md border-b border-[#cde6d0]/18 shadow-[0_6px_20px_rgba(0,0,0,0.3)]">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          {onExitToHub && (
            <button
              type="button"
              onClick={onExitToHub}
              className="inline-flex items-center gap-1 h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg bg-[#274a38] hover:bg-[#315d46] border border-[#cde6d0]/25 text-[11px] sm:text-[12px] font-semibold text-[#f7f4eb] cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Diğer oyunlar"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Oyunlar</span>
            </button>
          )}
          <span
            className="text-[14px] sm:text-[19px] font-bold tracking-tight text-[#fcfaf5] whitespace-nowrap shrink-0 truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Karadeniz<span className="hidden sm:inline"> Monopoly</span>
          </span>
          {mode === 'online' && (
            <span
              className={`hidden md:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${
                onlineStatus === 'online'
                  ? 'bg-[#134a31]/80 border-[#4bb57b]/40 text-[#9cf0be]'
                  : onlineStatus === 'reconnecting'
                  ? 'bg-[#5c4814]/80 border-[#e0b84e]/45 text-[#ffe18c]'
                  : 'bg-[#5e221e]/85 border-[#e06a64]/45 text-[#ffc7c4]'
              }`}
              title="Sunucu bağlantı durumu"
            >
              {onlineStatus === 'offline' ? (
                <WifiOff className="w-3 h-3" />
              ) : (
                <Wifi className="w-3 h-3" />
              )}
              <span>
                {onlineStatus === 'online'
                  ? 'Bağlı'
                  : onlineStatus === 'reconnecting'
                  ? 'Yeniden Bağlanıyor'
                  : 'Çevrimdışı'}
              </span>
            </span>
          )}
          {mode === 'online' && activeRoomCode && (
            <button
              type="button"
              onClick={handleCopyInviteLink}
              className="inline-flex items-center gap-1 text-[10.5px] sm:text-[11.5px] font-mono font-semibold text-[#e6c97c] hover:text-[#f7e2a8] cursor-pointer whitespace-nowrap shrink-0"
              title="Davet linkini kopyala"
            >
              <span className="hidden sm:inline">Oda:</span>
              <span>{activeRoomCode}</span>
              <Share2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              {copiedToast && <span className="font-sans text-[10px]">Kopyalandı</span>}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {firebaseConfigured && (!authUser || authUser.isAnonymous) ? (
            <button
              type="button"
              onClick={handleSignInGoogle}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1 h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg bg-[#fffdf7] hover:bg-white border border-[#e6c97c]/70 text-[11px] sm:text-[11.5px] font-bold text-[#1b2a22] cursor-pointer whitespace-nowrap disabled:opacity-60"
              title="Verilerinizi Google hesabınızla kaydedin"
              aria-label="Google ile Giriş Yap"
            >
              <Cloud className="w-3.5 h-3.5 text-[#1a73e8]" />
              <span className="hidden md:inline">Google Kayıt</span>
            </button>
          ) : authUser && !authUser.isAnonymous ? (
            <span
              className="hidden md:inline-flex items-center gap-1 h-7 sm:h-8 px-2 rounded-lg bg-[#16422f] border border-[#4bb57b]/40 text-[11px] font-semibold text-[#b8f5d1] whitespace-nowrap"
              title={`Bulut kaydı aktif: ${authUser.email || authUser.displayName || ''}`}
            >
              <Cloud className="w-3.5 h-3.5" />
              <span className="max-w-[92px] truncate">{authUser.displayName?.split(' ')[0] || 'Kayıtlı'}</span>
            </span>
          ) : null}
          {pendingTradeBadgeCount > 0 && (
            <button
              type="button"
              onClick={() => setTradeReviewOpen(true)}
              className="relative inline-flex items-center gap-1 px-2 sm:px-2.5 h-7 sm:h-8 rounded-lg bg-[#c9a24b] hover:bg-[#d8b461] text-[#0c261b] text-[11px] sm:text-[12px] font-bold cursor-pointer whitespace-nowrap"
              aria-label="Bekleyen takas teklifi"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Takas</span>
              <span className="inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full bg-[#8c231f] text-white text-[10px] font-mono font-bold">
                {pendingTradeBadgeCount}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setQuestsOpen(true)}
            className="relative inline-flex items-center justify-center gap-1 h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg bg-[#274a38] hover:bg-[#315d46] border border-[#cde6d0]/25 text-[11px] sm:text-[12px] font-semibold text-[#f7f4eb] cursor-pointer whitespace-nowrap"
            aria-label="Süreli görevler"
          >
            <Target className="w-3.5 h-3.5 text-[#e6c97c]" />
            <span className="hidden sm:inline">Görevler</span>
            {claimableQuestCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full bg-[#e6c97c] text-[#0c261b] text-[10px] font-mono font-bold">
                {claimableQuestCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setUse3D((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg border text-[11px] sm:text-[12px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
              use3D
                ? 'bg-[#c9a24b] hover:bg-[#d8b461] border-[#e6c97c] text-[#0c261b]'
                : 'bg-[#271f17] hover:bg-[#362b20] border-[#c9a24b]/25 text-[#ede5d4]'
            }`}
            title={use3D ? '2D görünüme geç' : '3D görünüme geç'}
            aria-label={use3D ? '2D görünüme geç' : '3D görünüme geç'}
          >
            {use3D ? <Box className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
            <span>{use3D ? '3D' : '2D'}</span>
          </button>
          <button
            type="button"
            onClick={() => setLogsOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 w-7 h-7 sm:w-auto sm:h-8 sm:px-2.5 rounded-lg bg-[#271f17] hover:bg-[#362b20] border border-[#c9a24b]/20 text-[12px] font-medium text-[#ede5d4] cursor-pointer whitespace-nowrap"
            aria-label="Oyun günlüğü"
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Günlük</span>
          </button>
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 w-7 h-7 sm:w-auto sm:h-8 sm:px-2.5 rounded-lg bg-[#271f17] hover:bg-[#362b20] border border-[#c9a24b]/20 text-[12px] font-medium text-[#ede5d4] cursor-pointer whitespace-nowrap"
            aria-label="Kurallar"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Kurallar</span>
          </button>
          <button
            type="button"
            onClick={toggleMute}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#271f17] hover:bg-[#362b20] border border-[#c9a24b]/20 flex items-center justify-center cursor-pointer"
            aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#e0948e]" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#e6c97c]" />}
          </button>
          <button
            type="button"
            onClick={handleRotateScreen}
            className="sm:hidden w-7 h-7 rounded-lg bg-[#271f17] hover:bg-[#362b20] border border-[#c9a24b]/20 flex items-center justify-center cursor-pointer"
            title={isLandscape ? 'Dikey moda geç' : 'Yatay moda geç'}
            aria-label={isLandscape ? 'Dikey moda geç' : 'Yatay moda geç'}
          >
            <RotateCw className="w-3.5 h-3.5 text-[#e6c97c]" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#271f17] hover:bg-[#362b20] border border-[#c9a24b]/20 flex items-center justify-center cursor-pointer"
            title={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
            aria-label={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#e6c97c]" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#e6c97c]" />
            )}
          </button>
          {mode === 'local' && (
            <button
              type="button"
              onClick={handleRematch}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#271f17] hover:bg-[#362b20] border border-[#c9a24b]/20 flex items-center justify-center cursor-pointer text-[#ede5d4]"
              title="Oyunu sıfırla"
              aria-label="Oyunu sıfırla"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleLeaveRoom}
            className="inline-flex items-center justify-center gap-1 w-7 h-7 sm:w-auto sm:h-8 sm:px-2.5 rounded-lg bg-[#5e221e] hover:bg-[#772c27] text-[12px] font-semibold text-[#ffecea] cursor-pointer whitespace-nowrap"
            aria-label="Odadan Çık"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Odadan Çık</span>
          </button>
        </div>
      </header>

      {rotateHintToast && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-40 rounded-lg bg-[#0d2d20]/95 border border-[#c9a24b]/60 px-3.5 py-2 text-[12px] font-semibold text-[#f3e4bc] shadow-xl whitespace-nowrap">
          Telefonu yan çevirerek yatay tam ekran oynayabilirsiniz.
        </div>
      )}

      {/* Real-Life Status & Active Countdown Bar */}
      <div className="relative z-10 w-full bg-[#0d1f16]/90 border-b border-[#cde6d0]/12 px-3 sm:px-4 py-1.5 text-[11px] text-[#e8e2d2]">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
            <span className="font-mono font-bold text-[#f7df9d]">{istanbulClock.timeText}</span>
            <span aria-hidden="true">·</span>
            <span>{activePhaseInfo.label}</span>
            <span aria-hidden="true">·</span>
            <span className="hidden sm:inline">{currentSeason.label}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <button
              type="button"
              onClick={cycleTimeMode}
              className="inline-flex items-center gap-1 text-[#9cf0be] hover:text-white font-semibold cursor-pointer whitespace-nowrap"
              title="Işık ve saat modunu değiştir"
            >
              <Sun className="w-3 h-3" />
              <span>{timeMode === 'live' ? 'Canlı Saat' : `Önizleme: ${activePhaseInfo.label}`}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 tabular-nums">
            <span className="hidden md:inline text-[#f5dfb0]">
              {activeMarketEvent.title} · {formatCountdown(marketRemainingSec)}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-mono font-bold ${
                phaseSecondsLeft <= 7 ? 'text-[#ff9c94]' : 'text-[#e6c97c]'
              }`}
            >
              <Clock className="w-3 h-3" />
              <span>
                {phaseLabelMap[roomState.phase] || 'Süre'}: {phaseSecondsLeft} sn
              </span>
            </span>
            <span className="text-[#cde6d0]/75 font-mono">
              Maç: {formatCountdown(Math.max(0, Math.floor((nowMs - startedAtMs) / 1000)))}
            </span>
          </div>
        </div>
        <div className="max-w-[1440px] mx-auto mt-1 h-0.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              phaseSecondsLeft <= 7 ? 'bg-[#e06a64]' : 'bg-[#e6c97c]'
            }`}
            style={{ width: `${Math.max(0, Math.min(100, (phaseSecondsLeft / phaseBudgetSec) * 100))}%` }}
          />
        </div>
      </div>

      {/* Main Play Area */}
      <main className="game-main-layout relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-1.5 py-2 sm:p-4 safe-pb flex flex-col lg:flex-row items-center lg:items-start justify-center gap-3 lg:gap-5">
        {/* Board Column */}
        <div className="game-board-column w-full flex-1 flex flex-col items-center justify-center gap-2.5 min-w-0">
          {currentPlayer && (
            <>
              {use3D ? (
                <Board3DView
                  properties={roomState.properties}
                  players={roomState.players}
                  currentPlayer={currentPlayer}
                  dice={roomState.dice}
                  diceRolling={diceRolling}
                  phase={roomState.phase}
                  freeParkingPot={roomState.freeParkingPot}
                  houseRulesFreeParking={roomState.houseRulesFreeParking}
                  lastLog={roomState.logs[roomState.logs.length - 1]}
                  dayPhase={effectiveDayPhase}
                  onSelectSquare={(id) => setSelectedSquareId(id)}
                />
              ) : (
                <BoardView
                  properties={roomState.properties}
                  players={roomState.players}
                  currentPlayer={currentPlayer}
                  dice={roomState.dice}
                  diceRolling={diceRolling}
                  phase={roomState.phase}
                  freeParkingPot={roomState.freeParkingPot}
                  houseRulesFreeParking={roomState.houseRulesFreeParking}
                  lastLog={roomState.logs[roomState.logs.length - 1]}
                  canAct={canActTurn}
                  waitingLabel={
                    currentPlayer.isAI
                      ? `${currentPlayer.name} oynuyor…`
                      : canActTurn
                      ? 'Senin sıran!'
                      : `${currentPlayer.name} bekleniyor…`
                  }
                  pendingBuySquareName={pendingBuySq?.name}
                  pendingBuyPrice={pendingBuySq?.price}
                  canAffordPendingBuy={Boolean(pendingBuySq && currentPlayer.cash >= (pendingBuySq.price ?? 0))}
                  pendingDebtAmount={roomState.pendingDebt?.amount}
                  pendingDebtReason={roomState.pendingDebt?.reason}
                  onSelectSquare={(id) => setSelectedSquareId(id)}
                  onRoll={handleRoll}
                  onBuyProperty={handleBuy}
                  onAuctionProperty={handleStartAuction}
                  onEndTurn={handleEndTurn}
                  onPayJail={handlePayJail}
                  onUseJailCard={handleUseJailCard}
                  onPayDebt={handlePayDebt}
                  onDeclareBankruptcy={handleDeclareBankruptcy}
                  buildableSquareId={firstBuildableId}
                  buildableLabel={firstBuildableLabel}
                  onQuickBuild={(id) => setSelectedSquareId(id)}
                  lastRollWasDouble={roomState.lastRollWasDouble}
                />
              )}
              <GameCommentator
                latestLog={roomState.logs[roomState.logs.length - 1]}
                currentPlayer={currentPlayer}
                phase={roomState.phase}
                dice={roomState.dice}
                turnCount={roomState.turnCount}
              />
              <div className="game-dock-inline-mobile w-full">
                <MobileActionDock
                  currentPlayer={currentPlayer}
                  phase={roomState.phase}
                  dice={roomState.dice}
                  diceRolling={diceRolling}
                  canAct={canActTurn}
                  lastRollWasDouble={roomState.lastRollWasDouble}
                  waitingLabel={
                    currentPlayer.isAI
                      ? `${currentPlayer.name} oynuyor…`
                      : canActTurn
                      ? 'Senin sıran!'
                      : `${currentPlayer.name} bekleniyor…`
                  }
                  pendingBuySquareName={pendingBuySq?.name}
                  pendingBuyPrice={pendingBuySq?.price}
                  canAffordPendingBuy={Boolean(pendingBuySq && currentPlayer.cash >= (pendingBuySq.price ?? 0))}
                  pendingDebtAmount={roomState.pendingDebt?.amount}
                  pendingDebtReason={roomState.pendingDebt?.reason}
                  onRoll={handleRoll}
                  onBuyProperty={handleBuy}
                  onAuctionProperty={handleStartAuction}
                  onEndTurn={handleEndTurn}
                  onPayJail={handlePayJail}
                  onUseJailCard={handleUseJailCard}
                  onPayDebt={handlePayDebt}
                  onDeclareBankruptcy={handleDeclareBankruptcy}
                  buildableSquareId={firstBuildableId}
                  buildableLabel={firstBuildableLabel}
                  onQuickBuild={(id) => setSelectedSquareId(id)}
                />
              </div>
            </>
          )}
        </div>

        {/* Right Side Player Rail */}
        <aside className="game-side-rail w-full lg:w-[340px] shrink-0 flex flex-col gap-3">
          {currentPlayer && (
            <div className="game-dock-side-landscape w-full">
              <MobileActionDock
                currentPlayer={currentPlayer}
                phase={roomState.phase}
                dice={roomState.dice}
                diceRolling={diceRolling}
                canAct={canActTurn}
                lastRollWasDouble={roomState.lastRollWasDouble}
                waitingLabel={
                  currentPlayer.isAI
                    ? `${currentPlayer.name} oynuyor…`
                    : canActTurn
                    ? 'Senin sıran!'
                    : `${currentPlayer.name} bekleniyor…`
                }
                pendingBuySquareName={pendingBuySq?.name}
                pendingBuyPrice={pendingBuySq?.price}
                canAffordPendingBuy={Boolean(pendingBuySq && currentPlayer.cash >= (pendingBuySq.price ?? 0))}
                pendingDebtAmount={roomState.pendingDebt?.amount}
                pendingDebtReason={roomState.pendingDebt?.reason}
                onRoll={handleRoll}
                onBuyProperty={handleBuy}
                onAuctionProperty={handleStartAuction}
                onEndTurn={handleEndTurn}
                onPayJail={handlePayJail}
                onUseJailCard={handleUseJailCard}
                onPayDebt={handlePayDebt}
                onDeclareBankruptcy={handleDeclareBankruptcy}
                buildableSquareId={firstBuildableId}
                buildableLabel={firstBuildableLabel}
                onQuickBuild={(id) => setSelectedSquareId(id)}
              />
            </div>
          )}
          {mode === 'online' && onlineStatus !== 'online' && (
            <div className="md:hidden rounded-lg bg-[#5c4814]/85 border border-[#e0b84e]/45 px-3 py-1.5 text-[11.5px] font-semibold text-[#ffe8a3] flex items-center gap-1.5">
              {onlineStatus === 'offline' ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
              <span>{onlineStatus === 'offline' ? 'Çevrimdışı' : 'Yeniden Bağlanıyor…'}</span>
            </div>
          )}

          {showHostIdleControl && currentPlayer && (
            <div className="rounded-lg bg-[#5c4814]/85 border border-[#c9a24b]/60 px-3 py-2.5 text-[12px] text-[#fff2c7] flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 min-w-0">
                <Clock className="w-3.5 h-3.5 text-[#f0c965] shrink-0" />
                <span className="truncate">
                  {currentPlayer.name} {idleSeconds} sn hareketsiz
                </span>
              </div>
              <button
                type="button"
                onClick={handleHostTakeOverTurn}
                className="shrink-0 px-2.5 py-1 rounded bg-[#c9a24b] hover:bg-[#d8b461] text-[#0c261b] font-bold text-[11px] cursor-pointer whitespace-nowrap"
              >
                Bot Devral / Turu Atla
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg bg-[#8c2723]/30 border border-[#e06a64]/50 px-3 py-2 text-[12px] text-[#ffd4d1]">
              {errorMsg}
            </div>
          )}

          <SideGameRail
            players={roomState.players}
            currentPlayerIndex={roomState.currentPlayerIndex}
            properties={roomState.properties}
            myPlayerId={myPlayer?.id ?? null}
            logs={roomState.logs}
            cashDeltas={cashDeltas}
            canOpenTrade={Boolean(myPlayer && !myPlayer.bankrupt && roomState.status === 'playing' && roomState.players.filter((p) => !p.bankrupt).length >= 2)}
            canManage={roomState.status === 'playing'}
            onSelectSquare={(id) => setSelectedSquareId(id)}
            onOpenTrade={() => setTradeModalOpen(true)}
            onBuild={handleBuild}
            onSell={handleSell}
          />
        </aside>
      </main>

      {/* Modals */}
      {selectedSquareId !== null && myPlayer && (
        <PropertyDeedModal
          squareId={selectedSquareId}
          property={selectedProp}
          properties={toNumericProps(roomState.properties)}
          owner={selectedOwner}
          actingPlayer={myPlayer}
          canManage={roomState.status === 'playing'}
          onClose={() => setSelectedSquareId(null)}
          onBuild={handleBuild}
          onSell={handleSell}
          onMortgage={handleMortgage}
          onUnmortgage={handleUnmortgage}
        />
      )}

      {roomState.phase === 'AUCTION' && roomState.auction && (
        <AuctionModal
          auction={roomState.auction}
          players={roomState.players}
          canBidNow={canBidNow}
          onBid={handleAuctionBid}
          onPass={handleAuctionPass}
        />
      )}

      {roomState.phase === 'CARD_REVEAL' && activeCard && currentPlayer && (
        <CardRevealModal
          card={activeCard}
          playerName={currentPlayer.name}
          canContinue={canActTurn}
          onContinue={handleApplyCard}
        />
      )}

      {tradeModalOpen && myPlayer && (
        <TradeModal
          mode="create"
          fromPlayer={myPlayer}
          otherPlayers={roomState.players.filter((p) => p.id !== myPlayer.id && !p.bankrupt)}
          properties={toNumericProps(roomState.properties)}
          players={roomState.players}
          onClose={() => setTradeModalOpen(false)}
          onSendOffer={handleSendTrade}
          onRespondOffer={handleRespondTrade}
        />
      )}

      {showTradeReviewModal && activePendingTrade && myPlayer && (
        <TradeModal
          mode="review"
          fromPlayer={myPlayer}
          otherPlayers={[]}
          properties={toNumericProps(roomState.properties)}
          existingOffer={activePendingTrade}
          players={roomState.players}
          onClose={() => {
            setDismissedTradeId(activePendingTrade.id);
            setTradeReviewOpen(false);
          }}
          onSendOffer={() => {}}
          onRespondOffer={handleRespondTrade}
          onCancelOffer={isOutgoingTrade ? handleCancelTrade : undefined}
        />
      )}

      {rulesOpen && <RulesModal onClose={() => setRulesOpen(false)} />}
      {logsOpen && <LogModal logs={roomState.logs} onClose={() => setLogsOpen(false)} />}
      {questsOpen && (
        <QuestsModal
          nowMs={nowMs}
          clockText={istanbulClock.timeText}
          dateText={istanbulClock.dateText}
          seasonLabel={currentSeason.label}
          seasonAtmosphere={currentSeason.atmosphere}
          phaseInfo={activePhaseInfo}
          marketEvent={activeMarketEvent}
          marketRemainingSec={marketRemainingSec}
          quests={quests}
          onClaimQuest={handleClaimQuest}
          onRefreshSprintQuests={handleRefreshSprintQuests}
          onClose={() => setQuestsOpen(false)}
        />
      )}

      {roomState.status === 'finished' && (
        <GameOverModal
          players={roomState.players}
          winnerId={roomState.winnerId}
          properties={roomState.properties}
          durationMs={Math.max(1000, finishedAtMs - startedAtMs)}
          canRematch={isHost}
          onRematch={handleRematch}
          onExit={() => {
            if (onWinPrize && roomState.winnerId !== null) {
              const key = `${activeRoomCode || 'local'}_${roomState.stateVersion}_${roomState.winnerId}`;
              if (awardedMatchRef.current !== key) {
                awardedMatchRef.current = key;
                const winner = roomState.players.find((p) => p.id === roomState.winnerId);
                onWinPrize(
                  50000,
                  `Karadeniz Monopoly maçında ${winner?.name ?? 'bir oyuncu'} kazandı (+50.000 ₺ ödül)!`
                );
              }
            }
            handleLeaveRoom();
            if (onExitToHub) onExitToHub();
          }}
        />
      )}
      <KaradenizRadio />
    </div>
  );
}
