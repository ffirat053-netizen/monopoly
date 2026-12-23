import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CameraOff,
  Crown,
  Gem,
  Heart,
  Home,
  PawPrint,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Utensils,
} from 'lucide-react';
import {
  COLLECTION_STORES,
  CollectionItem,
  CollectionStoreType,
  PET_CARE_PRODUCTS,
  PET_CATEGORIES,
  PET_CATALOG,
  PetCareProduct,
  PetCatalogItem,
  PetCategory,
  SPECIAL_COLLECTIONS,
} from '../expansionCatalog';
import { RARITY_ORDER, RarityTier, computeCollectionScore, getRarityMeta } from '../rarity';
import { formatTL, grantXpAndTrack, pushNews, recordTx } from '../storage';
import { EsnafAppId, EsnafState, OwnedCollectionItem, OwnedPet } from '../types';

export type PetsCollectionsAppId = 'patiler' | 'nadir';

export function isPetsCollectionsApp(id: EsnafAppId): id is PetsCollectionsAppId {
  return id === 'patiler' || id === 'nadir';
}

interface PetsAndCollectionsViewProps {
  appId: PetsCollectionsAppId;
  state: EsnafState;
  onUpdateState: (updater: (prev: EsnafState) => EsnafState) => void;
  onNotify: (text: string, tone?: 'ok' | 'err' | 'gold') => void;
  onBack: () => void;
}

export function PetsAndCollectionsView({
  appId,
  state,
  onUpdateState,
  onNotify,
  onBack,
}: PetsAndCollectionsViewProps) {
  // Pet state
  const [petTab, setPetTab] = useState<'catalog' | 'mine' | 'care'>('catalog');
  const [petCat, setPetCat] = useState<PetCategory | 'Tümü'>('Tümü');
  const [petRarity, setPetRarity] = useState<RarityTier | 'all'>('all');

  // Collection state
  const [colTab, setColTab] = useState<'stores' | 'vault' | 'matrix'>('stores');
  const [colStore, setColStore] = useState<CollectionStoreType | 'Tümü'>('Tümü');
  const [colRarity, setColRarity] = useState<RarityTier | 'all'>('all');
  const [selectedCol, setSelectedCol] = useState<CollectionItem | null>(null);

  const ownedPets = state.ownedPets ?? [];
  const ownedCols = state.ownedCollections ?? [];

  const totalCollectionScore = useMemo(() => {
    const petTiers = ownedPets.map((p) => (p.rarity as RarityTier) || 'standart');
    const colTiers = ownedCols.map((c) => (c.rarity as RarityTier) || 'standart');
    return computeCollectionScore([...petTiers, ...colTiers]);
  }, [ownedPets, ownedCols]);

  const totalVaultValue = useMemo(
    () =>
      ownedPets.reduce((s, p) => s + p.collectionValue, 0) +
      ownedCols.reduce((s, c) => s + c.collectionValue, 0),
    [ownedPets, ownedCols]
  );

  const renderRarityBadge = (tier: string) => {
    const meta = getRarityMeta(tier as RarityTier);
    return (
      <span
        className="px-2 py-0.5 rounded-lg text-[10px] font-extrabold border whitespace-nowrap"
        style={{
          color: meta.color,
          backgroundColor: meta.bgSoft,
          borderColor: meta.borderColor,
        }}
      >
        {meta.label}
      </span>
    );
  };

  // --- PATİLER (8 Kategori, 24 Irk, Bakım & Mağaza) ---
  const renderPatiler = () => {
    const filteredPets = PET_CATALOG.filter((p) => {
      const okCat = petCat === 'Tümü' || p.category === petCat;
      const okRar = petRarity === 'all' || p.rarity === petRarity;
      return okCat && okRar;
    });

    const adoptPet = (pet: PetCatalogItem) => {
      if (state.cash < pet.gamePrice) return onNotify('Bakiye yetersiz.', 'err');
      const next: OwnedPet = {
        id: `opet-${Date.now()}`,
        catalogId: pet.id,
        name: pet.name,
        species: pet.species,
        breed: pet.breed,
        category: pet.category,
        rarity: pet.rarity,
        health: 95,
        happiness: 88,
        hunger: 85,
        habitatUpgraded: false,
        collectionValue: pet.collectionValue,
        purchasePrice: pet.gamePrice,
        adoptedAt: Date.now(),
        lastCareAt: Date.now(),
      };
      onUpdateState((p) =>
        pushNews(
          recordTx(
            grantXpAndTrack(
              {
                ...p,
                cash: p.cash - pet.gamePrice,
                reputation: p.reputation + getRarityMeta(pet.rarity).rank * 4,
                ownedPets: [next, ...(p.ownedPets ?? [])],
              },
              30 + getRarityMeta(pet.rarity).rank * 10
            ),
            `Evcil dost sahiplenme: ${pet.name}`,
            -pet.gamePrice,
            'Yatırım'
          ),
          `${p.playerName}, ${getRarityMeta(pet.rarity).label} sınıfında ${pet.name} sahiplendi!`,
          undefined,
          'Piyasa'
        )
      );
      onNotify(`${pet.name} (${getRarityMeta(pet.rarity).label}) patilerine eklendi!`);
    };

    const carePet = (petId: string, action: 'feed' | 'play' | 'vet' | 'habitat') => {
      const target = ownedPets.find((x) => x.id === petId);
      if (!target) return;
      const cost = action === 'feed' ? 250 : action === 'play' ? 150 : action === 'vet' ? 1800 : 12000;
      if (state.cash < cost) return onNotify(`Bu işlem için ${formatTL(cost)} gerekli.`, 'err');

      onUpdateState((p) =>
        recordTx(
          grantXpAndTrack(
            {
              ...p,
              cash: p.cash - cost,
              ownedPets: (p.ownedPets ?? []).map((x) => {
                if (x.id !== petId) return x;
                if (action === 'feed') {
                  return { ...x, hunger: Math.min(100, x.hunger + 35), happiness: Math.min(100, x.happiness + 8), lastCareAt: Date.now() };
                }
                if (action === 'play') {
                  return { ...x, happiness: Math.min(100, x.happiness + 30), hunger: Math.max(20, x.hunger - 5), lastCareAt: Date.now() };
                }
                if (action === 'vet') {
                  return { ...x, health: 100, happiness: Math.min(100, x.happiness + 12), lastCareAt: Date.now() };
                }
                return {
                  ...x,
                  habitatUpgraded: true,
                  happiness: 100,
                  health: 100,
                  collectionValue: Math.round(x.collectionValue * 1.2),
                  lastCareAt: Date.now(),
                };
              }),
            },
            action === 'habitat' ? 40 : 10
          ),
          `${target.name} ${action === 'feed' ? 'besleme' : action === 'play' ? 'bakım & oyun' : action === 'vet' ? 'veteriner' : 'yaşam alanı yükseltme'}`,
          -cost,
          'Gider'
        )
      );
      onNotify(
        action === 'habitat'
          ? `${target.name} yaşam alanı lükse yükseltildi (+%20 koleksiyon değeri)!`
          : `${target.name} bakımı tamamlandı!`
      );
    };

    const sellPet = (pet: OwnedPet) => {
      const payout = Math.round(pet.collectionValue * (0.65 + (pet.health / 100) * 0.25));
      onUpdateState((p) =>
        recordTx(
          grantXpAndTrack(
            {
              ...p,
              cash: p.cash + payout,
              ownedPets: (p.ownedPets ?? []).filter((x) => x.id !== pet.id),
            },
            20,
            'trades',
            1
          ),
          `${pet.name} devir / satış`,
          payout,
          'Gelir'
        )
      );
      onNotify(`${pet.name} devredildi (+${formatTL(payout)})`);
    };

    const buyCareProduct = (item: PetCareProduct) => {
      if (state.cash < item.price) return onNotify('Bakiye yetersiz.', 'err');
      if (ownedPets.length === 0) return onNotify('Önce bir evcil dost sahiplenin.', 'err');
      onUpdateState((p) =>
        recordTx(
          {
            ...p,
            cash: p.cash - item.price,
            ownedPets: (p.ownedPets ?? []).map((pet) => ({
              ...pet,
              hunger: Math.min(100, pet.hunger + item.hungerGain),
              happiness: Math.min(100, pet.happiness + item.happinessGain),
              health: Math.min(100, pet.health + item.healthGain),
              lastCareAt: Date.now(),
            })),
          },
          `Pati mağazası: ${item.brand} ${item.name}`,
          -item.price,
          'Gider'
        )
      );
      onNotify(`${item.brand} ${item.name} tüm patilere uygulandı!`);
    };

    return (
      <div className="space-y-4 es-fade-up">
        {/* Summary strip */}
        <div className="es-card-gold rounded-3xl p-4 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-[10.5px] text-[var(--es-muted)]">Patilerim</div>
            <div className="text-[18px] font-extrabold font-mono text-[var(--es-gold)]">{ownedPets.length}</div>
          </div>
          <div>
            <div className="text-[10.5px] text-[var(--es-muted)]">Katalog Türü</div>
            <div className="text-[18px] font-extrabold font-mono">{PET_CATALOG.length}</div>
          </div>
          <div>
            <div className="text-[10.5px] text-[var(--es-muted)]">Koleksiyon Değeri</div>
            <div className="text-[14px] font-extrabold font-mono text-[var(--es-emerald)]">
              {formatTL(ownedPets.reduce((s, p) => s + p.collectionValue, 0))}
            </div>
          </div>
        </div>

        {/* Subtabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-[var(--es-surface-2)] p-1 rounded-2xl">
          {[
            { id: 'catalog', label: 'Evcil Dostlar' },
            { id: 'mine', label: `Patilerim (${ownedPets.length})` },
            { id: 'care', label: 'Mama & Bakım' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setPetTab(t.id as 'catalog' | 'mine' | 'care')}
              className={`min-h-[38px] rounded-xl text-[12px] font-bold cursor-pointer ${
                petTab === t.id ? 'bg-[#D5AD63] text-[#101B2D]' : 'text-[var(--es-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {petTab === 'catalog' && (
          <>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {(['Tümü', ...PET_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setPetCat(c)}
                  className={`min-h-[34px] px-3 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                    petCat === c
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
                value={petRarity}
                onChange={(e) => setPetRarity(e.target.value as RarityTier | 'all')}
                className="min-h-[36px] px-3 rounded-xl es-input text-[12px] font-semibold"
              >
                <option value="all">Nadirlik: Tümü (8 Seviye)</option>
                {RARITY_ORDER.map((r) => (
                  <option key={r} value={r}>
                    {getRarityMeta(r).label}
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-[var(--es-muted)]">{filteredPets.length} tür</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredPets.map((pet) => {
                const rm = getRarityMeta(pet.rarity);
                return (
                  <article
                    key={pet.id}
                    className="es-card rounded-3xl p-4 space-y-2.5 flex flex-col justify-between"
                    style={{ borderColor: rm.borderColor }}
                  >
                    <div className="space-y-2">
                      <div className="h-24 rounded-2xl bg-[#0D1626] border border-white/5 flex flex-col items-center justify-center text-center px-3">
                        <CameraOff className="w-5 h-5 text-[#D5AD63]/75 mb-1" />
                        <span className="text-[10.5px] font-bold text-[#CBD5E1]">Gerçek fotoğraf bulunamadı</span>
                        <span className="text-[9.5px] text-[#94A3B8]">{pet.species} · {pet.breed}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-bold text-[var(--es-muted)] uppercase">{pet.category}</span>
                        {renderRarityBadge(pet.rarity)}
                      </div>
                      <h3 className="text-[15px] font-bold">{pet.name}</h3>
                      <p className="text-[11.5px] text-[var(--es-muted)] leading-snug">{pet.description}</p>
                      <div className="grid grid-cols-2 gap-1.5 text-[10.5px] bg-[var(--es-surface-2)] rounded-xl p-2">
                        <div><span className="text-[var(--es-muted)]">Yaş:</span> <b>{pet.ageMonths} ay</b></div>
                        <div><span className="text-[var(--es-muted)]">Durum:</span> <b>{pet.availability}</b></div>
                        <div className="col-span-2 truncate"><span className="text-[var(--es-muted)]">Yaşam Alanı:</span> {pet.habitat}</div>
                        <div className="col-span-2 truncate"><span className="text-[var(--es-muted)]">Beslenme:</span> {pet.dietNeed}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div>
                        <div className="text-[10px] text-[var(--es-muted)]">Koleksiyon: {formatTL(pet.collectionValue)}</div>
                        <div className="text-[15px] font-extrabold font-mono text-[var(--es-emerald)]">
                          {formatTL(pet.gamePrice)}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={state.cash < pet.gamePrice}
                        onClick={() => adoptPet(pet)}
                        className="min-h-[38px] px-4 rounded-xl bg-[#0D9972] disabled:opacity-40 text-white text-[12px] font-bold cursor-pointer"
                      >
                        Sahiplen
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {petTab === 'mine' && (
          <div className="space-y-3">
            {ownedPets.length === 0 ? (
              <div className="es-card rounded-3xl p-8 text-center space-y-2">
                <PawPrint className="w-8 h-8 mx-auto text-[#D5AD63]" />
                <div className="text-[14px] font-bold">Henüz evcil dostun yok</div>
                <p className="text-[12px] text-[var(--es-muted)]">Evcil Dostlar sekmesinden 8 kategoride sahiplenebilirsin.</p>
              </div>
            ) : (
              ownedPets.map((pet) => (
                <div key={pet.id} className="es-card rounded-2xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-bold">{pet.name}</span>
                        {renderRarityBadge(pet.rarity)}
                      </div>
                      <div className="text-[11px] text-[var(--es-muted)]">
                        {pet.species} · {pet.breed} · Değer: <b className="text-[var(--es-emerald)]">{formatTL(pet.collectionValue)}</b>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => sellPet(pet)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--es-danger-soft)] text-[var(--es-danger)] text-[11px] font-bold cursor-pointer"
                    >
                      Devret
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    {[
                      { label: 'Sağlık', val: pet.health, color: '#0D9972' },
                      { label: 'Mutluluk', val: pet.happiness, color: '#D5AD63' },
                      { label: 'Tokluk', val: pet.hunger, color: '#38BDF8' },
                    ].map((st) => (
                      <div key={st.label} className="space-y-1">
                        <div className="flex justify-between font-mono">
                          <span className="text-[var(--es-muted)]">{st.label}</span>
                          <span>%{st.val}</span>
                        </div>
                        <div className="h-2 rounded-full bg-[var(--es-surface-2)] overflow-hidden">
                          <div className="h-full" style={{ width: `${st.val}%`, backgroundColor: st.color }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    <button type="button" onClick={() => carePet(pet.id, 'feed')} className="min-h-[34px] rounded-xl bg-[var(--es-surface-2)] text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer">
                      <Utensils className="w-3.5 h-3.5 text-[#38BDF8]" /> Besle (250 ₺)
                    </button>
                    <button type="button" onClick={() => carePet(pet.id, 'play')} className="min-h-[34px] rounded-xl bg-[var(--es-surface-2)] text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer">
                      <Heart className="w-3.5 h-3.5 text-[#FB7185]" /> Oyun (150 ₺)
                    </button>
                    <button type="button" onClick={() => carePet(pet.id, 'vet')} className="min-h-[34px] rounded-xl bg-[var(--es-surface-2)] text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer">
                      <Stethoscope className="w-3.5 h-3.5 text-[#0D9972]" /> Vet (1.800 ₺)
                    </button>
                    <button
                      type="button"
                      disabled={pet.habitatUpgraded}
                      onClick={() => carePet(pet.id, 'habitat')}
                      className="min-h-[34px] rounded-xl bg-[#D5AD63] disabled:opacity-45 text-[#101B2D] text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Home className="w-3.5 h-3.5" /> {pet.habitatUpgraded ? 'Lüks Yuva' : 'Yuva (12K)'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {petTab === 'care' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PET_CARE_PRODUCTS.map((item) => (
              <div key={item.id} className="es-card rounded-2xl p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase text-[var(--es-gold)]">{item.brand} · {item.type}</span>
                    {renderRarityBadge(item.rarity)}
                  </div>
                  <div className="text-[13px] font-bold truncate">{item.name}</div>
                  <div className="text-[10.5px] text-[var(--es-muted)]">
                    Tokluk +{item.hungerGain} · Mutluluk +{item.happinessGain} · Sağlık +{item.healthGain}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => buyCareProduct(item)}
                  className="shrink-0 min-h-[36px] px-3 rounded-xl bg-[#0D9972] text-white text-[11.5px] font-bold font-mono cursor-pointer"
                >
                  {formatTL(item.price)}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // --- ÖZEL KOLEKSİYON & NADİR MAĞAZALAR (8 Mağaza, 24 Ürün, 8 Nadirlik) ---
  const renderNadir = () => {
    const filtered = SPECIAL_COLLECTIONS.filter((item) => {
      const okStore = colStore === 'Tümü' || item.store === colStore;
      const okRar = colRarity === 'all' || item.rarity === colRarity;
      return okStore && okRar;
    });

    const buyCollectible = (item: CollectionItem) => {
      if (state.cash < item.gamePrice) return onNotify('Bu özel parça için bakiye yetersiz.', 'err');
      const certNo = `ESN-${item.id.slice(4, 7).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const owned: OwnedCollectionItem = {
        id: `ocol-${Date.now()}`,
        catalogId: item.id,
        store: item.store,
        brand: item.brand,
        name: item.name,
        rarity: item.rarity,
        purchasePrice: item.gamePrice,
        collectionValue: item.collectionValue,
        passivePrestigePerMin: item.passivePrestigePerMin,
        certificateNo: certNo,
        boughtAt: Date.now(),
      };
      onUpdateState((p) =>
        pushNews(
          recordTx(
            grantXpAndTrack(
              {
                ...p,
                cash: p.cash - item.gamePrice,
                reputation: p.reputation + getRarityMeta(item.rarity).rank * 12,
                ownedCollections: [owned, ...(p.ownedCollections ?? [])],
              },
              getRarityMeta(item.rarity).collectionPoints / 5
            ),
            `Özel koleksiyon: ${item.brand} ${item.name}`,
            -item.gamePrice,
            'Yatırım'
          ),
          `${p.playerName}, ${item.store} içinden ${item.brand} ${item.name} (${certNo}) satın aldı!`,
          undefined,
          'Rekor'
        )
      );
      setSelectedCol(null);
      onNotify(`${item.name} sertifikayla (${certNo}) kasana eklendi!`, 'gold');
    };

    const sellCollectible = (item: OwnedCollectionItem) => {
      const sale = Math.round(item.collectionValue * 0.9);
      onUpdateState((p) =>
        recordTx(
          grantXpAndTrack(
            {
              ...p,
              cash: p.cash + sale,
              ownedCollections: (p.ownedCollections ?? []).filter((x) => x.id !== item.id),
            },
            30,
            'trades',
            1
          ),
          `Koleksiyon satışı: ${item.name}`,
          sale,
          'Gelir'
        )
      );
      onNotify(`${item.name} müzayedede satıldı (+${formatTL(sale)})`);
    };

    const collectPrestige = () => {
      const total = ownedCols.reduce((s, x) => s + x.passivePrestigePerMin, 0);
      if (total <= 0) return onNotify('Önce koleksiyon parçası edinin.', 'err');
      onUpdateState((p) =>
        recordTx({ ...p, cash: p.cash + total }, 'Koleksiyon sergileme primi', total, 'Gelir')
      );
      onNotify(`Sergileme ve prestij primi alındı: +${formatTL(total)}!`, 'gold');
    };

    return (
      <div className="space-y-4 es-fade-up">
        {/* Vault Score Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-[#24183B] via-[#182536] to-[#101B2D] border border-[#D5AD63]/45 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#D5AD63] inline-flex items-center gap-1">
              <Crown className="w-3.5 h-3.5" /> Koleksiyon Puanı: {totalCollectionScore.toLocaleString('tr-TR')}
            </div>
            <div className="text-[20px] font-extrabold font-mono text-white mt-0.5">
              {formatTL(totalVaultValue)}
            </div>
            <div className="text-[11px] text-[#B4C0D0]">
              {ownedCols.length} özel parça · {ownedPets.length} evcil dost
            </div>
          </div>
          <button
            type="button"
            disabled={ownedCols.length === 0}
            onClick={collectPrestige}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#D5AD63] disabled:opacity-40 text-[#101B2D] text-[12px] font-extrabold cursor-pointer shrink-0"
          >
            Prim Topla
          </button>
        </div>

        {/* Subtabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-[var(--es-surface-2)] p-1 rounded-2xl">
          {[
            { id: 'stores', label: 'Premium Mağazalar' },
            { id: 'vault', label: `Kasam (${ownedCols.length})` },
            { id: 'matrix', label: '8 Nadirlik' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setColTab(t.id as 'stores' | 'vault' | 'matrix')}
              className={`min-h-[38px] rounded-xl text-[11.5px] font-bold cursor-pointer ${
                colTab === t.id ? 'bg-[#C084FC] text-[#101B2D]' : 'text-[var(--es-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {colTab === 'stores' && (
          <>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {(['Tümü', ...COLLECTION_STORES] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setColStore(st)}
                  className={`min-h-[34px] px-3 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                    colStore === st
                      ? 'bg-[#D5AD63] border-[#D5AD63] text-[#101B2D]'
                      : 'es-card text-[var(--es-text-soft)]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2">
              <select
                value={colRarity}
                onChange={(e) => setColRarity(e.target.value as RarityTier | 'all')}
                className="min-h-[36px] px-3 rounded-xl es-input text-[12px] font-semibold"
              >
                <option value="all">Nadirlik: Tümü</option>
                {RARITY_ORDER.map((r) => (
                  <option key={r} value={r}>
                    {getRarityMeta(r).label}
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-[var(--es-muted)]">{filtered.length} özel eser</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map((item) => {
                const rm = getRarityMeta(item.rarity);
                return (
                  <article
                    key={item.id}
                    className="es-card rounded-3xl p-4 space-y-2.5 flex flex-col justify-between"
                    style={{ borderColor: rm.borderColor }}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase text-[var(--es-gold)] truncate">{item.store}</span>
                        {renderRarityBadge(item.rarity)}
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--es-muted)]">{item.brand} · {item.editionNote}</div>
                      <h3 className="text-[15px] font-bold">{item.name}</h3>
                      <div className="text-[11px] font-mono text-[var(--es-text-soft)]">{item.specs}</div>
                      <p className="text-[11.5px] text-[var(--es-muted)] line-clamp-2">{item.description}</p>
                      <div className="flex items-center justify-between text-[10.5px] pt-1">
                        <span className="text-[var(--es-muted)]">Bulunabilirlik: <b>{item.availability}</b></span>
                        <span className="text-[#D5AD63] font-bold">+{formatTL(item.passivePrestigePerMin)}/prim</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div>
                        <div className="text-[10px] text-[var(--es-muted)]">Koleksiyon: {formatTL(item.collectionValue)}</div>
                        <div className="text-[14.5px] font-extrabold font-mono text-[var(--es-emerald)]">
                          {formatTL(item.gamePrice)}
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedCol(item)}
                          className="min-h-[36px] px-3 rounded-xl es-card-gold text-[var(--es-gold)] text-[11.5px] font-bold cursor-pointer"
                        >
                          Detay
                        </button>
                        <button
                          type="button"
                          disabled={state.cash < item.gamePrice}
                          onClick={() => buyCollectible(item)}
                          className="min-h-[36px] px-3.5 rounded-xl bg-[#0D9972] disabled:opacity-40 text-white text-[11.5px] font-bold cursor-pointer"
                        >
                          Satın Al
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {colTab === 'vault' && (
          <div className="space-y-2.5">
            {ownedCols.length === 0 ? (
              <div className="es-card rounded-3xl p-8 text-center space-y-2">
                <Gem className="w-8 h-8 mx-auto text-[#C084FC]" />
                <div className="text-[14px] font-bold">Özel kasanız henüz boş</div>
                <p className="text-[12px] text-[var(--es-muted)]">Premium mağazalardan sertifikalı koleksiyon parçaları ekleyebilirsiniz.</p>
              </div>
            ) : (
              ownedCols.map((it) => (
                <div key={it.id} className="es-card rounded-2xl p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-[#D5AD63]">{it.certificateNo}</span>
                      {renderRarityBadge(it.rarity)}
                    </div>
                    <div className="text-[14px] font-bold truncate">{it.brand} · {it.name}</div>
                    <div className="text-[11px] text-[var(--es-muted)] font-mono">
                      Değer: {formatTL(it.collectionValue)} · +{formatTL(it.passivePrestigePerMin)}/prim
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => sellCollectible(it)}
                    className="shrink-0 min-h-[36px] px-3 rounded-xl bg-[#0D9972] text-white text-[11.5px] font-bold cursor-pointer"
                  >
                    Müzayedede Sat
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {colTab === 'matrix' && (
          <div className="space-y-2">
            {RARITY_ORDER.map((tier) => {
              const rm = getRarityMeta(tier);
              return (
                <div
                  key={tier}
                  className="es-card rounded-2xl p-3.5 flex items-center justify-between gap-3"
                  style={{ borderColor: rm.borderColor, backgroundColor: rm.bgSoft }}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-extrabold" style={{ color: rm.color }}>
                        {rm.rank}. {rm.label}
                      </span>
                      <span className="text-[10.5px] font-mono text-[var(--es-muted)]">
                        ×{rm.valueMultiplier.toFixed(2)} değer · {rm.collectionPoints} puan
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[var(--es-text-soft)]">{rm.perkSummary}</div>
                  </div>
                  <div className="text-right shrink-0 text-[11px]">
                    <div className="font-bold">{rm.availability}</div>
                    <div className="text-[var(--es-muted)]">{rm.stockCap === 0 ? 'Sınırsız' : `Maks ${rm.stockCap} adet`}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {selectedCol && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="es-card rounded-3xl max-w-md w-full p-5 space-y-3 border border-[#D5AD63]/50">
              <div className="flex items-center justify-between gap-2">
                {renderRarityBadge(selectedCol.rarity)}
                <button
                  type="button"
                  onClick={() => setSelectedCol(null)}
                  className="px-3 py-1 rounded-xl bg-[var(--es-surface-2)] text-[12px] font-bold cursor-pointer"
                >
                  Kapat
                </button>
              </div>
              <div className="h-32 rounded-2xl bg-[#0D1626] flex flex-col items-center justify-center text-center px-3">
                <CameraOff className="w-6 h-6 text-[#D5AD63]/80 mb-1" />
                <div className="text-[11.5px] font-bold text-[#E2E8F0]">Gerçek fotoğraf bulunamadı</div>
                <div className="text-[10px] text-[#94A3B8]">{selectedCol.brand} · {selectedCol.name}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#D5AD63]">{selectedCol.store}</div>
                <h3 className="text-[18px] font-bold">{selectedCol.brand} {selectedCol.name}</h3>
                <p className="text-[12px] text-[var(--es-muted)] mt-1">{selectedCol.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11.5px] bg-[var(--es-surface-2)] rounded-xl p-3">
                <div><span className="text-[var(--es-muted)]">Seri:</span> <b>{selectedCol.editionNote}</b></div>
                <div><span className="text-[var(--es-muted)]">Özellik:</span> <b>{selectedCol.specs}</b></div>
                <div><span className="text-[var(--es-muted)]">Koleksiyon Değeri:</span> <b className="text-[#D5AD63]">{formatTL(selectedCol.collectionValue)}</b></div>
                <div><span className="text-[var(--es-muted)]">Prestij Primi:</span> <b className="text-[#0D9972]">+{formatTL(selectedCol.passivePrestigePerMin)}</b></div>
              </div>
              <button
                type="button"
                disabled={state.cash < selectedCol.gamePrice}
                onClick={() => buyCollectible(selectedCol)}
                className="w-full min-h-[44px] rounded-xl bg-[#0D9972] disabled:opacity-40 text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" /> Sertifikalı Satın Al · {formatTL(selectedCol.gamePrice)}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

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
              <h1 className="text-[16px] font-bold truncate inline-flex items-center gap-1.5">
                {appId === 'patiler' ? (
                  <><PawPrint className="w-4 h-4 text-[#F59E0B]" /> Patiler &amp; Evcil Yaşam</>
                ) : (
                  <><Sparkles className="w-4 h-4 text-[#C084FC]" /> Özel Koleksiyon &amp; Nadir</>
                )}
              </h1>
              <p className="text-[10.5px] text-[var(--es-gold)] truncate">
                {appId === 'patiler'
                  ? '8 kategori · 24 gerçek tür · Bakım & mama mağazası'
                  : '8 premium mağaza · 8 nadirlik kademesi · Sertifikalı eserler'}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-[var(--es-emerald-soft)] border border-[#0D9972]/30 text-[12px] font-bold font-mono tabular-nums text-[var(--es-emerald)] shrink-0 inline-flex items-center gap-1">
            {appId === 'patiler' ? <ShoppingBag className="w-3.5 h-3.5" /> : <Award className="w-3.5 h-3.5" />}
            {formatTL(state.cash)}
          </span>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-3 sm:px-5 pt-4">
        {appId === 'patiler' ? renderPatiler() : renderNadir()}
      </main>
    </div>
  );
}
