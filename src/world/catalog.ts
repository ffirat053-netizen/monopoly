import type {
  MiniGameId,
  RarityTierId,
  WorldAchievement,
  WorldBusinessType,
} from './schema.ts';

export const FAMILY_MEDIA = {
  cityHero: '/src/assets/images/family_city_hero_1798018334791.jpg',
  bakeryCafe: '/src/assets/images/family_bakery_cafe_1798018336661.jpg',
  parkPicnic: '/src/assets/images/family_park_picnic_1798018335784.jpg',
  cozyHome: '/src/assets/images/family_cozy_home_1798018335835.jpg',
  flowerPetShop: '/src/assets/images/family_flower_pet_shop_1798018336893.jpg',
  greenFactory: '/src/assets/images/family_green_factory_1798018336368.jpg',
} as const;

export const RARITY_META: Record<
  RarityTierId,
  { id: RarityTierId; label: string; color: string; softBg: string; points: number; availability: string; order: number }
> = {
  standart: { id: 'standart', label: 'Standart', color: '#475569', softBg: '#F1F5F9', points: 10, availability: 'Her zaman erişilebilir', order: 1 },
  yaygin: { id: 'yaygin', label: 'Yaygın', color: '#0E9F6E', softBg: '#ECFDF5', points: 25, availability: 'Şehir mağazaları', order: 2 },
  nadir: { id: 'nadir', label: 'Nadir', color: '#2563EB', softBg: '#EFF6FF', points: 60, availability: 'Sınırlı seri', order: 3 },
  cok_nadir: { id: 'cok_nadir', label: 'Çok Nadir', color: '#4F46E5', softBg: '#EEF2FF', points: 120, availability: 'Sezonluk koleksiyon', order: 4 },
  epik: { id: 'epik', label: 'Epik', color: '#9333EA', softBg: '#FAF5FF', points: 250, availability: 'Başarım & özel vitrin', order: 5 },
  efsanevi: { id: 'efsanevi', label: 'Efsanevi', color: '#D97706', softBg: '#FFFBEB', points: 500, availability: 'Ustalık ödülü', order: 6 },
  ozel_koleksiyon: { id: 'ozel_koleksiyon', label: 'Özel Koleksiyon', color: '#BE123C', softBg: '#FFF1F2', points: 1000, availability: 'Sınırlı aile arşivi', order: 7 },
};

export const MINI_GAMES_META: Array<{
  id: MiniGameId;
  title: string;
  subtitle: string;
  category: 'Masa Oyunu' | 'Taş Oyunu' | 'Kart & Kelime' | '3D & Fizik Spor';
  playersLabel: string;
  supportsOnline: boolean;
  funPointsWin: number;
  accent: string;
  rulesSummary: string;
}> = [
  {
    id: 'tavla',
    title: 'Tavla',
    subtitle: '24 hane, bar, kırma, toplama ve Mars puanlaması',
    category: 'Masa Oyunu',
    playersLabel: '1–2 Oyuncu / YZ',
    supportsOnline: true,
    funPointsWin: 45,
    accent: '#92400E',
    rulesSummary: '15 beyaz ve 15 siyah pul. Zar atarak ilerleyin, açık pulları kırın, tüm pulları kendi evinize toplayıp önce bitirin.',
  },
  {
    id: 'okey',
    title: 'Klasik Okey',
    subtitle: '106 taş, gösterge, seri ve per kontrolü',
    category: 'Taş Oyunu',
    playersLabel: '4 Oyuncu / YZ',
    supportsOnline: true,
    funPointsWin: 55,
    accent: '#0E9F6E',
    rulesSummary: 'Gösterge taşının bir üstü okeydir. 14 taşı geçerli seri/per veya 7 çift halinde dizip son taşı atarak bitirin.',
  },
  {
    id: 'okey101',
    title: '101 Okey',
    subtitle: '101 puan açılış, 5 çift açma ve taş işleme',
    category: 'Taş Oyunu',
    playersLabel: '4 Oyuncu / YZ',
    supportsOnline: true,
    funPointsWin: 65,
    accent: '#0284C7',
    rulesSummary: 'Elinizi açmak için toplamı en az 101 olan seri/perler veya en az 5 çift gerekir. Açtıktan sonra yere taş işleyebilirsiniz.',
  },
  {
    id: 'satranc',
    title: 'Satranç',
    subtitle: 'Rok, geçerken alma, terfi, şah ve mat kuralları',
    category: 'Masa Oyunu',
    playersLabel: '1–2 Oyuncu / YZ',
    supportsOnline: true,
    funPointsWin: 60,
    accent: '#334155',
    rulesSummary: 'Tam FIDE temel kuralları: rok, geçerken alma, piyon terfisi, pat ve beraberlik kontrolleri ile akıllı rakip.',
  },
  {
    id: 'xox',
    title: 'XOX',
    subtitle: '3x3 hızlı strateji ve üç zorluk seviyesi',
    category: 'Masa Oyunu',
    playersLabel: '1–2 Oyuncu / YZ',
    supportsOnline: true,
    funPointsWin: 20,
    accent: '#2563EB',
    rulesSummary: 'Yatay, dikey veya çapraz üçlü oluşturan kazanır. Minimax algoritmalı yapay zekâ veya arkadaşınızla oynayın.',
  },
  {
    id: 'tabu',
    title: 'Aile Tabu',
    subtitle: '60 çocuk dostu Türkçe kelime, 6 kategori',
    category: 'Kart & Kelime',
    playersLabel: 'Takım Oyunu',
    supportsOnline: true,
    funPointsWin: 35,
    accent: '#7C3AED',
    rulesSummary: 'Yasaklı 5 kelimeyi kullanmadan takım arkadaşlarınıza kelimeyi anlatın. Kendi kartlarınızı da ekleyebilirsiniz.',
  },
  {
    id: 'renk_karti',
    title: 'Renk Kartı',
    subtitle: 'Özgün renk & sayı eşleştirme aile kart oyunu',
    category: 'Kart & Kelime',
    playersLabel: '2–4 Oyuncu / YZ',
    supportsOnline: true,
    funPointsWin: 40,
    accent: '#E11D48',
    rulesSummary: 'Deniz Mavisi, Yaprak Yeşili, Güneş Sarısı ve Mercan Kırmızısı kartları eşleştirin. Özel aksiyon kartlarıyla elinizi ilk siz bitirin.',
  },
  {
    id: 'bowling',
    title: '3D Bowling Salonu',
    subtitle: '10 lobut, 10 frame, Strike & Spare puanlaması',
    category: '3D & Fizik Spor',
    playersLabel: 'Tekli & Rekor',
    supportsOnline: false,
    funPointsWin: 50,
    accent: '#B45309',
    rulesSummary: 'Three.js 3D bowling pistinde yönü, falsoyu ve gücü ayarlayıp topu fırlatın. 10 frame gerçek puanlama tablosu.',
  },
  {
    id: 'bilardo_8',
    title: '8 Top Bilardo',
    subtitle: 'Düz/çizgili grup ayrımı, faul ve fizik motoru',
    category: '3D & Fizik Spor',
    playersLabel: '2 Oyuncu (Aynı Cihaz)',
    supportsOnline: false,
    funPointsWin: 45,
    accent: '#047857',
    rulesSummary: 'Önce düz (1–7) veya çizgili (9–15) topları bitirin, ardından siyah 8 numaralı topu kurallara uygun sokun.',
  },
  {
    id: 'bilardo_9',
    title: '9 Top Bilardo',
    subtitle: 'En düşük numaralı topa ilk vuruş kuralı',
    category: '3D & Fizik Spor',
    playersLabel: '2 Oyuncu (Aynı Cihaz)',
    supportsOnline: false,
    funPointsWin: 45,
    accent: '#1D4ED8',
    rulesSummary: 'Her vuruşta masadaki en düşük numaralı topa ilk temas zorunludur. 9 numaralı topu yasal sokan kazanır.',
  },
];

export interface HomeCatalogItem {
  id: string;
  name: string;
  category: string;
  rarity: RarityTierId;
  areaM2: number;
  rooms: string;
  buildingAge: number;
  price: number;
  monthlyRent: number;
  hasGarden: boolean;
  hasPool: boolean;
  hasGarage: boolean;
  description: string;
}

export const HOME_CATALOG: HomeCatalogItem[] = [
  { id: 'home-studio', name: 'Aydınlık Stüdyo Daire', category: 'Stüdyo', rarity: 'standart', areaM2: 42, rooms: '1+0', buildingAge: 4, price: 650000, monthlyRent: 14000, hasGarden: false, hasPool: false, hasGarage: false, description: 'Başlangıç için sıcak, düzenli ve ekonomik yaşam alanı.' },
  { id: 'home-1plus1', name: 'Park Yanı 1+1 Daire', category: '1+1', rarity: 'standart', areaM2: 65, rooms: '1+1', buildingAge: 3, price: 1150000, monthlyRent: 21000, hasGarden: false, hasPool: false, hasGarage: false, description: 'Sabah yürüyüşlerine uygun ferah şehir dairesi.' },
  { id: 'home-2plus1', name: 'Güneşli Aile 2+1 Daire', category: '2+1', rarity: 'yaygin', areaM2: 96, rooms: '2+1', buildingAge: 2, price: 2100000, monthlyRent: 34000, hasGarden: false, hasPool: false, hasGarage: true, description: 'Geniş balkonlu, kapalı otoparklı modern aile evi.' },
  { id: 'home-3plus1', name: 'Bahçe Katı 3+1 Ev', category: '3+1', rarity: 'yaygin', areaM2: 135, rooms: '3+1', buildingAge: 1, price: 3400000, monthlyRent: 49000, hasGarden: true, hasPool: false, hasGarage: true, description: 'Çocuklar ve patiler için özel yeşil alanlı daire.' },
  { id: 'home-res', name: 'Şehir Manzaralı Rezidans', category: 'Rezidans', rarity: 'nadir', areaM2: 155, rooms: '3+1', buildingAge: 0, price: 5800000, monthlyRent: 82000, hasGarden: false, hasPool: true, hasGarage: true, description: 'Güvenlikli site, yüzme havuzu ve geniş teras.' },
  { id: 'home-dup', name: 'Teras Dubleks Konut', category: 'Dubleks', rarity: 'nadir', areaM2: 195, rooms: '4+1', buildingAge: 2, price: 7200000, monthlyRent: 98000, hasGarden: true, hasPool: false, hasGarage: true, description: 'İki katlı, misafir odalı ve aydınlık çalışma köşeli.' },
  { id: 'home-villa', name: 'Müstakil Bahçeli Villa', category: 'Villa', rarity: 'cok_nadir', areaM2: 260, rooms: '5+1', buildingAge: 1, price: 12500000, monthlyRent: 165000, hasGarden: true, hasPool: true, hasGarage: true, description: 'Aile piknikleri için geniş bahçe ve çift araç garajı.' },
  { id: 'home-sea-villa', name: 'Deniz Manzaralı Villa', category: 'Deniz Manzaralı Villa', rarity: 'epik', areaM2: 320, rooms: '5+2', buildingAge: 0, price: 21000000, monthlyRent: 270000, hasGarden: true, hasPool: true, hasGarage: true, description: 'Sahile bakan veranda, infinity havuz ve kış bahçesi.' },
  { id: 'home-mountain', name: 'Sedir Ağaçlı Dağ Evi', category: 'Dağ Evi', rarity: 'nadir', areaM2: 180, rooms: '3+1', buildingAge: 3, price: 6900000, monthlyRent: 92000, hasGarden: true, hasPool: false, hasGarage: true, description: 'Doğa yürüyüşlerine yakın, ahşap mimarili huzurlu ev.' },
  { id: 'home-farm', name: 'Bostanlı Çiftlik Evi', category: 'Çiftlik Evi', rarity: 'cok_nadir', areaM2: 410, rooms: '4+2', buildingAge: 5, price: 14200000, monthlyRent: 180000, hasGarden: true, hasPool: false, hasGarage: true, description: 'Meyve bahçesi, sera ve evcil hayvan oyun alanı.' },
  { id: 'home-mansion', name: 'Klasik Aile Malikânesi', category: 'Malikâne', rarity: 'efsanevi', areaM2: 640, rooms: '7+2', buildingAge: 2, price: 38000000, monthlyRent: 460000, hasGarden: true, hasPool: true, hasGarage: true, description: 'Büyük bahçe, oyun salonu ve misafir evi içeren malikâne.' },
  { id: 'home-special', name: 'Panoramik Cam Koleksiyon Evi', category: 'Özel Koleksiyon Evleri', rarity: 'ozel_koleksiyon', areaM2: 520, rooms: '6+2', buildingAge: 0, price: 54000000, monthlyRent: 620000, hasGarden: true, hasPool: true, hasGarage: true, description: 'Güneş panelli, ödüllü ekolojik mimari koleksiyon evi.' },
];

export interface VehicleCatalogItem {
  id: string;
  brand: string;
  model: string;
  year: number;
  chassisCode: string;
  category: string;
  rarity: RarityTierId;
  powerHp: string;
  fuelType: string;
  defaultColor: string;
  price: number;
}

export const VEHICLE_CATALOG: VehicleCatalogItem[] = [
  { id: 'veh-fiat-egea', brand: 'Fiat', model: 'Egea Sedan', year: 2024, chassisCode: '356 FL', category: 'Sedan', rarity: 'standart', powerHp: '95 HP', fuelType: 'Benzin', defaultColor: 'Bulut Beyazı', price: 980000 },
  { id: 'veh-toyota-corolla', brand: 'Toyota', model: 'Corolla Hybrid', year: 2024, chassisCode: 'E210 FL', category: 'Hibrit', rarity: 'yaygin', powerHp: '140 HP', fuelType: 'Hibrit', defaultColor: 'Sedefli Beyaz', price: 1580000 },
  { id: 'veh-vw-golf', brand: 'Volkswagen', model: 'Golf', year: 2024, chassisCode: 'Mk8 (CD1)', category: 'Hatchback', rarity: 'yaygin', powerHp: '150 HP', fuelType: 'Benzin', defaultColor: 'Aytaşı Grisi', price: 1720000 },
  { id: 'veh-togg-t10x', brand: 'Togg', model: 'T10X V2', year: 2024, chassisCode: 'C-SUV', category: 'Elektrikli', rarity: 'nadir', powerHp: '218 HP', fuelType: 'Elektrikli', defaultColor: 'Anadolu Kırmızısı', price: 1920000 },
  { id: 'veh-peugeot-3008', brand: 'Peugeot', model: '3008', year: 2024, chassisCode: 'P64', category: 'SUV', rarity: 'nadir', powerHp: '136 HP', fuelType: 'Hibrit', defaultColor: 'Obsession Mavi', price: 2290000 },
  { id: 'veh-ford-transit', brand: 'Ford', model: 'Transit Van', year: 2024, chassisCode: 'V363', category: 'Ticari', rarity: 'standart', powerHp: '170 HP', fuelType: 'Dizel', defaultColor: 'Buz Beyazı', price: 1450000 },
  { id: 'veh-tesla-y', brand: 'Tesla', model: 'Model Y', year: 2024, chassisCode: 'Type 005', category: 'Elektrikli', rarity: 'cok_nadir', powerHp: '514 HP', fuelType: 'Elektrikli', defaultColor: 'İnci Beyazı', price: 2680000 },
  { id: 'veh-bmw-3', brand: 'BMW', model: '320i Sedan', year: 2024, chassisCode: 'G20 LCI', category: 'Lüks', rarity: 'cok_nadir', powerHp: '170 HP', fuelType: 'Benzin', defaultColor: 'Mineral Grisi', price: 3650000 },
  { id: 'veh-mb-e', brand: 'Mercedes-Benz', model: 'E 200', year: 2024, chassisCode: 'W214', category: 'Lüks', rarity: 'epik', powerHp: '204 HP', fuelType: 'Hibrit', defaultColor: 'Obsidyen Siyah', price: 5400000 },
  { id: 'veh-volvo-xc90', brand: 'Volvo', model: 'XC90 T8', year: 2024, chassisCode: 'SPA II', category: 'SUV', rarity: 'epik', powerHp: '455 HP', fuelType: 'Hibrit', defaultColor: 'Denim Mavisi', price: 6100000 },
  { id: 'veh-porsche-911', brand: 'Porsche', model: '911 Carrera', year: 2024, chassisCode: '992.2', category: 'Spor', rarity: 'efsanevi', powerHp: '394 HP', fuelType: 'Benzin', defaultColor: 'GT Gümüş', price: 14800000 },
  { id: 'veh-cls-mustang', brand: 'Ford', model: 'Mustang Fastback', year: 1968, chassisCode: '1st Gen', category: 'Klasik', rarity: 'efsanevi', powerHp: '271 HP', fuelType: 'Benzin', defaultColor: 'Highland Green', price: 9600000 },
  { id: 'veh-cls-porsche964', brand: 'Porsche', model: '911 (964)', year: 1992, chassisCode: '964', category: 'Nadir Koleksiyon', rarity: 'ozel_koleksiyon', powerHp: '250 HP', fuelType: 'Benzin', defaultColor: 'Guards Red', price: 19500000 },
];

export const PET_CATALOG = [
  { id: 'pet-tekir', species: 'Kedi', breed: 'Anadolu Tekir', category: 'Kediler', rarity: 'standart' as RarityTierId, fee: 0, note: 'Barınaktan sahiplenme · Oyuncu ve sevgi dolu' },
  { id: 'pet-van', species: 'Kedi', breed: 'Van Kedisi', category: 'Kediler', rarity: 'nadir' as RarityTierId, fee: 12000, note: 'Su seven, yumuşak tüylü dost' },
  { id: 'pet-golden', species: 'Köpek', breed: 'Golden Retriever', category: 'Köpekler', rarity: 'yaygin' as RarityTierId, fee: 18000, note: 'Aile ve çocuk dostu yürüyüş arkadaşı' },
  { id: 'pet-kangal', species: 'Köpek', breed: 'Anadolu Çoban', category: 'Köpekler', rarity: 'nadir' as RarityTierId, fee: 22000, note: 'Sadık, geniş bahçe seven dost' },
  { id: 'pet-muhabbet', species: 'Kuş', breed: 'Muhabbet Kuşu', category: 'Kuşlar', rarity: 'standart' as RarityTierId, fee: 2500, note: 'Neşeli ötüşlü ev arkadaşı' },
  { id: 'pet-tavsan', species: 'Tavşan', breed: 'Hollanda Lop', category: 'Tavşanlar', rarity: 'yaygin' as RarityTierId, fee: 5500, note: 'Sakin, sevimli ve bahçeyi sever' },
  { id: 'pet-japon', species: 'Balık', breed: 'Japon Balığı (Akvaryum)', category: 'Balıklar', rarity: 'standart' as RarityTierId, fee: 3200, note: 'Huzurlu masaüstü akvaryum dostu' },
  { id: 'pet-kaplumbaga', species: 'Diğer', breed: 'Kara Kaplumbağası Bakım Teraryumu', category: 'Diğer', rarity: 'cok_nadir' as RarityTierId, fee: 14000, note: 'Özel güneş lambalı doğal yaşam alanı' },
  { id: 'pet-ankara', species: 'Kedi', breed: 'Ankara Kedisi (Koleksiyon Soy)', category: 'Nadir Koleksiyon', rarity: 'ozel_koleksiyon' as RarityTierId, fee: 45000, note: 'Kültürel miras dostu, özel bakım sertifikalı' },
];

export const MARKET_CATALOG = [
  { id: 'mkt-1', brand: 'Sütaş', name: 'Günlük Süt (1L)', category: 'Gıda', rarity: 'standart' as RarityTierId, price: 42 },
  { id: 'mkt-2', brand: 'Eti', name: 'Aile Bisküvi Paketi', category: 'Gıda', rarity: 'standart' as RarityTierId, price: 95 },
  { id: 'mkt-3', brand: 'Torku', name: 'Organik Bal Kavanozu', category: 'Gıda', rarity: 'yaygin' as RarityTierId, price: 240 },
  { id: 'mkt-4', brand: 'Pınar', name: 'Portakal Suyu (6lı)', category: 'İçecek', rarity: 'standart' as RarityTierId, price: 210 },
  { id: 'mkt-5', brand: 'LCW Aile', name: 'Mevsimlik Parka & Atkı', category: 'Giyim', rarity: 'yaygin' as RarityTierId, price: 1450 },
  { id: 'mkt-6', brand: 'Samsung', name: 'Akıllı Aile Tableti', category: 'Elektronik', rarity: 'nadir' as RarityTierId, price: 14500 },
  { id: 'mkt-7', brand: 'Apple', name: 'Kablosuz Kulaklık', category: 'Teknoloji', rarity: 'cok_nadir' as RarityTierId, price: 9800 },
  { id: 'mkt-8', brand: 'İnegöl Atölye', name: 'Meşe Aile Yemek Masası', category: 'Mobilya', rarity: 'nadir' as RarityTierId, price: 28000 },
  { id: 'mkt-9', brand: 'Evim Tasarım', name: 'El Dokuma Salon Halısı', category: 'Ev Dekorasyonu', rarity: 'epik' as RarityTierId, price: 18500 },
  { id: 'mkt-10', brand: 'Ahşap Oyun', name: 'Satranç & Tavla Ahşap Set', category: 'Oyuncak', rarity: 'nadir' as RarityTierId, price: 3200 },
  { id: 'mkt-11', brand: 'Pati Mutlu', name: 'Kedi Tırmalama & Yatak Evi', category: 'Evcil Hayvan Ürünleri', rarity: 'yaygin' as RarityTierId, price: 2400 },
  { id: 'mkt-12', brand: 'Yeşil Bahçe', name: 'Gül & Lavanta Saksı Seti', category: 'Bahçe Ürünleri', rarity: 'standart' as RarityTierId, price: 680 },
];

export interface BusinessCatalogDef {
  type: WorldBusinessType;
  name: string;
  isEntertainment: boolean;
  sector: string;
  setupCost: number;
  baseRevenue: number;
  baseExpense: number;
  equipmentLabel: string;
  description: string;
  mediaKey: keyof typeof FAMILY_MEDIA;
}

export const BUSINESS_CATALOG: BusinessCatalogDef[] = [
  // Entertainment Centers (Section C!)
  { type: 'bowling_salonu', name: 'Bowling Salonu', isEntertainment: true, sector: 'Eğlence Merkezi', setupCost: 950000, baseRevenue: 118000, baseExpense: 36000, equipmentLabel: 'Otomatik Hat & Lobut Sistemi', description: 'Aile turnuvaları, hat rezervasyonları ve ayakkabı kiralama hizmeti.', mediaKey: 'cityHero' },
  { type: 'bilardo_salonu', name: 'Bilardo Salonu', isEntertainment: true, sector: 'Eğlence Merkezi', setupCost: 620000, baseRevenue: 82000, baseExpense: 24000, equipmentLabel: 'Turnuva Çuhalı 8/9 Top Masaları', description: 'Saatlik masa rezervasyonu, ıstaka bakımı ve dostluk maçları.', mediaKey: 'cityHero' },
  { type: 'okey_tavla_kafe', name: 'Okey ve Tavla Kafesi', isEntertainment: true, sector: 'Eğlence Merkezi', setupCost: 340000, baseRevenue: 54000, baseExpense: 17000, equipmentLabel: 'Ceviz Tavla & 106 Taş Setleri', description: 'Çay eşliğinde mahalle sakinlerinin buluştuğu keyifli salon.', mediaKey: 'bakeryCafe' },
  { type: 'masa_oyunu_kafe', name: 'Masa Oyunu Kafesi', isEntertainment: true, sector: 'Eğlence Merkezi', setupCost: 290000, baseRevenue: 47000, baseExpense: 14000, equipmentLabel: 'Satranç, Tabu ve Kart Koleksiyonu', description: 'Aileler ve gençler için güvenli kelime ve strateji masaları.', mediaKey: 'parkPicnic' },
  { type: 'aile_oyun_merkezi', name: 'Aile Oyun Merkezi', isEntertainment: true, sector: 'Eğlence Merkezi', setupCost: 1350000, baseRevenue: 162000, baseExpense: 48000, equipmentLabel: 'Karma Spor & Etkinlik Alanı', description: 'Doğum günü rezervasyonları, spor ve sosyal oyun kompleksi.', mediaKey: 'cityHero' },
  // Standard Businesses
  { type: 'market', name: 'Mahalle Marketi', isEntertainment: false, sector: 'Perakende', setupCost: 220000, baseRevenue: 42000, baseExpense: 14000, equipmentLabel: 'Soğuk Hava Dolapları & Kasa', description: 'Günlük taze gıda, süt ürünleri ve ev ihtiyaçları.', mediaKey: 'bakeryCafe' },
  { type: 'kafe', name: 'Aile Kafesi', isEntertainment: false, sector: 'Yiyecek & İçecek', setupCost: 310000, baseRevenue: 56000, baseExpense: 19000, equipmentLabel: 'Espresso Bar & Bahçe Masaları', description: 'Kahve, limonata ve sıcak sohbet mekânı.', mediaKey: 'bakeryCafe' },
  { type: 'pastane', name: 'Sıcak Pastane', isEntertainment: false, sector: 'Yiyecek & İçecek', setupCost: 280000, baseRevenue: 52000, baseExpense: 17000, equipmentLabel: 'Taş Fırın & Pasta Vitrini', description: 'Simit, börek, sütlaç ve özel gün pastaları.', mediaKey: 'bakeryCafe' },
  { type: 'restoran', name: 'Esnaf Lokantası', isEntertainment: false, sector: 'Yiyecek & İçecek', setupCost: 520000, baseRevenue: 88000, baseExpense: 31000, equipmentLabel: 'Endüstriyel Mutfak & Salon', description: 'Geleneksel ev yemekleri ve aile sofraları.', mediaKey: 'bakeryCafe' },
  { type: 'cicekci', name: 'Çiçek & Bahçe Dükkânı', isEntertainment: false, sector: 'Yaşam', setupCost: 160000, baseRevenue: 31000, baseExpense: 9000, equipmentLabel: 'Sera & Soğuk Buket Odası', description: 'Mevsimlik çiçekler, saksılar ve balkon bitkileri.', mediaKey: 'flowerPetShop' },
  { type: 'pet_shop', name: 'Patiler Pet & Bakım', isEntertainment: false, sector: 'Evcil Hayvan', setupCost: 240000, baseRevenue: 44000, baseExpense: 14000, equipmentLabel: 'Bakım İstasyonu & Mama Rafları', description: 'Doğal mamalar, oyuncaklar ve güvenli pati bakımı.', mediaKey: 'flowerPetShop' },
  { type: 'oyuncak_magazasi', name: 'Eğitici Oyuncakçı', isEntertainment: false, sector: 'Aile & Eğitim', setupCost: 260000, baseRevenue: 48000, baseExpense: 15000, equipmentLabel: 'Ahşap Atölye & Sergi Rafları', description: 'Çocuklar için zekâ oyunları, yapbozlar ve kitaplar.', mediaKey: 'flowerPetShop' },
  { type: 'mobilya_magazasi', name: 'Mobilya Mağazası', isEntertainment: false, sector: 'Ev', setupCost: 780000, baseRevenue: 112000, baseExpense: 38000, equipmentLabel: 'Showroom & Kurulum Ekibi', description: 'Aile evleri için doğal ahşap mobilyalar.', mediaKey: 'cozyHome' },
  { type: 'teknoloji_magazasi', name: 'Teknoloji Mağazası', isEntertainment: false, sector: 'Teknoloji', setupCost: 890000, baseRevenue: 128000, baseExpense: 42000, equipmentLabel: 'Test Masaları & Servis Birimi', description: 'Bilgisayar, tablet ve akıllı ev ürünleri.', mediaKey: 'greenFactory' },
  { type: 'otel', name: 'Butik Aile Oteli', isEntertainment: false, sector: 'Konaklama', setupCost: 1950000, baseRevenue: 240000, baseExpense: 78000, equipmentLabel: 'Aile Odaları & Kahvaltı Terası', description: '81 ilden gelen misafirler için huzurlu konaklama.', mediaKey: 'cityHero' },
];

export const FACTORY_CATALOG = [
  { type: 'gida', name: 'Doğal Gıda Üretim Tesisi', product: 'Paketli Gıda & Kuruyemiş', raw: 'Tarım Ürünü', setupCost: 680000, rawCost: 22000, unitValue: 1850, cycleSec: 25 },
  { type: 'mobilya', name: 'Ahşap Mobilya Fabrikası', product: 'Masa & Dolap Seti', raw: 'Sertifikalı Kereste', setupCost: 920000, rawCost: 34000, unitValue: 3400, cycleSec: 32 },
  { type: 'tekstil', name: 'Organik Tekstil Atölyesi', product: 'Pamuklu Aile Giyim', raw: 'Pamuk İpliği', setupCost: 590000, rawCost: 19000, unitValue: 1650, cycleSec: 24 },
  { type: 'oyuncak', name: 'Ahşap Oyuncak Fabrikası', product: 'Satranç, Tavla & Blok Seti', raw: 'Doğal Ahşap', setupCost: 520000, rawCost: 16000, unitValue: 1500, cycleSec: 20 },
  { type: 'elektronik', name: 'Eğitici Elektronik Tesisi', product: 'Akıllı Ev Sensörü', raw: 'Devre Bileşeni', setupCost: 1450000, rawCost: 54000, unitValue: 4800, cycleSec: 38 },
  { type: 'insaat', name: 'Eko Yapı Malzemeleri', product: 'Isı Yalıtım Paneli', raw: 'Doğal Mineral', setupCost: 1120000, rawCost: 39000, unitValue: 3100, cycleSec: 30 },
  { type: 'ambalaj', name: 'Geri Dönüşümlü Ambalaj', product: 'Kraft Kutu & Çanta', raw: 'Kâğıt Hamuru', setupCost: 480000, rawCost: 14000, unitValue: 1200, cycleSec: 18 },
];

export const INITIAL_ACHIEVEMENTS: WorldAchievement[] = [
  { id: 'ach-welcome', title: 'Yeni Başlangıç', description: 'Şehrini seçip aile yaşamına adım attın.', rarity: 'standart', unlockedAt: null },
  { id: 'ach-first-win', title: 'İlk Dostluk Galibiyeti', description: 'Eğlence Merkezinde ilk maçını kazandın.', rarity: 'yaygin', unlockedAt: null },
  { id: 'ach-biz', title: 'Esnaf Ruhu', description: 'İlk işletmeni veya eğlence merkezini açtın.', rarity: 'nadir', unlockedAt: null },
  { id: 'ach-ent-owner', title: 'Salon Sahibi', description: 'Bowling, bilardo veya oyun kafesi kurdun.', rarity: 'cok_nadir', unlockedAt: null },
  { id: 'ach-pet-friend', title: 'Pati Dostu', description: 'İlk evcil hayvanını sahiplendin.', rarity: 'yaygin', unlockedAt: null },
  { id: 'ach-chess', title: 'Strateji Ustası', description: 'Satranç oyununda bir maç kazandın.', rarity: 'epik', unlockedAt: null },
  { id: 'ach-bowl', title: 'Strike Şampiyonu', description: '3D Bowling oyununu tamamladın.', rarity: 'epik', unlockedAt: null },
  { id: 'ach-traveler', title: 'Türkiye Gezgini', description: 'En az 5 farklı ili ziyaret ettin.', rarity: 'efsanevi', unlockedAt: null },
];

export const SAFE_QUICK_MESSAGES = [
  'Merhaba! Eğlence Merkezinde maça var mısın?',
  'Güzel hamle, tebrikler!',
  'Yeni bir tavla veya satranç odası açtım.',
  'İyi oyunlar, bol eğlence!',
  'Tekrar oynamak ister misin?',
  'Şehrimdeki kafeye bekliyorum!',
];

const BLOCKED_WORDS = ['kumar', 'bahis', 'iddaa', 'alkol', 'sigara', 'küfür', 'aptal', 'salak', 'gerizekalı', 'lan'];

export function sanitizeFamilyMessage(raw: string): { ok: boolean; text: string; reason?: string } {
  const trimmed = raw.trim().slice(0, 180);
  if (!trimmed) return { ok: false, text: '', reason: 'Boş mesaj gönderilemez.' };
  // Block phone numbers (7+ digits), emails, URLs for child safety
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length >= 7) {
    return { ok: false, text: '', reason: 'Güvenlik nedeniyle telefon numarası veya uzun rakam dizileri paylaşılamaz.' };
  }
  if (/@[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed) || /https?:\/\/|www\./i.test(trimmed)) {
    return { ok: false, text: '', reason: 'Kişisel iletişim bilgisi veya bağlantı paylaşılamaz.' };
  }
  const lower = trimmed.toLocaleLowerCase('tr-TR');
  for (const w of BLOCKED_WORDS) {
    if (lower.includes(w)) {
      return { ok: false, text: '', reason: 'Aile dostu sohbet kurallarına uygun bir mesaj yazın.' };
    }
  }
  return { ok: true, text: trimmed };
}
