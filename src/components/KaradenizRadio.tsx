import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Loader2,
  Pause,
  Play,
  Radio,
  RefreshCw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

type RadioCategory = 'tumu' | 'karadeniz' | 'pop' | 'slow' | 'nostalji' | 'haber';

interface RadioStation {
  id: string;
  name: string;
  url: string;
  subtitle: string;
  category: Exclude<RadioCategory, 'tumu'>;
  bitrate?: number;
}

const RADIO_CATEGORIES: Array<{ id: RadioCategory; label: string }> = [
  { id: 'tumu', label: 'Tümü' },
  { id: 'karadeniz', label: 'Karadeniz' },
  { id: 'pop', label: 'Pop' },
  { id: 'slow', label: 'Slow' },
  { id: 'nostalji', label: 'Nostalji' },
  { id: 'haber', label: 'Haber' },
];

const RADIO_MIRRORS = [
  'https://de1.api.radio-browser.info',
  'https://fr1.api.radio-browser.info',
  'https://at1.api.radio-browser.info',
];

const VERIFIED_FALLBACK_STATIONS: RadioStation[] = [
  {
    id: 'fb-kral-pop',
    name: 'Kral Pop Radyo',
    url: 'https://ssldyg.radyotvonline.com/smil/smil:kralpop.smil/playlist.m3u8',
    subtitle: 'Pop Hit · Türkiye',
    category: 'pop',
  },
  {
    id: 'fb-power-turk',
    name: 'Power Türk',
    url: 'https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio',
    subtitle: 'Pop · En Çok Dinlenen',
    category: 'pop',
  },
  {
    id: 'fb-slow-turk',
    name: 'Power Love',
    url: 'https://listen.powerapp.com.tr/powerlove/mpeg/icecast.audio',
    subtitle: 'Slow · Romantik',
    category: 'slow',
  },
  {
    id: 'fb-radyo-karadeniz',
    name: 'Radyo Karadeniz',
    url: 'https://radyo1.radyo-dinle.tc:7041/;',
    subtitle: 'Trabzon · Rize · Artvin',
    category: 'karadeniz',
  },
  {
    id: 'fb-karadeniz-stream',
    name: 'Radyo Karadeniz (Alternatif)',
    url: 'https://radyo1.radyo-dinle.tc/8138/stream',
    subtitle: 'Canlı Karadeniz Yayını',
    category: 'karadeniz',
  },
  {
    id: 'fb-power-turk-efsane',
    name: 'PowerTürk Efsane',
    url: 'https://listen.powerapp.com.tr/powerturkefsane/mpeg/icecast.audio',
    subtitle: 'Nostalji · 90’lar & 2000’ler',
    category: 'nostalji',
  },
  {
    id: 'fb-trt-fm',
    name: 'TRT FM',
    url: 'https://trt.radyotvonline.net/trtfm',
    subtitle: 'Popüler · Kültür',
    category: 'pop',
  },
  {
    id: 'fb-trt-turku',
    name: 'TRT Türkü',
    url: 'https://trt.radyotvonline.net/trtturku',
    subtitle: 'Türk Halk Müziği',
    category: 'nostalji',
  },
  {
    id: 'fb-trt-haber',
    name: 'TRT Radyo Haber',
    url: 'https://trt.radyotvonline.net/trtradyohaber',
    subtitle: 'Gündem & Haber',
    category: 'haber',
  },
];

const PREF_KEY = 'emlak_krali_radio_prefs';

function loadPrefs(): { volume: number; lastId: string; category: RadioCategory } {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (!raw) return { volume: 0.45, lastId: '', category: 'tumu' };
    const parsed = JSON.parse(raw);
    const cat: RadioCategory =
      typeof parsed.category === 'string' &&
      ['tumu', 'karadeniz', 'pop', 'slow', 'nostalji', 'haber'].includes(parsed.category)
        ? (parsed.category as RadioCategory)
        : 'tumu';
    return {
      volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.45,
      lastId: typeof parsed.lastId === 'string' ? parsed.lastId : '',
      category: cat,
    };
  } catch {
    return { volume: 0.45, lastId: '', category: 'tumu' };
  }
}

interface RawRadioBrowserStation {
  stationuuid: string;
  name: string;
  url_resolved?: string;
  url?: string;
  state?: string;
  tags?: string;
  bitrate?: number;
  lastcheckok?: number;
  hls?: number;
}

function classifyStation(name: string, tags: string): Exclude<RadioCategory, 'tumu'> {
  const hay = `${name} ${tags}`.toLocaleLowerCase('tr-TR');
  if (hay.includes('karadeniz') || hay.includes('trabzon') || hay.includes('rize') || hay.includes('horon')) {
    return 'karadeniz';
  }
  if (hay.includes('haber') || hay.includes('news') || hay.includes('ekonomi') || hay.includes('ntv')) {
    return 'haber';
  }
  if (hay.includes('slow') || hay.includes('love') || hay.includes('romantik') || hay.includes('akustik')) {
    return 'slow';
  }
  if (hay.includes('nostalji') || hay.includes('retro') || hay.includes('90') || hay.includes('80') || hay.includes('türkü') || hay.includes('turku')) {
    return 'nostalji';
  }
  return 'pop';
}

async function fetchPopularTurkishStations(): Promise<RadioStation[]> {
  const queries = [
    '/json/stations/search?countrycode=TR&hidebroken=true&order=clickcount&reverse=true&limit=28',
    '/json/stations/search?countrycode=TR&name=karadeniz&hidebroken=true&order=votes&reverse=true&limit=10',
    '/json/stations/search?countrycode=TR&tag=slow&hidebroken=true&order=votes&reverse=true&limit=8',
    '/json/stations/search?countrycode=TR&tag=nostalgia&hidebroken=true&order=votes&reverse=true&limit=8',
    '/json/stations/search?countrycode=TR&tag=news&hidebroken=true&order=votes&reverse=true&limit=6',
  ];

  // Seed with reliable direct MP3/Icecast fallbacks (skip HLS in fallback unless supported)
  const byUrl = new Map<string, RadioStation>();
  for (const s of VERIFIED_FALLBACK_STATIONS) {
    if (!s.url.includes('.m3u8')) byUrl.set(s.url, s);
  }

  for (const base of RADIO_MIRRORS) {
    try {
      const results = await Promise.allSettled(
        queries.map((q) =>
          fetch(`${base}${q}`, { signal: AbortSignal.timeout(5500) }).then((r) =>
            r.ok ? (r.json() as Promise<RawRadioBrowserStation[]>) : []
          )
        )
      );

      let added = 0;
      for (const res of results) {
        if (res.status !== 'fulfilled' || !Array.isArray(res.value)) continue;
        for (const s of res.value) {
          const streamUrl = (s.url_resolved || s.url || '').trim();
          if (!streamUrl.startsWith('https://')) continue;
          if (s.hls === 1 || streamUrl.includes('.m3u8')) continue;
          if (s.lastcheckok === 0) continue;
          if (byUrl.has(streamUrl)) continue;
          const cleanName = (s.name || 'Türkiye Radyosu').trim().slice(0, 48);
          if (!cleanName) continue;
          const cat = classifyStation(cleanName, s.tags || '');
          const stateLabel = (s.state || '').trim();
          const subtitle = stateLabel
            ? `${stateLabel}${s.bitrate ? ` · ${s.bitrate} kbps` : ''}`
            : s.bitrate
            ? `Canlı · ${s.bitrate} kbps`
            : 'Canlı Yayın';

          byUrl.set(streamUrl, {
            id: s.stationuuid || streamUrl,
            name: cleanName,
            url: streamUrl,
            subtitle,
            category: cat,
            bitrate: s.bitrate,
          });
          added += 1;
        }
      }

      if (added > 0) break;
    } catch {
      // try next mirror
    }
  }

  return Array.from(byUrl.values()).slice(0, 42);
}

export function KaradenizRadio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const initialPrefs = useRef(loadPrefs());

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<RadioCategory>(initialPrefs.current.category);
  const [stations, setStations] = useState<RadioStation[]>(
    VERIFIED_FALLBACK_STATIONS.filter((s) => !s.url.includes('.m3u8'))
  );
  const [loadingStations, setLoadingStations] = useState(false);
  const [stationIndex, setStationIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [volume, setVolume] = useState(initialPrefs.current.volume);
  const [muted, setMuted] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const visibleStations =
    category === 'tumu' ? stations : stations.filter((s) => s.category === category);
  const safeList = visibleStations.length > 0 ? visibleStations : stations;
  const currentStation = safeList[stationIndex % Math.max(1, safeList.length)] ?? safeList[0];

  // Save prefs
  useEffect(() => {
    try {
      localStorage.setItem(
        PREF_KEY,
        JSON.stringify({ volume, lastId: currentStation?.id ?? '', category })
      );
    } catch {
      // ignore storage errors
    }
  }, [volume, currentStation?.id, category]);

  // Apply volume/mute to audio element
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = muted ? 0 : volume;
  }, [volume, muted]);

  const loadStations = useCallback(async () => {
    setLoadingStations(true);
    setErrorText(null);
    const list = await fetchPopularTurkishStations();
    setStations(list);
    const savedIdx = list.findIndex((s) => s.id === initialPrefs.current.lastId);
    if (savedIdx >= 0) setStationIndex(savedIdx);
    setLoadingStations(false);
  }, []);

  useEffect(() => {
    loadStations();
  }, [loadStations]);

  const playStation = useCallback(
    async (idx: number, listOverride?: RadioStation[]) => {
      const pool = listOverride ?? safeList;
      if (!pool.length || !audioRef.current) return;
      const clamped = ((idx % pool.length) + pool.length) % pool.length;
      const target = pool[clamped];
      if (!target) return;
      setStationIndex(clamped);
      setErrorText(null);
      setBuffering(true);

      const audio = audioRef.current;
      audio.src = target.url;
      audio.volume = muted ? 0 : volume;
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
        setBuffering(false);
        setErrorText('Bu radyo şu an açılmadı. Sonraki kanalı deneyin.');
      }
    },
    [safeList, muted, volume]
  );

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentStation) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      setBuffering(false);
      return;
    }
    await playStation(stationIndex);
  }, [playing, currentStation, stationIndex, playStation]);

  const skip = (dir: 1 | -1) => {
    const len = safeList.length;
    if (len === 0) return;
    const nextIdx = (stationIndex + dir + len) % len;
    if (playing) {
      playStation(nextIdx);
    } else {
      setStationIndex(nextIdx);
      setErrorText(null);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => {
          setBuffering(false);
          setPlaying(true);
          setErrorText(null);
        }}
        onWaiting={() => setBuffering(true)}
        onPause={() => {
          setPlaying(false);
          setBuffering(false);
        }}
        onError={() => {
          setBuffering(false);
          setPlaying(false);
          setErrorText('Yayın akışı kesildi. Sonraki istasyonu deneyin.');
        }}
      />

      <div className="fixed right-3 bottom-3 sm:right-4 sm:bottom-4 z-40 flex flex-col items-end gap-2 safe-pb">
        {open && (
          <div className="w-[min(336px,calc(100vw-24px))] rounded-2xl bg-[#0e3022] border border-[#c9a24b]/60 shadow-[0_18px_45px_rgba(0,0,0,0.58)] p-4 text-[#f4f1ea] flex flex-col gap-2.5 animate-modal-settle">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 min-w-0">
                <Radio className="w-4 h-4 text-[#e6c97c] shrink-0" />
                <span
                  className="text-[14px] font-bold truncate"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Popüler Türk Radyoları
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={loadStations}
                  disabled={loadingStations}
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer disabled:opacity-50"
                  title="Listeyi yenile"
                  aria-label="Radyo listesini yenile"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingStations ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                  aria-label="Radyo panelini kapat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Category filter */}
            <div className="flex gap-1 overflow-x-auto no-scrollbar pb-0.5">
              {RADIO_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCategory(c.id);
                    setStationIndex(0);
                    setErrorText(null);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                    category === c.id
                      ? 'bg-[#c9a24b] border-[#e6c97c] text-[#0c261b]'
                      : 'bg-[#174230] border-white/10 text-[#d0dfd6] hover:bg-[#1f553e]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="rounded-xl bg-[#082016] border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[13px] font-semibold truncate text-[#fcfaf5]">
                  {currentStation?.name}
                </div>
                <div className="text-[11px] text-[#a9c2b3] truncate">
                  {buffering
                    ? 'Yayın bağlanıyor…'
                    : playing
                    ? `Canlı · ${currentStation?.subtitle}`
                    : currentStation?.subtitle}
                </div>
              </div>
              <span className="text-[10.5px] font-mono tabular-nums text-[#e6c97c] shrink-0">
                {(stationIndex % Math.max(1, safeList.length)) + 1}/{safeList.length}
              </span>
            </div>

            {errorText && (
              <div className="text-[11.5px] text-[#ffb9b5] bg-[#8c2723]/30 border border-[#e06a64]/40 rounded-lg px-2.5 py-1.5 leading-snug">
                {errorText}
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => skip(-1)}
                className="w-10 h-10 rounded-full bg-[#174632] hover:bg-[#1f5c42] flex items-center justify-center border border-white/10 cursor-pointer"
                aria-label="Önceki radyo"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="w-12 h-12 rounded-full bg-[#c9a24b] hover:bg-[#d8b461] text-[#0c261b] flex items-center justify-center shadow-md cursor-pointer"
                aria-label={playing ? 'Duraklat' : 'Oynat'}
              >
                {buffering ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : playing ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => skip(1)}
                className="w-10 h-10 rounded-full bg-[#174632] hover:bg-[#1f5c42] flex items-center justify-center border border-white/10 cursor-pointer"
                aria-label="Sonraki radyo"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="text-[#e6c97c] hover:text-[#f5dfa1] cursor-pointer"
                aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
              >
                {muted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-[#d59c98]" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setVolume(v);
                  if (v > 0 && muted) setMuted(false);
                }}
                className="flex-1 accent-[#c9a24b] cursor-pointer"
                aria-label="Radyo ses seviyesi"
              />
            </div>

            {safeList.length > 1 && (
              <div className="max-h-[146px] overflow-y-auto flex flex-col gap-1 pt-2 border-t border-white/10">
                {safeList.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => playStation(idx)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[12px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      idx === stationIndex % safeList.length
                        ? 'bg-[#1c563d] text-[#f5e1a8] font-semibold'
                        : 'text-[#d0dfd6] hover:bg-white/8'
                    }`}
                  >
                    <span className="truncate">{s.name}</span>
                    <span className="text-[10px] opacity-75 shrink-0">
                      {s.bitrate ? `${s.bitrate}k` : 'FM'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-full border shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-colors cursor-pointer whitespace-nowrap ${
            playing
              ? 'bg-[#c9a24b] text-[#0c261b] border-[#ebd08a] font-bold'
              : 'bg-[#0e3022] text-[#f2dfb0] border-[#c9a24b]/60 hover:bg-[#174632] font-semibold'
          }`}
          aria-label="Popüler Türk Radyoları"
        >
          <Radio className="w-4 h-4 shrink-0" />
          <span className="text-[12px]">
            {playing ? 'Radyo Açık' : 'Radyolar'}
          </span>
        </button>
      </div>
    </>
  );
}
