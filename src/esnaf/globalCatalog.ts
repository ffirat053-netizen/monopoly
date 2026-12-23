import { ESNAF_ASSETS } from './catalog';
import { REAL_WORLD_MEDIA } from './realWorldCatalog';
import { ShippingMode } from './types';

export const GLOBAL_MEDIA = {
  ...REAL_WORLD_MEDIA,
  containerPort: '/src/assets/images/esnaf_container_port_cargo_1798014254865.jpg',
  airFreight: '/src/assets/images/esnaf_cargo_air_freight_1798014254312.jpg',
  fashionStore: '/src/assets/images/esnaf_fashion_retail_store_1798014254193.jpg',
  globalSkyline: '/src/assets/images/esnaf_global_skyline_hq_1798014254344.jpg',
} as const;

export interface GlobalCity {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  region: 'Türkiye' | 'Avrupa' | 'Amerika' | 'Orta Doğu' | 'Asya-Pasifik';
  lat: number;
  lng: number;
  populationM: number;
  economyTier: 'A+' | 'A' | 'B+' | 'B';
  tradeVolumeIdx: number; // 0.8 - 1.5
  industryIdx: number; // 0.8 - 1.45
  laborCostIdx: number; // 0.7 - 1.5
  realEstateIdx: number; // 0.65 - 2.1
  taxRatePct: number; // 8 - 30
  customsPct: number; // 0 (domestic TR) or 4 - 14
  port: string | null;
  airport: string;
  railHub: boolean;
  demandFocus: string;
  cargoRewardMult: number;
  logisticsModes: ShippingMode[];
}

export const GLOBAL_CITIES: GlobalCity[] = [
  // --- TÜRKİYE (16 Şehir) ---
  { id: 'istanbul', name: 'İstanbul', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 41.0082, lng: 28.9784, populationM: 15.7, economyTier: 'A+', tradeVolumeIdx: 1.42, industryIdx: 1.32, laborCostIdx: 1.12, realEstateIdx: 1.45, taxRatePct: 20, customsPct: 0, port: 'Ambarlı & Haydarpaşa', airport: 'İST / SAW', railHub: true, demandFocus: 'Finans, Elektronik & Otomotiv', cargoRewardMult: 1.32, logisticsModes: ['road', 'sea', 'rail', 'air'] },
  { id: 'ankara', name: 'Ankara', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 39.9334, lng: 32.8597, populationM: 5.8, economyTier: 'A', tradeVolumeIdx: 1.24, industryIdx: 1.28, laborCostIdx: 1.0, realEstateIdx: 1.1, taxRatePct: 19, customsPct: 0, port: null, airport: 'ESB', railHub: true, demandFocus: 'İş Makineleri & Savunma OSB', cargoRewardMult: 1.22, logisticsModes: ['road', 'rail', 'air'] },
  { id: 'izmir', name: 'İzmir', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 38.4237, lng: 27.1428, populationM: 4.5, economyTier: 'A', tradeVolumeIdx: 1.28, industryIdx: 1.22, laborCostIdx: 0.96, realEstateIdx: 1.18, taxRatePct: 18, customsPct: 0, port: 'Alsancak Limanı', airport: 'ADB', railHub: true, demandFocus: 'İhracat, Gıda & Serbest Bölge', cargoRewardMult: 1.26, logisticsModes: ['road', 'sea', 'rail', 'air'] },
  { id: 'samsun', name: 'Samsun', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 41.2867, lng: 36.33, populationM: 1.38, economyTier: 'B+', tradeVolumeIdx: 1.14, industryIdx: 1.1, laborCostIdx: 0.84, realEstateIdx: 0.85, taxRatePct: 16, customsPct: 0, port: 'Samsunport', airport: 'SZF', railHub: true, demandFocus: 'Karadeniz Dağıtım & Tıbbi Cihaz', cargoRewardMult: 1.22, logisticsModes: ['road', 'sea', 'rail', 'air'] },
  { id: 'bursa', name: 'Bursa', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 40.1885, lng: 29.061, populationM: 3.2, economyTier: 'A', tradeVolumeIdx: 1.26, industryIdx: 1.38, laborCostIdx: 0.95, realEstateIdx: 1.05, taxRatePct: 18, customsPct: 0, port: 'Gemlik Limanı', airport: 'YEI', railHub: false, demandFocus: 'Otomotiv & Tekstil OSB', cargoRewardMult: 1.24, logisticsModes: ['road', 'sea', 'air'] },
  { id: 'antalya', name: 'Antalya', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 36.8969, lng: 30.7133, populationM: 2.7, economyTier: 'A', tradeVolumeIdx: 1.22, industryIdx: 0.94, laborCostIdx: 0.98, realEstateIdx: 1.28, taxRatePct: 18, customsPct: 0, port: 'Port Akdeniz', airport: 'AYT', railHub: false, demandFocus: 'Turizm, Gıda & İçecek', cargoRewardMult: 1.25, logisticsModes: ['road', 'sea', 'air'] },
  { id: 'trabzon', name: 'Trabzon', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 41.0027, lng: 39.7168, populationM: 0.82, economyTier: 'B+', tradeVolumeIdx: 1.12, industryIdx: 0.98, laborCostIdx: 0.84, realEstateIdx: 0.92, taxRatePct: 15, customsPct: 0, port: 'Trabzon Limanı', airport: 'TZX', railHub: false, demandFocus: 'Ticaret, Emlak & Transit', cargoRewardMult: 1.24, logisticsModes: ['road', 'sea', 'air'] },
  { id: 'rize', name: 'Rize', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 41.0201, lng: 40.5234, populationM: 0.35, economyTier: 'B', tradeVolumeIdx: 1.05, industryIdx: 0.92, laborCostIdx: 0.8, realEstateIdx: 0.82, taxRatePct: 14, customsPct: 0, port: 'Rize Limanı', airport: 'RZV', railHub: false, demandFocus: 'Çay Sanayi & Perakende', cargoRewardMult: 1.2, logisticsModes: ['road', 'sea', 'air'] },
  { id: 'ordu', name: 'Ordu', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 40.9839, lng: 37.8764, populationM: 0.77, economyTier: 'B', tradeVolumeIdx: 1.06, industryIdx: 0.95, laborCostIdx: 0.8, realEstateIdx: 0.8, taxRatePct: 15, customsPct: 0, port: 'Ordu Limanı', airport: 'OGU', railHub: false, demandFocus: 'Fındık & Gıda İşleme', cargoRewardMult: 1.18, logisticsModes: ['road', 'sea', 'air'] },
  { id: 'gaziantep', name: 'Gaziantep', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 37.0662, lng: 37.3833, populationM: 2.16, economyTier: 'A', tradeVolumeIdx: 1.24, industryIdx: 1.34, laborCostIdx: 0.85, realEstateIdx: 0.9, taxRatePct: 16, customsPct: 0, port: null, airport: 'GZT', railHub: true, demandFocus: 'İhracat, Gıda & Tekstil OSB', cargoRewardMult: 1.27, logisticsModes: ['road', 'rail', 'air'] },
  { id: 'konya', name: 'Konya', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 37.8746, lng: 32.4932, populationM: 2.32, economyTier: 'B+', tradeVolumeIdx: 1.15, industryIdx: 1.24, laborCostIdx: 0.82, realEstateIdx: 0.84, taxRatePct: 16, customsPct: 0, port: null, airport: 'KYA', railHub: true, demandFocus: 'Tarım Makineleri & Toptan', cargoRewardMult: 1.19, logisticsModes: ['road', 'rail', 'air'] },
  { id: 'adana', name: 'Adana', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 37.0, lng: 35.3213, populationM: 2.27, economyTier: 'B+', tradeVolumeIdx: 1.16, industryIdx: 1.18, laborCostIdx: 0.83, realEstateIdx: 0.86, taxRatePct: 16, customsPct: 0, port: null, airport: 'COV', railHub: true, demandFocus: 'Çukurova Tarım & Kimya', cargoRewardMult: 1.2, logisticsModes: ['road', 'rail', 'air'] },
  { id: 'mersin', name: 'Mersin', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 36.8, lng: 34.6333, populationM: 1.94, economyTier: 'A', tradeVolumeIdx: 1.26, industryIdx: 1.16, laborCostIdx: 0.84, realEstateIdx: 0.92, taxRatePct: 17, customsPct: 0, port: 'MIP Konteyner Limanı', airport: 'COV', railHub: true, demandFocus: 'Akdeniz Konteyner Üssü', cargoRewardMult: 1.28, logisticsModes: ['road', 'sea', 'rail', 'air'] },
  { id: 'kayseri', name: 'Kayseri', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 38.7312, lng: 35.4787, populationM: 1.44, economyTier: 'B+', tradeVolumeIdx: 1.14, industryIdx: 1.26, laborCostIdx: 0.82, realEstateIdx: 0.82, taxRatePct: 16, customsPct: 0, port: null, airport: 'ASR', railHub: true, demandFocus: 'Mobilya, Çelik & Kablo', cargoRewardMult: 1.2, logisticsModes: ['road', 'rail', 'air'] },
  { id: 'eskisehir', name: 'Eskişehir', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 39.7767, lng: 30.5206, populationM: 0.92, economyTier: 'B+', tradeVolumeIdx: 1.12, industryIdx: 1.22, laborCostIdx: 0.86, realEstateIdx: 0.88, taxRatePct: 17, customsPct: 0, port: null, airport: 'AOE', railHub: true, demandFocus: 'Raylı Sistem & Havacılık', cargoRewardMult: 1.18, logisticsModes: ['road', 'rail', 'air'] },
  { id: 'sakarya', name: 'Sakarya', country: 'Türkiye', countryCode: 'TR', region: 'Türkiye', lat: 40.7569, lng: 30.3783, populationM: 1.1, economyTier: 'B+', tradeVolumeIdx: 1.16, industryIdx: 1.28, laborCostIdx: 0.9, realEstateIdx: 0.9, taxRatePct: 17, customsPct: 0, port: 'Karasu Limanı', airport: 'SAW (yakın)', railHub: true, demandFocus: 'Otomotiv & Tarım Ekipman', cargoRewardMult: 1.21, logisticsModes: ['road', 'sea', 'rail', 'air'] },

  // --- ULUSLARARASI MERKEZLER (18 Şehir) ---
  { id: 'new_york', name: 'New York', country: 'ABD', countryCode: 'US', region: 'Amerika', lat: 40.7128, lng: -74.006, populationM: 8.3, economyTier: 'A+', tradeVolumeIdx: 1.5, industryIdx: 1.2, laborCostIdx: 1.5, realEstateIdx: 2.05, taxRatePct: 26, customsPct: 8, port: 'Port of NY/NJ', airport: 'JFK / EWR', railHub: true, demandFocus: 'Finans, Moda & Perakende', cargoRewardMult: 1.55, logisticsModes: ['sea', 'air', 'rail'] },
  { id: 'los_angeles', name: 'Los Angeles', country: 'ABD', countryCode: 'US', region: 'Amerika', lat: 34.0522, lng: -118.2437, populationM: 3.9, economyTier: 'A+', tradeVolumeIdx: 1.46, industryIdx: 1.24, laborCostIdx: 1.44, realEstateIdx: 1.88, taxRatePct: 27, customsPct: 8, port: 'Port of LA / Long Beach', airport: 'LAX', railHub: true, demandFocus: 'Pasifik Kargo & Teknoloji', cargoRewardMult: 1.52, logisticsModes: ['sea', 'air', 'rail'] },
  { id: 'toronto', name: 'Toronto', country: 'Kanada', countryCode: 'CA', region: 'Amerika', lat: 43.6532, lng: -79.3832, populationM: 2.9, economyTier: 'A+', tradeVolumeIdx: 1.36, industryIdx: 1.18, laborCostIdx: 1.34, realEstateIdx: 1.65, taxRatePct: 24, customsPct: 7, port: 'Port of Toronto', airport: 'YYZ', railHub: true, demandFocus: 'Finans, Enerji & Otomotiv', cargoRewardMult: 1.46, logisticsModes: ['sea', 'air', 'rail'] },
  { id: 'london', name: 'Londra', country: 'Birleşik Krallık', countryCode: 'GB', region: 'Avrupa', lat: 51.5072, lng: -0.1276, populationM: 9.0, economyTier: 'A+', tradeVolumeIdx: 1.48, industryIdx: 1.14, laborCostIdx: 1.46, realEstateIdx: 1.98, taxRatePct: 25, customsPct: 6, port: 'London Gateway', airport: 'LHR / STN', railHub: true, demandFocus: 'Finans, Sigorta & Lüks Moda', cargoRewardMult: 1.48, logisticsModes: ['road', 'sea', 'rail', 'air'] },
  { id: 'paris', name: 'Paris', country: 'Fransa', countryCode: 'FR', region: 'Avrupa', lat: 48.8566, lng: 2.3522, populationM: 2.2, economyTier: 'A+', tradeVolumeIdx: 1.42, industryIdx: 1.2, laborCostIdx: 1.4, realEstateIdx: 1.85, taxRatePct: 26, customsPct: 4, port: null, airport: 'CDG / ORY', railHub: true, demandFocus: 'Moda, Kozmetik & Havacılık', cargoRewardMult: 1.42, logisticsModes: ['road', 'rail', 'air'] },
  { id: 'berlin', name: 'Berlin', country: 'Almanya', countryCode: 'DE', region: 'Avrupa', lat: 52.52, lng: 13.405, populationM: 3.7, economyTier: 'A+', tradeVolumeIdx: 1.38, industryIdx: 1.36, laborCostIdx: 1.36, realEstateIdx: 1.5, taxRatePct: 25, customsPct: 4, port: null, airport: 'BER', railHub: true, demandFocus: 'Mühendislik, Otomotiv & SaaS', cargoRewardMult: 1.4, logisticsModes: ['road', 'rail', 'air'] },
  { id: 'rome', name: 'Roma', country: 'İtalya', countryCode: 'IT', region: 'Avrupa', lat: 41.9028, lng: 12.4964, populationM: 2.8, economyTier: 'A', tradeVolumeIdx: 1.28, industryIdx: 1.18, laborCostIdx: 1.22, realEstateIdx: 1.44, taxRatePct: 24, customsPct: 4, port: 'Civitavecchia', airport: 'FCO', railHub: true, demandFocus: 'Moda, Gıda & Turizm', cargoRewardMult: 1.36, logisticsModes: ['road', 'sea', 'rail', 'air'] },
  { id: 'madrid', name: 'Madrid', country: 'İspanya', countryCode: 'ES', region: 'Avrupa', lat: 40.4168, lng: -3.7038, populationM: 3.3, economyTier: 'A', tradeVolumeIdx: 1.3, industryIdx: 1.16, laborCostIdx: 1.16, realEstateIdx: 1.38, taxRatePct: 23, customsPct: 4, port: null, airport: 'MAD', railHub: true, demandFocus: 'Perakende, Moda & Lojistik', cargoRewardMult: 1.38, logisticsModes: ['road', 'rail', 'air'] },
  { id: 'amsterdam', name: 'Amsterdam', country: 'Hollanda', countryCode: 'NL', region: 'Avrupa', lat: 52.3676, lng: 4.9041, populationM: 0.92, economyTier: 'A+', tradeVolumeIdx: 1.46, industryIdx: 1.26, laborCostIdx: 1.38, realEstateIdx: 1.62, taxRatePct: 22, customsPct: 4, port: 'Rotterdam / Amsterdam', airport: 'AMS', railHub: true, demandFocus: 'Avrupa Liman & Dağıtım Üssü', cargoRewardMult: 1.44, logisticsModes: ['road', 'sea', 'rail', 'air'] },
  { id: 'moscow', name: 'Moskova', country: 'Rusya', countryCode: 'RU', region: 'Avrupa', lat: 55.7558, lng: 37.6173, populationM: 13.0, economyTier: 'A', tradeVolumeIdx: 1.3, industryIdx: 1.28, laborCostIdx: 0.98, realEstateIdx: 1.28, taxRatePct: 20, customsPct: 9, port: null, airport: 'SVO / DME', railHub: true, demandFocus: 'Enerji, Gıda & İnşaat', cargoRewardMult: 1.38, logisticsModes: ['road', 'rail', 'air'] },
  { id: 'dubai', name: 'Dubai', country: 'BAE', countryCode: 'AE', region: 'Orta Doğu', lat: 25.2048, lng: 55.2708, populationM: 3.6, economyTier: 'A+', tradeVolumeIdx: 1.48, industryIdx: 1.15, laborCostIdx: 1.24, realEstateIdx: 1.72, taxRatePct: 9, customsPct: 5, port: 'Jebel Ali Limanı', airport: 'DXB / DWC', railHub: false, demandFocus: 'Serbest Ticaret, Emlak & Lüks', cargoRewardMult: 1.48, logisticsModes: ['road', 'sea', 'air'] },
  { id: 'doha', name: 'Doha', country: 'Katar', countryCode: 'QA', region: 'Orta Doğu', lat: 25.2854, lng: 51.531, populationM: 1.2, economyTier: 'A+', tradeVolumeIdx: 1.34, industryIdx: 1.1, laborCostIdx: 1.32, realEstateIdx: 1.6, taxRatePct: 10, customsPct: 5, port: 'Hamad Limanı', airport: 'DOH', railHub: false, demandFocus: 'Enerji, Havacılık & İnşaat', cargoRewardMult: 1.44, logisticsModes: ['road', 'sea', 'air'] },
  { id: 'tokyo', name: 'Tokyo', country: 'Japonya', countryCode: 'JP', region: 'Asya-Pasifik', lat: 35.6762, lng: 139.6503, populationM: 14.0, economyTier: 'A+', tradeVolumeIdx: 1.5, industryIdx: 1.45, laborCostIdx: 1.34, realEstateIdx: 1.82, taxRatePct: 24, customsPct: 6, port: 'Port of Tokyo', airport: 'NRT / HND', railHub: true, demandFocus: 'Robotik, Elektronik & Otomotiv', cargoRewardMult: 1.56, logisticsModes: ['sea', 'rail', 'air'] },
  { id: 'seoul', name: 'Seul', country: 'Güney Kore', countryCode: 'KR', region: 'Asya-Pasifik', lat: 37.5665, lng: 126.978, populationM: 9.6, economyTier: 'A+', tradeVolumeIdx: 1.44, industryIdx: 1.42, laborCostIdx: 1.28, realEstateIdx: 1.66, taxRatePct: 22, customsPct: 7, port: 'Incheon Limanı', airport: 'ICN', railHub: true, demandFocus: 'Yarı İletken, Kozmetik & Oto', cargoRewardMult: 1.52, logisticsModes: ['sea', 'rail', 'air'] },
  { id: 'beijing', name: 'Pekin', country: 'Çin', countryCode: 'CN', region: 'Asya-Pasifik', lat: 39.9042, lng: 116.4074, populationM: 21.8, economyTier: 'A+', tradeVolumeIdx: 1.44, industryIdx: 1.38, laborCostIdx: 0.92, realEstateIdx: 1.6, taxRatePct: 21, customsPct: 10, port: 'Tianjin Bağlantı', airport: 'PEK / PKX', railHub: true, demandFocus: 'Teknoloji, Altyapı & Enerji', cargoRewardMult: 1.5, logisticsModes: ['rail', 'air'] },
  { id: 'shanghai', name: 'Şanghay', country: 'Çin', countryCode: 'CN', region: 'Asya-Pasifik', lat: 31.2304, lng: 121.4737, populationM: 24.8, economyTier: 'A+', tradeVolumeIdx: 1.52, industryIdx: 1.48, laborCostIdx: 0.96, realEstateIdx: 1.72, taxRatePct: 21, customsPct: 10, port: 'Port of Shanghai', airport: 'PVG', railHub: true, demandFocus: 'Dünya Konteyner & Üretim Üssü', cargoRewardMult: 1.58, logisticsModes: ['sea', 'rail', 'air'] },
  { id: 'singapore', name: 'Singapur', country: 'Singapur', countryCode: 'SG', region: 'Asya-Pasifik', lat: 1.3521, lng: 103.8198, populationM: 5.9, economyTier: 'A+', tradeVolumeIdx: 1.52, industryIdx: 1.28, laborCostIdx: 1.38, realEstateIdx: 2.02, taxRatePct: 15, customsPct: 2, port: 'PSA Singapore', airport: 'SIN', railHub: false, demandFocus: 'Asya Finans & Transit Limanı', cargoRewardMult: 1.54, logisticsModes: ['sea', 'air'] },
  { id: 'sydney', name: 'Sidney', country: 'Avustralya', countryCode: 'AU', region: 'Asya-Pasifik', lat: -33.8688, lng: 151.2093, populationM: 5.3, economyTier: 'A+', tradeVolumeIdx: 1.34, industryIdx: 1.12, laborCostIdx: 1.42, realEstateIdx: 1.78, taxRatePct: 24, customsPct: 7, port: 'Port Botany', airport: 'SYD', railHub: true, demandFocus: 'Maden, Tarım & Emlak', cargoRewardMult: 1.62, logisticsModes: ['sea', 'air'] },
];

export function getCityById(id: string): GlobalCity {
  return GLOBAL_CITIES.find((c) => c.id === id) ?? GLOBAL_CITIES[0];
}

export function haversineKm(a: GlobalCity, b: GlobalCity): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return Math.max(45, Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h)))));
}

export interface ShippingQuote {
  mode: ShippingMode;
  label: string;
  vehicleLabel: string;
  distanceKm: number;
  baseCost: number;
  customsCost: number;
  taxCost: number;
  insuranceCost: number;
  durationSec: number;
  expectedReward: number;
  riskPct: number;
  feasible: boolean;
  reason?: string;
}

export function calculateShippingQuote(
  origin: GlobalCity,
  dest: GlobalCity,
  mode: ShippingMode,
  quantity: number,
  cargoUnitValue: number,
  energyMult: number
): ShippingQuote {
  const distanceKm = haversineKm(origin, dest);
  const cargoTotal = cargoUnitValue * quantity;
  const isInternational = origin.countryCode !== dest.countryCode;

  const meta: Record<
    ShippingMode,
    { label: string; vehicle: string; perKm: number; speedKmh: number; risk: number; mult: number }
  > = {
    road: { label: 'Karayolu', vehicle: 'Tenteli Tır Filosu', perKm: 18, speedKmh: 75, risk: 6, mult: 1.0 },
    sea: { label: 'Denizyolu', vehicle: 'Konteyner Gemisi', perKm: 9, speedKmh: 38, risk: 9, mult: 1.18 },
    rail: { label: 'Demiryolu', vehicle: 'Yük Treni (Blok)', perKm: 12, speedKmh: 62, risk: 4, mult: 1.08 },
    air: { label: 'Havayolu', vehicle: 'Kargo Uçağı (Geniş Gövde)', perKm: 42, speedKmh: 780, risk: 2, mult: 1.38 },
  };
  const m = meta[mode];

  let feasible = true;
  let reason: string | undefined;

  if (mode === 'sea' && (!origin.port || !dest.port)) {
    feasible = false;
    reason = 'Denizyolu için her iki şehirde de liman gerekli.';
  } else if (mode === 'rail' && (!origin.railHub || !dest.railHub || origin.region === 'Amerika' || dest.region === 'Amerika' || dest.id === 'sydney' || origin.id === 'sydney')) {
    feasible = false;
    reason = 'Bu iki merkez arasında doğrudan demiryolu hattı yok.';
  } else if (mode === 'road' && distanceKm > 4800) {
    feasible = false;
    reason = 'Okyanus aşırı/uzun mesafede karayolu kullanılamaz.';
  }

  const baseCost = Math.round((4500 + distanceKm * m.perKm) * energyMult * Math.max(0.8, quantity / 10));
  const customsPct = isInternational ? Math.max(origin.customsPct, dest.customsPct) : 0;
  const customsCost = Math.round(cargoTotal * (customsPct / 100));
  const taxCost = Math.round(cargoTotal * (dest.taxRatePct / 100) * 0.18);
  const insuranceCost = Math.round((cargoTotal + baseCost) * 0.04);

  // Compressed playable transit time in seconds (12s–95s)
  const durationSec = Math.max(12, Math.min(95, Math.round(distanceKm / m.speedKmh * 1.4 + 10)));
  const expectedReward = Math.round(
    (baseCost + customsCost + taxCost) * 1.28 + cargoTotal * 0.24 * dest.cargoRewardMult * m.mult
  );

  return {
    mode,
    label: m.label,
    vehicleLabel: m.vehicle,
    distanceKm,
    baseCost,
    customsCost,
    taxCost,
    insuranceCost,
    durationSec,
    expectedReward,
    riskPct: m.risk,
    feasible,
    reason,
  };
}

export interface WorldConditions {
  season: 'İlkbahar' | 'Yaz' | 'Sonbahar' | 'Kış';
  timeOfDay: 'Gündüz' | 'Akşam' | 'Gece';
  weather: string;
  energyMult: number;
  demandEvent: string;
  marketMood: 'Büyüme' | 'Dengeli' | 'Dalgalı';
}

export function getWorldConditions(): WorldConditions {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMonth();
  const season =
    m >= 2 && m <= 4 ? 'İlkbahar' : m >= 5 && m <= 7 ? 'Yaz' : m >= 8 && m <= 10 ? 'Sonbahar' : 'Kış';
  const timeOfDay = h >= 6 && h < 18 ? 'Gündüz' : h >= 18 && h < 22 ? 'Akşam' : 'Gece';
  const weatherList =
    season === 'Kış'
      ? ['Soğuk · Açık', 'Hafif Yağışlı', 'Rüzgârlı']
      : season === 'Yaz'
        ? ['Güneşli · Sıcak', 'Açık · Hafif Esinti']
        : ['Parçalı Bulutlu', 'Serin · Açık'];
  const weather = weatherList[Math.floor(h / 4) % weatherList.length];
  const energyMult =
    season === 'Kış' ? 1.18 : season === 'Yaz' ? 1.1 : timeOfDay === 'Gece' ? 0.92 : 1.0;

  const events = [
    { name: 'Küresel Konteyner Talebi +%12', mood: 'Büyüme' as const },
    { name: 'Avrupa Enerji Dengelenmesi', mood: 'Dengeli' as const },
    { name: 'Asya Elektronik İhracat Haftası', mood: 'Büyüme' as const },
    { name: 'Navlun & Yakıt Maliyet Dalgalanması', mood: 'Dalgalı' as const },
  ];
  const pick = events[now.getDate() % events.length];

  return {
    season,
    timeOfDay,
    weather,
    energyMult,
    demandEvent: pick.name,
    marketMood: pick.mood,
  };
}

// --- EXTENDED BRAND & FASHION REGISTRY ---
export const GLOBAL_BRANDS_EXTENDED = [
  // Otomotiv ekleri
  { name: 'Ferrari', sector: 'Otomotiv', country: 'İtalya' },
  { name: 'Lamborghini', sector: 'Otomotiv', country: 'İtalya' },
  { name: 'Hyundai', sector: 'Otomotiv', country: 'Güney Kore' },
  { name: 'Kia', sector: 'Otomotiv', country: 'Güney Kore' },
  { name: 'Nissan', sector: 'Otomotiv', country: 'Japonya' },
  { name: 'Skoda', sector: 'Otomotiv', country: 'Çekya' },
  { name: 'Opel', sector: 'Otomotiv', country: 'Almanya' },
  // Elektronik ekleri
  { name: 'Huawei', sector: 'Elektronik', country: 'Çin' },
  { name: 'Microsoft', sector: 'Elektronik', country: 'ABD' },
  // Market & Gıda ekleri
  { name: 'Danone', sector: 'Market', country: 'Fransa' },
  { name: 'Barilla', sector: 'Market', country: 'İtalya' },
  { name: 'Heinz', sector: 'Market', country: 'ABD' },
  // Sanayi ekleri
  { name: 'Siemens', sector: 'İş Makineleri', country: 'Almanya' },
  { name: 'ABB', sector: 'İş Makineleri', country: 'İsviçre' },
  { name: 'DeWalt', sector: 'İş Makineleri', country: 'ABD' },
  // Moda
  { name: 'Nike', sector: 'Moda', country: 'ABD' },
  { name: 'Adidas', sector: 'Moda', country: 'Almanya' },
  { name: 'Puma', sector: 'Moda', country: 'Almanya' },
  { name: 'New Balance', sector: 'Moda', country: 'ABD' },
  { name: "Levi's", sector: 'Moda', country: 'ABD' },
  { name: 'Zara', sector: 'Moda', country: 'İspanya' },
  { name: 'H&M', sector: 'Moda', country: 'İsveç' },
  { name: 'Lacoste', sector: 'Moda', country: 'Fransa' },
] as const;

export interface InsurancePolicy {
  id: string;
  name: string;
  scope: string;
  cost: number;
  riskReductionPct: number;
}

export const INSURANCE_POLICIES: InsurancePolicy[] = [
  { id: 'pol-basic', name: 'Temel Kargo & Yangın Poliçesi', scope: 'Sevkiyat gecikme/hasar koruması', cost: 28000, riskReductionPct: 50 },
  { id: 'pol-corp', name: 'Küresel Ticaret & Filo Kaskosu', scope: 'Araç, fabrika ve uluslararası lojistik', cost: 85000, riskReductionPct: 85 },
  { id: 'pol-elite', name: 'Holding Tam Kapsam Sigorta', scope: 'Tüm tesis, mülk ve ihracat garantisi', cost: 195000, riskReductionPct: 98 },
];

export interface FashionMarketItem {
  id: string;
  brand: string;
  name: string;
  category: 'Moda';
  packInfo: string;
  wholesalePrice: number;
  retailPrice: number;
  stock: number;
  image: string;
  licenseInfo: string;
}

export const FASHION_CATALOG_ITEMS: FashionMarketItem[] = [
  { id: 'fash-nike', brand: 'Nike', name: 'Spor Ayakkabı Koleksiyonu', category: 'Moda', packInfo: '12 Çift Koli', wholesalePrice: 28500, retailPrice: 36800, stock: 22, image: GLOBAL_MEDIA.fashionStore, licenseInfo: 'Dahili konsept görsel (lisanslı stok / resmi logo içermez)' },
  { id: 'fash-adidas', brand: 'Adidas', name: 'Koşu & Antrenman Serisi', category: 'Moda', packInfo: '12 Çift Koli', wholesalePrice: 26000, retailPrice: 33900, stock: 26, image: GLOBAL_MEDIA.fashionStore, licenseInfo: 'Dahili konsept görsel (lisanslı stok / resmi logo içermez)' },
  { id: 'fash-puma', brand: 'Puma', name: 'Günlük Giyim & Sneaker Paketi', category: 'Moda', packInfo: '16 Adet Koli', wholesalePrice: 21500, retailPrice: 27900, stock: 30, image: GLOBAL_MEDIA.fashionStore, licenseInfo: 'Dahili konsept görsel (lisanslı stok / resmi logo içermez)' },
  { id: 'fash-nb', brand: 'New Balance', name: 'Klasik Şehir Sneaker Serisi', category: 'Moda', packInfo: '10 Çift Koli', wholesalePrice: 29500, retailPrice: 38200, stock: 16, image: GLOBAL_MEDIA.fashionStore, licenseInfo: 'Dahili konsept görsel (lisanslı stok / resmi logo içermez)' },
  { id: 'fash-levis', brand: "Levi's", name: 'Denim Pantolon Toptan Lotu', category: 'Moda', packInfo: '20 Adet Koli', wholesalePrice: 24800, retailPrice: 32500, stock: 24, image: GLOBAL_MEDIA.fashionStore, licenseInfo: 'Dahili konsept görsel (lisanslı stok / resmi logo içermez)' },
  { id: 'fash-zara', brand: 'Zara', name: 'Sezonluk Dış Giyim Serisi', category: 'Moda', packInfo: '15 Adet Koli', wholesalePrice: 27400, retailPrice: 35600, stock: 18, image: GLOBAL_MEDIA.fashionStore, licenseInfo: 'Dahili konsept görsel (lisanslı stok / resmi logo içermez)' },
  { id: 'fash-lacoste', brand: 'Lacoste', name: 'Polo Yaka & Triko Seçkisi', category: 'Moda', packInfo: '12 Adet Koli', wholesalePrice: 31200, retailPrice: 41000, stock: 14, image: GLOBAL_MEDIA.fashionStore, licenseInfo: 'Dahili konsept görsel (lisanslı stok / resmi logo içermez)' },
];

export interface GlobalAdminRecord {
  vehicles: Array<{
    id: string;
    brand: string;
    model: string;
    year: number;
    hp: number;
    fuel: string;
    gamePrice: number;
    licenseInfo: string;
  }>;
  events: Array<{
    id: string;
    title: string;
    impact: string;
    createdAt: string;
  }>;
}

const GLOBAL_ADMIN_KEY = 'esnaf_global_admin_v1';

export function loadGlobalAdminRecords(): GlobalAdminRecord {
  try {
    const raw = localStorage.getItem(GLOBAL_ADMIN_KEY);
    if (!raw) return { vehicles: [], events: [] };
    const parsed = JSON.parse(raw) as Partial<GlobalAdminRecord>;
    return {
      vehicles: Array.isArray(parsed.vehicles) ? parsed.vehicles : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
    };
  } catch {
    return { vehicles: [], events: [] };
  }
}

export function saveGlobalAdminRecords(rec: GlobalAdminRecord): void {
  try {
    localStorage.setItem(GLOBAL_ADMIN_KEY, JSON.stringify(rec));
  } catch {
    // ignore storage quota errors
  }
}

export const GLOBAL_EXTRA_PROPERTIES = [
  {
    id: 're-hotel-ist',
    title: 'Boğaz Hattı Butik Otel (48 Oda)',
    category: 'Otel' as const,
    city: 'İstanbul',
    sqm: 3400,
    rooms: '48 Suit',
    floor: '8 Katlı Müstakil',
    age: '5 Yaşında',
    dues: 28000,
    gamePrice: 19500000,
    rentPerMin: 16500,
    image: GLOBAL_MEDIA.globalSkyline,
    features: ['Restoran & Spa', 'Deniz Manzaralı', 'Kurumsal Müşteri Portföyü'],
    licenseInfo: 'Dahili konsept görsel (lisanslı stok / resmi logo içermez)',
    priceSourceNote: 'Sanal oyun fiyatı (canlı piyasa veri akışı bağlı değil)',
  },
  {
    id: 're-mall-ank',
    title: 'Merkez Cadde Butik AVM',
    category: 'AVM' as const,
    city: 'Ankara',
    sqm: 6800,
    rooms: '32 Mağaza',
    floor: '4 Katlı Ticari',
    age: '3 Yaşında',
    dues: 45000,
    gamePrice: 28500000,
    rentPerMin: 24200,
    image: ESNAF_ASSETS.businessComplex,
    features: ['Kapalı Otopark', 'Yemek Katı', 'Yüksek Yaya Trafiği'],
    licenseInfo: 'Dahili konsept görsel (lisanslı stok / resmi logo içermez)',
    priceSourceNote: 'Sanal oyun fiyatı (canlı piyasa veri akışı bağlı değil)',
  },
];
