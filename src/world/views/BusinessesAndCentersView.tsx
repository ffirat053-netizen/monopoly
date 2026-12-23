import React, { useState } from 'react';
import { Building2, CalendarCheck, Factory, Plus, Users, Wrench } from 'lucide-react';
import { BUSINESS_CATALOG, FACTORY_CATALOG, FAMILY_MEDIA } from '../catalog';
import { WorldBusinessRecord, WorldState } from '../schema';
import { appendLedger, formatTL, unlockAchievement } from '../storage';

export function BusinessesView({
  state,
  entertainmentOnly,
  onUpdate,
  onToast,
}: {
  state: WorldState;
  entertainmentOnly: boolean;
  onUpdate: (next: WorldState) => void;
  onToast: (msg: string) => void;
}) {
  const [tab, setTab] = useState<'manage' | 'open' | 'factory'>(
    entertainmentOnly ? 'open' : 'open'
  );

  const catalog = entertainmentOnly
    ? BUSINESS_CATALOG.filter((b) => b.isEntertainment)
    : BUSINESS_CATALOG.filter((b) => !b.isEntertainment);

  const owned = state.businesses.filter((b) => (entertainmentOnly ? b.isEntertainment : !b.isEntertainment));

  const openBusiness = (def: (typeof BUSINESS_CATALOG)[number]) => {
    if (state.cash < def.setupCost) {
      onToast('Yetersiz nakit sermaye.');
      return;
    }
    const biz: WorldBusinessRecord = {
      uid: undefined as never,
      id: `bz-${Date.now()}`,
      type: def.type,
      isEntertainment: def.isEntertainment,
      name: def.name,
      cityPlate: state.user.cityPlate,
      district: state.user.district,
      equipmentLevel: 1,
      equipmentLabel: def.equipmentLabel,
      staffCount: 2,
      conditionPct: 100,
      stockPct: 100,
      dailyRevenue: def.baseRevenue,
      dailyExpense: def.baseExpense,
      customersServed: 0,
      totalEarned: 0,
      lastCollectedAt: Date.now(),
    } as WorldBusinessRecord;
    let next: WorldState = {
      ...state,
      cash: state.cash - def.setupCost,
      businesses: [biz, ...state.businesses],
      reservations: def.isEntertainment
        ? [
            {
              id: `rs-${Date.now()}`,
              businessId: biz.id,
              guestLabel: 'Aile Rezervasyonu',
              slotTime: '18:30',
              partySize: 4,
              fee: Math.round(def.baseRevenue * 0.14),
              status: 'onayli',
            },
            ...state.reservations,
          ]
        : state.reservations,
      ledger: appendLedger(state, 'varlik', def.isEntertainment ? 'Eğlence Merkezi' : 'İşletme', `${def.name} açılış yatırımı`, -def.setupCost),
    };
    next = unlockAchievement(next, 'ach-biz');
    if (def.isEntertainment) next = unlockAchievement(next, 'ach-ent-owner');
    onUpdate(next);
    setTab('manage');
    onToast(`${def.name} başarıyla açıldı!`);
  };

  const collectRevenue = (b: WorldBusinessRecord) => {
    const net = Math.max(0, Math.round(b.dailyRevenue * (0.6 + b.conditionPct / 250) * (1 + (b.equipmentLevel - 1) * 0.25) - b.dailyExpense));
    const guests = 12 + b.equipmentLevel * 6 + b.staffCount * 3;
    onUpdate({
      ...state,
      cash: state.cash + net,
      businesses: state.businesses.map((x) =>
        x.id === b.id
          ? {
              ...x,
              totalEarned: x.totalEarned + net,
              customersServed: x.customersServed + guests,
              conditionPct: Math.max(35, x.conditionPct - 8),
              stockPct: Math.max(25, x.stockPct - 10),
              lastCollectedAt: Date.now(),
            }
          : x
      ),
      ledger: appendLedger(state, 'gelir', b.isEntertainment ? 'Eğlence Merkezi Geliri' : 'Ticari Gelir', `${b.name} net hasılatı (${guests} misafir)`, net),
    });
    onToast(`${formatTL(net)} ticari hasılat tahsil edildi.`);
  };

  const upgradeEquip = (b: WorldBusinessRecord) => {
    const cost = 95000 * b.equipmentLevel;
    if (state.cash < cost) { onToast('Yetersiz bakiye.'); return; }
    onUpdate({
      ...state,
      cash: state.cash - cost,
      businesses: state.businesses.map((x) =>
        x.id === b.id
          ? { ...x, equipmentLevel: x.equipmentLevel + 1, dailyRevenue: Math.round(x.dailyRevenue * 1.24) }
          : x
      ),
      ledger: appendLedger(state, 'gider', 'Ekipman Geliştirme', `${b.name} ekipman yükseltme Sv.${b.equipmentLevel + 1}`, -cost),
    });
    onToast('Ekipmanlar geliştirildi!');
  };

  const hireStaff = (b: WorldBusinessRecord) => {
    const cost = 22000;
    if (state.cash < cost) { onToast('Yetersiz bakiye.'); return; }
    onUpdate({
      ...state,
      cash: state.cash - cost,
      businesses: state.businesses.map((x) =>
        x.id === b.id
          ? { ...x, staffCount: x.staffCount + 1, dailyRevenue: x.dailyRevenue + 12000, dailyExpense: x.dailyExpense + 4500 }
          : x
      ),
      ledger: appendLedger(state, 'gider', 'Personel', `${b.name} yeni ekip arkadaşı`, -cost),
    });
    onToast('Yeni personel işe alındı.');
  };

  const maintainBiz = (b: WorldBusinessRecord) => {
    const cost = 18000;
    if (state.cash < cost) { onToast('Yetersiz bakiye.'); return; }
    onUpdate({
      ...state,
      cash: state.cash - cost,
      businesses: state.businesses.map((x) =>
        x.id === b.id ? { ...x, conditionPct: 100, stockPct: 100 } : x
      ),
      ledger: appendLedger(state, 'gider', 'Bakım & Stok', `${b.name} bakım ve yenileme`, -cost),
    });
    onToast('Bakım ve stok yenileme tamamlandı.');
  };

  const completeReservation = (resId: string) => {
    const r = state.reservations.find((x) => x.id === resId);
    if (!r || r.status === 'tamamlandi') return;
    onUpdate({
      ...state,
      cash: state.cash + r.fee,
      reservations: state.reservations.map((x) => (x.id === resId ? { ...x, status: 'tamamlandi' } : x)),
      ledger: appendLedger(state, 'gelir', 'Rezervasyon', `${r.guestLabel} (${r.slotTime})`, r.fee),
    });
    onToast(`Rezervasyon tamamlandı (+${formatTL(r.fee)}).`);
  };

  const openFactory = (f: (typeof FACTORY_CATALOG)[number]) => {
    if (state.cash < f.setupCost) { onToast('Yetersiz bakiye.'); return; }
    onUpdate({
      ...state,
      cash: state.cash - f.setupCost,
      factories: [
        {
          id: `fc-${Date.now()}`,
          type: f.type,
          name: f.name,
          cityPlate: state.user.cityPlate,
          rawUnits: 20,
          finishedUnits: 0,
          machines: 1,
          workers: 4,
          jobEndsAt: null,
          jobUnits: 0,
          totalProduced: 0,
        },
        ...state.factories,
      ],
      ledger: appendLedger(state, 'varlik', 'Fabrika', `${f.name} kurulumu`, -f.setupCost),
    });
    onToast(`${f.name} kuruldu!`);
  };

  const runProduction = (fid: string) => {
    const fac = state.factories.find((x) => x.id === fid);
    if (!fac) return;
    const def = FACTORY_CATALOG.find((x) => x.type === fac.type)!;
    const batchCost = def.rawCost;
    if (state.cash < batchCost) { onToast('Hammadde için yetersiz bakiye.'); return; }
    const output = 10 * fac.machines;
    const earned = output * def.unitValue;
    onUpdate({
      ...state,
      cash: state.cash - batchCost + earned,
      factories: state.factories.map((x) =>
        x.id === fid ? { ...x, totalProduced: x.totalProduced + output, finishedUnits: x.finishedUnits + output } : x
      ),
      ledger: appendLedger(state, 'gelir', 'Üretim Satışı', `${fac.name}: ${output} adet ${def.product}`, earned - batchCost),
    });
    onToast(`${output} adet üretim satıldı (Net +${formatTL(earned - batchCost)}).`);
  };

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid md:grid-cols-[360px_1fr] items-stretch shadow-sm">
        <img
          src={entertainmentOnly ? FAMILY_MEDIA.cityHero : FAMILY_MEDIA.bakeryCafe}
          alt={entertainmentOnly ? 'Aile eğlence merkezi görünümü' : 'Sıcak pastane ve aile kafesi'}
          className="h-52 md:h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="p-6 flex flex-col justify-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {entertainmentOnly ? 'Eğlence Merkezim' : 'İşletmelerim ve Üretim'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {entertainmentOnly
              ? 'Bowling salonu, bilardo salonu, okey & tavla kafesi, kutu oyunu kafesi ve aile eğlence merkezi kurun. Ekipman, bakım, personel ve rezervasyonları yönetin.'
              : 'Tüm gelirler gerçek oyun içi ticari faaliyetlerden hesaplanır. Kumar veya şans kazancı bulunmaz.'}
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <button onClick={() => setTab('open')} className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${tab === 'open' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}>
              Yeni Kur ({catalog.length})
            </button>
            <button onClick={() => setTab('manage')} className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${tab === 'manage' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}>
              Yönet ({owned.length})
            </button>
            {!entertainmentOnly && (
              <button onClick={() => setTab('factory')} className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${tab === 'factory' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}>
                Fabrikalar ({state.factories.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {tab === 'open' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {catalog.map((def) => (
            <div key={def.type} className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{def.sector}</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">Net ~{formatTL(def.baseRevenue - def.baseExpense)}</span>
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><Building2 className="h-4 w-4 text-emerald-600" /> {def.name}</h4>
                <p className="text-xs text-slate-500">{def.description}</p>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">Ekipman: {def.equipmentLabel}</div>
              </div>
              <button onClick={() => openBusiness(def)} className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-emerald-600 text-xs font-semibold text-white tabular-nums">
                <Plus className="h-4 w-4" /> Aç · {formatTL(def.setupCost)}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'manage' && (
        <div className="space-y-5">
          {owned.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
              Henüz açık bir {entertainmentOnly ? 'eğlence merkeziniz' : 'işletmeniz'} yok. "Yeni Kur" sekmesinden başlayın.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {owned.map((b) => (
                <div key={b.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">{b.name}</h4>
                      <p className="text-xs text-slate-500">{b.district} · {b.equipmentLabel} (Sv.{b.equipmentLevel})</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 tabular-nums">Toplam: {formatTL(b.totalEarned)}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    <div>Bakım: %{b.conditionPct}</div>
                    <div>Stok: %{b.stockPct}</div>
                    <div>Personel: {b.staffCount}</div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => collectRevenue(b)} className="min-h-[40px] rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white">Hasılat Al</button>
                    <button onClick={() => upgradeEquip(b)} className="min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 px-3 text-xs font-semibold">Ekipman Geliştir</button>
                    <button onClick={() => hireStaff(b)} className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-blue-50 dark:bg-blue-950/40 px-3 text-xs font-semibold text-blue-700 dark:text-blue-300"><Users className="h-3.5 w-3.5" /> Personel</button>
                    <button onClick={() => maintainBiz(b)} className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 text-xs font-semibold"><Wrench className="h-3.5 w-3.5" /> Bakım</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {entertainmentOnly && state.reservations.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><CalendarCheck className="h-4 w-4 text-emerald-600" /> Rezervasyonlar</h3>
              <div className="space-y-2">
                {state.reservations.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-xs">
                    <span><strong>{r.guestLabel}</strong> · {r.slotTime} · {r.partySize} kişi</span>
                    {r.status === 'onayli' ? (
                      <button onClick={() => completeReservation(r.id)} className="min-h-[34px] rounded-lg bg-emerald-600 px-3 font-semibold text-white">Tamamla (+{formatTL(r.fee)})</button>
                    ) : (
                      <span className="font-semibold text-emerald-600">Tamamlandı</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'factory' && !entertainmentOnly && (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            {state.factories.map((f) => (
              <div key={f.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><Factory className="h-4 w-4 text-blue-600" /> {f.name}</h4>
                <p className="text-xs text-slate-500 tabular-nums">Makine: {f.machines} · Çalışan: {f.workers} · Toplam Üretim: {f.totalProduced} adet</p>
                <button onClick={() => runProduction(f.id)} className="min-h-[42px] rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white">Üretim Yap &amp; Sat</button>
              </div>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {FACTORY_CATALOG.map((f) => (
              <div key={f.type} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h4 className="font-bold text-slate-900 dark:text-white">{f.name}</h4>
                <p className="text-xs text-slate-500">Ürün: {f.product} · Hammadde: {f.raw}</p>
                <button onClick={() => openFactory(f)} className="min-h-[44px] w-full rounded-xl bg-slate-900 dark:bg-blue-600 text-xs font-semibold text-white tabular-nums">Kur · {formatTL(f.setupCost)}</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
