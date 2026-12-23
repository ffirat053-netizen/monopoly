import React, { useState } from 'react';
import { Car, Heart, Home, PawPrint, ShoppingBag, Sparkles, Wrench } from 'lucide-react';
import {
  FAMILY_MEDIA,
  HOME_CATALOG,
  MARKET_CATALOG,
  PET_CATALOG,
  RARITY_META,
  VEHICLE_CATALOG,
} from '../catalog';
import { WorldState } from '../schema';
import { appendLedger, formatTL, unlockAchievement } from '../storage';

export function HomesView({
  state,
  onUpdate,
  onToast,
}: {
  state: WorldState;
  onUpdate: (next: WorldState) => void;
  onToast: (msg: string) => void;
}) {
  const buyHome = (item: (typeof HOME_CATALOG)[number]) => {
    if (state.cash < item.price) {
      onToast('Yetersiz nakit bakiye.');
      return;
    }
    const home = {
      id: `hm-${Date.now()}`,
      catalogId: item.id,
      name: item.name,
      category: item.category,
      rarity: item.rarity,
      cityPlate: state.user.cityPlate,
      district: state.user.district,
      areaM2: item.areaM2,
      rooms: item.rooms,
      buildingAge: item.buildingAge,
      price: item.price,
      monthlyRent: item.monthlyRent,
      furnished: false,
      hasGarden: item.hasGarden,
      hasPool: item.hasPool,
      hasGarage: item.hasGarage,
      rentedOut: false,
    };
    onUpdate({
      ...state,
      cash: state.cash - item.price,
      homes: [home, ...state.homes],
      ledger: appendLedger(state, 'varlik', 'Gayrimenkul', `${item.name} satın alındı`, -item.price),
    });
    onToast(`${item.name} satın alındı.`);
  };

  const upgradeHome = (homeId: string, kind: 'furnish' | 'garden' | 'pool' | 'garage') => {
    const costs = { furnish: 95000, garden: 120000, pool: 380000, garage: 150000 };
    const cost = costs[kind];
    if (state.cash < cost) { onToast('Yetersiz bakiye.'); return; }
    onUpdate({
      ...state,
      cash: state.cash - cost,
      homes: state.homes.map((h) =>
        h.id === homeId
          ? {
              ...h,
              furnished: kind === 'furnish' ? true : h.furnished,
              hasGarden: kind === 'garden' ? true : h.hasGarden,
              hasPool: kind === 'pool' ? true : h.hasPool,
              hasGarage: kind === 'garage' ? true : h.hasGarage,
            }
          : h
      ),
      ledger: appendLedger(state, 'gider', 'Ev Dekorasyonu', `Ev geliştirmesi (${kind})`, -cost),
    });
    onToast('Eviniz başarıyla geliştirildi!');
  };

  const toggleRent = (homeId: string) => {
    onUpdate({
      ...state,
      homes: state.homes.map((h) => (h.id === homeId ? { ...h, rentedOut: !h.rentedOut } : h)),
    });
  };

  const collectRent = (homeId: string) => {
    const h = state.homes.find((x) => x.id === homeId);
    if (!h || !h.rentedOut) return;
    onUpdate({
      ...state,
      cash: state.cash + h.monthlyRent,
      ledger: appendLedger(state, 'gelir', 'Kira Geliri', `${h.name} kira tahsilatı`, h.monthlyRent),
    });
    onToast(`${formatTL(h.monthlyRent)} kira tahsil edildi.`);
  };

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid md:grid-cols-[360px_1fr] items-stretch shadow-sm">
        <img src={FAMILY_MEDIA.cozyHome} alt="Aydınlık modern aile salonu" className="h-56 md:h-full w-full object-cover" referrerPolicy="no-referrer" />
        <div className="p-6 flex flex-col justify-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Evim ve Gayrimenkullerim</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Stüdyodan özel koleksiyon evlerine kadar 12 farklı konut tipi. Evlerinizi döşeyebilir, bahçe/havuz/garaj ekleyebilir veya kiraya verebilirsiniz.
          </p>
          <div className="pt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            Sahip olunan konut: {state.homes.length} · Nakit: {formatTL(state.cash)}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Mevcut Evlerim</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {state.homes.map((h) => (
            <div key={h.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{h.name}</h4>
                  <p className="text-xs text-slate-500">{h.category} · {h.rooms} · {h.areaM2} m² · {h.district}</p>
                </div>
                <span className="text-xs font-semibold" style={{ color: RARITY_META[h.rarity].color }}>{RARITY_META[h.rarity].label}</span>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <span>Mobilya: {h.furnished ? 'Tamam' : 'Yok'}</span>·
                <span>Bahçe: {h.hasGarden ? 'Var' : 'Yok'}</span>·
                <span>Havuz: {h.hasPool ? 'Var' : 'Yok'}</span>·
                <span>Garaj: {h.hasGarage ? 'Var' : 'Yok'}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {!h.furnished && <button onClick={() => upgradeHome(h.id, 'furnish')} className="min-h-[38px] rounded-lg bg-slate-100 dark:bg-slate-800 px-3 text-xs font-semibold">Mobilya ({formatTL(95000)})</button>}
                {!h.hasGarden && <button onClick={() => upgradeHome(h.id, 'garden')} className="min-h-[38px] rounded-lg bg-slate-100 dark:bg-slate-800 px-3 text-xs font-semibold">Bahçe ({formatTL(120000)})</button>}
                {!h.hasPool && <button onClick={() => upgradeHome(h.id, 'pool')} className="min-h-[38px] rounded-lg bg-slate-100 dark:bg-slate-800 px-3 text-xs font-semibold">Havuz ({formatTL(380000)})</button>}
                {!h.hasGarage && <button onClick={() => upgradeHome(h.id, 'garage')} className="min-h-[38px] rounded-lg bg-slate-100 dark:bg-slate-800 px-3 text-xs font-semibold">Garaj ({formatTL(150000)})</button>}
                <button onClick={() => toggleRent(h.id)} className="min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 px-3 text-xs font-semibold">{h.rentedOut ? 'Kiradan Çıkar' : 'Kiraya Ver'}</button>
                {h.rentedOut && <button onClick={() => collectRent(h.id)} className="min-h-[38px] rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white">Kira Al ({formatTL(h.monthlyRent)})</button>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Konut Kataloğu (12 Kategori)</h3>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {HOME_CATALOG.map((item) => (
            <div key={item.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: RARITY_META[item.rarity].color }}>{RARITY_META[item.rarity].label}</span>
                  <span className="text-xs text-slate-500">{item.category}</span>
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><Home className="h-4 w-4 text-emerald-600" /> {item.name}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
                <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">{item.rooms} · {item.areaM2} m² · Kira: {formatTL(item.monthlyRent)}</div>
              </div>
              <button onClick={() => buyHome(item)} className="min-h-[44px] w-full rounded-xl bg-slate-900 dark:bg-emerald-600 text-xs font-semibold text-white hover:opacity-90 tabular-nums">
                Satın Al · {formatTL(item.price)}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function VehiclesView({
  state,
  onUpdate,
  onToast,
}: {
  state: WorldState;
  onUpdate: (next: WorldState) => void;
  onToast: (msg: string) => void;
}) {
  const [catFilter, setCatFilter] = useState('Tümü');
  const cats = ['Tümü', ...Array.from(new Set(VEHICLE_CATALOG.map((v) => v.category)))];
  const list = catFilter === 'Tümü' ? VEHICLE_CATALOG : VEHICLE_CATALOG.filter((v) => v.category === catFilter);

  const buyCar = (item: (typeof VEHICLE_CATALOG)[number]) => {
    if (state.cash < item.price) { onToast('Yetersiz nakit bakiye.'); return; }
    onUpdate({
      ...state,
      cash: state.cash - item.price,
      vehicles: [
        {
          id: `car-${Date.now()}`,
          catalogId: item.id,
          brand: item.brand,
          model: item.model,
          year: item.year,
          chassisCode: item.chassisCode,
          category: item.category,
          rarity: item.rarity,
          color: item.defaultColor,
          rimStyle: 'Standart',
          trimStyle: 'Standart',
          price: item.price,
          healthPct: 100,
          fuelPct: 100,
          km: 0,
        },
        ...state.vehicles,
      ],
      ledger: appendLedger(state, 'varlik', 'Araç', `${item.brand} ${item.model} (${item.chassisCode})`, -item.price),
    });
    onToast(`${item.brand} ${item.model} garajınıza eklendi.`);
  };

  const maintainCar = (id: string) => {
    const cost = 18000;
    if (state.cash < cost) { onToast('Yetersiz bakiye.'); return; }
    onUpdate({
      ...state,
      cash: state.cash - cost,
      vehicles: state.vehicles.map((v) => (v.id === id ? { ...v, healthPct: 100, fuelPct: 100 } : v)),
      ledger: appendLedger(state, 'gider', 'Araç Bakımı', 'Genel bakım ve enerji dolumu', -cost),
    });
    onToast('Araç bakımı tamamlandı.');
  };

  const customizeCar = (id: string, color: string) => {
    onUpdate({
      ...state,
      vehicles: state.vehicles.map((v) => (v.id === id ? { ...v, color } : v)),
    });
    onToast('Araç rengi güncellendi.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Araçlarım ve Galeri</h2>
          <p className="text-xs text-slate-500">Gerçek kasa kodlu modeller. Lisanssız veya yanlış model fotoğrafı kullanılmaz.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <button key={c} onClick={() => setCatFilter(c)} className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold ${catFilter === c ? 'bg-slate-900 text-white dark:bg-emerald-600' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {state.vehicles.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Garajım ({state.vehicles.length})</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {state.vehicles.map((v) => (
              <div key={v.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">{v.brand} {v.model}</h4>
                    <p className="text-xs text-slate-500">{v.year} · Kasa: {v.chassisCode} · Renk: {v.color}</p>
                  </div>
                  <span className="text-xs font-semibold" style={{ color: RARITY_META[v.rarity].color }}>{RARITY_META[v.rarity].label}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['İnci Beyazı', 'Anadolu Kırmızısı', 'Deniz Mavisi', 'Obsidyen Siyah'].map((clr) => (
                    <button key={clr} onClick={() => customizeCar(v.id, clr)} className="min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 text-[11px] font-medium">
                      {clr}
                    </button>
                  ))}
                  <button onClick={() => maintainCar(v.id)} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-emerald-600 px-3 text-[11px] font-semibold text-white">
                    <Wrench className="h-3.5 w-3.5" /> Bakım ({formatTL(18000)})
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((v) => (
          <div key={v.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-2">
              <div className="flex h-28 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3 text-center">
                <Car className="h-7 w-7 text-slate-400" />
                <span className="mt-1 text-[11px] font-medium text-slate-500">Lisanslı gerçek fotoğraf henüz eklenmedi</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold" style={{ color: RARITY_META[v.rarity].color }}>{RARITY_META[v.rarity].label}</span>
                <span className="text-slate-500">{v.category}</span>
              </div>
              <h4 className="font-bold text-slate-900 dark:text-white">{v.brand} {v.model} ({v.year})</h4>
              <p className="text-xs text-slate-500 tabular-nums">Kasa: {v.chassisCode} · {v.powerHp} · {v.fuelType}</p>
            </div>
            <button onClick={() => buyCar(v)} className="min-h-[44px] w-full rounded-xl bg-slate-900 dark:bg-emerald-600 text-xs font-semibold text-white tabular-nums">
              Satın Al · {formatTL(v.price)}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PetsView({
  state,
  onUpdate,
  onToast,
}: {
  state: WorldState;
  onUpdate: (next: WorldState) => void;
  onToast: (msg: string) => void;
}) {
  const adopt = (item: (typeof PET_CATALOG)[number]) => {
    if (state.cash < item.fee) { onToast('Yetersiz bakiye.'); return; }
    let next: WorldState = {
      ...state,
      cash: state.cash - item.fee,
      pets: [
        {
          id: `pt-${Date.now()}`,
          catalogId: item.id,
          name: item.breed.split(' ')[0],
          species: item.species,
          breed: item.breed,
          category: item.category,
          rarity: item.rarity,
          happiness: 90,
          health: 95,
          hunger: 85,
          grooming: 90,
          hasToy: false,
          hasBed: false,
          habitatLevel: 1,
        },
        ...state.pets,
      ],
      ledger: item.fee > 0 ? appendLedger(state, 'gider', 'Patilerim', `${item.breed} bakım ve sahiplenme`, -item.fee) : state.ledger,
    };
    next = unlockAchievement(next, 'ach-pet-friend');
    onUpdate(next);
    onToast(`${item.breed} ailenize katıldı!`);
  };

  const care = (id: string, kind: 'feed' | 'play' | 'groom' | 'vet' | 'toy') => {
    const costs = { feed: 450, play: 0, groom: 700, vet: 1800, toy: 950 };
    const cost = costs[kind];
    if (state.cash < cost) { onToast('Yetersiz bakiye.'); return; }
    onUpdate({
      ...state,
      cash: state.cash - cost,
      pets: state.pets.map((p) =>
        p.id === id
          ? {
              ...p,
              hunger: kind === 'feed' ? Math.min(100, p.hunger + 25) : p.hunger,
              happiness: kind === 'play' || kind === 'toy' ? Math.min(100, p.happiness + 20) : p.happiness,
              grooming: kind === 'groom' ? Math.min(100, p.grooming + 25) : p.grooming,
              health: kind === 'vet' ? 100 : p.health,
              hasToy: kind === 'toy' ? true : p.hasToy,
            }
          : p
      ),
      ledger: cost > 0 ? appendLedger(state, 'gider', 'Pati Bakımı', `Bakım işlemi (${kind})`, -cost) : state.ledger,
    });
    onToast('Patiniz çok mutlu!');
  };

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid md:grid-cols-[340px_1fr] items-stretch shadow-sm">
        <img src={FAMILY_MEDIA.flowerPetShop} alt="Pati dostu çiçek ve oyuncak dükkânı" className="h-52 md:h-full w-full object-cover" referrerPolicy="no-referrer" />
        <div className="p-6 flex flex-col justify-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Patilerim</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Şefkatli ve %100 aile dostu bakım sistemi. Hayvanlara zarar verme mekaniği yoktur; yalnızca besleme, oyun, tüy bakımı, oyuncak ve veteriner kontrolleri bulunur.
          </p>
        </div>
      </div>

      {state.pets.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {state.pets.map((p) => (
            <div key={p.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><PawPrint className="h-4 w-4 text-emerald-600" /> {p.name} ({p.breed})</h4>
                  <p className="text-xs text-slate-500">{p.category}</p>
                </div>
                <span className="text-xs font-semibold tabular-nums text-emerald-600 flex items-center gap-1"><Heart className="h-3.5 w-3.5" /> Mutluluk %{p.happiness}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                <div>Sağlık: %{p.health}</div>
                <div>Tokluk: %{p.hunger}</div>
                <div>Bakım: %{p.grooming}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => care(p.id, 'feed')} className="min-h-[38px] rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white">Mama ({formatTL(450)})</button>
                <button onClick={() => care(p.id, 'play')} className="min-h-[38px] rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white">Oyun Oyna</button>
                <button onClick={() => care(p.id, 'groom')} className="min-h-[38px] rounded-lg bg-slate-100 dark:bg-slate-800 px-3 text-xs font-semibold">Tüy Bakımı ({formatTL(700)})</button>
                <button onClick={() => care(p.id, 'toy')} className="min-h-[38px] rounded-lg bg-amber-100 dark:bg-amber-950/40 px-3 text-xs font-semibold text-amber-900 dark:text-amber-200">Oyuncak ({formatTL(950)})</button>
                <button onClick={() => care(p.id, 'vet')} className="min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 px-3 text-xs font-semibold">Veteriner ({formatTL(1800)})</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {PET_CATALOG.map((item) => (
          <div key={item.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold" style={{ color: RARITY_META[item.rarity].color }}>{RARITY_META[item.rarity].label}</span>
                <span className="text-slate-500">{item.category}</span>
              </div>
              <h4 className="font-bold text-slate-900 dark:text-white">{item.breed}</h4>
              <p className="text-xs text-slate-500">{item.note}</p>
            </div>
            <button onClick={() => adopt(item)} className="min-h-[44px] w-full rounded-xl bg-emerald-600 text-xs font-semibold text-white">
              {item.fee === 0 ? 'Ücretsiz Sahiplen' : `Sahiplen · ${formatTL(item.fee)}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ShoppingView({
  state,
  onUpdate,
  onToast,
}: {
  state: WorldState;
  onUpdate: (next: WorldState) => void;
  onToast: (msg: string) => void;
}) {
  const [cat, setCat] = useState('Tümü');
  const cats = ['Tümü', ...Array.from(new Set(MARKET_CATALOG.map((i) => i.category)))];
  const filtered = cat === 'Tümü' ? MARKET_CATALOG : MARKET_CATALOG.filter((i) => i.category === cat);

  const buyItem = (item: (typeof MARKET_CATALOG)[number]) => {
    if (state.cash < item.price) { onToast('Yetersiz nakit bakiye.'); return; }
    const existing = state.inventory.find((x) => x.id === item.id);
    const inventory = existing
      ? state.inventory.map((x) => (x.id === item.id ? { ...x, quantity: x.quantity + 1 } : x))
      : [{ id: item.id, brand: item.brand, name: item.name, category: item.category, rarity: item.rarity, quantity: 1, unitPrice: item.price }, ...state.inventory];
    onUpdate({
      ...state,
      cash: state.cash - item.price,
      inventory,
      collections: RARITY_META[item.rarity].order >= 3 && !state.collections.includes(item.id)
        ? [...state.collections, item.id]
        : state.collections,
      ledger: appendLedger(state, 'gider', 'Alışveriş', `${item.brand} ${item.name}`, -item.price),
    });
    onToast(`${item.name} çantanıza eklendi.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2"><ShoppingBag className="h-5 w-5 text-emerald-600" /> Alışveriş ve Market</h2>
          <p className="text-xs text-slate-500">10 kategoride gıda, giyim, elektronik, mobilya, oyuncak ve bahçe ürünleri.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold ${cat === c ? 'bg-slate-900 text-white dark:bg-emerald-600' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((item) => (
          <div key={item.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-500">{item.brand}</span>
                <span className="font-semibold" style={{ color: RARITY_META[item.rarity].color }}>{RARITY_META[item.rarity].label}</span>
              </div>
              <h4 className="font-bold text-slate-900 dark:text-white">{item.name}</h4>
              <p className="text-xs text-slate-500">{item.category}</p>
            </div>
            <button onClick={() => buyItem(item)} className="min-h-[44px] w-full rounded-xl bg-slate-900 dark:bg-emerald-600 text-xs font-semibold text-white tabular-nums">
              Sepete Ekle · {formatTL(item.price)}
            </button>
          </div>
        ))}
      </div>

      {state.inventory.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-amber-500" /> Envanterim</h3>
          <div className="flex flex-wrap gap-2">
            {state.inventory.map((inv) => (
              <div key={inv.id} className="rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 tabular-nums">
                {inv.brand} {inv.name} × {inv.quantity}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
