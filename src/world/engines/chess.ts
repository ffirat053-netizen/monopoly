// Complete Chess engine:
// Check, checkmate, stalemate, castling (K/Q), en passant, pawn promotion,
// 50-move rule, insufficient material draw, SAN-style history, and AI opponent.

export type ChessColor = 'w' | 'b';
export type ChessPieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface ChessPiece {
  color: ChessColor;
  type: ChessPieceType;
}

export interface ChessMove {
  fromR: number;
  fromC: number;
  toR: number;
  toC: number;
  promotion?: ChessPieceType;
  isCastle?: 'K' | 'Q';
  isEnPassant?: boolean;
}

export interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}

export interface ChessState {
  board: Array<Array<ChessPiece | null>>;
  turn: ChessColor;
  castling: CastlingRights;
  enPassant: { r: number; c: number } | null;
  halfMoveClock: number;
  fullMove: number;
  history: string[];
  positionCounts: Record<string, number>;
  status: 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw';
  winner: ChessColor | null;
  statusText: string;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const PIECE_VALUE: Record<ChessPieceType, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
export const PIECE_GLYPH: Record<string, string> = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

function boardKey(board: Array<Array<ChessPiece | null>>, turn: ChessColor, castling: CastlingRights, ep: { r: number; c: number } | null): string {
  const rows = board.map((r) => r.map((p) => (p ? `${p.color}${p.type}` : '.')).join('')).join('/');
  return `${rows}|${turn}|${castling.wK ? 1 : 0}${castling.wQ ? 1 : 0}${castling.bK ? 1 : 0}${castling.bQ ? 1 : 0}|${ep ? `${ep.r},${ep.c}` : '-'}`;
}

export function createChessState(): ChessState {
  const back: ChessPieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  const board: Array<Array<ChessPiece | null>> = Array.from({ length: 8 }, (_, r) => {
    if (r === 0) return back.map((type) => ({ color: 'b', type }));
    if (r === 1) return Array.from({ length: 8 }, () => ({ color: 'b', type: 'p' }));
    if (r === 6) return Array.from({ length: 8 }, () => ({ color: 'w', type: 'p' }));
    if (r === 7) return back.map((type) => ({ color: 'w', type }));
    return Array(8).fill(null);
  });
  const castling = { wK: true, wQ: true, bK: true, bQ: true };
  const key = boardKey(board, 'w', castling, null);
  return {
    board,
    turn: 'w',
    castling,
    enPassant: null,
    halfMoveClock: 0,
    fullMove: 1,
    history: [],
    positionCounts: { [key]: 1 },
    status: 'playing',
    winner: null,
    statusText: 'Beyaz oynar.',
  };
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function cloneBoard(board: Array<Array<ChessPiece | null>>): Array<Array<ChessPiece | null>> {
  return board.map((row) => row.map((p) => (p ? { ...p } : null)));
}

function findKing(board: Array<Array<ChessPiece | null>>, color: ChessColor): { r: number; c: number } | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') return { r, c };
    }
  }
  return null;
}

export function isSquareAttacked(board: Array<Array<ChessPiece | null>>, tr: number, tc: number, byColor: ChessColor): boolean {
  const pawnDir = byColor === 'w' ? 1 : -1;
  for (const dc of [-1, 1]) {
    const pr = tr + pawnDir;
    const pc = tc + dc;
    if (inBounds(pr, pc)) {
      const p = board[pr][pc];
      if (p && p.color === byColor && p.type === 'p') return true;
    }
  }
  const knightSteps = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  for (const [dr, dc] of knightSteps) {
    const nr = tr + dr, nc = tc + dc;
    if (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p && p.color === byColor && p.type === 'n') return true;
    }
  }
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = tr + dr, nc = tc + dc;
      if (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p && p.color === byColor && p.type === 'k') return true;
      }
    }
  }
  const ortho = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of ortho) {
    let nr = tr + dr, nc = tc + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
        break;
      }
      nr += dr; nc += dc;
    }
  }
  const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diag) {
    let nr = tr + dr, nc = tc + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
        break;
      }
      nr += dr; nc += dc;
    }
  }
  return false;
}

export function isKingInCheck(board: Array<Array<ChessPiece | null>>, color: ChessColor): boolean {
  const k = findKing(board, color);
  if (!k) return false;
  return isSquareAttacked(board, k.r, k.c, color === 'w' ? 'b' : 'w');
}

function pseudoMovesFrom(state: ChessState, r: number, c: number): ChessMove[] {
  const p = state.board[r][c];
  if (!p || p.color !== state.turn) return [];
  const opp: ChessColor = p.color === 'w' ? 'b' : 'w';
  const moves: ChessMove[] = [];

  if (p.type === 'p') {
    const dir = p.color === 'w' ? -1 : 1;
    const startRow = p.color === 'w' ? 6 : 1;
    const promoRow = p.color === 'w' ? 0 : 7;
    const nr = r + dir;
    if (inBounds(nr, c) && !state.board[nr][c]) {
      if (nr === promoRow) {
        for (const pr of ['q', 'r', 'b', 'n'] as ChessPieceType[]) moves.push({ fromR: r, fromC: c, toR: nr, toC: c, promotion: pr });
      } else {
        moves.push({ fromR: r, fromC: c, toR: nr, toC: c });
        if (r === startRow && !state.board[r + dir * 2][c]) {
          moves.push({ fromR: r, fromC: c, toR: r + dir * 2, toC: c });
        }
      }
    }
    for (const dc of [-1, 1]) {
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const target = state.board[nr][nc];
      if (target && target.color === opp) {
        if (nr === promoRow) {
          for (const pr of ['q', 'r', 'b', 'n'] as ChessPieceType[]) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, promotion: pr });
        } else {
          moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
        }
      } else if (state.enPassant && state.enPassant.r === nr && state.enPassant.c === nc) {
        moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, isEnPassant: true });
      }
    }
  } else if (p.type === 'n') {
    for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
      const nr = r + dr, nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const t = state.board[nr][nc];
      if (!t || t.color === opp) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
    }
  } else if (p.type === 'b' || p.type === 'r' || p.type === 'q') {
    const dirs: Array<[number, number]> = [];
    if (p.type === 'b' || p.type === 'q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    if (p.type === 'r' || p.type === 'q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (inBounds(nr, nc)) {
        const t = state.board[nr][nc];
        if (!t) {
          moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
        } else {
          if (t.color === opp) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
          break;
        }
        nr += dr; nc += dc;
      }
    }
  } else if (p.type === 'k') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const t = state.board[nr][nc];
        if (!t || t.color === opp) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
      }
    }
    // Castling
    if (!isKingInCheck(state.board, p.color)) {
      const homeRow = p.color === 'w' ? 7 : 0;
      if (r === homeRow && c === 4) {
        const canK = p.color === 'w' ? state.castling.wK : state.castling.bK;
        const canQ = p.color === 'w' ? state.castling.wQ : state.castling.bQ;
        if (canK && !state.board[homeRow][5] && !state.board[homeRow][6] && !isSquareAttacked(state.board, homeRow, 5, opp) && !isSquareAttacked(state.board, homeRow, 6, opp)) {
          moves.push({ fromR: r, fromC: c, toR: homeRow, toC: 6, isCastle: 'K' });
        }
        if (canQ && !state.board[homeRow][1] && !state.board[homeRow][2] && !state.board[homeRow][3] && !isSquareAttacked(state.board, homeRow, 3, opp) && !isSquareAttacked(state.board, homeRow, 2, opp)) {
          moves.push({ fromR: r, fromC: c, toR: homeRow, toC: 2, isCastle: 'Q' });
        }
      }
    }
  }
  return moves;
}

function applyRaw(board: Array<Array<ChessPiece | null>>, move: ChessMove): Array<Array<ChessPiece | null>> {
  const next = cloneBoard(board);
  const p = next[move.fromR][move.fromC];
  if (!p) return next;
  next[move.fromR][move.fromC] = null;
  if (move.isEnPassant) {
    next[move.fromR][move.toC] = null;
  }
  if (move.isCastle === 'K') {
    next[move.fromR][5] = next[move.fromR][7];
    next[move.fromR][7] = null;
  } else if (move.isCastle === 'Q') {
    next[move.fromR][3] = next[move.fromR][0];
    next[move.fromR][0] = null;
  }
  next[move.toR][move.toC] = move.promotion ? { color: p.color, type: move.promotion } : p;
  return next;
}

export function getLegalChessMoves(state: ChessState, fromR?: number, fromC?: number): ChessMove[] {
  if (state.status === 'checkmate' || state.status === 'stalemate' || state.status === 'draw') return [];
  const moves: ChessMove[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (fromR !== undefined && r !== fromR) continue;
      if (fromC !== undefined && c !== fromC) continue;
      const p = state.board[r][c];
      if (!p || p.color !== state.turn) continue;
      for (const m of pseudoMovesFrom(state, r, c)) {
        const nb = applyRaw(state.board, m);
        if (!isKingInCheck(nb, state.turn)) moves.push(m);
      }
    }
  }
  return moves;
}

function isInsufficientMaterial(board: Array<Array<ChessPiece | null>>): boolean {
  const pieces: ChessPiece[] = [];
  for (const row of board) {
    for (const p of row) {
      if (p && p.type !== 'k') pieces.push(p);
    }
  }
  if (pieces.length === 0) return true;
  if (pieces.length === 1 && (pieces[0].type === 'n' || pieces[0].type === 'b')) return true;
  return false;
}

export function applyChessMove(state: ChessState, move: ChessMove): { ok: boolean; state: ChessState; error?: string } {
  const legal = getLegalChessMoves(state, move.fromR, move.fromC);
  const found = legal.find(
    (m) => m.toR === move.toR && m.toC === move.toC && (m.promotion || undefined) === (move.promotion || (m.promotion ? 'q' : undefined))
  ) || legal.find((m) => m.toR === move.toR && m.toC === move.toC);

  if (!found) return { ok: false, state, error: 'Geçersiz satranç hamlesi.' };

  const chosenMove: ChessMove = move.promotion && found.promotion ? { ...found, promotion: move.promotion } : found;
  const piece = state.board[chosenMove.fromR][chosenMove.fromC]!;
  const captured = state.board[chosenMove.toR][chosenMove.toC] || chosenMove.isEnPassant;
  const board = applyRaw(state.board, chosenMove);

  const castling: CastlingRights = { ...state.castling };
  if (piece.type === 'k') {
    if (piece.color === 'w') { castling.wK = false; castling.wQ = false; }
    else { castling.bK = false; castling.bQ = false; }
  }
  if (piece.type === 'r') {
    if (chosenMove.fromR === 7 && chosenMove.fromC === 0) castling.wQ = false;
    if (chosenMove.fromR === 7 && chosenMove.fromC === 7) castling.wK = false;
    if (chosenMove.fromR === 0 && chosenMove.fromC === 0) castling.bQ = false;
    if (chosenMove.fromR === 0 && chosenMove.fromC === 7) castling.bK = false;
  }
  if (chosenMove.toR === 7 && chosenMove.toC === 0) castling.wQ = false;
  if (chosenMove.toR === 7 && chosenMove.toC === 7) castling.wK = false;
  if (chosenMove.toR === 0 && chosenMove.toC === 0) castling.bQ = false;
  if (chosenMove.toR === 0 && chosenMove.toC === 7) castling.bK = false;

  const enPassant =
    piece.type === 'p' && Math.abs(chosenMove.toR - chosenMove.fromR) === 2
      ? { r: (chosenMove.fromR + chosenMove.toR) / 2, c: chosenMove.fromC }
      : null;

  const nextTurn: ChessColor = state.turn === 'w' ? 'b' : 'w';
  const halfMoveClock = piece.type === 'p' || captured ? 0 : state.halfMoveClock + 1;
  const fullMove = state.turn === 'b' ? state.fullMove + 1 : state.fullMove;
  const key = boardKey(board, nextTurn, castling, enPassant);
  const positionCounts = { ...state.positionCounts, [key]: (state.positionCounts[key] || 0) + 1 };

  const protoNext: ChessState = {
    board,
    turn: nextTurn,
    castling,
    enPassant,
    halfMoveClock,
    fullMove,
    history: state.history,
    positionCounts,
    status: 'playing',
    winner: null,
    statusText: '',
  };

  const oppMoves = getLegalChessMoves(protoNext);
  const inCheck = isKingInCheck(board, nextTurn);
  let status: ChessState['status'] = 'playing';
  let winner: ChessColor | null = null;
  let statusText = `${nextTurn === 'w' ? 'Beyaz' : 'Siyah'} oynar.`;

  if (oppMoves.length === 0) {
    if (inCheck) {
      status = 'checkmate';
      winner = state.turn;
      statusText = `Şah Mat! ${state.turn === 'w' ? 'Beyaz' : 'Siyah'} kazandı.`;
    } else {
      status = 'stalemate';
      statusText = 'Pat! Oyun berabere.';
    }
  } else if (halfMoveClock >= 100 || positionCounts[key] >= 3 || isInsufficientMaterial(board)) {
    status = 'draw';
    statusText = 'Beraberlik (50 hamle, üçlü tekrar veya yetersiz taş).';
  } else if (inCheck) {
    status = 'check';
    statusText = `Şah! ${nextTurn === 'w' ? 'Beyaz' : 'Siyah'} şahını korumalı.`;
  }

  const san = chosenMove.isCastle === 'K'
    ? 'O-O'
    : chosenMove.isCastle === 'Q'
      ? 'O-O-O'
      : `${piece.type === 'p' ? '' : piece.type.toUpperCase()}${FILES[chosenMove.fromC]}${8 - chosenMove.fromR}${captured ? 'x' : '-'}${FILES[chosenMove.toC]}${8 - chosenMove.toR}${chosenMove.promotion ? `=${chosenMove.promotion.toUpperCase()}` : ''}${status === 'checkmate' ? '#' : inCheck ? '+' : ''}`;

  return {
    ok: true,
    state: {
      ...protoNext,
      history: [...state.history, san],
      status,
      winner,
      statusText,
    },
  };
}

function evaluateBoard(board: Array<Array<ChessPiece | null>>, aiColor: ChessColor): number {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const centerBonus = (3.5 - Math.abs(r - 3.5)) + (3.5 - Math.abs(c - 3.5));
      const val = PIECE_VALUE[p.type] + (p.type === 'k' ? 0 : centerBonus * 4);
      score += p.color === aiColor ? val : -val;
    }
  }
  return score;
}

export function chooseChessAiMove(state: ChessState, depth: 1 | 2 = 2): ChessMove | null {
  const moves = getLegalChessMoves(state);
  if (moves.length === 0) return null;
  const aiColor = state.turn;

  function minimax(s: ChessState, d: number, alpha: number, beta: number, isMax: boolean): number {
    if (s.status === 'checkmate') return s.winner === aiColor ? 100000 + d : -100000 - d;
    if (s.status === 'stalemate' || s.status === 'draw') return 0;
    if (d === 0) return evaluateBoard(s.board, aiColor);
    const ms = getLegalChessMoves(s);
    if (ms.length === 0) return evaluateBoard(s.board, aiColor);
    if (isMax) {
      let best = -Infinity;
      for (const m of ms.slice(0, 28)) {
        const res = applyChessMove(s, m);
        best = Math.max(best, minimax(res.state, d - 1, alpha, beta, false));
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (const m of ms.slice(0, 28)) {
        const res = applyChessMove(s, m);
        best = Math.min(best, minimax(res.state, d - 1, alpha, beta, true));
        beta = Math.min(beta, best);
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  let bestMove = moves[0];
  let bestVal = -Infinity;
  // Sort captures first for stronger tactical picks
  const ordered = moves.slice().sort((a, b) => {
    const capA = state.board[a.toR][a.toC] ? PIECE_VALUE[state.board[a.toR][a.toC]!.type] : 0;
    const capB = state.board[b.toR][b.toC] ? PIECE_VALUE[state.board[b.toR][b.toC]!.type] : 0;
    return capB - capA;
  });
  for (const m of ordered) {
    const res = applyChessMove(state, m);
    const val = minimax(res.state, depth - 1, -Infinity, Infinity, false) + Math.random() * 6;
    if (val > bestVal) {
      bestVal = val;
      bestMove = m;
    }
  }
  return bestMove;
}
