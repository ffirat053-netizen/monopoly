export type EsnafAppId =
  // Main 12 home tiles
  | 'hurdalar'
  | 'depo_savaslari'
  | 'tezgah'
  | 'mesajlasma'
  | 'kariyer'
  | 'gorevler'
  | 'is_ilanlari'
  | 'sirketim'
  | 'ciftlik'
  | 'ocakbasi'
  | 'dukkanim'
  | 'magaza'
  // Oyunlar folder
  | 'monopoly'
  | 'yazi_tura'
  | 'zar_tahmini'
  | 'carkifelek'
  // Üretim folder
  | 'bayi'
  | 'sanayi'
  | 'depo'
  | 'ihale'
  | 'arge'
  | 'ekipman'
  // Sosyal folder
  | 'isgram'
  | 'sesli_oda'
  | 'odalar'
  | 'etkinlikler'
  | 'liderler'
  | 'haberler'
  | 'davet_et'
  // Araç & Nakliye folder
  | 'arac_isleri'
  | 'taksi'
  | 'liman'
  | 'piyasa'
  | 'siparisler'
  // Şirket & İş folder
  | 'vergi'
  // Para & Mülk folder
  | 'banka'
  | 'borsa'
  | 'yatirim'
  | 'emlak'
  | 'insaat'
  | 'kira'
  | 'noter'
  | 'kuyumcu'
  // Çarşı folder
  | 'nadir'
  | 'patiler'
  // Suç & Polis folder
  | 'gangster'
  | 'suc'
  | 'polis'
  // Ayarlar folder
  | 'bildirimler'
  | 'ayarlar'
  | 'kilavuz'
  | 'destek'
  | 'sehirlerarasi'
  | 'hayirseverlik';

export type EsnafFolderId =
  | 'uretim'
  | 'sosyal'
  | 'arac_nakliye'
  | 'sirket_is'
  | 'para_mulk'
  | 'carsi'
  | 'suc_polis'
  | 'oyunlar'
  | 'ayarlar';

export type ListingCategory =
  | 'vasita'
  | 'emlak'
  | 'hurda'
  | 'acik_artirma'
  | 'nadir'
  | 'magaza';

export interface MarketListing {
  id: string;
  category: ListingCategory;
  title: string;
  subtitle: string;
  price: number;
  marketValue: number;
  repairCost?: number;
  rentPerMin?: number;
  seller: string;
  location: string;
  image?: string;
  specs?: string;
  isMine?: boolean;
  isAuction?: boolean;
  bidCount?: number;
  favorite?: boolean;
}

export interface OwnedAsset {
  id: string;
  name: string;
  category: ListingCategory | 'altin' | 'pati' | 'ekipman';
  purchasePrice: number;
  value: number;
  rentPerMin?: number;
  restored?: boolean;
  repairCost?: number;
  image?: string;
  boughtAt: number;
}

export interface BusinessBlueprint {
  id: string;
  name: string;
  category: 'Market' | 'Restoran' | 'Fabrika' | 'Sanayi' | 'Depo' | 'Çiftlik' | 'Galeri' | 'Mağaza';
  cost: number;
  baseCapacity: number;
  staffNeed: number;
  dailyExpense: number;
  dailyIncome: number;
  prodDurationSec: number;
  prodReward: number;
  unlockLevel: number;
  desc: string;
  image: string;
}

export interface OwnedBusiness {
  id: string;
  blueprintId: string;
  name: string;
  level: number;
  productionStartedAt: number | null;
  productionReadyAt: number | null;
}

export interface TransactionRecord {
  id: string;
  title: string;
  category: 'Gelir' | 'Gider' | 'Yatırım' | 'Kira' | 'Sipariş' | 'Banka' | 'Oyun' | 'Vergi';
  amount: number; // positive = income, negative = expense
  time: string;
}

export interface PendingRentState {
  amount: number;
  propertyCount: number;
}

export interface PendingOrderState {
  id: string;
  buyer: string;
  product: string;
  quantity: number;
  reward: number;
  note: string;
}

export interface StockItem {
  symbol: string;
  name: string;
  price: number;
  prevPrice: number;
  history: number[];
  shares: number;
  avgCost: number;
}

export interface FarmPlot {
  id: number;
  cropId: string | null;
  plantedAt: number | null;
  readyAt: number | null;
}

export interface QuestItem {
  id: string;
  period: 'Günlük' | 'Haftalık' | 'Aylık';
  title: string;
  desc: string;
  target: number;
  progress: number;
  rewardCash: number;
  rewardXp: number;
  claimed: boolean;
  track: 'trades' | 'harvests' | 'jobs' | 'monopoly' | 'ocakbasi' | 'auctions' | 'orders' | 'rent';
}

export interface AchievementItem {
  id: string;
  title: string;
  desc: string;
  unlocked: boolean;
}

export interface FriendEntry {
  id: string;
  name: string;
  title: string;
  netWorth: number;
  online: boolean;
  giftSent: boolean;
}

export interface ChatMessage {
  id: string;
  user: string;
  avatarColor: string;
  text: string;
  time: string;
  isMine?: boolean;
}

export interface DirectOffer {
  id: string;
  sender: string;
  assetId: string;
  assetName: string;
  offerPrice: number;
  text: string;
  status: 'pending' | 'accepted' | 'rejected';
  time: string;
}

export interface NewsItem {
  id: string;
  headline: string;
  time: string;
  category?: 'Piyasa' | 'Duyuru' | 'Etkinlik' | 'Rekor';
  image?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  incomePerMin: number;
  salaryPerDay: number;
  hired: boolean;
  cost: number;
}

export interface SocialPost {
  id: string;
  user: string;
  caption: string;
  likes: number;
  liked?: boolean;
  image?: string;
  time: string;
}

export interface NotificationItem {
  id: string;
  text: string;
  time: string;
  read: boolean;
}

export interface EsnafState {
  theme: 'dark' | 'light';
  playerName: string;
  cash: number;
  bankDeposit: number;
  bankDebt: number;
  loanInstallment: number;
  pendingTax: number;
  goldGrams: number;
  goldPrice: number;
  xp: number;
  level: number;
  seasonXp: number;
  seasonClaimedTiers: number[];
  dailyStreak: number;
  dailyClaimedAt: number;
  reputation: number;
  shopStock: number;
  shopCashbox: number;
  shopMargin: number;
  shopLevel: number;
  companyLevel: number;
  factoryLevel: number;
  warehouseLevel: number;
  rdLevel: number;
  heat: number;
  pendingRent: PendingRentState;
  pendingOrder: PendingOrderState | null;
  upgrades: string[];
  assets: OwnedAsset[];
  businesses: OwnedBusiness[];
  transactions: TransactionRecord[];
  listings: MarketListing[];
  stocks: StockItem[];
  farmPlots: FarmPlot[];
  quests: QuestItem[];
  achievements: AchievementItem[];
  friends: FriendEntry[];
  staff: StaffMember[];
  chat: ChatMessage[];
  offers: DirectOffer[];
  news: NewsItem[];
  posts: SocialPost[];
  notifications: NotificationItem[];
  stats: {
    trades: number;
    harvests: number;
    jobs: number;
    monopoly: number;
    ocakbasi: number;
    auctions: number;
    orders: number;
    rent: number;
  };
  lastIncomeTick: number;
  lastJobAt: number;
  lastSpinAt: number;
  lastDailyBonusAt: number;
  snowEnabled: boolean;
  // Global Business & Life Simulator extensions (backward-compatible)
  currentCityId: string;
  corporateCash: number;
  companyName: string;
  companyHqCityId: string;
  companySector: string;
  activePolicyId: string | null;
  activeShipments: GlobalShipment[];
  playerListings: PlayerTradeListing[];
  retailShelves: RetailShelfItem[];
  rentedVehicleIds: string[];
  // Türkiye 81 İl Sistemi (player-owned data separated from province catalog)
  homeProvincePlate: number | null;
  homeDistrict: string;
  activeProvincePlate: number;
  branches: ProvinceBranch[];
  // V2 Expansion: Pets, Collections, Property Upgrades, Garage & Wholesale Supplier
  ownedPets: OwnedPet[];
  ownedCollections: OwnedCollectionItem[];
  propertyUpgrades: Record<string, PropertyUpgradeState>;
  vehicleGarageState: Record<string, VehicleGarageState>;
  activeSupplierId: string;
  marketSalesReport: {
    unitsSold: number;
    revenue: number;
    profit: number;
    lastProduct: string;
  };
}

export interface OwnedPet {
  id: string;
  catalogId: string;
  name: string;
  species: string;
  breed: string;
  category: string;
  rarity: string;
  health: number; // 0-100
  happiness: number; // 0-100
  hunger: number; // 0-100 (100 = tok)
  habitatUpgraded: boolean;
  collectionValue: number;
  purchasePrice: number;
  adoptedAt: number;
  lastCareAt: number;
}

export interface OwnedCollectionItem {
  id: string;
  catalogId: string;
  store: string;
  brand: string;
  name: string;
  rarity: string;
  purchasePrice: number;
  collectionValue: number;
  passivePrestigePerMin: number;
  certificateNo: string;
  boughtAt: number;
}

export interface PropertyUpgradeState {
  renovated: boolean;
  decorated: boolean;
  rentedOut: boolean;
}

export interface VehicleGarageState {
  fuelPct: number;
  healthPct: number;
  km: number;
  insured: boolean;
  lastServiceAt: number;
}

export interface ProvinceBranch {
  id: string;
  provincePlate: number;
  provinceName: string;
  district: string;
  zoneType: 'Market' | 'Fabrika' | 'Galeri' | 'Depo' | 'Gayrimenkul';
  level: number;
  costPaid: number;
  incomePerMin: number;
  openedAt: number;
}

export type ShippingMode = 'road' | 'sea' | 'rail' | 'air';

export interface GlobalShipment {
  id: string;
  originCityId: string;
  originName: string;
  destCityId: string;
  destName: string;
  mode: ShippingMode;
  vehicleLabel: string;
  cargoName: string;
  quantity: number;
  distanceKm: number;
  baseCost: number;
  customsCost: number;
  taxCost: number;
  insuranceCost: number;
  insured: boolean;
  expectedReward: number;
  riskPct: number;
  startedAt: number;
  arriveAt: number;
  status: 'in_transit' | 'arrived' | 'collected';
}

export interface PlayerTradeListing {
  id: string;
  seller: string;
  brand: string;
  productName: string;
  category: string;
  quantity: number;
  unitPrice: number;
  baseSimPrice: number;
  cityId: string;
  isMine: boolean;
  listingType: 'wholesale' | 'retail' | 'auction';
  createdAt: string;
}

export interface RetailShelfItem {
  id: string;
  productId: string;
  brand: string;
  name: string;
  category: string;
  costPrice: number;
  shelfPrice: number;
  stock: number;
  soldTotal: number;
  campaignPct: number;
  image: string;
}


