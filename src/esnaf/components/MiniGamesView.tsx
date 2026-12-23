import { useState } from 'react';
import { ArrowLeft, Coins, Dice5, RotateCw } from 'lucide-react';
import { formatTL } from '../storage';
import { EsnafAppId, EsnafState } from '../types';

interface MiniGamesViewProps {
  appId: Extract<EsnafAppId, 'yazi_tura' | 'zar_tahmini' | 'carkifelek'>;
  state: EsnafState;
  onBack: () => void;
  onCashChange: (delta: number, reason: string) => void;
  onOpenMonopoly: () => void;
}

export function MiniGamesView({
  appId,
  state,
  onBack,
  onCashChange,
  onOpenMonopoly,
}: MiniGamesViewProps) {
  const [bet, setBet] = useState(5000);
  const [result, setResult] = useState<string | null>(null);
  const [diceVal, setDiceVal] = useState<number>(6);
  const luckyMult = state.upgrades.includes('lucky_dice') ? 1.15 : 1;

  const flipCoin = (choice: 'yazi' | 'tura') => {
    if (state.cash < bet) return;
    const outcome: 'yazi' | 'tura' = Math.random() < 0.5 ? 'yazi' : 'tura';
    if (outcome === choice) {
      const win = Math.round(bet * luckyMult);
      onCashChange(win, `Yazı Tura (${outcome.toUpperCase()})`);
      setResult(`Kazandın! Gelen: ${outcome === 'yazi' ? 'Yazı' : 'Tura'} (+${formatTL(win)})`);
    } else {
      onCashChange(-bet, 'Yazı Tura');
      setResult(`Kaybettin! Gelen: ${outcome === 'yazi' ? 'Yazı' : 'Tura'} (-${formatTL(bet)})`);
    }
  };

  const rollGuess = (guess: 'low' | 'high') => {
    if (state.cash < bet) return;
    const roll = 1 + Math.floor(Math.random() * 6);
    setDiceVal(roll);
    const won = (guess === 'low' && roll <= 3) || (guess === 'high' && roll >= 4);
    if (won) {
      const win = Math.round(bet * luckyMult);
      onCashChange(win, `Zar Oyunu (${roll})`);
      setResult(`Kazandın! Gelen Zar: ${roll} (+${formatTL(win)})`);
    } else {
      onCashChange(-bet, `Zar Oyunu (${roll})`);
      setResult(`Kaybettin! Gelen Zar: ${roll} (-${formatTL(bet)})`);
    }
  };

  const spinWheel = () => {
    const prizes = [5000, 12000, 25000, 40000, 15000, 75000];
    const pick = prizes[Math.floor(Math.random() * prizes.length)];
    const win = Math.round(pick * luckyMult);
    onCashChange(win, 'Şans Çarkı');
    setResult(`Çarktan ${formatTL(win)} çıktı!`);
  };

  const title =
    appId === 'yazi_tura' ? 'Yazı Tura' : appId === 'zar_tahmini' ? 'Zar Oyunu' : 'Şans Çarkı';

  return (
    <div className="min-h-[100dvh] pb-14">
      <header className="sticky top-0 z-30 es-header-blur safe-header">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2 py-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-xl es-card flex items-center justify-center cursor-pointer"
              aria-label="Geri"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-[16px] font-bold">{title}</h1>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-[var(--es-emerald-soft)] border border-[#0D9972]/30 text-[12px] font-bold font-mono text-[var(--es-emerald)]">
            {formatTL(state.cash)}
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-3 sm:px-5 pt-4 space-y-4 es-fade-up">
        {/* Prominent Monopoly banner inside games */}
        <button
          type="button"
          onClick={onOpenMonopoly}
          className="w-full rounded-3xl bg-gradient-to-r from-[#0D9972] to-[#0B6F54] p-4 flex items-center justify-between gap-3 text-left text-white shadow-lg cursor-pointer"
        >
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
              Ana Turnuva
            </div>
            <div className="text-[18px] font-extrabold">Karadeniz Monopoly</div>
            <div className="text-[12px] opacity-90">
              Arkadaşlarınla online oyna ve +50.000 ₺ ödül kazan
            </div>
          </div>
          <span className="px-3.5 py-2 rounded-xl bg-[#D5AD63] text-[#101B2D] text-[12px] font-extrabold shrink-0">
            Aç →
          </span>
        </button>

        <div className="es-card-gold rounded-3xl p-5 space-y-4 text-center">
          {appId !== 'carkifelek' && (
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {[2500, 5000, 10000, 25000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setBet(v)}
                  className={`px-3 py-1.5 rounded-xl text-[12px] font-mono font-bold cursor-pointer ${
                    bet === v
                      ? 'bg-[#D5AD63] text-[#101B2D]'
                      : 'bg-[var(--es-surface-2)] text-[var(--es-muted)]'
                  }`}
                >
                  {formatTL(v)}
                </button>
              ))}
            </div>
          )}

          {appId === 'yazi_tura' && (
            <>
              <Coins className="w-16 h-16 mx-auto text-[#D5AD63]" />
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => flipCoin('yazi')} className="min-h-[48px] rounded-xl bg-[#0D9972] text-white font-bold cursor-pointer">
                  Yazı
                </button>
                <button type="button" onClick={() => flipCoin('tura')} className="min-h-[48px] rounded-xl bg-[#D5AD63] text-[#101B2D] font-bold cursor-pointer">
                  Tura
                </button>
              </div>
            </>
          )}

          {appId === 'zar_tahmini' && (
            <>
              <div className="w-20 h-20 mx-auto rounded-2xl bg-[var(--es-surface-2)] border-2 border-[#D5AD63] flex items-center justify-center text-[32px] font-black font-mono">
                {diceVal}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => rollGuess('low')} className="min-h-[48px] rounded-xl bg-[#2563EB] text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <Dice5 className="w-4 h-4" /> Küçük (1–3)
                </button>
                <button type="button" onClick={() => rollGuess('high')} className="min-h-[48px] rounded-xl bg-[#0D9972] text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <Dice5 className="w-4 h-4" /> Büyük (4–6)
                </button>
              </div>
            </>
          )}

          {appId === 'carkifelek' && (
            <>
              <RotateCw className="w-16 h-16 mx-auto text-[#D5AD63]" />
              <button type="button" onClick={spinWheel} className="w-full min-h-[48px] rounded-xl bg-[#D5AD63] text-[#101B2D] font-extrabold cursor-pointer">
                Çarkı Çevir!
              </button>
            </>
          )}

          {result && (
            <div className="rounded-xl bg-[var(--es-surface-2)] border border-[var(--es-border)] px-4 py-3 text-[13.5px] font-bold">
              {result}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
