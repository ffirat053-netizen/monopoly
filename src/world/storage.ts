import { INITIAL_ACHIEVEMENTS } from './catalog';
import { MiniGameId, WorldLedgerEntry, WorldMatchResult, WorldState } from './schema';

const STORAGE_KEY = 'esnaf_family_world_v3';

export function formatTL(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

function generatePlayerCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'ESN-';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function createInitialWorldState(): WorldState {
  const nowIso = new Date().toISOString();
  return {
    version: 3,
    onboarded: false,
    user: {
      id: `usr-${Math.random().toString(36).slice(2, 10)}`,
      playerCode: generatePlayerCode(),
      username: 'MisafirEsnaf',
      displayName: 'Misafir Oyuncu',
      email: null,
      provider: 'local',
      isAdmin: false,
      cityPlate: 34,
      district: 'Kadıköy',
      avatarColor: '#0E9F6E',
      outfitStyle: 'Günlük',
      accessory: 'Gözlük',
      funPoints: 0,
      xp: 0,
      level: 1,
      theme: 'light',
      soundEnabled: true,
    },
    cash: 1500000,
    bankBalance: 250000,
    treasuryBalance: 0,
    loans: [],
    homes: [
      {
        id: 'home-init-1',
        catalogId: 'home-studio',
        name: 'Başlangıç Stüdyo Daire',
        category: 'Stüdyo',
        rarity: 'standart',
        cityPlate: 34,
        district: 'Kadıköy',
        areaM2: 42,
        rooms: '1+0',
        buildingAge: 4,
        price: 650000,
        monthlyRent: 14000,
        furnished: true,
        hasGarden: false,
        hasPool: false,
        hasGarage: false,
        rentedOut: false,
      },
    ],
    vehicles: [],
    pets: [],
    businesses: [],
    reservations: [],
    factories: [],
    inventory: [],
    collections: [],
    matchHistory: [],
    achievements: INITIAL_ACHIEVEMENTS.map((a) => ({ ...a })),
    ledger: [
      {
        id: `tx-init-${Date.now()}`,
        date: nowIso,
        kind: 'gelir',
        category: 'Başlangıç Sermayesi',
        description: 'Şehir yaşamı başlangıç sermayesi ve hesap açılışı',
        amount: 1500000,
      },
    ],
    visitedCityPlates: [34],
  };
}

export function loadWorldState(): WorldState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialWorldState();
    const parsed = JSON.parse(raw) as WorldState;
    if (!parsed || parsed.version !== 3 || !parsed.user) return createInitialWorldState();
    return parsed;
  } catch {
    return createInitialWorldState();
  }
}

export function saveWorldState(state: WorldState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function appendLedger(
  state: WorldState,
  kind: WorldLedgerEntry['kind'],
  category: string,
  description: string,
  amount: number
): WorldLedgerEntry[] {
  const entry: WorldLedgerEntry = {
    id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: new Date().toISOString(),
    kind,
    category,
    description,
    amount,
  };
  return [entry, ...state.ledger].slice(0, 120);
}

export function unlockAchievement(state: WorldState, achievementId: string): WorldState {
  const exists = state.achievements.find((a) => a.id === achievementId);
  if (!exists || exists.unlockedAt) return state;
  return {
    ...state,
    achievements: state.achievements.map((a) =>
      a.id === achievementId ? { ...a, unlockedAt: new Date().toISOString() } : a
    ),
  };
}

export function addXp(state: WorldState, gain: number): WorldState {
  const xp = state.user.xp + gain;
  const level = Math.max(1, Math.floor(xp / 250) + 1);
  return { ...state, user: { ...state.user, xp, level } };
}

export function recordMiniGameMatch(
  state: WorldState,
  gameId: MiniGameId,
  mode: WorldMatchResult['mode'],
  result: WorldMatchResult['result'],
  score: number,
  opponentLabel: string,
  funPointsEarned: number,
  verifiedByServer = false
): WorldState {
  // Zero money / gambling payouts — strictly fun points, XP, and cosmetic achievements!
  const match: WorldMatchResult = {
    id: `mt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    gameId,
    mode,
    result,
    score,
    opponentLabel,
    funPointsEarned,
    playedAt: new Date().toISOString(),
    verifiedByServer,
  };
  let next: WorldState = {
    ...state,
    user: { ...state.user, funPoints: state.user.funPoints + funPointsEarned },
    matchHistory: [match, ...state.matchHistory].slice(0, 80),
  };
  next = addXp(next, Math.max(15, Math.round(funPointsEarned * 0.8)));
  if (result === 'win') next = unlockAchievement(next, 'ach-first-win');
  if (gameId === 'satranc' && result === 'win') next = unlockAchievement(next, 'ach-chess');
  if (gameId === 'bowling') next = unlockAchievement(next, 'ach-bowl');
  return next;
}
