export type FamilyTabId =
  | 'home'
  | 'city'
  | 'real_estate'
  | 'cars'
  | 'pets'
  | 'market'
  | 'businesses'
  | 'factories'
  | 'life'
  | 'collections'
  | 'economy'
  | 'community'
  | 'settings';

export type FamilyRarityTier =
  | 'standart'
  | 'yaygin'
  | 'nadir'
  | 'cok_nadir'
  | 'epik'
  | 'efsanevi'
  | 'ozel_koleksiyon';

export interface FamilyRarityMeta {
  id: FamilyRarityTier;
  label: string;
  color: string;
  softBg: string;
  priceMult: number;
  points: number;
  availability: string;
  order: number;
}

export interface CharacterProfile {
  username: string;
  displayName: string;
  avatarColor: string;
  hairStyle: 'Klasik' | 'Dalgalı' | 'Kısa' | 'Topuz' | 'Şapkalı';
  outfitStyle: 'Günlük' | 'Esnaf Önlüğü' | 'Spor' | 'Şık Takım' | 'Doğa Gezisi';
  accessory: 'Yok' | 'Gözlük' | 'Saat' | 'Atkı' | 'Fotoğraf Makinesi';
  bio: string;
}

export interface AuthSnapshot {
  uid: string | null;
  email: string | null;
  displayName: string | null;
  provider: 'local' | 'guest' | 'google' | 'apple';
  isAdmin: boolean;
}

export type HomeCategory =
  | 'Stüdyo'
  | '1+1'
  | '2+1'
  | '3+1'
  | 'Rezidans'
  | 'Dubleks'
  | 'Villa'
  | 'Deniz Manzaralı Villa'
  | 'Dağ Evi'
  | 'Çiftlik Evi'
  | 'Malikâne'
  | 'Özel Koleksiyon Evi';

export interface HomeCatalogItem {
  id: string;
  name: string;
  category: HomeCategory;
  rarity: FamilyRarityTier;
  cityPlate: number;
  areaM2: number;
  rooms: string;
  buildingAge: number;
  price: number;
  monthlyRent: number;
  hasGardenDefault: boolean;
  hasPoolDefault: boolean;
  hasGarageDefault: boolean;
  description: string;
}

export interface OwnedHome {
  uid: string;
  catalogId: string;
  name: string;
  category: HomeCategory;
  rarity: FamilyRarityTier;
  cityPlate: number;
  district: string;
  areaM2: number;
  rooms: string;
  buildingAge: number;
  purchasePrice: number;
  monthlyRent: number;
  furnished: boolean;
  decorated: boolean;
  hasGarden: boolean;
  hasPool: boolean;
  hasGarage: boolean;
  rentedOut: boolean;
  isPrimaryResidence: boolean;
  acquiredAt: string;
}

export type CarCategory =
  | 'Sedan'
  | 'Hatchback'
  | 'SUV'
  | 'Elektrikli'
  | 'Hibrit'
  | 'Spor'
  | 'Lüks'
  | 'Klasik'
  | 'Ticari'
  | 'Nadir Koleksiyon';

export interface CarCatalogItem {
  id: string;
  brand: string;
  model: string;
  year: number;
  chassisCode: string;
  trimPackage: string;
  engineSpec: string;
  powerHp: string;
  fuelType: 'Benzin' | 'Dizel' | 'Hibrit' | 'Elektrikli';
  category: CarCategory;
  rarity: FamilyRarityTier;
  defaultColor: string;
  price: number;
  monthlyMaintenance: number;
  verifiedMetaId?: string;
}

export interface OwnedCar {
  uid: string;
  catalogId: string;
  brand: string;
  model: string;
  year: number;
  chassisCode: string;
  category: CarCategory;
  rarity: FamilyRarityTier;
  purchasePrice: number;
  color: string;
  rimStyle: 'Standart' | 'Çok Kollu' | 'Sportif' | 'Klasik Krom';
  trimStyle: 'Standart' | 'Ahşap Detay' | 'Alüminyum' | 'Özel Dikiş';
  fuelPct: number;
  healthPct: number;
  km: number;
  acquiredAt: string;
}

export type PetCategory =
  | 'Kediler'
  | 'Köpekler'
  | 'Kuşlar'
  | 'Tavşanlar'
  | 'Balıklar'
  | 'Diğer'
  | 'Nadir Koleksiyon';

export interface PetCatalogItem {
  id: string;
  species: string;
  breed: string;
  category: PetCategory;
  rarity: FamilyRarityTier;
  adoptionFee: number;
  dailyCareCost: number;
  habitatLabel: string;
  temperament: string;
}

export interface OwnedPet {
  uid: string;
  catalogId: string;
  name: string;
  species: string;
  breed: string;
  category: PetCategory;
  rarity: FamilyRarityTier;
  happiness: number; // 0-100
  health: number; // 0-100
  hunger: number; // 0-100 (100 = tok)
  grooming: number; // 0-100
  habitatLevel: number; // 1-3
  hasToy: boolean;
  hasBed: boolean;
  lastVetVisit: string | null;
  adoptedAt: string;
}

export interface PetCareItem {
  id: string;
  name: string;
  kind: 'Mama' | 'Bakım' | 'Oyuncak' | 'Yatak' | 'Yaşam Alanı' | 'Veteriner';
  price: number;
  happinessBoost: number;
  healthBoost: number;
  hungerBoost: number;
  groomingBoost: number;
  description: string;
}

export type MarketCategory =
  | 'Gıda'
  | 'İçecek'
  | 'Giyim'
  | 'Elektronik'
  | 'Mobilya'
  | 'Ev Dekorasyonu'
  | 'Oyuncak'
  | 'Evcil Hayvan Ürünleri'
  | 'Bahçe Ürünleri'
  | 'Teknoloji';

export interface MarketCatalogItem {
  id: string;
  brand: string;
  name: string;
  category: MarketCategory;
  rarity: FamilyRarityTier;
  price: number;
  unit: string;
  description: string;
  homeComfortBonus?: number;
}

export interface InventoryItem {
  itemId: string;
  name: string;
  brand: string;
  category: string;
  quantity: number;
  unitPrice: number;
  rarity: FamilyRarityTier;
}

export type BusinessTypeId =
  | 'market'
  | 'kafe'
  | 'restoran'
  | 'pastane'
  | 'otel'
  | 'arac_galerisi'
  | 'emlak_ofisi'
  | 'mobilya_magazasi'
  | 'teknoloji_magazasi'
  | 'fabrika'
  | 'lojistik_sirketi'
  | 'cicekci'
  | 'pet_shop'
  | 'oyuncak_magazasi';

export interface BusinessCatalogItem {
  id: BusinessTypeId;
  name: string;
  sector: string;
  setupCost: number;
  baseRevenuePerCycle: number;
  baseExpensePerCycle: number;
  maxStaff: number;
  staffWage: number;
  stockCost: number;
  description: string;
  mediaKey: 'city' | 'bakery' | 'park' | 'home' | 'flower' | 'factory';
}

export interface OwnedBusiness {
  uid: string;
  typeId: BusinessTypeId;
  customName: string;
  cityPlate: number;
  district: string;
  level: number;
  staffCount: number;
  stockPct: number; // 0-100
  satisfactionPct: number; // 0-100
  dailyRevenue: number;
  dailyExpense: number;
  totalEarned: number;
  lastCollectedAt: number;
  openedAt: string;
}

export type FactoryTypeId =
  | 'gida'
  | 'mobilya'
  | 'tekstil'
  | 'oyuncak'
  | 'elektronik'
  | 'insaat'
  | 'ambalaj';

export interface FactoryCatalogItem {
  id: FactoryTypeId;
  name: string;
  outputProduct: string;
  rawMaterialName: string;
  setupCost: number;
  rawMaterialBatchCost: number;
  machineUpgradeCost: number;
  baseCapacity: number;
  cycleSeconds: number;
  saleValuePerUnit: number;
  description: string;
}

export interface OwnedFactory {
  uid: string;
  typeId: FactoryTypeId;
  customName: string;
  cityPlate: number;
  district: string;
  machines: number;
  workers: number;
  rawMaterialUnits: number;
  finishedUnits: number;
  capacity: number;
  activeJobEndsAt: number | null;
  activeJobUnits: number;
  totalProduced: number;
  openedAt: string;
}

export interface LifeActivity {
  id: string;
  title: string;
  category: 'Aile' | 'Doğa' | 'Evcil Hayvan' | 'Ev' | 'Alışveriş' | 'Tatil';
  cost: number;
  energyGain: number;
  happinessGain: number;
  xpGain: number;
  description: string;
}

export interface CollectionCatalogItem {
  id: string;
  name: string;
  category: 'Ev' | 'Araç' | 'Pati Aksesuarı' | 'Dekorasyon' | 'Hatıra';
  rarity: FamilyRarityTier;
  price: number;
  description: string;
}

export interface FamilyTransaction {
  id: string;
  date: string;
  kind: 'income' | 'expense' | 'bank' | 'loan' | 'asset';
  category: string;
  description: string;
  amount: number;
}

export interface SafeChatMessage {
  id: string;
  author: string;
  cityName: string;
  text: string;
  source: 'player' | 'local_sim';
  createdAt: string;
}

export interface PartnershipRecord {
  id: string;
  partnerName: string;
  sector: string;
  cityPlate: number;
  sharePct: number;
  invested: number;
  cycleReturn: number;
  source: 'local_sim';
  active: boolean;
}

export interface CityShipment {
  id: string;
  fromPlate: number;
  toPlate: number;
  cargoName: string;
  value: number;
  fee: number;
  status: 'yolda' | 'teslim_edildi';
  etaAt: number;
  createdAt: string;
}

export interface LoanRecord {
  id: string;
  label: string;
  principal: number;
  remaining: number;
  interestRatePct: number;
  takenAt: string;
}

export interface BranchCity {
  plate: number;
  district: string;
  openedAt: string;
  level: number;
}

export interface FamilyState {
  version: number;
  onboarded: boolean;
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  character: CharacterProfile;
  auth: AuthSnapshot;
  cityPlate: number;
  district: string;
  cash: number;
  bankBalance: number;
  companyTreasury: number;
  xp: number;
  level: number;
  familyHappiness: number;
  dayCount: number;
  lastPlayedAt: string;
  branches: BranchCity[];
  homes: OwnedHome[];
  cars: OwnedCar[];
  pets: OwnedPet[];
  inventory: InventoryItem[];
  businesses: OwnedBusiness[];
  factories: OwnedFactory[];
  collections: string[];
  loans: LoanRecord[];
  transactions: FamilyTransaction[];
  chatMessages: SafeChatMessage[];
  partnerships: PartnershipRecord[];
  shipments: CityShipment[];
  vacationVisitedPlates: number[];
}
