import React, { useState } from 'react';
import { Award, Moon, RotateCcw, Shield, Sun, Trophy, Volume2, VolumeX, Wallet } from 'lucide-react';
import { RARITY_META } from '../catalog';
import { RarityTierId, WorldState } from '../schema';
import { appendLedger, formatTL } from '../storage';
import { TURKEY_81_PROVINCES as TURKEY_PROVINCES } from '../../esnaf/turkey81';

export function CollectionsView({ state }: { state: WorldState }) {
  const [tierFilter, setTierFilter] = useState<'Tümü' | RarityTierId>('Tümü');
  const tiers = Object.values(RARITY_META).sort((a, b) => a.order - b.order);

  const visibleAch = tierFilter === 'Tümü'
    ? state.achievements
    : state.achievements.filter((a) => a.rarity === tierFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2"><Trophy className="h-5 w-5 text-amber-500" /> Koleksiyonlarım ve Başarımlar</h2>
          <p className="text-xs text-slate-500">Eğlence amaçlı puanlar ve 7 nadirlik seviyesinde aile başarımları. Gerçek para ödülü içermez.</p>
        </div>
        <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
          Eğlence Puanı: {state.user.funPoints}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button onClick={() => setTierFilter('Tümü')} className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold ${tierFilter === 'Tümü' ? 'bg-slate-900 text-white dark:bg-emerald-600' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'}`}>
          Tümü
        </button>
        {tiers.map((t) => (
          <button
            key={t.id}
            onClick={() => setTierFilter(t.id)}
            className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold border ${tierFilter === t.id ? 'text-white border-transparent' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'}`}
            style={tierFilter === t.id ? { backgroundColor: t.color } : undefined}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleAch.map((a) => {
          const meta = RARITY_META[a.rarity];
          return (
            <div key={a.id} className={`rounded-2xl border p-5 space-y-2 ${a.unlockedAt ? 'border-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-75'}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold" style={{ color: meta.color }}>{meta.label}</span>
                <span className="text-slate-500">{a.unlockedAt ? 'Kazanıldı' : 'Kilitli'}</span>
              </div>
              <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><Award className="h-4 w-4 text-amber-500" /> {a.title}</h4>
              <p className="text-xs text-slate-500">{a.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProfileAndBankView({
  state,
  onUpdate,
  onGoogleLogin,
  onAppleLogin,
  onToast,
}: {
  state: WorldState;
  onUpdate: (next: WorldState) => void;
  onGoogleLogin: () => Promise<void>;
  onAppleLogin: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [name, setName] = useState(state.user.displayName);
  const [transferAmt, setTransferAmt] = useState(50000);
  const cityName = TURKEY_PROVINCES.find((p) => p.plate === state.user.cityPlate)?.name || 'İstanbul';

  const saveProfile = () => {
    onUpdate({ ...state, user: { ...state.user, displayName: name.trim() || state.user.displayName } });
    onToast('Karakter profili güncellendi.');
  };

  const bankTransfer = (dir: 'deposit' | 'withdraw') => {
    const amt = Math.max(1000, transferAmt);
    if (dir === 'deposit') {
      if (state.cash < amt) { onToast('Yetersiz nakit.'); return; }
      onUpdate({
        ...state,
        cash: state.cash - amt,
        bankBalance: state.bankBalance + amt,
        ledger: appendLedger(state, 'banka', 'Banka', 'Bankaya para yatırma', -amt),
      });
    } else {
      if (state.bankBalance < amt) { onToast('Bankada yeterli bakiye yok.'); return; }
      onUpdate({
        ...state,
        cash: state.cash + amt,
        bankBalance: state.bankBalance - amt,
        ledger: appendLedger(state, 'banka', 'Banka', 'Bankadan nakit çekme', amt),
      });
    }
    onToast('Banka işlemi tamamlandı.');
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold text-white" style={{ backgroundColor: state.user.avatarColor }}>
              {state.user.displayName[0]?.toUpperCase() || 'F'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{state.user.displayName}</h2>
              <p className="text-xs text-slate-500">{cityName} / {state.user.district} · Seviye {state.user.level} · Kod: <span className="font-mono">{state.user.playerCode}</span></p>
              {state.user.isAdmin && <p className="text-xs font-semibold text-amber-600">Yönetici Hesabı</p>}
            </div>
          </div>

          <div className="flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm outline-none" />
            <button onClick={saveProfile} className="min-h-[44px] rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white">Kaydet</button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button onClick={() => onGoogleLogin().catch((e) => onToast(e.message))} className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold">Google ile Giriş</button>
            <button onClick={() => onAppleLogin().catch((e) => onToast(e.message))} className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold">Apple ile Giriş</button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2"><Wallet className="h-5 w-5 text-emerald-600" /> Bütçe ve Banka</h3>
          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
              <div className="text-xs text-slate-500">Nakit</div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">{formatTL(state.cash)}</div>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3">
              <div className="text-xs text-emerald-700 dark:text-emerald-300">Banka Hesabı</div>
              <div className="text-lg font-bold text-emerald-900 dark:text-white">{formatTL(state.bankBalance)}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <input type="number" min={1000} step={10000} value={transferAmt} onChange={(e) => setTransferAmt(Number(e.target.value))} className="w-36 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs tabular-nums outline-none" />
            <button onClick={() => bankTransfer('deposit')} className="min-h-[42px] rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white">Yatır</button>
            <button onClick={() => bankTransfer('withdraw')} className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold">Çek</button>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Son Mini Oyun Maçlarım ({state.matchHistory.length})</h3>
          {state.matchHistory.length === 0 ? (
            <p className="text-xs text-slate-400">Henüz oynanan maç yok.</p>
          ) : (
            <div className="space-y-1.5 max-h-60 overflow-y-auto">
              {state.matchHistory.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs tabular-nums">
                  <span><strong>{m.gameId.toUpperCase()}</strong> · {m.opponentLabel}</span>
                  <span className="font-semibold text-emerald-600">+{m.funPointsEarned} EP ({m.result})</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Gelir-Gider Defteri</h3>
          <div className="space-y-1.5 max-h-60 overflow-y-auto">
            {state.ledger.slice(0, 20).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs tabular-nums">
                <span className="truncate pr-2"><strong>{tx.category}</strong> · {tx.description}</span>
                <span className={tx.amount >= 0 ? 'font-bold text-emerald-600' : 'font-bold text-slate-700 dark:text-slate-300'}>
                  {tx.amount >= 0 ? '+' : ''}{formatTL(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SettingsView({
  state,
  onToggleTheme,
  onToggleSound,
  onResetWorld,
}: {
  state: WorldState;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onResetWorld: () => void;
}) {
  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Ayarlar ve Güvenlik</h2>
        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">Tema Görünümü</span>
          <button onClick={onToggleTheme} className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold">
            {state.user.theme === 'light' ? <><Moon className="h-4 w-4" /> Koyu Mod</> : <><Sun className="h-4 w-4" /> Aydınlık Mod</>}
          </button>
        </div>
        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">Oyun Ses Efektleri</span>
          <button onClick={onToggleSound} className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold">
            {state.user.soundEnabled ? <><Volume2 className="h-4 w-4 text-emerald-600" /> Açık</> : <><VolumeX className="h-4 w-4" /> Kapalı</>}
          </button>
        </div>
        <div className="flex items-start gap-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 p-4 text-xs text-emerald-900 dark:text-emerald-200">
          <Shield className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">Aile Dostu Güvenlik Taahhüdü</div>
            <p>FAMILY WORLD içerisinde kumar, gerçek parayla şans oyunu, bahis, Monopoly, alkol, tütün veya yetişkinlere yönelik içerik kesinlikle bulunmaz. Mini oyunlar yalnızca eğlence puanı ve kozmetik başarım kazandırır.</p>
          </div>
        </div>
        <div className="pt-2 flex justify-between items-center">
          <span className="text-xs text-slate-500">Yönetici: ffurkanffirat@gmail.com</span>
          <button onClick={onResetWorld} className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900 px-4 text-xs font-semibold text-rose-600 hover:bg-rose-50">
            <RotateCcw className="h-3.5 w-3.5" /> Dünyayı Sıfırla
          </button>
        </div>
      </div>
    </div>
  );
}
