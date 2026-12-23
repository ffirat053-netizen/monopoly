// Original family-friendly color & number matching card game ("Renk Kartı")
// Zero trademarked UNO designs, assets, or logos.

export type ColorSuit = 'mavi' | 'yesil' | 'sari' | 'mercan' | 'joker';
export type ColorCardKind = 'number' | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4';

export interface ColorCard {
  id: string;
  suit: ColorSuit;
  kind: ColorCardKind;
  value: number; // 0-9 for number cards, 20 for action, 50 for wild
}

export interface ColorPlayerState {
  id: string;
  name: string;
  isAi: boolean;
  hand: ColorCard[];
  score: number;
}

export interface ColorGameState {
  deck: ColorCard[];
  discard: ColorCard[];
  players: ColorPlayerState[];
  currentIndex: number;
  direction: 1 | -1;
  activeColor: Exclude<ColorSuit, 'joker'>;
  pendingColorChoice: boolean;
  winnerId: string | null;
  lastAction: string;
  turnsPlayed: number;
}

export const COLOR_SUIT_META: Record<Exclude<ColorSuit, 'joker'>, { label: string; hex: string; softBg: string }> = {
  mavi: { label: 'Deniz Mavisi', hex: '#2563EB', softBg: '#EFF6FF' },
  yesil: { label: 'Yaprak Yeşili', hex: '#0E9F6E', softBg: '#ECFDF5' },
  sari: { label: 'Güneş Sarısı', hex: '#D97706', softBg: '#FFFBEB' },
  mercan: { label: 'Mercan Kırmızı', hex: '#E11D48', softBg: '#FFF1F2' },
};

export function createColorDeck(): ColorCard[] {
  const suits: Array<Exclude<ColorSuit, 'joker'>> = ['mavi', 'yesil', 'sari', 'mercan'];
  const cards: ColorCard[] = [];
  let seq = 1;
  for (const suit of suits) {
    cards.push({ id: `cc-${seq++}`, suit, kind: 'number', value: 0 });
    for (let n = 1; n <= 9; n++) {
      cards.push({ id: `cc-${seq++}`, suit, kind: 'number', value: n });
      cards.push({ id: `cc-${seq++}`, suit, kind: 'number', value: n });
    }
    for (let k = 0; k < 2; k++) {
      cards.push({ id: `cc-${seq++}`, suit, kind: 'skip', value: 20 });
      cards.push({ id: `cc-${seq++}`, suit, kind: 'reverse', value: 20 });
      cards.push({ id: `cc-${seq++}`, suit, kind: 'draw2', value: 20 });
    }
  }
  for (let w = 0; w < 4; w++) {
    cards.push({ id: `cc-${seq++}`, suit: 'joker', kind: 'wild', value: 50 });
    cards.push({ id: `cc-${seq++}`, suit: 'joker', kind: 'wild4', value: 50 });
  }
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function createColorGame(playerNames: string[], aiFlags?: boolean[]): ColorGameState {
  const deck = createColorDeck();
  const players: ColorPlayerState[] = playerNames.map((name, i) => ({
    id: `p-${i}`,
    name,
    isAi: aiFlags ? aiFlags[i] : i > 0,
    hand: deck.splice(0, 7),
    score: 0,
  }));

  let topIdx = deck.findIndex((c) => c.kind === 'number');
  if (topIdx < 0) topIdx = 0;
  const [starter] = deck.splice(topIdx, 1);
  const activeColor = starter.suit === 'joker' ? 'mavi' : starter.suit;

  return {
    deck,
    discard: [starter],
    players,
    currentIndex: 0,
    direction: 1,
    activeColor,
    pendingColorChoice: false,
    winnerId: null,
    lastAction: `Oyun başladı. Açılış kartı: ${COLOR_SUIT_META[activeColor].label} ${starter.value}.`,
    turnsPlayed: 0,
  };
}

export function canPlayColorCard(card: ColorCard, top: ColorCard, activeColor: Exclude<ColorSuit, 'joker'>): boolean {
  if (card.suit === 'joker') return true;
  if (card.suit === activeColor) return true;
  if (card.kind === 'number' && top.kind === 'number' && card.value === top.value) return true;
  if (card.kind !== 'number' && card.kind === top.kind) return true;
  return false;
}

function drawFromDeck(state: ColorGameState, count: number): ColorCard[] {
  const drawn: ColorCard[] = [];
  for (let i = 0; i < count; i++) {
    if (state.deck.length === 0) {
      if (state.discard.length <= 1) break;
      const top = state.discard.pop()!;
      const recycled = state.discard.splice(0);
      for (let k = recycled.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [recycled[k], recycled[j]] = [recycled[j], recycled[k]];
      }
      state.deck = recycled;
      state.discard = [top];
    }
    const c = state.deck.pop();
    if (c) drawn.push(c);
  }
  return drawn;
}

function nextIndex(current: number, direction: 1 | -1, total: number, steps = 1): number {
  return ((current + direction * steps) % total + total) % total;
}

export function playColorCard(
  input: ColorGameState,
  cardId: string,
  chosenColor?: Exclude<ColorSuit, 'joker'>
): { ok: boolean; state: ColorGameState; error?: string } {
  if (input.winnerId) return { ok: false, state: input, error: 'Oyun sona erdi.' };
  const state: ColorGameState = {
    ...input,
    deck: input.deck.slice(),
    discard: input.discard.slice(),
    players: input.players.map((p) => ({ ...p, hand: p.hand.slice() })),
  };

  const player = state.players[state.currentIndex];
  const cardIdx = player.hand.findIndex((c) => c.id === cardId);
  if (cardIdx < 0) return { ok: false, state: input, error: 'Kart elde bulunamadı.' };

  const card = player.hand[cardIdx];
  const top = state.discard[state.discard.length - 1];
  if (!canPlayColorCard(card, top, state.activeColor)) {
    return { ok: false, state: input, error: 'Bu kart renk veya sembol olarak uyuşmuyor.' };
  }

  player.hand.splice(cardIdx, 1);
  state.discard.push(card);
  state.turnsPlayed += 1;

  if (card.suit === 'joker') {
    if (!chosenColor && !player.isAi) {
      state.pendingColorChoice = true;
      state.lastAction = `${player.name} bir joker kart oynadı, renk seçimi bekleniyor.`;
      return { ok: true, state };
    }
    state.activeColor = chosenColor || pickBestAiColor(player.hand);
  } else {
    state.activeColor = card.suit;
  }

  if (player.hand.length === 0) {
    const earned = state.players
      .filter((p) => p.id !== player.id)
      .reduce((acc, p) => acc + p.hand.reduce((s, c) => s + (c.kind === 'number' ? c.value : c.value), 0), 0);
    player.score += earned;
    state.winnerId = player.id;
    state.lastAction = `${player.name} tüm kartlarını bitirerek oyunu kazandı (+${earned} puan)!`;
    return { ok: true, state };
  }

  let step = 1;
  if (card.kind === 'reverse') {
    if (state.players.length === 2) {
      step = 2;
      state.lastAction = `${player.name} Yön Değiştir oynadı ve sıra kendisinde kaldı.`;
    } else {
      state.direction = state.direction === 1 ? -1 : 1;
      state.lastAction = `${player.name} oyunun yönünü değiştirdi.`;
    }
  } else if (card.kind === 'skip') {
    step = 2;
    const skipped = state.players[nextIndex(state.currentIndex, state.direction, state.players.length, 1)];
    state.lastAction = `${player.name}, ${skipped.name} oyuncusunun sırasını atlattı.`;
  } else if (card.kind === 'draw2') {
    const targetIdx = nextIndex(state.currentIndex, state.direction, state.players.length, 1);
    const drawn = drawFromDeck(state, 2);
    state.players[targetIdx].hand.push(...drawn);
    step = 2;
    state.lastAction = `${player.name} +2 oynadı. ${state.players[targetIdx].name} 2 kart çekti.`;
  } else if (card.kind === 'wild4') {
    const targetIdx = nextIndex(state.currentIndex, state.direction, state.players.length, 1);
    const drawn = drawFromDeck(state, 4);
    state.players[targetIdx].hand.push(...drawn);
    step = 2;
    state.lastAction = `${player.name} Renk Seç +4 oynadı (${COLOR_SUIT_META[state.activeColor].label}). ${state.players[targetIdx].name} 4 kart çekti.`;
  } else if (card.kind === 'wild') {
    state.lastAction = `${player.name} rengi ${COLOR_SUIT_META[state.activeColor].label} yaptı.`;
  } else {
    state.lastAction = `${player.name}, ${COLOR_SUIT_META[state.activeColor].label} ${card.value} oynadı.`;
  }

  state.currentIndex = nextIndex(state.currentIndex, state.direction, state.players.length, step);
  state.pendingColorChoice = false;
  return { ok: true, state };
}

export function resolvePendingWildColor(input: ColorGameState, chosenColor: Exclude<ColorSuit, 'joker'>): ColorGameState {
  const state: ColorGameState = {
    ...input,
    deck: input.deck.slice(),
    discard: input.discard.slice(),
    players: input.players.map((p) => ({ ...p, hand: p.hand.slice() })),
    activeColor: chosenColor,
    pendingColorChoice: false,
  };
  const top = state.discard[state.discard.length - 1];
  const player = state.players[state.currentIndex];
  let step = 1;
  if (top.kind === 'wild4') {
    const targetIdx = nextIndex(state.currentIndex, state.direction, state.players.length, 1);
    const drawn = drawFromDeck(state, 4);
    state.players[targetIdx].hand.push(...drawn);
    step = 2;
    state.lastAction = `${player.name} rengi ${COLOR_SUIT_META[chosenColor].label} seçti; ${state.players[targetIdx].name} 4 kart çekti.`;
  } else {
    state.lastAction = `${player.name} rengi ${COLOR_SUIT_META[chosenColor].label} seçti.`;
  }
  state.currentIndex = nextIndex(state.currentIndex, state.direction, state.players.length, step);
  return state;
}

export function drawColorCardAndPass(input: ColorGameState): ColorGameState {
  if (input.winnerId || input.pendingColorChoice) return input;
  const state: ColorGameState = {
    ...input,
    deck: input.deck.slice(),
    discard: input.discard.slice(),
    players: input.players.map((p) => ({ ...p, hand: p.hand.slice() })),
  };
  const player = state.players[state.currentIndex];
  const drawn = drawFromDeck(state, 1);
  player.hand.push(...drawn);
  state.turnsPlayed += 1;
  state.lastAction = `${player.name} desteden 1 kart çekti ve sıra geçti.`;
  state.currentIndex = nextIndex(state.currentIndex, state.direction, state.players.length, 1);
  return state;
}

export function pickBestAiColor(hand: ColorCard[]): Exclude<ColorSuit, 'joker'> {
  const counts: Record<Exclude<ColorSuit, 'joker'>, number> = { mavi: 0, yesil: 0, sari: 0, mercan: 0 };
  for (const c of hand) {
    if (c.suit !== 'joker') counts[c.suit] += 1;
  }
  return (Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'mavi') as Exclude<ColorSuit, 'joker'>;
}

export function stepAiColorTurn(input: ColorGameState): ColorGameState {
  if (input.winnerId) return input;
  const player = input.players[input.currentIndex];
  if (!player.isAi) return input;
  const top = input.discard[input.discard.length - 1];
  const playable = player.hand.filter((c) => canPlayColorCard(c, top, input.activeColor));
  if (playable.length === 0) {
    return drawColorCardAndPass(input);
  }
  const preferred =
    playable.find((c) => c.kind === 'draw2' || c.kind === 'skip' || c.kind === 'reverse') ||
    playable.find((c) => c.suit !== 'joker') ||
    playable[0];
  const res = playColorCard(input, preferred.id, pickBestAiColor(player.hand));
  return res.ok ? res.state : drawColorCardAndPass(input);
}

export function cardLabel(card: ColorCard): string {
  if (card.kind === 'number') return String(card.value);
  if (card.kind === 'skip') return 'ATLA';
  if (card.kind === 'reverse') return 'YÖN';
  if (card.kind === 'draw2') return '+2';
  if (card.kind === 'wild') return 'RENK';
  return '+4';
}
