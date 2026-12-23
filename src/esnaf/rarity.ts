export type RarityTier =
  | 'standart'
  | 'yaygin'
  | 'nadir'
  | 'cok_nadir'
  | 'epik'
  | 'efsanevi'
  | 'ozel_koleksiyon'
  | 'premium_koleksiyon';

export interface RarityMeta {
  id: RarityTier;
  rank: number;
  label: string;
  shortLabel: string;
  color: string;
  bgSoft: string;
  borderColor: string;
  valueMultiplier: number;
  collectionPoints: number;
  availability: string;
  stockCap: number; // 0 = unlimited
  perkSummary: string;
}

export const RARITY_ORDER: RarityTier[] = [
  'standart',
  'yaygin',
  'nadir',
  'cok_nadir',
  'epik',
  'efsanevi',
  'ozel_koleksiyon',
  'premium_koleksiyon',
];

export const RARITY_META: Record<RarityTier, RarityMeta> = {
  standart: {
    id: 'standart',
    rank: 1,
    label: 'Standart',
    shortLabel: 'STD',
    color: '#94A3B8',
    bgSoft: 'rgba(148,163,184,0.14)',
    borderColor: 'rgba(148,163,184,0.35)',
    valueMultiplier: 1.0,
    collectionPoints: 10,
    availability: 'Sınırsız',
    stockCap: 0,
    perkSummary: 'Günlük ticaret ve temel kullanım ürünü.',
  },
  yaygin: {
    id: 'yaygin',
    rank: 2,
    label: 'Yaygın',
    shortLabel: 'YAY',
    color: '#34D399',
    bgSoft: 'rgba(52,211,153,0.14)',
    borderColor: 'rgba(52,211,153,0.38)',
    valueMultiplier: 1.15,
    collectionPoints: 25,
    availability: 'Bol',
    stockCap: 0,
    perkSummary: 'Yüksek talep, hızlı alım-satım likiditesi.',
  },
  nadir: {
    id: 'nadir',
    rank: 3,
    label: 'Nadir',
    shortLabel: 'NDR',
    color: '#38BDF8',
    bgSoft: 'rgba(56,189,248,0.14)',
    borderColor: 'rgba(56,189,248,0.42)',
    valueMultiplier: 1.45,
    collectionPoints: 60,
    availability: 'Sınırlı',
    stockCap: 50,
    perkSummary: '+%10 prestij ve kira/satış talep artışı.',
  },
  cok_nadir: {
    id: 'cok_nadir',
    rank: 4,
    label: 'Çok Nadir',
    shortLabel: 'ÇND',
    color: '#60A5FA',
    bgSoft: 'rgba(96,165,250,0.16)',
    borderColor: 'rgba(96,165,250,0.48)',
    valueMultiplier: 1.85,
    collectionPoints: 110,
    availability: 'Çok Sınırlı',
    stockCap: 25,
    perkSummary: '+%18 değer koruma ve yüksek itibar katkısı.',
  },
  epik: {
    id: 'epik',
    rank: 5,
    label: 'Epik',
    shortLabel: 'EPK',
    color: '#C084FC',
    bgSoft: 'rgba(192,132,252,0.16)',
    borderColor: 'rgba(192,132,252,0.50)',
    valueMultiplier: 2.4,
    collectionPoints: 220,
    availability: 'Sezonluk',
    stockCap: 12,
    perkSummary: '+%25 koleksiyon primi ve VIP müşteri ilgisi.',
  },
  efsanevi: {
    id: 'efsanevi',
    rank: 6,
    label: 'Efsanevi',
    shortLabel: 'EFS',
    color: '#F59E0B',
    bgSoft: 'rgba(245,158,11,0.16)',
    borderColor: 'rgba(245,158,11,0.55)',
    valueMultiplier: 3.3,
    collectionPoints: 420,
    availability: 'Sertifikalı Seri',
    stockCap: 5,
    perkSummary: '+%35 uzun vadeli değer artışı ve liderlik bonusu.',
  },
  ozel_koleksiyon: {
    id: 'ozel_koleksiyon',
    rank: 7,
    label: 'Özel Koleksiyon',
    shortLabel: 'ÖZL',
    color: '#FB7185',
    bgSoft: 'rgba(251,113,133,0.16)',
    borderColor: 'rgba(251,113,133,0.55)',
    valueMultiplier: 4.5,
    collectionPoints: 700,
    availability: 'Tekil Numaralı',
    stockCap: 3,
    perkSummary: 'Özel üretim sertifikası, yüksek müzayede değeri.',
  },
  premium_koleksiyon: {
    id: 'premium_koleksiyon',
    rank: 8,
    label: 'Premium Koleksiyon',
    shortLabel: 'PRM',
    color: '#D5AD63',
    bgSoft: 'rgba(213,173,99,0.22)',
    borderColor: 'rgba(213,173,99,0.75)',
    valueMultiplier: 6.2,
    collectionPoints: 1200,
    availability: 'Müzayede / Çok Nadir',
    stockCap: 1,
    perkSummary: 'En üst prestij sınıfı; sergi ve holding çarpanı sağlar.',
  },
};

export function getRarityMeta(tier?: RarityTier): RarityMeta {
  return RARITY_META[tier ?? 'standart'] ?? RARITY_META.standart;
}

export function computeCollectionScore(tiers: RarityTier[]): number {
  return tiers.reduce((sum, t) => sum + getRarityMeta(t).collectionPoints, 0);
}
