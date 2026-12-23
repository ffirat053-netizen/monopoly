import { BookOpen, Clock, History, RotateCcw, Trophy, X } from 'lucide-react';
import { formatMoney } from '../game/boardData';
import { getPlayerNetWorth, getSquare } from '../game/rules';
import { GameCard, LogEntry, Player, PropertyState } from '../game/types';
import { ChanceQuestionGlyph, CommunityChestGlyph } from './MonopolyShapes';
import { TokenIcon } from './TokenIcon';

export function CardRevealModal({
  card,
  playerName,
  canContinue,
  onContinue,
}: {
  card: GameCard;
  playerName: string;
  canContinue: boolean;
  onContinue: () => void;
}) {
  const isChance = card.deck === 'CHANCE';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 backdrop-blur-[2px] p-4">
      <div
        className={`w-full max-w-[372px] rounded-xl p-2 border-2 shadow-[0_28px_60px_rgba(0,0,0,0.55)] animate-card-reveal ${
          isChance
            ? 'bg-gradient-to-br from-[#ffebd1] to-[#f8cf99] border-[#963b0b] text-[#3a1c06]'
            : 'bg-gradient-to-br from-[#eef7ff] to-[#cce4f7] border-[#134770] text-[#0c2840]'
        }`}
      >
        <div
          className={`border-[1.5px] rounded-lg overflow-hidden ${
            isChance ? 'border-[#b54d12]/70' : 'border-[#1d5e8e]/70'
          }`}
        >
          <div
            className={`px-5 py-3 flex items-center justify-center gap-2 text-white font-black tracking-[0.16em] text-[12.5px] ${
              isChance ? 'bg-[#c95314]' : 'bg-[#1a5d8f]'
            }`}
          >
            <span>{isChance ? 'ŞANS' : 'KAMU FONU'}</span>
          </div>
          <div className="p-5 text-center flex flex-col items-center gap-2.5">
            {isChance ? (
              <ChanceQuestionGlyph color="#d9531e" shadowColor="#6b2207" className="w-11 h-13 my-0.5" />
            ) : (
              <CommunityChestGlyph className="w-14 h-12 my-0.5" />
            )}
            <div className="text-[11px] font-semibold opacity-75">{playerName} çekti</div>
            <h3 className="text-[22px] font-bold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
              {card.title}
            </h3>
            <p className="text-[14px] leading-relaxed max-w-[290px]">{card.text}</p>
            {canContinue ? (
              <button
                type="button"
                onClick={onContinue}
                className={`mt-2 w-full min-h-[44px] rounded-lg text-white font-bold text-[13.5px] shadow-md cursor-pointer ${
                  isChance ? 'bg-[#b34910] hover:bg-[#cc5616]' : 'bg-[#154d77] hover:bg-[#1a5d8f]'
                }`}
              >
                Uygula ve Devam Et
              </button>
            ) : (
              <div className="mt-2 text-[12px] opacity-80">Kart uygulanıyor…</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function RulesModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4" onClick={onClose}>
      <div
        className="w-full max-w-[520px] max-h-[85vh] overflow-y-auto rounded-xl bg-[#f7f3e7] text-[#17261e] border border-[#c9a24b]/60 shadow-2xl animate-modal-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#123827] text-[#fcfaf5] flex items-center justify-between sticky top-0">
          <div className="inline-flex items-center gap-2 font-bold text-[16px]" style={{ fontFamily: 'var(--font-display)' }}>
            <BookOpen className="w-4 h-4 text-[#c9a24b]" />
            <span>Karadeniz Monopoly Kuralları</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-3.5 text-[13.5px] leading-relaxed text-[#25372d]">
          <p>
            <strong>Amaç:</strong> Abant Yolu’ndan Uzungöl Bulvarı’na kadar Karadeniz’in 40 karelik tahtasında cadde, yayla, iskele ve idareleri toplayıp rakiplerinizi iflas ettiren son oyuncu olmak.
          </p>
          <p>
            <strong>Zar ve Çift Zar:</strong> Başlangıç bakiyesi <strong>15.000 ₺</strong>’dir. Çift zar atan tekrar atma hakkı kazanır; ancak üst üste <strong>3 kez çift</strong> atan doğrudan <strong>KODES</strong> karesine gider.
          </p>
          <p>
            <strong>Başlangıç & Ücretsiz Otopark:</strong> BAŞLANGIÇ karesinden her geçişte <strong>+2.000 ₺</strong> maaş alırsınız. Havuz kuralı açıksa ödenen vergiler Ücretsiz Otopark’ta birikir.
          </p>
          <p>
            <strong>Ev & Otel:</strong> Aynı renk grubunun tüm tapularına sahip olduğunuzda kira iki katına çıkar ve eşit inşa kuralına göre 1–4 <strong>Ev</strong> ile ardından <strong>Otel</strong> kurabilirsiniz. Tapularım sekmesinden veya ilgili kareye dokunarak hemen inşa edebilirsiniz.
          </p>
          <p>
            <strong>Takas & Kısıtlama:</strong> Dilediğiniz zaman para ve mülk içeren takas teklifi gönderebilirsiniz. Üzerinde Ev / Otel bulunan renk grubundaki mülkler takas ve ipotek edilemez.
          </p>
          <p>
            <strong>KODES, İpotek & İflas:</strong> Kodes’ten çıkmak için çift zar atabilir, <strong>500 ₺</strong> kefalet ödeyebilir veya çıkış kartı kullanabilirsiniz. Borcunuzu ödeyemezseniz iflas edersiniz.
          </p>
        </div>
      </div>
    </div>
  );
}

export function LogModal({ logs, onClose }: { logs: LogEntry[]; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4" onClick={onClose}>
      <div
        className="w-full max-w-[460px] max-h-[82vh] flex flex-col rounded-xl bg-[#f7f3e7] text-[#17261e] border border-[#c9a24b]/60 shadow-2xl overflow-hidden animate-modal-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#123827] text-[#fcfaf5] flex items-center justify-between shrink-0">
          <div className="inline-flex items-center gap-2 font-bold text-[16px]" style={{ fontFamily: 'var(--font-display)' }}>
            <History className="w-4 h-4 text-[#c9a24b]" />
            <span>Oyun Günlüğü</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 overflow-y-auto divide-y divide-[#2f4b3b]/12 text-[12.5px]">
          {logs.length === 0 ? (
            <p className="text-center text-[#5c6b62] py-6">Henüz hareket yok.</p>
          ) : (
            [...logs].reverse().map((item) => (
              <div key={item.id} className="py-2 flex items-start gap-2.5">
                <span className="font-mono tabular-nums text-[10.5px] text-[#5e7066] shrink-0 pt-[2px]">
                  T{item.turn}
                </span>
                <span
                  className="w-2 h-2 rounded-full mt-[6px] shrink-0"
                  style={{ backgroundColor: item.playerColor ?? '#2f5c44' }}
                />
                <span className="text-[#1b2c22] leading-snug">{item.text}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    return `${hrs} sa ${mins % 60} dk`;
  }
  return `${mins} dk ${secs} sn`;
}

export function GameOverModal({
  players,
  winnerId,
  properties,
  durationMs,
  canRematch,
  onRematch,
  onExit,
}: {
  players: Player[];
  winnerId: number | null;
  properties: Record<string, PropertyState>;
  durationMs: number;
  canRematch: boolean;
  onRematch: () => void;
  onExit: () => void;
}) {
  const sorted = [...players].sort((a, b) => {
    if (a.id === winnerId) return -1;
    if (b.id === winnerId) return 1;
    return getPlayerNetWorth(b, properties) - getPlayerNetWorth(a, properties);
  });
  const winner = players.find((p) => p.id === winnerId) ?? sorted[0];

  const getBreakdown = (p: Player) => {
    let assets = 0;
    let mortgages = 0;
    for (const [idStr, prop] of Object.entries(properties)) {
      if (prop.ownerId !== p.id) continue;
      const sq = getSquare(Number(idStr));
      assets += sq.price ?? 0;
      if (prop.houses > 0 && sq.houseCost) assets += prop.houses * sq.houseCost;
      if (prop.mortgaged) mortgages += sq.mortgage ?? 0;
    }
    return {
      cash: p.cash,
      assets,
      mortgages,
      net: p.cash + assets - mortgages,
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[3px] p-4">
      <div className="w-full max-w-[500px] max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#f7f3e7] text-[#17261e] border-2 border-[#c9a24b] shadow-2xl animate-modal-settle">
        <div className="px-6 py-6 bg-gradient-to-br from-[#1d150e] via-[#17281e] to-[#0f1f16] text-[#fcfaf5] text-center flex flex-col items-center gap-2 border-b border-[#c9a24b]/40">
          <Trophy className="w-10 h-10 text-[#e6c068]" strokeWidth={1.7} />
          <div className="text-[11px] tracking-[0.18em] text-[#d5e0d9] font-semibold">
            OYUN TAMAMLANDI
          </div>
          <h2 className="text-[28px] font-bold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
            {winner?.name} Kazandı!
          </h2>
          <div className="inline-flex items-center gap-1.5 text-[12px] text-[#cfdcd4] tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            <span>Toplam Süre: {formatDuration(durationMs)}</span>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-3">
          <div className="space-y-2">
            {sorted.map((p, idx) => {
              const bd = getBreakdown(p);
              return (
                <div
                  key={p.id}
                  className={`rounded-lg p-3 border ${
                    idx === 0
                      ? 'bg-[#efe6cc] border-[#c9a24b]/60'
                      : 'bg-[#ebe6d8] border-[#2f4b3b]/15'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-[12px] text-[#4c5e53] w-5">
                        #{idx + 1}
                      </span>
                      <TokenIcon token={p.token} color={p.color} size={24} />
                      <span className="font-bold text-[14px]">{p.name}</span>
                    </div>
                    <span className="font-mono tabular-nums font-bold text-[15px] text-[#113122]">
                      {formatMoney(bd.net)}
                    </span>
                  </div>
                  <div className="mt-1.5 pl-7 text-[11px] text-[#4d5e54] flex flex-wrap gap-x-2.5 tabular-nums">
                    <span>Nakit: {formatMoney(bd.cash)}</span>
                    <span>·</span>
                    <span>Mülk/Bina: {formatMoney(bd.assets)}</span>
                    {bd.mortgages > 0 && (
                      <>
                        <span>·</span>
                        <span>İpotek: -{formatMoney(bd.mortgages)}</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-2.5 pt-2">
            {canRematch ? (
              <button
                type="button"
                onClick={onRematch}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#c9a24b] hover:bg-[#d8b461] text-[#0c261b] font-bold text-[14px] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rövanş Başlat</span>
              </button>
            ) : (
              <div className="flex-1 flex items-center justify-center text-[12px] text-[#506157] font-medium">
                Ev sahibinin rövanşı başlatması bekleniyor…
              </div>
            )}
            <button
              type="button"
              onClick={onExit}
              className="px-4 min-h-[44px] rounded-lg bg-[#ded7c4] hover:bg-[#d2c9b3] text-[#1f3026] font-semibold text-[13px] cursor-pointer"
            >
              Lobiye Dön
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
