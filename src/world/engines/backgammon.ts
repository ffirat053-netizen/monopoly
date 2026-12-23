// Full real Backgammon (Tavla) engine:
// 24 points, 15 white (moving 23 -> 0) and 15 black (moving 0 -> 23),
// bar, blot hit, doubles (4 moves), bearing off, Mars (2 pts) & Katmerli Mars (3 pts).

export type BgColor = 'white' | 'black';

export interface BgMove {
  from: number | 'bar';
  to: number | 'off';
  die: number;
  hits: boolean;
}

export interface BackgammonState {
  // points[i]: positive = white count, negative = black count
  // White starts high (23) and moves down to 0, bears off below 0
  // Black starts low (0) and moves up to 23, bears off above 23
  points: number[];
  bar: { white: number; black: number };
  borneOff: { white: number; black: number };
  turn: BgColor;
  dice: [number, number];
  remainingDice: number[];
  phase: 'roll' | 'move' | 'ended';
  winner: BgColor | null;
  winType: 'normal' | 'mars' | 'katmerli_mars' | null;
  winPoints: number;
  lastAction: string;
  moveCount: number;
}

export function createBackgammonState(): BackgammonState {
  const points = Array(24).fill(0);
  // Classic Turkish Tavla starting layout
  // White (+): 2 on 23, 5 on 12, 3 on 7, 5 on 5
  points[23] = 2;
  points[12] = 5;
  points[7] = 3;
  points[5] = 5;
  // Black (-): 2 on 0, 5 on 11, 3 on 16, 5 on 18
  points[0] = -2;
  points[11] = -5;
  points[16] = -3;
  points[18] = -5;

  return {
    points,
    bar: { white: 0, black: 0 },
    borneOff: { white: 0, black: 0 },
    turn: 'white',
    dice: [0, 0],
    remainingDice: [],
    phase: 'roll',
    winner: null,
    winType: null,
    winPoints: 0,
    lastAction: 'Oyuna başlamak için zar atın (Beyaz başlar).',
    moveCount: 0,
  };
}

function signOf(color: BgColor): number {
  return color === 'white' ? 1 : -1;
}

function oppOf(color: BgColor): BgColor {
  return color === 'white' ? 'black' : 'white';
}

function countOnPoint(points: number[], idx: number, color: BgColor): number {
  const val = points[idx];
  return color === 'white' ? Math.max(0, val) : Math.max(0, -val);
}

export function canBearOff(state: BackgammonState, color: BgColor): boolean {
  if (state.bar[color] > 0) return false;
  for (let i = 0; i < 24; i++) {
    const cnt = countOnPoint(state.points, i, color);
    if (cnt === 0) continue;
    if (color === 'white' && i > 5) return false;
    if (color === 'black' && i < 18) return false;
  }
  return true;
}

function isFarthestChecker(state: BackgammonState, fromIdx: number, color: BgColor): boolean {
  if (color === 'white') {
    for (let i = fromIdx + 1; i <= 5; i++) {
      if (countOnPoint(state.points, i, 'white') > 0) return false;
    }
    return true;
  } else {
    for (let i = fromIdx - 1; i >= 18; i--) {
      if (countOnPoint(state.points, i, 'black') > 0) return false;
    }
    return true;
  }
}

export function getLegalBgMovesForDie(state: BackgammonState, die: number): BgMove[] {
  const color = state.turn;
  const opp = oppOf(color);
  const moves: BgMove[] = [];

  // Must enter from bar first
  if (state.bar[color] > 0) {
    const target = color === 'white' ? 24 - die : die - 1;
    const oppCnt = countOnPoint(state.points, target, opp);
    if (oppCnt <= 1) {
      moves.push({ from: 'bar', to: target, die, hits: oppCnt === 1 });
    }
    return moves;
  }

  const bearOffAllowed = canBearOff(state, color);
  const dir = color === 'white' ? -1 : 1;

  for (let i = 0; i < 24; i++) {
    if (countOnPoint(state.points, i, color) === 0) continue;
    const target = i + dir * die;

    if (color === 'white' && target < 0) {
      if (bearOffAllowed && (target === -1 || isFarthestChecker(state, i, 'white'))) {
        moves.push({ from: i, to: 'off', die, hits: false });
      }
      continue;
    }
    if (color === 'black' && target > 23) {
      if (bearOffAllowed && (target === 24 || isFarthestChecker(state, i, 'black'))) {
        moves.push({ from: i, to: 'off', die, hits: false });
      }
      continue;
    }

    if (target >= 0 && target <= 23) {
      const oppCnt = countOnPoint(state.points, target, opp);
      if (oppCnt <= 1) {
        moves.push({ from: i, to: target, die, hits: oppCnt === 1 });
      }
    }
  }
  return moves;
}

export function getAllLegalBgMoves(state: BackgammonState): BgMove[] {
  if (state.phase !== 'move' || state.remainingDice.length === 0) return [];
  const uniqueDice = Array.from(new Set(state.remainingDice));
  const all: BgMove[] = [];
  for (const die of uniqueDice) {
    all.push(...getLegalBgMovesForDie(state, die));
  }
  return all;
}

export function rollBackgammonDice(state: BackgammonState, fixedDice?: [number, number]): BackgammonState {
  if (state.phase !== 'roll' || state.winner) return state;
  const d1 = fixedDice ? fixedDice[0] : 1 + Math.floor(Math.random() * 6);
  const d2 = fixedDice ? fixedDice[1] : 1 + Math.floor(Math.random() * 6);
  const remainingDice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
  const next: BackgammonState = {
    ...state,
    dice: [d1, d2],
    remainingDice,
    phase: 'move',
    lastAction: `${state.turn === 'white' ? 'Beyaz' : 'Siyah'} zar attı: ${d1}-${d2}${d1 === d2 ? ' (Çift!)' : ''}`,
  };
  if (getAllLegalBgMoves(next).length === 0) {
    return {
      ...next,
      remainingDice: [],
      turn: oppOf(state.turn),
      phase: 'roll',
      lastAction: `${state.turn === 'white' ? 'Beyaz' : 'Siyah'} ${d1}-${d2} attı ancak geçerli hamle yok. Sıra geçti.`,
    };
  }
  return next;
}

export function applyBackgammonMove(input: BackgammonState, move: BgMove): { ok: boolean; state: BackgammonState; error?: string } {
  if (input.phase !== 'move' || input.winner) return { ok: false, state: input, error: 'Hamle sırası değil.' };
  const dieIdx = input.remainingDice.indexOf(move.die);
  if (dieIdx < 0) return { ok: false, state: input, error: 'Bu zar değeri kullanılamaz.' };

  const legal = getLegalBgMovesForDie(input, move.die);
  const found = legal.find((m) => m.from === move.from && m.to === move.to);
  if (!found) return { ok: false, state: input, error: 'Geçersiz hamle.' };

  const color = input.turn;
  const opp = oppOf(color);
  const sgn = signOf(color);
  const points = input.points.slice();
  const bar = { ...input.bar };
  const borneOff = { ...input.borneOff };
  const remainingDice = input.remainingDice.slice();
  remainingDice.splice(dieIdx, 1);

  if (move.from === 'bar') {
    bar[color] -= 1;
  } else {
    points[move.from] -= sgn;
  }

  let hit = false;
  if (move.to === 'off') {
    borneOff[color] += 1;
  } else {
    if (countOnPoint(points, move.to, opp) === 1) {
      points[move.to] = 0;
      bar[opp] += 1;
      hit = true;
    }
    points[move.to] += sgn;
  }

  const label = color === 'white' ? 'Beyaz' : 'Siyah';
  let winner: BgColor | null = null;
  let winType: BackgammonState['winType'] = null;
  let winPoints = 0;

  if (borneOff[color] === 15) {
    winner = color;
    const oppOff = borneOff[opp];
    const oppInWinnerHome =
      bar[opp] > 0 ||
      points.some((v, idx) => {
        const hasOpp = opp === 'black' ? v < 0 : v > 0;
        if (!hasOpp) return false;
        return color === 'white' ? idx <= 5 : idx >= 18;
      });
    if (oppOff === 0 && oppInWinnerHome) {
      winType = 'katmerli_mars';
      winPoints = 3;
    } else if (oppOff === 0) {
      winType = 'mars';
      winPoints = 2;
    } else {
      winType = 'normal';
      winPoints = 1;
    }
  }

  const nextState: BackgammonState = {
    ...input,
    points,
    bar,
    borneOff,
    remainingDice: winner ? [] : remainingDice,
    winner,
    winType,
    winPoints,
    moveCount: input.moveCount + 1,
    phase: winner ? 'ended' : 'move',
    lastAction: winner
      ? `${label} oyunu kazandı! (${winType === 'katmerli_mars' ? 'Katmerli Mars +3' : winType === 'mars' ? 'Mars +2' : 'Normal +1'})`
      : `${label}: ${move.from === 'bar' ? 'Bar' : move.from + 1} → ${move.to === 'off' ? 'Toplama' : move.to + 1}${hit ? ' (Pul kırıldı!)' : ''}`,
  };

  if (!winner && (remainingDice.length === 0 || getAllLegalBgMoves(nextState).length === 0)) {
    nextState.remainingDice = [];
    nextState.turn = opp;
    nextState.phase = 'roll';
    if (remainingDice.length > 0) {
      nextState.lastAction += ' · Kalan zar için hamle yok, sıra geçti.';
    }
  }

  return { ok: true, state: nextState };
}

export function chooseBackgammonAiMove(state: BackgammonState): BgMove | null {
  const moves = getAllLegalBgMoves(state);
  if (moves.length === 0) return null;
  const color = state.turn;
  const opp = oppOf(color);

  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    let score = 0;
    if (m.to === 'off') score += 55;
    if (m.hits) score += 45;
    if (m.from === 'bar') score += 35;
    if (typeof m.to === 'number') {
      const myCountAfter = countOnPoint(state.points, m.to, color) + (m.hits ? 0 : 1);
      if (myCountAfter === 2) score += 28; // make a safe point (kapı al)
      if (myCountAfter >= 3) score += 10;
      if (myCountAfter === 1) score -= 12; // avoid blot if possible
      // Prefer moving forward toward home
      score += color === 'white' ? (24 - m.to) * 0.45 : m.to * 0.45;
      // Avoid leaving a blot when breaking a point
      if (typeof m.from === 'number' && countOnPoint(state.points, m.from, color) === 2) {
        score -= 10;
      }
      // Bonus for blocking opponent home/escape
      const oppNear = color === 'white' ? countOnPoint(state.points, Math.min(23, m.to + 3), opp) : countOnPoint(state.points, Math.max(0, m.to - 3), opp);
      if (myCountAfter === 1 && oppNear > 0) score -= 14;
    }
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}
