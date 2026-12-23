import { useState } from 'react';
import { ArrowLeftRight, AlertTriangle, X } from 'lucide-react';
import { COLOR_GROUP_META, formatMoney } from '../game/boardData';
import { getPlayerProperties, getSquare, groupHasBuildings } from '../game/rules';
import { Player, PropertyState, TradeOffer } from '../game/types';
import { TokenIcon } from './TokenIcon';

interface TradeModalProps {
  mode: 'create' | 'review';
  fromPlayer: Player;
  otherPlayers: Player[];
  properties: Record<number, PropertyState>;
  existingOffer?: TradeOffer;
  players: Player[];
  onClose: () => void;
  onSendOffer: (offer: Omit<TradeOffer, 'id' | 'status'>) => void;
  onRespondOffer: (accept: boolean) => void;
  onCancelOffer?: () => void;
}

export function TradeModal({
  mode,
  fromPlayer,
  otherPlayers,
  properties,
  existingOffer,
  players,
  onClose,
  onSendOffer,
  onRespondOffer,
  onCancelOffer,
}: TradeModalProps) {
  const [targetId, setTargetId] = useState<number>(otherPlayers[0]?.id ?? 0);
  const [offerCash, setOfferCash] = useState(0);
  const [requestCash, setRequestCash] = useState(0);
  const [offerProps, setOfferProps] = useState<number[]>([]);
  const [requestProps, setRequestProps] = useState<number[]>([]);

  if (mode === 'review' && existingOffer) {
    const sender = players.find((p) => p.id === existingOffer.fromPlayerId);
    const receiver = players.find((p) => p.id === existingOffer.toPlayerId);
    const isSenderView = fromPlayer.id === existingOffer.fromPlayerId && fromPlayer.id !== existingOffer.toPlayerId;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4">
        <div className="w-full max-w-[460px] max-h-[90dvh] overflow-y-auto rounded-lg bg-[#fcfaf2] text-[#15221a] p-2 border-2 border-[#18261d] shadow-2xl animate-modal-settle">
          <div className="border-[1.5px] border-[#18261d] bg-[#fcfaf2]">
            <div className="px-5 py-3.5 bg-[#123827] text-[#fcfaf5] flex items-center justify-between border-b-2 border-[#18261d]">
              <div className="inline-flex items-center gap-2 font-bold text-[16px]" style={{ fontFamily: 'var(--font-display)' }}>
                <ArrowLeftRight className="w-4 h-4 text-[#c9a24b]" />
                <span>{isSenderView ? 'Giden Takas Teklifi' : 'Gelen Takas Teklifi'}</span>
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

            <div className="p-4 sm:p-5 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3 text-[13px]">
                <div className="rounded-lg bg-[#eee8d8] border border-[#1a2b21]/18 p-3 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold">
                    {sender && <TokenIcon token={sender.token} color={sender.color} size={20} />}
                    <span className="truncate">{sender?.name} verir</span>
                  </div>
                  {existingOffer.offerCash > 0 && (
                    <div className="font-mono tabular-nums font-bold text-[#145834]">
                      {formatMoney(existingOffer.offerCash)}
                    </div>
                  )}
                  {existingOffer.offerPropertyIds.map((id) => {
                    const sq = getSquare(id);
                    const prop = properties[id];
                    return (
                      <div key={id} className="flex items-center justify-between gap-1 text-[11.5px]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                            style={{ backgroundColor: sq.colorGroup ? COLOR_GROUP_META[sq.colorGroup].hex : '#46584e' }}
                          />
                          <span className="truncate font-medium">{sq.name}</span>
                        </div>
                        {prop?.mortgaged && (
                          <span className="text-[9px] font-bold text-[#8c231f] shrink-0">İPOTEK</span>
                        )}
                      </div>
                    );
                  })}
                  {existingOffer.offerCash === 0 && existingOffer.offerPropertyIds.length === 0 && (
                    <span className="text-[12px] text-[#64736a]">Hiçbir şey</span>
                  )}
                </div>

                <div className="rounded-lg bg-[#eee8d8] border border-[#1a2b21]/18 p-3 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold">
                    {receiver && <TokenIcon token={receiver.token} color={receiver.color} size={20} />}
                    <span className="truncate">{receiver?.name} verir</span>
                  </div>
                  {existingOffer.requestCash > 0 && (
                    <div className="font-mono tabular-nums font-bold text-[#8c2723]">
                      {formatMoney(existingOffer.requestCash)}
                    </div>
                  )}
                  {existingOffer.requestPropertyIds.map((id) => {
                    const sq = getSquare(id);
                    const prop = properties[id];
                    return (
                      <div key={id} className="flex items-center justify-between gap-1 text-[11.5px]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                            style={{ backgroundColor: sq.colorGroup ? COLOR_GROUP_META[sq.colorGroup].hex : '#46584e' }}
                          />
                          <span className="truncate font-medium">{sq.name}</span>
                        </div>
                        {prop?.mortgaged && (
                          <span className="text-[9px] font-bold text-[#8c231f] shrink-0">İPOTEK</span>
                        )}
                      </div>
                    );
                  })}
                  {existingOffer.requestCash === 0 && existingOffer.requestPropertyIds.length === 0 && (
                    <span className="text-[12px] text-[#64736a]">Hiçbir şey</span>
                  )}
                </div>
              </div>

              {isSenderView ? (
                <div className="flex flex-col gap-2">
                  <p className="text-[12px] text-[#4b5d52] text-center">
                    {receiver?.name} yanıtı bekleniyor…
                  </p>
                  {onCancelOffer && (
                    <button
                      type="button"
                      onClick={onCancelOffer}
                      className="w-full min-h-[42px] rounded-lg bg-[#8c2723] hover:bg-[#a6312d] text-white font-semibold text-[13px] cursor-pointer"
                    >
                      Teklifi İptal Et
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onRespondOffer(true)}
                    className="flex-1 min-h-[44px] rounded-lg bg-[#167d44] hover:bg-[#1b9250] text-white font-bold text-[13.5px] cursor-pointer"
                  >
                    Kabul Et
                  </button>
                  <button
                    type="button"
                    onClick={() => onRespondOffer(false)}
                    className="flex-1 min-h-[44px] rounded-lg bg-[#8c2723] hover:bg-[#a6312d] text-white font-semibold text-[13.5px] cursor-pointer"
                  >
                    Reddet
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const targetPlayer = otherPlayers.find((p) => p.id === targetId) ?? otherPlayers[0];
  const myPropIds = getPlayerProperties(fromPlayer.id, properties);
  const theirPropIds = targetPlayer ? getPlayerProperties(targetPlayer.id, properties) : [];

  const isLockedByBuildings = (id: number) => {
    const sq = getSquare(id);
    const prop = properties[id];
    if ((prop?.houses ?? 0) > 0) return true;
    return Boolean(sq.colorGroup && groupHasBuildings(sq.colorGroup, properties));
  };

  const toggle = (list: number[], id: number, setter: (val: number[]) => void) => {
    if (isLockedByBuildings(id)) return;
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const canSend =
    Boolean(targetPlayer) &&
    (offerCash > 0 || requestCash > 0 || offerProps.length > 0 || requestProps.length > 0) &&
    offerCash <= fromPlayer.cash &&
    requestCash <= (targetPlayer?.cash ?? 0);

  const renderPropRow = (
    id: number,
    selected: boolean,
    accent: 'green' | 'gold',
    onClick: () => void
  ) => {
    const sq = getSquare(id);
    const prop = properties[id];
    const locked = isLockedByBuildings(id);
    const colorHex = sq.colorGroup ? COLOR_GROUP_META[sq.colorGroup].hex : '#46584e';

    return (
      <button
        key={id}
        type="button"
        disabled={locked}
        onClick={onClick}
        className={`flex flex-col gap-0.5 px-2.5 py-2 rounded-md text-left border transition-colors ${
          locked
            ? 'bg-[#e6e1d4] border-[#8c2723]/25 opacity-70 cursor-not-allowed'
            : selected
            ? accent === 'green'
              ? 'bg-[#167d44] text-white border-[#0e572f] cursor-pointer'
              : 'bg-[#c9a24b] text-[#11261b] font-semibold border-[#a8822e] cursor-pointer'
            : 'bg-white text-[#1e2f25] border-[#2f4b3b]/20 hover:border-[#2f4b3b]/50 cursor-pointer'
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-[12px] w-full">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-[2px] shrink-0 border border-black/15"
              style={{ backgroundColor: colorHex }}
            />
            <span className="truncate font-semibold">{sq.name}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 font-mono tabular-nums text-[10.5px]">
            {prop?.mortgaged && (
              <span
                className={`px-1 py-[1px] rounded text-[9px] font-bold ${
                  selected && accent === 'green'
                    ? 'bg-black/25 text-[#ffd9d6]'
                    : 'bg-[#8c231f]/15 text-[#7a1d19]'
                }`}
              >
                İPOTEK
              </span>
            )}
            <span>{formatMoney(sq.price ?? 0)}</span>
          </div>
        </div>
        {locked && (
          <div className="flex items-center gap-1 text-[10px] font-semibold text-[#8c231f]">
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <span>Önce Ev / Otel satılmalı</span>
          </div>
        )}
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[560px] max-h-[90dvh] overflow-y-auto rounded-lg bg-[#fcfaf2] text-[#15221a] p-2 border-2 border-[#18261d] shadow-2xl animate-modal-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-[1.5px] border-[#18261d] bg-[#fcfaf2]">
          <div className="px-5 py-3.5 bg-[#123827] text-[#fcfaf5] flex items-center justify-between sticky top-0 z-10 border-b-2 border-[#18261d]">
            <div className="inline-flex items-center gap-2 font-bold text-[16px]" style={{ fontFamily: 'var(--font-display)' }}>
              <ArrowLeftRight className="w-4 h-4 text-[#c9a24b]" />
              <span>Takas Öner</span>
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

          <div className="p-4 sm:p-5 flex flex-col gap-4">
            {/* Select Recipient */}
            <div>
              <div className="text-[12px] font-bold text-[#2f4539] mb-1.5">Kiminle takas yapılacak?</div>
              <div className="flex flex-wrap gap-2">
                {otherPlayers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setTargetId(p.id);
                      setRequestProps([]);
                      setRequestCash(0);
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12px] font-semibold border transition-colors cursor-pointer ${
                      targetPlayer?.id === p.id
                        ? 'bg-[#123827] text-white border-[#123827]'
                        : 'bg-[#eee8d8] text-[#1e3126] border-transparent hover:border-[#2f4b3b]/30'
                    }`}
                  >
                    <TokenIcon token={p.token} color={p.color} size={18} />
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {/* My Offer */}
              <div className="rounded-lg bg-[#eee8d8] border border-[#1a2b21]/18 p-3 flex flex-col gap-2.5">
                <div className="text-[12px] font-bold text-[#143928]">Senin Vereceklerin</div>
                <label className="text-[11px] text-[#3f5246] flex flex-col gap-1">
                  <span>Nakit (Max {formatMoney(fromPlayer.cash)})</span>
                  <input
                    type="number"
                    min={0}
                    max={fromPlayer.cash}
                    step={100}
                    value={offerCash}
                    onChange={(e) => setOfferCash(Math.max(0, Math.min(fromPlayer.cash, Number(e.target.value) || 0)))}
                    className="px-2.5 py-1.5 rounded-md bg-white border border-[#2f4b3b]/25 font-mono tabular-nums text-[13px]"
                  />
                </label>
                <div className="flex flex-col gap-1.5 max-h-[200px] overflow-y-auto pr-0.5">
                  {myPropIds.length === 0 ? (
                    <span className="text-[11px] text-[#607065]">Henüz mülkün yok.</span>
                  ) : (
                    myPropIds.map((id) =>
                      renderPropRow(id, offerProps.includes(id), 'green', () => toggle(offerProps, id, setOfferProps))
                    )
                  )}
                </div>
              </div>

              {/* Their Offer */}
              <div className="rounded-lg bg-[#eee8d8] border border-[#1a2b21]/18 p-3 flex flex-col gap-2.5">
                <div className="text-[12px] font-bold text-[#143928]">İstediklerin</div>
                <label className="text-[11px] text-[#3f5246] flex flex-col gap-1">
                  <span>Nakit (Max {formatMoney(targetPlayer?.cash ?? 0)})</span>
                  <input
                    type="number"
                    min={0}
                    max={targetPlayer?.cash ?? 0}
                    step={100}
                    value={requestCash}
                    onChange={(e) =>
                      setRequestCash(Math.max(0, Math.min(targetPlayer?.cash ?? 0, Number(e.target.value) || 0)))
                    }
                    className="px-2.5 py-1.5 rounded-md bg-white border border-[#2f4b3b]/25 font-mono tabular-nums text-[13px]"
                  />
                </label>
                <div className="flex flex-col gap-1.5 max-h-[200px] overflow-y-auto pr-0.5">
                  {theirPropIds.length === 0 ? (
                    <span className="text-[11px] text-[#607065]">Rakibin henüz mülkü yok.</span>
                  ) : (
                    theirPropIds.map((id) =>
                      renderPropRow(id, requestProps.includes(id), 'gold', () => toggle(requestProps, id, setRequestProps))
                    )
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!canSend}
              onClick={() => {
                if (!targetPlayer) return;
                onSendOffer({
                  fromPlayerId: fromPlayer.id,
                  toPlayerId: targetPlayer.id,
                  offerCash,
                  requestCash,
                  offerPropertyIds: offerProps,
                  requestPropertyIds: requestProps,
                  offerJailCards: 0,
                  requestJailCards: 0,
                });
              }}
              className="w-full min-h-[44px] rounded-lg bg-[#c9a24b] hover:bg-[#d8b461] text-[#0c261b] font-bold text-[13.5px] disabled:opacity-40 cursor-pointer"
            >
              Teklifi Gönder
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
