// Timed Quests & Real-Life Market Modal for Karadeniz Monopoly 3D.
// Displays live countdowns, daily quests (until midnight), sprint quests (3-5 min),
// claimable cash rewards, and the current real-life market event.

import { Clock, Gift, RefreshCw, Target, X } from 'lucide-react';
import { formatMoney } from '../game/boardData';
import {
  formatCountdown,
  type DayPhaseInfo,
  type MarketEvent,
  type TimedQuest,
} from '../game/realLife';

interface QuestsModalProps {
  nowMs: number;
  clockText: string;
  dateText: string;
  seasonLabel: string;
  seasonAtmosphere: string;
  phaseInfo: DayPhaseInfo;
  marketEvent: MarketEvent;
  marketRemainingSec: number;
  quests: TimedQuest[];
  onClaimQuest: (questId: string) => void;
  onRefreshSprintQuests: () => void;
  onClose: () => void;
}

export function QuestsModal({
  nowMs,
  clockText,
  dateText,
  seasonLabel,
  seasonAtmosphere,
  phaseInfo,
  marketEvent,
  marketRemainingSec,
  quests,
  onClaimQuest,
  onRefreshSprintQuests,
  onClose,
}: QuestsModalProps) {
  const daily = quests.filter((q) => q.kind === 'daily');
  const sprints = quests.filter((q) => q.kind === 'sprint');

  const renderQuestRow = (q: TimedQuest) => {
    const remainingSec = Math.max(0, Math.ceil((q.expiresAtMs - nowMs) / 1000));
    const done = q.progress >= q.target;
    const expired = !q.claimed && !done && remainingSec <= 0;
    const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));

    return (
      <div
        key={q.id}
        className={`rounded-lg border p-3 transition-colors ${
          done && !q.claimed
            ? 'bg-[#1a432d] border-[#e6c97c]/65'
            : q.claimed
            ? 'bg-[#14291e]/70 border-[#cde6d0]/15 opacity-75'
            : expired
            ? 'bg-[#2c1918]/70 border-[#e06a64]/35 opacity-75'
            : 'bg-[#14291e] border-[#cde6d0]/18'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h4 className="text-[13.5px] font-bold text-[#fcfaf5] leading-snug">{q.title}</h4>
            <p className="text-[11.5px] text-[#cde6d0]/80 mt-0.5">{q.description}</p>
            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-[#e6c97c] tabular-nums">
              <span>Ödül: {formatMoney(q.rewardCash)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#cde6d0]/85">
                <Clock className="w-3 h-3" />
                {q.claimed
                  ? 'Alındı'
                  : done
                  ? 'Tamamlandı'
                  : expired
                  ? 'Süre doldu'
                  : `Kalan: ${formatCountdown(remainingSec)}`}
              </span>
            </div>
          </div>

          <div className="shrink-0">
            {done && !q.claimed ? (
              <button
                type="button"
                onClick={() => onClaimQuest(q.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#e6c97c] hover:bg-[#f2da95] text-[#0c261b] text-[11.5px] font-bold cursor-pointer whitespace-nowrap"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Ödülü Al</span>
              </button>
            ) : (
              <span className="text-[11.5px] font-mono font-bold text-[#cde6d0]/85 tabular-nums whitespace-nowrap">
                {Math.min(q.progress, q.target).toLocaleString('tr-TR')} /{' '}
                {q.target.toLocaleString('tr-TR')}
              </span>
            )}
          </div>
        </div>

        <div className="mt-2 h-1.5 w-full rounded-full bg-black/35 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              done ? 'bg-[#e6c97c]' : expired ? 'bg-[#c45b54]' : 'bg-[#34b375]'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/72">
      <div className="animate-modal-settle w-full max-w-[640px] max-h-[88dvh] flex flex-col rounded-xl parlor-panel overflow-hidden text-[#f7f2e8]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#d1ab58]/25">
          <div className="flex items-center gap-2 min-w-0">
            <Target className="w-4.5 h-4.5 text-[#e6c97c] shrink-0" />
            <h2
              className="text-[17px] font-bold tracking-tight truncate"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Süreli Görevler ve Gerçek Zaman
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#2a2118] hover:bg-[#3b2e21] flex items-center justify-center cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-4 h-4 text-[#f7f2e8]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Live Real-World Context + Active Rotating Market Event */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-lg bg-[#14291e] border border-[#cde6d0]/18 p-3">
              <div className="text-[11px] font-semibold text-[#e6c97c]">Gerçek Zaman (İstanbul)</div>
              <div className="text-[18px] font-mono font-bold text-white tabular-nums mt-0.5">
                {clockText}
              </div>
              <div className="text-[11.5px] text-[#cde6d0]/80 mt-0.5">
                {dateText} · {seasonLabel} ({seasonAtmosphere})
              </div>
              <div className="text-[11px] font-semibold text-[#9cf0be] mt-1.5">
                {phaseInfo.label} · {phaseInfo.shortBonus}
              </div>
            </div>

            <div className="rounded-lg bg-[#1f2920] border border-[#e6c97c]/30 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#e6c97c]">Aktif Piyasa Olayı</span>
                <span className="text-[11px] font-mono font-bold text-[#f7df9d] tabular-nums">
                  {formatCountdown(marketRemainingSec)}
                </span>
              </div>
              <div className="text-[14px] font-bold text-white mt-0.5">{marketEvent.title}</div>
              <p className="text-[11.5px] text-[#e5dcc9]/80 mt-0.5 leading-snug">
                {marketEvent.detail}
              </p>
              <div className="text-[11px] font-semibold text-[#ffd18a] mt-1.5">
                {marketEvent.effectBadge}
              </div>
            </div>
          </div>

          {/* Sprint Quests (3-5 min) */}
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-bold text-[#f5dfb0]">
                Süreli Hızlı Görevler (3–5 dk)
              </h3>
              <button
                type="button"
                onClick={onRefreshSprintQuests}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#274a38] hover:bg-[#336049] border border-[#cde6d0]/20 text-[11px] font-semibold text-[#f7f2e8] cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Yenile</span>
              </button>
            </div>
            <div className="space-y-2">{sprints.map(renderQuestRow)}</div>
          </section>

          {/* Daily Quests (until midnight) */}
          <section className="space-y-2">
            <h3 className="text-[13px] font-bold text-[#f5dfb0]">
              Günlük Görevler (Gece yarısına kadar)
            </h3>
            <div className="space-y-2">{daily.map(renderQuestRow)}</div>
          </section>
        </div>
      </div>
    </div>
  );
}
