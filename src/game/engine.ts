import {
  ALL_CARDS_BY_ID,
  CHANCE_CARDS,
  COMMUNITY_CARDS,
  GO_SALARY,
  JAIL_BAIL,
  STATION_IDS,
  UTILITY_IDS,
  formatMoney,
  shuffleIds,
} from './boardData';
import {
  calculateRent,
  canBuildHouse,
  canMortgage,
  canSellHouse,
  canUnmortgage,
  createInitialProperties,
  getNearestSquare,
  getRepairCost,
  getSquare,
  groupHasBuildings,
  isOwnable,
} from './rules';
import {
  LogEntry,
  Player,
  PropertyState,
  RoomStateDoc,
  TradeOffer,
} from './types';
import { toStringKeyedProperties } from '../firebase/rooms';

function addLog(
  logs: LogEntry[],
  turn: number,
  text: string,
  tone: LogEntry['tone'],
  playerColor?: string
): LogEntry[] {
  return [
    ...logs,
    {
      id: Date.now() + Math.floor(Math.random() * 999),
      turn,
      text,
      tone,
      playerColor,
    },
  ].slice(-40);
}

function getNumericProps(props: Record<string, PropertyState>): Record<number, PropertyState> {
  const out: Record<number, PropertyState> = {};
  for (const [k, v] of Object.entries(props)) {
    out[Number(k)] = v;
  }
  return out;
}

function checkWinner(state: RoomStateDoc, players: Player[], logs: LogEntry[]) {
  const alive = players.filter((p) => !p.bankrupt);
  if (alive.length <= 1) {
    const winner = alive[0];
    return {
      status: 'finished' as const,
      winnerId: winner ? winner.id : null,
      finishedAt: Date.now(),
      logs: addLog(
        logs,
        state.turnCount,
        `${winner?.name ?? 'Kazanan'} Karadeniz’in tek Emlak Kralı oldu!`,
        'win',
        winner?.color
      ),
    };
  }
  return null;
}

function resolveLanding(
  state: RoomStateDoc,
  playersInput: Player[],
  propsInput: Record<string, PropertyState>,
  logsInput: LogEntry[],
  playerIdx: number,
  diceTotal: number,
  overrideMultiplier?: number
): Partial<RoomStateDoc> {
  const players = playersInput.map((p) => ({ ...p }));
  const properties = { ...propsInput };
  let logs = [...logsInput];
  let freeParkingPot = state.freeParkingPot;
  const player = players[playerIdx];
  const sq = getSquare(player.position);

  // Corner / Neutral
  if (sq.type === 'GO') {
    logs = addLog(logs, state.turnCount, `${player.name} Başlangıç karesine geldi.`, 'money', player.color);
    return { players, properties, logs, phase: 'END_TURN', pendingBuy: null, pendingDebt: null };
  }

  if (sq.type === 'JAIL') {
    logs = addLog(logs, state.turnCount, `${player.name} KODES karesinde ziyaretçi.`, 'neutral', player.color);
    return { players, properties, logs, phase: 'END_TURN', pendingBuy: null, pendingDebt: null };
  }

  if (sq.type === 'FREE_PARKING') {
    if (state.houseRulesFreeParking && freeParkingPot > 0) {
      player.cash += freeParkingPot;
      logs = addLog(
        logs,
        state.turnCount,
        `${player.name} Ücretsiz Otopark’tan ${formatMoney(freeParkingPot)} havuzu topladı!`,
        'money',
        player.color
      );
      freeParkingPot = 0;
    } else {
      logs = addLog(logs, state.turnCount, `${player.name} Ücretsiz Otopark’ta mola verdi.`, 'neutral', player.color);
    }
    return { players, properties, logs, freeParkingPot, phase: 'END_TURN', pendingBuy: null, pendingDebt: null };
  }

  if (sq.type === 'GO_TO_JAIL') {
    player.position = 10;
    player.inJail = true;
    player.jailTurns = 0;
    player.doublesCount = 0;
    logs = addLog(logs, state.turnCount, `${player.name} doğrudan KODES’e gönderildi!`, 'jail', player.color);
    return { players, properties, logs, phase: 'END_TURN', lastRollWasDouble: false, pendingBuy: null, pendingDebt: null };
  }

  if (sq.type === 'TAX') {
    const amount = sq.taxAmount ?? 100;
    if (player.cash >= amount) {
      player.cash -= amount;
      if (state.houseRulesFreeParking) freeParkingPot += amount;
      logs = addLog(
        logs,
        state.turnCount,
        `${player.name} ${sq.name} olarak ${formatMoney(amount)} ödedi.`,
        'warn',
        player.color
      );
      return { players, properties, logs, freeParkingPot, phase: 'END_TURN', pendingBuy: null, pendingDebt: null };
    }
    return {
      players,
      properties,
      logs: addLog(
        logs,
        state.turnCount,
        `${player.name} ${sq.name} için ${formatMoney(amount)} borçlandı.`,
        'warn',
        player.color
      ),
      pendingDebt: {
        debtorId: player.id,
        creditorId: null,
        amount,
        reason: sq.name,
      },
      phase: 'DEBT',
    };
  }

  if (sq.type === 'CHANCE' || sq.type === 'COMMUNITY') {
    const isChance = sq.type === 'CHANCE';
    let deck = isChance ? [...state.chanceDeck] : [...state.communityDeck];
    if (deck.length === 0) {
      deck = shuffleIds((isChance ? CHANCE_CARDS : COMMUNITY_CARDS).map((c) => c.id));
    }
    const cardId = deck.shift()!;
    deck.push(cardId);
    const card = ALL_CARDS_BY_ID[cardId];
    logs = addLog(
      logs,
      state.turnCount,
      `${player.name} ${isChance ? 'Şans' : 'Kamu Fonu'} kartı çekti: “${card.title}”.`,
      'card',
      player.color
    );
    return {
      players,
      properties,
      logs,
      activeCardId: cardId,
      chanceDeck: isChance ? deck : state.chanceDeck,
      communityDeck: isChance ? state.communityDeck : deck,
      phase: 'CARD_REVEAL',
    };
  }

  // Ownable squares
  if (isOwnable(sq)) {
    const prop = properties[String(sq.id)] ?? { ownerId: null, houses: 0, mortgaged: false };
    if (prop.ownerId === null) {
      return {
        players,
        properties,
        logs: addLog(
          logs,
          state.turnCount,
          `${player.name} sahipsiz ${sq.name} (${formatMoney(sq.price ?? 0)}) karesine geldi.`,
          'neutral',
          player.color
        ),
        pendingBuy: { squareId: sq.id, playerId: player.id },
        phase: 'BUY_DECISION',
      };
    }

    if (prop.ownerId === player.id) {
      logs = addLog(logs, state.turnCount, `${player.name} kendi mülkü olan ${sq.name} karesinde.`, 'neutral', player.color);
      return { players, properties, logs, phase: 'END_TURN', pendingBuy: null };
    }

    const owner = players.find((p) => p.id === prop.ownerId);
    if (!owner || owner.bankrupt || prop.mortgaged) {
      logs = addLog(
        logs,
        state.turnCount,
        `${sq.name} ipotekli olduğu için kira ödenmedi.`,
        'neutral',
        player.color
      );
      return { players, properties, logs, phase: 'END_TURN' };
    }

    const rent = calculateRent(sq.id, getNumericProps(properties), diceTotal, overrideMultiplier);
    if (player.cash >= rent) {
      player.cash -= rent;
      owner.cash += rent;
      logs = addLog(
        logs,
        state.turnCount,
        `${player.name}, ${owner.name} adlı oyuncuya ${sq.name} kirası olarak ${formatMoney(rent)} ödedi.`,
        'money',
        player.color
      );
      return { players, properties, logs, phase: 'END_TURN', pendingBuy: null, pendingDebt: null };
    }

    return {
      players,
      properties,
      logs: addLog(
        logs,
        state.turnCount,
        `${player.name}, ${owner.name} için ${formatMoney(rent)} kira borçlandı (${sq.name}).`,
        'warn',
        player.color
      ),
      pendingDebt: {
        debtorId: player.id,
        creditorId: owner.id,
        amount: rent,
        reason: `${sq.name} kirası`,
      },
      phase: 'DEBT',
    };
  }

  return { players, properties, logs, phase: 'END_TURN' };
}

export function applyDiceRoll(
  state: RoomStateDoc,
  d1: number,
  d2: number
): Partial<RoomStateDoc> {
  const players = state.players.map((p) => ({ ...p }));
  const playerIdx = state.currentPlayerIndex;
  const player = players[playerIdx];
  if (!player || player.bankrupt || state.phase !== 'ROLL') return {};

  const isDouble = d1 === d2;
  const total = d1 + d2;
  let logs = addLog(
    state.logs,
    state.turnCount,
    `${player.name} zar attı: ${d1} + ${d2} = ${total}${isDouble ? ' (ÇİFT!)' : ''}.`,
    'neutral',
    player.color
  );

  // Jail handling
  if (player.inJail) {
    if (isDouble) {
      player.inJail = false;
      player.jailTurns = 0;
      player.doublesCount = 0;
      player.position = (player.position + total) % 40;
      logs = addLog(logs, state.turnCount, `${player.name} çift zar atıp KODES’ten çıktı!`, 'money', player.color);
      const land = resolveLanding(state, players, state.properties, logs, playerIdx, total);
      return {
        dice: [d1, d2],
        hasRolledThisTurn: true,
        lastRollWasDouble: false,
        ...land,
      };
    }

    player.jailTurns += 1;
    if (player.jailTurns >= 3) {
      player.inJail = false;
      player.jailTurns = 0;
      if (player.cash >= JAIL_BAIL) {
        player.cash -= JAIL_BAIL;
        player.position = (player.position + total) % 40;
        logs = addLog(logs, state.turnCount, `${player.name} 3. turda ${formatMoney(JAIL_BAIL)} kefalet ödeyip KODES’ten çıktı.`, 'warn', player.color);
        const land = resolveLanding(state, players, state.properties, logs, playerIdx, total);
        return {
          dice: [d1, d2],
          hasRolledThisTurn: true,
          lastRollWasDouble: false,
          ...land,
        };
      }
      return {
        players,
        dice: [d1, d2],
        hasRolledThisTurn: true,
        lastRollWasDouble: false,
        logs: addLog(logs, state.turnCount, `${player.name} ${formatMoney(JAIL_BAIL)} kefalet ödeyemedi.`, 'warn', player.color),
        pendingDebt: {
          debtorId: player.id,
          creditorId: null,
          amount: JAIL_BAIL,
          reason: 'Kodes kefaleti',
        },
        phase: 'DEBT',
      };
    }

    logs = addLog(logs, state.turnCount, `${player.name} KODES’te kaldı (${player.jailTurns}/3).`, 'jail', player.color);
    return {
      players,
      dice: [d1, d2],
      hasRolledThisTurn: true,
      lastRollWasDouble: false,
      logs,
      phase: 'END_TURN',
    };
  }

  // 3 consecutive doubles -> Jail
  if (isDouble) {
    player.doublesCount += 1;
    if (player.doublesCount >= 3) {
      player.doublesCount = 0;
      player.inJail = true;
      player.jailTurns = 0;
      player.position = 10;
      logs = addLog(
        logs,
        state.turnCount,
        `${player.name} üst üste 3 kez çift attığı için doğrudan KODES’e gitti!`,
        'jail',
        player.color
      );
      return {
        players,
        dice: [d1, d2],
        hasRolledThisTurn: true,
        lastRollWasDouble: false,
        logs,
        phase: 'END_TURN',
      };
    }
  } else {
    player.doublesCount = 0;
  }

  const prevPos = player.position;
  player.position = (prevPos + total) % 40;
  if (prevPos + total >= 40) {
    player.cash += GO_SALARY;
    logs = addLog(logs, state.turnCount, `${player.name} BAŞLANGIÇ’tan geçti: +${formatMoney(GO_SALARY)}!`, 'money', player.color);
  }

  const land = resolveLanding(state, players, state.properties, logs, playerIdx, total);
  return {
    dice: [d1, d2],
    hasRolledThisTurn: true,
    lastRollWasDouble: isDouble && !player.inJail,
    ...land,
  };
}

export function applyPayJail(state: RoomStateDoc): Partial<RoomStateDoc> {
  const players = state.players.map((p) => ({ ...p }));
  const player = players[state.currentPlayerIndex];
  if (!player || !player.inJail || player.cash < JAIL_BAIL) return {};
  player.cash -= JAIL_BAIL;
  player.inJail = false;
  player.jailTurns = 0;
  return {
    players,
    freeParkingPot: state.houseRulesFreeParking ? state.freeParkingPot + JAIL_BAIL : state.freeParkingPot,
    logs: addLog(state.logs, state.turnCount, `${player.name} ${formatMoney(JAIL_BAIL)} kefalet ödeyip KODES’ten çıktı.`, 'money', player.color),
  };
}

export function applyUseJailCard(state: RoomStateDoc): Partial<RoomStateDoc> {
  const players = state.players.map((p) => ({ ...p }));
  const player = players[state.currentPlayerIndex];
  if (!player || !player.inJail || player.jailFreeCards <= 0) return {};
  player.jailFreeCards -= 1;
  player.inJail = false;
  player.jailTurns = 0;
  return {
    players,
    logs: addLog(state.logs, state.turnCount, `${player.name} çıkış kartıyla KODES’ten çıktı.`, 'card', player.color),
  };
}

export function applyBuyProperty(state: RoomStateDoc): Partial<RoomStateDoc> {
  if (!state.pendingBuy) return {};
  const players = state.players.map((p) => ({ ...p }));
  const properties = { ...state.properties };
  const player = players.find((p) => p.id === state.pendingBuy!.playerId);
  const sq = getSquare(state.pendingBuy.squareId);
  const price = sq.price ?? 0;
  if (!player || player.cash < price) return {};

  player.cash -= price;
  properties[String(sq.id)] = { ownerId: player.id, houses: 0, mortgaged: false };

  return {
    players,
    properties,
    pendingBuy: null,
    phase: 'END_TURN',
    logs: addLog(
      state.logs,
      state.turnCount,
      `${player.name}, ${sq.name} tapusunu ${formatMoney(price)} karşılığında satın aldı.`,
      'buy',
      player.color
    ),
  };
}

export function applyStartAuction(state: RoomStateDoc): Partial<RoomStateDoc> {
  if (!state.pendingBuy) return {};
  const sq = getSquare(state.pendingBuy.squareId);
  const activeBidderIds = state.players.filter((p) => !p.bankrupt).map((p) => p.id);
  return {
    pendingBuy: null,
    phase: 'AUCTION',
    auction: {
      squareId: sq.id,
      currentBid: 0,
      highestBidderId: null,
      activeBidderIds,
      turnIndex: 0,
      lastActionText: `${sq.name} için açık artırma başladı!`,
    },
    logs: addLog(state.logs, state.turnCount, `${sq.name} açık artırmaya çıkarıldı.`, 'neutral'),
  };
}

export function applyAuctionBid(state: RoomStateDoc, amount: number): Partial<RoomStateDoc> {
  const auction = state.auction;
  if (!auction || auction.activeBidderIds.length === 0) return {};
  const idx = auction.turnIndex % auction.activeBidderIds.length;
  const bidderId = auction.activeBidderIds[idx];
  const bidder = state.players.find((p) => p.id === bidderId);
  if (!bidder || bidder.cash < amount || amount <= auction.currentBid) return {};

  return {
    auction: {
      ...auction,
      currentBid: amount,
      highestBidderId: bidderId,
      turnIndex: (idx + 1) % auction.activeBidderIds.length,
      lastActionText: `${bidder.name} ${formatMoney(amount)} teklif verdi!`,
    },
  };
}

export function applyAuctionPass(state: RoomStateDoc): Partial<RoomStateDoc> {
  const auction = state.auction;
  if (!auction || auction.activeBidderIds.length === 0) return {};
  const idx = auction.turnIndex % auction.activeBidderIds.length;
  const passingId = auction.activeBidderIds[idx];
  const passingPlayer = state.players.find((p) => p.id === passingId);
  const remaining = auction.activeBidderIds.filter((id) => id !== passingId);
  const sq = getSquare(auction.squareId);

  if (remaining.length === 0) {
    return {
      auction: null,
      phase: 'END_TURN',
      logs: addLog(state.logs, state.turnCount, `${sq.name} açık artırmada satılmadı.`, 'neutral'),
    };
  }

  if (remaining.length === 1 && auction.highestBidderId !== null) {
    const winnerId = auction.highestBidderId;
    const players = state.players.map((p) => ({ ...p }));
    const winner = players.find((p) => p.id === winnerId);
    const properties = { ...state.properties };
    if (winner && winner.cash >= auction.currentBid) {
      winner.cash -= auction.currentBid;
      properties[String(sq.id)] = { ownerId: winner.id, houses: 0, mortgaged: false };
      return {
        players,
        properties,
        auction: null,
        phase: 'END_TURN',
        logs: addLog(
          state.logs,
          state.turnCount,
          `${winner.name}, ${sq.name} mülkünü açık artırmada ${formatMoney(auction.currentBid)} karşılığında kazandı!`,
          'buy',
          winner.color
        ),
      };
    }
  }

  return {
    auction: {
      ...auction,
      activeBidderIds: remaining,
      turnIndex: idx % remaining.length,
      lastActionText: `${passingPlayer?.name ?? 'Oyuncu'} açık artırmadan çekildi.`,
    },
  };
}

export function applyCardEffect(state: RoomStateDoc): Partial<RoomStateDoc> {
  if (!state.activeCardId) return { phase: 'END_TURN' };
  const card = ALL_CARDS_BY_ID[state.activeCardId];
  if (!card) return { activeCardId: null, phase: 'END_TURN' };

  const players = state.players.map((p) => ({ ...p }));
  const properties = { ...state.properties };
  let logs = [...state.logs];
  let freeParkingPot = state.freeParkingPot;
  const playerIdx = state.currentPlayerIndex;
  const player = players[playerIdx];
  const act = card.action;

  if (act.kind === 'CASH') {
    if (act.amount >= 0) {
      player.cash += act.amount;
      return {
        players,
        activeCardId: null,
        phase: 'END_TURN',
        logs: addLog(logs, state.turnCount, `${player.name} karttan ${formatMoney(act.amount)} kazandı.`, 'money', player.color),
      };
    }
    const owe = Math.abs(act.amount);
    if (player.cash >= owe) {
      player.cash -= owe;
      if (state.houseRulesFreeParking) freeParkingPot += owe;
      return {
        players,
        freeParkingPot,
        activeCardId: null,
        phase: 'END_TURN',
        logs: addLog(logs, state.turnCount, `${player.name} kart gereği ${formatMoney(owe)} ödedi.`, 'warn', player.color),
      };
    }
    return {
      players,
      activeCardId: null,
      pendingDebt: { debtorId: player.id, creditorId: null, amount: owe, reason: card.title },
      phase: 'DEBT',
      logs,
    };
  }

  if (act.kind === 'JAIL_FREE') {
    player.jailFreeCards += 1;
    return {
      players,
      activeCardId: null,
      phase: 'END_TURN',
      logs: addLog(logs, state.turnCount, `${player.name} Kodes’ten Çıkış Kartı sakladı.`, 'card', player.color),
    };
  }

  if (act.kind === 'GO_TO_JAIL') {
    player.position = 10;
    player.inJail = true;
    player.jailTurns = 0;
    player.doublesCount = 0;
    return {
      players,
      activeCardId: null,
      lastRollWasDouble: false,
      phase: 'END_TURN',
      logs: addLog(logs, state.turnCount, `${player.name} kart gereği Kodese girdi!`, 'jail', player.color),
    };
  }

  if (act.kind === 'MOVE_TO') {
    const prev = player.position;
    player.position = act.target;
    if (act.collectGo && act.target < prev) {
      player.cash += GO_SALARY;
      logs = addLog(logs, state.turnCount, `${player.name} BAŞLANGIÇ’tan geçti: +${formatMoney(GO_SALARY)}!`, 'money', player.color);
    } else if (act.target === 0 && prev !== 0) {
      player.cash += GO_SALARY;
      logs = addLog(logs, state.turnCount, `${player.name} BAŞLANGIÇ karesine ulaştı: +${formatMoney(GO_SALARY)}!`, 'money', player.color);
    }
    const land = resolveLanding(state, players, properties, logs, playerIdx, state.dice[0] + state.dice[1]);
    return { activeCardId: null, ...land };
  }

  if (act.kind === 'MOVE_RELATIVE') {
    player.position = (player.position + act.steps + 40) % 40;
    const land = resolveLanding(state, players, properties, logs, playerIdx, state.dice[0] + state.dice[1]);
    return { activeCardId: null, ...land };
  }

  if (act.kind === 'NEAREST_STATION') {
    const target = getNearestSquare(player.position, STATION_IDS);
    if (target < player.position) {
      player.cash += GO_SALARY;
      logs = addLog(logs, state.turnCount, `${player.name} BAŞLANGIÇ’tan geçti: +${formatMoney(GO_SALARY)}!`, 'money', player.color);
    }
    player.position = target;
    const land = resolveLanding(state, players, properties, logs, playerIdx, state.dice[0] + state.dice[1], 2);
    return { activeCardId: null, ...land };
  }

  if (act.kind === 'NEAREST_UTILITY') {
    const target = getNearestSquare(player.position, UTILITY_IDS);
    if (target < player.position) {
      player.cash += GO_SALARY;
      logs = addLog(logs, state.turnCount, `${player.name} BAŞLANGIÇ’tan geçti: +${formatMoney(GO_SALARY)}!`, 'money', player.color);
    }
    player.position = target;
    const land = resolveLanding(state, players, properties, logs, playerIdx, state.dice[0] + state.dice[1], 10);
    return { activeCardId: null, ...land };
  }

  if (act.kind === 'REPAIRS') {
    const repair = getRepairCost(player.id, getNumericProps(properties), act.houseCost, act.hotelCost);
    if (repair.total === 0) {
      return {
        players,
        activeCardId: null,
        phase: 'END_TURN',
        logs: addLog(logs, state.turnCount, `${player.name} adına tadilat gerektiren bina yok.`, 'neutral', player.color),
      };
    }
    if (player.cash >= repair.total) {
      player.cash -= repair.total;
      if (state.houseRulesFreeParking) freeParkingPot += repair.total;
      return {
        players,
        freeParkingPot,
        activeCardId: null,
        phase: 'END_TURN',
        logs: addLog(
          logs,
          state.turnCount,
          `${player.name} tadilat için ${formatMoney(repair.total)} ödedi (${repair.houses} ev, ${repair.hotels} otel).`,
          'warn',
          player.color
        ),
      };
    }
    return {
      players,
      activeCardId: null,
      pendingDebt: { debtorId: player.id, creditorId: null, amount: repair.total, reason: card.title },
      phase: 'DEBT',
      logs,
    };
  }

  if (act.kind === 'COLLECT_FROM_ALL') {
    let collected = 0;
    for (const p of players) {
      if (p.id === player.id || p.bankrupt) continue;
      const give = Math.min(p.cash, act.amount);
      p.cash -= give;
      collected += give;
    }
    player.cash += collected;
    return {
      players,
      activeCardId: null,
      phase: 'END_TURN',
      logs: addLog(logs, state.turnCount, `${player.name} diğer oyunculardan toplam ${formatMoney(collected)} topladı.`, 'money', player.color),
    };
  }

  if (act.kind === 'PAY_ALL') {
    const activeOthers = players.filter((p) => p.id !== player.id && !p.bankrupt);
    const total = activeOthers.length * act.amount;
    if (player.cash >= total) {
      player.cash -= total;
      for (const p of activeOthers) p.cash += act.amount;
      return {
        players,
        activeCardId: null,
        phase: 'END_TURN',
        logs: addLog(logs, state.turnCount, `${player.name} her oyuncuya ${formatMoney(act.amount)} ödedi.`, 'warn', player.color),
      };
    }
    return {
      players,
      activeCardId: null,
      pendingDebt: { debtorId: player.id, creditorId: null, amount: total, reason: card.title },
      phase: 'DEBT',
      logs,
    };
  }

  return { activeCardId: null, phase: 'END_TURN' };
}

export function applyBuildHouse(state: RoomStateDoc, actorId: number, squareId: number): Partial<RoomStateDoc> {
  const players = state.players.map((p) => ({ ...p }));
  const properties = { ...state.properties };
  const player = players.find((p) => p.id === actorId);
  const sq = getSquare(squareId);
  if (!player || !sq.houseCost) return {};
  const check = canBuildHouse(player, squareId, getNumericProps(properties));
  if (!check.allowed) return {};

  player.cash -= sq.houseCost;
  const cur = properties[String(squareId)];
  const nextHouses = (cur?.houses ?? 0) + 1;
  properties[String(squareId)] = { ...cur, houses: nextHouses };

  return {
    players,
    properties,
    logs: addLog(
      state.logs,
      state.turnCount,
      `${player.name}, ${sq.name} üzerine ${nextHouses === 5 ? 'Otel' : `${nextHouses}. Ev`} kurdu.`,
      'buy',
      player.color
    ),
  };
}

export function applySellHouse(state: RoomStateDoc, actorId: number, squareId: number): Partial<RoomStateDoc> {
  const players = state.players.map((p) => ({ ...p }));
  const properties = { ...state.properties };
  const player = players.find((p) => p.id === actorId);
  const sq = getSquare(squareId);
  if (!player || !sq.houseCost) return {};
  const check = canSellHouse(player, squareId, getNumericProps(properties));
  if (!check.allowed) return {};

  const refund = Math.floor(sq.houseCost / 2);
  player.cash += refund;
  const cur = properties[String(squareId)];
  properties[String(squareId)] = { ...cur, houses: Math.max(0, cur.houses - 1) };

  return {
    players,
    properties,
    logs: addLog(state.logs, state.turnCount, `${player.name}, ${sq.name} binasını satıp ${formatMoney(refund)} aldı.`, 'money', player.color),
  };
}

export function applyMortgage(state: RoomStateDoc, actorId: number, squareId: number): Partial<RoomStateDoc> {
  const players = state.players.map((p) => ({ ...p }));
  const properties = { ...state.properties };
  const player = players.find((p) => p.id === actorId);
  const sq = getSquare(squareId);
  if (!player) return {};
  const check = canMortgage(player, squareId, getNumericProps(properties));
  if (!check.allowed) return {};

  const value = sq.mortgage ?? Math.floor((sq.price ?? 0) / 2);
  player.cash += value;
  const cur = properties[String(squareId)];
  properties[String(squareId)] = { ...cur, mortgaged: true };

  return {
    players,
    properties,
    logs: addLog(state.logs, state.turnCount, `${player.name}, ${sq.name} mülkünü ipotek etti (+${formatMoney(value)}).`, 'warn', player.color),
  };
}

export function applyUnmortgage(state: RoomStateDoc, actorId: number, squareId: number): Partial<RoomStateDoc> {
  const players = state.players.map((p) => ({ ...p }));
  const properties = { ...state.properties };
  const player = players.find((p) => p.id === actorId);
  const sq = getSquare(squareId);
  if (!player) return {};
  const check = canUnmortgage(player, squareId, getNumericProps(properties));
  if (!check.allowed) return {};

  player.cash -= check.cost;
  const cur = properties[String(squareId)];
  properties[String(squareId)] = { ...cur, mortgaged: false };

  return {
    players,
    properties,
    logs: addLog(state.logs, state.turnCount, `${player.name}, ${sq.name} ipoteğini kaldırdı (-${formatMoney(check.cost)}).`, 'buy', player.color),
  };
}

export function applyPayDebt(state: RoomStateDoc): Partial<RoomStateDoc> {
  if (!state.pendingDebt) return {};
  const players = state.players.map((p) => ({ ...p }));
  const debtor = players.find((p) => p.id === state.pendingDebt!.debtorId);
  if (!debtor || debtor.cash < state.pendingDebt.amount) return {};

  debtor.cash -= state.pendingDebt.amount;
  let freeParkingPot = state.freeParkingPot;
  if (state.pendingDebt.creditorId !== null) {
    const creditor = players.find((p) => p.id === state.pendingDebt!.creditorId);
    if (creditor) creditor.cash += state.pendingDebt.amount;
  } else if (state.houseRulesFreeParking) {
    freeParkingPot += state.pendingDebt.amount;
  }

  return {
    players,
    freeParkingPot,
    pendingDebt: null,
    phase: 'END_TURN',
    logs: addLog(
      state.logs,
      state.turnCount,
      `${debtor.name} borcunu ödedi (${formatMoney(state.pendingDebt.amount)}).`,
      'money',
      debtor.color
    ),
  };
}

export function applyDeclareBankruptcy(state: RoomStateDoc): Partial<RoomStateDoc> {
  const players = state.players.map((p) => ({ ...p }));
  const properties = { ...state.properties };
  const debtorId = state.pendingDebt?.debtorId ?? state.currentPlayerIndex;
  const creditorId = state.pendingDebt?.creditorId ?? null;
  const debtor = players.find((p) => p.id === debtorId);
  if (!debtor) return {};

  debtor.bankrupt = true;
  if (creditorId !== null) {
    const creditor = players.find((p) => p.id === creditorId);
    if (creditor) {
      creditor.cash += Math.max(0, debtor.cash);
      creditor.jailFreeCards += debtor.jailFreeCards;
    }
  }
  debtor.cash = 0;
  debtor.jailFreeCards = 0;

  for (const [key, prop] of Object.entries(properties)) {
    if (prop.ownerId === debtor.id) {
      properties[key] = {
        ownerId: creditorId,
        houses: creditorId === null ? 0 : prop.houses,
        mortgaged: creditorId === null ? false : prop.mortgaged,
      };
    }
  }

  let logs = addLog(
    state.logs,
    state.turnCount,
    `${debtor.name} iflas etti!`,
    'warn',
    debtor.color
  );

  const win = checkWinner(state, players, logs);
  if (win) {
    return {
      players,
      properties,
      pendingDebt: null,
      phase: 'END_TURN',
      ...win,
    };
  }

  // Advance turn immediately
  let nextIdx = (state.currentPlayerIndex + 1) % players.length;
  for (let i = 0; i < players.length; i++) {
    if (!players[nextIdx].bankrupt) break;
    nextIdx = (nextIdx + 1) % players.length;
  }

  return {
    players,
    properties,
    pendingDebt: null,
    currentPlayerIndex: nextIdx,
    turnCount: state.turnCount + 1,
    hasRolledThisTurn: false,
    lastRollWasDouble: false,
    phase: 'ROLL',
    logs: addLog(logs, state.turnCount + 1, `Sıra ${players[nextIdx].name} adlı oyuncuda.`, 'neutral', players[nextIdx].color),
  };
}

export function applyEndTurn(state: RoomStateDoc): Partial<RoomStateDoc> {
  const players = state.players;
  const current = players[state.currentPlayerIndex];

  // If rolled doubles (and not in jail / not bankrupt), roll again!
  if (state.lastRollWasDouble && current && !current.inJail && !current.bankrupt) {
    return {
      phase: 'ROLL',
      hasRolledThisTurn: false,
      lastRollWasDouble: true,
    };
  }

  let nextIdx = (state.currentPlayerIndex + 1) % players.length;
  for (let i = 0; i < players.length; i++) {
    if (!players[nextIdx].bankrupt) break;
    nextIdx = (nextIdx + 1) % players.length;
  }

  return {
    currentPlayerIndex: nextIdx,
    turnCount: state.turnCount + 1,
    hasRolledThisTurn: false,
    lastRollWasDouble: false,
    phase: 'ROLL',
    pendingBuy: null,
    pendingDebt: null,
    activeCardId: null,
    logs: addLog(
      state.logs,
      state.turnCount + 1,
      `Sıra ${players[nextIdx].name} adlı oyuncuda.`,
      'neutral',
      players[nextIdx].color
    ),
  };
}

export function applyTradeAccept(state: RoomStateDoc, offer: TradeOffer): Partial<RoomStateDoc> {
  if (offer.status !== 'PENDING') {
    return { pendingTrade: null };
  }
  const players = state.players.map((p) => ({ ...p }));
  const properties = { ...state.properties };
  const numProps = getNumericProps(properties);
  const from = players.find((p) => p.id === offer.fromPlayerId);
  const to = players.find((p) => p.id === offer.toPlayerId);

  const expire = (reason: string) => ({
    pendingTrade: null,
    logs: addLog(state.logs, state.turnCount, `Takas geçersiz/süresi doldu: ${reason}`, 'warn'),
  });

  if (!from || !to || from.bankrupt || to.bankrupt) {
    return expire('oyunculardan biri iflas etmiş veya ayrılmış.');
  }

  const fromNextCash = from.cash - offer.offerCash + offer.requestCash;
  const toNextCash = to.cash - offer.requestCash + offer.offerCash;
  if (from.cash < offer.offerCash || to.cash < offer.requestCash || fromNextCash < 0 || toNextCash < 0) {
    return expire('yetersiz bakiye.');
  }

  // Strictly verify ownership & zero buildings across entire color groups
  for (const id of offer.offerPropertyIds) {
    const cur = properties[String(id)];
    const sq = getSquare(id);
    if (!cur || cur.ownerId !== from.id) return expire(`${sq.name} artık teklif edene ait değil.`);
    if (cur.houses > 0 || (sq.colorGroup && groupHasBuildings(sq.colorGroup, numProps))) {
      return expire(`${sq.name} grubunda Ev / Otel var.`);
    }
  }
  for (const id of offer.requestPropertyIds) {
    const cur = properties[String(id)];
    const sq = getSquare(id);
    if (!cur || cur.ownerId !== to.id) return expire(`${sq.name} artık alıcıya ait değil.`);
    if (cur.houses > 0 || (sq.colorGroup && groupHasBuildings(sq.colorGroup, numProps))) {
      return expire(`${sq.name} grubunda Ev / Otel var.`);
    }
  }

  from.cash = fromNextCash;
  to.cash = toNextCash;

  // Transfer properties while preserving mortgaged state
  for (const id of offer.offerPropertyIds) {
    const cur = properties[String(id)];
    properties[String(id)] = { ...cur, ownerId: to.id, houses: 0, mortgaged: cur.mortgaged };
  }
  for (const id of offer.requestPropertyIds) {
    const cur = properties[String(id)];
    properties[String(id)] = { ...cur, ownerId: from.id, houses: 0, mortgaged: cur.mortgaged };
  }

  return {
    players,
    properties,
    pendingTrade: null,
    logs: addLog(
      state.logs,
      state.turnCount,
      `${from.name} ile ${to.name} arasında takas başarıyla tamamlandı!`,
      'buy',
      from.color
    ),
  };
}

export function buildRematchState(current: RoomStateDoc): Partial<RoomStateDoc> {
  const players = current.players.map((p, idx) => ({
    ...p,
    id: idx,
    cash: current.startingCash,
    position: 0,
    inJail: false,
    jailTurns: 0,
    jailFreeCards: 0,
    bankrupt: false,
    doublesCount: 0,
  }));

  return {
    status: 'playing',
    turnCount: 1,
    currentPlayerIndex: 0,
    players,
    properties: toStringKeyedProperties(createInitialProperties()),
    dice: [1, 1],
    hasRolledThisTurn: false,
    lastRollWasDouble: false,
    phase: 'ROLL',
    pendingBuy: null,
    pendingDebt: null,
    activeCardId: null,
    auction: null,
    pendingTrade: null,
    chanceDeck: shuffleIds(CHANCE_CARDS.map((c) => c.id)),
    communityDeck: shuffleIds(COMMUNITY_CARDS.map((c) => c.id)),
    freeParkingPot: 0,
    winnerId: null,
    startedAt: Date.now(),
    finishedAt: null,
    logs: [
      {
        id: Date.now(),
        turn: 1,
        text: `Rövanş başladı! İlk sıra: ${players[0]?.name ?? ''}.`,
        tone: 'win',
        playerColor: players[0]?.color,
      },
    ],
  };
}
