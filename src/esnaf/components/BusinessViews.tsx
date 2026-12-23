import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  Flame,
  Lock,
  Package,
  Play,
  Sparkles,
  Sprout,
  Store,
  Users,
  Warehouse,
  Wrench,
} from 'lucide-react';
import {
  BUSINESS_CATALOG,
  CAREER_TITLES,
  ESNAF_APPS,
  ESNAF_ASSETS,
  FARM_CROPS,
  GIG_JOBS,
  OCAKBASI_MENU,
  SEASON_TIERS,
  SHOP_UPGRADES,
  STORAGE_UNITS,
} from '../catalog';
import { EXPANDED_BUSINESS_CATALOG } from '../expansionCatalog';
import { formatTL, getXpForNextLevel, grantXpAndTrack, pushNews, recordTx } from '../storage';
import { EsnafAppId, EsnafState, MarketListing, OwnedAsset, OwnedBusiness } from '../types';

const ALL_BUSINESS_CATALOG = [...BUSINESS_CATALOG, ...EXPANDED_BUSINESS_CATALOG];

export type BusinessAppId =
  | 'hurdalar'
  | 'depo_savaslari'
  | 'kariyer'
  | 'gorevler'
  | 'is_ilanlari'
  | 'sirketim'
  | 'ciftlik'
  | 'ocakbasi'
  | 'dukkanim'
  | 'magaza';

interface BusinessViewsProps {
  appId: BusinessAppId;
  state: EsnafState;
  onUpdateState: (updater: (prev: EsnafState) => EsnafState) => void;
  onNotify: (text: string, tone?: 'ok' | 'err' | 'gold') => void;
  onBack: () => void;
  onOpenApp: (id: EsnafAppId) => void;
}

export function isBusinessApp(id: EsnafAppId): id is BusinessAppId {
  return [
    'hurdalar',
    'depo_savaslari',
    'kariyer',
    'gorevler',
    'is_ilanlari',
    'sirketim',
    'ciftlik',
    'ocakbasi',
    'dukkanim',
    'magaza',
  ].includes(id);
}

export function BusinessViews({
  appId,
  state,
  onUpdateState,
  onNotify,
  onBack,
  onOpenApp,
}: BusinessViewsProps) {
  const [selectedCrop, setSelectedCrop] = useState(FARM_CROPS[0].id);
  const [questPeriod, setQuestPeriod] = useState<'Günlük' | 'Haftalık' | 'Aylık'>('Günlük');
  const [companyTab, setCompanyTab] = useState<'isletmeler' | 'yeni_kur' | 'personel'>('isletmeler');
  const [bizCatFilter, setBizCatFilter] = useState<string>('Tümü');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [auctionResult, setAuctionResult] = useState<{
    unit: string;
    paid: number;
    loot: number;
    profit: number;
  } | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const appDef = ESNAF_APPS[appId];

  // --- HURDALAR ---
  const renderHurdalar = () => {
    const scrapListings = state.listings.filter((l) => l.category === 'hurda');
    const ownedScraps = state.assets.filter((a) => a.category === 'hurda');
    const discount = state.upgrades.includes('auto_repair') ? 0.75 : 1;

    const buyScrap = (l: MarketListing) => {
      if (state.cash < l.price) return onNotify('Yetersiz bakiye.', 'err');
      const asset: OwnedAsset = {
        id: `a-${Date.now()}`,
        name: l.title,
        category: 'hurda',
        purchasePrice: l.price,
        value: l.marketValue,
        repairCost: l.repairCost ?? Math.round(l.price * 0.35),
        restored: false,
        image: l.image ?? ESNAF_ASSETS.classicCar,
        boughtAt: Date.now(),
      };
      onUpdateState((prev) =>
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash - l.price,
              assets: [asset, ...prev.assets],
              listings: prev.listings.filter((x) => x.id !== l.id),
            },
            30,
            'trades',
            1
          ),
          `${l.title} alımı`,
          -l.price,
          'Yatırım'
        )
      );
      onNotify(`${l.title} garajına çekildi!`);
    };

    const addFreshScrap = () => {
      const models = [
        { title: '1992 Kartal Station (Proje)', price: 34000, value: 86000, repair: 14000 },
        { title: '1989 Klasik Coupe (Garaj Çıkışı)', price: 58000, value: 132000, repair: 22000 },
        { title: '2001 Pickup 4x4 (Kaporta İşli)', price: 76000, value: 164000, repair: 26000 },
      ];
      const pick = models[Math.floor(Math.random() * models.length)];
      const nl: MarketListing = {
        id: `l-hurda-${Date.now()}`,
        category: 'hurda',
        title: pick.title,
        subtitle: 'Yeni sanayi ilanı, toplayınca yüksek kâr bırakır.',
        price: pick.price,
        marketValue: pick.value,
        repairCost: pick.repair,
        seller: 'Sanayi Eksper',
        location: 'Trabzon',
        image: ESNAF_ASSETS.classicCar,
      };
      onUpdateState((prev) => ({ ...prev, listings: [nl, ...prev.listings] }));
      onNotify('Yeni hurda proje ilanı düştü!', 'gold');
    };

    const restoreScrap = (a: OwnedAsset) => {
      const cost = Math.round((a.repairCost ?? 15000) * discount);
      if (state.cash < cost) return onNotify('Tamir için bakiye yetersiz.', 'err');
      onUpdateState((prev) =>
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash - cost,
              assets: prev.assets.map((x) =>
                x.id === a.id
                  ? { ...x, restored: true, value: Math.round(x.value * 1.15) }
                  : x
              ),
            },
            35
          ),
          `${a.name} restorasyon`,
          -cost,
          'Gider'
        )
      );
      onNotify(`${a.name} restore edildi!`);
    };

    const sellScrap = (a: OwnedAsset) => {
      const salePrice = a.restored ? a.value : Math.round(a.purchasePrice * 0.9);
      onUpdateState((prev) =>
        pushNews(
          recordTx(
            grantXpAndTrack(
              {
                ...prev,
                cash: prev.cash + salePrice,
                reputation: prev.reputation + (a.restored ? 12 : 2),
                assets: prev.assets.filter((x) => x.id !== a.id),
              },
              a.restored ? 40 : 10,
              'trades',
              1
            ),
            `${a.name} satışı`,
            salePrice,
            'Gelir'
          ),
          `${prev.playerName}, ${a.name} aracını ${formatTL(salePrice)} bedelle sattı.`,
          ESNAF_ASSETS.classicCar
        )
      );
      onNotify(`+${formatTL(salePrice)} kasanıza eklendi!`);
    };

    return (
      <div className="space-y-4 es-fade-up">
        <div className="es-card rounded-2xl p-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[14.5px] font-bold">Sanayi Garajım</h2>
            <p className="text-[12px] text-[var(--es-muted)]">
              Hasarlı araç al, restore et, yüksek kârla sat.
            </p>
          </div>
          <button
            type="button"
            onClick={addFreshScrap}
            className="min-h-[38px] px-3 rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12px] font-bold cursor-pointer shrink-0"
          >
            Yeni İlan Ara
          </button>
        </div>

        {ownedScraps.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-[12px] font-extrabold text-[var(--es-gold)] uppercase px-1">
              Proje Araçlarım ({ownedScraps.length})
            </h3>
            {ownedScraps.map((a) => {
              const repairFee = Math.round((a.repairCost ?? 15000) * discount);
              return (
                <div key={a.id} className="es-card rounded-2xl p-3 flex items-center gap-3">
                  <img
                    src={a.image ?? ESNAF_ASSETS.classicCar}
                    alt={a.name}
                    className="w-20 h-16 rounded-xl object-cover shrink-0 bg-[#101B2D]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-bold truncate">{a.name}</div>
                    <div className="text-[11.5px] text-[var(--es-muted)]">
                      {a.restored
                        ? `Hazır · Satış: ${formatTL(a.value)}`
                        : `Hasarlı · Tamir: ${formatTL(repairFee)}`}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    {!a.restored && (
                      <button
                        type="button"
                        onClick={() => restoreScrap(a)}
                        className="px-3 py-1.5 rounded-lg bg-[#D5AD63] text-[#101B2D] text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" /> Tamir
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => sellScrap(a)}
                      className="px-3 py-1.5 rounded-lg bg-[#0D9972] text-white text-[11.5px] font-bold cursor-pointer"
                    >
                      Sat
                    </button>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        <section className="space-y-2">
          <h3 className="text-[12px] font-extrabold text-[var(--es-muted)] uppercase px-1">
            Satılık Hurdalar ({scrapListings.length})
          </h3>
          {scrapListings.map((l) => (
            <div key={l.id} className="es-card rounded-2xl p-3 flex items-center gap-3">
              <img
                src={l.image ?? ESNAF_ASSETS.classicCar}
                alt={l.title}
                className="w-20 h-16 rounded-xl object-cover shrink-0 bg-[#101B2D]"
              />
              <div className="flex-1 min-w-0">
                <div className="text-[13.5px] font-bold truncate">{l.title}</div>
                <div className="text-[11px] text-[var(--es-muted)] line-clamp-1">{l.subtitle}</div>
                <div className="text-[11.5px] font-semibold text-[var(--es-emerald)] mt-0.5">
                  Tahmini Değer: {formatTL(l.marketValue)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => buyScrap(l)}
                className="min-h-[38px] px-3 rounded-xl bg-[#0D9972] hover:bg-[#0B8361] text-white text-[12px] font-bold font-mono shrink-0 cursor-pointer"
              >
                {formatTL(l.price)}
              </button>
            </div>
          ))}
        </section>
      </div>
    );
  };

  // --- DEPO SAVAŞLARI ---
  const renderDepoSavaslari = () => {
    const bidUnit = (unit: (typeof STORAGE_UNITS)[number]) => {
      const paid = Math.round(unit.basePrice * (1 + Math.random() * 0.25));
      if (state.cash < paid) return onNotify(`Yaklaşık ${formatTL(paid)} gerekli.`, 'err');
      const loot = Math.round(unit.minValue + Math.random() * (unit.maxValue - unit.minValue));
      const profit = loot - paid;
      setAuctionResult({ unit: unit.name, paid, loot, profit });
      onUpdateState((prev) =>
        pushNews(
          recordTx(
            grantXpAndTrack(
              {
                ...prev,
                cash: prev.cash - paid + loot,
                reputation: prev.reputation + (profit > 0 ? 12 : 4),
              },
              35,
              'auctions',
              1
            ),
            `${unit.name} ihale sonucu`,
            profit,
            profit >= 0 ? 'Gelir' : 'Gider'
          ),
          `${prev.playerName}, ${unit.name} deposunu açıp ${formatTL(loot)} eşya çıkardı!`
        )
      );
      onNotify(
        profit >= 0 ? `+${formatTL(profit)} net kâr!` : `${formatTL(profit)} zarar`,
        profit >= 0 ? 'ok' : 'err'
      );
    };

    return (
      <div className="space-y-3 es-fade-up">
        {auctionResult && (
          <div
            className={`rounded-2xl p-4 border ${
              auctionResult.profit >= 0
                ? 'bg-[var(--es-emerald-soft)] border-[#0D9972]/50'
                : 'bg-[var(--es-danger-soft)] border-[#EF4444]/50'
            }`}
          >
            <div className="text-[14px] font-bold">{auctionResult.unit} Açıldı!</div>
            <div className="text-[12.5px] mt-1 font-mono">
              Ödenen: {formatTL(auctionResult.paid)} · Değer: {formatTL(auctionResult.loot)} · Net:{' '}
              <strong>
                {auctionResult.profit >= 0 ? '+' : ''}
                {formatTL(auctionResult.profit)}
              </strong>
            </div>
          </div>
        )}

        {STORAGE_UNITS.map((unit) => (
          <div
            key={unit.id}
            className="es-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#2563EB]/20 text-[#60A5FA] flex items-center justify-center shrink-0">
                <Warehouse className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[14.5px] font-bold">{unit.name}</h3>
                <p className="text-[12px] text-[var(--es-muted)]">{unit.hint}</p>
                <div className="text-[11px] font-semibold text-[var(--es-gold)] mt-1">
                  Değer Aralığı: {formatTL(unit.minValue)} – {formatTL(unit.maxValue)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => bidUnit(unit)}
              className="min-h-[42px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[12.5px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
            >
              Teklif Ver (~{formatTL(unit.basePrice)})
            </button>
          </div>
        ))}
      </div>
    );
  };

  // --- ŞİRKETİM (FULL 8-BUSINESS PRODUCTION & STAFF ENGINE) ---
  const renderSirketim = () => {
    const totalPerMin = state.staff
      .filter((s) => s.hired)
      .reduce((acc, s) => acc + s.incomePerMin, 0);

    const buyBusiness = (bpId: string) => {
      const bp = ALL_BUSINESS_CATALOG.find((x) => x.id === bpId);
      if (!bp) return;
      if (state.level < bp.unlockLevel) {
        return onNotify(`Bu işletme için Seviye ${bp.unlockLevel} gerekli.`, 'err');
      }
      if (state.cash < bp.cost) return onNotify('Yetersiz bakiye.', 'err');
      const nb: OwnedBusiness = {
        id: `ob-${Date.now()}`,
        blueprintId: bp.id,
        name: bp.name,
        level: 1,
        productionStartedAt: null,
        productionReadyAt: null,
      };
      onUpdateState((prev) =>
        pushNews(
          recordTx(
            grantXpAndTrack(
              {
                ...prev,
                cash: prev.cash - bp.cost,
                reputation: prev.reputation + 20,
                businesses: [nb, ...prev.businesses],
              },
              70
            ),
            `${bp.name} satın alımı`,
            -bp.cost,
            'Yatırım'
          ),
          `${prev.playerName}, ${bp.name} işletmesini satın alarak portföyünü büyüttü!`,
          bp.image
        )
      );
      onNotify(`${bp.name} kuruldu!`);
      setCompanyTab('isletmeler');
    };

    const startProduction = (ob: OwnedBusiness) => {
      const bp = ALL_BUSINESS_CATALOG.find((x) => x.id === ob.blueprintId);
      if (!bp) return;
      const now = Date.now();
      const durationMs = Math.max(8000, (bp.prodDurationSec - (ob.level - 1) * 2) * 1000);
      onUpdateState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((x) =>
          x.id === ob.id
            ? { ...x, productionStartedAt: now, productionReadyAt: now + durationMs }
            : x
        ),
      }));
      onNotify(`${ob.name} üretim hattı başlatıldı!`, 'gold');
    };

    const collectProduction = (ob: OwnedBusiness) => {
      const bp = ALL_BUSINESS_CATALOG.find((x) => x.id === ob.blueprintId);
      if (!bp) return;
      const earn = Math.round(bp.prodReward * (1 + (ob.level - 1) * 0.35));
      onUpdateState((prev) =>
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash + earn,
              businesses: prev.businesses.map((x) =>
                x.id === ob.id ? { ...x, productionStartedAt: null, productionReadyAt: null } : x
              ),
            },
            35
          ),
          `${ob.name} üretimi`,
          earn,
          'Gelir'
        )
      );
      onNotify(`+${formatTL(earn)} üretim geliri tahsil edildi!`);
    };

    const upgradeBusiness = (ob: OwnedBusiness) => {
      const bp = ALL_BUSINESS_CATALOG.find((x) => x.id === ob.blueprintId);
      if (!bp) return;
      const cost = Math.round(bp.cost * 0.55 * ob.level);
      if (state.cash < cost) return onNotify('Geliştirme için bakiye yetersiz.', 'err');
      onUpdateState((prev) =>
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash - cost,
              businesses: prev.businesses.map((x) =>
                x.id === ob.id ? { ...x, level: x.level + 1 } : x
              ),
            },
            50
          ),
          `${ob.name} Sv.${ob.level + 1} geliştirme`,
          -cost,
          'Yatırım'
        )
      );
      onNotify(`${ob.name} Seviye ${ob.level + 1} oldu!`);
    };

    const hireStaff = (id: string) => {
      const m = state.staff.find((s) => s.id === id);
      if (!m || m.hired) return;
      if (state.cash < m.cost) return onNotify('Yetersiz bakiye.', 'err');
      onUpdateState((prev) =>
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash - m.cost,
              staff: prev.staff.map((s) => (s.id === id ? { ...s, hired: true } : s)),
            },
            50
          ),
          `${m.name} işe alım`,
          -m.cost,
          'Gider'
        )
      );
      onNotify(`${m.name} ekibine katıldı!`);
    };

    return (
      <div className="space-y-4 es-fade-up">
        <div className="rounded-3xl bg-gradient-to-br from-[#182536] to-[#101B2D] border border-[#D5AD63]/35 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#D5AD63]">
              Holding Merkezi · {state.businesses.length} İşletme
            </div>
            <div className="text-[22px] font-extrabold font-mono text-[#0D9972] mt-0.5">
              +{formatTL(totalPerMin + state.businesses.length * 2500)}/dk
            </div>
            <div className="text-[11.5px] text-[#B4C0D0]">
              Otomatik pasif personel &amp; işletme nakit akışı
            </div>
          </div>
          <Building2 className="w-10 h-10 text-[#D5AD63] shrink-0" />
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl es-card">
          {[
            { id: 'isletmeler', label: `İşletmelerim (${state.businesses.length})` },
            { id: 'yeni_kur', label: `İşletme Kur (${ALL_BUSINESS_CATALOG.length})` },
            { id: 'personel', label: 'Personel' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCompanyTab(t.id as 'isletmeler' | 'yeni_kur' | 'personel')}
              className={`min-h-[38px] rounded-xl text-[11.5px] font-bold cursor-pointer ${
                companyTab === t.id
                  ? 'bg-[#D5AD63] text-[#101B2D]'
                  : 'text-[var(--es-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {companyTab === 'isletmeler' && (
          <div className="space-y-3">
            {state.businesses.map((ob) => {
              const bp = ALL_BUSINESS_CATALOG.find((x) => x.id === ob.blueprintId);
              if (!bp) return null;
              const running = ob.productionReadyAt !== null && ob.productionReadyAt > nowMs;
              const ready = ob.productionReadyAt !== null && ob.productionReadyAt <= nowMs;
              const remSec = running && ob.productionReadyAt ? Math.ceil((ob.productionReadyAt - nowMs) / 1000) : 0;
              const totalMs =
                ob.productionStartedAt && ob.productionReadyAt
                  ? Math.max(1, ob.productionReadyAt - ob.productionStartedAt)
                  : 1;
              const pct =
                ob.productionStartedAt && ob.productionReadyAt
                  ? Math.min(100, Math.round(((nowMs - ob.productionStartedAt) / totalMs) * 100))
                  : 0;
              const upgCost = Math.round(bp.cost * 0.55 * ob.level);
              const prodEarn = Math.round(bp.prodReward * (1 + (ob.level - 1) * 0.35));

              return (
                <div key={ob.id} className="es-card rounded-2xl p-3.5 space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={bp.image}
                      alt={bp.name}
                      className="w-16 h-16 rounded-xl object-cover border border-[#D5AD63]/30 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-bold truncate">{ob.name}</span>
                        <span className="px-2 py-0.5 rounded-md bg-[var(--es-gold-soft)] text-[var(--es-gold)] text-[10.5px] font-bold shrink-0">
                          Sv.{ob.level}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--es-muted)]">
                        Kapasite: {bp.baseCapacity * ob.level} · Personel: {bp.staffNeed} · Üretim: +{formatTL(prodEarn)}
                      </div>
                    </div>
                  </div>
                  {(running || ready) && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span>{ready ? 'Üretim Tamamlandı!' : 'Üretiliyor...'}</span>
                        <span>{ready ? '100%' : `${remSec} sn`}</span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--es-surface-2)] overflow-hidden">
                        <div
                          className={`h-full transition-all ${ready ? 'bg-[#0D9972]' : 'bg-[#D5AD63]'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    {ready ? (
                      <button
                        type="button"
                        onClick={() => collectProduction(ob)}
                        className="min-h-[38px] rounded-xl bg-[#0D9972] text-white text-[12px] font-bold cursor-pointer"
                      >
                        Topla (+{formatTL(prodEarn)})
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={running}
                        onClick={() => startProduction(ob)}
                        className="min-h-[38px] rounded-xl bg-[#0D9972] disabled:opacity-45 text-white text-[12px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" /> {running ? `${remSec} sn` : 'Üretim Başlat'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => upgradeBusiness(ob)}
                      className="min-h-[38px] rounded-xl bg-[var(--es-gold-soft)] border border-[#D5AD63]/40 text-[var(--es-gold)] text-[11.5px] font-bold cursor-pointer"
                    >
                      Geliştir ({formatTL(upgCost)})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {companyTab === 'yeni_kur' && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {['Tümü', 'Fabrika', 'Market', 'Restoran', 'Sanayi', 'Depo', 'Galeri', 'Mağaza', 'Çiftlik'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBizCatFilter(cat)}
                  className={`min-h-[34px] px-3 rounded-xl text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                    bizCatFilter === cat ? 'bg-[#0D9972] border-[#0D9972] text-white' : 'es-card text-[var(--es-text-soft)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ALL_BUSINESS_CATALOG.filter((b) => bizCatFilter === 'Tümü' || b.category === bizCatFilter).map((bp) => {
                const locked = state.level < bp.unlockLevel;
                return (
                  <div key={bp.id} className="es-card rounded-2xl overflow-hidden flex flex-col justify-between">
                    <div>
                      <div className="relative h-28 bg-[#101B2D]">
                        <img src={bp.image} alt={bp.name} className="w-full h-full object-cover" />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#101B2D]/80 text-[#D5AD63] text-[10px] font-bold">
                          {bp.category}
                        </span>
                        {locked && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-[#EF4444] text-white text-[10px] font-bold inline-flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Sv.{bp.unlockLevel}
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 space-y-1">
                        <h3 className="text-[14px] font-bold">{bp.name}</h3>
                        <p className="text-[11.5px] text-[var(--es-muted)]">{bp.desc}</p>
                        <div className="text-[11px] font-mono pt-1 flex justify-between">
                          <span className="text-[var(--es-emerald)]">Günlük: +{formatTL(bp.dailyIncome)}</span>
                          <span className="text-[var(--es-muted)]">Gider: -{formatTL(bp.dailyExpense)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="px-3.5 pb-3.5">
                      <button
                        type="button"
                        disabled={locked || state.cash < bp.cost}
                        onClick={() => buyBusiness(bp.id)}
                        className="w-full min-h-[38px] rounded-xl bg-[#0D9972] disabled:opacity-40 text-white text-[12px] font-bold font-mono cursor-pointer"
                      >
                        {locked ? `Seviye ${bp.unlockLevel} Gerekli` : `Satın Al · ${formatTL(bp.cost)}`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {companyTab === 'personel' && (
          <div className="space-y-2">
            {state.staff.map((m) => (
              <div key={m.id} className="es-card rounded-2xl p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--es-surface-2)] flex items-center justify-center text-[var(--es-gold)]">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[13.5px] font-bold">{m.name}</div>
                    <div className="text-[11.5px] text-[var(--es-muted)]">
                      {m.role} · +{formatTL(m.incomePerMin)}/dk
                    </div>
                  </div>
                </div>
                {m.hired ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[var(--es-emerald-soft)] text-[var(--es-emerald)] text-[11.5px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Çalışıyor
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => hireStaff(m.id)}
                    className="min-h-[38px] px-3 rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12px] font-bold font-mono cursor-pointer"
                  >
                    {formatTL(m.cost)}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // --- ÇİFTLİK ---
  const renderCiftlik = () => {
    const fastFactor = state.upgrades.includes('fast_farm') ? 0.6 : 1;

    const plant = (plotId: number) => {
      const crop = FARM_CROPS.find((c) => c.id === selectedCrop);
      if (!crop || state.cash < crop.cost) return onNotify('Tohum için bakiye yetersiz.', 'err');
      const now = Date.now();
      const durationMs = Math.round(crop.growSec * 1000 * fastFactor);
      onUpdateState((prev) =>
        recordTx(
          {
            ...prev,
            cash: prev.cash - crop.cost,
            farmPlots: prev.farmPlots.map((p) =>
              p.id === plotId ? { ...p, cropId: crop.id, plantedAt: now, readyAt: now + durationMs } : p
            ),
          },
          `${crop.name} ekimi`,
          -crop.cost,
          'Gider'
        )
      );
    };

    const harvest = (plotId: number) => {
      const plot = state.farmPlots.find((p) => p.id === plotId);
      const crop = FARM_CROPS.find((c) => c.id === plot?.cropId);
      if (!plot || !crop) return;
      onUpdateState((prev) =>
        recordTx(
          grantXpAndTrack(
            {
              ...prev,
              cash: prev.cash + crop.value,
              farmPlots: prev.farmPlots.map((p) =>
                p.id === plotId ? { ...p, cropId: null, plantedAt: null, readyAt: null } : p
              ),
            },
            22,
            'harvests',
            1
          ),
          `${crop.name} hasadı`,
          crop.value,
          'Gelir'
        )
      );
      onNotify(`${crop.name} hasat edildi! +${formatTL(crop.value)}`);
    };

    return (
      <div className="space-y-4 es-fade-up">
        <div className="es-card rounded-2xl p-3.5 space-y-2.5">
          <div className="text-[12.5px] font-bold text-[var(--es-emerald)]">Ekim İçin Ürün Seç</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {FARM_CROPS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCrop(c.id)}
                className={`rounded-xl p-2.5 text-left border cursor-pointer ${
                  selectedCrop === c.id
                    ? 'bg-[var(--es-emerald-soft)] border-[#0D9972]'
                    : 'bg-[var(--es-surface-2)] border-[var(--es-border-subtle)]'
                }`}
              >
                <div className="text-[12.5px] font-bold">{c.name}</div>
                <div className="text-[11px] text-[var(--es-muted)] font-mono">
                  {formatTL(c.cost)} → {formatTL(c.value)}
                </div>
                <div className="text-[10.5px] text-[var(--es-gold)] font-semibold">
                  {Math.round(c.growSec * fastFactor)} sn
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {state.farmPlots.map((plot) => {
            const crop = FARM_CROPS.find((c) => c.id === plot.cropId);
            const ready = crop && plot.readyAt !== null && plot.readyAt <= nowMs;
            const remSec =
              crop && plot.readyAt !== null
                ? Math.max(0, Math.ceil((plot.readyAt - nowMs) / 1000))
                : 0;
            const totalMs =
              plot.plantedAt && plot.readyAt ? Math.max(1, plot.readyAt - plot.plantedAt) : 1;
            const pct =
              plot.plantedAt && plot.readyAt
                ? Math.min(100, Math.round(((nowMs - plot.plantedAt) / totalMs) * 100))
                : 0;

            return (
              <div
                key={plot.id}
                className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 min-h-[130px] ${
                  ready
                    ? 'bg-[var(--es-emerald-soft)] border-[#0D9972]'
                    : crop
                    ? 'bg-[var(--es-gold-soft)] border-[#D5AD63]/50'
                    : 'es-card'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[var(--es-muted)]">Parsel #{plot.id + 1}</span>
                  <Sprout className={`w-4 h-4 ${ready ? 'text-[#0D9972]' : crop ? 'text-[#D5AD63]' : 'text-[var(--es-muted)]'}`} />
                </div>
                {crop ? (
                  <>
                    <div>
                      <div className="text-[13.5px] font-bold">{crop.name}</div>
                      <div className="text-[11px] text-[var(--es-muted)]">
                        {ready ? 'Hasada Hazır!' : `${remSec} sn kaldı`}
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-black/20 overflow-hidden">
                        <div className={`h-full ${ready ? 'bg-[#0D9972]' : 'bg-[#D5AD63]'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => harvest(plot.id)}
                      className="min-h-[36px] rounded-xl bg-[#0D9972] disabled:opacity-45 text-white text-[12px] font-bold cursor-pointer"
                    >
                      {ready ? `Hasat (+${formatTL(crop.value)})` : 'Büyüyor…'}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="text-[12.5px] text-[var(--es-muted)]">Toprak boş</div>
                    <button
                      type="button"
                      onClick={() => plant(plot.id)}
                      className="min-h-[36px] rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12px] font-bold cursor-pointer"
                    >
                      Ekim Yap
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // --- DÜKKÂNIM ---
  const renderDukkanim = () => {
    const boost = state.upgrades.includes('shop_boost') ? 1.35 : 1;
    const upgradeCost = state.shopLevel * 55000;

    return (
      <div className="space-y-4 es-fade-up">
        <div className="es-card rounded-2xl p-4 flex items-center gap-3.5">
          <img
            src={ESNAF_ASSETS.businessComplex}
            alt="Dükkânım"
            className="w-20 h-20 rounded-2xl object-cover border border-[#D5AD63]/30 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="text-[16px] font-bold">Merkez Şarküteri &amp; Market</div>
            <div className="text-[12px] text-[var(--es-muted)]">
              Sv.{state.shopLevel} · Raf Stoğu: <strong>{state.shopStock}/100</strong>
            </div>
            <div className="text-[13px] font-bold font-mono text-[var(--es-emerald)] mt-1">
              Kasa: {formatTL(state.shopCashbox)}
            </div>
          </div>
        </div>
        <div className="es-card rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-[13px] font-semibold">
            <span>Fiyat Marjı</span>
            <span className="font-mono font-bold text-[var(--es-gold)]">×{state.shopMargin.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={1.2}
            max={2.0}
            step={0.1}
            value={state.shopMargin}
            onChange={(e) => onUpdateState((p) => ({ ...p, shopMargin: Number(e.target.value) }))}
            className="w-full accent-[#D5AD63]"
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (state.cash < 6000) return onNotify('Yetersiz bakiye.', 'err');
              onUpdateState((p) => recordTx({ ...p, cash: p.cash - 6000, shopStock: Math.min(100, p.shopStock + 20) }, 'Dükkân stok alımı', -6000, 'Gider'));
              onNotify('+20 stok rafa dizildi.');
            }}
            className="min-h-[46px] rounded-xl bg-[#2563EB] text-white text-[13px] font-bold cursor-pointer"
          >
            Stok Al (6.000 ₺)
          </button>
          <button
            type="button"
            onClick={() => {
              if (state.shopStock <= 0) return onNotify('Raf boş, stok al.', 'err');
              const sold = Math.min(state.shopStock, 3 + state.shopLevel);
              const earn = Math.round(sold * 780 * state.shopMargin * boost);
              onUpdateState((p) => grantXpAndTrack({ ...p, shopStock: p.shopStock - sold, shopCashbox: p.shopCashbox + earn }, 18));
              onNotify(`${sold} ürün satıldı (+${formatTL(earn)} kasaya)`);
            }}
            className="min-h-[46px] rounded-xl bg-[#D5AD63] text-[#101B2D] text-[13px] font-bold cursor-pointer"
          >
            Hızlı Satış
          </button>
          <button
            type="button"
            disabled={state.shopCashbox <= 0}
            onClick={() => {
              const amt = state.shopCashbox;
              onUpdateState((p) => recordTx({ ...p, cash: p.cash + amt, shopCashbox: 0 }, 'Dükkân kasa tahsilatı', amt, 'Gelir'));
              onNotify(`Kasadan +${formatTL(amt)} alındı!`);
            }}
            className="min-h-[46px] rounded-xl bg-[#0D9972] disabled:opacity-40 text-white text-[13px] font-bold cursor-pointer"
          >
            Kasayı Boşalt
          </button>
          <button
            type="button"
            onClick={() => {
              if (state.cash < upgradeCost) return onNotify('Yetersiz bakiye.', 'err');
              onUpdateState((p) => recordTx(grantXpAndTrack({ ...p, cash: p.cash - upgradeCost, shopLevel: p.shopLevel + 1 }, 55), `Dükkân Sv.${p.shopLevel + 1}`, -upgradeCost, 'Yatırım'));
              onNotify(`Dükkân Seviye ${state.shopLevel + 1} oldu!`);
            }}
            className="min-h-[46px] rounded-xl es-card-gold text-[var(--es-gold)] text-[12.5px] font-bold cursor-pointer"
          >
            Yükselt ({formatTL(upgradeCost)})
          </button>
        </div>
      </div>
    );
  };

  // --- OCAKBAŞI ---
  const renderOcakbasi = () => (
    <div className="space-y-3 es-fade-up">
      <div className="es-card-gold rounded-2xl p-3.5 text-[12.5px] flex items-center gap-2.5">
        <Flame className="w-5 h-5 text-[#EF4444]" />
        <span>Toplam servis: <strong>{state.stats.ocakbasi}</strong> sipariş</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {OCAKBASI_MENU.map((item) => {
          const profit = item.earn - item.cost;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (state.cash < item.cost) return onNotify('Malzeme için bakiye yetersiz.', 'err');
                onUpdateState((p) => recordTx(grantXpAndTrack({ ...p, cash: p.cash + profit, reputation: p.reputation + 2 }, 12, 'ocakbasi', 1), `${item.name} servisi`, profit, 'Gelir'));
                onNotify(`${item.name} servis edildi (+${formatTL(profit)})`);
              }}
              className="es-card hover:border-[#D5AD63]/50 rounded-2xl p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div>
                <div className="text-[14px] font-bold">{item.name}</div>
                <div className="text-[11.5px] text-[var(--es-muted)] font-mono">
                  Maliyet {formatTL(item.cost)} · Satış {formatTL(item.earn)}
                </div>
              </div>
              <span className="px-2.5 py-1.5 rounded-xl bg-[#0D9972] text-white text-[12px] font-bold shrink-0">
                +{formatTL(profit)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  // --- KARİYER (XP + SEASON PASS + ACHIEVEMENTS) ---
  const renderKariyer = () => {
    const nextXp = getXpForNextLevel(state.level);
    const pct = Math.min(100, Math.round((state.xp / Math.max(1, nextXp)) * 100));
    const title = CAREER_TITLES[Math.min(CAREER_TITLES.length - 1, state.level - 1)];

    const claimTier = (tier: (typeof SEASON_TIERS)[number]) => {
      if (state.seasonClaimedTiers.includes(tier.tier) || state.seasonXp < tier.reqXp) return;
      onUpdateState((p) =>
        recordTx(
          {
            ...p,
            cash: p.cash + tier.rewardCash,
            seasonClaimedTiers: [...p.seasonClaimedTiers, tier.tier],
          },
          `Sezon Pass Kademe ${tier.tier}`,
          tier.rewardCash,
          'Gelir'
        )
      );
      onNotify(`Sezon ödülü alındı: +${formatTL(tier.rewardCash)}!`, 'gold');
    };

    return (
      <div className="space-y-4 es-fade-up">
        <div className="es-card-gold rounded-3xl p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D5AD63] to-[#8F6B28] text-[#101B2D] flex items-center justify-center shrink-0">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11.5px] text-[var(--es-gold)] font-bold">
                Seviye {state.level} · İtibar {state.reputation}
              </div>
              <div className="text-[19px] font-bold">{title}</div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span>XP İlerlemesi</span>
              <span>{state.xp} / {nextXp} XP</span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--es-surface-2)] overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#0D9972] to-[#D5AD63]" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        {/* Season Pass */}
        <section className="es-card rounded-3xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[13.5px] font-extrabold text-[var(--es-gold)] uppercase">
              Sezon Pass Ödülleri
            </h3>
            <span className="text-[11.5px] font-mono font-bold">{state.seasonXp} Sezon XP</span>
          </div>
          <div className="space-y-2">
            {SEASON_TIERS.map((tier) => {
              const claimed = state.seasonClaimedTiers.includes(tier.tier);
              const unlocked = state.seasonXp >= tier.reqXp;
              return (
                <div
                  key={tier.tier}
                  className="rounded-xl bg-[var(--es-surface-2)] border border-[var(--es-border-subtle)] p-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-[13px] font-bold">
                      Kademe {tier.tier} · {tier.label}
                    </div>
                    <div className="text-[11px] text-[var(--es-muted)] font-mono">
                      {tier.reqXp} XP · +{formatTL(tier.rewardCash)}
                    </div>
                  </div>
                  {claimed ? (
                    <span className="text-[11.5px] font-bold text-[#0D9972]">Alındı</span>
                  ) : (
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => claimTier(tier)}
                      className="min-h-[34px] px-3 rounded-lg bg-[#D5AD63] disabled:opacity-35 text-[#101B2D] text-[11.5px] font-bold cursor-pointer"
                    >
                      Al
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Achievements */}
        <section className="es-card rounded-3xl p-4 space-y-2.5">
          <h3 className="text-[13.5px] font-extrabold uppercase flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#D5AD63]" /> Başarımlar
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {state.achievements.map((a) => (
              <div
                key={a.id}
                className={`rounded-xl border p-3 ${
                  a.unlocked
                    ? 'bg-[var(--es-emerald-soft)] border-[#0D9972]/50'
                    : 'bg-[var(--es-surface-2)] border-[var(--es-border-subtle)] opacity-75'
                }`}
              >
                <div className="text-[13px] font-bold">{a.title}</div>
                <div className="text-[11px] text-[var(--es-muted)]">{a.desc}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  };

  // --- GÖREVLER (Günlük / Haftalık / Aylık) ---
  const renderGorevler = () => {
    const filtered = state.quests.filter((q) => q.period === questPeriod);
    return (
      <div className="space-y-3 es-fade-up">
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl es-card">
          {(['Günlük', 'Haftalık', 'Aylık'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setQuestPeriod(p)}
              className={`min-h-[38px] rounded-xl text-[12.5px] font-bold cursor-pointer ${
                questPeriod === p ? 'bg-[#0D9972] text-white' : 'text-[var(--es-muted)]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        {filtered.map((q) => {
          const ready = !q.claimed && q.progress >= q.target;
          const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
          return (
            <div key={q.id} className="es-card rounded-2xl p-4 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[14px] font-bold inline-flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-[#D5AD63]" /> {q.title}
                  </div>
                  <p className="text-[12px] text-[var(--es-muted)]">{q.desc}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[12.5px] font-bold font-mono text-[var(--es-emerald)]">
                    +{formatTL(q.rewardCash)}
                  </div>
                  <div className="text-[10.5px] text-[var(--es-muted)]">+{q.rewardXp} XP</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="flex-1 h-2 rounded-full bg-[var(--es-surface-2)] overflow-hidden">
                  <div className="h-full bg-[#D5AD63]" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-[11px] font-mono font-bold">
                  {q.progress}/{q.target}
                </span>
              </div>
              <div className="flex items-center justify-between">
                {q.track === 'monopoly' && !q.claimed && q.progress < q.target ? (
                  <button
                    type="button"
                    onClick={() => onOpenApp('monopoly')}
                    className="text-[12px] font-bold text-[#0D9972] hover:underline cursor-pointer"
                  >
                    Monopoly’ye Git →
                  </button>
                ) : (
                  <span />
                )}
                {q.claimed ? (
                  <span className="text-[12px] font-bold text-[#0D9972]">Tamamlandı</span>
                ) : (
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => {
                      onUpdateState((p) =>
                        recordTx(
                          grantXpAndTrack(
                            {
                              ...p,
                              cash: p.cash + q.rewardCash,
                              quests: p.quests.map((x) => (x.id === q.id ? { ...x, claimed: true } : x)),
                            },
                            q.rewardXp
                          ),
                          `Görev: ${q.title}`,
                          q.rewardCash,
                          'Gelir'
                        )
                      );
                      onNotify(`+${formatTL(q.rewardCash)} görev ödülü alındı!`);
                    }}
                    className="min-h-[34px] px-3.5 rounded-xl bg-[#D5AD63] disabled:opacity-35 text-[#101B2D] text-[12px] font-bold cursor-pointer"
                  >
                    Ödülü Al
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // --- İŞ İLANLARI ---
  const renderIsIlanlari = () => {
    const cooldownLeft = Math.max(0, Math.ceil((state.lastJobAt + 4000 - nowMs) / 1000));
    return (
      <div className="space-y-2.5 es-fade-up">
        {GIG_JOBS.map((job) => (
          <div key={job.id} className="es-card rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--es-surface-2)] text-[var(--es-gold)] flex items-center justify-center shrink-0">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[14px] font-bold">{job.name}</div>
                <div className="text-[11.5px] text-[var(--es-muted)]">
                  +{formatTL(job.earn)} · +{job.xp} XP
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={cooldownLeft > 0}
              onClick={() => {
                onUpdateState((p) => recordTx(grantXpAndTrack({ ...p, cash: p.cash + job.earn, lastJobAt: Date.now() }, job.xp, 'jobs', 1), job.name, job.earn, 'Gelir'));
                onNotify(`+${formatTL(job.earn)} kazanıldı!`);
              }}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#0D9972] disabled:opacity-40 text-white text-[12px] font-bold cursor-pointer shrink-0"
            >
              {cooldownLeft > 0 ? `${cooldownLeft} sn` : 'İşi Yap'}
            </button>
          </div>
        ))}
      </div>
    );
  };

  // --- MAĞAZA ---
  const renderMagaza = () => (
    <div className="space-y-2.5 es-fade-up">
      {SHOP_UPGRADES.map((up) => {
        const owned = state.upgrades.includes(up.id);
        return (
          <div key={up.id} className="es-card rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--es-gold-soft)] text-[var(--es-gold)] flex items-center justify-center shrink-0">
                {owned ? <Sparkles className="w-5 h-5" /> : <Store className="w-5 h-5" />}
              </div>
              <div>
                <div className="text-[14px] font-bold">{up.name}</div>
                <div className="text-[12px] text-[var(--es-muted)]">{up.desc}</div>
              </div>
            </div>
            {owned ? (
              <span className="px-2.5 py-1 rounded-xl bg-[var(--es-emerald-soft)] text-[var(--es-emerald)] text-[11.5px] font-bold shrink-0">
                Aktif
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (state.cash < up.cost) return onNotify('Yetersiz bakiye.', 'err');
                  onUpdateState((p) => recordTx(grantXpAndTrack({ ...p, cash: p.cash - up.cost, upgrades: [...p.upgrades, up.id] }, 60), up.name, -up.cost, 'Yatırım'));
                  onNotify(`${up.name} aktif edildi!`);
                }}
                className="min-h-[38px] px-3.5 rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12px] font-bold font-mono cursor-pointer shrink-0"
              >
                {formatTL(up.cost)}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-[100dvh] pb-14">
      <header className="sticky top-0 z-30 es-header-blur safe-header">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2 py-2.5">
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
              <h1 className="text-[16px] font-bold truncate">{appDef.label}</h1>
              {appDef.sublabel && <p className="text-[11px] text-[var(--es-muted)]">{appDef.sublabel}</p>}
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-[var(--es-emerald-soft)] border border-[#0D9972]/30 text-[12px] font-bold font-mono tabular-nums text-[var(--es-emerald)] shrink-0">
            {formatTL(state.cash)}
          </span>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-3 sm:px-5 pt-4 space-y-3">
        {appId === 'hurdalar' && renderHurdalar()}
        {appId === 'depo_savaslari' && renderDepoSavaslari()}
        {appId === 'ciftlik' && renderCiftlik()}
        {appId === 'dukkanim' && renderDukkanim()}
        {appId === 'ocakbasi' && renderOcakbasi()}
        {appId === 'sirketim' && renderSirketim()}
        {appId === 'kariyer' && renderKariyer()}
        {appId === 'gorevler' && renderGorevler()}
        {appId === 'is_ilanlari' && renderIsIlanlari()}
        {appId === 'magaza' && renderMagaza()}
      </main>
    </div>
  );
}
