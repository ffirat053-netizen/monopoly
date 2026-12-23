import { useState } from 'react';
import { ArrowLeftRight, History, Landmark, Lock, Skull, Users } from 'lucide-react';
import { COLOR_GROUP_META, COLOR_GROUP_ORDER, STATION_IDS, UTILITY_IDS, formatMoney } from '../game/boardData';
import {
  canBuildHouse,
  canSellHouse,
  getPlayerNetWorth,
  getPlayerProperties,
  getSquare,
  ownsFullGroup,
} from '../game/rules';
import { LogEntry, Player, PropertyState } from '../game/types';
import { MonopolyHotelIcon, MonopolyHouseIcon } from './MonopolyShapes';
import { TokenIcon } from './TokenIcon';

export interface CashDeltaNotice {
  id: number;
  amount: number;
}

interface SideGameRailProps {
  players: Player[];
  currentPlayerIndex: number;
  properties: Record<string, PropertyState>;
  myPlayerId: number | null;
  logs: LogEntry[];
  cashDeltas: Record<number, CashDeltaNotice>;
  canOpenTrade: boolean;
  canManage: boolean;
  onSelectSquare: (squareId: number) => void;
  onOpenTrade: () => void;
  onBuild: (squareId: number) => void;
  onSell: (squareId: number) => void;
}

export function SideGameRail({
  players,
  currentPlayerIndex,
  properties,
  myPlayerId,
  logs,
  cashDeltas,
  canOpenTrade,
  canManage,
  onSelectSquare,
  onOpenTrade,
  onBuild,
  onSell,
}: SideGameRailProps) {
  const [tab, setTab] = useState<'players' | 'deeds' | 'log'>('players');

  const activeDeedOwner =
    players.find((p) => p.id === myPlayerId) ??
    players[currentPlayerIndex] ??
    players[0];

  const myOwnedIds = activeDeedOwner
    ? getPlayerProperties(activeDeedOwner.id, properties)
    : [];

  const isMyDeedView = Boolean(canManage && activeDeedOwner && activeDeedOwner.id === myPlayerId);
  const numericProps: Record<number, PropertyState> = {};
  for (const [k, v] of Object.entries(properties)) {
    numericProps[Number(k)] = v;
  }

  const buildableCount = isMyDeedView && activeDeedOwner
    ? myOwnedIds.filter((id) => canBuildHouse(activeDeedOwner, id, numericProps).allowed).length
    : 0;

  return (
    <div className="parlor-panel rounded-xl overflow-hidden flex flex-col">
      {/* Segmented Console Tabs */}
      <div className="grid grid-cols-3 border-b border-[#c9a24b]/20 bg-[#120e0a]">
        <button
          type="button"
          onClick={() => setTab('players')}
          className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
            tab === 'players'
              ? 'border-[#d4af55] text-[#f5df9f] bg-[#211a13]'
              : 'border-transparent text-[#9d9486] hover:text-[#dfd5c4]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Oyuncular</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('deeds')}
          className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
            tab === 'deeds'
              ? 'border-[#d4af55] text-[#f5df9f] bg-[#211a13]'
              : 'border-transparent text-[#9d9486] hover:text-[#dfd5c4]'
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          <span>Tapularım</span>
          {buildableCount > 0 ? (
            <span
              className="inline-flex items-center gap-0.5 px-1 py-[1px] rounded bg-[#167d44] text-[#f2fff7] font-mono text-[9.5px] font-bold"
              title="Ev / Otel kurulabilir"
            >
              <MonopolyHouseIcon size={8} />
              {buildableCount}
            </span>
          ) : (
            myOwnedIds.length > 0 && (
              <span className="font-mono text-[10px] text-[#c9a24b]">{myOwnedIds.length}</span>
            )
          )}
        </button>
        <button
          type="button"
          onClick={() => setTab('log')}
          className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
            tab === 'log'
              ? 'border-[#d4af55] text-[#f5df9f] bg-[#211a13]'
              : 'border-transparent text-[#9d9486] hover:text-[#dfd5c4]'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Günlük</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-3 flex flex-col gap-2.5 max-h-[560px] lg:max-h-[calc(100dvh-140px)] overflow-y-auto">
        {tab === 'players' && (
          <>
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11px] font-medium text-[#b5aa98]">
                {players.filter((p) => !p.bankrupt).length} aktif oyuncu
              </span>
              {canOpenTrade && (
                <button
                  type="button"
                  onClick={onOpenTrade}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#2b2218] hover:bg-[#382c1f] border border-[#c9a24b]/40 text-[11.5px] font-semibold text-[#efd58c] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>Takas Öner</span>
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {players.map((p, idx) => {
                const isTurn = idx === currentPlayerIndex && !p.bankrupt;
                const isMe = myPlayerId === p.id;
                const ownedIds = getPlayerProperties(p.id, properties);
                const netWorth = getPlayerNetWorth(p, properties);
                const delta = cashDeltas[p.id];

                // Group summary dots across 8 color groups
                const setDots = COLOR_GROUP_ORDER.map((group) => {
                  const meta = COLOR_GROUP_META[group];
                  const ownedCount = meta.squares.filter(
                    (id) => properties[String(id)]?.ownerId === p.id
                  ).length;
                  return {
                    group,
                    hex: meta.hex,
                    ownedCount,
                    total: meta.squares.length,
                    complete: ownedCount === meta.squares.length,
                  };
                });

                return (
                  <div
                    key={p.id}
                    className={`relative rounded-lg p-3 transition-colors border ${
                      p.bankrupt
                        ? 'bg-[#171310]/60 border-white/5 opacity-55'
                        : isTurn
                        ? 'bg-[#103022]/90 border-[#d4af55]/75 shadow-[0_6px_18px_rgba(0,0,0,0.3)]'
                        : 'bg-[#221b14]/90 border-white/8 hover:border-[#c9a24b]/30'
                    }`}
                  >
                    {/* Floating Cash Delta Popup */}
                    {delta && (
                      <div
                        key={delta.id}
                        className={`animate-float-delta pointer-events-none absolute -top-2 right-3 z-20 font-mono tabular-nums text-[12px] font-bold px-1.5 py-0.5 rounded shadow-md ${
                          delta.amount >= 0
                            ? 'bg-[#124a2f] text-[#9ff5c4] border border-[#49c983]/50'
                            : 'bg-[#611f1b] text-[#ffcdc9] border border-[#e36c66]/50'
                        }`}
                      >
                        {delta.amount >= 0 ? '+' : ''}
                        {formatMoney(delta.amount)}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <TokenIcon token={p.token} color={p.color} size={28} />
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[#faf5ea] truncate">
                            {p.name}
                          </div>
                          <div className="text-[10.5px] text-[#afa391] flex items-center gap-1.5 flex-wrap">
                            <span>{p.isAI ? 'Bot' : isMe ? 'Sen' : 'Oyuncu'}</span>
                            {p.inJail && !p.bankrupt && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-0.5 text-[#f0be63] font-medium">
                                  <Lock className="w-2.5 h-2.5" /> Kodes’te
                                </span>
                              </>
                            )}
                            {p.bankrupt && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-0.5 text-[#f29590] font-medium">
                                  <Skull className="w-2.5 h-2.5" /> İflas
                                </span>
                              </>
                            )}
                            {isTurn && !p.inJail && !p.bankrupt && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#edd285] font-semibold">Sıra onda</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-[15px] font-bold font-mono tabular-nums text-[#fdf9f0]">
                          {formatMoney(p.cash)}
                        </div>
                        <div className="text-[10px] font-mono tabular-nums text-[#a89c8a]">
                          Servet {formatMoney(netWorth)}
                        </div>
                      </div>
                    </div>

                    {/* Mini Color Group Progress Bar */}
                    {ownedIds.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-white/8 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 flex-wrap">
                          {setDots.map((s) =>
                            s.ownedCount > 0 ? (
                              <span
                                key={s.group}
                                title={`${COLOR_GROUP_META[s.group].label}: ${s.ownedCount}/${s.total}`}
                                className={`inline-flex items-center gap-0.5 px-1 py-[1px] rounded-[3px] text-[9.5px] font-mono font-bold border ${
                                  s.complete
                                    ? 'border-[#e6c97c] text-[#fff8e0]'
                                    : 'border-white/15 text-[#ddd3c3]'
                                }`}
                                style={{
                                  backgroundColor: s.complete ? s.hex : `${s.hex}45`,
                                }}
                              >
                                {s.ownedCount}/{s.total}
                              </span>
                            ) : null
                          )}
                        </div>
                        <span className="text-[10px] font-mono tabular-nums text-[#b5aa98] shrink-0">
                          {ownedIds.length} tapu
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'deeds' && (
          <div className="flex flex-col gap-2">
            <div className="text-[11px] text-[#b5aa98] flex items-center justify-between px-0.5">
              <span>{activeDeedOwner?.name ?? 'Oyuncu'} Tapuları</span>
              <span className="font-mono tabular-nums">{myOwnedIds.length} adet</span>
            </div>

            {myOwnedIds.length === 0 ? (
              <div className="py-8 text-center text-[12.5px] text-[#9b9080]">
                Henüz sahip olunan tapu yok. Tahtadaki karelere dokunarak fiyatları inceleyebilirsiniz.
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {COLOR_GROUP_ORDER.map((group) => {
                  const meta = COLOR_GROUP_META[group];
                  const ownedInGroup = meta.squares.filter(
                    (id) => properties[String(id)]?.ownerId === activeDeedOwner?.id
                  );
                  if (ownedInGroup.length === 0) return null;
                  const fullSet = ownsFullGroup(activeDeedOwner!.id, group, numericProps);

                  return (
                    <div
                      key={group}
                      className={`rounded-lg bg-[#221b14] overflow-hidden border ${
                        fullSet ? 'border-[#d4af55]/75 shadow-[0_4px_14px_rgba(212,175,85,0.12)]' : 'border-white/8'
                      }`}
                    >
                      <div
                        className="px-2.5 py-1 flex items-center justify-between text-[10.5px] font-bold"
                        style={{
                          backgroundColor: meta.hex,
                          color:
                            group === 'yellow' || group === 'lightBlue' ? '#111111' : '#ffffff',
                        }}
                      >
                        <span>{meta.label}</span>
                        <span className="font-mono tabular-nums">
                          {fullSet ? 'SET TAMAM · ×2 Kira' : `${ownedInGroup.length}/${meta.squares.length}`}
                        </span>
                      </div>
                      <div className="divide-y divide-white/6">
                        {ownedInGroup.map((sqId) => {
                          const sq = getSquare(sqId);
                          const prop = properties[String(sqId)];
                          const houses = prop?.houses ?? 0;
                          const buildCheck =
                            fullSet && isMyDeedView && activeDeedOwner
                              ? canBuildHouse(activeDeedOwner, sqId, numericProps)
                              : { allowed: false as const, reason: undefined };
                          const sellCheck =
                            fullSet && isMyDeedView && activeDeedOwner && houses > 0
                              ? canSellHouse(activeDeedOwner, sqId, numericProps)
                              : { allowed: false as const, reason: undefined };
                          const isHotelNext = houses === 4;

                          return (
                            <div key={sqId} className="flex flex-col">
                              <button
                                type="button"
                                onClick={() => onSelectSquare(sqId)}
                                className="w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-white/6 transition-colors cursor-pointer"
                              >
                                <div className="min-w-0 flex items-center gap-1.5">
                                  <span
                                    className={`text-[12px] font-medium truncate ${
                                      prop?.mortgaged ? 'line-through text-[#a39486]' : 'text-[#f5efe3]'
                                    }`}
                                  >
                                    {sq.name}
                                  </span>
                                  {prop?.mortgaged && (
                                    <span className="text-[9.5px] font-bold text-[#eb8f8a] shrink-0">
                                      İpotek
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {houses > 0 &&
                                    (houses === 5 ? (
                                      <MonopolyHotelIcon size={14} />
                                    ) : (
                                      <span className="inline-flex items-center gap-[1px]">
                                        {Array.from({ length: houses }).map((_, hIdx) => (
                                          <MonopolyHouseIcon key={hIdx} size={9} />
                                        ))}
                                      </span>
                                    ))}
                                  <span className="text-[10.5px] font-mono tabular-nums text-[#c8bc9f]">
                                    {formatMoney(sq.price ?? 0)}
                                  </span>
                                </div>
                              </button>

                              {fullSet && isMyDeedView && (
                                <div className="px-2.5 pb-2 flex items-center justify-between gap-1.5">
                                  {houses < 5 ? (
                                    <button
                                      type="button"
                                      onClick={() => onBuild(sqId)}
                                      disabled={!buildCheck.allowed}
                                      title={buildCheck.reason}
                                      className={`flex-1 min-h-[28px] px-2 py-1 rounded text-[10.5px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors disabled:opacity-40 cursor-pointer ${
                                        isHotelNext
                                          ? 'bg-[#a62620] hover:bg-[#bd2e27] text-white'
                                          : 'bg-[#167d44] hover:bg-[#1a9451] text-white'
                                      }`}
                                    >
                                      {isHotelNext ? (
                                        <MonopolyHotelIcon size={12} />
                                      ) : (
                                        <MonopolyHouseIcon size={9} />
                                      )}
                                      <span>
                                        {isHotelNext ? 'Otel Kur' : 'Ev Kur'} ({formatMoney(sq.houseCost ?? 0)})
                                      </span>
                                    </button>
                                  ) : (
                                    <span className="flex-1 text-[10px] font-bold text-[#ffada8] inline-flex items-center gap-1">
                                      <MonopolyHotelIcon size={12} />
                                      Otel Tamam
                                    </span>
                                  )}

                                  {houses > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => onSell(sqId)}
                                      disabled={!sellCheck.allowed}
                                      title={sellCheck.reason}
                                      className="min-h-[28px] px-2 py-1 rounded bg-[#3b3024] hover:bg-[#4d3f30] text-[#ede3d1] text-[10px] font-semibold disabled:opacity-35 cursor-pointer whitespace-nowrap"
                                    >
                                      Sat +{formatMoney(Math.floor((sq.houseCost ?? 0) / 2))}
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Stations & Utilities */}
                {[...STATION_IDS, ...UTILITY_IDS]
                  .filter((id) => properties[String(id)]?.ownerId === activeDeedOwner?.id)
                  .map((sqId) => {
                    const sq = getSquare(sqId);
                    const prop = properties[String(sqId)];
                    return (
                      <button
                        key={sqId}
                        type="button"
                        onClick={() => onSelectSquare(sqId)}
                        className="w-full rounded-lg bg-[#221b14] border border-white/10 px-2.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-white/6 cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-2 h-2 rounded-[2px] bg-[#c9a24b] shrink-0" />
                          <span
                            className={`text-[12px] font-medium truncate ${
                              prop?.mortgaged ? 'line-through text-[#a39486]' : 'text-[#f5efe3]'
                            }`}
                          >
                            {sq.name}
                          </span>
                        </div>
                        <span className="text-[10.5px] font-mono tabular-nums text-[#c8bc9f] shrink-0">
                          {prop?.mortgaged ? 'İpotek' : formatMoney(sq.price ?? 0)}
                        </span>
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {tab === 'log' && (
          <div className="flex flex-col divide-y divide-white/8 text-[12px]">
            {logs.length === 0 ? (
              <p className="py-8 text-center text-[#9b9080]">Henüz hamle yok.</p>
            ) : (
              [...logs]
                .reverse()
                .slice(0, 30)
                .map((item) => (
                  <div key={item.id} className="py-2 flex items-start gap-2">
                    <span className="font-mono tabular-nums text-[10px] text-[#9b8f7c] pt-[2px] shrink-0">
                      T{item.turn}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full mt-[5px] shrink-0"
                      style={{ backgroundColor: item.playerColor ?? '#c9a24b' }}
                    />
                    <span className="text-[#ebe3d3] leading-snug">{item.text}</span>
                  </div>
                ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
