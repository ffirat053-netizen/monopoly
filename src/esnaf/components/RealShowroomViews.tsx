import { useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  Building2,
  CameraOff,
  Car,
  CheckCircle2,
  Cpu,
  Factory,
  Fuel,
  Gauge,
  Info,
  MapPin,
  Package,
  Play,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react';
import {
  INDUSTRIAL_MACHINES,
  IndustrialMachine,
  MARKET_PRODUCTS,
  MarketCategory,
  REAL_ESTATE_LISTINGS,
  REAL_VEHICLES,
  RealEstateCategory,
  RealEstateItem,
  RealVehicle,
  VehicleCategory,
  loadCustomCatalog,
} from '../realWorldCatalog';
import {
  FASHION_CATALOG_ITEMS,
  GLOBAL_EXTRA_PROPERTIES,
  getCityById,
  getWorldConditions,
} from '../globalCatalog';
import { formatTL, grantXpAndTrack, nowClock, pushNews, recordTx } from '../storage';
import { EsnafAppId, EsnafState, OwnedAsset, PlayerTradeListing, RetailShelfItem } from '../types';
import { GlobalWorldMap } from './GlobalWorldMap';
import { Turkey81MapView } from './Turkey81MapView';
import { MediaGalleryModal } from './MediaGalleryModal';
import {
  EXPANDED_MARKET_PRODUCTS,
  EXPANDED_REAL_ESTATE,
  EXPANDED_VEHICLES,
  WHOLESALE_SUPPLIERS,
} from '../expansionCatalog';
import { RARITY_ORDER, RarityTier, getRarityMeta } from '../rarity';
import {
  VEHICLE_EXACT_META,
  countVerifiedSlots,
  getVerifiedPhoto,
  loadVerifiedMediaMap,
} from '../verifiedMedia';

export type RealShowroomAppId = 'bayi' | 'piyasa' | 'emlak' | 'sanayi' | 'ekipman' | 'sehirlerarasi';

export function isRealShowroomApp(id: EsnafAppId): id is RealShowroomAppId {
  return ['bayi', 'piyasa', 'emlak', 'sanayi', 'ekipman', 'sehirlerarasi'].includes(id);
}

interface RealShowroomViewsProps {
  appId: RealShowroomAppId;
  state: EsnafState;
  onUpdateState: (updater: (prev: EsnafState) => EsnafState) => void;
  onNotify: (text: string, tone?: 'ok' | 'err' | 'gold') => void;
  onBack: () => void;
  onOpenApp: (id: EsnafAppId) => void;
}

const VEHICLE_CATS: string[] = [
  'Tümü',
  'Ekonomik',
  'Sedan',
  'Hatchback',
  'SUV',
  'Elektrikli',
  'Hibrit',
  'Spor',
  'Süper Otomobil',
  'Lüks',
  'Pickup',
  'Ticari',
  'Minibüs',
  'Kamyon',
  'Klasik',
  'Koleksiyon',
  'Nadir Özel Üretim',
  'Sıfır',
  'İkinci El',
  'Motosiklet',
];

const MARKET_CATS: string[] = [
  'Tümü',
  'Gıda',
  'İçecek',
  'Atıştırmalık',
  'Temizlik',
  'Kişisel bakım',
  'Elektronik',
  'Ev ürünleri',
  'Giyim',
  'Oyuncak',
  'Evcil hayvan ürünleri',
  'Hırdavat',
  'Kırtasiye',
  'Teknoloji',
  'Moda',
];

const REAL_ESTATE_CATS: string[] = [
  'Tümü',
  'Stüdyo Daire',
  '1+1 Daire',
  '2+1 Daire',
  '3+1 Daire',
  'Lüks Rezidans',
  'Penthouse',
  'Villa',
  'Deniz Manzaralı Villa',
  'Dağ Evi',
  'Çiftlik Evi',
  'Malikâne',
  'Tarihi Konak',
  'Özel Tasarım Ev',
  'Nadir Koleksiyon Evi',
  'Satılık Daire',
  'Rezidans',
  'Dükkân',
  'Ofis',
  'Depo',
  'Fabrika',
  'Arsa',
  'Otel',
  'AVM',
];

export function RealShowroomViews({
  appId,
  state,
  onUpdateState,
  onNotify,
  onBack,
  onOpenApp,
}: RealShowroomViewsProps) {
  // Vehicle gallery state
  const [vehCat, setVehCat] = useState<string>('Tümü');
  const [vehBrand, setVehBrand] = useState<string>('Tümü');
  const [vehRarity, setVehRarity] = useState<RarityTier | 'all'>('all');
  const [vehTab, setVehTab] = useState<'all' | 'rare' | 'garage'>('all');
  const [selectedVehicle, setSelectedVehicle] = useState<(RealVehicle & { rarity?: RarityTier; maintenanceCost?: number; insuranceYearly?: number; taxYearly?: number }) | null>(null);

  // Market wholesale + dual-layer live player market state
  const [mktCat, setMktCat] = useState<string>('Tümü');
  const [mktBrand, setMktBrand] = useState<string>('Tümü');
  const [mktTab, setMktTab] = useState<'sim' | 'players' | 'shelves'>('sim');
  const [listBrand, setListBrand] = useState('Ülker');
  const [listName, setListName] = useState('');
  const [listQty, setListQty] = useState('10');
  const [listPrice, setListPrice] = useState('1500');

  // Real estate state
  const [reCat, setReCat] = useState<string>('Tümü');
  const [reRarity, setReRarity] = useState<RarityTier | 'all'>('all');
  const [reTab, setReTab] = useState<'market' | 'owned'>('market');
  const [selectedProperty, setSelectedProperty] = useState<(RealEstateItem & { rarity?: RarityTier; view?: string; interiorStyle?: string; gardenPool?: string; garage?: string; maintenanceCost?: number }) | null>(null);

  // Industrial machine active run timers (local state persisted cleanly on collect)
  const [machineRuns, setMachineRuns] = useState<Record<string, number>>({});
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [mapMode, setMapMode] = useState<'tr81' | 'world'>('tr81');

  const customCatalog = useMemo(() => loadCustomCatalog(), []);
  const verifiedMediaMap = useMemo(() => loadVerifiedMediaMap(), [appId, selectedVehicle, selectedProperty]);
  const currentCity = useMemo(() => getCityById(state.currentCityId), [state.currentCityId]);
  const world = useMemo(() => getWorldConditions(), []);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const titleMap: Record<RealShowroomAppId, { title: string; sub: string }> = {
    bayi: { title: 'Otomobil Galerisi', sub: `${currentCity.name} · Gerçek marka & model kataloğu` },
    piyasa: { title: 'Küresel Pazar & Mağaza', sub: 'Çift katmanlı ekonomi · Moda, gıda & elektronik' },
    emlak: { title: 'Uluslararası Emlak Portalı', sub: `${currentCity.name} endeksi ×${currentCity.realEstateIdx.toFixed(2)}` },
    sanayi: { title: 'Sanayi & Üretim Makineleri', sub: `Enerji ×${world.energyMult.toFixed(2)} · ${world.season}` },
    ekipman: { title: 'Endüstriyel Ekipmanlar', sub: 'Bosch, Siemens, ABB, Makita, Hilti & CAT' },
    sehirlerarasi: { title: 'Türkiye 81 İl & Dünya Haritası', sub: '81 il açık · Şube, ilçe & uluslararası lojistik' },
  };

  // --- 1. GERÇEK OTOMOBİL GALERİSİ (33 Araç, 16 Kategori, Nadir Galeri & Garaj) ---
  const renderVehicleGallery = () => {
    const mergedVehicles: Array<RealVehicle & { rarity: RarityTier; maintenanceCost: number; insuranceYearly: number; taxYearly: number; allCats: string[] }> = [
      ...REAL_VEHICLES.map((v) => ({
        ...v,
        rarity: (v.brand === 'Porsche' ? 'epik' : v.brand === 'Mercedes-Benz' || v.brand === 'Volvo' ? 'nadir' : v.fuel === 'Elektrik' ? 'cok_nadir' : 'yaygin') as RarityTier,
        maintenanceCost: Math.round(v.gamePrice * 0.015),
        insuranceYearly: Math.round(v.gamePrice * 0.025),
        taxYearly: Math.round(v.gamePrice * 0.012),
        allCats: v.categories as string[],
      })),
      ...EXPANDED_VEHICLES.map((ev) => ({
        id: ev.id,
        brandId: ev.brand.toLowerCase(),
        brand: ev.brand,
        model: ev.model,
        year: ev.year,
        categories: ev.categories as unknown as VehicleCategory[],
        allCats: ev.categories as string[],
        engine: ev.engine,
        fuel: ev.fuel,
        transmission: ev.transmission,
        km: ev.km,
        trim: ev.trim,
        condition: (ev.condition === 'Sıfır' ? 'Sıfır' : 'İkinci El') as 'Sıfır' | 'İkinci El',
        seller: ev.seller,
        city: ev.city,
        gamePrice: ev.gamePrice,
        image: '',
        priceSourceNote: 'Sanal oyun fiyatı',
        licenseInfo: 'Doğrulanmış lisanslı fotoğraf bekleniyor',
        updatedAt: '2026-12-23',
        rarity: ev.rarity,
        maintenanceCost: ev.maintenanceCost,
        insuranceYearly: ev.insuranceYearly,
        taxYearly: ev.taxYearly,
      })),
    ];

    const brands = ['Tümü', ...Array.from(new Set(mergedVehicles.map((v) => v.brand)))];
    const baseList =
      vehTab === 'rare'
        ? mergedVehicles.filter((v) =>
            ['nadir', 'cok_nadir', 'epik', 'efsanevi', 'ozel_koleksiyon', 'premium_koleksiyon'].includes(v.rarity)
          )
        : mergedVehicles;

    const filtered = baseList.filter((v) => {
      const okCat = vehCat === 'Tümü' || v.allCats.includes(vehCat);
      const okBrand = vehBrand === 'Tümü' || v.brand === vehBrand;
      const okRar = vehRarity === 'all' || v.rarity === vehRarity;
      return okCat && okBrand && okRar;
    });

    const ownedVehicles = state.assets.filter((a) => a.category === 'vasita');
    const garageState = state.vehicleGarageState ?? {};

    const serviceVehicle = (assetId: string, action: 'fuel' | 'service' | 'insure') => {
      const cost = action === 'fuel' ? 1800 : action === 'service' ? 6500 : 12000;
      if (state.cash < cost) return onNotify(`Bu işlem için ${formatTL(cost)} gerekli.`, 'err');
      onUpdateState((p) => {
        const cur = (p.vehicleGarageState ?? {})[assetId] ?? { fuelPct: 68, healthPct: 86, km: 14500, insured: false, lastServiceAt: Date.now() };
        const next =
          action === 'fuel'
            ? { ...cur, fuelPct: 100 }
            : action === 'service'
              ? { ...cur, healthPct: 100, lastServiceAt: Date.now() }
              : { ...cur, insured: true };
        return recordTx(
          {
            ...p,
            cash: p.cash - cost,
            vehicleGarageState: { ...(p.vehicleGarageState ?? {}), [assetId]: next },
          },
          action === 'fuel' ? 'Araç yakıt / şarj dolumu' : action === 'service' ? 'Araç periyodik bakım' : 'Araç kasko & sigorta',
          -cost,
          'Gider'
        );
      });
      onNotify(action === 'fuel' ? 'Depo / batarya %100 doldu!' : action === 'service' ? 'Araç bakımı tamamlandı!' : 'Yıllık kasko aktif edildi!');
    };

    const sellOwnedVehicle = (asset: OwnedAsset) => {
      const gs = garageState[asset.id] ?? { fuelPct: 75, healthPct: 90, km: 10000, insured: false, lastServiceAt: Date.now() };
      const payout = Math.round(asset.value * (0.78 + (gs.healthPct / 100) * 0.14));
      onUpdateState((p) =>
        recordTx(
          grantXpAndTrack(
            {
              ...p,
              cash: p.cash + payout,
              assets: p.assets.filter((x) => x.id !== asset.id),
            },
            25,
            'trades',
            1
          ),
          `${asset.name} takas / satış`,
          payout,
          'Gelir'
        )
      );
      onNotify(`${asset.name} satıldı (+${formatTL(payout)})`);
    };

    const buyVehicle = (v: RealVehicle) => {
      if (state.cash < v.gamePrice) return onNotify('Bu araç için bakiye yetersiz.', 'err');
      const asset: OwnedAsset = {
        id: `a-veh-${Date.now()}`,
        name: `${v.brand} ${v.model} (${v.year})`,
        category: 'vasita',
        purchasePrice: v.gamePrice,
        value: Math.round(v.gamePrice * 1.04),
        restored: true,
        image: v.image,
        boughtAt: Date.now(),
      };
      onUpdateState((p) =>
        pushNews(
          recordTx(
            grantXpAndTrack(
              {
                ...p,
                cash: p.cash - v.gamePrice,
                reputation: p.reputation + 15,
                assets: [asset, ...p.assets],
                vehicleGarageState: {
                  ...(p.vehicleGarageState ?? {}),
                  [asset.id]: { fuelPct: 100, healthPct: 100, km: v.km, insured: false, lastServiceAt: Date.now() },
                },
              },
              50,
              'trades',
              1
            ),
            `${v.brand} ${v.model} satın alımı`,
            -v.gamePrice,
            'Yatırım'
          ),
          `${p.playerName}, ${v.year} ${v.brand} ${v.model} aracını garajına ekledi!`,
          v.image,
          'Piyasa'
        )
      );
      setSelectedVehicle(null);
      onNotify(`${v.brand} ${v.model} garajına eklendi!`);
    };

    return (
      <div className="space-y-3.5 es-fade-up">
        <div className="grid grid-cols-3 gap-1.5 bg-[var(--es-surface-2)] p-1 rounded-2xl">
          {[
            { id: 'all', label: `Galeri (${mergedVehicles.length})` },
            { id: 'rare', label: 'Nadir & Özel' },
            { id: 'garage', label: `Garajım (${ownedVehicles.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setVehTab(t.id as 'all' | 'rare' | 'garage')}
              className={`min-h-[38px] rounded-xl text-[11.5px] font-bold cursor-pointer ${
                vehTab === t.id ? 'bg-[#D5AD63] text-[#101B2D]' : 'text-[var(--es-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {vehTab === 'garage' ? (
          <div className="space-y-2.5">
            {ownedVehicles.length === 0 ? (
              <div className="es-card rounded-3xl p-8 text-center text-[12.5px] text-[var(--es-muted)]">
                Garajında henüz araç yok. Galeriden sıfır, ikinci el veya koleksiyon aracı satın al.
              </div>
            ) : (
              ownedVehicles.map((av) => {
                const gs = garageState[av.id] ?? { fuelPct: 72, healthPct: 88, km: 12000, insured: false, lastServiceAt: Date.now() };
                return (
                  <div key={av.id} className="es-card rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[14.5px] font-bold">{av.name}</div>
                        <div className="text-[11px] font-mono text-[var(--es-muted)]">
                          Değer: {formatTL(av.value)} · {gs.km.toLocaleString('tr-TR')} km · {gs.insured ? 'Sigortalı' : 'Sigortasız'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => sellOwnedVehicle(av)}
                        className="px-3 py-1.5 rounded-xl bg-[#0D9972] text-white text-[11px] font-bold cursor-pointer"
                      >
                        Takas / Sat
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10.5px] font-mono">
                      <div>Yakıt/Şarj: %{gs.fuelPct}<div className="h-1.5 rounded-full bg-[var(--es-surface-2)] mt-1 overflow-hidden"><div className="h-full bg-[#38BDF8]" style={{ width: `${gs.fuelPct}%` }} /></div></div>
                      <div>Kondisyon: %{gs.healthPct}<div className="h-1.5 rounded-full bg-[var(--es-surface-2)] mt-1 overflow-hidden"><div className="h-full bg-[#0D9972]" style={{ width: `${gs.healthPct}%` }} /></div></div>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button type="button" onClick={() => serviceVehicle(av.id, 'fuel')} className="min-h-[34px] rounded-xl bg-[var(--es-surface-2)] text-[10.5px] font-bold cursor-pointer">Yakıt/Şarj (1.8K)</button>
                      <button type="button" onClick={() => serviceVehicle(av.id, 'service')} className="min-h-[34px] rounded-xl bg-[var(--es-surface-2)] text-[10.5px] font-bold cursor-pointer">Bakım (6.5K)</button>
                      <button type="button" disabled={gs.insured} onClick={() => serviceVehicle(av.id, 'insure')} className="min-h-[34px] rounded-xl bg-[#D5AD63] disabled:opacity-45 text-[#101B2D] text-[10.5px] font-bold cursor-pointer">{gs.insured ? 'Sigortalı' : 'Kasko (12K)'}</button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
        <>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {VEHICLE_CATS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setVehCat(c)}
              className={`min-h-[34px] px-3 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                vehCat === c
                  ? 'bg-[#0D9972] border-[#0D9972] text-white'
                  : 'es-card text-[var(--es-text-soft)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={vehBrand}
            onChange={(e) => setVehBrand(e.target.value)}
            className="min-h-[38px] px-3 rounded-xl es-input text-[12px] font-semibold"
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                Marka: {b}
              </option>
            ))}
          </select>
          <select
            value={vehRarity}
            onChange={(e) => setVehRarity(e.target.value as RarityTier | 'all')}
            className="min-h-[38px] px-3 rounded-xl es-input text-[12px] font-semibold"
          >
            <option value="all">Nadirlik: Tümü</option>
            {RARITY_ORDER.map((r) => (
              <option key={r} value={r}>{getRarityMeta(r).label}</option>
            ))}
          </select>
          <span className="text-[11.5px] text-[var(--es-muted)]">
            {filtered.length} model listeleniyor
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filtered.map((v) => {
            const meta = VEHICLE_EXACT_META[v.id];
            const verifiedFront = getVerifiedPhoto(verifiedMediaMap, 'vehicle', v.id, 'front');
            const counts = countVerifiedSlots(verifiedMediaMap, 'vehicle', v.id);
            return (
              <article key={v.id} className="es-card rounded-3xl overflow-hidden flex flex-col justify-between group">
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedVehicle(v)}
                    className="relative w-full h-44 bg-[#0D1626] overflow-hidden flex items-center justify-center cursor-pointer text-left"
                  >
                    {verifiedFront ? (
                      <img
                        src={verifiedFront.url}
                        alt={`${v.year} ${v.brand} ${v.model} - Ön Görünüş`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="px-4 text-center space-y-1.5">
                        <CameraOff className="w-7 h-7 mx-auto text-[#D5AD63]/75" />
                        <div className="text-[12px] font-bold text-[#E2E8F0]">
                          Gerçek fotoğraf bulunamadı
                        </div>
                        <div className="text-[10.5px] text-[#94A3B8]">
                          {v.year} {v.brand} {v.model}{meta ? ` (${meta.chassisCode})` : ''}
                        </div>
                      </div>
                    )}
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg bg-[#101B2D]/90 text-[#D5AD63] text-[10px] font-bold">
                      {v.condition} · {v.year}
                    </span>
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-[#0D9972] text-white text-[10px] font-bold">
                      {v.fuel}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-black/70 text-[#CBD5E1] text-[10px] font-mono">
                      Foto {counts.verified}/{counts.total}
                    </span>
                  </button>
                  <div className="p-4 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wide text-[var(--es-gold)]">
                      <span>{v.brand}</span>
                      {meta && <span className="font-mono text-[10px] text-[var(--es-muted)]">{meta.chassisCode}</span>}
                    </div>
                    <h3 className="text-[15.5px] font-bold">{v.model}</h3>
                    <div className="flex items-center gap-3 text-[11px] text-[var(--es-muted)] pt-0.5">
                      <span className="inline-flex items-center gap-1"><Fuel className="w-3.5 h-3.5" />{v.engine}</span>
                      <span className="inline-flex items-center gap-1"><Gauge className="w-3.5 h-3.5" />{v.km.toLocaleString('tr-TR')} km</span>
                    </div>
                    <div className="text-[11px] text-[var(--es-muted)] truncate">
                      {v.transmission} · {v.trim}{meta ? ` · ${meta.color}` : ''}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px] font-mono">
                      <span
                        className="px-2 py-0.5 rounded-md border font-bold"
                        style={{
                          color: getRarityMeta(v.rarity).color,
                          borderColor: getRarityMeta(v.rarity).borderColor,
                          backgroundColor: getRarityMeta(v.rarity).bgSoft,
                        }}
                      >
                        {getRarityMeta(v.rarity).label}
                      </span>
                      <span className="text-[var(--es-muted)]">Bakım: {formatTL(v.maintenanceCost)}</span>
                    </div>
                  </div>
                </div>
                <div className="px-4 pb-4 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] text-[var(--es-muted)]">Oyun Fiyatı</div>
                    <div className="text-[15.5px] font-extrabold font-mono text-[var(--es-emerald)]">
                      {formatTL(v.gamePrice)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedVehicle(v)}
                      className="min-h-[38px] px-3 rounded-xl es-card-gold text-[var(--es-gold)] text-[12px] font-bold cursor-pointer"
                    >
                      Galeri
                    </button>
                    <button
                      type="button"
                      disabled={state.cash < v.gamePrice}
                      onClick={() => buyVehicle(v)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#0D9972] disabled:opacity-40 text-white text-[12px] font-bold cursor-pointer"
                    >
                      Al
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Multi-Angle Verified Vehicle Gallery Lightbox */}
        {selectedVehicle && (() => {
          const meta = VEHICLE_EXACT_META[selectedVehicle.id];
          return (
            <MediaGalleryModal
              entityType="vehicle"
              entityId={selectedVehicle.id}
              title={`${selectedVehicle.year} ${selectedVehicle.brand} ${selectedVehicle.model}`}
              subtitle={`${selectedVehicle.condition}${meta ? ` · Kasa Kodu: ${meta.chassisCode}` : ''} · ${selectedVehicle.city}`}
              specs={[
                ['Model Yılı', String(selectedVehicle.year)],
                ['Kasa Kodu', meta?.chassisCode ?? 'Belirtilmedi'],
                ['Donanım Paketi', selectedVehicle.trim],
                ['Motor / Güç', meta ? `${selectedVehicle.engine} · ${meta.powerHp}` : selectedVehicle.engine],
                ['Yakıt / Şanzıman', `${selectedVehicle.fuel} · ${selectedVehicle.transmission}`],
                ['Araç Rengi', meta?.color ?? 'Belirtilmedi'],
                ['Kilometre', `${selectedVehicle.km.toLocaleString('tr-TR')} km`],
                ['Satıcı / Konum', `${selectedVehicle.seller} · ${selectedVehicle.city}`],
                ['Fiyat Kaynağı', 'Oyun içi sanal fiyat'],
              ]}
              priceLabel={formatTL(selectedVehicle.gamePrice)}
              buyLabel={`Satın Al · ${formatTL(selectedVehicle.gamePrice)}`}
              canBuy={state.cash >= selectedVehicle.gamePrice}
              mediaMap={verifiedMediaMap}
              onBuy={() => buyVehicle(selectedVehicle)}
              onClose={() => setSelectedVehicle(null)}
            />
          );
        })()}
        </>
        )}
      </div>
    );
  };

  // --- 2. ÇİFT KATMANLI KÜRESEL PAZAR, MODA & 12 MARKET KATEGORİSİ ---
  const renderWholesaleMarket = () => {
    const activeSupplier = WHOLESALE_SUPPLIERS.find((s) => s.id === state.activeSupplierId) ?? WHOLESALE_SUPPLIERS[0];
    const discountMult = 1 - activeSupplier.discountPct / 100;

    const mergedSim = [
      ...MARKET_PRODUCTS.map((p) => ({
        id: p.id,
        brand: p.brand,
        name: p.name,
        category: p.category as string,
        packInfo: p.packSize,
        wholesalePrice: Math.round(p.wholesalePrice * discountMult),
        retailPrice: p.retailPrice,
        stock: p.stock,
        image: p.image,
      })),
      ...EXPANDED_MARKET_PRODUCTS.map((p) => ({
        id: p.id,
        brand: p.brand,
        name: p.name,
        category: p.category as string,
        packInfo: p.packInfo,
        wholesalePrice: Math.round(p.wholesalePrice * discountMult),
        retailPrice: p.retailPrice,
        stock: p.stock,
        image: p.image,
      })),
      ...FASHION_CATALOG_ITEMS.map((f) => ({
        id: f.id,
        brand: f.brand,
        name: f.name,
        category: f.category as string,
        packInfo: f.packInfo,
        wholesalePrice: Math.round(f.wholesalePrice * discountMult),
        retailPrice: f.retailPrice,
        stock: f.stock,
        image: f.image,
      })),
    ];

    const brands = ['Tümü', ...Array.from(new Set(mergedSim.map((p) => p.brand)))];
    const filtered = mergedSim.filter((p) => {
      const okCat = mktCat === 'Tümü' || p.category === mktCat;
      const okBrand = mktBrand === 'Tümü' || p.brand === mktBrand;
      return okCat && okBrand;
    });

    const buyAndSell = (p: (typeof mergedSim)[number]) => {
      if (state.cash < p.wholesalePrice) return onNotify('Toptan alım için bakiye yetersiz.', 'err');
      const profit = Math.round((p.retailPrice - p.wholesalePrice) * currentCity.tradeVolumeIdx * 0.92);
      onUpdateState((prev) =>
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash + profit,
              shopStock: Math.min(100, prev.shopStock + 4),
              reputation: prev.reputation + 2,
              marketSalesReport: {
                unitsSold: (prev.marketSalesReport?.unitsSold ?? 0) + 1,
                revenue: (prev.marketSalesReport?.revenue ?? 0) + p.retailPrice,
                profit: (prev.marketSalesReport?.profit ?? 0) + profit,
                lastProduct: `${p.brand} ${p.name}`,
              },
            },
            14,
            'trades',
            1
          ),
          `${p.brand} ${p.name} al-sat (${currentCity.name})`,
          profit,
          'Gelir'
        )
      );
      onNotify(`${p.brand} ${p.name} satıldı! Net kâr +${formatTL(profit)}`);
    };

    const stockToShelf = (p: (typeof mergedSim)[number]) => {
      if (state.cash < p.wholesalePrice) return onNotify('Stok alımı için bakiye yetersiz.', 'err');
      const existing = (state.retailShelves ?? []).find((s) => s.productId === p.id);
      const nextShelf: RetailShelfItem = existing
        ? { ...existing, stock: existing.stock + 5 }
        : {
            id: `sh-${Date.now()}-${p.id}`,
            productId: p.id,
            brand: p.brand,
            name: p.name,
            category: p.category,
            costPrice: Math.round(p.wholesalePrice / 5),
            shelfPrice: Math.round(p.retailPrice / 5),
            stock: 5,
            soldTotal: 0,
            campaignPct: 0,
            image: p.image,
          };
      onUpdateState((prev) =>
        recordTx(
          {
            ...prev,
            cash: prev.cash - p.wholesalePrice,
            retailShelves: existing
              ? (prev.retailShelves ?? []).map((s) => (s.productId === p.id ? nextShelf : s))
              : [nextShelf, ...(prev.retailShelves ?? [])],
          },
          `${p.brand} ${p.name} rafa eklendi`,
          -p.wholesalePrice,
          'Yatırım'
        )
      );
      onNotify(`${p.brand} ${p.name} mağaza rafına (+5 adet) eklendi.`);
    };

    const sellFromShelf = (s: RetailShelfItem) => {
      if (s.stock <= 0) return onNotify('Rafta stok kalmadı.', 'err');
      const effectivePrice = Math.round(s.shelfPrice * (1 - s.campaignPct / 100));
      onUpdateState((prev) =>
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash + effectivePrice,
              retailShelves: (prev.retailShelves ?? []).map((x) =>
                x.id === s.id ? { ...x, stock: x.stock - 1, soldTotal: x.soldTotal + 1 } : x
              ),
            },
            8,
            'trades',
            1
          ),
          `Raf satışı: ${s.brand} ${s.name}`,
          effectivePrice,
          'Gelir'
        )
      );
      onNotify(`+1 ${s.name} satıldı (+${formatTL(effectivePrice)})`);
    };

    const publishPlayerListing = () => {
      const name = listName.trim();
      const qtyNum = Math.max(1, Math.min(200, Number(listQty) || 1));
      const priceNum = Math.round(Number(listPrice) || 0);
      const baseSimPrice = 1500;
      if (!name || priceNum <= 0) return onNotify('Ürün adı ve geçerli fiyat girin.', 'err');
      if (priceNum < baseSimPrice * 0.5 || priceNum > baseSimPrice * 30) {
        return onNotify('Anti-manipülasyon: Fiyat makul piyasa bandında (750–45.000 ₺) olmalı.', 'err');
      }
      const next: PlayerTradeListing = {
        id: `pl-${Date.now()}`,
        seller: state.playerName,
        brand: listBrand.trim() || 'Bağımsız',
        productName: name,
        category: 'Toptan',
        quantity: qtyNum,
        unitPrice: priceNum,
        baseSimPrice,
        cityId: state.currentCityId,
        isMine: true,
        listingType: 'wholesale',
        createdAt: nowClock(),
      };
      onUpdateState((prev) => ({ ...prev, playerListings: [next, ...(prev.playerListings ?? [])] }));
      setListName('');
      onNotify('İlan canlı oyuncu pazarında yayınlandı!');
    };

    const buyPlayerListing = (item: PlayerTradeListing) => {
      const total = item.unitPrice * item.quantity;
      if (item.isMine) return onNotify('Kendi ilanınızı satın alamazsınız.', 'gold');
      if (state.cash < total) return onNotify(`Toplam tutar (${formatTL(total)}) için bakiye yetersiz.`, 'err');
      const instantMargin = Math.round(total * 0.14);
      onUpdateState((prev) =>
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash + instantMargin,
              playerListings: (prev.playerListings ?? []).filter((x) => x.id !== item.id),
            },
            25,
            'trades',
            1
          ),
          `Oyuncu pazarı arbitraj: ${item.brand} ${item.productName}`,
          instantMargin,
          'Gelir'
        )
      );
      onNotify(`${item.brand} ${item.productName} alındı ve satıldı (+${formatTL(instantMargin)})!`);
    };

    const playerListings = state.playerListings ?? [];
    const shelves = state.retailShelves ?? [];

    return (
      <div className="space-y-3.5 es-fade-up">
        {/* Dual-Layer Market Switcher */}
        <div className="grid grid-cols-3 gap-1.5 bg-[var(--es-surface-2)] p-1 rounded-2xl">
          {[
            { id: 'sim', label: 'Toptan & Moda' },
            { id: 'players', label: `Oyuncu Pazarı (${playerListings.length})` },
            { id: 'shelves', label: `Raflarım (${shelves.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMktTab(t.id as 'sim' | 'players' | 'shelves')}
              className={`min-h-[38px] rounded-xl text-[11.5px] font-bold cursor-pointer transition-colors ${
                mktTab === t.id ? 'bg-[#D5AD63] text-[#101B2D]' : 'text-[var(--es-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {mktTab === 'sim' && (
          <>
            <div className="es-card rounded-2xl p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-[var(--es-gold)]">Tedarikçi &amp; Satış Raporu</span>
                <span className="font-mono text-[var(--es-muted)]">
                  Satış: {state.marketSalesReport?.unitsSold ?? 0} · Kâr: <b className="text-[var(--es-emerald)]">{formatTL(state.marketSalesReport?.profit ?? 0)}</b>
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {WHOLESALE_SUPPLIERS.map((sup) => (
                  <button
                    key={sup.id}
                    type="button"
                    onClick={() => {
                      onUpdateState((p) => ({ ...p, activeSupplierId: sup.id }));
                      onNotify(`Tedarikçi seçildi: ${sup.name}`);
                    }}
                    className={`rounded-xl px-2.5 py-2 text-left text-[10.5px] border cursor-pointer ${
                      activeSupplier.id === sup.id
                        ? 'bg-[var(--es-emerald-soft)] border-[#0D9972] font-bold'
                        : 'bg-[var(--es-surface-2)] border-transparent'
                    }`}
                  >
                    <div className="truncate">{sup.name}</div>
                    <div className="text-[9.5px] text-[var(--es-muted)]">{sup.qualityNote}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {MARKET_CATS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setMktCat(c)}
                  className={`min-h-[34px] px-3 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                    mktCat === c
                      ? 'bg-[#D5AD63] border-[#D5AD63] text-[#101B2D]'
                      : 'es-card text-[var(--es-text-soft)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2">
              <select
                value={mktBrand}
                onChange={(e) => setMktBrand(e.target.value)}
                className="min-h-[38px] px-3 rounded-xl es-input text-[12.5px] font-semibold"
              >
                {brands.map((b) => (
                  <option key={b} value={b}>Marka: {b}</option>
                ))}
              </select>
              <span className="text-[11px] text-[var(--es-muted)]">
                {filtered.length} ürün · {currentCity.name} talebi ×{currentCity.tradeVolumeIdx.toFixed(2)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map((p) => {
                const marginPct = Math.round(((p.retailPrice - p.wholesalePrice) / p.wholesalePrice) * 100);
                return (
                  <div key={p.id} className="es-card rounded-2xl p-3 flex items-center gap-3">
                    <img
                      src={p.image}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#101B2D]"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10.5px] font-bold uppercase text-[var(--es-gold)]">{p.brand}</span>
                        <span className="text-[10px] font-bold text-[#0D9972]">+%{marginPct}</span>
                      </div>
                      <div className="text-[13px] font-bold truncate">{p.name}</div>
                      <div className="text-[10.5px] text-[var(--es-muted)]">{p.packInfo} · Stok {p.stock}</div>
                      <div className="flex items-center justify-between gap-1.5 pt-0.5">
                        <span className="text-[11px] font-mono font-bold truncate">
                          {formatTL(p.wholesalePrice)}
                        </span>
                        <div className="flex gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => stockToShelf(p)}
                            className="px-2 py-1.5 rounded-lg bg-[var(--es-surface-2)] text-[10.5px] font-bold cursor-pointer"
                          >
                            Rafa Al
                          </button>
                          <button
                            type="button"
                            onClick={() => buyAndSell(p)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#0D9972] text-white text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ShoppingCart className="w-3 h-3" /> Al-Sat
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {customCatalog.length > 0 && (
              <section className="space-y-2 pt-2">
                <h3 className="text-[12px] font-extrabold text-[var(--es-gold)] uppercase">
                  Yönetici Özel Kataloğu ({customCatalog.length})
                </h3>
                {customCatalog.map((item) => (
                  <div key={item.id} className="es-card-gold rounded-2xl p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-[var(--es-gold)] font-bold">{item.brand} · {item.category}</div>
                      <div className="text-[13.5px] font-bold">{item.name}</div>
                      <div className="text-[10px] text-[var(--es-muted)]">{item.licenseInfo}</div>
                    </div>
                    <span className="font-mono font-bold text-[var(--es-emerald)]">{formatTL(item.gamePrice)}</span>
                  </div>
                ))}
              </section>
            )}
          </>
        )}

        {mktTab === 'players' && (
          <div className="space-y-3">
            <div className="es-card-gold rounded-2xl p-3.5 space-y-2">
              <div className="text-[13px] font-bold">Canlı Pazara İlan Ver</div>
              <div className="grid grid-cols-2 gap-2">
                <input value={listBrand} onChange={(e) => setListBrand(e.target.value)} placeholder="Marka" className="min-h-[38px] px-3 rounded-xl es-input text-[12px]" />
                <input value={listName} onChange={(e) => setListName(e.target.value)} placeholder="Ürün / lot adı" className="min-h-[38px] px-3 rounded-xl es-input text-[12px]" />
                <input type="number" min={1} value={listQty} onChange={(e) => setListQty(e.target.value)} placeholder="Adet" className="min-h-[38px] px-3 rounded-xl es-input text-[12px] font-mono" />
                <input type="number" min={750} value={listPrice} onChange={(e) => setListPrice(e.target.value)} placeholder="Birim fiyat (₺)" className="min-h-[38px] px-3 rounded-xl es-input text-[12px] font-mono" />
              </div>
              <button
                type="button"
                onClick={publishPlayerListing}
                className="w-full min-h-[40px] rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12.5px] font-extrabold cursor-pointer"
              >
                İlanı Yayınla (Sanal Para)
              </button>
            </div>

            {playerListings.map((it) => (
              <div key={it.id} className="es-card rounded-2xl p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10.5px] text-[var(--es-gold)] font-bold">
                    {it.brand} · {it.seller} · {getCityById(it.cityId).name}
                  </div>
                  <div className="text-[13.5px] font-bold truncate">{it.productName}</div>
                  <div className="text-[11px] text-[var(--es-muted)] font-mono tabular-nums">
                    {it.quantity} adet × {formatTL(it.unitPrice)} · {it.listingType === 'auction' ? 'Açık Artırma' : 'Toptan'}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={it.isMine}
                  onClick={() => buyPlayerListing(it)}
                  className="shrink-0 px-3 py-2 rounded-xl bg-[#0D9972] disabled:opacity-40 text-white text-[11.5px] font-bold cursor-pointer"
                >
                  {it.isMine ? 'İlanın' : 'Satın Al'}
                </button>
              </div>
            ))}
          </div>
        )}

        {mktTab === 'shelves' && (
          <div className="space-y-3">
            {shelves.length === 0 ? (
              <div className="es-card rounded-2xl p-6 text-center text-[12.5px] text-[var(--es-muted)]">
                Henüz mağaza rafınızda ürün yok. Toptan sekmesinden <b>Rafa Al</b> diyerek kendi raf fiyatınızla satış yapın.
              </div>
            ) : (
              shelves.map((s) => (
                <div key={s.id} className="es-card rounded-2xl p-3 flex items-center gap-3">
                  <img src={s.image} alt={s.name} referrerPolicy="no-referrer" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="text-[10.5px] font-bold text-[var(--es-gold)]">{s.brand} · {s.category}</div>
                    <div className="text-[13px] font-bold truncate">{s.name}</div>
                    <div className="text-[11px] text-[var(--es-muted)] font-mono tabular-nums">
                      Stok: {s.stock} · Satılan: {s.soldTotal} · Fiyat: {formatTL(Math.round(s.shelfPrice * (1 - s.campaignPct / 100)))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={s.stock <= 0}
                      onClick={() => sellFromShelf(s)}
                      className="px-3 py-1.5 rounded-lg bg-[#0D9972] disabled:opacity-40 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Sat
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          retailShelves: (prev.retailShelves ?? []).map((x) =>
                            x.id === s.id ? { ...x, campaignPct: x.campaignPct === 10 ? 0 : 10 } : x
                          ),
                        }))
                      }
                      className="px-2 py-1 rounded-lg bg-[var(--es-surface-2)] text-[10px] font-bold cursor-pointer"
                    >
                      {s.campaignPct === 10 ? 'İndirim Kapat' : '%10 Kampanya'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  };

  // --- 3. PROFESYONEL ULUSLARARASI EMLAK PORTALI (14+ Alt Kategori, Yenileme & Kiraya Verme) ---
  const renderRealEstate = () => {
    const allProperties: Array<RealEstateItem & { rarity: RarityTier; view: string; interiorStyle: string; gardenPool: string; garage: string; maintenanceCost: number }> = [
      ...REAL_ESTATE_LISTINGS.map((r) => ({
        ...r,
        rarity: (r.category === 'Villa' || r.category === 'Fabrika' ? 'nadir' : r.category === 'Rezidans' || r.category === 'Depo' ? 'yaygin' : 'standart') as RarityTier,
        view: r.features[2] ?? 'Şehir',
        interiorStyle: 'Modern',
        gardenPool: r.features[0] ?? 'Standart',
        garage: 'Otopark Mevcut',
        maintenanceCost: r.dues,
      })),
      ...EXPANDED_REAL_ESTATE.map((ep) => ({
        id: ep.id,
        title: ep.title,
        category: ep.category as unknown as RealEstateCategory,
        city: ep.city,
        district: ep.district,
        sqm: ep.sqm,
        rooms: ep.rooms,
        floor: ep.floor,
        buildingAge: ep.buildingAge,
        dues: ep.dues,
        rentPerMin: ep.rentPerMin,
        gamePrice: ep.gamePrice,
        features: ep.features,
        image: ep.image,
        licenseInfo: 'Doğrulanmış lisanslı fotoğraf bekleniyor',
        priceSourceNote: 'Sanal oyun fiyatı',
        rarity: ep.rarity,
        view: ep.view,
        interiorStyle: ep.interiorStyle,
        gardenPool: ep.gardenPool,
        garage: ep.garage,
        maintenanceCost: ep.maintenanceCost,
      })),
      ...GLOBAL_EXTRA_PROPERTIES.map((g) => ({
        ...g,
        category: g.category as unknown as RealEstateCategory,
        district: 'Merkez',
        buildingAge: parseInt(g.age, 10) || 0,
        rarity: 'efsanevi' as RarityTier,
        view: 'Panoramik',
        interiorStyle: 'Ticari Lüks',
        gardenPool: 'Kurumsal Alan',
        garage: 'Kapalı Otopark',
        maintenanceCost: g.dues,
      })),
    ];
    const filtered = allProperties.filter((r) => {
      const okCat = reCat === 'Tümü' || (r.category as string) === reCat;
      const okRar = reRarity === 'all' || r.rarity === reRarity;
      return okCat && okRar;
    });

    const ownedProps = state.assets.filter((a) => a.category === 'emlak');
    const propUpgrades = state.propertyUpgrades ?? {};

    const upgradeProp = (asset: OwnedAsset, mode: 'renovate' | 'decorate' | 'toggleRent') => {
      const cur = propUpgrades[asset.id] ?? { renovated: false, decorated: false, rentedOut: true };
      if (mode === 'toggleRent') {
        onUpdateState((p) => ({
          ...p,
          propertyUpgrades: { ...(p.propertyUpgrades ?? {}), [asset.id]: { ...cur, rentedOut: !cur.rentedOut } },
        }));
        return onNotify(cur.rentedOut ? 'Mülk kiradan çıkarıldı.' : 'Mülk kiraya verildi!');
      }
      const cost = Math.round(asset.purchasePrice * (mode === 'renovate' ? 0.12 : 0.08));
      if (state.cash < cost) return onNotify(`Bu işlem için ${formatTL(cost)} gerekli.`, 'err');
      onUpdateState((p) =>
        recordTx(
          grantXpAndTrack(
            {
              ...p,
              cash: p.cash - cost,
              propertyUpgrades: {
                ...(p.propertyUpgrades ?? {}),
                [asset.id]: {
                  ...cur,
                  renovated: mode === 'renovate' ? true : cur.renovated,
                  decorated: mode === 'decorate' ? true : cur.decorated,
                },
              },
              assets: p.assets.map((x) =>
                x.id === asset.id
                  ? {
                      ...x,
                      value: Math.round(x.value * (mode === 'renovate' ? 1.18 : 1.12)),
                      rentPerMin: Math.round((x.rentPerMin ?? 0) * (mode === 'renovate' ? 1.22 : 1.15)),
                    }
                  : x
              ),
            },
            35
          ),
          `${asset.name} ${mode === 'renovate' ? 'yenileme' : 'dekorasyon'}`,
          -cost,
          'Yatırım'
        )
      );
      onNotify(mode === 'renovate' ? 'Mülk yenilendi (+%18 değer, +%22 kira)!' : 'Dekorasyon tamam (+%12 değer, +%15 kira)!');
    };

    const sellProp = (asset: OwnedAsset) => {
      onUpdateState((p) =>
        recordTx(
          grantXpAndTrack({ ...p, cash: p.cash + asset.value, assets: p.assets.filter((x) => x.id !== asset.id) }, 30, 'trades', 1),
          `${asset.name} tapu satışı`,
          asset.value,
          'Gelir'
        )
      );
      onNotify(`${asset.name} satıldı (+${formatTL(asset.value)})`);
    };

    const buyProperty = (r: RealEstateItem) => {
      if (state.cash < r.gamePrice) return onNotify('Yetersiz bakiye.', 'err');
      const asset: OwnedAsset = {
        id: `a-re-${Date.now()}`,
        name: `${r.title} (${r.city})`,
        category: 'emlak',
        purchasePrice: r.gamePrice,
        value: Math.round(r.gamePrice * 1.05),
        rentPerMin: r.rentPerMin,
        restored: true,
        image: r.image,
        boughtAt: Date.now(),
      };
      onUpdateState((p) =>
        pushNews(
          recordTx(
            grantXpAndTrack(
              {
                ...p,
                cash: p.cash - r.gamePrice,
                reputation: p.reputation + 18,
                assets: [asset, ...p.assets],
                pendingRent: {
                  ...p.pendingRent,
                  propertyCount: p.pendingRent.propertyCount + 1,
                },
                propertyUpgrades: {
                  ...(p.propertyUpgrades ?? {}),
                  [asset.id]: { renovated: false, decorated: false, rentedOut: true },
                },
              },
              60,
              'trades',
              1
            ),
            `${r.title} tapu alımı`,
            -r.gamePrice,
            'Yatırım'
          ),
          `${p.playerName}, ${r.city} ${r.district} bölgesinden ${r.title} satın aldı!`,
          r.image,
          'Piyasa'
        )
      );
      setSelectedProperty(null);
      onNotify(`${r.title} portföyüne eklendi! (+${formatTL(r.rentPerMin)}/dk kira)`);
    };

    return (
      <div className="space-y-3.5 es-fade-up">
        <div className="grid grid-cols-2 gap-1.5 bg-[var(--es-surface-2)] p-1 rounded-2xl">
          <button type="button" onClick={() => setReTab('market')} className={`min-h-[38px] rounded-xl text-[12px] font-bold cursor-pointer ${reTab === 'market' ? 'bg-[#D5AD63] text-[#101B2D]' : 'text-[var(--es-muted)]'}`}>
            İlan Portalı ({allProperties.length})
          </button>
          <button type="button" onClick={() => setReTab('owned')} className={`min-h-[38px] rounded-xl text-[12px] font-bold cursor-pointer ${reTab === 'owned' ? 'bg-[#0D9972] text-white' : 'text-[var(--es-muted)]'}`}>
            Mülklerim &amp; Yenileme ({ownedProps.length})
          </button>
        </div>

        {reTab === 'owned' ? (
          <div className="space-y-2.5">
            {ownedProps.length === 0 ? (
              <div className="es-card rounded-3xl p-8 text-center text-[12.5px] text-[var(--es-muted)]">
                Henüz mülkün yok. İlan Portalı’ndan daire, villa, dağ evi veya malikâne satın alabilirsin.
              </div>
            ) : (
              ownedProps.map((mp) => {
                const up = propUpgrades[mp.id] ?? { renovated: false, decorated: false, rentedOut: true };
                const renCost = Math.round(mp.purchasePrice * 0.12);
                const decCost = Math.round(mp.purchasePrice * 0.08);
                return (
                  <div key={mp.id} className="es-card rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[14.5px] font-bold">{mp.name}</div>
                        <div className="text-[11px] font-mono text-[var(--es-emerald)]">
                          Değer: {formatTL(mp.value)} · +{formatTL(mp.rentPerMin ?? 0)}/dk · {up.rentedOut ? 'Kirada' : 'Boş'}
                        </div>
                      </div>
                      <button type="button" onClick={() => sellProp(mp)} className="px-3 py-1.5 rounded-xl bg-[#0D9972] text-white text-[11px] font-bold cursor-pointer">Sat</button>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button type="button" disabled={up.renovated} onClick={() => upgradeProp(mp, 'renovate')} className="min-h-[34px] rounded-xl bg-[#D5AD63] disabled:opacity-45 text-[#101B2D] text-[10.5px] font-bold cursor-pointer">
                        {up.renovated ? 'Yenilendi' : `Yenile (${formatTL(renCost)})`}
                      </button>
                      <button type="button" disabled={up.decorated} onClick={() => upgradeProp(mp, 'decorate')} className="min-h-[34px] rounded-xl bg-[var(--es-surface-2)] disabled:opacity-45 text-[10.5px] font-bold cursor-pointer">
                        {up.decorated ? 'Dekore Edildi' : `Dekor (${formatTL(decCost)})`}
                      </button>
                      <button type="button" onClick={() => upgradeProp(mp, 'toggleRent')} className="min-h-[34px] rounded-xl bg-[var(--es-surface-2)] text-[10.5px] font-bold cursor-pointer">
                        {up.rentedOut ? 'Kiradan Al' : 'Kiraya Ver'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
        <>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {REAL_ESTATE_CATS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setReCat(c)}
              className={`min-h-[34px] px-3 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                reCat === c
                  ? 'bg-[#0D9972] border-[#0D9972] text-white'
                  : 'es-card text-[var(--es-text-soft)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <select
            value={reRarity}
            onChange={(e) => setReRarity(e.target.value as RarityTier | 'all')}
            className="min-h-[36px] px-3 rounded-xl es-input text-[12px] font-semibold"
          >
            <option value="all">Nadirlik: Tümü</option>
            {RARITY_ORDER.map((r) => (
              <option key={r} value={r}>{getRarityMeta(r).label}</option>
            ))}
          </select>
          <span className="text-[11px] text-[var(--es-muted)]">{filtered.length} ilan</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filtered.map((r) => {
            const verifiedExt = getVerifiedPhoto(verifiedMediaMap, 'property', r.id, 'exterior');
            const counts = countVerifiedSlots(verifiedMediaMap, 'property', r.id);
            return (
              <article key={r.id} className="es-card rounded-3xl overflow-hidden flex flex-col justify-between">
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedProperty(r)}
                    className="relative w-full h-40 bg-[#0D1626] flex items-center justify-center cursor-pointer overflow-hidden text-left"
                  >
                    {verifiedExt ? (
                      <img
                        src={verifiedExt.url}
                        alt={`${r.title} - Dış Cephe`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="px-4 text-center space-y-1">
                        <CameraOff className="w-6 h-6 mx-auto text-[#D5AD63]/75" />
                        <div className="text-[11.5px] font-bold text-[#E2E8F0]">
                          Gerçek fotoğraf bulunamadı
                        </div>
                        <div className="text-[10px] text-[#94A3B8]">
                          {r.category} · {r.city}, {r.district}
                        </div>
                      </div>
                    )}
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-[#101B2D]/90 text-[#D5AD63] text-[10.5px] font-bold">
                      {r.category}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-[#0D9972] text-white text-[10.5px] font-bold font-mono">
                      +{formatTL(r.rentPerMin)}/dk kira
                    </span>
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-black/70 text-[#CBD5E1] text-[10px] font-mono">
                      Foto {counts.verified}/{counts.total}
                    </span>
                  </button>
                  <div className="p-4 space-y-1">
                    <h3 className="text-[15px] font-bold">{r.title}</h3>
                    <div className="text-[11.5px] text-[var(--es-muted)] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D5AD63]" /> {r.city}, {r.district}
                    </div>
                    <div className="text-[11.5px] font-mono text-[var(--es-text-soft)] pt-0.5">
                      {r.sqm} m² · {r.rooms} · {r.floor} · {r.buildingAge === 0 ? 'Sıfır' : `${r.buildingAge} Yaş`}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px] pt-0.5">
                      <span
                        className="px-2 py-0.5 rounded-md border font-bold"
                        style={{
                          color: getRarityMeta(r.rarity).color,
                          borderColor: getRarityMeta(r.rarity).borderColor,
                          backgroundColor: getRarityMeta(r.rarity).bgSoft,
                        }}
                      >
                        {getRarityMeta(r.rarity).label}
                      </span>
                      <span className="text-[var(--es-muted)] truncate">{r.view} · Bakım {formatTL(r.maintenanceCost)}</span>
                    </div>
                  </div>
                </div>
                <div className="px-4 pb-4 flex items-center justify-between gap-2">
                  <div className="text-[15.5px] font-extrabold font-mono text-[var(--es-emerald)]">
                    {formatTL(r.gamePrice)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedProperty(r)}
                      className="min-h-[38px] px-3 rounded-xl es-card-gold text-[var(--es-gold)] text-[12px] font-bold cursor-pointer"
                    >
                      Galeri
                    </button>
                    <button
                      type="button"
                      disabled={state.cash < r.gamePrice}
                      onClick={() => buyProperty(r)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#0D9972] disabled:opacity-40 text-white text-[12px] font-bold cursor-pointer"
                    >
                      Al
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Multi-Room Verified Real Estate Gallery Lightbox */}
        {selectedProperty && (
          <MediaGalleryModal
            entityType="property"
            entityId={selectedProperty.id}
            title={selectedProperty.title}
            subtitle={`${selectedProperty.category} · ${selectedProperty.city} / ${selectedProperty.district}`}
            specs={[
              ['Konum', `${selectedProperty.city} / ${selectedProperty.district}`],
              ['Metrekare', `${selectedProperty.sqm} m²`],
              ['Oda / Bölüm', selectedProperty.rooms],
              ['Kat / Yaş', `${selectedProperty.floor} · ${selectedProperty.buildingAge === 0 ? 'Sıfır' : `${selectedProperty.buildingAge} Yaş`}`],
              ['Kira Getirisi', `+${formatTL(selectedProperty.rentPerMin)}/dk`],
              ['Özellikler', selectedProperty.features.join(', ')],
            ]}
            priceLabel={formatTL(selectedProperty.gamePrice)}
            buyLabel={`Satın Al · ${formatTL(selectedProperty.gamePrice)}`}
            canBuy={state.cash >= selectedProperty.gamePrice}
            mediaMap={verifiedMediaMap}
            onBuy={() => buyProperty(selectedProperty)}
            onClose={() => setSelectedProperty(null)}
          />
        )}
        </>
        )}
      </div>
    );
  };

  // --- 4. SANAYİ & İŞ MAKİNELERİ ---
  const renderMachines = () => {
    const buyMachine = (m: IndustrialMachine) => {
      if (state.cash < m.gamePrice) return onNotify('Yetersiz bakiye.', 'err');
      const asset: OwnedAsset = {
        id: `a-mac-${m.id}`,
        name: `${m.brand} ${m.model}`,
        category: 'ekipman',
        purchasePrice: m.gamePrice,
        value: m.gamePrice,
        restored: true,
        image: m.image,
        boughtAt: Date.now(),
      };
      onUpdateState((p) =>
        recordTx(
          grantXpAndTrack({ ...p, cash: p.cash - m.gamePrice, assets: [asset, ...p.assets] }, 55),
          `${m.brand} ${m.model} alımı`,
          -m.gamePrice,
          'Yatırım'
        )
      );
      onNotify(`${m.brand} ${m.model} tesisinize kuruldu!`);
    };

    const startRun = (m: IndustrialMachine) => {
      setMachineRuns((prev) => ({ ...prev, [m.id]: Date.now() + m.prodDurationSec * 1000 }));
      onNotify(`${m.model} çalıştırıldı!`, 'gold');
    };

    const collectRun = (m: IndustrialMachine) => {
      setMachineRuns((prev) => {
        const copy = { ...prev };
        delete copy[m.id];
        return copy;
      });
      const energyDeduction = Math.round(m.maintenanceCost * 0.2 * world.energyMult);
      const netGain = Math.max(1000, Math.round(m.prodReward * currentCity.industryIdx) - energyDeduction);
      onUpdateState((p) =>
        recordTx(
          grantXpAndTrack(
            {
              ...p,
              cash: p.cash + netGain,
              shopStock: Math.min(200, p.shopStock + 6),
            },
            30
          ),
          `${m.brand} üretim & depo aktarımı`,
          netGain,
          'Gelir'
        )
      );
      onNotify(`+${formatTL(netGain)} net kazanç ve +6 ürün depoya aktarıldı!`);
    };

    return (
      <div className="space-y-3 es-fade-up">
        {INDUSTRIAL_MACHINES.map((m) => {
          const owned = state.assets.some((a) => a.name === `${m.brand} ${m.model}`);
          const readyAt = machineRuns[m.id];
          const running = readyAt !== undefined && readyAt > nowMs;
          const ready = readyAt !== undefined && readyAt <= nowMs;
          const remSec = running ? Math.ceil((readyAt - nowMs) / 1000) : 0;

          return (
            <div key={m.id} className="es-card rounded-2xl p-3.5 flex flex-col sm:flex-row gap-3">
              <img src={m.image} alt={m.model} className="w-full sm:w-28 h-28 rounded-xl object-cover bg-[#101B2D] shrink-0" />
              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase text-[var(--es-gold)]">{m.brand}</span>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--es-surface-2)] text-[10px] font-bold">{m.category}</span>
                  </div>
                  <div className="text-[14.5px] font-bold">{m.model}</div>
                  <div className="text-[11px] text-[var(--es-muted)] flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5">
                    <span><Factory className="w-3 h-3 inline mr-1" />{m.capacity}</span>
                    <span><Cpu className="w-3 h-3 inline mr-1" />{m.energyKw} kW</span>
                    <span>Bakım: {formatTL(m.maintenanceCost)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[12px] font-mono">
                    <span className="text-[var(--es-emerald)] font-bold">+{formatTL(m.prodReward)}</span>
                    <span className="text-[var(--es-muted)]"> / {m.prodDurationSec} sn</span>
                  </div>
                  {!owned ? (
                    <button
                      type="button"
                      disabled={state.cash < m.gamePrice}
                      onClick={() => buyMachine(m)}
                      className="min-h-[36px] px-3.5 rounded-xl bg-[#D5AD63] disabled:opacity-40 text-[#101B2D] text-[12px] font-bold font-mono cursor-pointer"
                    >
                      {formatTL(m.gamePrice)}
                    </button>
                  ) : ready ? (
                    <button
                      type="button"
                      onClick={() => collectRun(m)}
                      className="min-h-[36px] px-3.5 rounded-xl bg-[#0D9972] text-white text-[12px] font-bold cursor-pointer inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Topla
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={running}
                      onClick={() => startRun(m)}
                      className="min-h-[36px] px-3.5 rounded-xl bg-[#2563EB] disabled:opacity-45 text-white text-[12px] font-bold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Play className="w-3.5 h-3.5" /> {running ? `${remSec} sn` : 'Çalıştır'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // --- 5. TÜRKİYE 81 İL & KÜRESEL DÜNYA HARİTASI ---
  const renderTurkeyMap = () => (
    <div className="space-y-3.5">
      <div className="grid grid-cols-2 gap-1.5 bg-[var(--es-surface-2)] p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setMapMode('tr81')}
          className={`min-h-[40px] rounded-xl text-[12.5px] font-bold cursor-pointer transition-colors ${
            mapMode === 'tr81' ? 'bg-[#D5AD63] text-[#101B2D]' : 'text-[var(--es-muted)]'
          }`}
        >
          Türkiye 81 İl
        </button>
        <button
          type="button"
          onClick={() => setMapMode('world')}
          className={`min-h-[40px] rounded-xl text-[12.5px] font-bold cursor-pointer transition-colors ${
            mapMode === 'world' ? 'bg-[#0D9972] text-white' : 'text-[var(--es-muted)]'
          }`}
        >
          Dünya (34 Merkez)
        </button>
      </div>
      {mapMode === 'tr81' ? (
        <Turkey81MapView
          state={state}
          onUpdateState={onUpdateState}
          onNotify={onNotify}
        />
      ) : (
        <GlobalWorldMap
          state={state}
          onUpdateState={onUpdateState}
          onNotify={onNotify}
        />
      )}
    </div>
  );

  const hdr = titleMap[appId];

  return (
    <div className="min-h-[100dvh] pb-16">
      <header className="sticky top-0 z-30 es-header-blur safe-header">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-xl es-card flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Geri"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[16px] font-bold truncate">{hdr.title}</h1>
              <p className="text-[11px] text-[var(--es-gold)] truncate">{hdr.sub}</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-[var(--es-emerald-soft)] border border-[#0D9972]/30 text-[12px] font-bold font-mono tabular-nums text-[var(--es-emerald)] shrink-0">
            {formatTL(state.cash)}
          </span>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-3 sm:px-5 pt-4">
        {appId === 'bayi' && renderVehicleGallery()}
        {appId === 'piyasa' && renderWholesaleMarket()}
        {appId === 'emlak' && renderRealEstate()}
        {(appId === 'sanayi' || appId === 'ekipman') && renderMachines()}
        {appId === 'sehirlerarasi' && renderTurkeyMap()}
      </main>
    </div>
  );
}

// Re-export icon helper so no unused warnings occur
export { Package };
