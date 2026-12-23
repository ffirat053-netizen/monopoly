import { Coffee } from 'lucide-react';
import { BOARD_SQUARES, formatMoney } from '../game/boardData';
import { LogEntry, Player, PropertyState, TurnPhase } from '../game/types';
import { BoardSquare } from './BoardSquare';
import { ChanceQuestionGlyph, CommunityChestGlyph } from './MonopolyShapes';

interface BoardViewProps {
  properties: Record<string, PropertyState>;
  players: Player[];
  currentPlayer: Player;
  dice: [number, number];
  diceRolling: boolean;
  phase: TurnPhase;
  freeParkingPot: number;
  houseRulesFreeParking: boolean;
  lastLog?: LogEntry;
  canAct: boolean;
  waitingLabel?: string;
  pendingBuySquareName?: string;
  pendingBuyPrice?: number;
  canAffordPendingBuy?: boolean;
  pendingDebtAmount?: number;
  pendingDebtReason?: string;
  onSelectSquare: (squareId: number) => void;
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
  lastRollWasDouble: boolean;
}

function getGridPlacement(id: number): {
  row: number;
  col: number;
  side: 'bottom' | 'left' | 'top' | 'right' | 'corner';
} {
  if (id === 0) return { row: 11, col: 11, side: 'corner' };
  if (id > 0 && id < 10) return { row: 11, col: 11 - id, side: 'bottom' };
  if (id === 10) return { row: 11, col: 1, side: 'corner' };
  if (id > 10 && id < 20) return { row: 11 - (id - 10), col: 1, side: 'left' };
  if (id === 20) return { row: 1, col: 1, side: 'corner' };
  if (id > 20 && id < 30) return { row: 1, col: 1 + (id - 20), side: 'top' };
  if (id === 30) return { row: 1, col: 11, side: 'corner' };
  return { row: 1 + (id - 30), col: 11, side: 'right' };
}

export function BoardView({
  properties,
  players,
  currentPlayer,
  freeParkingPot,
  houseRulesFreeParking,
  lastLog,
  onSelectSquare,
}: BoardViewProps) {
  const playerById = new Map(players.map((p) => [p.id, p]));

  return (
    <div className="game-board-frame relative rounded-[4px] p-[4px] sm:p-[6px] bg-[#111111] shadow-[0_24px_56px_rgba(0,0,0,0.52)] border-2 border-[#111111] w-full aspect-square mx-auto">
      <div className="monopoly-board-grid w-full h-full overflow-hidden bg-[#111111] relative">
        {BOARD_SQUARES.map((sq) => {
          const { row, col, side } = getGridPlacement(sq.id);
          const prop = properties[String(sq.id)];
          const owner =
            prop?.ownerId !== null && prop?.ownerId !== undefined
              ? playerById.get(prop.ownerId)
              : undefined;
          const playersHere = players.filter((p) => !p.bankrupt && p.position === sq.id);
          const isActiveTarget = !currentPlayer.bankrupt && currentPlayer.position === sq.id;

          return (
            <div
              key={sq.id}
              style={{ gridRow: row, gridColumn: col }}
              className="w-full h-full min-w-0 min-h-0"
            >
              <BoardSquare
                square={sq}
                property={prop}
                owner={owner}
                playersHere={playersHere}
                side={side}
                isActiveTarget={isActiveTarget}
                onSelect={onSelectSquare}
              />
            </div>
          );
        })}

        {/* Classic Pale Mint-Green Monopoly Center Surface (Faithful to Reference Board) */}
        <div
          style={{ gridRow: '2 / 11', gridColumn: '2 / 11' }}
          className="relative flex items-center justify-center bg-[#cde6d0] border border-[#111111] overflow-hidden select-none"
        >
          {/* Top-Left Diagonal KAMU FONU Card Slot */}
          <div className="absolute top-[11%] left-[7%] -rotate-45 flex flex-col items-center pointer-events-none">
            <div className="p-[4px] sm:p-[7px] border-2 border-dotted border-[#111111] bg-[#cde6d0]">
              <div className="w-[74px] h-[48px] sm:w-[132px] sm:h-[82px] lg:w-[152px] lg:h-[94px] classic-card-slot-blue flex flex-col items-center justify-center gap-0.5 sm:gap-1 px-1">
                <CommunityChestGlyph className="w-7 h-6 sm:w-12 sm:h-10 lg:w-14 lg:h-11" />
                <span className="text-[5.8px] sm:text-[9px] lg:text-[10px] font-black tracking-[0.06em] text-white drop-shadow-[0_1px_0_rgba(0,0,0,0.65)] leading-none text-center">
                  KAMU FONU
                </span>
              </div>
            </div>
          </div>

          {/* Bottom-Right Diagonal ŞANS Card Slot */}
          <div className="absolute bottom-[11%] right-[7%] -rotate-45 flex flex-col items-center pointer-events-none">
            <div className="p-[4px] sm:p-[7px] border-2 border-dotted border-[#111111] bg-[#cde6d0]">
              <div className="w-[74px] h-[48px] sm:w-[132px] sm:h-[82px] lg:w-[152px] lg:h-[94px] classic-card-slot-orange flex flex-col items-center justify-center gap-0.5 px-1">
                <ChanceQuestionGlyph
                  color="#ffffff"
                  shadowColor="#8a4300"
                  className="w-6 h-7 sm:w-10 sm:h-11 lg:w-12 lg:h-14"
                />
                <span className="text-[5.8px] sm:text-[9px] lg:text-[10px] font-black tracking-[0.14em] text-white drop-shadow-[0_1px_0_rgba(0,0,0,0.55)] leading-none text-center">
                  ŞANS
                </span>
              </div>
            </div>
          </div>

          {/* Center Sweeping -45° Classic Red MONOPOLY Banner */}
          <div className="relative z-10 -rotate-45 flex flex-col items-center pointer-events-none">
            <div className="text-[6px] sm:text-[10.5px] lg:text-[12px] font-extrabold tracking-[0.06em] text-[#111111] mb-1 whitespace-nowrap">
              ■ Karadeniz Emlak ve Ticaret Oyunu ■
            </div>
            <div className="classic-monopoly-banner px-4 py-1.5 sm:px-9 sm:py-2.5 lg:px-12 lg:py-3 flex flex-col items-center">
              <span className="text-[6px] sm:text-[9.5px] lg:text-[10.5px] font-black tracking-[0.34em] text-[#fef200] leading-none mb-0.5 drop-shadow-[0_1px_0_rgba(0,0,0,0.6)]">
                KARADENİZ
              </span>
              <h1
                className="text-[22px] sm:text-[42px] lg:text-[52px] font-black tracking-[0.06em] leading-none text-white"
                style={{
                  fontFamily: 'var(--font-sans)',
                  textShadow:
                    '0 2px 0 #111111, 2px 3px 0 #111111, -1px -1px 0 #111111, 1px -1px 0 #111111, -1px 1px 0 #111111',
                }}
              >
                MONOPOLY
              </h1>
            </div>
          </div>

          {/* Optional Free Parking Pot badge tucked cleanly in top-right mint space */}
          {houseRulesFreeParking && (
            <div className="absolute top-2 right-2 sm:top-3 sm:right-3 inline-flex items-center gap-1 text-[8.5px] sm:text-[10.5px] font-extrabold text-[#111111] tabular-nums bg-white/90 border border-[#111111] px-2 py-0.5 shadow-sm">
              <Coffee className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#ed1b24]" />
              <span>{formatMoney(freeParkingPot)}</span>
            </div>
          )}

          {/* Crisp minimal last-move ticker tucked at bottom-left corner */}
          {lastLog && (
            <div className="absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5 max-w-[60%] z-10 pointer-events-none">
              <p className="text-[8px] sm:text-[10.5px] font-semibold text-[#111111] bg-white/90 border border-[#111111]/80 px-2 py-0.5 truncate shadow-sm">
                {lastLog.text}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
