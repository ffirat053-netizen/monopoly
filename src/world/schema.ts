// Normalized schema specification for Esnaf Simülatör Family World V3
// Separate logical tables/collections for atomic server-side economy & multiplayer integrity.

export const SCHEMA_TABLES = [
  'users',
  'cities',
  'businesses',
  'vehicles',
  'homes',
  'pets',
  'products',
  'inventory',
  'orders',
  'reservations',
  'game_rooms',
  'game_moves',
  'match_results',
  'achievements',
  'ledger_entries',
  'friendships',
  'safe_messages',
] as const;

export type SchemaTableName = (typeof SCHEMA_TABLES)[number];

export type WorldTabId =
  | 'sehrim'
  | 'evim'
  | 'araclarim'
  | 'isletmelerim'
  | 'alisveris'
  | 'patiler'
  | 'eglence_merkezi'
  | 'spor_merkezi'
  | 'oyun_salonlari'
  | 'arkadaslarim'
  | 'koleksiyonlarim'
  | 'profilim'
  | 'bankam';

export type MiniGameId =
  | 'tavla'
  | 'okey'
  | 'okey101'
  | 'satranc'
  | 'xox'
  | 'tabu'
  | 'renk_karti'
  | 'bowling'
  | 'bilardo_8'
  | 'bilardo_9';

export type EntertainmentBusinessType =
  | 'bowling_salonu'
  | 'bilardo_salonu'
  | 'okey_tavla_kafe'
  | 'masa_oyunu_kafe'
  | 'aile_oyun_merkezi';

export type StandardBusinessType =
  | 'market'
  | 'kafe'
  | 'pastane'
  | 'restoran'
  | 'cicekci'
  | 'pet_shop'
  | 'oyuncak_magazasi'
  | 'mobilya_magazasi'
  | 'teknoloji_magazasi'
  | 'fabrika'
  | 'otel';

export type WorldBusinessType = EntertainmentBusinessType | StandardBusinessType;

export type RarityTierId =
  | 'standart'
  | 'yaygin'
  | 'nadir'
  | 'cok_nadir'
  | 'epik'
  | 'efsanevi'
  | 'ozel_koleksiyon';

export interface WorldUserProfile {
  id: string;
  playerCode: string;
  username: string;
  displayName: string;
  email: string | null;
  provider: 'local' | 'guest' | 'google' | 'apple';
  isAdmin: boolean;
  cityPlate: number;
  district: string;
  avatarColor: string;
  outfitStyle: string;
  accessory: string;
  funPoints: number;
  xp: number;
  level: number;
  theme: 'light' | 'dark';
  soundEnabled: boolean;
}

export interface WorldLedgerEntry {
  id: string;
  date: string;
  kind: 'gelir' | 'gider' | 'banka' | 'kredi' | 'varlik';
  category: string;
  description: string;
  amount: number;
}

export interface WorldHomeRecord {
  id: string;
  catalogId: string;
  name: string;
  category: string;
  rarity: RarityTierId;
  cityPlate: number;
  district: string;
  areaM2: number;
  rooms: string;
  buildingAge: number;
  price: number;
  monthlyRent: number;
  furnished: boolean;
  hasGarden: boolean;
  hasPool: boolean;
  hasGarage: boolean;
  rentedOut: boolean;
}

export interface WorldVehicleRecord {
  id: string;
  catalogId: string;
  brand: string;
  model: string;
  year: number;
  chassisCode: string;
  category: string;
  rarity: RarityTierId;
  color: string;
  rimStyle: string;
  trimStyle: string;
  price: number;
  healthPct: number;
  fuelPct: number;
  km: number;
}

export interface WorldPetRecord {
  id: string;
  catalogId: string;
  name: string;
  species: string;
  breed: string;
  category: string;
  rarity: RarityTierId;
  happiness: number;
  health: number;
  hunger: number;
  grooming: number;
  hasToy: boolean;
  hasBed: boolean;
  habitatLevel: number;
}

export interface WorldReservation {
  id: string;
  businessId: string;
  guestLabel: string;
  slotTime: string;
  partySize: number;
  fee: number;
  status: 'onayli' | 'tamamlandi';
}

export interface WorldBusinessRecord {
  id: string;
  type: WorldBusinessType;
  isEntertainment: boolean;
  name: string;
  cityPlate: number;
  district: string;
  equipmentLevel: number;
  equipmentLabel: string;
  staffCount: number;
  conditionPct: number; // bakım sistemi
  stockPct: number;
  dailyRevenue: number;
  dailyExpense: number;
  customersServed: number;
  totalEarned: number;
  lastCollectedAt: number;
}

export interface WorldFactoryRecord {
  id: string;
  type: string;
  name: string;
  cityPlate: number;
  rawUnits: number;
  finishedUnits: number;
  machines: number;
  workers: number;
  jobEndsAt: number | null;
  jobUnits: number;
  totalProduced: number;
}

export interface WorldInventoryItem {
  id: string;
  brand: string;
  name: string;
  category: string;
  rarity: RarityTierId;
  quantity: number;
  unitPrice: number;
}

export interface WorldMatchResult {
  id: string;
  gameId: MiniGameId;
  mode: 'offline_ai' | 'local_2p' | 'online_room';
  result: 'win' | 'loss' | 'draw' | 'completed';
  score: number;
  opponentLabel: string;
  funPointsEarned: number;
  playedAt: string;
  verifiedByServer: boolean;
}

export interface WorldAchievement {
  id: string;
  title: string;
  description: string;
  rarity: RarityTierId;
  unlockedAt: string | null;
}

export interface WorldState {
  version: number;
  onboarded: boolean;
  user: WorldUserProfile;
  cash: number;
  bankBalance: number;
  treasuryBalance: number;
  loans: Array<{ id: string; label: string; remaining: number; ratePct: number }>;
  homes: WorldHomeRecord[];
  vehicles: WorldVehicleRecord[];
  pets: WorldPetRecord[];
  businesses: WorldBusinessRecord[];
  reservations: WorldReservation[];
  factories: WorldFactoryRecord[];
  inventory: WorldInventoryItem[];
  collections: string[];
  matchHistory: WorldMatchResult[];
  achievements: WorldAchievement[];
  ledger: WorldLedgerEntry[];
  visitedCityPlates: number[];
}
