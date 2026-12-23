import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Anchor,
  Building2,
  CheckCircle2,
  Factory,
  Home,
  MapPin,
  Plane,
  Search,
  Store,
  TrainFront,
  Truck,
} from 'lucide-react';
import {
  BRANCH_TYPE_COSTS,
  ProvinceZoneType,
  TURKEY_81_PROVINCES,
  TurkeyProvince,
  TurkeyRegion,
  getProvinceByPlate,
  getProvincesSortedAlpha,
  haversineProvinceKm,
} from '../turkey81';
import { formatTL, grantXpAndTrack, pushNews, recordTx } from '../storage';
import { EsnafState, GlobalShipment, ProvinceBranch } from '../types';

interface Turkey81MapViewProps {
  state: EsnafState;
  onUpdateState: (updater: (prev: EsnafState) => EsnafState) => void;
  onNotify: (text: string, tone?: 'ok' | 'err' | 'gold') => void;
}

const REGIONS: Array<'Tümü' | TurkeyRegion> = [
  'Tümü',
  'Marmara',
  'Ege',
  'Akdeniz',
  'İç Anadolu',
  'Karadeniz',
  'Doğu Anadolu',
  'Güneydoğu Anadolu',
];

const ZONE_TYPES: ProvinceZoneType[] = ['Market', 'Fabrika', 'Galeri', 'Depo', 'Gayrimenkul'];

export function Turkey81MapView({ state, onUpdateState, onNotify }: Turkey81MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const routeRef = useRef<L.Polyline | null>(null);
  const circleRef = useRef<L.Circle | null>(null);

  const initialPlate = state.homeProvincePlate ?? state.activeProvincePlate ?? 55;
  const [selectedPlate, setSelectedPlate] = useState<number>(initialPlate);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(() => {
    const prov = getProvinceByPlate(initialPlate);
    return prov.districts.includes(state.homeDistrict) ? state.homeDistrict : prov.districts[0];
  });
  const [region, setRegion] = useState<'Tümü' | TurkeyRegion>('Tümü');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<'alpha' | 'plate'>('alpha');
  const [zoneType, setZoneType] = useState<ProvinceZoneType>('Market');
  const [destPlate, setDestPlate] = useState<number>(initialPlate === 34 ? 6 : 34);

  const sortedAlpha = useMemo(() => getProvincesSortedAlpha(), []);
  const selectedProvince = useMemo(() => getProvinceByPlate(selectedPlate), [selectedPlate]);
  const destProvince = useMemo(() => getProvinceByPlate(destPlate), [destPlate]);
  const branches = state.branches ?? [];

  const branchCountByPlate = useMemo(() => {
    const map: Record<number, number> = {};
    branches.forEach((b) => {
      map[b.provincePlate] = (map[b.provincePlate] ?? 0) + 1;
    });
    return map;
  }, [branches]);

  const filteredProvinces = useMemo(() => {
    const base =
      sortMode === 'alpha'
        ? sortedAlpha
        : [...TURKEY_81_PROVINCES].sort((a, b) => a.plate - b.plate);
    const q = query.trim().toLocaleLowerCase('tr');
    return base.filter((p) => {
      const okRegion = region === 'Tümü' || p.region === region;
      if (!okRegion) return false;
      if (!q) return true;
      const plateStr = String(p.plate).padStart(2, '0');
      return (
        p.name.toLocaleLowerCase('tr').includes(q) ||
        plateStr.includes(q) ||
        p.region.toLocaleLowerCase('tr').includes(q) ||
        p.districts.some((d) => d.toLocaleLowerCase('tr').includes(q))
      );
    });
  }, [query, region, sortMode, sortedAlpha]);

  const selectProvince = (p: TurkeyProvince, fly = true) => {
    setSelectedPlate(p.plate);
    setSelectedDistrict(p.districts[0]);
    onUpdateState((prev) => ({ ...prev, activeProvincePlate: p.plate }));
    if (fly && mapRef.current) {
      mapRef.current.flyTo([p.lat, p.lng], Math.max(7, mapRef.current.getZoom()), { duration: 0.55 });
    }
  };

  // Init Leaflet map centered on Türkiye
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [39.05, 35.15],
      zoom: 6,
      minZoom: 5,
      maxZoom: 12,
      attributionControl: true,
    });
    const isDark = state.theme === 'dark';
    const tileUrl = isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    tileRef.current = L.tileLayer(tileUrl, {
      attribution: isDark ? '&copy; OpenStreetMap &copy; CARTO' : '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileRef.current = null;
      layerRef.current = null;
      routeRef.current = null;
      circleRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!tileRef.current) return;
    const isDark = state.theme === 'dark';
    tileRef.current.setUrl(
      isDark
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
    );
  }, [state.theme]);

  // Plot all 81 provinces (zero locked!)
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    TURKEY_81_PROVINCES.forEach((p) => {
      const isHome = p.plate === state.homeProvincePlate;
      const isSelected = p.plate === selectedPlate;
      const hasBranch = (branchCountByPlate[p.plate] ?? 0) > 0;
      const fill = isHome
        ? '#D5AD63'
        : hasBranch
          ? '#0D9972'
          : isSelected
            ? '#38BDF8'
            : '#64748B';

      const marker = L.circleMarker([p.lat, p.lng], {
        radius: isSelected || isHome ? 8 : hasBranch ? 7 : 5,
        color: isSelected || isHome ? '#FFFFFF' : '#0F172A',
        weight: isSelected || isHome ? 2.4 : 1.2,
        fillColor: fill,
        fillOpacity: 0.92,
      });
      marker.bindTooltip(
        `${String(p.plate).padStart(2, '0')} ${p.name}${isHome ? ' · Başlangıç' : hasBranch ? ` · ${branchCountByPlate[p.plate]} şube` : ''}`,
        { direction: 'top', offset: [0, -6] }
      );
      marker.on('click', () => selectProvince(p, false));
      marker.addTo(layer);
    });

    if (circleRef.current) {
      circleRef.current.remove();
      circleRef.current = null;
    }
    circleRef.current = L.circle([selectedProvince.lat, selectedProvince.lng], {
      radius: 42000,
      color: '#D5AD63',
      weight: 1.5,
      fillColor: '#D5AD63',
      fillOpacity: 0.12,
    }).addTo(map);

    if (routeRef.current) {
      routeRef.current.remove();
      routeRef.current = null;
    }
    if (selectedProvince.plate !== destProvince.plate) {
      routeRef.current = L.polyline(
        [
          [selectedProvince.lat, selectedProvince.lng],
          [destProvince.lat, destProvince.lng],
        ],
        { color: '#0D9972', weight: 2.8, dashArray: '7 6', opacity: 0.9 }
      ).addTo(map);
    }
  }, [selectedPlate, destPlate, state.homeProvincePlate, branchCountByPlate, selectedProvince, destProvince]);

  const handleSetHomeProvince = () => {
    onUpdateState((prev) => ({
      ...prev,
      homeProvincePlate: selectedProvince.plate,
      homeDistrict: selectedDistrict,
      activeProvincePlate: selectedProvince.plate,
      currentCityId: selectedProvince.id,
    }));
    onNotify(
      `Başlangıç şehriniz kaydedildi: ${String(selectedProvince.plate).padStart(2, '0')} ${selectedProvince.name} / ${selectedDistrict}`,
      'gold'
    );
  };

  const zoneCfg = BRANCH_TYPE_COSTS[zoneType];
  const branchCost = Math.round(zoneCfg.baseCost * selectedProvince.rentIdx);
  const branchIncome = Math.round(zoneCfg.incomePerMin * selectedProvince.demandIdx);

  const handleOpenBranch = () => {
    if (state.cash < branchCost) {
      return onNotify(`Şube açılış maliyeti (${formatTL(branchCost)}) için bakiye yetersiz.`, 'err');
    }
    const branch: ProvinceBranch = {
      id: `br-${Date.now()}`,
      provincePlate: selectedProvince.plate,
      provinceName: selectedProvince.name,
      district: selectedDistrict,
      zoneType,
      level: 1,
      costPaid: branchCost,
      incomePerMin: branchIncome,
      openedAt: Date.now(),
    };
    onUpdateState((prev) =>
      pushNews(
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash - branchCost,
              reputation: prev.reputation + 16,
              branches: [branch, ...(prev.branches ?? [])],
              pendingRent: {
                ...prev.pendingRent,
                propertyCount: prev.pendingRent.propertyCount + 1,
              },
            },
            50,
            'trades',
            1
          ),
          `${selectedProvince.name}/${selectedDistrict} ${zoneType} şubesi`,
          -branchCost,
          'Yatırım'
        ),
        `${prev.playerName}, ${String(selectedProvince.plate).padStart(2, '0')} ${selectedProvince.name} (${selectedDistrict}) ilçesinde yeni ${zoneType} şubesi açtı!`,
        undefined,
        'Piyasa'
      )
    );
    onNotify(`${selectedProvince.name} / ${selectedDistrict} ${zoneType} şubesi açıldı!`);
  };

  const handleCollectBranchIncome = () => {
    if (branches.length === 0) return;
    const total = branches.reduce((acc, b) => acc + b.incomePerMin, 0);
    onUpdateState((prev) =>
      recordTx(
        grantXpAndTrack({ ...prev, cash: prev.cash + total }, 20, 'rent', 1),
        `81 İl şube hasılatı (${branches.length} şube)`,
        total,
        'Gelir'
      )
    );
    onNotify(`+${formatTL(total)} şube geliri tahsil edildi!`);
  };

  const distanceKm = haversineProvinceKm(selectedProvince, destProvince);
  const sameProvince = selectedProvince.plate === destProvince.plate;
  const freightCost = sameProvince ? 0 : Math.round(2500 + distanceKm * 14);
  const freightReward = sameProvince
    ? 0
    : Math.round(freightCost * 1.48 * destProvince.demandIdx);

  const handleDispatchIntercity = () => {
    if (sameProvince) return onNotify('Farklı bir varış ili seçin.', 'err');
    if (state.cash < freightCost) {
      return onNotify(`Nakliye ücreti (${formatTL(freightCost)}) için bakiye yetersiz.`, 'err');
    }
    const now = Date.now();
    const durationSec = Math.max(10, Math.min(60, Math.round(distanceKm / 45 + 8)));
    const shipment: GlobalShipment = {
      id: `tr-ship-${now}`,
      originCityId: selectedProvince.id,
      originName: `${String(selectedProvince.plate).padStart(2, '0')} ${selectedProvince.name}`,
      destCityId: destProvince.id,
      destName: `${String(destProvince.plate).padStart(2, '0')} ${destProvince.name}`,
      mode: 'road',
      vehicleLabel: 'Yurtiçi Kargo Tırı',
      cargoName: `${selectedProvince.name} Ticari Yük`,
      quantity: 12,
      distanceKm,
      baseCost: freightCost,
      customsCost: 0,
      taxCost: Math.round(freightCost * 0.08),
      insuranceCost: 0,
      insured: Boolean(state.activePolicyId),
      expectedReward: freightReward,
      riskPct: state.activePolicyId ? 1 : 5,
      startedAt: now,
      arriveAt: now + durationSec * 1000,
      status: 'in_transit',
    };
    onUpdateState((prev) =>
      recordTx(
        grantXpAndTrack(
          {
            ...prev,
            cash: prev.cash - freightCost,
            activeShipments: [shipment, ...(prev.activeShipments ?? [])],
          },
          30,
          'orders',
          1
        ),
        `${selectedProvince.name} → ${destProvince.name} nakliye`,
        -freightCost,
        'Sipariş'
      )
    );
    onNotify(`${selectedProvince.name} → ${destProvince.name} (${distanceKm} km) tırı yola çıktı (${durationSec} sn).`);
  };

  return (
    <div className="space-y-4 es-fade-up">
      {/* Summary Header Strip */}
      <div className="es-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <div className="flex items-center gap-2 font-semibold">
          <Home className="w-4 h-4 text-[#D5AD63] shrink-0" />
          <span>
            Başlangıç İli:{' '}
            <b className="text-[#D5AD63]">
              {String(state.homeProvincePlate ?? 55).padStart(2, '0')}{' '}
              {getProvinceByPlate(state.homeProvincePlate ?? 55).name}
            </b>{' '}
            / {state.homeDistrict}
          </span>
        </div>
        <div className="font-mono text-[11px] tabular-nums text-[var(--es-emerald)] font-bold">
          {TURKEY_81_PROVINCES.length} İl Açık · {branches.length} Şube
        </div>
      </div>

      {/* Interactive 81-Province OpenStreetMap */}
      <div className="es-card rounded-3xl overflow-hidden border border-[var(--es-border)]">
        <div ref={mapContainerRef} className="w-full h-[330px] sm:h-[390px] z-0" />
        <div className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--es-border)] text-[10.5px] text-[var(--es-muted)]">
          <span>81 ilin tamamı seçilebilir · OpenStreetMap yol ve idari harita</span>
          <span>Altın: Başlangıç · Yeşil: Şube var · Mavi: Seçili il</span>
        </div>
      </div>

      {/* Selected Province Dossier & Branch Manager */}
      <div className="es-card-gold rounded-3xl p-4 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="text-[11px] text-[var(--es-muted)] font-medium">
              Plaka {String(selectedProvince.plate).padStart(2, '0')} · {selectedProvince.region} ·{' '}
              {selectedProvince.lat.toFixed(2)}°K, {selectedProvince.lng.toFixed(2)}°D
            </div>
            <h3 className="text-[19px] font-bold flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-4 h-4 text-[#D5AD63]" />
              {selectedProvince.name}
            </h3>
            <div className="text-[12px] text-[var(--es-muted)]">{selectedProvince.focusSector}</div>
          </div>
          <button
            type="button"
            onClick={handleSetHomeProvince}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12px] font-extrabold cursor-pointer whitespace-nowrap"
          >
            {state.homeProvincePlate === selectedProvince.plate && state.homeDistrict === selectedDistrict
              ? 'Aktif Başlangıç İlin'
              : 'Başlangıç İli Yap'}
          </button>
        </div>

        {/* Province Economic Indicators */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11.5px]">
          <div className="rounded-xl bg-[var(--es-surface-2)] p-2.5">
            <div className="text-[var(--es-muted)]">Nüfus</div>
            <div className="font-mono font-bold tabular-nums">
              {selectedProvince.populationK >= 1000
                ? `${(selectedProvince.populationK / 1000).toFixed(2)}M`
                : `${selectedProvince.populationK}B`}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--es-surface-2)] p-2.5">
            <div className="text-[var(--es-muted)]">Kira Endeksi</div>
            <div className="font-mono font-bold tabular-nums">×{selectedProvince.rentIdx.toFixed(2)}</div>
          </div>
          <div className="rounded-xl bg-[var(--es-surface-2)] p-2.5">
            <div className="text-[var(--es-muted)]">Talep / Rekabet</div>
            <div className="font-mono font-bold tabular-nums">
              ×{selectedProvince.demandIdx.toFixed(2)} / ×{selectedProvince.competitionIdx.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--es-surface-2)] p-2.5">
            <div className="text-[var(--es-muted)]">Lojistik Güç</div>
            <div className="font-mono font-bold tabular-nums">×{selectedProvince.logisticsIdx.toFixed(2)}</div>
          </div>
        </div>

        {/* Infrastructure flags */}
        <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-[var(--es-muted)]">
          <span className="inline-flex items-center gap-1">
            <Anchor className={`w-3.5 h-3.5 ${selectedProvince.hasPort ? 'text-[#0D9972]' : 'opacity-40'}`} />
            {selectedProvince.hasPort ? 'Liman var' : 'Liman yok'}
          </span>
          <span className="inline-flex items-center gap-1">
            <TrainFront className={`w-3.5 h-3.5 ${selectedProvince.hasRail ? 'text-[#D5AD63]' : 'opacity-40'}`} />
            {selectedProvince.hasRail ? 'Demiryolu var' : 'Demiryolu yok'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Plane className={`w-3.5 h-3.5 ${selectedProvince.hasAirport ? 'text-[#38BDF8]' : 'opacity-40'}`} />
            {selectedProvince.hasAirport ? 'Havalimanı var' : 'Havalimanı yok'}
          </span>
        </div>

        {/* District Selector */}
        <div className="space-y-1.5">
          <div className="text-[11.5px] font-bold text-[var(--es-muted)]">
            İlçe Seç ({selectedProvince.districts.length} ilçe)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedProvince.districts.map((dist) => (
              <button
                key={dist}
                type="button"
                onClick={() => setSelectedDistrict(dist)}
                className={`px-3 py-1.5 rounded-lg text-[11.5px] font-semibold cursor-pointer transition-colors ${
                  selectedDistrict === dist
                    ? 'bg-[#0D9972] text-white'
                    : 'bg-[var(--es-surface-2)] text-[var(--es-text)] hover:border-[#D5AD63]/40'
                }`}
              >
                {dist}
              </button>
            ))}
          </div>
        </div>

        {/* Open Branch in Selected Province & District */}
        <div className="pt-2.5 border-t border-[var(--es-border)] space-y-2.5">
          <div className="text-[12.5px] font-bold">
            {selectedProvince.name} / {selectedDistrict} Bölgesinde İşletme veya Şube Aç
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
            {ZONE_TYPES.map((zt) => (
              <button
                key={zt}
                type="button"
                onClick={() => setZoneType(zt)}
                className={`min-h-[38px] px-2 rounded-xl text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1 ${
                  zoneType === zt
                    ? 'bg-[#D5AD63] text-[#101B2D]'
                    : 'bg-[var(--es-surface-2)] text-[var(--es-muted)]'
                }`}
              >
                {zt === 'Factory'.replace('Factory', 'Fabrika') ? (
                  <Factory className="w-3 h-3" />
                ) : zt === 'Market' ? (
                  <Store className="w-3 h-3" />
                ) : (
                  <Building2 className="w-3 h-3" />
                )}
                <span>{zt}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={state.cash < branchCost}
            onClick={handleOpenBranch}
            className="w-full min-h-[44px] rounded-xl bg-[#0D9972] hover:bg-[#0B8361] disabled:opacity-45 text-white text-[13px] font-extrabold cursor-pointer"
          >
            {zoneType} Şubesi Aç · {formatTL(branchCost)} (+{formatTL(branchIncome)}/dk gelir)
          </button>
        </div>

        {/* Intercity Trade across all 81 provinces */}
        <div className="pt-2.5 border-t border-[var(--es-border)] space-y-2">
          <div className="text-[12.5px] font-bold flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-[#0D9972]" />
            İller Arası Nakliye ({selectedProvince.name} → {destProvince.name})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={destPlate}
              onChange={(e) => setDestPlate(Number(e.target.value))}
              className="sm:col-span-2 min-h-[40px] px-3 rounded-xl es-input text-[12px]"
            >
              {sortedAlpha.map((p) => (
                <option key={p.plate} value={p.plate}>
                  {String(p.plate).padStart(2, '0')} - {p.name} ({p.region})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={sameProvince || state.cash < freightCost}
              onClick={handleDispatchIntercity}
              className="min-h-[40px] rounded-xl bg-[#2563EB] disabled:opacity-45 text-white text-[12px] font-bold cursor-pointer"
            >
              {sameProvince ? 'Farklı İl Seç' : `Gönder (${distanceKm} km)`}
            </button>
          </div>
          {!sameProvince && (
            <div className="text-[11px] text-[var(--es-muted)] font-mono tabular-nums">
              Tahmini navlun: {formatTL(freightCost)} · Tahmini ödeme: {formatTL(freightReward)}
            </div>
          )}
        </div>
      </div>

      {/* Opened Branches List */}
      {branches.length > 0 && (
        <div className="es-card rounded-3xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[14px] font-bold">Açık Şubelerim ({branches.length})</h3>
            <button
              type="button"
              onClick={handleCollectBranchIncome}
              className="px-3 py-1.5 rounded-xl bg-[#0D9972] text-white text-[11.5px] font-bold cursor-pointer"
            >
              Tüm Geliri Topla (+{formatTL(branches.reduce((a, b) => a + b.incomePerMin, 0))})
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {branches.map((b) => (
              <div key={b.id} className="rounded-2xl bg-[var(--es-surface-2)] p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold truncate">
                    {String(b.provincePlate).padStart(2, '0')} {b.provinceName} · {b.district}
                  </div>
                  <div className="text-[11px] text-[var(--es-muted)]">
                    {b.zoneType} · Sv.{b.level}
                  </div>
                </div>
                <span className="text-[11.5px] font-mono font-bold text-[#0D9972] shrink-0">
                  +{formatTL(b.incomePerMin)}/dk
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Searchable Alphabetical 81-Province Directory */}
      <div className="es-card rounded-3xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[14.5px] font-bold">Türkiye 81 İl Rehberi</h3>
          <div className="flex gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => setSortMode('alpha')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                sortMode === 'alpha' ? 'bg-[#D5AD63] text-[#101B2D]' : 'bg-[var(--es-surface-2)] text-[var(--es-muted)]'
              }`}
            >
              A-Z
            </button>
            <button
              type="button"
              onClick={() => setSortMode('plate')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                sortMode === 'plate' ? 'bg-[#D5AD63] text-[#101B2D]' : 'bg-[var(--es-surface-2)] text-[var(--es-muted)]'
              }`}
            >
              01-81
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[var(--es-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="İl, plaka (ör. 34, 55), bölge veya ilçe ara..."
            className="w-full min-h-[42px] pl-9 pr-3 rounded-xl es-input text-[12.5px]"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                region === r
                  ? 'bg-[#0D9972] text-white'
                  : 'bg-[var(--es-surface-2)] text-[var(--es-muted)]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="text-[11px] text-[var(--es-muted)]">
          Gösterilen: {filteredProvinces.length} / {TURKEY_81_PROVINCES.length} il
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[380px] overflow-y-auto pr-1">
          {filteredProvinces.map((p) => {
            const isHome = p.plate === state.homeProvincePlate;
            const isSel = p.plate === selectedPlate;
            const bCount = branchCountByPlate[p.plate] ?? 0;
            return (
              <button
                key={p.plate}
                type="button"
                onClick={() => selectProvince(p)}
                className={`rounded-2xl p-2.5 text-left transition-all cursor-pointer border ${
                  isSel
                    ? 'bg-[#0D9972]/18 border-[#0D9972]'
                    : isHome
                      ? 'bg-[#D5AD63]/14 border-[#D5AD63]'
                      : 'bg-[var(--es-surface-2)] border-transparent hover:border-[#D5AD63]/45'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[11px] font-bold text-[#D5AD63]">
                    {String(p.plate).padStart(2, '0')}
                  </span>
                  {isHome ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D5AD63]" />
                  ) : bCount > 0 ? (
                    <span className="text-[10px] font-mono font-bold text-[#0D9972]">{bCount} şb</span>
                  ) : null}
                </div>
                <div className="text-[13px] font-bold truncate mt-0.5">{p.name}</div>
                <div className="text-[10px] text-[var(--es-muted)] truncate">
                  {p.districts.length} ilçe · {p.region}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
