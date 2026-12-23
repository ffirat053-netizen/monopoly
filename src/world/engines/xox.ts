export type XoxCell = 'X' | 'O' | null;
export type XoxDifficulty = 'kolay' | 'orta' | 'zor';

export interface XoxState {
  board: XoxCell[]; // length 9
  turn: 'X' | 'O';
  winner: 'X' | 'O' | 'draw' | null;
  winLine: number[] | null;
  moves: number;
}

export const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createXoxState(): XoxState {
  return {
    board: Array(9).fill(null),
    turn: 'X',
    winner: null,
    winLine: null,
    moves: 0,
  };
}

export function checkXoxWinner(board: XoxCell[]): { winner: 'X' | 'O' | 'draw' | null; winLine: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], winLine: line };
    }
  }
  if (board.every((c) => c !== null)) {
    return { winner: 'draw', winLine: null };
  }
  return { winner: null, winLine: null };
}

export function applyXoxMove(state: XoxState, index: number): { ok: boolean; state: XoxState; error?: string } {
  if (state.winner) return { ok: false, state, error: 'Oyun sona erdi.' };
  if (index < 0 || index > 8 || state.board[index] !== null) {
    return { ok: false, state, error: 'Geçersiz hamle.' };
  }
  const board = state.board.slice();
  board[index] = state.turn;
  const check = checkXoxWinner(board);
  return {
    ok: true,
    state: {
      board,
      turn: state.turn === 'X' ? 'O' : 'X',
      winner: check.winner,
      winLine: check.winLine,
      moves: state.moves + 1,
    },
  };
}

function minimax(board: XoxCell[], isMax: boolean, aiMark: 'X' | 'O', humanMark: 'X' | 'O', depth: number): number {
  const { winner } = checkXoxWinner(board);
  if (winner === aiMark) return 10 - depth;
  if (winner === humanMark) return depth - 10;
  if (winner === 'draw') return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i] !== null) continue;
    board[i] = isMax ? aiMark : humanMark;
    const score = minimax(board, !isMax, aiMark, humanMark, depth + 1);
    board[i] = null;
    best = isMax ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

export function chooseXoxAiMove(state: XoxState, difficulty: XoxDifficulty = 'orta'): number {
  const open = state.board.map((c, i) => (c === null ? i : -1)).filter((i) => i >= 0);
  if (open.length === 0) return -1;
  if (difficulty === 'kolay') {
    return open[Math.floor(Math.random() * open.length)];
  }
  if (difficulty === 'orta' && Math.random() < 0.35) {
    return open[Math.floor(Math.random() * open.length)];
  }
  const aiMark = state.turn;
  const humanMark = aiMark === 'X' ? 'O' : 'X';
  let bestScore = -Infinity;
  let bestIdx = open[0];
  for (const idx of open) {
    const board = state.board.slice();
    board[idx] = aiMark;
    const score = minimax(board, false, aiMark, humanMark, 0);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  }
  return bestIdx;
}
