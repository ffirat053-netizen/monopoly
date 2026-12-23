import { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Calendar,
  Copy,
  Gem,
  Gift,
  Heart,
  Home,
  Landmark,
  Mail,
  Mic,
  MicOff,
  Moon,
  Newspaper,
  Plus,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Trash2,
  TrendingDown,
  TrendingUp,
  Trophy,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ADMIN_EMAIL, isAdminEmail } from '../../firebase/config';
import { ESNAF_APPS, ESNAF_ASSETS, EVENTS_CALENDAR } from '../catalog';
import {
  CustomCatalogItem,
  REAL_ESTATE_LISTINGS,
  REAL_VEHICLES,
  loadCustomCatalog,
  saveCustomCatalog,
} from '../realWorldCatalog';
import {
  GLOBAL_EXTRA_PROPERTIES,
  GlobalAdminRecord,
  INSURANCE_POLICIES,
  loadGlobalAdminRecords,
  saveGlobalAdminRecords,
} from '../globalCatalog';
import { EXPANDED_REAL_ESTATE, EXPANDED_VEHICLES } from '../expansionCatalog';
import {
  MediaSlot,
  REAL_ESTATE_SLOTS,
  VEHICLE_SLOTS,
  VerifiedPhotoRecord,
  buildMediaKey,
  loadVerifiedMediaMap,
  removeVerifiedMediaRecord,
  saveVerifiedMediaRecord,
} from '../verifiedMedia';
import { AppLocale, SUPPORTED_LOCALES, getSavedLocale, saveLocale } from '../i18n';
import { formatTL, grantXpAndTrack, nowClock, pushNews, recordTx } from '../storage';
import { EsnafAppId, EsnafState, StockItem } from '../types';

interface FinanceAndSocialViewsProps {
  appId: EsnafAppId;
  state: EsnafState;
  authUser: User | null;
  muted: boolean;
  onToggleMute: () => void;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onResetSave: () => void;
  onUpdateState: (updater: (prev: EsnafState) => EsnafState) => void;
  onNotify: (text: string, tone?: 'ok' | 'err' | 'gold') => void;
  onBack: () => void;
  onOpenApp: (id: EsnafAppId) => void;
}

function MiniSparkline({ values, up }: { values: number[]; up: boolean }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * 72;
      const y = 22 - ((v - min) / span) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg viewBox="0 0 72 24" className="w-[72px] h-[24px] shrink-0" aria-hidden="true">
      <polyline
        fill="none"
        stroke={up ? '#0D9972' : '#EF4444'}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
    </svg>
  );
}

export function FinanceAndSocialViews({
  appId,
  state,
  authUser,
  muted,
  onToggleMute,
  onToggleTheme,
  onOpenAuth,
  onResetSave,
  onUpdateState,
  onNotify,
  onBack,
  onOpenApp,
}: FinanceAndSocialViewsProps) {
  const [nameInput, setNameInput] = useState(state.playerName);
  const [transferTo, setTransferTo] = useState('');
  const [transferAmt, setTransferAmt] = useState('10000');
  const [postDraft, setPostDraft] = useState('');
  const [friendDraft, setFriendDraft] = useState('');
  const [newsDraft, setNewsDraft] = useState('');
  const [micOn, setMicOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const [customItems, setCustomItems] = useState<CustomCatalogItem[]>(() => loadCustomCatalog());
  const [catBrand, setCatBrand] = useState('');
  const [catName, setCatName] = useState('');
  const [catCategory, setCatCategory] = useState('İçecek');
  const [catPrice, setCatPrice] = useState('');
  const [catImage, setCatImage] = useState('');
  const [catLicense, setCatLicense] = useState('Lisanslı ürün görseli / yönetici onaylı');
  const [catSource, setCatSource] = useState('');
  const [adminTab, setAdminTab] = useState<'product' | 'vehicle' | 'event' | 'photo'>('product');
  const [globalRec, setGlobalRec] = useState<GlobalAdminRecord>(() => loadGlobalAdminRecords());
  const [verifiedMap, setVerifiedMap] = useState<Record<string, VerifiedPhotoRecord>>(() => loadVerifiedMediaMap());
  const [phType, setPhType] = useState<'vehicle' | 'property'>('vehicle');
  const [phEntityId, setPhEntityId] = useState<string>(REAL_VEHICLES[0].id);
  const [phSlot, setPhSlot] = useState<MediaSlot>('front');
  const [phUrl, setPhUrl] = useState('');
  const [phSourceName, setPhSourceName] = useState('');
  const [phSourceUrl, setPhSourceUrl] = useState('');
  const [phLicense, setPhLicense] = useState('Resmî medya / lisanslı basın kiti');
  const [phConfirmed, setPhConfirmed] = useState(false);
  const [vBrand, setVBrand] = useState('');
  const [vModel, setVModel] = useState('');
  const [vYear, setVYear] = useState('2025');
  const [vHp, setVHp] = useState('200');
  const [vPrice, setVPrice] = useState('');
  const [evtTitle, setEvtTitle] = useState('');
  const [evtImpact, setEvtImpact] = useState('Küresel talep +%10');
  const [locale, setLocale] = useState<AppLocale>(() => getSavedLocale());

  const isAdmin = isAdminEmail(authUser?.email);
  const appDef = ESNAF_APPS[appId];

  const totalAssetsVal = state.assets.reduce((a, x) => a + x.value, 0);
  const totalStocksVal = state.stocks.reduce((a, s) => a + s.price * s.shares, 0);
  const netWorth =
    state.cash +
    state.bankDeposit -
    state.bankDebt +
    state.goldGrams * state.goldPrice +
    totalAssetsVal +
    totalStocksVal;

  // --- BANKA (Hesap, Faiz, Kredi, Taksit, Transfer, Gelir/Gider Geçmişi) ---
  const renderBanka = () => {
    const deposit = (amt: number) => {
      if (state.cash < amt) return onNotify('Nakit yetersiz.', 'err');
      onUpdateState((p) =>
        recordTx({ ...p, cash: p.cash - amt, bankDeposit: p.bankDeposit + amt }, 'Mevduat yatırma', -amt, 'Banka')
      );
      onNotify(`${formatTL(amt)} vadeli hesaba yatırıldı.`);
    };
    const withdraw = (amt: number) => {
      if (state.bankDeposit < amt) return onNotify('Mevduat yetersiz.', 'err');
      onUpdateState((p) =>
        recordTx({ ...p, cash: p.cash + amt, bankDeposit: p.bankDeposit - amt }, 'Mevduat çekme', amt, 'Banka')
      );
      onNotify(`${formatTL(amt)} nakde çekildi.`);
    };
    const collectInterest = () => {
      const interest = Math.round(state.bankDeposit * 0.045);
      if (interest <= 0) return onNotify('Önce mevduat yatır.', 'err');
      onUpdateState((p) =>
        recordTx({ ...p, bankDeposit: p.bankDeposit + interest }, 'Vadeli faiz getirisi', interest, 'Gelir')
      );
      onNotify(`+%4.5 faiz eklendi: +${formatTL(interest)}`);
    };
    const takeLoan = () => {
      if (state.bankDebt >= 750000) return onNotify('Kredi limitine ulaşıldı.', 'err');
      onUpdateState((p) =>
        recordTx(
          {
            ...p,
            cash: p.cash + 150000,
            bankDebt: p.bankDebt + 168000,
            loanInstallment: p.loanInstallment + 28000,
          },
          'Ticari kredi kullanımı',
          150000,
          'Banka'
        )
      );
      onNotify('150.000 ₺ kredi hesabına geçti!', 'gold');
    };
    const payInstallment = () => {
      const pay = Math.min(state.bankDebt, Math.max(28000, state.loanInstallment || 28000));
      if (pay <= 0) return onNotify('Kredi borcun yok.');
      if (state.cash < pay) return onNotify('Nakit yetersiz.', 'err');
      onUpdateState((p) =>
        recordTx(
          { ...p, cash: p.cash - pay, bankDebt: Math.max(0, p.bankDebt - pay) },
          'Kredi taksit ödemesi',
          -pay,
          'Banka'
        )
      );
      onNotify(`${formatTL(pay)} taksit ödendi.`);
    };
    const sendTransfer = (e: React.FormEvent) => {
      e.preventDefault();
      const amt = Math.round(Number(transferAmt));
      if (!transferTo.trim() || !Number.isFinite(amt) || amt <= 0) return;
      if (state.cash < amt) return onNotify('Nakit yetersiz.', 'err');
      onUpdateState((p) =>
        recordTx(
          grantXpAndTrack({ ...p, cash: p.cash - amt, reputation: p.reputation + 3 }, 15),
          `Transfer: @${transferTo.trim()}`,
          -amt,
          'Banka'
        )
      );
      onNotify(`@${transferTo.trim()} hesabına ${formatTL(amt)} gönderildi.`);
      setTransferTo('');
    };

    return (
      <div className="space-y-4 es-fade-up">
        <div className="rounded-3xl bg-gradient-to-br from-[#1E3A5F] to-[#101B2D] border border-[#D5AD63]/35 text-white p-5 grid grid-cols-2 gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#B4C0D0]">Vadeli Hesap</div>
            <div className="text-[20px] font-extrabold font-mono text-[#0D9972] mt-0.5">
              {formatTL(state.bankDeposit)}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#B4C0D0]">Kredi Borcu</div>
            <div className="text-[20px] font-extrabold font-mono text-[#FCA5A5] mt-0.5">
              {formatTL(state.bankDebt)}
            </div>
          </div>
          <div className="col-span-2 pt-2 border-t border-white/10 flex items-center justify-between text-[12px]">
            <span className="text-[#B4C0D0]">Toplam Net Servet</span>
            <span className="font-mono font-bold text-[#D5AD63]">{formatTL(netWorth)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => deposit(25000)} className="min-h-[44px] rounded-xl bg-[#0D9972] text-white text-[12.5px] font-bold cursor-pointer">
            +25.000 ₺ Yatır
          </button>
          <button type="button" onClick={() => withdraw(25000)} className="min-h-[44px] rounded-xl es-card text-[12.5px] font-bold cursor-pointer">
            -25.000 ₺ Çek
          </button>
          <button type="button" onClick={collectInterest} className="min-h-[44px] rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12.5px] font-bold cursor-pointer">
            Faiz İşlet (+%4.5)
          </button>
          <button type="button" onClick={takeLoan} className="min-h-[44px] rounded-xl bg-[#2563EB] text-white text-[12.5px] font-bold cursor-pointer">
            150.000 ₺ Kredi
          </button>
          <button type="button" onClick={payInstallment} disabled={state.bankDebt <= 0} className="col-span-2 min-h-[42px] rounded-xl es-card-gold text-[var(--es-gold)] disabled:opacity-40 text-[12.5px] font-bold cursor-pointer">
            Taksit Öde
          </button>
        </div>

        {/* Şirket Kasası & Küresel Sigorta Poliçeleri */}
        <div className="es-card rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[13.5px] font-bold">Şirket Hesabı ({state.companyName})</div>
              <div className="text-[11px] text-[var(--es-muted)]">Kişisel ve kurumsal sermaye ayrımı</div>
            </div>
            <span className="font-mono font-bold text-[#0D9972] tabular-nums">{formatTL(state.corporateCash ?? 0)}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                if (state.cash < 50000) return onNotify('Bireysel nakit yetersiz.', 'err');
                onUpdateState((p) => recordTx({ ...p, cash: p.cash - 50000, corporateCash: (p.corporateCash ?? 0) + 50000 }, 'Şirket hesabına aktarım', -50000, 'Banka'));
                onNotify('50.000 ₺ şirket kasasına aktarıldı.');
              }}
              className="min-h-[38px] rounded-xl bg-[#0D9972] text-white text-[11.5px] font-bold cursor-pointer"
            >
              Şirkete +50K Aktar
            </button>
            <button
              type="button"
              onClick={() => {
                if ((state.corporateCash ?? 0) < 50000) return onNotify('Şirket kasası yetersiz.', 'err');
                onUpdateState((p) => recordTx({ ...p, cash: p.cash + 50000, corporateCash: (p.corporateCash ?? 0) - 50000 }, 'Kâr payı çekimi', 50000, 'Banka'));
                onNotify('50.000 ₺ bireysel hesaba çekildi.');
              }}
              className="min-h-[38px] rounded-xl bg-[var(--es-surface-2)] text-[var(--es-text)] text-[11.5px] font-bold cursor-pointer"
            >
              Kâr Payı Çek (50K)
            </button>
          </div>
          <div className="pt-2 border-t border-[var(--es-border)] space-y-2">
            <div className="text-[12px] font-bold text-[var(--es-gold)]">Ticari Sigorta Poliçeleri</div>
            {INSURANCE_POLICIES.map((pol) => {
              const active = state.activePolicyId === pol.id;
              return (
                <div key={pol.id} className="rounded-xl bg-[var(--es-surface-2)] p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold truncate">{pol.name}</div>
                    <div className="text-[10.5px] text-[var(--es-muted)] truncate">{pol.scope} · Risk -%{pol.riskReductionPct}</div>
                  </div>
                  <button
                    type="button"
                    disabled={active}
                    onClick={() => {
                      if (state.cash < pol.cost) return onNotify('Poliçe ücreti için bakiye yetersiz.', 'err');
                      onUpdateState((p) => recordTx({ ...p, cash: p.cash - pol.cost, activePolicyId: pol.id }, `${pol.name} poliçesi`, -pol.cost, 'Banka'));
                      onNotify(`${pol.name} aktif edildi!`);
                    }}
                    className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#D5AD63] disabled:opacity-45 text-[#101B2D] text-[11px] font-bold cursor-pointer"
                  >
                    {active ? 'Aktif' : formatTL(pol.cost)}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="pt-2 border-t border-[var(--es-border)] space-y-2">
            <div className="text-[12px] font-bold text-[var(--es-gold)]">Döviz İşlemleri (Oyun İçi Kur)</div>
            <div className="grid grid-cols-3 gap-2 text-[11.5px]">
              {[
                { code: 'USD', rate: 34.5 + (new Date().getMinutes() % 5) * 0.15 },
                { code: 'EUR', rate: 37.8 + (new Date().getMinutes() % 5) * 0.18 },
                { code: 'GBP', rate: 44.2 + (new Date().getMinutes() % 5) * 0.22 },
              ].map((fx) => (
                <button
                  key={fx.code}
                  type="button"
                  onClick={() => {
                    const spreadProfit = Math.round(fx.rate * 85);
                    onUpdateState((p) =>
                      recordTx(
                        grantXpAndTrack({ ...p, cash: p.cash + spreadProfit }, 10),
                        `${fx.code}/TRY kur arbitrajı`,
                        spreadProfit,
                        'Banka'
                      )
                    );
                    onNotify(`${fx.code} işlemi tamam (+${formatTL(spreadProfit)} oyun kârı)`);
                  }}
                  className="rounded-xl bg-[var(--es-surface-2)] hover:border-[#0D9972]/50 border border-transparent p-2 text-left cursor-pointer"
                >
                  <div className="font-bold text-[var(--es-gold)]">{fx.code}</div>
                  <div className="font-mono font-bold tabular-nums">{fx.rate.toFixed(2)} ₺</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={sendTransfer} className="es-card rounded-2xl p-4 space-y-2.5">
          <div className="text-[13px] font-bold">Hızlı Para Transferi</div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Alıcı (@kullanici)"
              value={transferTo}
              onChange={(e) => setTransferTo(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl es-input text-[12.5px]"
            />
            <input
              type="number"
              min={100}
              value={transferAmt}
              onChange={(e) => setTransferAmt(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl es-input text-[12.5px] font-mono"
            />
          </div>
          <button type="submit" className="w-full min-h-[40px] rounded-xl bg-[#0D9972] text-white text-[12.5px] font-bold cursor-pointer">
            Transfer Gönder
          </button>
        </form>

        {/* Live Income / Expense Ledger */}
        <section className="es-card rounded-2xl p-4 space-y-2.5">
          <h3 className="text-[13px] font-extrabold uppercase text-[var(--es-muted)]">
            Gelir &amp; Gider Geçmişi
          </h3>
          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {state.transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-2 py-2 border-b border-[var(--es-border-subtle)] last:border-0"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold truncate">{tx.title}</div>
                  <div className="text-[10.5px] text-[var(--es-muted)]">
                    {tx.category} · {tx.time}
                  </div>
                </div>
                <span
                  className={`text-[12.5px] font-bold font-mono tabular-nums shrink-0 ${
                    tx.amount >= 0 ? 'text-[#0D9972]' : 'text-[#EF4444]'
                  }`}
                >
                  {tx.amount >= 0 ? '+' : ''}
                  {formatTL(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  };

  // --- BORSA ---
  const renderBorsa = () => {
    const buy = (s: StockItem, qty: number) => {
      const cost = s.price * qty;
      if (state.cash < cost) return onNotify('Bakiye yetersiz.', 'err');
      onUpdateState((p) =>
        recordTx(
          {
            ...p,
            cash: p.cash - cost,
            stocks: p.stocks.map((x) =>
              x.symbol === s.symbol
                ? { ...x, shares: x.shares + qty, avgCost: Math.round((x.avgCost * x.shares + cost) / (x.shares + qty)) }
                : x
            ),
          },
          `${s.symbol} ×${qty} alım`,
          -cost,
          'Yatırım'
        )
      );
      onNotify(`${qty} lot ${s.symbol} alındı.`);
    };
    const sell = (s: StockItem, qty: number) => {
      if (s.shares < qty) return onNotify('Yeterli lot yok.', 'err');
      const earn = s.price * qty;
      onUpdateState((p) =>
        recordTx(
          {
            ...p,
            cash: p.cash + earn,
            stocks: p.stocks.map((x) => (x.symbol === s.symbol ? { ...x, shares: x.shares - qty } : x)),
          },
          `${s.symbol} ×${qty} satış`,
          earn,
          'Gelir'
        )
      );
      onNotify(`${qty} lot ${s.symbol} satıldı (+${formatTL(earn)}).`);
    };

    return (
      <div className="space-y-2.5 es-fade-up">
        {state.stocks.map((s) => {
          const diff = s.price - s.prevPrice;
          const up = diff >= 0;
          return (
            <div key={s.symbol} className="es-card rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[14px] font-bold">
                    {s.symbol} <span className="text-[var(--es-muted)] font-normal text-[12px]">· {s.name}</span>
                  </div>
                  <div className="text-[11px] text-[var(--es-muted)] font-mono">
                    Lot: <strong>{s.shares}</strong> · Değer: {formatTL(s.shares * s.price)}
                  </div>
                </div>
                <MiniSparkline values={s.history} up={up} />
                <div className="text-right shrink-0">
                  <div className="text-[14px] font-bold font-mono">{formatTL(s.price)}</div>
                  <div className={`text-[11px] font-bold inline-flex items-center gap-0.5 ${up ? 'text-[#0D9972]' : 'text-[#EF4444]'}`}>
                    {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {up ? '+' : ''}{diff}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <button type="button" onClick={() => buy(s, 1)} className="min-h-[34px] rounded-lg bg-[var(--es-emerald-soft)] text-[var(--es-emerald)] text-[11.5px] font-bold cursor-pointer">Al ×1</button>
                <button type="button" onClick={() => buy(s, 10)} className="min-h-[34px] rounded-lg bg-[#0D9972] text-white text-[11.5px] font-bold cursor-pointer">Al ×10</button>
                <button type="button" onClick={() => sell(s, 1)} disabled={s.shares < 1} className="min-h-[34px] rounded-lg bg-[var(--es-danger-soft)] text-[var(--es-danger)] disabled:opacity-35 text-[11.5px] font-bold cursor-pointer">Sat ×1</button>
                <button type="button" onClick={() => sell(s, 10)} disabled={s.shares < 10} className="min-h-[34px] rounded-lg bg-[#DC2626] text-white disabled:opacity-35 text-[11.5px] font-bold cursor-pointer">Sat ×10</button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // --- KUYUMCU ---
  const renderKuyumcu = () => (
    <div className="space-y-4 es-fade-up">
      <div className="es-card-gold rounded-3xl p-5 flex items-center justify-between">
        <div>
          <div className="text-[11.5px] text-[var(--es-gold)] font-bold uppercase">Gram Altın</div>
          <div className="text-[24px] font-extrabold font-mono">{formatTL(state.goldPrice)}</div>
        </div>
        <div className="text-right">
          <Gem className="w-7 h-7 text-[#D5AD63] ml-auto mb-0.5" />
          <div className="text-[13px] font-bold font-mono">
            {state.goldGrams} gr ({formatTL(state.goldGrams * state.goldPrice)})
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {[1, 5].map((gr) => (
          <button
            key={`b-${gr}`}
            type="button"
            onClick={() => {
              const cost = gr * state.goldPrice;
              if (state.cash < cost) return onNotify('Bakiye yetersiz.', 'err');
              onUpdateState((p) => recordTx({ ...p, cash: p.cash - cost, goldGrams: p.goldGrams + gr }, `${gr} gr altın alım`, -cost, 'Yatırım'));
              onNotify(`${gr} gr altın alındı.`);
            }}
            className="min-h-[46px] rounded-xl bg-[#D5AD63] text-[#101B2D] text-[13px] font-extrabold cursor-pointer"
          >
            {gr} gr Al
          </button>
        ))}
        {[1, 5].map((gr) => (
          <button
            key={`s-${gr}`}
            type="button"
            onClick={() => {
              if (state.goldGrams < gr) return onNotify('Yeterli altın yok.', 'err');
              const earn = gr * state.goldPrice;
              onUpdateState((p) => recordTx({ ...p, cash: p.cash + earn, goldGrams: p.goldGrams - gr }, `${gr} gr altın satış`, earn, 'Gelir'));
              onNotify(`${gr} gr altın satıldı (+${formatTL(earn)}).`);
            }}
            className="min-h-[46px] rounded-xl es-card text-[13px] font-bold cursor-pointer"
          >
            {gr} gr Sat
          </button>
        ))}
      </div>
    </div>
  );

  // --- EMLAK / KİRA / İNŞAAT / YATIRIM / NOTER ---
  const renderPropertyHub = () => {
    const props = state.assets.filter((a) => (a.rentPerMin ?? 0) > 0 || a.category === 'emlak');
    const rentTotal = props.reduce((a, x) => a + (x.rentPerMin ?? 0), 0);

    return (
      <div className="space-y-3 es-fade-up">
        <div className="es-card-gold rounded-3xl p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11.5px] text-[var(--es-muted)]">Aylık Kira Akışı</div>
            <div className="text-[22px] font-extrabold font-mono text-[var(--es-emerald)]">
              +{formatTL(rentTotal)}/dk
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (state.pendingRent.amount <= 0 && rentTotal <= 0) {
                  return onNotify('Toplanacak kira yok.', 'err');
                }
                const gain = state.pendingRent.amount + rentTotal;
                onUpdateState((p) =>
                  recordTx(
                    grantXpAndTrack({ ...p, cash: p.cash + gain, pendingRent: { ...p.pendingRent, amount: 0 } }, 25, 'rent', 1),
                    'Kira tahsilatı',
                    gain,
                    'Kira'
                  )
                );
                onNotify(`+${formatTL(gain)} kira toplandı!`);
              }}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#0D9972] text-white text-[12px] font-bold cursor-pointer"
            >
              Kira Topla
            </button>
            <button type="button" onClick={() => onOpenApp('tezgah')} className="min-h-[34px] px-3 rounded-xl bg-[#D5AD63] text-[#101B2D] text-[11.5px] font-bold cursor-pointer">
              Mülk Al
            </button>
          </div>
        </div>
        {props.map((p) => (
          <div key={p.id} className="es-card rounded-2xl p-3 flex items-center gap-3">
            <Home className="w-9 h-9 p-2 rounded-xl bg-[var(--es-gold-soft)] text-[var(--es-gold)] shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-[13.5px] font-bold truncate">{p.name}</div>
              <div className="text-[11.5px] text-[var(--es-emerald)] font-mono">
                Değer: {formatTL(p.value)} · +{formatTL(p.rentPerMin ?? 0)}/dk
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // --- SOSYAL: ISGRAM + FRIENDS + VOICE ROOM + EVENTS ---
  const renderIsgram = () => (
    <div className="space-y-3 es-fade-up">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!postDraft.trim()) return;
          onUpdateState((p) => ({
            ...p,
            posts: [
              { id: `p-${Date.now()}`, user: `@${p.playerName}`, caption: postDraft.trim(), likes: 1, liked: true, time: 'Şimdi', image: ESNAF_ASSETS.heroBanner },
              ...p.posts,
            ],
          }));
          setPostDraft('');
          onNotify('Paylaşım akışa eklendi!');
        }}
        className="es-card rounded-2xl p-3 flex gap-2"
      >
        <input
          type="text"
          value={postDraft}
          onChange={(e) => setPostDraft(e.target.value)}
          placeholder="Yeni ticari hamleni paylaş..."
          className="flex-1 min-h-[40px] px-3 rounded-xl es-input text-[12.5px]"
        />
        <button type="submit" className="min-h-[40px] px-4 rounded-xl bg-[#0D9972] text-white text-[12.5px] font-bold cursor-pointer">
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Friends quick row */}
      <div className="es-card rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] font-bold">Arkadaşlar ({state.friends.length})</span>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const n = friendDraft.trim().replace('@', '');
            if (!n) return;
            onUpdateState((p) => ({
              ...p,
              friends: [{ id: `fr-${Date.now()}`, name: n, title: 'Tüccar', netWorth: 450000, online: true, giftSent: false }, ...p.friends],
            }));
            setFriendDraft('');
            onNotify(`@${n} arkadaş eklendi.`);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={friendDraft}
            onChange={(e) => setFriendDraft(e.target.value)}
            placeholder="Oyuncu ara / ekle"
            className="flex-1 min-h-[36px] px-3 rounded-xl es-input text-[12px]"
          />
          <button type="submit" className="min-h-[36px] px-3 rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12px] font-bold inline-flex items-center gap-1 cursor-pointer">
            <UserPlus className="w-3.5 h-3.5" /> Ekle
          </button>
        </form>
        <div className="space-y-1.5">
          {state.friends.map((fr) => (
            <div key={fr.id} className="flex items-center justify-between text-[12px] py-1">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${fr.online ? 'bg-[#0D9972]' : 'bg-[var(--es-muted)]'}`} />
                <span className="font-bold">@{fr.name}</span>
                <span className="text-[var(--es-muted)]">{fr.title}</span>
              </div>
              <button
                type="button"
                disabled={fr.giftSent}
                onClick={() => {
                  if (state.cash < 5000) return onNotify('Hediye için 5.000 ₺ gerekli.', 'err');
                  onUpdateState((p) =>
                    recordTx(
                      {
                        ...p,
                        cash: p.cash - 5000,
                        reputation: p.reputation + 10,
                        friends: p.friends.map((x) => (x.id === fr.id ? { ...x, giftSent: true } : x)),
                      },
                      `Hediye: @${fr.name}`,
                      -5000,
                      'Gider'
                    )
                  );
                  onNotify(`@${fr.name} oyuncusuna hediye gönderildi (+10 itibar).`);
                }}
                className="px-2.5 py-1 rounded-lg bg-[var(--es-gold-soft)] text-[var(--es-gold)] disabled:opacity-40 font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Gift className="w-3 h-3" /> {fr.giftSent ? 'Gönderildi' : 'Hediye'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {state.posts.map((post) => (
        <div key={post.id} className="es-card rounded-2xl overflow-hidden">
          {post.image && <img src={post.image} alt={post.caption} className="w-full h-44 object-cover" />}
          <div className="p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold">{post.user}</span>
              <span className="text-[11px] text-[var(--es-muted)]">{post.time}</span>
            </div>
            <p className="text-[12.5px]">{post.caption}</p>
            <button
              type="button"
              onClick={() =>
                onUpdateState((p) => ({
                  ...p,
                  posts: p.posts.map((x) =>
                    x.id === post.id ? { ...x, liked: !x.liked, likes: x.liked ? x.likes - 1 : x.likes + 1 } : x
                  ),
                }))
              }
              className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#EF4444] cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${post.liked ? 'fill-current' : ''}`} />
              {post.likes}
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  const renderVoiceRoom = () => (
    <div className="es-card-gold rounded-3xl p-6 text-center space-y-4 es-fade-up">
      <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center border-2 ${micOn ? 'bg-[#0D9972]/20 border-[#0D9972] es-pulse-soft' : 'bg-[var(--es-surface-2)] border-[var(--es-border)]'}`}>
        {micOn ? <Mic className="w-9 h-9 text-[#0D9972]" /> : <MicOff className="w-9 h-9 text-[var(--es-muted)]" />}
      </div>
      <div>
        <h2 className="text-[17px] font-bold">Esnaf Ticaret Odası (Arayüz Demo)</h2>
        <p className="text-[12px] text-[var(--es-muted)]">
          Gerçek zamanlı sesli sunucu bağlantısı bu sürümde yerel arayüz olarak sunulur.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setMicOn((v) => !v)}
        className={`min-h-[44px] px-6 rounded-xl font-bold text-[13px] cursor-pointer ${micOn ? 'bg-[#DC2626] text-white' : 'bg-[#0D9972] text-white'}`}
      >
        {micOn ? 'Mikrofonu Kapat' : 'Mikrofonu Aç'}
      </button>
    </div>
  );

  const renderEvents = () => (
    <div className="space-y-2.5 es-fade-up">
      {EVENTS_CALENDAR.map((ev) => (
        <div key={ev.id} className="es-card rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Calendar className="w-9 h-9 p-2 rounded-xl bg-[var(--es-gold-soft)] text-[var(--es-gold)] shrink-0" />
            <div>
              <div className="text-[14px] font-bold">{ev.title}</div>
              <div className="text-[11.5px] text-[var(--es-muted)]">{ev.date}</div>
              <div className="text-[12px] font-semibold text-[var(--es-emerald)] mt-0.5">{ev.bonus}</div>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold shrink-0 ${ev.active ? 'bg-[#0D9972]/20 text-[#0D9972]' : 'bg-[var(--es-surface-2)] text-[var(--es-muted)]'}`}>
            {ev.active ? 'Aktif' : 'Yakında'}
          </span>
        </div>
      ))}
    </div>
  );

  const renderMesajlasma = () => {
    const respond = (id: string, accept: boolean) => {
      const of = state.offers.find((x) => x.id === id);
      if (!of || of.status !== 'pending') return;
      onUpdateState((p) => {
        const next = {
          ...p,
          cash: accept ? p.cash + of.offerPrice : p.cash,
          offers: p.offers.map((x) => (x.id === id ? { ...x, status: accept ? ('accepted' as const) : ('rejected' as const) } : x)),
        };
        return accept ? recordTx(next, `Teklif: ${of.sender}`, of.offerPrice, 'Gelir') : next;
      });
      onNotify(accept ? `+${formatTL(of.offerPrice)} teklif kabul edildi!` : 'Teklif reddedildi.');
    };

    return (
      <div className="space-y-3 es-fade-up">
        <button
          type="button"
          onClick={() =>
            onUpdateState((p) => ({
              ...p,
              offers: [
                {
                  id: `of-${Date.now()}`,
                  sender: ['Mehmet Oto', 'Karadeniz Emlak', 'Ayşe Hanım', 'Samsun Toptan'][Math.floor(Math.random() * 4)],
                  assetId: '',
                  assetName: 'Toptan Ürün Paketi',
                  offerPrice: 14000 + Math.floor(Math.random() * 19000),
                  text: 'Peşin ödeme hazırdır, onaylıyor musun?',
                  status: 'pending',
                  time: nowClock(),
                },
                ...p.offers,
              ],
            }))
          }
          className="w-full min-h-[40px] rounded-xl bg-[var(--es-emerald-soft)] border border-[#0D9972]/40 text-[var(--es-emerald)] text-[12.5px] font-bold cursor-pointer"
        >
          Yeni Alıcı Teklifi Getir
        </button>
        {state.offers.map((of) => (
          <div key={of.id} className="es-card rounded-2xl p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[14px] font-bold">{of.sender}</div>
                <div className="text-[11px] text-[var(--es-muted)]">{of.assetName} · {of.time}</div>
              </div>
              <span className="text-[14px] font-bold font-mono text-[var(--es-emerald)]">
                {formatTL(of.offerPrice)}
              </span>
            </div>
            <p className="text-[12.5px]">{of.text}</p>
            {of.status === 'pending' ? (
              <div className="flex gap-2">
                <button type="button" onClick={() => respond(of.id, true)} className="flex-1 min-h-[38px] rounded-xl bg-[#0D9972] text-white text-[12px] font-bold cursor-pointer">Kabul Et</button>
                <button type="button" onClick={() => respond(of.id, false)} className="flex-1 min-h-[38px] rounded-xl bg-[var(--es-surface-2)] text-[12px] font-bold cursor-pointer">Reddet</button>
              </div>
            ) : (
              <div className={`text-[12px] font-bold ${of.status === 'accepted' ? 'text-[#0D9972]' : 'text-[#EF4444]'}`}>
                {of.status === 'accepted' ? 'Kabul edildi' : 'Reddedildi'}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderVergi = () => (
    <div className="es-card-gold rounded-3xl p-6 space-y-3 text-center es-fade-up">
      <Landmark className="w-11 h-11 mx-auto text-[#D5AD63]" />
      <div className="text-[13px] text-[var(--es-muted)]">Bekleyen Vergi Borcu</div>
      <div className="text-[28px] font-extrabold font-mono">{formatTL(state.pendingTax)}</div>
      <button
        type="button"
        disabled={state.pendingTax <= 0}
        onClick={() => {
          const amt = state.pendingTax;
          if (state.cash < amt) return onNotify('Bakiye yetersiz.', 'err');
          onUpdateState((p) => recordTx(grantXpAndTrack({ ...p, cash: p.cash - amt, pendingTax: 0, reputation: p.reputation + 15 }, 30), 'Vergi ödemesi', -amt, 'Vergi'));
          onNotify('Vergi ödendi! +15 itibar.');
        }}
        className="w-full min-h-[44px] rounded-xl bg-[#D5AD63] disabled:opacity-40 text-[#101B2D] text-[13.5px] font-extrabold cursor-pointer"
      >
        Vergiyi Öde
      </button>
    </div>
  );

  const renderHaberler = () => (
    <div className="space-y-3 es-fade-up">
      {state.news.map((n) => (
        <div key={n.id} className="es-card rounded-2xl p-3 flex items-center gap-3">
          <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#101B2D] shrink-0 flex items-center justify-center">
            {n.image ? <img src={n.image} alt={n.headline} className="w-full h-full object-cover" /> : <Newspaper className="w-6 h-6 text-[var(--es-muted)]" />}
          </div>
          <div className="min-w-0">
            <div className="text-[13.5px] font-bold leading-snug">{n.headline}</div>
            <div className="text-[11px] text-[var(--es-muted)] mt-1">{n.category ? `${n.category} · ` : ''}{n.time}</div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderLiderler = () => {
    const board = [
      { name: '@sametbey', worth: 8900000 },
      { name: '@kadirtr54', worth: 4820000 },
      { name: '@altnts_grup', worth: 2740000 },
      { name: `${state.playerName} (Sen)`, worth: netWorth, me: true },
      { name: '@tunahan_28', worth: 685000 },
    ].sort((a, b) => b.worth - a.worth);
    return (
      <div className="space-y-2 es-fade-up">
        {board.map((row, idx) => (
          <div
            key={row.name}
            className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
              row.me ? 'es-card-gold bg-[var(--es-gold-soft)]' : 'es-card'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#101B2D] border border-[#D5AD63]/50 text-[#D5AD63] text-[12px] font-bold flex items-center justify-center">
                {idx + 1}
              </span>
              <span className="text-[13.5px] font-bold">{row.name}</span>
            </div>
            <span className="text-[13px] font-bold font-mono text-[var(--es-emerald)] inline-flex items-center gap-1">
              {idx === 0 && <Trophy className="w-4 h-4 text-[#D5AD63]" />}
              {formatTL(row.worth)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const renderDavetEt = () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
    return (
      <div className="es-card-gold rounded-3xl p-5 text-center space-y-3 es-fade-up">
        <Mail className="w-10 h-10 mx-auto text-[#D5AD63]" />
        <div className="text-[15px] font-bold">Arkadaşını Esnaf’a ve Monopoly’ye Davet Et</div>
        <div className="px-3 py-2 rounded-xl bg-[var(--es-surface-2)] text-[12px] font-mono break-all">{shareUrl}</div>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(shareUrl);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            } catch {
              onNotify('Bağlantı kopyalanamadı.', 'err');
            }
          }}
          className="min-h-[42px] px-5 rounded-xl bg-[#0D9972] text-white text-[13px] font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Copy className="w-4 h-4" />
          {copied ? 'Kopyalandı!' : 'Bağlantıyı Kopyala'}
        </button>
      </div>
    );
  };

  const renderAyarlar = () => (
    <div className="space-y-4 es-fade-up">
      <div className="es-card rounded-3xl p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[14px] font-bold">Hesap &amp; Profil</div>
            <div className="text-[12px] text-[var(--es-muted)]">
              {authUser ? authUser.email || 'Misafir Oturumu' : 'Giriş yapılmadı'}
            </div>
          </div>
          <button type="button" onClick={onOpenAuth} className="min-h-[38px] px-3.5 rounded-xl bg-[#0D9972] text-white text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer">
            <UserCheck className="w-4 h-4" /> {authUser ? 'Hesap' : 'Giriş Yap'}
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={nameInput}
            maxLength={22}
            onChange={(e) => setNameInput(e.target.value)}
            className="flex-1 min-h-[40px] px-3 rounded-xl es-input text-[13px]"
          />
          <button
            type="button"
            onClick={() => {
              if (!nameInput.trim()) return;
              onUpdateState((p) => ({ ...p, playerName: nameInput.trim() }));
              onNotify('Oyuncu adı güncellendi.');
            }}
            className="min-h-[40px] px-4 rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12.5px] font-bold cursor-pointer"
          >
            Kaydet
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-medium">Dil Desteği</span>
          <select
            value={locale}
            onChange={(e) => {
              const next = e.target.value as AppLocale;
              setLocale(next);
              saveLocale(next);
              onNotify(
                next === 'tr'
                  ? 'Dil Türkçe olarak ayarlandı.'
                  : `${SUPPORTED_LOCALES.find((l) => l.code === next)?.label} altyapısı hazırlandı (aktif arayüz Türkçe).`,
                'gold'
              );
            }}
            className="min-h-[36px] px-2.5 rounded-xl es-input text-[12px]"
          >
            {SUPPORTED_LOCALES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium">Tema Modu</span>
          <button
            type="button"
            onClick={onToggleTheme}
            className="px-3.5 py-1.5 rounded-xl es-card-gold text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {state.theme === 'dark' ? <Moon className="w-3.5 h-3.5 text-[#D5AD63]" /> : <Sun className="w-3.5 h-3.5 text-[#B98C36]" />}
            {state.theme === 'dark' ? 'Koyu (Lacivert)' : 'Açık (Gri)'}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium">Ses Efektleri</span>
          <button
            type="button"
            onClick={onToggleMute}
            className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold cursor-pointer ${muted ? 'bg-[var(--es-danger-soft)] text-[var(--es-danger)]' : 'bg-[var(--es-emerald-soft)] text-[var(--es-emerald)]'}`}
          >
            {muted ? 'Kapalı' : 'Açık'}
          </button>
        </div>

        {appId === 'hayirseverlik' && (
          <button
            type="button"
            onClick={() => {
              if (state.cash < 10000) return onNotify('Bakiye yetersiz.', 'err');
              onUpdateState((p) => recordTx(grantXpAndTrack({ ...p, cash: p.cash - 10000, reputation: p.reputation + 20 }, 35), 'Hayır kurumu bağışı', -10000, 'Gider'));
              onNotify('10.000 ₺ bağış yapıldı (+20 itibar).');
            }}
            className="w-full min-h-[42px] rounded-xl bg-[#EC4899] text-white text-[13px] font-bold cursor-pointer"
          >
            Hayır Kurumuna 10.000 ₺ Bağışla
          </button>
        )}

        <button type="button" onClick={onResetSave} className="w-full min-h-[40px] rounded-xl bg-[var(--es-danger-soft)] text-[var(--es-danger)] text-[12.5px] font-bold cursor-pointer">
          Yerel Kaydı Sıfırla
        </button>
      </div>

      {isAdmin && (
        <div className="rounded-3xl bg-[#0D9972]/12 border-2 border-[#0D9972] p-4 space-y-3">
          <div className="flex items-center gap-2 text-[#0D9972] font-bold text-[14.5px]">
            <ShieldCheck className="w-5 h-5" /> Yönetici Paneli ({ADMIN_EMAIL})
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onUpdateState((p) => recordTx({ ...p, cash: p.cash + 1000000 }, 'Yönetici bakiye ekleme', 1000000, 'Gelir'));
                onNotify('+1.000.000 ₺ eklendi!', 'gold');
              }}
              className="min-h-[40px] rounded-xl bg-[#0D9972] text-white text-[12px] font-bold cursor-pointer"
            >
              +1.000.000 ₺ Ekle
            </button>
            <button
              type="button"
              onClick={() => {
                onUpdateState((p) => ({ ...p, pendingTax: 0, heat: 0, lastJobAt: 0, lastSpinAt: 0, dailyClaimedAt: 0 }));
                onNotify('Vergi, sicil ve bekleme süreleri sıfırlandı.');
              }}
              className="min-h-[40px] rounded-xl bg-[#2563EB] text-white text-[12px] font-bold cursor-pointer"
            >
              Süreleri Sıfırla
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Şehir haberi yayınla..."
              value={newsDraft}
              onChange={(e) => setNewsDraft(e.target.value)}
              className="flex-1 min-h-[40px] px-3 rounded-xl es-input text-[12.5px]"
            />
            <button
              type="button"
              onClick={() => {
                if (!newsDraft.trim()) return;
                onUpdateState((p) => pushNews(p, newsDraft.trim(), ESNAF_ASSETS.heroBanner, 'Duyuru'));
                setNewsDraft('');
                onNotify('Duyuru yayınlandı!');
              }}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12px] font-bold cursor-pointer"
            >
              Yayınla
            </button>
          </div>

          {/* Admin-only Merkezi Katalog Yönetimi */}
          <div className="pt-3 mt-2 border-t border-[#0D9972]/35 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[13px] font-bold text-[#0D9972]">
                Merkezi Katalog Yönetimi
              </div>
              <span className="text-[11px] font-mono text-[var(--es-muted)]">
                {customItems.length} ürün · {globalRec.vehicles.length} araç · {globalRec.events.length} etkinlik
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1 bg-[var(--es-surface-2)] p-1 rounded-xl">
              {[
                { id: 'product', label: 'Ürün' },
                { id: 'vehicle', label: 'Araç' },
                { id: 'photo', label: 'Fotoğraf' },
                { id: 'event', label: 'Etkinlik' },
              ].map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  onClick={() => setAdminTab(tb.id as 'product' | 'vehicle' | 'event' | 'photo')}
                  className={`min-h-[32px] rounded-lg text-[10.5px] font-bold cursor-pointer ${
                    adminTab === tb.id ? 'bg-[#0D9972] text-white' : 'text-[var(--es-muted)]'
                  }`}
                >
                  {tb.label}
                </button>
              ))}
            </div>

            {adminTab === 'product' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Marka (ör. Nike, Ülker)"
                    value={catBrand}
                    onChange={(e) => setCatBrand(e.target.value)}
                    className="min-h-[38px] px-3 rounded-xl es-input text-[12px]"
                  />
                  <input
                    type="text"
                    placeholder="Ürün adı"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    className="min-h-[38px] px-3 rounded-xl es-input text-[12px]"
                  />
                  <select
                    value={catCategory}
                    onChange={(e) => setCatCategory(e.target.value)}
                    className="min-h-[38px] px-3 rounded-xl es-input text-[12px]"
                  >
                    <option value="İçecek">İçecek</option>
                    <option value="Gıda">Gıda</option>
                    <option value="Atıştırmalık">Atıştırmalık</option>
                    <option value="Moda">Moda</option>
                    <option value="Sanayi">Sanayi</option>
                    <option value="Temizlik">Temizlik</option>
                    <option value="Kişisel bakım">Kişisel bakım</option>
                    <option value="Elektronik">Elektronik</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    placeholder="Oyun fiyatı (₺)"
                    value={catPrice}
                    onChange={(e) => setCatPrice(e.target.value)}
                    className="min-h-[38px] px-3 rounded-xl es-input text-[12px]"
                  />
                </div>
            <input
              type="url"
              placeholder="Görsel URL (isteğe bağlı, boşsa kategori görseli)"
              value={catImage}
              onChange={(e) => setCatImage(e.target.value)}
              className="w-full min-h-[38px] px-3 rounded-xl es-input text-[12px]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Lisans / telif notu"
                value={catLicense}
                onChange={(e) => setCatLicense(e.target.value)}
                className="min-h-[38px] px-3 rounded-xl es-input text-[12px]"
              />
              <input
                type="url"
                placeholder="Kaynak URL (isteğe bağlı)"
                value={catSource}
                onChange={(e) => setCatSource(e.target.value)}
                className="min-h-[38px] px-3 rounded-xl es-input text-[12px]"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const brand = catBrand.trim();
                const name = catName.trim();
                const priceNum = Number(catPrice);
                if (!brand || !name || !Number.isFinite(priceNum) || priceNum <= 0) {
                  return onNotify('Marka, ürün adı ve geçerli fiyat girin.', 'err');
                }
                const nextItem: CustomCatalogItem = {
                  id: `custom_${Date.now()}`,
                  brand,
                  name,
                  category: catCategory,
                  gamePrice: Math.round(priceNum),
                  imageUrl: catImage.trim(),
                  licenseInfo: catLicense.trim() || 'Yönetici tarafından eklendi',
                  sourceUrl: catSource.trim(),
                  createdAt: nowClock(),
                };
                const updated = [nextItem, ...customItems];
                setCustomItems(updated);
                saveCustomCatalog(updated);
                setCatBrand('');
                setCatName('');
                setCatPrice('');
                setCatImage('');
                setCatSource('');
                onNotify(`${brand} ${name} toptan kataloğa eklendi!`);
              }}
              className="w-full min-h-[40px] rounded-xl bg-[#0D9972] hover:bg-[#0B8361] text-white text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Kataloğa Ürün Ekle
            </button>

            {customItems.length > 0 && (
              <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-0.5">
                {customItems.map((it) => (
                  <div
                    key={it.id}
                    className="rounded-xl bg-[var(--es-surface-2)] border border-[var(--es-border)] px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[12px] font-bold truncate">
                        {it.brand} · {it.name}
                      </div>
                      <div className="text-[10.5px] text-[var(--es-muted)] truncate">
                        {it.category} · {formatTL(it.gamePrice)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = customItems.filter((x) => x.id !== it.id);
                        setCustomItems(updated);
                        saveCustomCatalog(updated);
                        onNotify('Ürün katalogdan kaldırıldı.', 'gold');
                      }}
                      className="p-1.5 rounded-lg bg-[var(--es-danger-soft)] text-[var(--es-danger)] cursor-pointer shrink-0"
                      aria-label={`${it.name} sil`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
              </div>
            )}

            {adminTab === 'vehicle' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <input value={vBrand} onChange={(e) => setVBrand(e.target.value)} placeholder="Marka (ör. Ferrari)" className="min-h-[38px] px-3 rounded-xl es-input text-[12px]" />
                  <input value={vModel} onChange={(e) => setVModel(e.target.value)} placeholder="Model (ör. 296 GTB)" className="min-h-[38px] px-3 rounded-xl es-input text-[12px]" />
                  <input type="number" value={vYear} onChange={(e) => setVYear(e.target.value)} placeholder="Yıl" className="min-h-[38px] px-3 rounded-xl es-input text-[12px] font-mono" />
                  <input type="number" value={vHp} onChange={(e) => setVHp(e.target.value)} placeholder="Beygir gücü (HP)" className="min-h-[38px] px-3 rounded-xl es-input text-[12px] font-mono" />
                </div>
                <input type="number" value={vPrice} onChange={(e) => setVPrice(e.target.value)} placeholder="Oyun içi satış fiyatı (₺)" className="w-full min-h-[38px] px-3 rounded-xl es-input text-[12px] font-mono" />
                <button
                  type="button"
                  onClick={() => {
                    const price = Math.round(Number(vPrice));
                    if (!vBrand.trim() || !vModel.trim() || !Number.isFinite(price) || price <= 0) {
                      return onNotify('Marka, model ve geçerli fiyat girin.', 'err');
                    }
                    const nextRec: GlobalAdminRecord = {
                      ...globalRec,
                      vehicles: [
                        { id: `gv-${Date.now()}`, brand: vBrand.trim(), model: vModel.trim(), year: Number(vYear) || 2025, hp: Number(vHp) || 200, fuel: 'Benzin', gamePrice: price, licenseInfo: 'Yönetici kaydı' },
                        ...globalRec.vehicles,
                      ],
                    };
                    setGlobalRec(nextRec);
                    saveGlobalAdminRecords(nextRec);
                    setVBrand('');
                    setVModel('');
                    setVPrice('');
                    onNotify('Araç yönetici kataloğuna eklendi.');
                  }}
                  className="w-full min-h-[40px] rounded-xl bg-[#0D9972] text-white text-[12px] font-bold cursor-pointer"
                >
                  Araç Kaydı Ekle
                </button>
              </div>
            )}

            {adminTab === 'event' && (
              <div className="space-y-2">
                <input value={evtTitle} onChange={(e) => setEvtTitle(e.target.value)} placeholder="Küresel etkinlik / kriz başlığı" className="w-full min-h-[38px] px-3 rounded-xl es-input text-[12px]" />
                <input value={evtImpact} onChange={(e) => setEvtImpact(e.target.value)} placeholder="Ekonomik etki (ör. Navlun +%15)" className="w-full min-h-[38px] px-3 rounded-xl es-input text-[12px]" />
                <button
                  type="button"
                  onClick={() => {
                    if (!evtTitle.trim()) return onNotify('Etkinlik başlığı girin.', 'err');
                    const nextRec: GlobalAdminRecord = {
                      ...globalRec,
                      events: [{ id: `ge-${Date.now()}`, title: evtTitle.trim(), impact: evtImpact.trim(), createdAt: nowClock() }, ...globalRec.events],
                    };
                    setGlobalRec(nextRec);
                    saveGlobalAdminRecords(nextRec);
                    onUpdateState((p) => pushNews(p, `${evtTitle.trim()} (${evtImpact.trim()})`, undefined, 'Etkinlik'));
                    setEvtTitle('');
                    onNotify('Küresel etkinlik yayınlandı!');
                  }}
                  className="w-full min-h-[40px] rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12px] font-extrabold cursor-pointer"
                >
                  Küresel Etkinlik Yayınla
                </button>
              </div>
            )}

            {adminTab === 'photo' && (
              <div className="space-y-2">
                <div className="text-[11px] text-[var(--es-muted)]">
                  Her gerçek fotoğraf yalnızca doğru marka/model/yıl veya gayrimenkul ilanına ve lisans doğrulaması onaylandıktan sonra bağlanır.
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={phType}
                    onChange={(e) => {
                      const next = e.target.value as 'vehicle' | 'property';
                      setPhType(next);
                      if (next === 'vehicle') {
                        setPhEntityId(REAL_VEHICLES[0].id);
                        setPhSlot('front');
                      } else {
                        setPhEntityId(REAL_ESTATE_LISTINGS[0].id);
                        setPhSlot('exterior');
                      }
                    }}
                    className="min-h-[38px] px-2.5 rounded-xl es-input text-[12px]"
                  >
                    <option value="vehicle">Araç Galerisi</option>
                    <option value="property">Gayrimenkul İlanı</option>
                  </select>
                  <select
                    value={phSlot}
                    onChange={(e) => setPhSlot(e.target.value as MediaSlot)}
                    className="min-h-[38px] px-2.5 rounded-xl es-input text-[12px]"
                  >
                    {(phType === 'vehicle' ? VEHICLE_SLOTS : REAL_ESTATE_SLOTS).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  value={phEntityId}
                  onChange={(e) => setPhEntityId(e.target.value)}
                  className="w-full min-h-[38px] px-2.5 rounded-xl es-input text-[12px]"
                >
                  {phType === 'vehicle'
                    ? [...REAL_VEHICLES, ...EXPANDED_VEHICLES].map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.year} {v.brand} {v.model}
                        </option>
                      ))
                    : [...REAL_ESTATE_LISTINGS, ...EXPANDED_REAL_ESTATE, ...GLOBAL_EXTRA_PROPERTIES].map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.city} · {r.title}
                        </option>
                      ))}
                </select>
                <input
                  type="url"
                  value={phUrl}
                  onChange={(e) => setPhUrl(e.target.value)}
                  placeholder="Lisanslı gerçek fotoğraf URL (https://...)"
                  className="w-full min-h-[38px] px-3 rounded-xl es-input text-[12px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={phSourceName}
                    onChange={(e) => setPhSourceName(e.target.value)}
                    placeholder="Kaynak (ör. BMW PressClub)"
                    className="min-h-[38px] px-3 rounded-xl es-input text-[12px]"
                  />
                  <input
                    type="text"
                    value={phLicense}
                    onChange={(e) => setPhLicense(e.target.value)}
                    placeholder="Lisans türü"
                    className="min-h-[38px] px-3 rounded-xl es-input text-[12px]"
                  />
                </div>
                <input
                  type="url"
                  value={phSourceUrl}
                  onChange={(e) => setPhSourceUrl(e.target.value)}
                  placeholder="Kaynak / lisans sayfa URL (isteğe bağlı)"
                  className="w-full min-h-[38px] px-3 rounded-xl es-input text-[12px]"
                />
                <label className="flex items-center gap-2 text-[11.5px] cursor-pointer px-1">
                  <input
                    type="checkbox"
                    checked={phConfirmed}
                    onChange={(e) => setPhConfirmed(e.target.checked)}
                    className="accent-[#0D9972] w-4 h-4"
                  />
                  <span>Görselin doğru model/ilan ve kullanım lisansına sahip olduğunu onaylıyorum.</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!phUrl.trim() || !phSourceName.trim() || !phConfirmed) {
                      return onNotify('Fotoğraf URL, kaynak adı ve lisans onayı zorunludur.', 'err');
                    }
                    const rec: VerifiedPhotoRecord = {
                      key: buildMediaKey(phType, phEntityId, phSlot),
                      entityType: phType,
                      entityId: phEntityId,
                      slot: phSlot,
                      url: phUrl.trim(),
                      sourceName: phSourceName.trim(),
                      sourceUrl: phSourceUrl.trim(),
                      licenseType: phLicense.trim() || 'Lisanslı kaynak',
                      verifiedByAdmin: true,
                      updatedAt: new Date().toISOString().slice(0, 10),
                    };
                    setVerifiedMap(saveVerifiedMediaRecord(rec));
                    setPhUrl('');
                    setPhSourceUrl('');
                    setPhConfirmed(false);
                    onNotify('Doğrulanmış gerçek fotoğraf galeriye eklendi!');
                  }}
                  className="w-full min-h-[40px] rounded-xl bg-[#0D9972] text-white text-[12px] font-bold cursor-pointer"
                >
                  Doğrulanmış Fotoğrafı Kaydet
                </button>
                {Object.values(verifiedMap).length > 0 && (
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto">
                    {Object.values(verifiedMap).map((rec) => (
                      <div key={rec.key} className="rounded-xl bg-[var(--es-surface-2)] px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                        <span className="truncate font-mono">{rec.key} · {rec.sourceName}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setVerifiedMap(removeVerifiedMediaRecord(rec.key));
                            onNotify('Fotoğraf kaydı kaldırıldı.', 'gold');
                          }}
                          className="p-1 rounded-lg bg-[var(--es-danger-soft)] text-[var(--es-danger)] cursor-pointer shrink-0"
                          aria-label="Kaldır"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const renderBildirimler = () => (
    <div className="space-y-2.5 es-fade-up">
      <button
        type="button"
        onClick={() => onUpdateState((p) => ({ ...p, notifications: p.notifications.map((n) => ({ ...n, read: true })) }))}
        className="text-[12px] font-bold text-[var(--es-gold)] cursor-pointer"
      >
        Tümünü okundu işaretle
      </button>
      {state.notifications.map((n) => (
        <div key={n.id} className={`rounded-2xl border p-3.5 flex items-start gap-2.5 ${n.read ? 'es-card' : 'es-card-gold bg-[var(--es-gold-soft)]'}`}>
          <Bell className="w-4 h-4 text-[#D5AD63] mt-0.5 shrink-0" />
          <div className="min-w-0">
            <div className="text-[13px] font-medium">{n.text}</div>
            <div className="text-[11px] text-[var(--es-muted)]">{n.time}</div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderQuickAction = () => {
    const isRisk = ['gangster', 'suc'].includes(appId);
    const isPolice = appId === 'polis';
    const cost = isRisk ? 0 : isPolice ? 6000 : 12000;
    const reward = isRisk ? 34000 : isPolice ? 14000 : 22500;

    return (
      <div className="es-card-gold rounded-3xl p-5 space-y-3.5 es-fade-up">
        <div className="flex items-center gap-3">
          {isRisk ? (
            <ShieldAlert className="w-10 h-10 p-2 rounded-xl bg-[var(--es-danger-soft)] text-[var(--es-danger)]" />
          ) : isPolice ? (
            <Shield className="w-10 h-10 p-2 rounded-xl bg-[#2563EB]/20 text-[#60A5FA]" />
          ) : (
            <Home className="w-10 h-10 p-2 rounded-xl bg-[var(--es-gold-soft)] text-[var(--es-gold)]" />
          )}
          <div>
            <div className="text-[15.5px] font-bold">{appDef.label}</div>
            <div className="text-[12px] text-[var(--es-muted)]">
              {isRisk
                ? `Kurgusal görev · Denetim riski: %${state.heat}`
                : isPolice
                ? `Güvenlik ve sicil kontrolü · Risk: %${state.heat}`
                : `Sermaye ${formatTL(cost)} → Beklenen Dönüş ${formatTL(reward)}`}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (isPolice) {
              if (state.heat <= 0) return onNotify('Temiz sicil! Aktif denetim yok.');
              if (state.cash < cost) return onNotify('Bakiye yetersiz.', 'err');
              onUpdateState((p) => recordTx({ ...p, cash: p.cash - cost, heat: Math.max(0, p.heat - 35) }, 'Sicil düzenleme', -cost, 'Gider'));
              return onNotify('Denetim seviyesi düşürüldü.');
            }
            if (isRisk) {
              if (Math.random() < 0.35) {
                onUpdateState((p) => recordTx({ ...p, cash: Math.max(0, p.cash - 15000), heat: Math.min(100, p.heat + 30) }, 'Denetim cezası', -15000, 'Vergi'));
                return onNotify('Denetime takıldın: -15.000 ₺', 'err');
              }
              onUpdateState((p) => recordTx(grantXpAndTrack({ ...p, cash: p.cash + reward, heat: Math.min(100, p.heat + 15) }, 35), appDef.label, reward, 'Gelir'));
              return onNotify(`Başarılı! +${formatTL(reward)}`);
            }
            if (state.cash < cost) return onNotify('Yetersiz bakiye.', 'err');
            onUpdateState((p) => recordTx(grantXpAndTrack({ ...p, cash: p.cash - cost + reward }, 25), appDef.label, reward - cost, 'Gelir'));
            onNotify(`${appDef.label} tamamlandı (+${formatTL(reward - cost)} net)`);
          }}
          className="w-full min-h-[44px] rounded-xl bg-[#0D9972] text-white text-[13px] font-bold cursor-pointer"
        >
          {isPolice ? `Denetimi Kapat (${formatTL(cost)})` : isRisk ? 'Görevi Başlat' : 'İşlemi Başlat'}
        </button>
        {['bayi', 'sanayi', 'depo', 'ihale'].includes(appId) && (
          <button
            type="button"
            onClick={() => onOpenApp('sirketim')}
            className="w-full min-h-[40px] rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12.5px] font-bold cursor-pointer"
          >
            İşletme Yönetimine Git →
          </button>
        )}
      </div>
    );
  };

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
            <h1 className="text-[16px] font-bold truncate">{appDef.label}</h1>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-[var(--es-emerald-soft)] border border-[#0D9972]/30 text-[12px] font-bold font-mono tabular-nums text-[var(--es-emerald)] shrink-0">
            {formatTL(state.cash)}
          </span>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-3 sm:px-5 pt-4 space-y-3">
        {appId === 'banka' && renderBanka()}
        {appId === 'borsa' && renderBorsa()}
        {appId === 'kuyumcu' && renderKuyumcu()}
        {['emlak', 'kira', 'insaat', 'yatirim', 'noter'].includes(appId) && renderPropertyHub()}
        {appId === 'mesajlasma' && renderMesajlasma()}
        {appId === 'vergi' && renderVergi()}
        {appId === 'haberler' && renderHaberler()}
        {appId === 'isgram' && renderIsgram()}
        {appId === 'sesli_oda' && renderVoiceRoom()}
        {appId === 'etkinlikler' && renderEvents()}
        {appId === 'liderler' && renderLiderler()}
        {appId === 'davet_et' && renderDavetEt()}
        {appId === 'bildirimler' && renderBildirimler()}
        {['ayarlar', 'kilavuz', 'destek', 'hayirseverlik'].includes(appId) && renderAyarlar()}
        {![
          'banka',
          'borsa',
          'kuyumcu',
          'emlak',
          'kira',
          'insaat',
          'yatirim',
          'noter',
          'mesajlasma',
          'vergi',
          'haberler',
          'isgram',
          'sesli_oda',
          'etkinlikler',
          'liderler',
          'davet_et',
          'bildirimler',
          'ayarlar',
          'kilavuz',
          'destek',
          'hayirseverlik',
        ].includes(appId) && renderQuickAction()}
      </main>
    </div>
  );
}
