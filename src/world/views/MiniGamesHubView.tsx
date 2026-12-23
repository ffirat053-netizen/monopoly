import React, { useState } from 'react';
import { Gamepad2, Play, Users } from 'lucide-react';
import { FAMILY_MEDIA, MINI_GAMES_META } from '../catalog';
import { MiniGameId } from '../schema';

export function MiniGamesHubView({
  onLaunchGame,
  onOpenFriends,
}: {
  onLaunchGame: (id: MiniGameId) => void;
  onOpenFriends: () => void;
}) {
  const [cat, setCat] = useState('Tümü');
  const cats = ['Tümü', 'Masa Oyunu', 'Taş Oyunu', 'Kart & Kelime', '3D & Fizik Spor'];
  const items = cat === 'Tümü' ? MINI_GAMES_META : MINI_GAMES_META.filter((g) => g.category === cat);

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid md:grid-cols-[380px_1fr] items-stretch shadow-sm">
        <img src={FAMILY_MEDIA.parkPicnic} alt="Aile dostu eğlence ve piknik alanı" className="h-52 md:h-full w-full object-cover" referrerPolicy="no-referrer" />
        <div className="p-6 flex flex-col justify-center space-y-3">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Gamepad2 className="h-6 w-6 text-emerald-600" /> Mini Oyunlar Salonu
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Tavla, Klasik Okey, 101 Okey, Satranç, XOX, Aile Tabu, özgün Renk Kartı, 3D Bowling ve 8/9 Top Bilardo. Tüm oyunlar ücretsizdir; kumar ve para ödüllü bahis içermez.
          </p>
          <div className="flex flex-wrap gap-2">
            <button onClick={onOpenFriends} className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white">
              <Users className="h-4 w-4" /> Arkadaşla Çevrimiçi Oda Kur
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${cat === c ? 'bg-slate-900 text-white dark:bg-emerald-600' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((g) => (
          <div key={g.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold" style={{ color: g.accent }}>{g.category}</span>
                <span className="text-slate-500">{g.playersLabel}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{g.title}</h3>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{g.rulesSummary}</p>
              <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                Kazanım: +{g.funPointsWin} Eğlence Puanı {g.supportsOnline ? '· Çevrimiçi Destekli' : '· Yerel Fizik'}
              </div>
            </div>
            <button
              onClick={() => onLaunchGame(g.id)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: g.accent }}
            >
              <Play className="h-4 w-4" /> Hemen Oyna
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
