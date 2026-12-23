import { ArrowLeftRight, Lock, Skull } from 'lucide-react';
import { COLOR_GROUP_META, formatMoney } from '../game/boardData';
import { getPlayerNetWorth, getPlayerProperties, getSquare } from '../game/rules';
import { Player, PropertyState } from '../game/types';
import { MonopolyHotelIcon, MonopolyHouseIcon } from './MonopolyShapes';
import { TokenIcon } from './TokenIcon';

interface PlayerPanelProps {
  players: Player[];
  currentPlayerIndex: number;
  properties: Record<string, PropertyState>;
  myPlayerId: number | null;
  canOpenTrade: boolean;
  onSelectSquare: (squareId: number) => void;
  onOpenTrade: () => void;
}

export function PlayerPanel({
  players,
  currentPlayerIndex,
  properties,
  myPlayerId,
  canOpenTrade,
  onSelectSquare,
  onOpenTrade,
}: PlayerPanelProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-[12px] font-semibold tracking-wide text-[#c8d8ce]">Oyuncular</h2>
        {canOpenTrade && (
          <button
            type="button"
            onClick={onOpenTrade}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#e6c97c] hover:text-[#f5dfa1] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Takas Öner</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
        {players.map((p, idx) => {
          const isTurn = idx === currentPlayerIndex && !p.bankrupt;
          const isMe = myPlayerId === p.id;
          const ownedIds = getPlayerProperties(p.id, properties);
          const netWorth = getPlayerNetWorth(p, properties);

          return (
            <div
              key={p.id}
              className={`rounded-xl p-3 transition-colors border ${
                p.bankrupt
                  ? 'bg-[#10291e]/60 border-white/10 opacity-60'
                  : isTurn
                  ? 'bg-[#174632] border-[#c9a24b]/80 shadow-[0_6px_18px_rgba(0,0,0,0.22)]'
                  : 'bg-[#113526] border-white/12'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <TokenIcon token={p.token} color={p.color} size={28} />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#f7f4ec] truncate">
                      {p.name}
                    </div>
                    <div className="text-[11px] text-[#aec2b6] flex items-center gap-1.5">
                      <span>{p.isAI ? 'Bilgisayar' : isMe ? 'Sen' : 'Oyuncu'}</span>
                      {p.inJail && !p.bankrupt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-[#f0bf67] font-medium">
                            <Lock className="w-3 h-3" /> Kodes’te
                          </span>
                        </>
                      )}
                      {p.bankrupt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-[#f29590] font-medium">
                            <Skull className="w-3 h-3" /> İflas
                          </span>
                        </>
                      )}
                      {isTurn && !p.inJail && !p.bankrupt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#e7c979] font-semibold">Sıra onda</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[15px] font-bold font-mono tabular-nums text-[#fcfaf5]">
                    {formatMoney(p.cash)}
                  </div>
                  <div className="text-[10.5px] font-mono tabular-nums text-[#a8bfb1]">
                    Servet: {formatMoney(netWorth)}
                  </div>
                </div>
              </div>

              {/* Owned Property Swatches */}
              {ownedIds.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-white/10 flex flex-wrap gap-1.5">
                  {ownedIds.map((sqId) => {
                    const sq = getSquare(sqId);
                    const prop = properties[String(sqId)];
                    const bg = sq.colorGroup
                      ? COLOR_GROUP_META[sq.colorGroup].hex
                      : sq.type === 'STATION'
                      ? '#334e44'
                      : '#5c6b3a';
                    return (
                      <button
                        key={sqId}
                        type="button"
                        onClick={() => onSelectSquare(sqId)}
                        title={`${sq.name}${prop?.mortgaged ? ' (İpotekli)' : prop?.houses ? ` (${prop.houses === 5 ? 'Otel' : `${prop.houses} Ev`})` : ''}`}
                        className={`inline-flex items-center gap-1 rounded-[4px] px-1.5 py-[2px] text-[10px] font-medium border transition-opacity cursor-pointer hover:opacity-100 ${
                          prop?.mortgaged ? 'opacity-45 line-through' : 'opacity-95'
                        }`}
                        style={{
                          backgroundColor: '#f6f2e7',
                          color: '#182920',
                          borderColor: bg,
                        }}
                      >
                        <span
                          className="w-2 h-2 rounded-[1px] shrink-0"
                          style={{ backgroundColor: bg }}
                        />
                        <span className="max-w-[68px] truncate">{sq.shortName}</span>
                        {prop?.houses > 0 && (
                          prop.houses === 5 ? (
                            <MonopolyHotelIcon size={13} />
                          ) : (
                            <span className="inline-flex items-center gap-[1px]">
                              {Array.from({ length: prop.houses }).map((_, hIdx) => (
                                <MonopolyHouseIcon key={hIdx} size={8} />
                              ))}
                            </span>
                          )
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
