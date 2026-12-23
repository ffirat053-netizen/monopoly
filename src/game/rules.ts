import { BOARD_SQUARES, COLOR_GROUP_META, STATION_IDS, UTILITY_IDS } from './boardData';
import { AIDifficulty, ColorGroup, Player, PropertyState, SquareData, TradeOffer } from './types';

export function getSquare(id: number): SquareData {
  return BOARD_SQUARES[((id % 40) + 40) % 40];
}

export function isOwnable(square: SquareData): boolean {
  return square.type === 'PROPERTY' || square.type === 'STATION' || square.type === 'UTILITY';
}

export function createInitialProperties(): Record<number, PropertyState> {
  const props: Record<number, PropertyState> = {};
  for (const sq of BOARD_SQUARES) {
    if (isOwnable(sq)) {
      props[sq.id] = { ownerId: null, houses: 0, mortgaged: false };
    }
  }
  return props;
}

export function ownsFullGroup(
  playerId: number,
  group: ColorGroup,
  properties: Record<number, PropertyState>
): boolean {
  return COLOR_GROUP_META[group].squares.every((sqId) => properties[sqId]?.ownerId === playerId);
}

export function groupHasMortgage(
  group: ColorGroup,
  properties: Record<number, PropertyState>
): boolean {
  return COLOR_GROUP_META[group].squares.some((sqId) => properties[sqId]?.mortgaged);
}

export function groupHasBuildings(
  group: ColorGroup,
  properties: Record<number, PropertyState>
): boolean {
  return COLOR_GROUP_META[group].squares.some((sqId) => (properties[sqId]?.houses ?? 0) > 0);
}

export function getOwnedCountInGroup(
  playerId: number,
  group: ColorGroup,
  properties: Record<number, PropertyState>
): number {
  return COLOR_GROUP_META[group].squares.filter((sqId) => properties[sqId]?.ownerId === playerId)
    .length;
}

export function getStationCount(
  playerId: number,
  properties: Record<number, PropertyState>
): number {
  return STATION_IDS.filter((sqId) => properties[sqId]?.ownerId === playerId).length;
}

export function getUtilityCount(
  playerId: number,
  properties: Record<number, PropertyState>
): number {
  return UTILITY_IDS.filter((sqId) => properties[sqId]?.ownerId === playerId).length;
}

export function calculateRent(
  squareId: number,
  properties: Record<number, PropertyState>,
  diceTotal: number,
  overrideMultiplier?: number
): number {
  const sq = getSquare(squareId);
  const prop = properties[squareId];
  if (!prop || prop.ownerId === null || prop.mortgaged) return 0;

  if (sq.type === 'PROPERTY' && sq.rent && sq.colorGroup) {
    if (prop.houses > 0) {
      return sq.rent[Math.min(prop.houses, 5)];
    }
    const base = sq.rent[0];
    return ownsFullGroup(prop.ownerId, sq.colorGroup, properties) ? base * 2 : base;
  }

  if (sq.type === 'STATION' && sq.rent) {
    const count = getStationCount(prop.ownerId, properties);
    const rent = sq.rent[Math.max(0, Math.min(count - 1, 3))];
    return overrideMultiplier ? rent * overrideMultiplier : rent;
  }

  if (sq.type === 'UTILITY') {
    const count = getUtilityCount(prop.ownerId, properties);
    const mult = overrideMultiplier ?? (count >= 2 ? 10 : 4);
    return diceTotal * mult;
  }

  return 0;
}

export function canBuildHouse(
  player: Player,
  squareId: number,
  properties: Record<number, PropertyState>
): { allowed: boolean; reason?: string } {
  const sq = getSquare(squareId);
  const prop = properties[squareId];
  if (sq.type !== 'PROPERTY' || !sq.colorGroup || !sq.houseCost || !prop) {
    return { allowed: false, reason: 'Bu kareye bina inşa edilemez.' };
  }
  if (prop.ownerId !== player.id) {
    return { allowed: false, reason: 'Bu mülk sana ait değil.' };
  }
  if (!ownsFullGroup(player.id, sq.colorGroup, properties)) {
    return { allowed: false, reason: 'Önce bu renk grubunun tamamına sahip olmalısın.' };
  }
  if (groupHasMortgage(sq.colorGroup, properties)) {
    return { allowed: false, reason: 'Grupta ipotekli mülk varken inşaat yapılamaz.' };
  }
  if (prop.houses >= 5) {
    return { allowed: false, reason: 'Bu mülkte zaten Otel var.' };
  }
  const groupIds = COLOR_GROUP_META[sq.colorGroup].squares;
  const minHouses = Math.min(...groupIds.map((id) => properties[id]?.houses ?? 0));
  if (prop.houses > minHouses) {
    return { allowed: false, reason: 'Eşit inşa kuralı: Önce grubun diğer arsalarına Ev kur.' };
  }
  if (player.cash < sq.houseCost) {
    return { allowed: false, reason: `Yetersiz bakiye (${sq.houseCost.toLocaleString('tr-TR')} ₺ gerekli).` };
  }
  return { allowed: true };
}

export function canSellHouse(
  player: Player,
  squareId: number,
  properties: Record<number, PropertyState>
): { allowed: boolean; reason?: string } {
  const sq = getSquare(squareId);
  const prop = properties[squareId];
  if (sq.type !== 'PROPERTY' || !sq.colorGroup || !prop) {
    return { allowed: false, reason: 'Bu karede satılacak bina yok.' };
  }
  if (prop.ownerId !== player.id) {
    return { allowed: false, reason: 'Bu mülk sana ait değil.' };
  }
  if (prop.houses <= 0) {
    return { allowed: false, reason: 'Bu mülkte henüz Ev yok.' };
  }
  const groupIds = COLOR_GROUP_META[sq.colorGroup].squares;
  const maxHouses = Math.max(...groupIds.map((id) => properties[id]?.houses ?? 0));
  if (prop.houses < maxHouses) {
    return { allowed: false, reason: 'Eşit satış kuralı: Önce en fazla Ev olan arsadan sat.' };
  }
  return { allowed: true };
}

export function canMortgage(
  player: Player,
  squareId: number,
  properties: Record<number, PropertyState>
): { allowed: boolean; reason?: string } {
  const sq = getSquare(squareId);
  const prop = properties[squareId];
  if (!isOwnable(sq) || !prop) {
    return { allowed: false, reason: 'İpotek edilemez.' };
  }
  if (prop.ownerId !== player.id) {
    return { allowed: false, reason: 'Bu mülk sana ait değil.' };
  }
  if (prop.mortgaged) {
    return { allowed: false, reason: 'Mülk zaten ipotekli.' };
  }
  if (sq.colorGroup && groupHasBuildings(sq.colorGroup, properties)) {
    return { allowed: false, reason: 'Önce Ev / Otel satılmalı.' };
  }
  return { allowed: true };
}

export function getUnmortgageCost(squareId: number): number {
  const sq = getSquare(squareId);
  const mortgage = sq.mortgage ?? Math.floor((sq.price ?? 0) / 2);
  return Math.ceil(mortgage * 1.1);
}

export function canUnmortgage(
  player: Player,
  squareId: number,
  properties: Record<number, PropertyState>
): { allowed: boolean; cost: number; reason?: string } {
  const sq = getSquare(squareId);
  const prop = properties[squareId];
  const cost = getUnmortgageCost(squareId);
  if (!isOwnable(sq) || !prop) {
    return { allowed: false, cost, reason: 'Geçersiz mülk.' };
  }
  if (prop.ownerId !== player.id) {
    return { allowed: false, cost, reason: 'Bu mülk sana ait değil.' };
  }
  if (!prop.mortgaged) {
    return { allowed: false, cost, reason: 'Mülk ipotekli değil.' };
  }
  if (player.cash < cost) {
    return { allowed: false, cost, reason: `Yetersiz bakiye (${cost.toLocaleString('tr-TR')} ₺ gerekli).` };
  }
  return { allowed: true, cost };
}

export function getPlayerProperties(
  playerId: number,
  properties: Record<number, PropertyState>
): number[] {
  return Object.entries(properties)
    .filter(([, p]) => p.ownerId === playerId)
    .map(([id]) => Number(id))
    .sort((a, b) => a - b);
}

export function getPlayerNetWorth(
  player: Player,
  properties: Record<number, PropertyState>
): number {
  let total = player.cash;
  for (const [idStr, prop] of Object.entries(properties)) {
    if (prop.ownerId !== player.id) continue;
    const sq = getSquare(Number(idStr));
    if (prop.mortgaged) {
      total += sq.mortgage ?? 0;
    } else {
      total += sq.price ?? 0;
    }
    if (prop.houses > 0 && sq.houseCost) {
      total += prop.houses * sq.houseCost;
    }
  }
  return total;
}

export function getPlayerLiquidationValue(
  player: Player,
  properties: Record<number, PropertyState>
): number {
  let total = player.cash;
  for (const [idStr, prop] of Object.entries(properties)) {
    if (prop.ownerId !== player.id) continue;
    const sq = getSquare(Number(idStr));
    if (prop.houses > 0 && sq.houseCost) {
      total += prop.houses * Math.floor(sq.houseCost / 2);
    }
    if (!prop.mortgaged) {
      total += sq.mortgage ?? Math.floor((sq.price ?? 0) / 2);
    }
  }
  return total;
}

export function getNearestSquare(from: number, targets: number[]): number {
  let best = targets[0];
  let bestDist = 999;
  for (const t of targets) {
    const dist = (t - from + 40) % 40;
    if (dist > 0 && dist < bestDist) {
      bestDist = dist;
      best = t;
    }
  }
  return best;
}

export function getRepairCost(
  playerId: number,
  properties: Record<number, PropertyState>,
  houseCost: number,
  hotelCost: number
): { houses: number; hotels: number; total: number } {
  let houses = 0;
  let hotels = 0;
  for (const prop of Object.values(properties)) {
    if (prop.ownerId !== playerId) continue;
    if (prop.houses === 5) hotels += 1;
    else houses += prop.houses;
  }
  return {
    houses,
    hotels,
    total: houses * houseCost + hotels * hotelCost,
  };
}

// --- AI Strategy Helpers ---

export function getAIReserve(difficulty: AIDifficulty): number {
  if (difficulty === 'easy') return 800;
  if (difficulty === 'medium') return 1800;
  return 2600;
}

export function aiShouldBuy(
  player: Player,
  squareId: number,
  properties: Record<number, PropertyState>
): boolean {
  const sq = getSquare(squareId);
  const price = sq.price ?? 0;
  if (player.cash < price) return false;

  const remaining = player.cash - price;
  const reserve = getAIReserve(player.difficulty);

  // Always buy if it completes a color monopoly
  if (sq.colorGroup) {
    const groupIds = COLOR_GROUP_META[sq.colorGroup].squares;
    const owned = groupIds.filter((id) => properties[id]?.ownerId === player.id).length;
    if (owned === groupIds.length - 1 && remaining >= 200) return true;
  }

  // Easy AI buys greedily if affordable
  if (player.difficulty === 'easy') {
    return remaining >= 300 || Math.random() < 0.65;
  }

  // Stations are great value
  if (sq.type === 'STATION' && remaining >= reserve * 0.4) return true;

  // Hard AI blocks opponent monopolies
  if (player.difficulty === 'hard' && sq.colorGroup) {
    const groupIds = COLOR_GROUP_META[sq.colorGroup].squares;
    const oppOwned = groupIds.filter((id) => {
      const owner = properties[id]?.ownerId;
      return owner !== null && owner !== player.id;
    }).length;
    if (oppOwned >= groupIds.length - 1 && remaining >= 600) return true;
  }

  return remaining >= reserve || price <= 1400;
}

export function aiMaxAuctionBid(
  player: Player,
  squareId: number,
  properties: Record<number, PropertyState>
): number {
  const sq = getSquare(squareId);
  const price = sq.price ?? 0;
  const reserve = getAIReserve(player.difficulty) * 0.5;
  let multiplier = player.difficulty === 'hard' ? 1.15 : player.difficulty === 'medium' ? 0.95 : 0.8;

  if (sq.colorGroup) {
    const groupIds = COLOR_GROUP_META[sq.colorGroup].squares;
    const myOwned = groupIds.filter((id) => properties[id]?.ownerId === player.id).length;
    if (myOwned === groupIds.length - 1) multiplier = 1.45;
  }

  return Math.max(0, Math.min(player.cash - reserve, Math.floor(price * multiplier)));
}

export function aiShouldPayJail(
  player: Player,
  properties: Record<number, PropertyState>
): 'CARD' | 'PAY' | 'ROLL' {
  if (player.jailFreeCards > 0) return 'CARD';
  // Count opponent hotels/developed monopolies
  const oppDanger = Object.values(properties).filter(
    (p) => p.ownerId !== null && p.ownerId !== player.id && p.houses >= 3
  ).length;
  if (player.difficulty === 'hard' && oppDanger >= 2) return 'ROLL';
  if (player.cash >= 2200 && player.jailTurns === 0) return 'PAY';
  return 'ROLL';
}

export function aiPickBestBuildSquare(
  player: Player,
  properties: Record<number, PropertyState>
): number | null {
  const reserve = getAIReserve(player.difficulty);
  let bestId: number | null = null;
  let bestScore = -1;

  for (const [idStr, prop] of Object.entries(properties)) {
    const id = Number(idStr);
    if (prop.ownerId !== player.id) continue;
    const sq = getSquare(id);
    if (sq.type !== 'PROPERTY' || !sq.houseCost) continue;
    const check = canBuildHouse(player, id, properties);
    if (!check.allowed) continue;
    if (player.cash - sq.houseCost < reserve && player.difficulty !== 'easy') continue;

    // Prefer orange, red, yellow, lightBlue high-ROI groups
    let score = sq.rent ? sq.rent[prop.houses + 1] / sq.houseCost : 1;
    if (sq.colorGroup === 'orange' || sq.colorGroup === 'red') score *= 1.3;
    if (prop.houses === 2) score *= 1.25; // Sweet spot 3 houses jump!
    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }
  return bestId;
}

export function evaluateTradeValue(
  offer: TradeOffer,
  forPlayerId: number,
  properties: Record<number, PropertyState>
): number {
  const isRecipient = offer.toPlayerId === forPlayerId;
  const incomingProps = isRecipient ? offer.offerPropertyIds : offer.requestPropertyIds;
  const outgoingProps = isRecipient ? offer.requestPropertyIds : offer.offerPropertyIds;
  const incomingCash = isRecipient ? offer.offerCash : offer.requestCash;
  const outgoingCash = isRecipient ? offer.requestCash : offer.offerCash;
  const incomingJail = isRecipient ? offer.offerJailCards : offer.requestJailCards;
  const outgoingJail = isRecipient ? offer.requestJailCards : offer.offerJailCards;

  const scoreProps = (propIds: number[], isIncoming: boolean) => {
    let val = 0;
    for (const id of propIds) {
      const sq = getSquare(id);
      const prop = properties[id];
      const base = (sq.price ?? 0) * (prop?.mortgaged ? 0.65 : 1);
      let bonus = 1;
      if (sq.colorGroup) {
        const groupIds = COLOR_GROUP_META[sq.colorGroup].squares;
        const ownedByMe = groupIds.filter((g) => properties[g]?.ownerId === forPlayerId).length;
        const incomingInGroup = isIncoming
          ? incomingProps.filter((g) => groupIds.includes(g)).length
          : 0;
        if (isIncoming && ownedByMe + incomingInGroup === groupIds.length) {
          bonus = 1.65;
        } else if (!isIncoming && ownedByMe >= groupIds.length - 1) {
          bonus = 1.5;
        }
      }
      val += base * bonus;
    }
    return val;
  };

  return (
    incomingCash +
    incomingJail * 500 +
    scoreProps(incomingProps, true) -
    (outgoingCash + outgoingJail * 500 + scoreProps(outgoingProps, false))
  );
}
