import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { Building2, Gamepad2, MapPin, Search } from 'lucide-react';
import { TURKEY_81_PROVINCES as TURKEY_PROVINCES } from '../../esnaf/turkey81';
import { MiniGameId } from '../schema';

export function CityMapView({
  currentPlate,
  currentDistrict,
  visitedPlates,
  onSelectCity,
  onLaunchGame,
  onOpenEntertainment,
}: {
  currentPlate: number;
  currentDistrict: string;
  visitedPlates: number[];
  onSelectCity: (plate: number, district: string) => void;
  onLaunchGame: (id: MiniGameId) => void;
  onOpenEntertainment: () => void;
}) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<L.Map | null>(null);
  const [search, setSearch] = useState('');
  const [inspectPlate, setInspectPlate] = useState(currentPlate);

  const inspected = useMemo(
    () => TURKEY_PROVINCES.find((p) => p.plate === inspectPlate) || TURKEY_PROVINCES[33],
    [inspectPlate]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    if (!q) return TURKEY_PROVINCES;
    return TURKEY_PROVINCES.filter(
      (p) => p.name.toLocaleLowerCase('tr-TR').includes(q) || String(p.plate).includes(q)
    );
  }, [search]);

  useEffect(() => {
    const el = mapRef.current;
    if (!el || leafletRef.current) return;

    const map = L.map(el, { zoomControl: true }).setView([39.0, 35.2], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 12,
    }).addTo(map);

    TURKEY_PROVINCES.forEach((prov) => {
      const isCurrent = prov.plate === currentPlate;
      const isVisited = visitedPlates.includes(prov.plate);
      const marker = L.circleMarker([prov.lat, prov.lng], {
        radius: isCurrent ? 8 : isVisited ? 6 : 5,
        fillColor: isCurrent ? '#0E9F6E' : isVisited ? '#2563EB' : '#64748B',
        color: '#FFFFFF',
        weight: 1.5,
        fillOpacity: 0.9,
      }).addTo(map);
      marker.bindTooltip(`${String(prov.plate).padStart(2, '0')} · ${prov.name}`);
      marker.on('click', () => {
        setInspectPlate(prov.plate);
      });
    });

    leafletRef.current = map;
    return () => {
      map.remove();
      leafletRef.current = null;
    };
  }, [currentPlate, visitedPlates]);

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-[1fr_340px] items-start">
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 px-4 py-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Türkiye 81 İl Haritası</h2>
              <p className="text-xs text-slate-500">Tüm 81 il açık · Ziyaret edilen: {visitedPlates.length} / 81</p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Konum: {TURKEY_PROVINCES.find((p) => p.plate === currentPlate)?.name} / {currentDistrict}
            </span>
          </div>
          <div ref={mapRef} className="h-[380px] w-full z-0" />
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {String(inspected.plate).padStart(2, '0')} · {inspected.name}
              </h3>
              <span className="text-xs text-slate-500">{inspected.region}</span>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 tabular-nums">
              <div>Odak Sektör: <strong>{inspected.focusSector}</strong></div>
              <div>Yaklaşık Nüfus: <strong>{inspected.populationK.toLocaleString('tr-TR')} bin</strong></div>
              <div>Kira Endeksi: <strong>{inspected.rentIdx.toFixed(2)}</strong> · Talep: <strong>{inspected.demandIdx.toFixed(2)}</strong></div>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {inspected.districts.slice(0, 6).map((d) => (
                <button
                  key={d}
                  onClick={() => onSelectCity(inspected.plate, d)}
                  className="min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-700"
                >
                  {d}
                </button>
              ))}
            </div>
            <button
              onClick={() => onSelectCity(inspected.plate, inspected.districts[0] || 'Merkez')}
              className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <MapPin className="h-4 w-4" /> Bu Şehre Taşın / Ziyaret Et
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">{inspected.name} Şehir Mekânları</h4>
            <div className="space-y-2">
              <button onClick={() => onLaunchGame('bowling')} className="flex w-full min-h-[44px] items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-emerald-50">
                <span>Bowling Salonu (3D Pist)</span><Gamepad2 className="h-4 w-4 text-emerald-600" />
              </button>
              <button onClick={() => onLaunchGame('bilardo_8')} className="flex w-full min-h-[44px] items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-emerald-50">
                <span>Bilardo Salonu (8 &amp; 9 Top)</span><Gamepad2 className="h-4 w-4 text-blue-600" />
              </button>
              <button onClick={() => onLaunchGame('okey')} className="flex w-full min-h-[44px] items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-emerald-50">
                <span>Okey &amp; Tavla Aile Kafesi</span><Gamepad2 className="h-4 w-4 text-amber-600" />
              </button>
              <button onClick={onOpenEntertainment} className="flex w-full min-h-[44px] items-center justify-between rounded-xl border border-emerald-200 dark:border-emerald-800 px-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <span>Kendi Eğlence Merkezini Kur</span><Building2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">81 İl Rehberi</h3>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="İl veya plaka ara..."
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-3 text-sm outline-none"
            />
          </div>
        </div>
        <div className="grid max-h-[260px] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-4 md:grid-cols-6">
          {filtered.map((p) => (
            <button
              key={p.plate}
              onClick={() => {
                setInspectPlate(p.plate);
                leafletRef.current?.setView([p.lat, p.lng], 8);
              }}
              className={`min-h-[44px] rounded-xl border px-3 text-left text-xs font-semibold transition-colors ${
                p.plate === inspectPlate
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span className="tabular-nums opacity-60 mr-1">{String(p.plate).padStart(2, '0')}</span>
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
