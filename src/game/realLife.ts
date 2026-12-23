// Real-life clock, time-of-day phases, seasonal Karadeniz market events,
// countdown timers, and timed Quests (Görevler) engine for Karadeniz Monopoly 3D.

export type DayPhase = 'sabah' | 'gunduz' | 'aksam' | 'gece';
export type TimeMode = 'live' | DayPhase;
export type SeasonId = 'ilkbahar' | 'yaz' | 'sonbahar' | 'kis';

export interface DayPhaseInfo {
  id: DayPhase;
  label: string;
  shortBonus: string;
  goBonusMultiplier: number; // applied to BAŞLANGIÇ salary awareness
  rentBonusMultiplier: number; // applied to display / bonus awareness
  taxDiscountMultiplier: number;
  // 3D lighting mood values
  bgHex: number;
  fogDensity: number;
  keyColor: number;
  keyIntensity: number;
  keyPos: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  exposure: number;
  windowGlow: number;
}

export const DAY_PHASE_INFO: Record<DayPhase, DayPhaseInfo> = {
  sabah: {
    id: 'sabah',
    label: 'Sabah',
    shortBonus: 'Çay Saati · +%15 Başlangıç',
    goBonusMultiplier: 1.15,
    rentBonusMultiplier: 1.0,
    taxDiscountMultiplier: 1.0,
    bgHex: 0x264438,
    fogDensity: 0.016,
    keyColor: 0xffe2be,
    keyIntensity: 2.0,
    keyPos: [14, 13, 10],
    hemiSky: 0xd9ecff,
    hemiGround: 0x454f3c,
    hemiIntensity: 1.0,
    rimColor: 0xffd2a8,
    rimIntensity: 0.7,
    exposure: 1.1,
    windowGlow: 0.25,
  },
  gunduz: {
    id: 'gunduz',
    label: 'Gündüz',
    shortBonus: 'Normal Piyasa',
    goBonusMultiplier: 1.0,
    rentBonusMultiplier: 1.0,
    taxDiscountMultiplier: 1.0,
    bgHex: 0x1c4734,
    fogDensity: 0.014,
    keyColor: 0xfff8ea,
    keyIntensity: 2.2,
    keyPos: [8, 21, 10],
    hemiSky: 0xe6f4ff,
    hemiGround: 0x384d3a,
    hemiIntensity: 1.05,
    rimColor: 0xaad8ff,
    rimIntensity: 0.65,
    exposure: 1.12,
    windowGlow: 0.12,
  },
  aksam: {
    id: 'aksam',
    label: 'Akşamüstü',
    shortBonus: 'Sahil Yoğunluğu · +%10 Kira',
    goBonusMultiplier: 1.0,
    rentBonusMultiplier: 1.1,
    taxDiscountMultiplier: 1.0,
    bgHex: 0x2a2933,
    fogDensity: 0.019,
    keyColor: 0xffae6b,
    keyIntensity: 1.85,
    keyPos: [-13, 10, 12],
    hemiSky: 0xffcca3,
    hemiGround: 0x28232c,
    hemiIntensity: 0.75,
    rimColor: 0x8baeff,
    rimIntensity: 0.75,
    exposure: 1.02,
    windowGlow: 0.85,
  },
  gece: {
    id: 'gece',
    label: 'Gece',
    shortBonus: 'Gece Tarifesi · %10 Vergi İndirimi',
    goBonusMultiplier: 1.0,
    rentBonusMultiplier: 1.0,
    taxDiscountMultiplier: 0.9,
    bgHex: 0x0e1924,
    fogDensity: 0.022,
    keyColor: 0xb7d2f5,
    keyIntensity: 1.05,
    keyPos: [-9, 17, 10],
    hemiSky: 0x3f5e8a,
    hemiGround: 0x161b20,
    hemiIntensity: 0.62,
    rimColor: 0xffbe76,
    rimIntensity: 0.95,
    exposure: 1.05,
    windowGlow: 1.65,
  },
};

export function getDayPhaseFromHour(hour: number): DayPhase {
  if (hour >= 6 && hour < 11) return 'sabah';
  if (hour >= 11 && hour < 18) return 'gunduz';
  if (hour >= 18 && hour < 22) return 'aksam';
  return 'gece';
}

export function getCurrentSeason(date: Date): { id: SeasonId; label: string; atmosphere: string } {
  const m = date.getMonth(); // 0..11
  if (m >= 2 && m <= 4) return { id: 'ilkbahar', label: 'İlkbahar', atmosphere: 'Çay Sürgünü' };
  if (m >= 5 && m <= 7) return { id: 'yaz', label: 'Yaz', atmosphere: 'Yayla Turizmi' };
  if (m >= 8 && m <= 10) return { id: 'sonbahar', label: 'Sonbahar', atmosphere: 'Fındık Hasadı' };
  return { id: 'kis', label: 'Kış', atmosphere: 'Karlı Yayla' };
}

export function getIstanbulClockText(date: Date): {
  timeText: string;
  dateText: string;
  hour: number;
  msToMidnight: number;
} {
  let hour = date.getHours();
  let minute = date.getMinutes();
  let second = date.getSeconds();
  let dateText = date.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
    weekday: 'short',
  });
  try {
    const parts = new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(date);
    hour = Number(parts.find((p) => p.type === 'hour')?.value ?? hour) % 24;
    minute = Number(parts.find((p) => p.type === 'minute')?.value ?? minute);
    second = Number(parts.find((p) => p.type === 'second')?.value ?? second);
    dateText = new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      day: '2-digit',
      month: 'short',
      weekday: 'short',
    }).format(date);
  } catch {
    // fallback to device local time
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  const elapsedTodaySec = hour * 3600 + minute * 60 + second;
  const msToMidnight = Math.max(0, (86400 - elapsedTodaySec) * 1000);
  return {
    timeText: `${pad(hour)}:${pad(minute)}:${pad(second)}`,
    dateText,
    hour,
    msToMidnight,
  };
}

export function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(rem)}`;
  return `${pad(mins)}:${pad(rem)}`;
}

// --- Real-Life Rotating Karadeniz Market Events (every 3 minutes) ---
export interface MarketEvent {
  id: string;
  title: string;
  detail: string;
  effectBadge: string;
  durationSec: number;
}

export const MARKET_EVENTS: MarketEvent[] = [
  {
    id: 'cay_surgunu',
    title: 'Rize Çay Sürgünü',
    detail: 'Doğu Karadeniz çay hasadı başladı, mülk ilgisi ve ziyaretçi trafiği arttı.',
    effectBadge: 'Rize · Yüksek Talep',
    durationSec: 180,
  },
  {
    id: 'trabzon_turizm',
    title: 'Trabzon Turizm Akını',
    detail: 'Uzungöl ve Sümela turları doldu, sahil şeridi canlandı.',
    effectBadge: 'Trabzon · +%15 Yoğunluk',
    durationSec: 180,
  },
  {
    id: 'findik_hasadi',
    title: 'Ordu–Giresun Fındık Borsası',
    detail: 'Rekolte açıklaması sonrası bahçe ve depo ticaretinde hareketlilik var.',
    effectBadge: 'Ordu/Giresun · Canlı Piyasa',
    durationSec: 180,
  },
  {
    id: 'imar_tesviki',
    title: 'Belediye İmar Teşviki',
    detail: 'Yeni ev ve otel yatırımlarına öncelikli ruhsat dönemi.',
    effectBadge: 'Hızlı İnşaat Dönemi',
    durationSec: 180,
  },
  {
    id: 'lodos_uyarisi',
    title: 'Sahil Lodos Uyarısı',
    detail: 'Fırtına sebebiyle limanlarda tedbirli operasyon ve sigorta takibi aktif.',
    effectBadge: 'İskele · Dikkat',
    durationSec: 180,
  },
];

export function getActiveMarketEvent(nowMs: number): {
  event: MarketEvent;
  remainingSec: number;
} {
  const slotMs = 180_000; // 3 minutes per event
  const totalSlots = MARKET_EVENTS.length;
  const idx = Math.floor(nowMs / slotMs) % totalSlots;
  const remainingSec = Math.ceil((slotMs - (nowMs % slotMs)) / 1000);
  return { event: MARKET_EVENTS[idx], remainingSec };
}

// --- Phase Timer Budgets (seconds) ---
export const PHASE_DURATION_SEC = {
  ROLL: 45,
  BUY_DECISION: 20,
  AUCTION: 15,
  CARD_REVEAL: 12,
  DEBT: 30,
  END_TURN: 35,
} as const;

// --- Timed Quests (Görevler) ---
export type QuestKind = 'daily' | 'sprint';
export type QuestMetric =
  | 'rolls'
  | 'doubles'
  | 'buys'
  | 'builds'
  | 'cards'
  | 'trades_or_auctions'
  | 'cash_peak';

export interface TimedQuest {
  id: string;
  kind: QuestKind;
  title: string;
  description: string;
  metric: QuestMetric;
  target: number;
  progress: number;
  rewardCash: number;
  expiresAtMs: number;
  claimed: boolean;
  expired: boolean;
}

const QUEST_STORAGE_KEY = 'karadeniz_monopoly_quests_v1';

function todayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export function createInitialQuests(nowMs: number): TimedQuest[] {
  const d = new Date(nowMs);
  const { msToMidnight } = getIstanbulClockText(d);
  const midnightMs = nowMs + msToMidnight;

  return [
    {
      id: `daily-buys-${todayKey(d)}`,
      kind: 'daily',
      title: 'Günün Emlak Yatırımcısı',
      description: 'Gün bitmeden 3 mülk veya ulaşım noktası satın al.',
      metric: 'buys',
      target: 3,
      progress: 0,
      rewardCash: 2500,
      expiresAtMs: midnightMs,
      claimed: false,
      expired: false,
    },
    {
      id: `daily-builds-${todayKey(d)}`,
      kind: 'daily',
      title: 'İlk Yapı Ruhsatı',
      description: 'Bugün en az 1 adet 3D ev veya otel kur.',
      metric: 'builds',
      target: 1,
      progress: 0,
      rewardCash: 1800,
      expiresAtMs: midnightMs,
      claimed: false,
      expired: false,
    },
    {
      id: `daily-cards-${todayKey(d)}`,
      kind: 'daily',
      title: 'Kader & Fırsat',
      description: 'Şans veya Kamu Fonu masasından 2 kart çek.',
      metric: 'cards',
      target: 2,
      progress: 0,
      rewardCash: 1200,
      expiresAtMs: midnightMs,
      claimed: false,
      expired: false,
    },
    {
      id: `daily-doubles-${todayKey(d)}`,
      kind: 'daily',
      title: 'Çift Zar Ustası',
      description: '2 kez çift zar atarak ekstra hamle hakkı kazan.',
      metric: 'doubles',
      target: 2,
      progress: 0,
      rewardCash: 1500,
      expiresAtMs: midnightMs,
      claimed: false,
      expired: false,
    },
    {
      id: `sprint-rolls-${nowMs}`,
      kind: 'sprint',
      title: 'Hızlı Tur Görevi',
      description: '3 dakika içinde 3 kez zar atıp tahtada ilerle.',
      metric: 'rolls',
      target: 3,
      progress: 0,
      rewardCash: 900,
      expiresAtMs: nowMs + 3 * 60_000,
      claimed: false,
      expired: false,
    },
    {
      id: `sprint-buy-${nowMs}`,
      kind: 'sprint',
      title: 'Acil Fırsat Avı',
      description: '4 dakika içinde 2 mülk satın alarak portföyünü büyüt.',
      metric: 'buys',
      target: 2,
      progress: 0,
      rewardCash: 1600,
      expiresAtMs: nowMs + 4 * 60_000,
      claimed: false,
      expired: false,
    },
    {
      id: `sprint-cash-${nowMs}`,
      kind: 'sprint',
      title: 'Kasa Hedefi',
      description: '5 dakika içinde kasanı 18.000 ₺ seviyesine ulaştır.',
      metric: 'cash_peak',
      target: 18000,
      progress: 0,
      rewardCash: 1500,
      expiresAtMs: nowMs + 5 * 60_000,
      claimed: false,
      expired: false,
    },
  ];
}

export function loadSavedQuests(nowMs: number): TimedQuest[] {
  try {
    const raw = localStorage.getItem(QUEST_STORAGE_KEY);
    if (!raw) return createInitialQuests(nowMs);
    const parsed = JSON.parse(raw) as { dayKey?: string; quests?: TimedQuest[] };
    const currentDay = todayKey(new Date(nowMs));
    if (!parsed || parsed.dayKey !== currentDay || !Array.isArray(parsed.quests)) {
      return createInitialQuests(nowMs);
    }
    return parsed.quests.map((q) => ({
      ...q,
      expired: !q.claimed && nowMs >= q.expiresAtMs && q.progress < q.target,
    }));
  } catch {
    return createInitialQuests(nowMs);
  }
}

export function saveQuests(quests: TimedQuest[], nowMs: number): void {
  try {
    localStorage.setItem(
      QUEST_STORAGE_KEY,
      JSON.stringify({ dayKey: todayKey(new Date(nowMs)), quests })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function spawnReplacementSprintQuest(nowMs: number, seed: number): TimedQuest {
  const templates: Array<Omit<TimedQuest, 'id' | 'progress' | 'expiresAtMs' | 'claimed' | 'expired'>> = [
    {
      kind: 'sprint',
      title: 'Seri Hamle',
      description: '3 dakika içinde 3 kez zar at.',
      metric: 'rolls',
      target: 3,
      rewardCash: 900,
    },
    {
      kind: 'sprint',
      title: 'Bölge Genişletme',
      description: '4 dakika içinde 1 yeni mülk satın al.',
      metric: 'buys',
      target: 1,
      rewardCash: 1100,
    },
    {
      kind: 'sprint',
      title: 'Müzayede veya Takas',
      description: '5 dakika içinde 1 açık artırma ya da takas tamamla.',
      metric: 'trades_or_auctions',
      target: 1,
      rewardCash: 1500,
    },
    {
      kind: 'sprint',
      title: 'Şanslı Eller',
      description: '4 dakika içinde 1 Şans veya Kamu Fonu kartı çek.',
      metric: 'cards',
      target: 1,
      rewardCash: 1000,
    },
  ];
  const tpl = templates[seed % templates.length];
  const mins = tpl.metric === 'rolls' ? 3 : tpl.metric === 'trades_or_auctions' ? 5 : 4;
  return {
    ...tpl,
    id: `sprint-${tpl.metric}-${nowMs}-${seed}`,
    progress: 0,
    expiresAtMs: nowMs + mins * 60_000,
    claimed: false,
    expired: false,
  };
}
