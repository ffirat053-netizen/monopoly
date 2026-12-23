import { ESNAF_ASSETS } from './catalog';

export const REAL_WORLD_MEDIA = {
  groceryWholesale: '/src/assets/images/esnaf_grocery_wholesale_1798014035919.jpg',
  electronicsStore: '/src/assets/images/esnaf_electronics_store_1798014033721.jpg',
  cncFactory: '/src/assets/images/esnaf_cnc_factory_1798014034274.jpg',
  heavyMachinery: '/src/assets/images/esnaf_heavy_machinery_1798014037018.jpg',
  luxuryCar: ESNAF_ASSETS.luxuryCar,
  executiveSuv: ESNAF_ASSETS.heroBanner,
  classicCar: ESNAF_ASSETS.classicCar,
  villa: ESNAF_ASSETS.villa,
  complex: ESNAF_ASSETS.businessComplex,
} as const;

export const CUSTOM_CATALOG_KEY = 'esnaf_custom_catalog_v1';

export type BrandSector = 'Otomotiv' | 'Market' | 'Elektronik' | 'İş Makineleri';

export interface BrandEntry {
  id: string;
  name: string;
  sector: BrandSector;
  country: string;
}

export const BRAND_REGISTRY: BrandEntry[] = [
  // Otomotiv
  { id: 'mercedes', name: 'Mercedes-Benz', sector: 'Otomotiv', country: 'Almanya' },
  { id: 'bmw', name: 'BMW', sector: 'Otomotiv', country: 'Almanya' },
  { id: 'audi', name: 'Audi', sector: 'Otomotiv', country: 'Almanya' },
  { id: 'porsche', name: 'Porsche', sector: 'Otomotiv', country: 'Almanya' },
  { id: 'volkswagen', name: 'Volkswagen', sector: 'Otomotiv', country: 'Almanya' },
  { id: 'toyota', name: 'Toyota', sector: 'Otomotiv', country: 'Japonya' },
  { id: 'honda', name: 'Honda', sector: 'Otomotiv', country: 'Japonya' },
  { id: 'renault', name: 'Renault', sector: 'Otomotiv', country: 'Fransa' },
  { id: 'peugeot', name: 'Peugeot', sector: 'Otomotiv', country: 'Fransa' },
  { id: 'ford', name: 'Ford', sector: 'Otomotiv', country: 'ABD' },
  { id: 'fiat', name: 'Fiat', sector: 'Otomotiv', country: 'İtalya' },
  { id: 'tesla', name: 'Tesla', sector: 'Otomotiv', country: 'ABD' },
  { id: 'byd', name: 'BYD', sector: 'Otomotiv', country: 'Çin' },
  { id: 'volvo', name: 'Volvo', sector: 'Otomotiv', country: 'İsveç' },
  // Market
  { id: 'cocacola', name: 'Coca-Cola', sector: 'Market', country: 'ABD' },
  { id: 'pepsi', name: 'Pepsi', sector: 'Market', country: 'ABD' },
  { id: 'fanta', name: 'Fanta', sector: 'Market', country: 'ABD' },
  { id: 'sprite', name: 'Sprite', sector: 'Market', country: 'ABD' },
  { id: 'ulker', name: 'Ülker', sector: 'Market', country: 'Türkiye' },
  { id: 'eti', name: 'Eti', sector: 'Market', country: 'Türkiye' },
  { id: 'nestle', name: 'Nestlé', sector: 'Market', country: 'İsviçre' },
  { id: 'torku', name: 'Torku', sector: 'Market', country: 'Türkiye' },
  { id: 'sutas', name: 'Sütaş', sector: 'Market', country: 'Türkiye' },
  { id: 'pinar', name: 'Pınar', sector: 'Market', country: 'Türkiye' },
  { id: 'algida', name: 'Algida', sector: 'Market', country: 'Türkiye' },
  { id: 'redbull', name: 'Red Bull', sector: 'Market', country: 'Avusturya' },
  // Elektronik
  { id: 'apple', name: 'Apple', sector: 'Elektronik', country: 'ABD' },
  { id: 'samsung', name: 'Samsung', sector: 'Elektronik', country: 'Güney Kore' },
  { id: 'xiaomi', name: 'Xiaomi', sector: 'Elektronik', country: 'Çin' },
  { id: 'sony', name: 'Sony', sector: 'Elektronik', country: 'Japonya' },
  { id: 'lg', name: 'LG', sector: 'Elektronik', country: 'Güney Kore' },
  { id: 'lenovo', name: 'Lenovo', sector: 'Elektronik', country: 'Çin' },
  { id: 'asus', name: 'ASUS', sector: 'Elektronik', country: 'Tayvan' },
  { id: 'hp', name: 'HP', sector: 'Elektronik', country: 'ABD' },
  { id: 'dell', name: 'Dell', sector: 'Elektronik', country: 'ABD' },
  // İş Makineleri
  { id: 'caterpillar', name: 'Caterpillar', sector: 'İş Makineleri', country: 'ABD' },
  { id: 'komatsu', name: 'Komatsu', sector: 'İş Makineleri', country: 'Japonya' },
  { id: 'volvo_ce', name: 'Volvo Construction Equipment', sector: 'İş Makineleri', country: 'İsveç' },
  { id: 'jcb', name: 'JCB', sector: 'İş Makineleri', country: 'İngiltere' },
  { id: 'liebherr', name: 'Liebherr', sector: 'İş Makineleri', country: 'Almanya' },
  { id: 'bosch', name: 'Bosch', sector: 'İş Makineleri', country: 'Almanya' },
  { id: 'makita', name: 'Makita', sector: 'İş Makineleri', country: 'Japonya' },
  { id: 'hilti', name: 'Hilti', sector: 'İş Makineleri', country: 'Lihtenştayn' },
];

export type VehicleCategory =
  | 'Sıfır'
  | 'İkinci El'
  | 'SUV'
  | 'Sedan'
  | 'Hatchback'
  | 'Spor'
  | 'Elektrikli'
  | 'Hibrit'
  | 'Ticari'
  | 'Motosiklet'
  | 'Kamyon';

export interface RealVehicle {
  id: string;
  brandId: string;
  brand: string;
  model: string;
  year: number;
  categories: VehicleCategory[];
  engine: string;
  fuel: 'Benzin' | 'Dizel' | 'Elektrik' | 'Hibrit';
  transmission: 'Otomatik' | 'Manuel';
  km: number;
  trim: string;
  condition: 'Sıfır' | 'İkinci El';
  seller: string;
  city: string;
  gamePrice: number;
  image: string;
  priceSourceNote: string;
  licenseInfo: string;
  updatedAt: string;
}

const DEFAULT_LICENSE = 'Dahili konsept görsel (lisanslı stok / resmi logo içermez)';
const DEFAULT_PRICE_NOTE = 'Sanal oyun fiyatı (canlı piyasa veri akışı bağlı değil)';

export const REAL_VEHICLES: RealVehicle[] = [
  {
    id: 'veh-mb-e',
    brandId: 'mercedes',
    brand: 'Mercedes-Benz',
    model: 'E-Class E 200',
    year: 2025,
    categories: ['Sıfır', 'Sedan', 'Hibrit'],
    engine: '2.0 Mild-Hybrid',
    fuel: 'Hibrit',
    transmission: 'Otomatik',
    km: 0,
    trim: 'Exclusive',
    condition: 'Sıfır',
    seller: 'Yetkili Showroom',
    city: 'İstanbul',
    gamePrice: 920000,
    image: REAL_WORLD_MEDIA.luxuryCar,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-bmw-3',
    brandId: 'bmw',
    brand: 'BMW',
    model: '320i Sedan',
    year: 2024,
    categories: ['İkinci El', 'Sedan'],
    engine: '1.6 Turbo Benzin',
    fuel: 'Benzin',
    transmission: 'Otomatik',
    km: 18500,
    trim: 'M Sport',
    condition: 'İkinci El',
    seller: 'Borusan Seçkin Galeri (Demo)',
    city: 'Ankara',
    gamePrice: 640000,
    image: REAL_WORLD_MEDIA.luxuryCar,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-audi-a4',
    brandId: 'audi',
    brand: 'Audi',
    model: 'A4 Sedan 40 TDI',
    year: 2024,
    categories: ['İkinci El', 'Sedan'],
    engine: '2.0 TDI quattro',
    fuel: 'Dizel',
    transmission: 'Otomatik',
    km: 24200,
    trim: 'Advanced',
    condition: 'İkinci El',
    seller: 'Anadolu Otomotiv',
    city: 'Bursa',
    gamePrice: 590000,
    image: REAL_WORLD_MEDIA.luxuryCar,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-porsche-911',
    brandId: 'porsche',
    brand: 'Porsche',
    model: '911 Carrera',
    year: 2025,
    categories: ['Sıfır', 'Spor'],
    engine: '3.0 Twin-Turbo Boxer',
    fuel: 'Benzin',
    transmission: 'Otomatik',
    km: 0,
    trim: 'Carrera Coupé',
    condition: 'Sıfır',
    seller: 'Prestij Koleksiyon',
    city: 'İstanbul',
    gamePrice: 1850000,
    image: REAL_WORLD_MEDIA.luxuryCar,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-tesla-y',
    brandId: 'tesla',
    brand: 'Tesla',
    model: 'Model Y',
    year: 2025,
    categories: ['Sıfır', 'SUV', 'Elektrikli'],
    engine: 'Long Range AWD',
    fuel: 'Elektrik',
    transmission: 'Otomatik',
    km: 0,
    trim: 'Long Range',
    condition: 'Sıfır',
    seller: 'E-Mobilite Merkezi',
    city: 'İzmir',
    gamePrice: 510000,
    image: REAL_WORLD_MEDIA.executiveSuv,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-byd-seal',
    brandId: 'byd',
    brand: 'BYD',
    model: 'Seal U DM-i',
    year: 2025,
    categories: ['Sıfır', 'SUV', 'Hibrit'],
    engine: 'Plug-in Hybrid',
    fuel: 'Hibrit',
    transmission: 'Otomatik',
    km: 0,
    trim: 'Design',
    condition: 'Sıfır',
    seller: 'Karadeniz EV',
    city: 'Samsun',
    gamePrice: 445000,
    image: REAL_WORLD_MEDIA.executiveSuv,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-volvo-xc90',
    brandId: 'volvo',
    brand: 'Volvo',
    model: 'XC90',
    year: 2025,
    categories: ['Sıfır', 'SUV', 'Hibrit'],
    engine: '2.0 Recharge T8',
    fuel: 'Hibrit',
    transmission: 'Otomatik',
    km: 0,
    trim: 'Ultra',
    condition: 'Sıfır',
    seller: 'Nordic Auto',
    city: 'İstanbul',
    gamePrice: 1120000,
    image: REAL_WORLD_MEDIA.executiveSuv,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-vw-golf',
    brandId: 'volkswagen',
    brand: 'Volkswagen',
    model: 'Golf',
    year: 2023,
    categories: ['İkinci El', 'Hatchback'],
    engine: '1.5 eTSI',
    fuel: 'Hibrit',
    transmission: 'Otomatik',
    km: 31000,
    trim: 'Style',
    condition: 'İkinci El',
    seller: 'Ege Oto',
    city: 'İzmir',
    gamePrice: 310000,
    image: REAL_WORLD_MEDIA.classicCar,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-toyota-corolla',
    brandId: 'toyota',
    brand: 'Toyota',
    model: 'Corolla Hybrid',
    year: 2025,
    categories: ['Sıfır', 'Sedan', 'Hibrit'],
    engine: '1.8 Hybrid',
    fuel: 'Hibrit',
    transmission: 'Otomatik',
    km: 0,
    trim: 'Flame X-Pack',
    condition: 'Sıfır',
    seller: 'Trabzon Plaza',
    city: 'Trabzon',
    gamePrice: 365000,
    image: REAL_WORLD_MEDIA.luxuryCar,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-honda-civic',
    brandId: 'honda',
    brand: 'Honda',
    model: 'Civic Sedan',
    year: 2024,
    categories: ['İkinci El', 'Sedan'],
    engine: '1.5 VTEC Turbo',
    fuel: 'Benzin',
    transmission: 'Otomatik',
    km: 19400,
    trim: 'Executive+',
    condition: 'İkinci El',
    seller: 'Rize Oto',
    city: 'Rize',
    gamePrice: 345000,
    image: REAL_WORLD_MEDIA.luxuryCar,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-renault-megane',
    brandId: 'renault',
    brand: 'Renault',
    model: 'Megane Sedan',
    year: 2023,
    categories: ['İkinci El', 'Sedan'],
    engine: '1.3 TCe',
    fuel: 'Benzin',
    transmission: 'Otomatik',
    km: 42000,
    trim: 'Icon',
    condition: 'İkinci El',
    seller: 'Ordu Filo',
    city: 'Ordu',
    gamePrice: 275000,
    image: REAL_WORLD_MEDIA.classicCar,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-peugeot-3008',
    brandId: 'peugeot',
    brand: 'Peugeot',
    model: '3008',
    year: 2025,
    categories: ['Sıfır', 'SUV', 'Hibrit'],
    engine: '1.2 Hybrid',
    fuel: 'Hibrit',
    transmission: 'Otomatik',
    km: 0,
    trim: 'GT',
    condition: 'Sıfır',
    seller: 'Akdeniz Galeri',
    city: 'Antalya',
    gamePrice: 430000,
    image: REAL_WORLD_MEDIA.executiveSuv,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-ford-transit',
    brandId: 'ford',
    brand: 'Ford',
    model: 'Transit Van',
    year: 2024,
    categories: ['Sıfır', 'Ticari', 'Kamyon'],
    engine: '2.0 EcoBlue',
    fuel: 'Dizel',
    transmission: 'Manuel',
    km: 0,
    trim: '350 L',
    condition: 'Sıfır',
    seller: 'Ticari Filo A.Ş.',
    city: 'Konya',
    gamePrice: 325000,
    image: REAL_WORLD_MEDIA.heavyMachinery,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-fiat-egea',
    brandId: 'fiat',
    brand: 'Fiat',
    model: 'Egea Sedan',
    year: 2023,
    categories: ['İkinci El', 'Sedan'],
    engine: '1.4 Fire',
    fuel: 'Benzin',
    transmission: 'Manuel',
    km: 38000,
    trim: 'Easy',
    condition: 'İkinci El',
    seller: 'Adana Oto Pazarı',
    city: 'Adana',
    gamePrice: 195000,
    image: REAL_WORLD_MEDIA.classicCar,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
  {
    id: 'veh-honda-moto',
    brandId: 'honda',
    brand: 'Honda',
    model: 'PCX 125',
    year: 2025,
    categories: ['Sıfır', 'Motosiklet'],
    engine: '125cc eSP+',
    fuel: 'Benzin',
    transmission: 'Otomatik',
    km: 0,
    trim: 'Standart',
    condition: 'Sıfır',
    seller: 'Kurye Motor',
    city: 'Gaziantep',
    gamePrice: 68000,
    image: REAL_WORLD_MEDIA.luxuryCar,
    priceSourceNote: DEFAULT_PRICE_NOTE,
    licenseInfo: DEFAULT_LICENSE,
    updatedAt: '2026-12-23',
  },
];

export type MarketCategory =
  | 'İçecek'
  | 'Gıda'
  | 'Atıştırmalık'
  | 'Temizlik'
  | 'Kişisel Bakım'
  | 'Elektronik'
  | 'Ev Eşyası'
  | 'Giyim';

export interface RealMarketProduct {
  id: string;
  brandId: string;
  brand: string;
  name: string;
  category: MarketCategory;
  packSize: string;
  wholesalePrice: number;
  retailPrice: number;
  stock: number;
  barcodeStatus: string;
  image: string;
  licenseInfo: string;
  updatedAt: string;
}

export const MARKET_PRODUCTS: RealMarketProduct[] = [
  { id: 'mp-1', brandId: 'cocacola', brand: 'Coca-Cola', name: 'Kutu İçecek', category: 'İçecek', packSize: '24 × 330 ml', wholesalePrice: 460, retailPrice: 680, stock: 120, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-2', brandId: 'pepsi', brand: 'Pepsi', name: 'Kutu İçecek', category: 'İçecek', packSize: '24 × 330 ml', wholesalePrice: 430, retailPrice: 650, stock: 95, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-3', brandId: 'fanta', brand: 'Fanta', name: 'Portakallı Gazoz', category: 'İçecek', packSize: '24 × 330 ml', wholesalePrice: 420, retailPrice: 640, stock: 80, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-4', brandId: 'sprite', brand: 'Sprite', name: 'Limon Aromalı İçecek', category: 'İçecek', packSize: '24 × 330 ml', wholesalePrice: 415, retailPrice: 635, stock: 70, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-5', brandId: 'redbull', brand: 'Red Bull', name: 'Enerji İçeceği', category: 'İçecek', packSize: '24 × 250 ml', wholesalePrice: 760, retailPrice: 1120, stock: 64, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-6', brandId: 'ulker', brand: 'Ülker', name: 'Çikolatalı Gofret Koli', category: 'Atıştırmalık', packSize: '36 adet', wholesalePrice: 320, retailPrice: 510, stock: 150, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-7', brandId: 'eti', brand: 'Eti', name: 'Bisküvi & Kek Karma Koli', category: 'Atıştırmalık', packSize: '24 paket', wholesalePrice: 340, retailPrice: 530, stock: 140, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-8', brandId: 'torku', brand: 'Torku', name: 'Banada & Bisküvi Paketi', category: 'Gıda', packSize: '12 kavanoz', wholesalePrice: 920, retailPrice: 1320, stock: 60, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-9', brandId: 'sutas', brand: 'Sütaş', name: 'Günlük Süt Koli', category: 'Gıda', packSize: '12 × 1 L', wholesalePrice: 390, retailPrice: 560, stock: 110, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-10', brandId: 'pinar', brand: 'Pınar', name: 'Kahvaltılık Peynir Seti', category: 'Gıda', packSize: '10 paket', wholesalePrice: 840, retailPrice: 1190, stock: 75, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-11', brandId: 'nestle', brand: 'Nestlé', name: 'Kahve & Çikolata Koli', category: 'Atıştırmalık', packSize: '20 paket', wholesalePrice: 1150, retailPrice: 1620, stock: 50, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-12', brandId: 'algida', brand: 'Algida', name: 'Dondurma Dolap Paketi', category: 'Gıda', packSize: '30 adet', wholesalePrice: 680, retailPrice: 1050, stock: 45, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.groceryWholesale, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  // Elektronik
  { id: 'mp-13', brandId: 'apple', brand: 'Apple', name: 'iPhone 16', category: 'Elektronik', packSize: '128 GB · 1 adet', wholesalePrice: 38000, retailPrice: 48500, stock: 18, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.electronicsStore, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-14', brandId: 'samsung', brand: 'Samsung', name: 'Galaxy S24', category: 'Elektronik', packSize: '256 GB · 1 adet', wholesalePrice: 28000, retailPrice: 36500, stock: 22, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.electronicsStore, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-15', brandId: 'xiaomi', brand: 'Xiaomi', name: 'Xiaomi 14', category: 'Elektronik', packSize: '256 GB · 1 adet', wholesalePrice: 21500, retailPrice: 27900, stock: 28, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.electronicsStore, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-16', brandId: 'sony', brand: 'Sony', name: 'WH-1000XM5 Kulaklık', category: 'Elektronik', packSize: '1 kutu', wholesalePrice: 9200, retailPrice: 12400, stock: 30, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.electronicsStore, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-17', brandId: 'lg', brand: 'LG', name: 'OLED Smart TV 55"', category: 'Elektronik', packSize: '1 adet', wholesalePrice: 29500, retailPrice: 38900, stock: 10, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.electronicsStore, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-18', brandId: 'lenovo', brand: 'Lenovo', name: 'ThinkPad Serisi Laptop', category: 'Elektronik', packSize: '1 adet', wholesalePrice: 26000, retailPrice: 34000, stock: 14, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.electronicsStore, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-19', brandId: 'asus', brand: 'ASUS', name: 'Zenbook Ultrabook', category: 'Elektronik', packSize: '1 adet', wholesalePrice: 27500, retailPrice: 35800, stock: 12, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.electronicsStore, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-20', brandId: 'hp', brand: 'HP', name: 'ProBook İş Bilgisayarı', category: 'Elektronik', packSize: '1 adet', wholesalePrice: 21000, retailPrice: 27800, stock: 16, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.electronicsStore, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
  { id: 'mp-21', brandId: 'dell', brand: 'Dell', name: 'XPS İş İstasyonu', category: 'Elektronik', packSize: '1 adet', wholesalePrice: 34000, retailPrice: 43500, stock: 9, barcodeStatus: 'Doğrulanmadı (Demo)', image: REAL_WORLD_MEDIA.electronicsStore, licenseInfo: DEFAULT_LICENSE, updatedAt: '2026-12-23' },
];

export type RealEstateCategory =
  | 'Satılık Daire'
  | 'Kiralık Daire'
  | 'Villa'
  | 'Rezidans'
  | 'Arsa'
  | 'Dükkân'
  | 'Ofis'
  | 'Depo'
  | 'Fabrika';

export interface RealEstateItem {
  id: string;
  title: string;
  category: RealEstateCategory;
  city: string;
  district: string;
  sqm: number;
  rooms: string;
  floor: string;
  buildingAge: number;
  dues: number;
  rentPerMin: number;
  gamePrice: number;
  features: string[];
  image: string;
  licenseInfo: string;
  priceSourceNote: string;
}

export const REAL_ESTATE_LISTINGS: RealEstateItem[] = [
  { id: 're-1', title: 'Sahil Hattı Modern Villa', category: 'Villa', city: 'İstanbul', district: 'Sarıyer', sqm: 420, rooms: '6+2', floor: 'Müstakil', buildingAge: 2, dues: 4500, rentPerMin: 26000, gamePrice: 1380000, features: ['Havuz', 'Otopark', 'Deniz Manzarası'], image: REAL_WORLD_MEDIA.villa, licenseInfo: DEFAULT_LICENSE, priceSourceNote: DEFAULT_PRICE_NOTE },
  { id: 're-2', title: 'Atakum Deniz Manzaralı 3+1', category: 'Satılık Daire', city: 'Samsun', district: 'Atakum', sqm: 145, rooms: '3+1', floor: '7. Kat', buildingAge: 4, dues: 950, rentPerMin: 4800, gamePrice: 245000, features: ['Balkon', 'Asansör', 'Doğalgaz'], image: REAL_WORLD_MEDIA.complex, licenseInfo: DEFAULT_LICENSE, priceSourceNote: DEFAULT_PRICE_NOTE },
  { id: 're-3', title: 'Çankaya Kurumsal Ofis Katı', category: 'Ofis', city: 'Ankara', district: 'Çankaya', sqm: 210, rooms: '4 Bölüm', floor: '12. Kat', buildingAge: 3, dues: 2800, rentPerMin: 9800, gamePrice: 520000, features: ['Plaza', 'Kapalı Otopark', 'Fiber'], image: REAL_WORLD_MEDIA.executiveSuv, licenseInfo: DEFAULT_LICENSE, priceSourceNote: DEFAULT_PRICE_NOTE },
  { id: 're-4', title: 'Kordon Yakını Prestij Rezidans', category: 'Rezidans', city: 'İzmir', district: 'Konak', sqm: 165, rooms: '3+1', floor: '18. Kat', buildingAge: 1, dues: 3200, rentPerMin: 8900, gamePrice: 465000, features: ['Concierge', 'Spor Salonu'], image: REAL_WORLD_MEDIA.executiveSuv, licenseInfo: DEFAULT_LICENSE, priceSourceNote: DEFAULT_PRICE_NOTE },
  { id: 're-5', title: 'Organize Sanayi Lojistik Depo', category: 'Depo', city: 'Bursa', district: 'Nilüfer OSB', sqm: 1200, rooms: 'Açık Hol', floor: 'Zemin', buildingAge: 5, dues: 1500, rentPerMin: 14500, gamePrice: 680000, features: ['Tır Rampası', 'Vinç Altyapısı'], image: REAL_WORLD_MEDIA.heavyMachinery, licenseInfo: DEFAULT_LICENSE, priceSourceNote: DEFAULT_PRICE_NOTE },
  { id: 're-6', title: 'Modern Otomasyonlu Fabrika', category: 'Fabrika', city: 'Gaziantep', district: 'OSB', sqm: 2400, rooms: 'Üretim + Ofis', floor: 'Zemin', buildingAge: 3, dues: 3500, rentPerMin: 29000, gamePrice: 1250000, features: ['380V Trafo', 'İdari Bina'], image: REAL_WORLD_MEDIA.cncFactory, licenseInfo: DEFAULT_LICENSE, priceSourceNote: DEFAULT_PRICE_NOTE },
  { id: 're-7', title: 'Köşe Cadde Market Dükkânı', category: 'Dükkân', city: 'Trabzon', district: 'Ortahisar', sqm: 185, rooms: 'Tek Kat + Depo', floor: 'Zemin', buildingAge: 6, dues: 600, rentPerMin: 7200, gamePrice: 315000, features: ['Geniş Vitrin', 'Yüksek Yaya Akışı'], image: REAL_WORLD_MEDIA.complex, licenseInfo: DEFAULT_LICENSE, priceSourceNote: DEFAULT_PRICE_NOTE },
  { id: 're-8', title: 'Ticari İmarlı Köşe Arsa', category: 'Arsa', city: 'Antalya', district: 'Kepez', sqm: 850, rooms: 'İmarlı', floor: 'Zemin', buildingAge: 0, dues: 0, rentPerMin: 2600, gamePrice: 390000, features: ['Ana Yol Cepheli', 'Ticari İmar'], image: REAL_WORLD_MEDIA.villa, licenseInfo: DEFAULT_LICENSE, priceSourceNote: DEFAULT_PRICE_NOTE },
];

export interface IndustrialMachine {
  id: string;
  brandId: string;
  brand: string;
  model: string;
  category: 'CNC' | 'Torna' | 'Freze' | 'Kaynak' | 'Üretim Bandı' | 'Paketleme' | 'Forklift' | 'Vinç' | 'İş Makinesi';
  capacity: string;
  energyKw: number;
  maintenanceCost: number;
  prodDurationSec: number;
  prodReward: number;
  gamePrice: number;
  image: string;
  licenseInfo: string;
}

export const INDUSTRIAL_MACHINES: IndustrialMachine[] = [
  { id: 'ind-1', brandId: 'caterpillar', brand: 'Caterpillar', model: '320 Hidrolik Ekskavatör', category: 'İş Makinesi', capacity: '1.19 m³ kova', energyKw: 121, maintenanceCost: 4200, prodDurationSec: 24, prodReward: 22500, gamePrice: 340000, image: REAL_WORLD_MEDIA.heavyMachinery, licenseInfo: DEFAULT_LICENSE },
  { id: 'ind-2', brandId: 'komatsu', brand: 'Komatsu', model: 'PC210LC-11 Ekskavatör', category: 'İş Makinesi', capacity: '1.05 m³ kova', energyKw: 123, maintenanceCost: 3900, prodDurationSec: 22, prodReward: 20500, gamePrice: 315000, image: REAL_WORLD_MEDIA.heavyMachinery, licenseInfo: DEFAULT_LICENSE },
  { id: 'ind-3', brandId: 'volvo_ce', brand: 'Volvo Construction Equipment', model: 'L120H Lastikli Yükleyici', category: 'Forklift', capacity: '3.4 m³ yükleme', energyKw: 203, maintenanceCost: 4600, prodDurationSec: 26, prodReward: 25500, gamePrice: 385000, image: REAL_WORLD_MEDIA.heavyMachinery, licenseInfo: DEFAULT_LICENSE },
  { id: 'ind-4', brandId: 'jcb', brand: 'JCB', model: '3CX Kazıcı Yükleyici', category: 'İş Makinesi', capacity: '1.0 m³ kepçe', energyKw: 81, maintenanceCost: 2800, prodDurationSec: 18, prodReward: 14500, gamePrice: 215000, image: REAL_WORLD_MEDIA.heavyMachinery, licenseInfo: DEFAULT_LICENSE },
  { id: 'ind-5', brandId: 'liebherr', brand: 'Liebherr', model: 'LTM Mobil Vinç Serisi', category: 'Vinç', capacity: '60 ton kaldırma', energyKw: 270, maintenanceCost: 6800, prodDurationSec: 32, prodReward: 39000, gamePrice: 640000, image: REAL_WORLD_MEDIA.cncFactory, licenseInfo: DEFAULT_LICENSE },
  { id: 'ind-6', brandId: 'bosch', brand: 'Bosch', model: 'Endüstriyel Kaynak & Atölye Seti', category: 'Kaynak', capacity: '24 saat seri kullanım', energyKw: 14, maintenanceCost: 600, prodDurationSec: 12, prodReward: 6800, gamePrice: 48000, image: REAL_WORLD_MEDIA.cncFactory, licenseInfo: DEFAULT_LICENSE },
  { id: 'ind-7', brandId: 'makita', brand: 'Makita', model: 'Profesyonel Montaj Ekipman Kiti', category: 'Paketleme', capacity: '80 birim / vardiya', energyKw: 11, maintenanceCost: 450, prodDurationSec: 11, prodReward: 5600, gamePrice: 39000, image: REAL_WORLD_MEDIA.cncFactory, licenseInfo: DEFAULT_LICENSE },
  { id: 'ind-8', brandId: 'hilti', brand: 'Hilti', model: 'CNC & Şantiye Delme Sistemi', category: 'CNC', capacity: 'Yüksek hassasiyet', energyKw: 22, maintenanceCost: 850, prodDurationSec: 15, prodReward: 9500, gamePrice: 82000, image: REAL_WORLD_MEDIA.cncFactory, licenseInfo: DEFAULT_LICENSE },
];

export interface TurkeyCity {
  id: string;
  name: string;
  x: number; // normalized 0..1000 SVG map coords
  y: number; // normalized 0..420 SVG map coords
  zone: string;
  port: string | null;
  demandBonus: string;
  cargoRewardMult: number;
}

export const TURKEY_CITIES: TurkeyCity[] = [
  { id: 'istanbul', name: 'İstanbul', x: 195, y: 112, zone: 'Marmara Ticaret & OSB', port: 'Ambarlı Limanı', demandBonus: 'Otomotiv & Elektronik +%20', cargoRewardMult: 1.35 },
  { id: 'bursa', name: 'Bursa', x: 208, y: 170, zone: 'Otomotiv OSB', port: 'Gemlik Limanı', demandBonus: 'Sanayi & Yedek Parça +%22', cargoRewardMult: 1.25 },
  { id: 'izmir', name: 'İzmir', x: 120, y: 245, zone: 'Ege Serbest Bölge', port: 'Alsancak Limanı', demandBonus: 'İhracat & Perakende +%18', cargoRewardMult: 1.28 },
  { id: 'antalya', name: 'Antalya', x: 280, y: 345, zone: 'Turizm & Sera Bölgesi', port: 'Antalya Limanı', demandBonus: 'Gıda & İçecek +%24', cargoRewardMult: 1.26 },
  { id: 'ankara', name: 'Ankara', x: 390, y: 175, zone: 'Ostim & İvedik OSB', port: null, demandBonus: 'İş Makineleri +%19', cargoRewardMult: 1.22 },
  { id: 'konya', name: 'Konya', x: 400, y: 285, zone: 'Tarım & Sanayi OSB', port: null, demandBonus: 'Gıda & Toptan +%17', cargoRewardMult: 1.18 },
  { id: 'adana', name: 'Adana', x: 540, y: 340, zone: 'Çukurova OSB', port: 'Mersin Bağlantı', demandBonus: 'Tekstil & Tarım +%20', cargoRewardMult: 1.2 },
  { id: 'gaziantep', name: 'Gaziantep', x: 645, y: 325, zone: 'Gaziantep OSB', port: null, demandBonus: 'Üretim & Lojistik +%25', cargoRewardMult: 1.3 },
  { id: 'samsun', name: 'Samsun', x: 520, y: 88, zone: 'Samsun Merkez OSB', port: 'Samsun Limanı', demandBonus: 'Karadeniz Dağıtım +%21', cargoRewardMult: 1.24 },
  { id: 'ordu', name: 'Ordu', x: 615, y: 98, zone: 'Fındık & Gıda OSB', port: 'Ordu Limanı', demandBonus: 'Fındık & Gıda +%19', cargoRewardMult: 1.18 },
  { id: 'trabzon', name: 'Trabzon', x: 705, y: 102, zone: 'Arsin OSB', port: 'Trabzon Limanı', demandBonus: 'Ticaret & Emlak +%22', cargoRewardMult: 1.26 },
  { id: 'rize', name: 'Rize', x: 775, y: 92, zone: 'Çay Sanayi Bölgesi', port: 'Rize Limanı', demandBonus: 'Çay & İçecek +%23', cargoRewardMult: 1.22 },
];

export interface CustomCatalogItem {
  id: string;
  brand: string;
  name: string;
  category: string;
  gamePrice: number;
  imageUrl: string;
  licenseInfo: string;
  sourceUrl: string;
  createdAt: string;
}

export function loadCustomCatalog(): CustomCatalogItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CATALOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomCatalog(items: CustomCatalogItem[]): void {
  try {
    localStorage.setItem(CUSTOM_CATALOG_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function estimateDistanceKm(a: TurkeyCity, b: TurkeyCity): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.max(85, Math.round(Math.sqrt(dx * dx + dy * dy) * 2.1));
}
