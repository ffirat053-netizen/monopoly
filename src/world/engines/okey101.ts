// 101 Okey engine:
// 106 tiles, 4 players (22/21 deal), run/set & pair (5+ çift) opening validation,
// minimum 101 point opening rule, laying off (işleme), finishing & hand-end scoring.

import {
  type OkeyTile,
  OKEY_COLOR_META,
  computeOkeyFromIndicator,
  createOkeyDeck106,
  effectiveTileValue,
  isOkeyWildcard,
  isValidOkeyGroup,
  type OkeyColor,
} from './okey.ts';

export interface OpenedMeld {
  id: string;
  ownerIndex: number;
  kind: 'seri_per' | 'cift';
  tiles: OkeyTile[];
}

export interface Okey101Player {
  id: string;
  name: string;
  isAi: boolean;
  hand: OkeyTile[];
  discards: OkeyTile[];
  opened: boolean;
  openedType: 'seri_per' | 'cift' | null;
  penaltyScore: number;
}

export interface Okey101State {
  pool: OkeyTile[];
  indicator: OkeyTile;
  okeyTile: { color: OkeyColor; num: number };
  players: Okey101Player[];
  melds: OpenedMeld[];
  currentIndex: number;
  phase: 'draw' | 'play' | 'ended';
  winnerId: string | null;
  lastDiscard: OkeyTile | null;
  lastDiscardBy: number | null;
  lastAction: string;
}

export function scoreMeldValue(tiles: OkeyTile[], okeyDef: { color: OkeyColor; num: number }): number {
  const regulars = tiles.filter((t) => !isOkeyWildcard(t, okeyDef)).map((t) => effectiveTileValue(t, okeyDef));
  if (regulars.length === 0) return tiles.length * okeyDef.num;
  const sameNum = regulars.every((r) => r.num === regulars[0].num);
  if (sameNum) return regulars[0].num * tiles.length;
  // Consecutive run value estimation
  const nums = regulars.map((r) => r.num).sort((a, b) => a - b);
  let sum = nums.reduce((a, b) => a + b, 0);
  const wilds = tiles.length - regulars.length;
  let remainingWilds = wilds;
  for (let i = 1; i < nums.length; i++) {
    for (let gap = nums[i - 1] + 1; gap < nums[i] && remainingWilds > 0; gap++) {
      sum += gap;
      remainingWilds--;
    }
  }
  let top = nums[nums.length - 1];
  while (remainingWilds > 0) {
    top = top < 13 ? top + 1 : 1;
    sum += top;
    remainingWilds--;
  }
  return sum;
}

export function isValidPair(a: OkeyTile, b: OkeyTile, okeyDef: { color: OkeyColor; num: number }): boolean {
  if (isOkeyWildcard(a, okeyDef) || isOkeyWildcard(b, okeyDef)) return true;
  const ea = effectiveTileValue(a, okeyDef);
  const eb = effectiveTileValue(b, okeyDef);
  return ea.color === eb.color && ea.num === eb.num;
}

export function handPenaltyValue(hand: OkeyTile[], okeyDef: { color: OkeyColor; num: number }): number {
  return hand.reduce((sum, t) => sum + (isOkeyWildcard(t, okeyDef) ? 101 : effectiveTileValue(t, okeyDef).num), 0);
}

export function createOkey101Game(playerNames: string[], aiFlags?: boolean[]): Okey101State {
  const deck = createOkeyDeck106();
  let indIdx = deck.findIndex((t) => !t.isFakeJoker);
  if (indIdx < 0) indIdx = 0;
  const [indicator] = deck.splice(indIdx, 1);
  const okeyTile = computeOkeyFromIndicator(indicator);

  const players: Okey101Player[] = playerNames.slice(0, 4).map((name, i) => ({
    id: `o101-${i}`,
    name,
    isAi: aiFlags ? aiFlags[i] : i > 0,
    hand: deck.splice(0, i === 0 ? 22 : 21),
    discards: [],
    opened: false,
    openedType: null,
    penaltyScore: 0,
  }));

  return {
    pool: deck,
    indicator,
    okeyTile,
    players,
    melds: [],
    currentIndex: 0,
    phase: 'play',
    winnerId: null,
    lastDiscard: null,
    lastDiscardBy: null,
    lastAction: `101 Okey başladı. Gösterge: ${OKEY_COLOR_META[indicator.color].label} ${indicator.num}. Açılış sınırı: 101 puan veya 5 çift.`,
  };
}

export function okey101Draw(input: Okey101State): Okey101State {
  if (input.phase !== 'draw' || input.winnerId) return input;
  const state: Okey101State = {
    ...input,
    pool: input.pool.slice(),
    melds: input.melds.map((m) => ({ ...m, tiles: m.tiles.slice() })),
    players: input.players.map((p) => ({ ...p, hand: p.hand.slice(), discards: p.discards.slice() })),
  };
  const tile = state.pool.pop();
  if (!tile) {
    return finish101ByDeckEmpty(state);
  }
  state.players[state.currentIndex].hand.push(tile);
  state.phase = 'play';
  state.lastAction = `${state.players[state.currentIndex].name} ortadan taş çekti.`;
  return state;
}

export function okey101OpenHand(
  input: Okey101State,
  groups: string[][],
  kind: 'seri_per' | 'cift'
): { ok: boolean; state: Okey101State; error?: string; points?: number } {
  if (input.phase !== 'play' || input.winnerId) return { ok: false, state: input, error: 'Oynama sırası değil.' };
  const player = input.players[input.currentIndex];
  if (groups.length === 0) return { ok: false, state: input, error: 'En az bir per/seri seçin.' };

  const used = new Set<string>();
  const resolvedGroups: OkeyTile[][] = [];
  for (const g of groups) {
    const tiles: OkeyTile[] = [];
    for (const uid of g) {
      if (used.has(uid)) return { ok: false, state: input, error: 'Aynı taş iki kez kullanılamaz.' };
      const t = player.hand.find((h) => h.uid === uid);
      if (!t) return { ok: false, state: input, error: 'Seçili taş elde bulunamadı.' };
      used.add(uid);
      tiles.push(t);
    }
    resolvedGroups.push(tiles);
  }

  let totalPts = 0;
  if (kind === 'cift') {
    if (!resolvedGroups.every((g) => g.length === 2 && isValidPair(g[0], g[1], input.okeyTile))) {
      return { ok: false, state: input, error: 'Çiftler aynı renk ve sayıdan oluşmalı.' };
    }
    if (!player.opened && resolvedGroups.length < 5) {
      return { ok: false, state: input, error: 'Çiften açmak için en az 5 çift gerekir.' };
    }
    totalPts = resolvedGroups.length;
  } else {
    for (const g of resolvedGroups) {
      if (!isValidOkeyGroup(g, input.okeyTile)) {
        return { ok: false, state: input, error: 'Gruplardan biri geçerli seri veya per değil.' };
      }
      totalPts += scoreMeldValue(g, input.okeyTile);
    }
    if (!player.opened && totalPts < 101) {
      return { ok: false, state: input, error: `Açmak için en az 101 puan gerekir (şu an: ${totalPts}).` };
    }
  }

  const state: Okey101State = {
    ...input,
    pool: input.pool.slice(),
    melds: input.melds.map((m) => ({ ...m, tiles: m.tiles.slice() })),
    players: input.players.map((p) => ({ ...p, hand: p.hand.slice(), discards: p.discards.slice() })),
  };
  const nextPlayer = state.players[state.currentIndex];
  nextPlayer.hand = nextPlayer.hand.filter((t) => !used.has(t.uid));
  nextPlayer.opened = true;
  if (!nextPlayer.openedType) nextPlayer.openedType = kind;

  resolvedGroups.forEach((tiles, i) => {
    state.melds.push({
      id: `m-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      ownerIndex: state.currentIndex,
      kind,
      tiles,
    });
  });
  state.lastAction = `${nextPlayer.name} ${kind === 'cift' ? `${totalPts} çift` : `${totalPts} puan`} ile elini açtı!`;
  return { ok: true, state, points: totalPts };
}

export function okey101LayOff(input: Okey101State, tileUid: string, meldId: string): { ok: boolean; state: Okey101State; error?: string } {
  if (input.phase !== 'play' || input.winnerId) return { ok: false, state: input, error: 'İşleme sırası değil.' };
  const player = input.players[input.currentIndex];
  if (!player.opened) return { ok: false, state: input, error: 'Önce elinizi açmalısınız.' };
  const tile = player.hand.find((t) => t.uid === tileUid);
  const meld = input.melds.find((m) => m.id === meldId);
  if (!tile || !meld) return { ok: false, state: input, error: 'Taş veya yer peri bulunamadı.' };
  if (meld.kind !== 'seri_per') return { ok: false, state: input, error: 'Çift perine taş işlenemez.' };
  const candidate = [...meld.tiles, tile];
  if (!isValidOkeyGroup(candidate, input.okeyTile)) {
    return { ok: false, state: input, error: 'Bu taş seçilen pere işlenemez.' };
  }
  const state: Okey101State = {
    ...input,
    melds: input.melds.map((m) => (m.id === meldId ? { ...m, tiles: candidate } : { ...m, tiles: m.tiles.slice() })),
    players: input.players.map((p, idx) =>
      idx === input.currentIndex ? { ...p, hand: p.hand.filter((t) => t.uid !== tileUid) } : { ...p, hand: p.hand.slice() }
    ),
    lastAction: `${player.name} yere taş işledi!`,
  };
  return { ok: true, state };
}

export function okey101Discard(input: Okey101State, tileUid: string): { ok: boolean; state: Okey101State; error?: string } {
  if (input.phase !== 'play' || input.winnerId) return { ok: false, state: input, error: 'Taş atma sırası değil.' };
  const state: Okey101State = {
    ...input,
    pool: input.pool.slice(),
    melds: input.melds.map((m) => ({ ...m, tiles: m.tiles.slice() })),
    players: input.players.map((p) => ({ ...p, hand: p.hand.slice(), discards: p.discards.slice() })),
  };
  const player = state.players[state.currentIndex];
  const idx = player.hand.findIndex((t) => t.uid === tileUid);
  if (idx < 0) return { ok: false, state: input, error: 'Taş elde yok.' };
  const [dropped] = player.hand.splice(idx, 1);
  player.discards.push(dropped);
  state.lastDiscard = dropped;
  state.lastDiscardBy = state.currentIndex;

  if (player.hand.length === 0 && player.opened) {
    const okeyBonus = isOkeyWildcard(dropped, state.okeyTile) ? 2 : 1;
    player.penaltyScore -= 101 * okeyBonus;
    state.players.forEach((other, i) => {
      if (i === state.currentIndex) return;
      other.penaltyScore += other.opened ? handPenaltyValue(other.hand, state.okeyTile) : 202;
    });
    state.winnerId = player.id;
    state.phase = 'ended';
    state.lastAction = `${player.name} 101 Okey elini bitirdi! (${okeyBonus === 2 ? 'Okey atarak -202' : '-101'} puan)`;
    return { ok: true, state };
  }

  state.currentIndex = (state.currentIndex + 1) % state.players.length;
  state.phase = 'draw';
  state.lastAction = `${player.name} taş attı. Sıra ${state.players[state.currentIndex].name}'de.`;
  return { ok: true, state };
}

function finish101ByDeckEmpty(state: Okey101State): Okey101State {
  state.players.forEach((p) => {
    p.penaltyScore += p.opened ? handPenaltyValue(p.hand, state.okeyTile) : 202;
  });
  const best = state.players.slice().sort((a, b) => a.penaltyScore - b.penaltyScore)[0];
  state.winnerId = best.id;
  state.phase = 'ended';
  state.lastAction = `Taşlar tükendi! En düşük ceza puanıyla ${best.name} önde tamamladı.`;
  return state;
}

export function stepOkey101AiTurn(input: Okey101State): Okey101State {
  if (input.winnerId || input.phase === 'ended') return input;
  let state = input;
  const p = state.players[state.currentIndex];
  if (!p.isAi) return state;
  if (state.phase === 'draw') {
    state = okey101Draw(state);
    if (state.phase === 'ended') return state;
  }
  const cur = state.players[state.currentIndex];
  // Simple discard of highest safe non-okey tile
  const candidates = cur.hand.filter((t) => !isOkeyWildcard(t, state.okeyTile));
  const pick = (candidates.length > 0 ? candidates : cur.hand).slice().sort((a, b) => b.num - a.num)[0];
  return okey101Discard(state, pick.uid).state;
}
