export type VehiclePhotoSlot = 'front' | 'rear' | 'side' | 'interior';
export type RealEstatePhotoSlot = 'exterior' | 'living' | 'kitchen' | 'bedroom' | 'bathroom';
export type MediaSlot = VehiclePhotoSlot | RealEstatePhotoSlot;

export const VEHICLE_SLOTS: Array<{ id: VehiclePhotoSlot; label: string }> = [
  { id: 'front', label: 'Ön Görünüş' },
  { id: 'side', label: 'Yan Görünüş' },
  { id: 'rear', label: 'Arka Görünüş' },
  { id: 'interior', label: 'İç Mekân' },
];

export const REAL_ESTATE_SLOTS: Array<{ id: RealEstatePhotoSlot; label: string }> = [
  { id: 'exterior', label: 'Dış Cephe' },
  { id: 'living', label: 'Salon' },
  { id: 'kitchen', label: 'Mutfak' },
  { id: 'bedroom', label: 'Oda' },
  { id: 'bathroom', label: 'Banyo' },
];

export interface VehicleMetaDetails {
  chassisCode: string;
  color: string;
  powerHp: string;
}

/** Real chassis/generation codes & factory colors matched per exact catalog vehicle ID */
export const VEHICLE_EXACT_META: Record<string, VehicleMetaDetails> = {
  'veh-mb-e': { chassisCode: 'W214', color: 'Obsidyen Siyah Metalik', powerHp: '204 HP + 23 HP MHEV' },
  'veh-bmw-3': { chassisCode: 'G20 LCI', color: 'Mineral Grisi Metalik', powerHp: '170 HP' },
  'veh-audi-a4': { chassisCode: 'B9 FL', color: 'Floret Gümüş Metalik', powerHp: '204 HP' },
  'veh-porsche-911': { chassisCode: '992.2', color: 'GT Gümüş Metalik', powerHp: '394 HP' },
  'veh-tesla-y': { chassisCode: 'Type 005', color: 'İnci Beyazı', powerHp: '514 HP (AWD)' },
  'veh-byd-seal': { chassisCode: 'DM-i', color: 'Zaman Grisi', powerHp: '218 HP (PHEV)' },
  'veh-volvo-xc90': { chassisCode: 'SPA II', color: 'Denim Mavisi', powerHp: '455 HP (T8)' },
  'veh-vw-golf': { chassisCode: 'Mk8 (CD1)', color: 'Aytaşı Grisi', powerHp: '150 HP' },
  'veh-toyota-corolla': { chassisCode: 'E210 FL', color: 'Sedefli Beyaz', powerHp: '140 HP' },
  'veh-honda-civic': { chassisCode: 'FE (11. Nesil)', color: 'Platin Gri', powerHp: '182 HP' },
  'veh-renault-megane': { chassisCode: 'LFB', color: 'Kaya Grisi', powerHp: '140 HP' },
  'veh-peugeot-3008': { chassisCode: 'P64', color: 'Obsession Mavi', powerHp: '136 HP' },
  'veh-ford-transit': { chassisCode: 'V363', color: 'Buz Beyazı', powerHp: '170 HP' },
  'veh-fiat-egea': { chassisCode: '356 FL', color: 'Bulut Beyazı', powerHp: '95 HP' },
  'veh-honda-moto': { chassisCode: 'JK05', color: 'Mat Galaksi Siyahı', powerHp: '12.5 HP' },
  'veh-ren-clio': { chassisCode: 'BF (Phase 2)', color: 'Mercan Turuncu', powerHp: '90 HP' },
  'veh-hyu-i20': { chassisCode: 'BC3 FL', color: 'Atlas Beyazı', powerHp: '100 HP' },
  'veh-fer-296': { chassisCode: 'F171', color: 'Rosso Corsa', powerHp: '830 HP' },
  'veh-lam-rev': { chassisCode: 'LB744', color: 'Arancio Apodis', powerHp: '1015 HP' },
  'veh-mb-s580': { chassisCode: 'W223', color: 'Obsidyen Siyah', powerHp: '503 HP' },
  'veh-bmw-760': { chassisCode: 'G70', color: 'Oxide Grey', powerHp: '544 HP' },
  'veh-ford-ranger': { chassisCode: 'P703', color: 'Cyber Orange', powerHp: '240 HP' },
  'veh-toy-hilux': { chassisCode: 'AN120 FL', color: 'Koyu Gri Metalik', powerHp: '204 HP' },
  'veh-mb-sprinter': { chassisCode: 'W907', color: 'Arktik Beyaz', powerHp: '170 HP' },
  'veh-vw-caravelle': { chassisCode: 'T6.1', color: 'Refleks Gümüş', powerHp: '150 HP' },
  'veh-volvo-fh16': { chassisCode: 'FH5', color: 'Buz Mavisi', powerHp: '750 HP' },
  'veh-mb-actros': { chassisCode: 'MP5', color: 'Grafit Gri', powerHp: '510 HP' },
  'veh-cls-mustang': { chassisCode: '1st Gen', color: 'Highland Green', powerHp: '271 HP' },
  'veh-cls-porsche964': { chassisCode: '964', color: 'Guards Red', powerHp: '250 HP' },
  'veh-rare-gt2rs': { chassisCode: '991.2', color: 'GT Silver', powerHp: '700 HP' },
  'veh-audi-etrongt': { chassisCode: 'J1 FL', color: 'Tactical Green', powerHp: '646 HP' },
  'veh-mb-g63': { chassisCode: 'W465', color: 'Matte Graphite', powerHp: '585 HP' },
  'veh-togg-t10x': { chassisCode: 'C-SUV', color: 'Anadolu Kırmızısı', powerHp: '218 HP' },
};

export interface VerifiedPhotoRecord {
  key: string; // `${entityType}:${entityId}:${slot}`
  entityType: 'vehicle' | 'property';
  entityId: string;
  slot: MediaSlot;
  url: string;
  sourceName: string;
  sourceUrl: string;
  licenseType: string;
  verifiedByAdmin: boolean;
  updatedAt: string;
}

const STORAGE_KEY = 'esnaf_verified_media_v1';

export function buildMediaKey(
  entityType: 'vehicle' | 'property',
  entityId: string,
  slot: MediaSlot
): string {
  return `${entityType}:${entityId}:${slot}`;
}

export function loadVerifiedMediaMap(): Record<string, VerifiedPhotoRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, VerifiedPhotoRecord>) : {};
  } catch {
    return {};
  }
}

export function saveVerifiedMediaRecord(record: VerifiedPhotoRecord): Record<string, VerifiedPhotoRecord> {
  const current = loadVerifiedMediaMap();
  const next = { ...current, [record.key]: record };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function removeVerifiedMediaRecord(key: string): Record<string, VerifiedPhotoRecord> {
  const current = loadVerifiedMediaMap();
  const next = { ...current };
  delete next[key];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function getVerifiedPhoto(
  map: Record<string, VerifiedPhotoRecord>,
  entityType: 'vehicle' | 'property',
  entityId: string,
  slot: MediaSlot
): VerifiedPhotoRecord | null {
  const rec = map[buildMediaKey(entityType, entityId, slot)];
  if (!rec || !rec.url.trim() || !rec.verifiedByAdmin) return null;
  return rec;
}

export function countVerifiedSlots(
  map: Record<string, VerifiedPhotoRecord>,
  entityType: 'vehicle' | 'property',
  entityId: string
): { verified: number; total: number } {
  const slots = entityType === 'vehicle' ? VEHICLE_SLOTS : REAL_ESTATE_SLOTS;
  let verified = 0;
  for (const s of slots) {
    if (getVerifiedPhoto(map, entityType, entityId, s.id)) verified += 1;
  }
  return { verified, total: slots.length };
}
