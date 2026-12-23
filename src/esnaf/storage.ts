import {
  ESNAF_ASSETS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_FRIENDS,
  INITIAL_LISTINGS,
  INITIAL_QUESTS,
  INITIAL_STAFF,
  INITIAL_STOCKS,
  ORDER_TEMPLATES,
} from './catalog';
import { EsnafState, PendingOrderState, TransactionRecord } from './types';

export const ESNAF_STORAGE_KEY = 'esnaf_simulator_v2';

export function formatTL(amount: number): string {
  return `${Math.round(amount).toLocaleString('tr-TR')} ₺`;
}

export function nowClock(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function getXpForNextLevel(level: number): number {
  return 100 + level * 75;
}

export function randomPendingOrder(): PendingOrderState {
  const pick = ORDER_TEMPLATES[Math.floor(Math.random() * ORDER_TEMPLATES.length)];
  return {
    id: `ord-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    buyer: pick.buyer,
    product: pick.product,
    quantity: pick.quantity,
    reward: pick.reward,
    note: pick.note,
  };
}

export function recordTx(
  state: EsnafState,
  title: string,
  amount: number,
  category: TransactionRecord['category']
): EsnafState {
  const tx: TransactionRecord = {
    id: `tx-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    title,
    category,
    amount,
    time: nowClock(),
  };
  return { ...state, transactions: [tx, ...state.transactions].slice(0, 40) };
}

export function createInitialEsnafState(): EsnafState {
  const now = Date.now();
  return {
    theme: 'dark',
    playerName: 'Fırat Usta',
    cash: 325000,
    bankDeposit: 85000,
    bankDebt: 0,
    loanInstallment: 0,
    pendingTax: 4500,
    goldGrams: 6,
    goldPrice: 3180,
    xp: 45,
    level: 1,
    seasonXp: 120,
    seasonClaimedTiers: [],
    dailyStreak: 1,
    dailyClaimedAt: 0,
    reputation: 140,
    shopStock: 24,
    shopCashbox: 14800,
    shopMargin: 1.4,
    shopLevel: 1,
    companyLevel: 1,
    factoryLevel: 1,
    warehouseLevel: 1,
    rdLevel: 1,
    heat: 0,
    pendingRent: { amount: 28500, propertyCount: 3 },
    pendingOrder: {
      id: 'ord-init-1',
      buyer: 'Yalı Restoran Grubu',
      product: 'Organik Rize Çayı Kasası',
      quantity: 24,
      reward: 18500,
      note: 'Akşam servisi öncesi teslim',
    },
    upgrades: [],
    assets: [],
    businesses: [
      {
        id: 'ob-init-1',
        blueprintId: 'biz-market',
        name: 'Zincir Süpermarket',
        level: 1,
        productionStartedAt: null,
        productionReadyAt: null,
      },
    ],
    transactions: [
      { id: 'tx-1', title: 'Açılış Sermayesi', category: 'Gelir', amount: 325000, time: '09:00' },
      { id: 'tx-2', title: 'Vadeli Hesap Transferi', category: 'Banka', amount: -85000, time: '09:15' },
      { id: 'tx-3', title: 'Mağaza Kira Tahsilatı', category: 'Kira', amount: 14800, time: '10:05' },
    ],
    listings: INITIAL_LISTINGS.map((l) => ({ ...l })),
    stocks: INITIAL_STOCKS.map((s) => ({ ...s, history: [...s.history] })),
    farmPlots: [
      { id: 0, cropId: 'cay', plantedAt: now - 15000, readyAt: now - 1000 },
      { id: 1, cropId: null, plantedAt: null, readyAt: null },
      { id: 2, cropId: null, plantedAt: null, readyAt: null },
      { id: 3, cropId: null, plantedAt: null, readyAt: null },
      { id: 4, cropId: null, plantedAt: null, readyAt: null },
      { id: 5, cropId: null, plantedAt: null, readyAt: null },
    ],
    quests: INITIAL_QUESTS.map((q) => ({ ...q })),
    achievements: INITIAL_ACHIEVEMENTS.map((a) => ({ ...a })),
    friends: INITIAL_FRIENDS.map((f) => ({ ...f })),
    staff: INITIAL_STAFF.map((s) => ({ ...s })),
    chat: [
      { id: 'c-1', user: '@camolukoto', avatarColor: '#D5AD63', text: 'Yeni Grand Tourer vitrine geldi, tekliflere açığız', time: '10:48' },
      { id: 'c-2', user: '@tunahan_28', avatarColor: '#0D9972', text: 'Oyunlar klasöründe Monopoly lobisi kuruldu, gelen var mı?', time: '10:49' },
      { id: 'c-3', user: '@kadirtr54', avatarColor: '#38BDF8', text: 'Sahil villalarında kira getirisi yükseldi', time: '10:50' },
    ],
    offers: [
      {
        id: 'of-1',
        sender: 'Hakan Galeri',
        assetId: '',
        assetName: 'Dükkân Çay & Fındık Paketi',
        offerPrice: 16500,
        text: 'Selam usta, elindeki toptan ürünleri peşin alırım.',
        status: 'pending',
        time: '10:44',
      },
    ],
    news: [
      {
        id: 'n-1',
        headline: '@sametbey, Limited GT Coupe için yeni teklif rekoru kırdı',
        time: '8 dk önce',
        category: 'Rekor',
        image: ESNAF_ASSETS.luxuryCar,
      },
      {
        id: 'n-2',
        headline: 'Kış Emlak Fuarı başladı: Kira gelirlerinde +%25 bonus aktif',
        time: '45 dk önce',
        category: 'Etkinlik',
        image: ESNAF_ASSETS.villa,
      },
      {
        id: 'n-3',
        headline: 'Ticaret kompleksleri ve süpermarket yatırımları yükselişte',
        time: '2 sa önce',
        category: 'Piyasa',
        image: ESNAF_ASSETS.businessComplex,
      },
    ],
    posts: [
      {
        id: 'p-1',
        user: '@altnts_grup',
        caption: 'Yeni showroom açıldı. Zümrüt Grand Tourer satışta!',
        likes: 184,
        image: ESNAF_ASSETS.luxuryCar,
        time: '1 sa',
      },
      {
        id: 'p-2',
        user: '@kadirtr54',
        caption: 'Sahil hattında yeni sonsuzluk havuzlu villa teslim edildi.',
        likes: 263,
        image: ESNAF_ASSETS.villa,
        time: '4 sa',
      },
    ],
    notifications: [
      { id: 'nt-1', text: 'Kiran birikti: 28.500 ₺ tahsil edilmeyi bekliyor.', time: 'Az önce', read: false },
      { id: 'nt-2', text: 'Siparişin hazır: Organik Rize Çayı Kasası (+18.500 ₺).', time: '2 dk', read: false },
      { id: 'nt-3', text: 'Oyunlar > Monopoly üzerinden +50.000 ₺ ödüllü maça katıl.', time: '6 dk', read: false },
    ],
    stats: {
      trades: 0,
      harvests: 0,
      jobs: 0,
      monopoly: 0,
      ocakbasi: 0,
      auctions: 0,
      orders: 0,
      rent: 0,
    },
    lastIncomeTick: now,
    lastJobAt: 0,
    lastSpinAt: 0,
    lastDailyBonusAt: 0,
    snowEnabled: false,
    currentCityId: 'samsun',
    corporateCash: 120000,
    companyName: 'Fırat Global Ticaret A.Ş.',
    companyHqCityId: 'samsun',
    companySector: 'Perakende & Lojistik',
    activePolicyId: null,
    activeShipments: [],
    playerListings: [
      {
        id: 'pl-seed-1',
        seller: '@bosphorus_trade',
        brand: 'Ülker',
        productName: 'Karma Atıştırmalık Paleti',
        category: 'Atıştırmalık',
        quantity: 20,
        unitPrice: 1420,
        baseSimPrice: 1380,
        cityId: 'istanbul',
        isMine: false,
        listingType: 'wholesale',
        createdAt: '10:12',
      },
      {
        id: 'pl-seed-2',
        seller: '@anatolia_tech',
        brand: 'Samsung',
        productName: 'Galaxy Seri Kutu Lotu',
        category: 'Elektronik',
        quantity: 5,
        unitPrice: 28500,
        baseSimPrice: 27900,
        cityId: 'ankara',
        isMine: false,
        listingType: 'retail',
        createdAt: '10:34',
      },
      {
        id: 'pl-seed-3',
        seller: '@milan_modagrup',
        brand: 'Nike',
        productName: 'Sezonluk Sneaker Lotu',
        category: 'Moda',
        quantity: 12,
        unitPrice: 2980,
        baseSimPrice: 2850,
        cityId: 'izmir',
        isMine: false,
        listingType: 'auction',
        createdAt: '10:41',
      },
    ],
    retailShelves: [],
    rentedVehicleIds: [],
    homeProvincePlate: 55,
    homeDistrict: 'Atakum',
    activeProvincePlate: 55,
    branches: [],
    ownedPets: [],
    ownedCollections: [],
    propertyUpgrades: {},
    vehicleGarageState: {},
    activeSupplierId: 'sup-std',
    marketSalesReport: { unitsSold: 0, revenue: 0, profit: 0, lastProduct: '-' },
  };
}

export function loadEsnafState(): EsnafState {
  try {
    const raw =
      localStorage.getItem(ESNAF_STORAGE_KEY) ??
      localStorage.getItem('esnaf_simulator_v1');
    if (!raw) return createInitialEsnafState();
    const parsed = JSON.parse(raw) as Partial<EsnafState>;
    const base = createInitialEsnafState();
    return {
      ...base,
      ...parsed,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      pendingRent: parsed.pendingRent ?? base.pendingRent,
      pendingOrder: parsed.pendingOrder !== undefined ? parsed.pendingOrder : base.pendingOrder,
      stats: { ...base.stats, ...(parsed.stats ?? {}) },
      assets: Array.isArray(parsed.assets) ? parsed.assets : base.assets,
      businesses: Array.isArray(parsed.businesses) ? parsed.businesses : base.businesses,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : base.transactions,
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : base.achievements,
      friends: Array.isArray(parsed.friends) ? parsed.friends : base.friends,
      listings: Array.isArray(parsed.listings) && parsed.listings.length > 0 ? parsed.listings : base.listings,
      stocks: Array.isArray(parsed.stocks) && parsed.stocks.length > 0 ? parsed.stocks : base.stocks,
      farmPlots: Array.isArray(parsed.farmPlots) && parsed.farmPlots.length === 6 ? parsed.farmPlots : base.farmPlots,
      quests: Array.isArray(parsed.quests) && parsed.quests.length > 0 ? parsed.quests : base.quests,
      staff: Array.isArray(parsed.staff) && parsed.staff.length > 0 ? parsed.staff : base.staff,
      chat: Array.isArray(parsed.chat) ? parsed.chat : base.chat,
      news: Array.isArray(parsed.news) ? parsed.news : base.news,
      offers: Array.isArray(parsed.offers) ? parsed.offers : base.offers,
      posts: Array.isArray(parsed.posts) ? parsed.posts : base.posts,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
      currentCityId: typeof parsed.currentCityId === 'string' ? parsed.currentCityId : base.currentCityId,
      corporateCash: typeof parsed.corporateCash === 'number' ? parsed.corporateCash : base.corporateCash,
      companyName: typeof parsed.companyName === 'string' ? parsed.companyName : base.companyName,
      companyHqCityId: typeof parsed.companyHqCityId === 'string' ? parsed.companyHqCityId : base.companyHqCityId,
      companySector: typeof parsed.companySector === 'string' ? parsed.companySector : base.companySector,
      activePolicyId: parsed.activePolicyId ?? null,
      activeShipments: Array.isArray(parsed.activeShipments) ? parsed.activeShipments : [],
      playerListings: Array.isArray(parsed.playerListings) && parsed.playerListings.length > 0 ? parsed.playerListings : base.playerListings,
      retailShelves: Array.isArray(parsed.retailShelves) ? parsed.retailShelves : [],
      rentedVehicleIds: Array.isArray(parsed.rentedVehicleIds) ? parsed.rentedVehicleIds : [],
      homeProvincePlate:
        typeof parsed.homeProvincePlate === 'number' && parsed.homeProvincePlate >= 1 && parsed.homeProvincePlate <= 81
          ? parsed.homeProvincePlate
          : base.homeProvincePlate,
      homeDistrict: typeof parsed.homeDistrict === 'string' && parsed.homeDistrict ? parsed.homeDistrict : base.homeDistrict,
      activeProvincePlate:
        typeof parsed.activeProvincePlate === 'number' && parsed.activeProvincePlate >= 1 && parsed.activeProvincePlate <= 81
          ? parsed.activeProvincePlate
          : base.activeProvincePlate,
      branches: Array.isArray(parsed.branches) ? parsed.branches : [],
      ownedPets: Array.isArray(parsed.ownedPets) ? parsed.ownedPets : [],
      ownedCollections: Array.isArray(parsed.ownedCollections) ? parsed.ownedCollections : [],
      propertyUpgrades: parsed.propertyUpgrades && typeof parsed.propertyUpgrades === 'object' ? parsed.propertyUpgrades : {},
      vehicleGarageState: parsed.vehicleGarageState && typeof parsed.vehicleGarageState === 'object' ? parsed.vehicleGarageState : {},
      activeSupplierId: typeof parsed.activeSupplierId === 'string' ? parsed.activeSupplierId : 'sup-std',
      marketSalesReport:
        parsed.marketSalesReport && typeof parsed.marketSalesReport === 'object'
          ? parsed.marketSalesReport
          : base.marketSalesReport,
    };
  } catch {
    return createInitialEsnafState();
  }
}

export function saveEsnafState(state: EsnafState): void {
  try {
    localStorage.setItem(ESNAF_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function grantXpAndTrack(
  state: EsnafState,
  xpGain: number,
  track?: keyof EsnafState['stats'],
  inc = 1
): EsnafState {
  let xp = state.xp + xpGain;
  let level = state.level;
  while (xp >= getXpForNextLevel(level)) {
    xp -= getXpForNextLevel(level);
    level += 1;
  }
  const stats = track
    ? { ...state.stats, [track]: (state.stats[track] ?? 0) + inc }
    : state.stats;
  const quests = track
    ? state.quests.map((q) =>
        q.track === track && !q.claimed
          ? { ...q, progress: Math.min(q.target, q.progress + inc) }
          : q
      )
    : state.quests;
  const achievements = state.achievements.map((a) => {
    if (a.unlocked) return a;
    if (a.id === 'ach-trade' && stats.trades >= 1) return { ...a, unlocked: true };
    if (a.id === 'ach-biz' && state.businesses.length >= 1) return { ...a, unlocked: true };
    if (a.id === 'ach-monopoly' && stats.monopoly >= 1) return { ...a, unlocked: true };
    if (a.id === 'ach-million' && state.cash + state.bankDeposit >= 1000000) return { ...a, unlocked: true };
    return a;
  });
  return {
    ...state,
    xp,
    level,
    seasonXp: state.seasonXp + xpGain,
    stats,
    quests,
    achievements,
  };
}

export function pushNews(
  state: EsnafState,
  headline: string,
  image?: string,
  category: 'Piyasa' | 'Duyuru' | 'Etkinlik' | 'Rekor' = 'Piyasa'
): EsnafState {
  const next = [
    { id: `n-${Date.now()}`, headline, time: 'Az önce', image, category },
    ...state.news,
  ].slice(0, 12);
  return { ...state, news: next };
}
