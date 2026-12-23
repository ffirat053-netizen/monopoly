// Classic Turkish Okey engine:
// 106 tiles (1-13 x 4 colors x 2 + 2 false jokers), 4 players,
// indicator (gösterge) -> okey determination, draw/discard,
// real run (seri) & set (per) validation, finishing & scoring.

export type OkeyColor = 'kirmizi' | 'siyah' | 'mavi' | 'sari';

export interface OkeyTile {
  uid: string;
  color: OkeyColor;
  num: number; // 1..13
  isFakeJoker?: boolean;
}

export interface OkeyPlayer {
  id: string;
  name: string;
  isAi: boolean;
  hand: OkeyTile[];
  discards: OkeyTile[];
  score: number;
}

export interface OkeyState {
  pool: OkeyTile[];
  indicator: OkeyTile;
  okeyTile: { color: OkeyColor; num: number };
  players: OkeyPlayer[];
  currentIndex: number;
  phase: 'draw' | 'discard' | 'ended';
  winnerId: string | null;
  lastDiscard: OkeyTile | null;
  lastDiscardBy: number | null;
  lastAction: string;
  finishType: 'normal' | 'okey_bitis' | 'cift_bitis' | null;
}

export const OKEY_COLOR_META: Record<OkeyColor, { label: string; hex: string }> = {
  kirmizi: { label: 'Kırmızı', hex: '#DC2626' },
  siyah: { label: 'Siyah', hex: '#0F172A' },
  mavi: { label: 'Mavi', hex: '#2563EB' },
  sari: { label: 'Sarı', hex: '#D97706' },
};

export function createOkeyDeck106(): OkeyTile[] {
  const colors: OkeyColor[] = ['kirmizi', 'siyah', 'mavi', 'sari'];
  const deck: OkeyTile[] = [];
  let seq = 1;
  for (let copy = 0; copy < 2; copy++) {
    for (const color of colors) {
      for (let num = 1; num <= 13; num++) {
        deck.push({ uid: `ok-${seq++}`, color, num });
      }
    }
    deck.push({ uid: `ok-fj-${seq++}`, color: 'kirmizi', num: 0, isFakeJoker: true });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function computeOkeyFromIndicator(indicator: OkeyTile): { color: OkeyColor; num: number } {
  return {
    color: indicator.color,
    num: indicator.num === 13 ? 1 : indicator.num + 1,
  };
}

export function isOkeyWildcard(tile: OkeyTile, okeyDef: { color: OkeyColor; num: number }): boolean {
  return !tile.isFakeJoker && tile.color === okeyDef.color && tile.num === okeyDef.num;
}

export function effectiveTileValue(tile: OkeyTile, okeyDef: { color: OkeyColor; num: number }): { color: OkeyColor; num: number } {
  if (tile.isFakeJoker) return { color: okeyDef.color, num: okeyDef.num };
  return { color: tile.color, num: tile.num };
}

export function sortOkeyHand(hand: OkeyTile[], okeyDef: { color: OkeyColor; num: number }): OkeyTile[] {
  const order: Record<OkeyColor, number> = { kirmizi: 0, siyah: 1, mavi: 2, sari: 3 };
  return hand.slice().sort((a, b) => {
    const wa = isOkeyWildcard(a, okeyDef) ? 1 : 0;
    const wb = isOkeyWildcard(b, okeyDef) ? 1 : 0;
    if (wa !== wb) return wb - wa;
    const ea = effectiveTileValue(a, okeyDef);
    const eb = effectiveTileValue(b, okeyDef);
    if (order[ea.color] !== order[eb.color]) return order[ea.color] - order[eb.color];
    return ea.num - eb.num;
  });
}

export function isValidOkeyGroup(tiles: OkeyTile[], okeyDef: { color: OkeyColor; num: number }): boolean {
  if (tiles.length < 3) return false;
  const wilds = tiles.filter((t) => isOkeyWildcard(t, okeyDef)).length;
  const regulars = tiles.filter((t) => !isOkeyWildcard(t, okeyDef)).map((t) => effectiveTileValue(t, okeyDef));
  if (regulars.length === 0) return true;

  // Check set (per): same number, distinct colors, max 4
  if (tiles.length <= 4) {
    const num = regulars[0].num;
    const colors = new Set(regulars.map((r) => r.color));
    if (regulars.every((r) => r.num === num) && colors.size === regulars.length) return true;
  }

  // Check run (seri): same color, consecutive numbers (supports 12-13-1)
  const color = regulars[0].color;
  if (regulars.every((r) => r.color === color)) {
    const nums = regulars.map((r) => r.num).sort((a, b) => a - b);
    if (new Set(nums).size === nums.length) {
      let gaps = 0;
      for (let i = 1; i < nums.length; i++) gaps += nums[i] - nums[i - 1] - 1;
      if (gaps <= wilds) return true;
      // Check wrap-around 12-13-1
      const wrapped = nums.map((n) => (n === 1 ? 14 : n)).sort((a, b) => a - b);
      let wGaps = 0;
      for (let i = 1; i < wrapped.length; i++) wGaps += wrapped[i] - wrapped[i - 1] - 1;
      if (wGaps <= wilds && wrapped[wrapped.length - 1] <= 14 && wrapped[0] >= 1) return true;
    }
  }
  return false;
}

export function canWinWithHand14(tiles14: OkeyTile[], okeyDef: { color: OkeyColor; num: number }): { canWin: boolean; isPairs: boolean } {
  if (tiles14.length !== 14) return { canWin: false, isPairs: false };

  // Check 7 pairs (çifte gitme)
  const wilds = tiles14.filter((t) => isOkeyWildcard(t, okeyDef)).length;
  const counts = new Map<string, number>();
  for (const t of tiles14) {
    if (isOkeyWildcard(t, okeyDef)) continue;
    const e = effectiveTileValue(t, okeyDef);
    const k = `${e.color}-${e.num}`;
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  let pairs = 0;
  let singles = 0;
  for (const c of counts.values()) {
    pairs += Math.floor(c / 2);
    singles += c % 2;
  }
  if (pairs + Math.min(singles, wilds) + Math.floor(Math.max(0, wilds - singles) / 2) >= 7) {
    return { canWin: true, isPairs: true };
  }

  // Greedy meld decomposition check (fast backtracking on sorted hand)
  function solve(remaining: OkeyTile[]): boolean {
    if (remaining.length === 0) return true;
    if (remaining.length < 3) return false;
    const first = remaining[0];
    // Try sizes 3..5 containing first tile
    const rest = remaining.slice(1);
    const n = rest.length;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const grp = [first, rest[i], rest[j]];
        if (isValidOkeyGroup(grp, okeyDef)) {
          const nextRem = rest.filter((_, idx) => idx !== i && idx !== j);
          if (solve(nextRem)) return true;
        }
        for (let k = j + 1; k < n && k < j + 4; k++) {
          const grp4 = [first, rest[i], rest[j], rest[k]];
          if (isValidOkeyGroup(grp4, okeyDef)) {
            const nextRem = rest.filter((_, idx) => idx !== i && idx !== j && idx !== k);
            if (solve(nextRem)) return true;
          }
        }
      }
    }
    return false;
  }
  return { canWin: solve(sortOkeyHand(tiles14, okeyDef)), isPairs: false };
}

export function createOkeyGame(playerNames: string[], aiFlags?: boolean[]): OkeyState {
  const deck = createOkeyDeck106();
  let indIdx = deck.findIndex((t) => !t.isFakeJoker);
  if (indIdx < 0) indIdx = 0;
  const [indicator] = deck.splice(indIdx, 1);
  const okeyTile = computeOkeyFromIndicator(indicator);

  const players: OkeyPlayer[] = playerNames.slice(0, 4).map((name, i) => ({
    id: `ok-p-${i}`,
    name,
    isAi: aiFlags ? aiFlags[i] : i > 0,
    hand: deck.splice(0, i === 0 ? 15 : 14),
    discards: [],
    score: 0,
  }));

  return {
    pool: deck,
    indicator,
    okeyTile,
    players,
    currentIndex: 0,
    phase: 'discard', // player 0 starts with 15 tiles
    winnerId: null,
    lastDiscard: null,
    lastDiscardBy: null,
    lastAction: `Gösterge: ${OKEY_COLOR_META[indicator.color].label} ${indicator.num}. Okey: ${OKEY_COLOR_META[okeyTile.color].label} ${okeyTile.num}.`,
    finishType: null,
  };
}

export function okeyDraw(input: OkeyState, source: 'pool' | 'discard'): { ok: boolean; state: OkeyState; error?: string } {
  if (input.phase !== 'draw' || input.winnerId) return { ok: false, state: input, error: 'Taş çekme sırası değil.' };
  const state: OkeyState = {
    ...input,
    pool: input.pool.slice(),
    players: input.players.map((p) => ({ ...p, hand: p.hand.slice(), discards: p.discards.slice() })),
  };
  const player = state.players[state.currentIndex];
  let tile: OkeyTile | undefined;
  if (source === 'discard' && state.lastDiscard && state.lastDiscardBy !== null) {
    tile = state.lastDiscard;
    state.players[state.lastDiscardBy].discards.pop();
    state.lastDiscard = null;
    state.lastDiscardBy = null;
  } else {
    tile = state.pool.pop();
  }
  if (!tile) {
    state.phase = 'ended';
    state.lastAction = 'Ortadaki taşlar bitti! El berabere.';
    return { ok: true, state };
  }
  player.hand.push(tile);
  state.phase = 'discard';
  state.lastAction = `${player.name} ${source === 'discard' ? 'yandan' : 'ortadan'} taş çekti.`;
  return { ok: true, state };
}

export function okeyDiscard(input: OkeyState, tileUid: string, attemptFinish = false): { ok: boolean; state: OkeyState; error?: string } {
  if (input.phase !== 'discard' || input.winnerId) return { ok: false, state: input, error: 'Taş atma sırası değil.' };
  const state: OkeyState = {
    ...input,
    pool: input.pool.slice(),
    players: input.players.map((p) => ({ ...p, hand: p.hand.slice(), discards: p.discards.slice() })),
  };
  const player = state.players[state.currentIndex];
  const idx = player.hand.findIndex((t) => t.uid === tileUid);
  if (idx < 0) return { ok: false, state: input, error: 'Taş elde bulunamadı.' };

  const [dropped] = player.hand.splice(idx, 1);

  if (attemptFinish) {
    const check = canWinWithHand14(player.hand, state.okeyTile);
    if (!check.canWin) {
      return { ok: false, state: input, error: 'El henüz geçerli per/seri veya 7 çift oluşturmuyor.' };
    }
    const isOkeyDrop = isOkeyWildcard(dropped, state.okeyTile);
    const pts = isOkeyDrop ? 4 : check.isPairs ? 4 : 2;
    player.score += pts;
    state.winnerId = player.id;
    state.phase = 'ended';
    state.finishType = isOkeyDrop ? 'okey_bitis' : check.isPairs ? 'cift_bitis' : 'normal';
    state.lastDiscard = dropped;
    state.lastDiscardBy = state.currentIndex;
    player.discards.push(dropped);
    state.lastAction = `${player.name} eli bitirdi! (+${pts} puan${isOkeyDrop ? ' · Okey atarak!' : check.isPairs ? ' · Çiften!' : ''})`;
    return { ok: true, state };
  }

  player.discards.push(dropped);
  state.lastDiscard = dropped;
  state.lastDiscardBy = state.currentIndex;
  state.currentIndex = (state.currentIndex + 1) % state.players.length;
  state.phase = 'draw';
  state.lastAction = `${player.name} taş attı. Sıra ${state.players[state.currentIndex].name} oyuncusunda.`;
  return { ok: true, state };
}

export function stepOkeyAiTurn(input: OkeyState): OkeyState {
  if (input.winnerId || input.phase === 'ended') return input;
  let state = input;
  const p = state.players[state.currentIndex];
  if (!p.isAi) return state;

  if (state.phase === 'draw') {
    const res = okeyDraw(state, 'pool');
    state = res.state;
    if (state.phase === 'ended') return state;
  }

  const cur = state.players[state.currentIndex];
  // Check if AI can finish immediately
  for (const t of cur.hand) {
    const rest = cur.hand.filter((x) => x.uid !== t.uid);
    if (canWinWithHand14(rest, state.okeyTile).canWin) {
      return okeyDiscard(state, t.uid, true).state;
    }
  }
  // Pick least useful non-okey tile to discard
  const sorted = cur.hand.slice().sort((a, b) => {
    const score = (t: OkeyTile) => {
      if (isOkeyWildcard(t, state.okeyTile)) return 100;
      const e = effectiveTileValue(t, state.okeyTile);
      let s = 0;
      for (const other of cur.hand) {
        if (other.uid === t.uid) continue;
        const o = effectiveTileValue(other, state.okeyTile);
        if (o.num === e.num && o.color !== e.color) s += 3;
        if (o.color === e.color && Math.abs(o.num - e.num) <= 2) s += 2;
      }
      return s;
    };
    return score(a) - score(b);
  });
  return okeyDiscard(state, sorted[0].uid, false).state;
}
