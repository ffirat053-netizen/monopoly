import { Gavel } from 'lucide-react';
import { COLOR_GROUP_META, formatMoney } from '../game/boardData';
import { getSquare } from '../game/rules';
import { AuctionState, Player } from '../game/types';
import { TokenIcon } from './TokenIcon';

interface AuctionModalProps {
  auction: AuctionState;
  players: Player[];
  canBidNow: boolean;
  localBidderName?: string;
  onBid: (amount: number) => void;
  onPass: () => void;
}

export function AuctionModal({
  auction,
  players,
  canBidNow,
  onBid,
  onPass,
}: AuctionModalProps) {
  const square = getSquare(auction.squareId);
  const colorMeta = square.colorGroup ? COLOR_GROUP_META[square.colorGroup] : null;
  const activeId = auction.activeBidderIds[auction.turnIndex % Math.max(1, auction.activeBidderIds.length)];
  const activePlayer = players.find((p) => p.id === activeId);
  const highestPlayer =
    auction.highestBidderId !== null ? players.find((p) => p.id === auction.highestBidderId) : null;

  const minNextBid = auction.highestBidderId === null ? 100 : auction.currentBid + 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-[396px] rounded-lg bg-[#fcfaf2] text-[#15221a] p-2 border-2 border-[#18261d] shadow-[0_26px_60px_rgba(0,0,0,0.52)] overflow-hidden animate-modal-settle">
        <div className="border-[1.5px] border-[#18261d] bg-[#fcfaf2]">
        <div
          className="px-5 py-3.5 text-center border-b-2 border-[#18261d]"
          style={{
            backgroundColor: colorMeta ? colorMeta.hex : '#133a28',
            color: square.colorGroup === 'yellow' ? '#1c2614' : '#fcfaf5',
          }}
        >
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold opacity-90">
            <Gavel className="w-3.5 h-3.5" />
            <span>Açık Artırma</span>
          </div>
          <h2
            className="text-[21px] font-bold mt-0.5 leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {square.name}
          </h2>
          <div className="text-[11px] opacity-90 tabular-nums mt-0.5">
            Liste Fiyatı: {formatMoney(square.price ?? 0)}
          </div>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-lg bg-[#eae4d4] px-4 py-3">
            <div>
              <div className="text-[11px] text-[#526258]">En Yüksek Teklif</div>
              <div className="text-[22px] font-bold font-mono tabular-nums text-[#113122]">
                {auction.highestBidderId === null ? '—' : formatMoney(auction.currentBid)}
              </div>
            </div>
            <div className="text-right">
              {highestPlayer ? (
                <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold">
                  <TokenIcon token={highestPlayer.token} color={highestPlayer.color} size={22} />
                  <span>{highestPlayer.name}</span>
                </div>
              ) : (
                <span className="text-[12px] text-[#5d6c62]">Henüz teklif yok</span>
              )}
            </div>
          </div>

          <p className="text-[12px] text-[#45564c] text-center">{auction.lastActionText}</p>

          {activePlayer && (
            <div className="flex items-center justify-between text-[13px] pt-2 border-t border-[#2f4b3b]/15">
              <div className="flex items-center gap-2">
                <TokenIcon token={activePlayer.token} color={activePlayer.color} size={24} />
                <div>
                  <div className="font-semibold">{activePlayer.name}</div>
                  <div className="text-[11px] text-[#526258] tabular-nums">
                    Bakiye: {formatMoney(activePlayer.cash)}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#175535]">Teklif sırası</span>
            </div>
          )}

          {canBidNow && activePlayer ? (
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-3 gap-2">
                {[100, 500, 1000].map((inc) => {
                  const target = auction.highestBidderId === null ? inc : auction.currentBid + inc;
                  return (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => onBid(target)}
                      disabled={activePlayer.cash < target}
                      className="min-h-[40px] rounded-lg bg-[#1a6b42] hover:bg-[#1f7d4d] text-white font-mono tabular-nums text-[12px] font-bold disabled:opacity-40 cursor-pointer"
                    >
                      {formatMoney(target)}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={onPass}
                className="w-full min-h-[38px] rounded-lg bg-[#dfd7c3] hover:bg-[#d2c8b1] text-[#24342a] text-[13px] font-semibold cursor-pointer"
              >
                Çekil (Pas)
              </button>
              <div className="text-[11px] text-center text-[#607065] tabular-nums">
                Minimum sonraki teklif: {formatMoney(minNextBid)}
              </div>
            </div>
          ) : (
            <div className="text-center text-[12px] text-[#4e5f55] py-2">
              {activePlayer?.name ?? 'Diğer oyuncu'} teklif düşünüyor…
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
