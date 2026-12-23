import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Anchor,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  Globe2,
  MapPin,
  Plane,
  Shield,
  Ship,
  TrainFront,
  Truck,
} from 'lucide-react';
import {
  GLOBAL_CITIES,
  GLOBAL_MEDIA,
  GlobalCity,
  calculateShippingQuote,
  getCityById,
  getWorldConditions,
} from '../globalCatalog';
import { formatTL, grantXpAndTrack, pushNews, recordTx } from '../storage';
import { EsnafState, GlobalShipment, ShippingMode } from '../types';

interface GlobalWorldMapProps {
  state: EsnafState;
  onUpdateState: (updater: (prev: EsnafState) => EsnafState) => void;
  onNotify: (text: string, tone?: 'ok' | 'err' | 'gold') => void;
}

const REGION_TABS: Array<{ id: 'Tümü' | GlobalCity['region']; label: string; center: [number, number]; zoom: number }> = [
  { id: 'Tümü', label: 'Dünya', center: [32, 30], zoom: 2 },
  { id: 'Türkiye', label: 'Türkiye', center: [39.1, 34.8], zoom: 6 },
  { id: 'Avrupa', label: 'Avrupa', center: [48.5, 11], zoom: 4 },
  { id: 'Orta Doğu', label: 'Orta Doğu', center: [25.2, 53.2], zoom: 5 },
  { id: 'Asya-Pasifik', label: 'Asya', center: [20, 122], zoom: 3 },
  { id: 'Amerika', label: 'Amerika', center: [39, -96], zoom: 3 },
];

const CARGO_OPTIONS = [
  { id: 'c-food', name: 'Gıda & İçecek Konteyneri', unitValue: 1850 },
  { id: 'c-elec', name: 'Elektronik & Cihaz Lotu', unitValue: 5400 },
  { id: 'c-auto', name: 'Otomotiv Yedek Parça', unitValue: 4100 },
  { id: 'c-fash', name: 'Tekstil & Moda Koleksiyonu', unitValue: 2650 },
  { id: 'c-mach', name: 'Sanayi & CNC Ekipmanı', unitValue: 7200 },
];

const MODE_META: Array<{ id: ShippingMode; label: string; Icon: typeof Truck }> = [
  { id: 'road', label: 'Karayolu', Icon: Truck },
  { id: 'sea', label: 'Denizyolu', Icon: Ship },
  { id: 'rail', label: 'Demiryolu', Icon: TrainFront },
  { id: 'air', label: 'Havayolu', Icon: Plane },
];

export function GlobalWorldMap({ state, onUpdateState, onNotify }: GlobalWorldMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);

  const [region, setRegion] = useState<'Tümü' | GlobalCity['region']>('Türkiye');
  const [selectedCityId, setSelectedCityId] = useState<string>(state.currentCityId || 'samsun');
  const [originId, setOriginId] = useState<string>(state.currentCityId || 'samsun');
  const [destId, setDestId] = useState<string>('istanbul');
  const [mode, setMode] = useState<ShippingMode>('sea');
  const [cargoId, setCargoId] = useState<string>('c-food');
  const [qty, setQty] = useState<number>(12);
  const [useInsurance, setUseInsurance] = useState<boolean>(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const world = useMemo(() => getWorldConditions(), []);
  const selectedCity = useMemo(() => getCityById(selectedCityId), [selectedCityId]);
  const originCity = useMemo(() => getCityById(originId), [originId]);
  const destCity = useMemo(() => getCityById(destId), [destId]);
  const cargo = useMemo(() => CARGO_OPTIONS.find((c) => c.id === cargoId) ?? CARGO_OPTIONS[0], [cargoId]);

  const quote = useMemo(
    () => calculateShippingQuote(originCity, destCity, mode, qty, cargo.unitValue, world.energyMult),
    [originCity, destCity, mode, qty, cargo.unitValue, world.energyMult]
  );

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [39.1, 34.8],
      zoom: 6,
      minZoom: 2,
      maxZoom: 12,
      worldCopyJump: true,
      attributionControl: true,
    });
    const isDark = state.theme === 'dark';
    const tileUrl = isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    tileLayerRef.current = L.tileLayer(tileUrl, {
      attribution: isDark ? '&copy; OpenStreetMap &copy; CARTO' : '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      routeLayerRef.current = null;
    };
  }, []);

  // Swap tile style smoothly when theme toggles
  useEffect(() => {
    if (!mapRef.current || !tileLayerRef.current) return;
    const isDark = state.theme === 'dark';
    const nextUrl = isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    tileLayerRef.current.setUrl(nextUrl);
  }, [state.theme]);

  // Render city markers & active route line
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    GLOBAL_CITIES.forEach((city) => {
      const isCurrent = city.id === state.currentCityId;
      const isOrigin = city.id === originId;
      const isDest = city.id === destId;
      const isSelected = city.id === selectedCityId;
      const fill = isCurrent
        ? '#D5AD63'
        : isOrigin
          ? '#0D9972'
          : isDest
            ? '#38BDF8'
            : city.region === 'Türkiye'
              ? '#E2B86B'
              : '#14B8A6';

      const marker = L.circleMarker([city.lat, city.lng], {
        radius: isCurrent || isSelected ? 8 : isOrigin || isDest ? 7 : 5.5,
        color: isSelected || isCurrent ? '#FFFFFF' : '#101B2D',
        weight: isSelected || isCurrent ? 2.5 : 1.5,
        fillColor: fill,
        fillOpacity: 0.92,
      });

      marker.bindTooltip(`${city.name} (${city.countryCode})`, {
        direction: 'top',
        offset: [0, -6],
      });
      marker.on('click', () => {
        setSelectedCityId(city.id);
      });
      marker.addTo(layer);
    });

    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }
    if (originCity.id !== destCity.id) {
      const lineColor =
        mode === 'air' ? '#38BDF8' : mode === 'sea' ? '#0D9972' : mode === 'rail' ? '#D5AD63' : '#F97316';
      routeLayerRef.current = L.polyline(
        [
          [originCity.lat, originCity.lng],
          [destCity.lat, destCity.lng],
        ],
        {
          color: lineColor,
          weight: 2.8,
          dashArray: mode === 'air' ? '6 8' : mode === 'sea' ? '8 5' : undefined,
          opacity: 0.9,
        }
      ).addTo(map);
    }
  }, [state.currentCityId, originId, destId, selectedCityId, mode, originCity, destCity]);

  const handleRegionClick = (tab: (typeof REGION_TABS)[number]) => {
    setRegion(tab.id);
    mapRef.current?.flyTo(tab.center, tab.zoom, { duration: 0.8 });
  };

  const handleRelocate = (city: GlobalCity) => {
    if (city.id === state.currentCityId) return;
    const travelFee = city.countryCode === getCityById(state.currentCityId).countryCode ? 4500 : 28000;
    if (state.cash < travelFee) return onNotify(`Şehir değiştirme ücreti (${formatTL(travelFee)}) için bakiye yetersiz.`, 'err');
    onUpdateState((p) =>
      recordTx(
        grantXpAndTrack({ ...p, cash: p.cash - travelFee, currentCityId: city.id }, 25),
        `${city.name} merkezine taşınıldı`,
        -travelFee,
        'Gider'
      )
    );
    setOriginId(city.id);
    onNotify(`Yeni konumunuz: ${city.name}, ${city.country}!`, 'gold');
  };

  const handleDispatch = () => {
    if (originId === destId) return onNotify('Kalkış ve varış şehri farklı olmalı.', 'err');
    if (!quote.feasible) return onNotify(quote.reason ?? 'Bu rota için bu taşıma türü uygun değil.', 'err');
    const totalCost = quote.baseCost + quote.customsCost + quote.taxCost + (useInsurance ? quote.insuranceCost : 0);
    if (state.cash < totalCost) return onNotify(`Sevkiyat maliyeti (${formatTL(totalCost)}) için bakiye yetersiz.`, 'err');

    const now = Date.now();
    const shipment: GlobalShipment = {
      id: `ship-${now}`,
      originCityId: originCity.id,
      originName: originCity.name,
      destCityId: destCity.id,
      destName: destCity.name,
      mode,
      vehicleLabel: quote.vehicleLabel,
      cargoName: cargo.name,
      quantity: qty,
      distanceKm: quote.distanceKm,
      baseCost: quote.baseCost,
      customsCost: quote.customsCost,
      taxCost: quote.taxCost,
      insuranceCost: useInsurance ? quote.insuranceCost : 0,
      insured: useInsurance,
      expectedReward: quote.expectedReward,
      riskPct: quote.riskPct,
      startedAt: now,
      arriveAt: now + quote.durationSec * 1000,
      status: 'in_transit',
    };

    onUpdateState((p) =>
      pushNews(
        recordTx(
          grantXpAndTrack(
            {
              ...p,
              cash: p.cash - totalCost,
              activeShipments: [shipment, ...(p.activeShipments ?? [])],
            },
            40,
            'orders',
            1
          ),
          `${originCity.name} → ${destCity.name} (${quote.label})`,
          -totalCost,
          'Sipariş'
        ),
        `${p.playerName}, ${originCity.name} → ${destCity.name} hattında ${quote.label.toLowerCase()} sevkiyat başlattı.`,
        mode === 'air' ? GLOBAL_MEDIA.airFreight : GLOBAL_MEDIA.containerPort,
        'Piyasa'
      )
    );
    onNotify(`${originCity.name} → ${destCity.name} sevkiyatı yola çıktı (${quote.durationSec} sn).`);
  };

  const handleCollectShipment = (sh: GlobalShipment) => {
    // Check insured protection & small realistic delay/damage variance
    const hasGlobalPolicy = Boolean(state.activePolicyId);
    const effectiveRisk = sh.insured || hasGlobalPolicy ? 0 : sh.riskPct;
    const damaged = effectiveRisk > 0 && Math.random() * 100 < effectiveRisk;
    const finalPayout = damaged ? Math.round(sh.expectedReward * 0.82) : sh.expectedReward;

    onUpdateState((p) =>
      recordTx(
        grantXpAndTrack(
          {
            ...p,
            cash: p.cash + finalPayout,
            reputation: p.reputation + (damaged ? 4 : 14),
            activeShipments: (p.activeShipments ?? []).filter((x) => x.id !== sh.id),
          },
          55,
          'trades',
          1
        ),
        `${sh.originName} → ${sh.destName} teslimat geliri`,
        finalPayout,
        'Gelir'
      )
    );
    if (damaged) {
      onNotify(`Sigortasız hafif hasar oluştu. Net ödeme: +${formatTL(finalPayout)}`, 'gold');
    } else {
      onNotify(`Teslimat tamamlandı! +${formatTL(finalPayout)} kasaya aktarıldı.`);
    }
  };

  const visibleCities = useMemo(
    () => (region === 'Tümü' ? GLOBAL_CITIES : GLOBAL_CITIES.filter((c) => c.region === region)),
    [region]
  );

  const activeShipments = state.activeShipments ?? [];

  return (
    <div className="space-y-4 es-fade-up">
      {/* World Conditions Strip (unboxed clean typography) */}
      <div className="es-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
        <div className="flex items-center gap-2 text-[var(--es-text)] font-medium">
          <Globe2 className="w-4 h-4 text-[#0D9972] shrink-0" />
          <span>{world.season}</span>
          <span className="text-[var(--es-muted)]">·</span>
          <span>{world.timeOfDay}</span>
          <span className="text-[var(--es-muted)]">·</span>
          <span className="text-[var(--es-muted)]">{world.weather}</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
          <span className="text-[#D5AD63]">Enerji ×{world.energyMult.toFixed(2)}</span>
          <span className="text-[var(--es-muted)]">·</span>
          <span className="text-[var(--es-muted)]">{world.demandEvent}</span>
        </div>
      </div>

      {/* Region Filter Segmented Control */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {REGION_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleRegionClick(tab)}
            className={`shrink-0 px-3.5 py-2 rounded-xl text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              region === tab.id
                ? 'bg-[#D5AD63] text-[#101B2D]'
                : 'es-card text-[var(--es-muted)] hover:text-[var(--es-text)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Real OpenStreetMap Interactive World Map */}
      <div className="es-card rounded-3xl overflow-hidden border border-[var(--es-border)]">
        <div ref={mapContainerRef} className="w-full h-[320px] sm:h-[380px] z-0" />
        <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--es-border)] text-[11px] text-[var(--es-muted)]">
          <span>34 gerçek ticaret merkezi · OpenStreetMap / Haversine mesafe</span>
          <span className="font-mono tabular-nums text-[var(--es-text)] font-semibold">
            {originCity.name} → {destCity.name}: {quote.distanceKm.toLocaleString('tr-TR')} km
          </span>
        </div>
      </div>

      {/* Selected City Dossier */}
      <div className="es-card rounded-3xl p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] text-[var(--es-muted)] font-medium">
              {selectedCity.country} · {selectedCity.region} · Ekonomi Sınıfı {selectedCity.economyTier}
            </div>
            <h3 className="text-[18px] font-bold flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-4 h-4 text-[#D5AD63] shrink-0" />
              {selectedCity.name}
            </h3>
            <p className="text-[12px] text-[var(--es-muted)] mt-0.5">{selectedCity.demandFocus}</p>
          </div>
          <button
            type="button"
            disabled={selectedCity.id === state.currentCityId}
            onClick={() => handleRelocate(selectedCity)}
            className="shrink-0 px-3.5 py-2 rounded-xl bg-[#0D9972] hover:bg-[#0B8361] disabled:opacity-45 text-white text-[12px] font-bold cursor-pointer whitespace-nowrap"
          >
            {selectedCity.id === state.currentCityId ? 'Mevcut Konum' : 'Bu Şehre Taşın'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11.5px]">
          <div className="rounded-xl bg-[var(--es-surface-2)] p-2.5">
            <div className="text-[var(--es-muted)]">Nüfus</div>
            <div className="font-mono font-bold tabular-nums mt-0.5">{selectedCity.populationM}M</div>
          </div>
          <div className="rounded-xl bg-[var(--es-surface-2)] p-2.5">
            <div className="text-[var(--es-muted)]">Ticaret Hacmi</div>
            <div className="font-mono font-bold tabular-nums mt-0.5">×{selectedCity.tradeVolumeIdx.toFixed(2)}</div>
          </div>
          <div className="rounded-xl bg-[var(--es-surface-2)] p-2.5">
            <div className="text-[var(--es-muted)]">Emlak Endeksi</div>
            <div className="font-mono font-bold tabular-nums mt-0.5">×{selectedCity.realEstateIdx.toFixed(2)}</div>
          </div>
          <div className="rounded-xl bg-[var(--es-surface-2)] p-2.5">
            <div className="text-[var(--es-muted)]">Vergi / Gümrük</div>
            <div className="font-mono font-bold tabular-nums mt-0.5">
              %{selectedCity.taxRatePct} / %{selectedCity.customsPct}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--es-muted)] pt-1 border-t border-[var(--es-border)]">
          <span className="flex items-center gap-1.5">
            <Anchor className="w-3.5 h-3.5 text-[#0D9972]" />
            {selectedCity.port ?? 'Liman yok'} · {selectedCity.airport} · {selectedCity.railHub ? 'Demiryolu var' : 'Demiryolu yok'}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOriginId(selectedCity.id)}
              className="px-3 py-1.5 rounded-lg bg-[var(--es-surface-2)] text-[var(--es-text)] font-semibold cursor-pointer"
            >
              Kalkış Yap
            </button>
            <button
              type="button"
              onClick={() => setDestId(selectedCity.id)}
              className="px-3 py-1.5 rounded-lg bg-[#D5AD63]/20 text-[#D5AD63] font-semibold cursor-pointer"
            >
              Varış Yap
            </button>
          </div>
        </div>
      </div>

      {/* City Selector Quick List */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {visibleCities.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setSelectedCityId(c.id);
              mapRef.current?.flyTo([c.lat, c.lng], Math.max(4, mapRef.current.getZoom()), { duration: 0.6 });
            }}
            className={`shrink-0 px-3 py-2 rounded-xl text-[12px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              c.id === selectedCityId
                ? 'bg-[#0D9972] text-white'
                : 'es-card text-[var(--es-text)] hover:border-[#D5AD63]/45'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* 4-Mode International Shipping Dispatcher */}
      <div className="es-card-gold rounded-3xl p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-bold">Uluslararası Sevkiyat Planla</h3>
            <p className="text-[11.5px] text-[var(--es-muted)]">
              İthalat, ihracat, gümrük ve navlun hesaplaması
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOriginId(destId);
              setDestId(originId);
            }}
            className="p-2 rounded-xl bg-[var(--es-surface-2)] text-[var(--es-text)] cursor-pointer"
            aria-label="Rota yönünü değiştir"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={originId}
            onChange={(e) => setOriginId(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl es-input text-[12.5px]"
          >
            {GLOBAL_CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                Kalkış: {c.name} ({c.countryCode})
              </option>
            ))}
          </select>
          <select
            value={destId}
            onChange={(e) => setDestId(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl es-input text-[12.5px]"
          >
            {GLOBAL_CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                Varış: {c.name} ({c.countryCode})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {MODE_META.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer transition-colors ${
                mode === id
                  ? 'bg-[#D5AD63] text-[#101B2D]'
                  : 'bg-[var(--es-surface-2)] text-[var(--es-muted)] hover:text-[var(--es-text)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <select
            value={cargoId}
            onChange={(e) => setCargoId(e.target.value)}
            className="col-span-2 min-h-[40px] px-3 rounded-xl es-input text-[12px]"
          >
            {CARGO_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({formatTL(c.unitValue)}/adet)
              </option>
            ))}
          </select>
          <input
            type="number"
            min={5}
            max={100}
            value={qty}
            onChange={(e) => setQty(Math.max(5, Math.min(100, Number(e.target.value) || 5)))}
            className="min-h-[40px] px-3 rounded-xl es-input text-[12px] font-mono tabular-nums"
          />
        </div>

        <label className="flex items-center justify-between text-[12px] cursor-pointer px-1">
          <span className="flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[#0D9972]" />
            Kargo Sigortası ({formatTL(quote.insuranceCost)})
          </span>
          <input
            type="checkbox"
            checked={useInsurance}
            onChange={(e) => setUseInsurance(e.target.checked)}
            className="accent-[#0D9972] w-4 h-4"
          />
        </label>

        {!quote.feasible ? (
          <div className="rounded-xl bg-[var(--es-danger-soft)] text-[var(--es-danger)] text-[12px] font-semibold p-3">
            {quote.reason}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] bg-[var(--es-surface-2)] rounded-2xl p-3">
            <div>
              <div className="text-[var(--es-muted)]">Navlun</div>
              <div className="font-mono font-bold tabular-nums">{formatTL(quote.baseCost)}</div>
            </div>
            <div>
              <div className="text-[var(--es-muted)]">Gümrük + Vergi</div>
              <div className="font-mono font-bold tabular-nums">{formatTL(quote.customsCost + quote.taxCost)}</div>
            </div>
            <div>
              <div className="text-[var(--es-muted)]">Süre / Risk</div>
              <div className="font-mono font-bold tabular-nums">{quote.durationSec} sn · %{quote.riskPct}</div>
            </div>
            <div>
              <div className="text-[var(--es-muted)]">Tahmini Ödeme</div>
              <div className="font-mono font-bold tabular-nums text-[#0D9972]">{formatTL(quote.expectedReward)}</div>
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={!quote.feasible || originId === destId}
          onClick={handleDispatch}
          className="w-full min-h-[46px] rounded-xl bg-[#0D9972] hover:bg-[#0B8361] disabled:opacity-45 text-white text-[13px] font-extrabold cursor-pointer"
        >
          Sevkiyatı Başlat · {formatTL(quote.baseCost + quote.customsCost + quote.taxCost + (useInsurance ? quote.insuranceCost : 0))}
        </button>
      </div>

      {/* Live Active Shipments Tracker */}
      {activeShipments.length > 0 && (
        <div className="es-card rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14.5px] font-bold">Aktif Sevkiyat Takibi</h3>
            <span className="text-[11px] font-mono text-[var(--es-muted)]">{activeShipments.length} kargo</span>
          </div>
          {activeShipments.map((sh) => {
            const totalMs = Math.max(1000, sh.arriveAt - sh.startedAt);
            const pct = Math.min(100, Math.round(((nowMs - sh.startedAt) / totalMs) * 100));
            const remainingSec = Math.max(0, Math.ceil((sh.arriveAt - nowMs) / 1000));
            const arrived = remainingSec === 0;
            return (
              <div key={sh.id} className="rounded-2xl bg-[var(--es-surface-2)] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="font-bold truncate">
                    {sh.originName} → {sh.destName}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--es-muted)] shrink-0">
                    {sh.distanceKm.toLocaleString('tr-TR')} km
                  </span>
                </div>
                <div className="text-[11px] text-[var(--es-muted)]">
                  {sh.cargoName} ×{sh.quantity} · {sh.vehicleLabel} · {sh.insured ? 'Sigortalı' : 'Sigortasız'}
                </div>
                <div className="w-full h-2 rounded-full bg-black/25 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, background: arrived ? '#0D9972' : '#D5AD63' }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] flex items-center gap-1 font-mono tabular-nums text-[var(--es-muted)]">
                    {arrived ? (
                      <><CheckCircle2 className="w-3.5 h-3.5 text-[#0D9972]" /> Limana ulaştı</>
                    ) : (
                      <><Clock className="w-3.5 h-3.5 text-[#D5AD63]" /> {remainingSec} sn kaldı</>
                    )}
                  </span>
                  <button
                    type="button"
                    disabled={!arrived}
                    onClick={() => handleCollectShipment(sh)}
                    className="px-3 py-1.5 rounded-lg bg-[#0D9972] disabled:opacity-40 text-white text-[11.5px] font-bold cursor-pointer"
                  >
                    Teslim Al (+{formatTL(sh.expectedReward)})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Logistics Banner */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl overflow-hidden es-card">
          <img
            src={GLOBAL_MEDIA.containerPort}
            alt="Konteyner Limanı"
            referrerPolicy="no-referrer"
            className="w-full h-[104px] object-cover"
          />
          <div className="p-2.5 text-[11.5px] font-semibold">Denizyolu Konteyner Ağı</div>
        </div>
        <div className="rounded-2xl overflow-hidden es-card">
          <img
            src={GLOBAL_MEDIA.airFreight}
            alt="Kargo Uçağı"
            referrerPolicy="no-referrer"
            className="w-full h-[104px] object-cover"
          />
          <div className="p-2.5 text-[11.5px] font-semibold">Hava Kargo Ekspres Hattı</div>
        </div>
      </div>
    </div>
  );
}
