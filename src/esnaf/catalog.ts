import {
  AchievementItem,
  BusinessBlueprint,
  EsnafAppId,
  EsnafFolderId,
  FriendEntry,
  MarketListing,
  QuestItem,
  StaffMember,
  StockItem,
} from './types';

export const ESNAF_ASSETS = {
  heroBanner: '/src/assets/images/esnaf_premium_hero_1798013301767.jpg',
  businessComplex: '/src/assets/images/esnaf_business_complex_1798013302569.jpg',
  luxuryCar: '/src/assets/images/esnaf_luxury_car_1798013303294.jpg',
  villa: '/src/assets/images/esnaf_penthouse_villa_1798013302882.jpg',
  classicCar: '/src/assets/images/esnaf_classic_car_1798012499322.jpg',
  farm: '/src/assets/images/esnaf_farm_icon_1798012500987.jpg',
  shopFront: '/src/assets/images/esnaf_business_complex_1798013302569.jpg',
  supercar: '/src/assets/images/esnaf_luxury_car_1798013303294.jpg',
} as const;

export interface AppDef {
  id: EsnafAppId;
  label: string;
  sublabel?: string;
  accent: string;
  bg: string;
  keywords?: string;
}

export interface FolderDef {
  id: EsnafFolderId;
  label: string;
  desc: string;
  apps: EsnafAppId[];
}

export const MAIN_HOME_APPS: EsnafAppId[] = [
  'hurdalar',
  'depo_savaslari',
  'tezgah',
  'mesajlasma',
  'kariyer',
  'gorevler',
  'is_ilanlari',
  'sirketim',
  'ciftlik',
  'ocakbasi',
  'dukkanim',
  'magaza',
];

export const ESNAF_APPS: Record<EsnafAppId, AppDef> = {
  hurdalar: { id: 'hurdalar', label: 'Hurdalar', accent: '#D5AD63', bg: '#2B2418', keywords: 'proje klasik araç tamir sanayi' },
  depo_savaslari: { id: 'depo_savaslari', label: 'Depo Savaşları', accent: '#60A5FA', bg: '#162742', keywords: 'konteyner ihale açık artırma' },
  tezgah: { id: 'tezgah', label: 'Villa & Araba', sublabel: 'Tezgâh', accent: '#D5AD63', bg: '#2E2614', keywords: 'pazar ilan araç emlak galeri' },
  mesajlasma: { id: 'mesajlasma', label: 'Mesajlaşma', accent: '#0D9972', bg: '#112E28', keywords: 'teklif özel mesaj sohbet arkadaş' },
  kariyer: { id: 'kariyer', label: 'Kariyer', accent: '#D5AD63', bg: '#2A2319', keywords: 'seviye xp unvan sezon pass başarım' },
  gorevler: { id: 'gorevler', label: 'Görevler', accent: '#F59E0B', bg: '#2D2114', keywords: 'günlük haftalık aylık ödül' },
  is_ilanlari: { id: 'is_ilanlari', label: 'İş İlanları', accent: '#94A3B8', bg: '#1E2A3B', keywords: 'kurye nakliye iş ek gelir' },
  sirketim: { id: 'sirketim', label: 'Şirketim', accent: '#38BDF8', bg: '#13283F', keywords: 'holding işletme üretim personel fabrika' },
  ciftlik: { id: 'ciftlik', label: 'Çiftlik', accent: '#0D9972', bg: '#132C24', keywords: 'tarım çay fındık hasat ekim' },
  ocakbasi: { id: 'ocakbasi', label: 'Ocakbaşı & Market', accent: '#F87171', bg: '#2E1A1E', keywords: 'restoran yemek köfte pide servis' },
  dukkanim: { id: 'dukkanim', label: 'Dükkânım', accent: '#D5AD63', bg: '#292217', keywords: 'kasa raf stok kar marjı' },
  magaza: { id: 'magaza', label: 'Mağaza', accent: '#FB7185', bg: '#2E1824', keywords: 'geliştirme yükseltme bonus vitrin' },

  // Oyunlar folder
  monopoly: { id: 'monopoly', label: 'Monopoly', sublabel: 'Karadeniz', accent: '#ED1B24', bg: '#CDE6D0', keywords: 'oyun tahta zar online arkadaş' },
  yazi_tura: { id: 'yazi_tura', label: 'Yazı Tura', accent: '#D5AD63', bg: '#2D2514', keywords: 'mini oyun yarışma bahis' },
  zar_tahmini: { id: 'zar_tahmini', label: 'Zar Oyunu', accent: '#60A5FA', bg: '#162742', keywords: 'mini oyun şans' },
  carkifelek: { id: 'carkifelek', label: 'Şans Çarkı', accent: '#C084FC', bg: '#25193B', keywords: 'çark ödül turnuva' },

  // Üretim
  bayi: { id: 'bayi', label: 'Bayi', accent: '#38BDF8', bg: '#18293D', keywords: 'üretim satış galeri' },
  sanayi: { id: 'sanayi', label: 'Sanayi', accent: '#94A3B8', bg: '#1F2A38', keywords: 'fabrika üretim tesis' },
  depo: { id: 'depo', label: 'Depo', accent: '#F59E0B', bg: '#2B2014', keywords: 'lojistik stok depolama' },
  ihale: { id: 'ihale', label: 'İhale', accent: '#0D9972', bg: '#132C25', keywords: 'teklif kamu sözleşme' },
  arge: { id: 'arge', label: 'AR-GE', accent: '#34D399', bg: '#102A26', keywords: 'teknoloji araştırma geliştirme' },
  ekipman: { id: 'ekipman', label: 'Ekipman', accent: '#D5AD63', bg: '#292214', keywords: 'makine araç gereç' },

  // Sosyal
  isgram: { id: 'isgram', label: 'Sosyal Akış', accent: '#E2E8F0', bg: '#1F2937', keywords: 'instagram paylaşım beğeni' },
  sesli_oda: { id: 'sesli_oda', label: 'Sesli Oda', accent: '#34D399', bg: '#142925', keywords: 'sohbet mikrofon oda' },
  odalar: { id: 'odalar', label: 'Odalar', accent: '#D5AD63', bg: '#282115', keywords: 'ticaret kulüp grup' },
  etkinlikler: { id: 'etkinlikler', label: 'Etkinlikler', accent: '#F59E0B', bg: '#2C2113', keywords: 'takvim sezon yarışma turnuva' },
  liderler: { id: 'liderler', label: 'Liderler', accent: '#D5AD63', bg: '#2D2513', keywords: 'sıralama zenginler en iyi' },
  haberler: { id: 'haberler', label: 'Haberler', accent: '#93C5FD', bg: '#17253D', keywords: 'duyuru piyasa ekonomi' },
  davet_et: { id: 'davet_et', label: 'Davet Et', accent: '#FB7185', bg: '#2C1822', keywords: 'arkadaş referans paylaş' },

  // Araç & Nakliye
  arac_isleri: { id: 'arac_isleri', label: 'Araç İşleri', accent: '#94A3B8', bg: '#1E293B', keywords: 'servis ekspertiz bakım' },
  taksi: { id: 'taksi', label: 'Taksi', accent: '#FACC15', bg: '#2E2712', keywords: 'yolcu taşıma ulaşım' },
  liman: { id: 'liman', label: 'Liman', accent: '#38BDF8', bg: '#12283C', keywords: 'kargo gemi ihracat' },
  piyasa: { id: 'piyasa', label: 'Piyasa', accent: '#0D9972', bg: '#122C28', keywords: 'fiyat takip analiz' },
  siparisler: { id: 'siparisler', label: 'Siparişler', accent: '#FB923C', bg: '#2C1E14', keywords: 'teslimat kargo' },

  // Şirket & İş
  vergi: { id: 'vergi', label: 'Vergi', accent: '#D5AD63', bg: '#2A2215', keywords: 'maliye borç ödeme' },

  // Para & Mülk
  banka: { id: 'banka', label: 'Banka', accent: '#60A5FA', bg: '#15253F', keywords: 'hesap kredi faiz transfer geçmiş' },
  borsa: { id: 'borsa', label: 'Borsa', accent: '#0D9972', bg: '#112B25', keywords: 'hisse yatırım grafik' },
  yatirim: { id: 'yatirim', label: 'Yatırım', accent: '#34D399', bg: '#122A22', keywords: 'fon getiri portföy' },
  emlak: { id: 'emlak', label: 'Gayrimenkul', accent: '#D5AD63', bg: '#2A2214', keywords: 'villa daire rezidans arsa' },
  insaat: { id: 'insaat', label: 'İnşaat', accent: '#FBBF24', bg: '#2B2212', keywords: 'proje şantiye bina' },
  kira: { id: 'kira', label: 'Kiralık Mülk', accent: '#FB923C', bg: '#2A1D14', keywords: 'kira geliri kiracı' },
  noter: { id: 'noter', label: 'Noter', accent: '#F87171', bg: '#2B181A', keywords: 'tapu devir sözleşme' },
  kuyumcu: { id: 'kuyumcu', label: 'Kuyumcu', accent: '#D5AD63', bg: '#2D2411', keywords: 'altın gram yatırım' },

  // Çarşı
  nadir: { id: 'nadir', label: 'Nadir', accent: '#C084FC', bg: '#24183B', keywords: 'koleksiyon özel sınırlı' },
  patiler: { id: 'patiler', label: 'Patiler', accent: '#F59E0B', bg: '#2A2013', keywords: 'evcil dost maskot' },

  // Suç & Polis
  gangster: { id: 'gangster', label: 'Kurgusal Görev', accent: '#A1A1AA', bg: '#1E2028', keywords: 'risk yüksek kazanç' },
  suc: { id: 'suc', label: 'Yeraltı Piyasası', accent: '#F87171', bg: '#26181A', keywords: 'riskli operasyon' },
  polis: { id: 'polis', label: 'Güvenlik & Polis', accent: '#60A5FA', bg: '#142440', keywords: 'denetim sicil ceza' },

  // Ayarlar
  bildirimler: { id: 'bildirimler', label: 'Bildirimler', accent: '#D5AD63', bg: '#2A2214', keywords: 'uyarı duyuru' },
  ayarlar: { id: 'ayarlar', label: 'Ayarlar', accent: '#94A3B8', bg: '#1E2A3A', keywords: 'tema koyu açık hesap yönetici' },
  kilavuz: { id: 'kilavuz', label: 'Kılavuz', accent: '#FB923C', bg: '#2A1D14', keywords: 'yardım rehber nasıl oynanır' },
  destek: { id: 'destek', label: 'Destek Hattı', accent: '#60A5FA', bg: '#152742', keywords: 'iletişim sorun' },
  sehirlerarasi: { id: 'sehirlerarasi', label: 'Şehirlerarası', accent: '#38BDF8', bg: '#142840', keywords: 'ticaret sevkiyat' },
  hayirseverlik: { id: 'hayirseverlik', label: 'Hayırseverlik', accent: '#F472B6', bg: '#2B1726', keywords: 'bağış itibar sosyal' },
};

export const ESNAF_FOLDERS: FolderDef[] = [
  { id: 'uretim', label: 'Üretim', desc: 'Sanayi, bayi, ihale ve üretim hatları', apps: ['bayi', 'sanayi', 'depo', 'ihale', 'arge', 'ekipman'] },
  { id: 'sosyal', label: 'Sosyal', desc: 'Akış, sesli oda, liderler ve arkadaşlar', apps: ['isgram', 'sesli_oda', 'odalar', 'etkinlikler', 'liderler', 'haberler', 'davet_et'] },
  { id: 'arac_nakliye', label: 'Araç & Nakliye', desc: 'Taksi, liman, filo ve sipariş lojistiği', apps: ['arac_isleri', 'taksi', 'liman', 'piyasa', 'siparisler'] },
  { id: 'sirket_is', label: 'Şirket & İş', desc: 'İşletme yönetimi, personel ve vergi', apps: ['sirketim', 'vergi', 'dukkanim'] },
  { id: 'para_mulk', label: 'Para & Mülk', desc: 'Banka, borsa, altın ve gayrimenkul', apps: ['banka', 'borsa', 'emlak', 'kira', 'yatirim', 'insaat', 'noter', 'kuyumcu'] },
  { id: 'carsi', label: 'Çarşı', desc: 'Pazar, nadir ürünler ve açık artırma', apps: ['tezgah', 'nadir', 'patiler'] },
  { id: 'suc_polis', label: 'Suç & Polis', desc: 'Kurgusal görevler ve güvenlik denetimleri', apps: ['gangster', 'suc', 'polis'] },
  { id: 'oyunlar', label: 'Oyunlar', desc: 'Karadeniz Monopoly, mini oyunlar ve çark', apps: ['monopoly', 'yazi_tura', 'zar_tahmini', 'carkifelek'] },
  { id: 'ayarlar', label: 'Ayarlar', desc: 'Tema, hesap, yönetici paneli ve destek', apps: ['bildirimler', 'ayarlar', 'kilavuz', 'destek', 'sehirlerarasi', 'hayirseverlik'] },
];

export const BUSINESS_CATALOG: BusinessBlueprint[] = [
  {
    id: 'biz-market',
    name: 'Zincir Süpermarket',
    category: 'Market',
    cost: 120000,
    baseCapacity: 40,
    staffNeed: 3,
    dailyExpense: 4200,
    dailyIncome: 19500,
    prodDurationSec: 18,
    prodReward: 8500,
    unlockLevel: 1,
    desc: 'Günlük gıda ve temel ihtiyaç satışı yapan yüksek cirolu şube.',
    image: ESNAF_ASSETS.businessComplex,
  },
  {
    id: 'biz-restoran',
    name: 'Boğaz Ocakbaşı Restoran',
    category: 'Restoran',
    cost: 240000,
    baseCapacity: 65,
    staffNeed: 6,
    dailyExpense: 8500,
    dailyIncome: 38000,
    prodDurationSec: 22,
    prodReward: 16500,
    unlockLevel: 1,
    desc: 'Akşam servisi ve özel rezervasyonlarla yüksek marjlı işletme.',
    image: ESNAF_ASSETS.heroBanner,
  },
  {
    id: 'biz-depo',
    name: 'Akıllı Lojistik Depo',
    category: 'Depo',
    cost: 360000,
    baseCapacity: 120,
    staffNeed: 5,
    dailyExpense: 11000,
    dailyIncome: 52000,
    prodDurationSec: 26,
    prodReward: 24000,
    unlockLevel: 2,
    desc: 'E-ticaret dağıtımı ve soğuk zincir depolama tesisi.',
    image: ESNAF_ASSETS.businessComplex,
  },
  {
    id: 'biz-ciftlik',
    name: 'Organik Yayla Çiftliği',
    category: 'Çiftlik',
    cost: 180000,
    baseCapacity: 80,
    staffNeed: 4,
    dailyExpense: 5500,
    dailyIncome: 28000,
    prodDurationSec: 20,
    prodReward: 13500,
    unlockLevel: 1,
    desc: 'Çay, fındık ve organik süt ürünleri üreten modern tesis.',
    image: ESNAF_ASSETS.farm,
  },
  {
    id: 'biz-galeri',
    name: 'Prestij Oto Galeri',
    category: 'Galeri',
    cost: 580000,
    baseCapacity: 24,
    staffNeed: 4,
    dailyExpense: 18000,
    dailyIncome: 82000,
    prodDurationSec: 30,
    prodReward: 39000,
    unlockLevel: 3,
    desc: 'Lüks coupe ve SUV araç alım-satım merkezi.',
    image: ESNAF_ASSETS.luxuryCar,
  },
  {
    id: 'biz-fabrika',
    name: 'Paketleme & Üretim Fabrikası',
    category: 'Fabrika',
    cost: 920000,
    baseCapacity: 300,
    staffNeed: 12,
    dailyExpense: 28000,
    dailyIncome: 135000,
    prodDurationSec: 35,
    prodReward: 68000,
    unlockLevel: 4,
    desc: 'Otomasyonlu bantlarla toplu üretim ve ihracat fabrikası.',
    image: ESNAF_ASSETS.businessComplex,
  },
  {
    id: 'biz-sanayi',
    name: 'Ağır Sanayi Tesisi',
    category: 'Sanayi',
    cost: 1650000,
    baseCapacity: 500,
    staffNeed: 20,
    dailyExpense: 46000,
    dailyIncome: 220000,
    prodDurationSec: 40,
    prodReward: 115000,
    unlockLevel: 5,
    desc: 'Bölgesel çelik ve yedek parça üreten dev sanayi kompleksi.',
    image: ESNAF_ASSETS.heroBanner,
  },
  {
    id: 'biz-magaza',
    name: 'Lüks AVM Mağazası',
    category: 'Mağaza',
    cost: 440000,
    baseCapacity: 90,
    staffNeed: 6,
    dailyExpense: 14500,
    dailyIncome: 64000,
    prodDurationSec: 25,
    prodReward: 31000,
    unlockLevel: 2,
    desc: 'Yüksek yaya trafiğine sahip prestijli perakende mağazası.',
    image: ESNAF_ASSETS.villa,
  },
];

export const DAILY_REWARDS = [
  { day: 1, cash: 15000, xp: 30, label: 'Gün 1' },
  { day: 2, cash: 25000, xp: 45, label: 'Gün 2' },
  { day: 3, cash: 40000, xp: 60, label: 'Gün 3' },
  { day: 4, cash: 60000, xp: 80, label: 'Gün 4' },
  { day: 5, cash: 85000, xp: 100, label: 'Gün 5' },
  { day: 6, cash: 120000, xp: 125, label: 'Gün 6' },
  { day: 7, cash: 220000, xp: 200, label: 'Büyük Ödül' },
];

export const SEASON_TIERS = [
  { tier: 1, reqXp: 100, rewardCash: 35000, label: 'Başlangıç Paketi' },
  { tier: 2, reqXp: 250, rewardCash: 65000, label: 'Altın Kasası' },
  { tier: 3, reqXp: 450, rewardCash: 110000, label: 'VIP Komisyon' },
  { tier: 4, reqXp: 700, rewardCash: 185000, label: 'Holding Primi' },
  { tier: 5, reqXp: 1000, rewardCash: 320000, label: 'Sezon Şampiyonu' },
];

export const EVENTS_CALENDAR = [
  { id: 'ev-1', title: 'Kış Emlak Fuarı', date: '23–28 Aralık', bonus: 'Emlak kira gelirlerinde +%25', active: true },
  { id: 'ev-2', title: 'Karadeniz Monopoly Turnuvası', date: 'Her Hafta Sonu', bonus: 'Maç ödülü +50.000 ₺', active: true },
  { id: 'ev-3', title: 'Sanayi & Hurda İhalesi', date: 'Pazartesi – Çarşamba', bonus: 'Tamir masraflarında -%15', active: false },
  { id: 'ev-4', title: 'Borsa Zirve Haftası', date: '1–5 Ocak', bonus: 'Hisse temettü ödülü ×2', active: false },
];

export const FARM_CROPS = [
  { id: 'cay', name: 'Rize Çayı', cost: 1500, value: 4200, growSec: 12 },
  { id: 'findik', name: 'Ordu Fındığı', cost: 3500, value: 9200, growSec: 20 },
  { id: 'misir', name: 'Karadeniz Mısırı', cost: 800, value: 2200, growSec: 8 },
  { id: 'domates', name: 'Sera Domatesi', cost: 2200, value: 5800, growSec: 15 },
];

export const SHOP_UPGRADES = [
  { id: 'shop_boost', name: 'Vitrin Yenileme', desc: 'Dükkân satış gelirini +%35 artırır.', cost: 45000 },
  { id: 'fast_farm', name: 'Damla Sulama', desc: 'Çiftlik ekinleri %40 daha hızlı olgunlaşır.', cost: 38000 },
  { id: 'auto_repair', name: 'Profesyonel Lift', desc: 'Hurda tamir ücretlerini %25 düşürür.', cost: 60000 },
  { id: 'lucky_dice', name: 'Şanslı Esnaf Rozeti', desc: 'Mini oyun ödüllerine +%15 bonus ekler.', cost: 75000 },
  { id: 'rent_manager', name: 'Emlak Yöneticisi', desc: 'Kira birikim hızını +%30 artırır.', cost: 95000 },
];

export const OCAKBASI_MENU = [
  { id: 'kofte', name: 'Akçaabat Köfte', earn: 2450, cost: 550 },
  { id: 'pide', name: 'Trabzon Pidesi', earn: 3200, cost: 750 },
  { id: 'hamsi', name: 'Hamsi Tava', earn: 2750, cost: 600 },
  { id: 'cay_tabagi', name: 'Semaver Çay & Simit', earn: 1350, cost: 220 },
];

export const GIG_JOBS = [
  { id: 'kurye', name: 'Şehir İçi Ekspres Kurye', earn: 4200, xp: 20 },
  { id: 'nakliye', name: 'Fındık & Çay Sevkiyatı', earn: 8500, xp: 32 },
  { id: 'eksper', name: 'Araç Ekspertiz Raporu', earn: 15000, xp: 48 },
  { id: 'danisman', name: 'Ticari Mülk Danışmanlığı', earn: 26000, xp: 70 },
];

export const CAREER_TITLES = [
  'Çırak',
  'Kalfa',
  'Mahalle Esnafı',
  'Tüccar',
  'Galeri Sahibi',
  'Arsa Kralı',
  'Sanayici',
  'Holding Başkanı',
  'Şehir Baronu',
  'Efsane Patron',
];

export const STORAGE_UNITS = [
  { id: 'u1', name: 'Liman Konteyneri #14', basePrice: 18000, minValue: 9000, maxValue: 62000, hint: 'Ahşap kasalar ve elektronik kutular görünüyor.' },
  { id: 'u2', name: 'Eski Galeri Deposu', basePrice: 45000, minValue: 25000, maxValue: 148000, hint: 'Klasik araç parçaları ve jant takımları mevcut.' },
  { id: 'u3', name: 'Antikacı Çatı Katı', basePrice: 95000, minValue: 48000, maxValue: 285000, hint: 'Gümüş takımlar, tablolar ve kilitli sandık!' },
];

export const INITIAL_STOCKS: StockItem[] = [
  { symbol: 'KARCY', name: 'Karadeniz Çay A.Ş.', price: 142, prevPrice: 138, history: [128, 132, 135, 131, 138, 142], shares: 0, avgCost: 0 },
  { symbol: 'FNDS', name: 'Fındık Tarım Holding', price: 286, prevPrice: 291, history: [275, 282, 294, 290, 291, 286], shares: 0, avgCost: 0 },
  { symbol: 'TRBZ', name: 'Trabzon Liman Lojistik', price: 418, prevPrice: 405, history: [390, 398, 402, 410, 405, 418], shares: 0, avgCost: 0 },
  { symbol: 'BOZT', name: 'Boztepe Enerji', price: 96, prevPrice: 99, history: [104, 102, 98, 101, 99, 96], shares: 0, avgCost: 0 },
  { symbol: 'YAYLA', name: 'Yayla Turizm', price: 520, prevPrice: 505, history: [480, 492, 500, 495, 505, 520], shares: 0, avgCost: 0 },
  { symbol: 'ARSV', name: 'Kıyı Gayrimenkul GYO', price: 215, prevPrice: 212, history: [204, 208, 211, 210, 212, 215], shares: 0, avgCost: 0 },
];

export const INITIAL_LISTINGS: MarketListing[] = [
  {
    id: 'l-1',
    category: 'hurda',
    title: '1994 Klasik Sedan (Hasarlı)',
    subtitle: 'Kaporta ve motor bakımı istiyor, toplayınca yüksek kâr bırakır.',
    specs: 'Proje · Otomobil · 1.6 Benzin',
    price: 42000,
    marketValue: 96000,
    repairCost: 18000,
    seller: 'Usta Hasan',
    location: 'Sanayi Sitesi',
    image: ESNAF_ASSETS.classicCar,
  },
  {
    id: 'l-2',
    category: 'hurda',
    title: '1998 Ticari Panelvan (Proje)',
    subtitle: 'Nakliye işleri için ideal, ufak boya masrafı var.',
    specs: 'Ticari · Manuel · 2.4 Dizel',
    price: 68000,
    marketValue: 138000,
    repairCost: 24000,
    seller: 'Karadeniz Oto',
    location: 'Samsun',
    image: ESNAF_ASSETS.classicCar,
  },
  {
    id: 'l-3',
    category: 'vasita',
    title: 'Zümrüt Grand Tourer V8 Coupe',
    subtitle: 'Ekspertiz temiz, özel showroom aracı.',
    specs: 'Otomobil · 520 HP · 2026',
    price: 680000,
    marketValue: 745000,
    seller: 'altnts_grup',
    location: 'Trabzon',
    image: ESNAF_ASSETS.luxuryCar,
  },
  {
    id: 'l-4',
    category: 'vasita',
    title: 'Siyah Zırhlı Executive SUV 4x4',
    subtitle: 'Şehir prestiji ve uzun yol konforu bir arada.',
    specs: 'SUV · 4x4 · 2026',
    price: 420000,
    marketValue: 465000,
    seller: 'camolukoto',
    location: 'Rize',
    image: ESNAF_ASSETS.heroBanner,
  },
  {
    id: 'l-5',
    category: 'emlak',
    title: 'Sonsuzluk Havuzlu Sahil Villası',
    subtitle: 'Yüksek kira getirili, panoramik deniz manzaralı.',
    specs: 'Villa · 6+2 · 540 m²',
    price: 1250000,
    marketValue: 1420000,
    rentPerMin: 24000,
    seller: 'kadirtr54',
    location: 'Sahil Yolu',
    image: ESNAF_ASSETS.villa,
  },
  {
    id: 'l-6',
    category: 'emlak',
    title: 'Merkez Köşe Ticari Rezidans',
    subtitle: 'Kurumsal kiracısı hazır, risksiz kira getirisi.',
    specs: 'Rezidans · 3+1 · 185 m²',
    price: 185000,
    marketValue: 220000,
    rentPerMin: 4200,
    seller: 'emlakci_ali',
    location: 'Atakum',
    image: ESNAF_ASSETS.businessComplex,
  },
  {
    id: 'l-7',
    category: 'acik_artirma',
    title: 'İhale: Boğaz Cam Penthouse',
    subtitle: 'Başlangıç fiyatının altında nadir fırsat!',
    specs: 'Açık Artırma · 4+2',
    price: 340000,
    marketValue: 540000,
    rentPerMin: 8200,
    seller: 'Belediye İhale',
    location: 'Ordu',
    image: ESNAF_ASSETS.villa,
    isAuction: true,
    bidCount: 14,
  },
  {
    id: 'l-8',
    category: 'nadir',
    title: 'Koleksiyon GT Limited Edition',
    subtitle: 'Şehirde yalnızca 1 adet bulunan özel seri.',
    specs: 'Özel Seri · V12 · 2027',
    price: 1850000,
    marketValue: 2250000,
    seller: 'sametbey',
    location: 'Özel Garaj',
    image: ESNAF_ASSETS.luxuryCar,
  },
  {
    id: 'l-9',
    category: 'magaza',
    title: 'Ana Cadde Köşe Ticaret Kompleksi',
    subtitle: 'İşlek konum, hazır müşteri kitlesi.',
    specs: 'İş Yeri · 2 Katlı',
    price: 295000,
    marketValue: 350000,
    rentPerMin: 6800,
    seller: 'esnafbirligi',
    location: 'Uzun Sokak',
    image: ESNAF_ASSETS.businessComplex,
  },
];

export const INITIAL_STAFF: StaffMember[] = [
  { id: 'st-1', name: 'Kemal Usta', role: 'Kıdemli Satış Sorumlusu', incomePerMin: 2200, salaryPerDay: 900, hired: false, cost: 28000 },
  { id: 'st-2', name: 'Elif Hanım', role: 'Finans & Muhasebe Uzmanı', incomePerMin: 4800, salaryPerDay: 1800, hired: false, cost: 65000 },
  { id: 'st-3', name: 'Murat Bey', role: 'Otomotiv Galeri Müdürü', incomePerMin: 10500, salaryPerDay: 3600, hired: false, cost: 145000 },
  { id: 'st-4', name: 'Deniz Kaptan', role: 'Liman & Lojistik Direktörü', incomePerMin: 19500, salaryPerDay: 6200, hired: false, cost: 280000 },
];

export const INITIAL_QUESTS: QuestItem[] = [
  { id: 'q-1', period: 'Günlük', title: 'Kira Tahsilatı', desc: 'Ana ekrandan 2 kez biriken kirayı topla.', target: 2, progress: 0, rewardCash: 20000, rewardXp: 65, claimed: false, track: 'rent' },
  { id: 'q-2', period: 'Günlük', title: 'Hızlı Teslimat', desc: 'Bekleyen 2 siparişi teslim et.', target: 2, progress: 0, rewardCash: 24000, rewardXp: 70, claimed: false, track: 'orders' },
  { id: 'q-3', period: 'Günlük', title: 'Alın Teri', desc: 'İş İlanları’ndan 3 iş tamamla.', target: 3, progress: 0, rewardCash: 22000, rewardXp: 70, claimed: false, track: 'jobs' },
  { id: 'q-4', period: 'Haftalık', title: 'Usta Tüccar', desc: 'Tezgâh veya Hurdalar’dan 3 alım-satım yap.', target: 3, progress: 0, rewardCash: 45000, rewardXp: 120, claimed: false, track: 'trades' },
  { id: 'q-5', period: 'Haftalık', title: 'Hasat Bereketi', desc: 'Çiftlik’ten 4 ürün hasat et.', target: 4, progress: 0, rewardCash: 32000, rewardXp: 95, claimed: false, track: 'harvests' },
  { id: 'q-6', period: 'Haftalık', title: 'Ocakbaşı Şefi', desc: 'Ocakbaşı’nda 5 sipariş servis et.', target: 5, progress: 0, rewardCash: 28000, rewardXp: 85, claimed: false, track: 'ocakbasi' },
  { id: 'q-7', period: 'Aylık', title: 'Monopoly Şampiyonu', desc: 'Oyunlar > Monopoly’de 1 maç tamamla.', target: 1, progress: 0, rewardCash: 85000, rewardXp: 200, claimed: false, track: 'monopoly' },
  { id: 'q-8', period: 'Aylık', title: 'Depo Avcısı', desc: 'Depo Savaşları’nda 3 depo aç.', target: 3, progress: 0, rewardCash: 65000, rewardXp: 160, claimed: false, track: 'auctions' },
];

export const INITIAL_ACHIEVEMENTS: AchievementItem[] = [
  { id: 'ach-trade', title: 'İlk Anlaşma', desc: 'İlk alım-satım işlemini tamamla.', unlocked: false },
  { id: 'ach-biz', title: 'İşletme Patronu', desc: 'İlk işletmeni satın al ve kur.', unlocked: false },
  { id: 'ach-million', title: 'Milyoner Kulübü', desc: 'Nakit veya varlıklarla 1.000.000 ₺’ye ulaş.', unlocked: false },
  { id: 'ach-monopoly', title: 'Tahta Ustası', desc: 'Karadeniz Monopoly maçını tamamla.', unlocked: false },
];

export const INITIAL_FRIENDS: FriendEntry[] = [
  { id: 'fr-1', name: 'kadirtr54', title: 'Arsa Kralı', netWorth: 4820000, online: true, giftSent: false },
  { id: 'fr-2', name: 'altnts_grup', title: 'Galeri Sahibi', netWorth: 2740000, online: true, giftSent: false },
  { id: 'fr-3', name: 'tunahan_28', title: 'Tüccar', netWorth: 685000, online: false, giftSent: false },
];

export const ORDER_TEMPLATES = [
  { buyer: 'Yalı Restoran Grubu', product: 'Organik Rize Çayı Kasası', quantity: 24, reward: 18500, note: 'Akşam servisi öncesi teslim' },
  { buyer: 'Atakum Gross Market', product: 'Karadeniz Fındık Paketi', quantity: 40, reward: 24000, note: 'Ekspres lojistik öncelikli' },
  { buyer: 'Sahil Boutique Hotel', product: 'Şarküteri & Kahvaltı Seti', quantity: 16, reward: 21500, note: 'Soğuk zincir teslimat' },
  { buyer: 'Boztepe Cafe Zinciri', product: 'Kavrulmuş Çay & Simit', quantity: 50, reward: 16200, note: 'Hızlı teslim bonusu dahil' },
];
