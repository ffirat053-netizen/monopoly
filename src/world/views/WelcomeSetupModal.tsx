import React, { useMemo, useState } from 'react';
import { MapPin, Search, UserCheck } from 'lucide-react';
import { TURKEY_81_PROVINCES as TURKEY_PROVINCES } from '../../esnaf/turkey81';
import { FAMILY_MEDIA } from '../catalog';
import { WorldUserProfile } from '../schema';

const AVATAR_COLORS = ['#0E9F6E', '#2563EB', '#D97706', '#E11D48', '#7C3AED', '#0F766E'];
const OUTFITS = ['Günlük', 'Esnaf Önlüğü', 'Spor', 'Şık Takım', 'Doğa Gezisi'];
const ACCESSORIES = ['Yok', 'Gözlük', 'Saat', 'Atkı', 'Fotoğraf Makinesi'];

export function WelcomeSetupModal({
  user,
  onComplete,
  onGoogleLogin,
  onAppleLogin,
}: {
  user: WorldUserProfile;
  onComplete: (patch: Partial<WorldUserProfile>) => void;
  onGoogleLogin: () => Promise<void>;
  onAppleLogin: () => Promise<void>;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState(user.displayName === 'Misafir Oyuncu' ? '' : user.displayName);
  const [avatarColor, setAvatarColor] = useState(user.avatarColor);
  const [outfitStyle, setOutfitStyle] = useState(user.outfitStyle);
  const [accessory, setAccessory] = useState(user.accessory);
  const [cityPlate, setCityPlate] = useState(user.cityPlate || 34);
  const [query, setQuery] = useState('');
  const [authNote, setAuthNote] = useState('');

  const selectedProvince = useMemo(
    () => TURKEY_PROVINCES.find((p) => p.plate === cityPlate) || TURKEY_PROVINCES[33],
    [cityPlate]
  );
  const [district, setDistrict] = useState(selectedProvince.districts[0] || 'Merkez');

  const filteredProvinces = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    if (!q) return TURKEY_PROVINCES;
    return TURKEY_PROVINCES.filter(
      (p) => p.name.toLocaleLowerCase('tr-TR').includes(q) || String(p.plate).includes(q)
    );
  }, [query]);

  const handleFinish = () => {
    onComplete({
      displayName: username.trim() || 'Aile Oyuncusu',
      username: (username.trim() || 'AileOyuncusu').replace(/\s+/g, ''),
      avatarColor,
      outfitStyle,
      accessory,
      cityPlate,
      district: selectedProvince.districts.includes(district) ? district : selectedProvince.districts[0] || 'Merkez',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
      <div className="my-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        <div className="relative h-40 w-full overflow-hidden">
          <img
            src={FAMILY_MEDIA.cityHero}
            alt="FAMILY WORLD güneşli şehir manzarası"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent flex flex-col justify-end p-5">
            <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
              FAMILY WORLD’e Hoş Geldiniz
            </h2>
            <p className="text-xs text-slate-200">
              Aile dostu şehir yaşamı, işletmeler, evcil hayvanlar ve 9 gerçek mini oyun bir arada.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {step === 1 ? (
            <>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Karakterinizi Oluşturun</h3>
                <span className="text-xs font-medium text-slate-500">Adım 1 / 2</span>
              </div>

              <div className="grid gap-5 sm:grid-cols-[160px_1fr] items-center">
                <div className="flex flex-col items-center gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4">
                  <div
                    className="flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white shadow-md"
                    style={{ backgroundColor: avatarColor }}
                  >
                    {(username.trim() || 'F')[0].toUpperCase()}
                  </div>
                  <div className="text-center text-xs font-semibold text-slate-800 dark:text-slate-100">{username.trim() || 'Karakter Adı'}</div>
                  <div className="text-[11px] text-slate-500">{outfitStyle} · {accessory}</div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Kullanıcı Adı</label>
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Örn: Deniz, Ece, Kaan"
                      maxLength={24}
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mr-1">Renk:</span>
                    {AVATAR_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setAvatarColor(hex)}
                        className={`h-8 w-8 rounded-full border-2 transition-transform ${avatarColor === hex ? 'scale-110 border-slate-900 dark:border-white' : 'border-transparent'}`}
                        style={{ backgroundColor: hex }}
                        aria-label={hex}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Kıyafet
                      <select value={outfitStyle} onChange={(e) => setOutfitStyle(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 text-xs">
                        {OUTFITS.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </label>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Aksesuar
                      <select value={accessory} onChange={(e) => setAccessory(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 text-xs">
                        {ACCESSORIES.map((a) => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try { await onGoogleLogin(); } catch (err) { setAuthNote(err instanceof Error ? err.message : 'Google girişi başarısız.'); }
                    }}
                    className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Google ile Bağlan
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try { await onAppleLogin(); } catch (err) { setAuthNote(err instanceof Error ? err.message : 'Apple girişi başarısız.'); }
                    }}
                    className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Apple ile Bağlan
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Şehir Seçimine Geç
                </button>
              </div>
              {authNote && <p className="text-xs text-rose-600">{authNote}</p>}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">2. Türkiye’den Şehrinizi Seçin (81 İl Açık)</h3>
                <span className="text-xs font-medium text-slate-500">Adım 2 / 2</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="İl adı veya plaka ara (ör: 61, İzmir, Ankara)..."
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-3 text-sm outline-none"
                  />
                </div>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs font-semibold"
                >
                  {selectedProvince.districts.map((d) => (
                    <option key={d} value={d}>{d} (İlçe)</option>
                  ))}
                </select>
              </div>

              <div className="grid max-h-[210px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                {filteredProvinces.map((p) => {
                  const active = p.plate === cityPlate;
                  return (
                    <button
                      key={p.plate}
                      type="button"
                      onClick={() => { setCityPlate(p.plate); setDistrict(p.districts[0] || 'Merkez'); }}
                      className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-left text-xs font-semibold transition-colors ${
                        active
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="tabular-nums opacity-65">{String(p.plate).padStart(2, '0')}</span>
                      <span className="truncate">{p.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                <button type="button" onClick={() => setStep(1)} className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Geri
                </button>
                <div className="flex items-center gap-3">
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600" /> {selectedProvince.name} / {district}
                  </span>
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <UserCheck className="h-4 w-4" /> Dünyaya Başla
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
