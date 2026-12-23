import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Car,
  Gavel,
  Gem,
  Heart,
  Home,
  Plus,
  Search,
  Store,
  User,
  Wrench,
} from 'lucide-react';
import { formatTL } from '../storage';
import { EsnafState, ListingCategory } from '../types';

interface MarketplaceViewProps {
  state: EsnafState;
  initialCategory?: ListingCategory | 'all';
  onBack: () => void;
  onBuyListing: (listingId: string) => void;
  onBidListing: (listingId: string) => void;
  onToggleFavorite: (listingId: string) => void;
  onCreateListing: (data: {
    category: ListingCategory;
    title: string;
    subtitle: string;
    price: number;
    location: string;
  }) => void;
  onSellAsset: (assetId: string) => void;
  onRestoreAsset: (assetId: string) => void;
}

const CATEGORIES: {
  id: ListingCategory | 'all';
  label: string;
  Icon: typeof Car;
}[] = [
  { id: 'all', label: 'Tümü', Icon: Store },
  { id: 'vasita', label: 'Vasıta', Icon: Car },
  { id: 'emlak', label: 'Gayrimenkul', Icon: Home },
  { id: 'hurda', label: 'Hurda', Icon: Wrench },
  { id: 'acik_artirma', label: 'İhale', Icon: Gavel },
  { id: 'nadir', label: 'Nadir', Icon: Gem },
  { id: 'magaza', label: 'İş Yeri', Icon: Building2 },
];

export function MarketplaceView({
  state,
  initialCategory = 'all',
  onBack,
  onBuyListing,
  onBidListing,
  onToggleFavorite,
  onCreateListing,
  onSellAsset,
  onRestoreAsset,
}: MarketplaceViewProps) {
  const [tab, setTab] = useState<'vitrin' | 'ilan_ver' | 'garaj'>('vitrin');
  const [cat, setCat] = useState<ListingCategory | 'all'>(initialCategory);
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [price, setPrice] = useState('150000');
  const [location, setLocation] = useState('Merkez');
  const [newCat, setNewCat] = useState<ListingCategory>('vasita');

  const filtered = state.listings.filter((l) => {
    const matchCat = cat === 'all' || l.category === cat;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      l.title.toLowerCase().includes(q) ||
      l.subtitle.toLowerCase().includes(q) ||
      l.location.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const p = Number(price);
    if (!title.trim() || !Number.isFinite(p) || p <= 0) return;
    onCreateListing({
      category: newCat,
      title: title.trim(),
      subtitle: subtitle.trim(),
      price: Math.round(p),
      location: location.trim() || 'Merkez',
    });
    setTitle('');
    setSubtitle('');
    setTab('vitrin');
  };

  return (
    <div className="min-h-[100dvh] pb-24">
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
              <h1 className="text-[16px] font-bold truncate">Villa &amp; Araba Tezgâhı</h1>
              <p className="text-[11px] text-[var(--es-gold)] truncate">
                {state.listings.length} aktif ilan · Canlı pazar
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-[var(--es-emerald-soft)] border border-[#0D9972]/30 text-[12px] font-bold font-mono tabular-nums text-[var(--es-emerald)] shrink-0">
            {formatTL(state.cash)}
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-3 sm:px-5 pt-3.5 space-y-4">
        {/* Segmented tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl es-card">
          {[
            { id: 'vitrin', label: 'Vitrin' },
            { id: 'ilan_ver', label: 'İlan Ver' },
            { id: 'garaj', label: `Varlıklarım (${state.assets.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'vitrin' | 'ilan_ver' | 'garaj')}
              className={`min-h-[38px] rounded-xl text-[12.5px] font-bold transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-[#D5AD63] text-[#101B2D]'
                  : 'text-[var(--es-muted)] hover:text-[var(--es-text)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'vitrin' && (
          <>
            <div className="es-card rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
              <Search className="w-4 h-4 text-[var(--es-muted)] shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Araç, villa, konum veya ihale ara..."
                className="w-full bg-transparent text-[13px] placeholder:text-[var(--es-muted)] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {CATEGORIES.map((c) => {
                const active = cat === c.id;
                const Icon = c.Icon;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCat(c.id)}
                    className={`min-h-[36px] px-3 rounded-xl border text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0D9972] border-[#0D9972] text-white'
                        : 'es-card text-[var(--es-text-soft)] hover:border-[#D5AD63]/40'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {filtered.map((l) => (
                <article
                  key={l.id}
                  className="es-card rounded-3xl overflow-hidden flex flex-col justify-between group es-fade-up"
                >
                  <div>
                    <div className="relative h-44 bg-[#101B2D] overflow-hidden">
                      {l.image && (
                        <img
                          src={l.image}
                          alt={l.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(l.id)}
                        className={`absolute top-3 right-3 w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center cursor-pointer ${
                          l.favorite
                            ? 'bg-[#EF4444] text-white'
                            : 'bg-[#101B2D]/65 text-white hover:bg-[#101B2D]'
                        }`}
                        aria-label="Favorilere ekle"
                      >
                        <Heart className={`w-4 h-4 ${l.favorite ? 'fill-current' : ''}`} />
                      </button>
                      {l.isAuction && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#D5AD63] text-[#101B2D] text-[10.5px] font-extrabold">
                          İhale · {l.bidCount ?? 1} Teklif
                        </span>
                      )}
                    </div>
                    <div className="p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[15px] font-bold truncate">{l.title}</h3>
                      </div>
                      {l.specs && (
                        <div className="text-[11px] font-semibold text-[var(--es-gold)]">
                          {l.specs}
                        </div>
                      )}
                      <p className="text-[12px] text-[var(--es-muted)] line-clamp-2">
                        {l.subtitle}
                      </p>
                      <div className="text-[11px] text-[var(--es-muted)] pt-1 flex items-center justify-between">
                        <span>{l.location} · @{l.seller}</span>
                        {l.rentPerMin && (
                          <span className="text-[var(--es-emerald)] font-bold">
                            +{formatTL(l.rentPerMin)}/dk kira
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="px-4 pb-4 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] text-[var(--es-muted)]">Satış Fiyatı</div>
                      <div className="text-[16px] font-extrabold font-mono tabular-nums text-[var(--es-emerald)]">
                        {formatTL(l.price)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {l.isAuction && (
                        <button
                          type="button"
                          onClick={() => onBidListing(l.id)}
                          className="min-h-[38px] px-3 rounded-xl bg-[var(--es-gold-soft)] border border-[#D5AD63]/50 text-[var(--es-gold)] text-[12px] font-bold cursor-pointer"
                        >
                          Teklif +%8
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={state.cash < l.price || Boolean(l.isMine)}
                        onClick={() => onBuyListing(l.id)}
                        className="min-h-[38px] px-4 rounded-xl bg-[#0D9972] hover:bg-[#0B8361] disabled:opacity-40 text-white text-[12.5px] font-bold cursor-pointer"
                      >
                        {l.isMine ? 'Senin' : 'Satın Al'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {tab === 'ilan_ver' && (
          <form onSubmit={handlePublish} className="es-card rounded-3xl p-5 space-y-3.5 es-fade-up">
            <h2 className="text-[16px] font-bold flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#D5AD63]" /> Yeni İlan Yayınla
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-[12px] text-[var(--es-muted)]">
                <span>Kategori</span>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as ListingCategory)}
                  className="w-full min-h-[42px] px-3 rounded-xl es-input text-[13px]"
                >
                  <option value="vasita">Vasıta</option>
                  <option value="emlak">Gayrimenkul</option>
                  <option value="hurda">Hurda Proje</option>
                  <option value="magaza">İş Yeri</option>
                  <option value="nadir">Nadir Koleksiyon</option>
                </select>
              </label>
              <label className="space-y-1 text-[12px] text-[var(--es-muted)]">
                <span>Konum</span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl es-input text-[13px]"
                />
              </label>
            </div>
            <label className="block space-y-1 text-[12px] text-[var(--es-muted)]">
              <span>İlan Başlığı</span>
              <input
                type="text"
                required
                placeholder="Örn. 2026 Lüks SUV 4x4"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl es-input text-[13px]"
              />
            </label>
            <label className="block space-y-1 text-[12px] text-[var(--es-muted)]">
              <span>Açıklama</span>
              <input
                type="text"
                placeholder="Kısa teknik detay veya durum"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl es-input text-[13px]"
              />
            </label>
            <label className="block space-y-1 text-[12px] text-[var(--es-muted)]">
              <span>Fiyat (₺)</span>
              <input
                type="number"
                required
                min={1000}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl es-input text-[13px] font-mono"
              />
            </label>
            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#0D9972] hover:bg-[#0B8361] text-white text-[14px] font-bold cursor-pointer"
            >
              İlanı Yayınla
            </button>
          </form>
        )}

        {tab === 'garaj' && (
          <div className="space-y-2.5 es-fade-up">
            {state.assets.length === 0 ? (
              <div className="es-card rounded-3xl p-8 text-center space-y-2">
                <User className="w-9 h-9 mx-auto text-[var(--es-muted)]" />
                <div className="text-[14px] font-bold">Henüz varlığın yok</div>
                <p className="text-[12px] text-[var(--es-muted)]">
                  Vitrin’den araç, villa veya iş yeri satın alarak portföyünü oluştur.
                </p>
              </div>
            ) : (
              state.assets.map((a) => (
                <div
                  key={a.id}
                  className="es-card rounded-2xl p-3 flex items-center gap-3"
                >
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#101B2D] shrink-0">
                    {a.image && (
                      <img src={a.image} alt={a.name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-bold truncate">{a.name}</div>
                    <div className="text-[11.5px] text-[var(--es-muted)] font-mono">
                      Değer: {formatTL(a.value)}
                      {a.rentPerMin ? ` · +${formatTL(a.rentPerMin)}/dk` : ''}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    {!a.restored && (
                      <button
                        type="button"
                        onClick={() => onRestoreAsset(a.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#D5AD63] text-[#101B2D] text-[11px] font-bold cursor-pointer"
                      >
                        Restore
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSellAsset(a.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#0D9972] text-white text-[11px] font-bold cursor-pointer"
                    >
                      Sat
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
