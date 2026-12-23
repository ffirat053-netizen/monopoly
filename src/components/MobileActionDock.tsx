import { formatMoney } from '../game/boardData';
import { Player, TurnPhase } from '../game/types';
import { DiceView } from './DiceView';
import { MonopolyHouseIcon } from './MonopolyShapes';
import { TokenIcon } from './TokenIcon';

interface MobileActionDockProps {
  currentPlayer: Player;
  phase: TurnPhase;
  dice: [number, number];
  diceRolling: boolean;
  canAct: boolean;
  lastRollWasDouble: boolean;
  waitingLabel?: string;
  pendingBuySquareName?: string;
  pendingBuyPrice?: number;
  canAffordPendingBuy?: boolean;
  pendingDebtAmount?: number;
  pendingDebtReason?: string;
  onRoll: () => void;
  onBuyProperty: () => void;
  onAuctionProperty: () => void;
  onEndTurn: () => void;
  onPayJail: () => void;
  onUseJailCard: () => void;
  onPayDebt: () => void;
  onDeclareBankruptcy: () => void;
  buildableSquareId?: number | null;
  buildableLabel?: string;
  onQuickBuild?: (squareId: number) => void;
}

export function MobileActionDock({
  currentPlayer,
  phase,
  dice,
  diceRolling,
  canAct,
  lastRollWasDouble,
  waitingLabel,
  pendingBuySquareName,
  pendingBuyPrice,
  canAffordPendingBuy,
  pendingDebtAmount,
  pendingDebtReason,
  onRoll,
  onBuyProperty,
  onAuctionProperty,
  onEndTurn,
  onPayJail,
  onUseJailCard,
  onPayDebt,
  onDeclareBankruptcy,
  buildableSquareId,
  buildableLabel,
  onQuickBuild,
}: MobileActionDockProps) {
  return (
    <div className="parlor-panel w-full max-w-[540px] lg:max-w-none mx-auto rounded-xl p-3 flex flex-col gap-2.5 text-[#f7f2e8]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <TokenIcon token={currentPlayer.token} color={currentPlayer.color} size={28} />
          <div className="min-w-0">
            <div className="text-[13.5px] font-bold truncate text-[#fcfaf5]">
              {currentPlayer.name}
            </div>
            <div className="text-[11px] text-[#bfd2c6] truncate">
              {currentPlayer.inJail
                ? `Kodes’te (${currentPlayer.jailTurns}/3)`
                : lastRollWasDouble && phase === 'ROLL'
                ? 'Çift Zar! Tekrar At'
                : waitingLabel || 'Sıra bu oyuncuda'}
            </div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[15px] font-bold font-mono tabular-nums text-[#f2dfb0]">
            {formatMoney(currentPlayer.cash)}
          </div>
          <div className="text-[10px] text-[#9eb5a7]">Kareye dokun: Tapu</div>
        </div>
      </div>

      {/* Live Recessed Dice Tray */}
      <div className="dice-tray-felt w-full rounded-lg py-2 flex items-center justify-center">
        <DiceView values={dice} rolling={diceRolling} size="md" />
      </div>

      {!canAct ? (
        <div className="text-center text-[12.5px] font-medium text-[#d2e0d7] py-2 bg-[#0a2319] rounded-lg border border-white/10">
          {waitingLabel || 'Sıradaki oyuncunun hamlesi bekleniyor…'}
        </div>
      ) : phase === 'ROLL' ? (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onRoll}
            disabled={diceRolling}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-b from-[#dfc06e] to-[#c1973c] hover:from-[#e9cd80] hover:to-[#cfa447] active:scale-[0.98] text-[#0c261b] font-extrabold text-[14.5px] border border-[#f8e6ad]/55 shadow-sm disabled:opacity-60 cursor-pointer"
          >
            {diceRolling ? 'Zarlar Atılıyor…' : lastRollWasDouble ? 'Çift Zar — Tekrar At' : 'Zar At'}
          </button>
          {currentPlayer.inJail && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPayJail}
                disabled={currentPlayer.cash < 500}
                className="flex-1 min-h-[40px] rounded-xl bg-[#1a4c36] hover:bg-[#236347] text-[#f4f1ea] text-[12.5px] font-semibold border border-[#c9a24b]/35 disabled:opacity-40 cursor-pointer"
              >
                500 ₺ Kefalet
              </button>
              {currentPlayer.jailFreeCards > 0 && (
                <button
                  type="button"
                  onClick={onUseJailCard}
                  className="flex-1 min-h-[40px] rounded-xl bg-[#1a4c36] hover:bg-[#236347] text-[#f4f1ea] text-[12.5px] font-semibold border border-[#c9a24b]/35 cursor-pointer"
                >
                  Çıkış Kartı ({currentPlayer.jailFreeCards})
                </button>
              )}
            </div>
          )}
        </div>
      ) : phase === 'BUY_DECISION' ? (
        <div className="flex flex-col gap-2">
          <div className="text-[13px] font-semibold text-[#f3e4bc] text-center">
            {pendingBuySquareName} ·{' '}
            <span className="font-mono tabular-nums">{formatMoney(pendingBuyPrice ?? 0)}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onBuyProperty}
              disabled={!canAffordPendingBuy}
              className="min-h-[44px] rounded-xl bg-gradient-to-b from-[#dfc06e] to-[#c1973c] hover:from-[#e9cd80] hover:to-[#cfa447] active:scale-[0.98] text-[#0c261b] font-bold text-[13.5px] disabled:opacity-40 cursor-pointer"
            >
              Satın Al
            </button>
            <button
              type="button"
              onClick={onAuctionProperty}
              className="min-h-[44px] rounded-xl bg-[#1a4c36] hover:bg-[#236347] text-[#f4f1ea] font-semibold text-[13.5px] border border-[#c9a24b]/40 cursor-pointer"
            >
              Açık Artırma
            </button>
          </div>
        </div>
      ) : phase === 'DEBT' ? (
        <div className="flex flex-col gap-2">
          <div className="text-[12.5px] font-semibold text-[#ffb9b5] text-center">
            Borç: <span className="font-mono tabular-nums">{formatMoney(pendingDebtAmount ?? 0)}</span> ({pendingDebtReason})
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onPayDebt}
              disabled={currentPlayer.cash < (pendingDebtAmount ?? 0)}
              className="min-h-[44px] rounded-xl bg-[#c9a24b] text-[#0c261b] font-bold text-[13.5px] disabled:opacity-40 cursor-pointer"
            >
              Borcu Öde
            </button>
            <button
              type="button"
              onClick={onDeclareBankruptcy}
              className="min-h-[44px] rounded-xl bg-[#8c2723] text-[#fff6f5] font-semibold text-[13.5px] cursor-pointer"
            >
              İflas Et
            </button>
          </div>
        </div>
      ) : phase === 'END_TURN' ? (
        <button
          type="button"
          onClick={onEndTurn}
          className="w-full min-h-[46px] rounded-xl bg-gradient-to-b from-[#dfc06e] to-[#c1973c] hover:from-[#e9cd80] hover:to-[#cfa447] active:scale-[0.98] text-[#0c261b] font-extrabold text-[14.5px] border border-[#f8e6ad]/55 cursor-pointer"
        >
          Turu Bitir
        </button>
      ) : (
        <div className="text-center text-[12px] text-[#d2e0d7] py-1.5">
          Devam etmek için açık pencereyi tamamlayın.
        </div>
      )}

      {canAct && buildableSquareId !== null && buildableSquareId !== undefined && onQuickBuild && (phase === 'ROLL' || phase === 'END_TURN') && (
        <button
          type="button"
          onClick={() => onQuickBuild(buildableSquareId)}
          className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#167d44] hover:bg-[#1a9451] text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 border border-[#49c983]/35 shadow-sm cursor-pointer whitespace-nowrap"
        >
          <MonopolyHouseIcon size={11} />
          <span>{buildableLabel || 'Ev / Otel Kur'}</span>
        </button>
      )}
    </div>
  );
}
