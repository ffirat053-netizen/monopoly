import { X } from 'lucide-react';
import { COLOR_GROUP_META, formatMoney } from '../game/boardData';
import {
  canBuildHouse,
  canMortgage,
  canSellHouse,
  canUnmortgage,
  getSquare,
  getUnmortgageCost,
  isOwnable,
} from '../game/rules';
import { Player, PropertyState } from '../game/types';
import {
  ClassicPlaneStationGlyph,
  ClassicShipStationGlyph,
  ClassicUtilityHazelnutGlyph,
  ClassicUtilityTeaGlyph,
  MonopolyHotelIcon,
  MonopolyHouseIcon,
} from './MonopolyShapes';
import { TokenIcon } from './TokenIcon';

interface PropertyDeedModalProps {
  squareId: number;
  property?: PropertyState;
  properties: Record<number, PropertyState>;
  owner?: Player;
  actingPlayer: Player;
  canManage: boolean;
  onClose: () => void;
  onBuild: (squareId: number) => void;
  onSell: (squareId: number) => void;
  onMortgage: (squareId: number) => void;
  onUnmortgage: (squareId: number) => void;
}

export function PropertyDeedModal({
  squareId,
  property,
  properties,
  owner,
  actingPlayer,
  canManage,
  onClose,
  onBuild,
  onSell,
  onMortgage,
  onUnmortgage,
}: PropertyDeedModalProps) {
  const square = getSquare(squareId);
  const colorMeta = square.colorGroup ? COLOR_GROUP_META[square.colorGroup] : null;
  const ownable = isOwnable(square);
  const isMyProperty = canManage && owner?.id === actingPlayer.id;

  const buildCheck = isMyProperty ? canBuildHouse(actingPlayer, squareId, properties) : { allowed: false };
  const sellCheck = isMyProperty ? canSellHouse(actingPlayer, squareId, properties) : { allowed: false };
  const mortgageCheck = isMyProperty ? canMortgage(actingPlayer, squareId, properties) : { allowed: false };
  const unmortgageCheck = isMyProperty
    ? canUnmortgage(actingPlayer, squareId, properties)
    : { allowed: false, cost: getUnmortgageCost(squareId) };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/68 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${square.name} tapu kartı`}
    >
      <div
        className="w-full max-w-[368px] max-h-[90dvh] overflow-y-auto rounded-lg bg-[#fcfaf2] text-[#15221a] p-2.5 border-2 border-[#18261d] shadow-[0_26px_60px_rgba(0,0,0,0.52)] animate-modal-settle"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Classic Printed Monopoly Title Deed Inner Frame */}
        <div className="border-[1.5px] border-[#18261d] bg-[#fcfaf2] flex flex-col">
          {/* Header Color Band */}
          <div
            className="relative px-5 py-4 text-center border-b-2 border-[#18261d]"
            style={{
              backgroundColor: colorMeta ? colorMeta.hex : '#133a28',
              color:
                square.colorGroup === 'yellow' || square.colorGroup === 'lightBlue'
                  ? '#111111'
                  : '#fcfaf5',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-2.5 top-2.5 w-8 h-8 rounded-full flex items-center justify-center bg-black/18 hover:bg-black/30 transition-colors cursor-pointer"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-[10.5px] font-bold tracking-[0.18em] uppercase opacity-92">
              {square.type === 'PROPERTY'
                ? 'TAPU SENEDİ'
                : square.type === 'STATION'
                ? 'ULAŞIM TAPUSU'
                : square.type === 'UTILITY'
                ? 'ÜRETİM İŞLETMESİ'
                : 'ÖZEL KARE'}
            </div>
            <h2
              className="text-[23px] font-bold tracking-tight mt-0.5 leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {square.name}
            </h2>
            {colorMeta && (
              <div className="text-[10.5px] font-semibold opacity-90 mt-0.5">
                {colorMeta.label}
              </div>
            )}
          </div>

          {/* Body */}
          <div className="p-4 sm:p-5 flex flex-col gap-3.5">
            {!ownable ? (
              <div className="text-[14px] leading-relaxed text-[#24362c] text-center py-2">
                {square.type === 'GO' && 'BAŞLANGIÇ karesinden her geçişte veya üzerine duruşta 2.000 ₺ maaş alırsınız.'}
                {square.type === 'JAIL' && 'Sadece ziyaretçi olarak buradaysanız ceza ödemezsiniz. KODES’teyseniz çift zar atarak, 500 ₺ kefalet ödeyerek veya çıkış kartıyla çıkabilirsiniz.'}
                {square.type === 'FREE_PARKING' && 'Ücretsiz Otopark molası! Havuz kuralı açıksa biriken vergileri burada toplarsınız.'}
                {square.type === 'GO_TO_JAIL' && 'Başlangıçtan geçmeden ve 2.000 ₺ almadan doğrudan KODES karesine gidersiniz.'}
                {square.type === 'CHANCE' && 'Bu kareye geldiğinizde Şans destesinden bir kart çekersiniz.'}
                {square.type === 'COMMUNITY' && 'Bu kareye geldiğinizde Kamu Fonu destesinden bir kart çekersiniz.'}
                {square.type === 'TAX' && `Bu kareye geldiğinizde bankaya ${formatMoney(square.taxAmount ?? 0)} vergi ödersiniz.`}
              </div>
            ) : (
              <>
                {/* Owner / Price Bar */}
                <div className="flex items-center justify-between text-[13px] pb-2.5 border-b border-dashed border-[#1b2c22]/30">
                  <div className="flex items-center gap-2">
                    {owner ? (
                      <>
                        <TokenIcon token={owner.token} color={owner.color} size={24} />
                        <span className="font-bold">{owner.name}</span>
                      </>
                    ) : (
                      <span className="text-[#4a5c51] font-semibold">Sahibi: Banka</span>
                    )}
                  </div>
                  <div className="font-mono tabular-nums font-extrabold text-[15px] text-[#113122]">
                    {formatMoney(square.price ?? 0)}
                  </div>
                </div>

                {property?.mortgaged && (
                  <div className="border border-[#8c2723]/55 bg-[#8c2723]/10 px-3 py-2 text-[12px] font-bold text-[#7a1e1b] text-center">
                    İPOTEKLİ · Kira tahsil edilemez
                  </div>
                )}

                {/* Classic Property Rent Table with 3D Monopoly House & Hotel Icons */}
                {square.type === 'PROPERTY' && square.rent && (
                  <div className="space-y-1.5 text-[13px]">
                    <div className="flex justify-between font-semibold">
                      <span className="text-[#2f4237]">Kira (Sadece Arsa)</span>
                      <span className="font-mono tabular-nums">{formatMoney(square.rent[0])}</span>
                    </div>
                    <div className="flex justify-between pb-1 border-b border-[#1b2c22]/15">
                      <span className="text-[#2f4237]">Aynı Renk Seti (×2)</span>
                      <span className="font-mono tabular-nums font-semibold">
                        {formatMoney(square.rent[0] * 2)}
                      </span>
                    </div>
                    {[1, 2, 3, 4].map((h) => (
                      <div
                        key={h}
                        className={`flex items-center justify-between ${
                          property?.houses === h ? 'font-bold text-[#0e542f] bg-[#e6f3eb] -mx-2 px-2 py-0.5 rounded' : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-[1px] min-w-[46px]">
                            {Array.from({ length: h }).map((_, idx) => (
                              <MonopolyHouseIcon key={idx} size={11} />
                            ))}
                          </span>
                          <span>{h} Ev</span>
                        </span>
                        <span className="font-mono tabular-nums">{formatMoney(square.rent![h])}</span>
                      </div>
                    ))}
                    <div
                      className={`flex items-center justify-between pt-1.5 border-t border-[#1b2c22]/20 ${
                        property?.houses === 5 ? 'font-bold text-[#9c201b] bg-[#fae9e8] -mx-2 px-2 py-1 rounded' : ''
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <MonopolyHotelIcon size={20} />
                        <span className="font-bold">OTEL ile</span>
                      </span>
                      <span className="font-mono tabular-nums font-extrabold text-[14px]">
                        {formatMoney(square.rent[5])}
                      </span>
                    </div>
                  </div>
                )}

                {square.type === 'STATION' && square.rent && (
                  <div className="space-y-2 text-[13px]">
                    <div className="flex items-center justify-center py-1">
                      {square.name.includes('Havalimanı') || square.name.includes('Hvl') ? (
                        <ClassicPlaneStationGlyph className="w-16 h-12" />
                      ) : (
                        <ClassicShipStationGlyph className="w-16 h-12" />
                      )}
                    </div>
                    {['1 Ulaşım Noktası', '2 Ulaşım Noktası', '3 Ulaşım Noktası', '4 Ulaşım Noktası'].map((lbl, i) => (
                      <div key={lbl} className="flex justify-between">
                        <span className="text-[#35483e]">{lbl}</span>
                        <span className="font-mono tabular-nums font-bold">{formatMoney(square.rent![i])}</span>
                      </div>
                    ))}
                  </div>
                )}

                {square.type === 'UTILITY' && (
                  <div className="space-y-2.5 text-[13px] text-[#283c31] text-center">
                    <div className="flex items-center justify-center py-1">
                      {square.id === 12 ? (
                        <ClassicUtilityTeaGlyph className="w-14 h-14" />
                      ) : (
                        <ClassicUtilityHazelnutGlyph className="w-14 h-14" />
                      )}
                    </div>
                    <p>
                      Bir işletmeye sahipseniz kira, atılan iki zar toplamının <strong>4 katıdır</strong>.
                    </p>
                    <p>
                      Her iki işletmeye sahipseniz kira, zar toplamının <strong>10 katıdır</strong>.
                    </p>
                  </div>
                )}

                {/* Classic Printed Cost Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-dashed border-[#1b2c22]/30 text-[12px] text-[#3a4d42]">
                  {square.houseCost ? (
                    <span className="inline-flex items-center gap-1">
                      <MonopolyHouseIcon size={10} />
                      <span>
                        Bina:{' '}
                        <strong className="font-mono tabular-nums text-[#14241b]">
                          {formatMoney(square.houseCost)}
                        </strong>
                      </span>
                    </span>
                  ) : (
                    <span />
                  )}
                  <span>
                    İpotek:{' '}
                    <strong className="font-mono tabular-nums text-[#14241b]">
                      {formatMoney(square.mortgage ?? 0)}
                    </strong>
                  </span>
                </div>

                {/* Management Buttons */}
                {isMyProperty && (
                  <div className="flex flex-col gap-2 pt-2 border-t border-[#1b2c22]/18">
                    {square.type === 'PROPERTY' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onBuild(squareId)}
                          disabled={!buildCheck.allowed}
                          title={buildCheck.reason}
                          className={`flex-1 min-h-[42px] px-3 py-2 rounded-md text-white text-[12px] font-bold disabled:opacity-40 cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors ${
                            (property?.houses ?? 0) === 4
                              ? 'bg-[#a62620] hover:bg-[#bd2e27]'
                              : 'bg-[#167d44] hover:bg-[#1a9451]'
                          }`}
                        >
                          {(property?.houses ?? 0) === 4 ? (
                            <MonopolyHotelIcon size={16} />
                          ) : (
                            <MonopolyHouseIcon size={12} />
                          )}
                          <span>
                            {(property?.houses ?? 0) === 4 ? 'Otel Kur' : 'Ev Kur'} (-{formatMoney(square.houseCost ?? 0)})
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSell(squareId)}
                          disabled={!sellCheck.allowed}
                          title={sellCheck.reason}
                          className="min-h-[42px] px-3 py-2 rounded-md bg-[#e4dcc8] hover:bg-[#d8ceb5] text-[#1f3026] text-[12px] font-semibold disabled:opacity-40 cursor-pointer whitespace-nowrap"
                        >
                          {(property?.houses ?? 0) === 5 ? 'Otel Sat' : 'Ev Sat'} (+{formatMoney(Math.floor((square.houseCost ?? 0) / 2))})
                        </button>
                      </div>
                    )}

                    {property?.mortgaged ? (
                      <button
                        type="button"
                        onClick={() => onUnmortgage(squareId)}
                        disabled={!unmortgageCheck.allowed}
                        title={unmortgageCheck.reason}
                        className="w-full min-h-[40px] px-3 py-2 rounded-md bg-[#c9a24b] hover:bg-[#d7b362] text-[#10261c] text-[12px] font-bold disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        İpoteği Kaldır (-{formatMoney(unmortgageCheck.cost)})
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onMortgage(squareId)}
                        disabled={!mortgageCheck.allowed}
                        title={mortgageCheck.reason}
                        className="w-full min-h-[40px] px-3 py-2 rounded-md bg-[#8c231f] hover:bg-[#a62b26] text-[#fff6f5] text-[12px] font-semibold disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        İpotek Et (+{formatMoney(square.mortgage ?? 0)})
                      </button>
                    )}

                    {!buildCheck.allowed && square.type === 'PROPERTY' && buildCheck.reason && (property?.houses ?? 0) < 5 && (
                      <p className="text-[11px] text-[#55665c] text-center leading-snug">
                        {buildCheck.reason}
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
