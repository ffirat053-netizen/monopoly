import { COLOR_GROUP_META } from '../game/boardData';
import { Player, PropertyState, SquareData } from '../game/types';
import {
  ChanceQuestionGlyph,
  ClassicPlaneStationGlyph,
  ClassicShipStationGlyph,
  ClassicTaxGlyph,
  ClassicUtilityHazelnutGlyph,
  ClassicUtilityTeaGlyph,
  CommunityChestGlyph,
  FreeParkingTeaBadge,
  GoCornerArrow,
  GoToJailBadge,
  MonopolyHotelIcon,
  MonopolyHouseIcon,
} from './MonopolyShapes';
import { TokenIcon } from './TokenIcon';

interface BoardSquareProps {
  square: SquareData;
  property?: PropertyState;
  owner?: Player;
  playersHere: Player[];
  side: 'bottom' | 'left' | 'top' | 'right' | 'corner';
  isActiveTarget: boolean;
  onSelect: (squareId: number) => void;
}

function HouseGlyphs({ houses, vertical }: { houses: number; vertical: boolean }) {
  if (houses <= 0) return null;
  if (houses === 5) {
    return (
      <span className="inline-flex items-center justify-center" title="Otel">
        <MonopolyHotelIcon size={vertical ? 14 : 18} />
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center justify-center ${
        vertical ? 'flex-col gap-[0.5px]' : 'flex-row gap-[0.5px]'
      }`}
      title={`${houses} Ev`}
    >
      {Array.from({ length: houses }).map((_, i) => (
        <MonopolyHouseIcon key={i} size={vertical ? 10 : 11} />
      ))}
    </span>
  );
}

function SpecialSquareIcon({ square }: { square: SquareData }) {
  if (square.type === 'STATION') {
    const isAirport = square.name.includes('Havalimanı') || square.name.includes('Hvl');
    return isAirport ? (
      <ClassicPlaneStationGlyph className="w-4 h-4 sm:w-6 sm:h-5 lg:w-7 lg:h-5" />
    ) : (
      <ClassicShipStationGlyph className="w-4 h-4 sm:w-6 sm:h-5 lg:w-7 lg:h-5" />
    );
  }
  if (square.type === 'UTILITY') {
    return square.id === 12 ? (
      <ClassicUtilityTeaGlyph className="w-4 h-4 sm:w-6 sm:h-6" />
    ) : (
      <ClassicUtilityHazelnutGlyph className="w-4 h-4 sm:w-6 sm:h-6" />
    );
  }
  if (square.type === 'CHANCE') {
    // Match exact classic Monopoly Chance colors: bottom pink, top blue, right orange
    const color =
      square.id === 7 ? '#d93a96' : square.id === 22 ? '#29a9e1' : '#f7941d';
    return (
      <ChanceQuestionGlyph
        color={color}
        shadowColor="#111111"
        className="w-4 h-5 sm:w-6 sm:h-7 lg:w-7 lg:h-8"
      />
    );
  }
  if (square.type === 'COMMUNITY') {
    return <CommunityChestGlyph className="w-4 h-4 sm:w-6 sm:h-5 lg:w-7 lg:h-6" />;
  }
  if (square.type === 'TAX') {
    return (
      <ClassicTaxGlyph
        isLuxury={square.id === 38}
        className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6"
      />
    );
  }
  return null;
}

export function BoardSquare({
  square,
  property,
  owner,
  playersHere,
  side,
  isActiveTarget,
  onSelect,
}: BoardSquareProps) {
  const colorMeta = square.colorGroup ? COLOR_GROUP_META[square.colorGroup] : null;
  const mortgaged = Boolean(property?.mortgaged);
  const houses = property?.houses ?? 0;

  if (side === 'corner') {
    return (
      <button
        type="button"
        onClick={() => onSelect(square.id)}
        className={`relative flex flex-col items-center justify-center p-[2px] sm:p-1 text-center bg-[#cde6d0] border border-[#111111] hover:bg-[#bddcc1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ed1b24] overflow-hidden cursor-pointer select-none ${
          isActiveTarget ? 'ring-2 ring-inset ring-[#ed1b24] bg-[#e2f2d2]' : ''
        }`}
        aria-label={square.name}
      >
        {square.type === 'GO' && (
          <div className="w-full h-full flex flex-col items-center justify-between py-0.5 px-0.5">
            <div className="-rotate-[45deg] mt-0.5 sm:mt-1 flex flex-col items-center">
              <span className="text-[4.6px] sm:text-[6px] font-extrabold tracking-[0.02em] text-[#111111] leading-none">
                GEÇTİKÇE
              </span>
              <span className="text-[5.5px] sm:text-[7.2px] font-black text-[#111111] tabular-nums leading-tight">
                2.000 ₺ AL
              </span>
            </div>
            <div
              className="-rotate-[45deg] text-[10px] sm:text-[15px] lg:text-[17px] font-black tracking-tight text-[#111111] leading-none"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              BAŞLA
            </div>
            <div className="w-[82%] mb-0.5">
              <GoCornerArrow className="w-full h-2.5 sm:h-4" />
            </div>
          </div>
        )}

        {square.type === 'JAIL' && (
          <div className="relative w-full h-full bg-[#cde6d0] overflow-hidden">
            {/* Classic L-shaped Just Visiting lane */}
            <div className="absolute left-[2px] top-1/2 -translate-y-1/2 -rotate-90 origin-center text-[4.8px] sm:text-[6.5px] font-extrabold tracking-[0.08em] text-[#111111] whitespace-nowrap leading-none">
              SADECE
            </div>
            <div className="absolute bottom-[2px] inset-x-0 text-center text-[4.6px] sm:text-[6.2px] font-extrabold tracking-[0.04em] text-[#111111] leading-none">
              ZİYARET
            </div>
            {/* Classic flat orange prison cell with tilted black-barred box */}
            <div className="absolute top-0 right-0 w-[68%] h-[68%] bg-[#f7941d] border-l-[1.5px] border-b-[1.5px] border-[#111111] flex flex-col items-center justify-center overflow-hidden">
              <div className="w-[78%] h-[78%] bg-white border-[1.5px] border-[#111111] rotate-[-12deg] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 flex justify-evenly pointer-events-none">
                  <span className="w-[1.5px] h-full bg-[#111111]" />
                  <span className="w-[1.5px] h-full bg-[#111111]" />
                  <span className="w-[1.5px] h-full bg-[#111111]" />
                  <span className="w-[1.5px] h-full bg-[#111111]" />
                </div>
                <span className="relative z-10 text-[5.8px] sm:text-[7.5px] font-black tracking-tight text-[#111111] bg-white/90 px-0.5 leading-tight text-center">
                  KODES
                </span>
              </div>
            </div>
          </div>
        )}

        {square.type === 'FREE_PARKING' && (
          <div className="w-full h-full flex flex-col items-center justify-center gap-0">
            <span className="text-[5.2px] sm:text-[7px] font-extrabold tracking-[0.04em] text-[#111111] leading-none">
              ÜCRETSİZ
            </span>
            <FreeParkingTeaBadge className="w-7 h-7 sm:w-10 sm:h-10 lg:w-11 lg:h-11 my-[1px]" />
            <span className="text-[5.2px] sm:text-[7px] font-extrabold tracking-[0.03em] text-[#111111] leading-none">
              OTOPARK
            </span>
          </div>
        )}

        {square.type === 'GO_TO_JAIL' && (
          <div className="w-full h-full flex flex-col items-center justify-center gap-0">
            <span className="text-[5.5px] sm:text-[7.5px] font-extrabold tracking-[0.04em] text-[#111111] leading-none">
              KODESE
            </span>
            <GoToJailBadge className="w-6 h-6 sm:w-9 sm:h-9 lg:w-10 lg:h-10 my-[1px]" />
            <span className="text-[5.5px] sm:text-[7.5px] font-extrabold tracking-[0.04em] text-[#111111] leading-none">
              GİR!
            </span>
          </div>
        )}

        {playersHere.length > 0 && (
          <div className="absolute inset-0 z-20 flex flex-wrap items-center justify-center gap-0.5 p-0.5 pointer-events-none">
            {playersHere.map((p) => (
              <TokenIcon
                key={p.id}
                token={p.token}
                color={p.color}
                size={playersHere.length > 2 ? 17 : 22}
                className="animate-token-hop"
              />
            ))}
          </div>
        )}
      </button>
    );
  }

  const isHorizontal = side === 'left' || side === 'right';
  const bandClass =
    side === 'bottom'
      ? 'top-0 left-0 right-0 h-[25%] border-b-[1.5px]'
      : side === 'top'
      ? 'bottom-0 left-0 right-0 h-[25%] border-t-[1.5px]'
      : side === 'left'
      ? 'top-0 bottom-0 right-0 w-[25%] border-l-[1.5px]'
      : 'top-0 bottom-0 left-0 w-[25%] border-r-[1.5px]';

  const ownerBadgeClass =
    side === 'bottom'
      ? 'bottom-[2px] right-[2px]'
      : side === 'top'
      ? 'top-[2px] right-[2px]'
      : side === 'left'
      ? 'bottom-[2px] left-[2px]'
      : 'bottom-[2px] right-[2px]';

  const ownerStripClass =
    side === 'bottom'
      ? 'bottom-0 left-0 right-0 h-[3.5px]'
      : side === 'top'
      ? 'top-0 left-0 right-0 h-[3.5px]'
      : side === 'left'
      ? 'top-0 bottom-0 left-0 w-[3.5px]'
      : 'top-0 bottom-0 right-0 w-[3.5px]';

  const priceLabel =
    square.price !== undefined
      ? `${square.price}₺`
      : square.taxAmount !== undefined
      ? `${square.taxAmount}₺`
      : null;

  return (
    <button
      type="button"
      onClick={() => onSelect(square.id)}
      className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-[#cde6d0] border border-[#111111] hover:bg-[#bddcc1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ed1b24] cursor-pointer select-none ${
        mortgaged ? 'mortgaged-hatch opacity-85' : ''
      } ${isActiveTarget ? 'ring-2 ring-inset ring-[#ed1b24] bg-[#e2f2d2]' : ''}`}
      aria-label={`${square.name}${priceLabel ? ` - ${priceLabel}` : ''}`}
      title={square.name}
    >
      {/* Flat Classic Solid Monopoly Property Color Band with Houses / Hotels */}
      {colorMeta && (
        <div
          className={`absolute flex items-center justify-center ${bandClass} border-[#111111]`}
          style={{
            backgroundColor: colorMeta.hex,
          }}
        >
          <HouseGlyphs houses={houses} vertical={isHorizontal} />
        </div>
      )}

      {/* Owner Indicator Strip + tiny corner dot */}
      {owner && (
        <>
          <div
            className={`absolute ${ownerStripClass} z-10`}
            style={{ backgroundColor: owner.color }}
          />
          <span
            className={`hidden sm:block absolute ${ownerBadgeClass} z-10 w-[7px] h-[7px] rounded-full border border-[#fffaf0] shadow-sm`}
            style={{ backgroundColor: owner.color }}
          />
        </>
      )}

      {/* Content */}
      <div
        className={`flex flex-col items-center justify-between text-center leading-[1.04] w-full h-full z-[1] ${
          side === 'bottom'
            ? 'pt-[27%] pb-[3px] px-[2px]'
            : side === 'top'
            ? 'pb-[27%] pt-[3px] px-[2px]'
            : side === 'left'
            ? 'pr-[27%] pl-[3px] py-[2px]'
            : 'pl-[27%] pr-[3px] py-[2px]'
        }`}
      >
        <span
          className={`font-bold text-[#111111] tracking-[-0.02em] ${
            isHorizontal
              ? 'text-[5.5px] sm:text-[7.2px] lg:text-[8.2px] leading-[1.03]'
              : 'text-[5.5px] sm:text-[7.4px] lg:text-[8.4px] leading-[1.03]'
          } break-words line-clamp-2 max-w-full`}
        >
          {square.shortName}
        </span>

        {!colorMeta && (
          <div className="hidden sm:flex items-center justify-center my-auto">
            <SpecialSquareIcon square={square} />
          </div>
        )}

        {priceLabel && !mortgaged ? (
          <span className="font-mono tabular-nums text-[5.2px] sm:text-[6.8px] lg:text-[7.6px] font-bold text-[#111111] mt-auto">
            {priceLabel}
          </span>
        ) : mortgaged ? (
          <span className="text-[5.2px] sm:text-[6.6px] font-extrabold text-[#b30d14] mt-auto">
            İPOTEK
          </span>
        ) : (
          <span className="h-[2px]" aria-hidden="true" />
        )}
      </div>

      {/* Stacked Sculpted Metallic Tokens */}
      {playersHere.length > 0 && (
        <div className="absolute inset-0 z-20 flex flex-wrap items-center justify-center gap-[2px] p-[2px] pointer-events-none">
          {playersHere.map((p) => (
            <TokenIcon
              key={p.id}
              token={p.token}
              color={p.color}
              size={playersHere.length > 2 ? 16 : 21}
              className="animate-token-hop"
            />
          ))}
        </div>
      )}
    </button>
  );
}
