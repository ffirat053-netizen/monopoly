import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Box, Dice5, LayoutGrid, Plus, RotateCcw, Timer, Users } from 'lucide-react';
import { Backgammon3DTable, Chess3DTable, Xox3DTable } from '../../game3d/MiniTable3D';
import {
  applyXoxMove,
  chooseXoxAiMove,
  createXoxState,
  XoxDifficulty,
  XoxState,
} from '../engines/xox';
import {
  applyChessMove,
  ChessMove,
  ChessPieceType,
  ChessState,
  chooseChessAiMove,
  createChessState,
  getLegalChessMoves,
  PIECE_GLYPH,
} from '../engines/chess';
import {
  applyBackgammonMove,
  BackgammonState,
  BgMove,
  chooseBackgammonAiMove,
  createBackgammonState,
  getAllLegalBgMoves,
  rollBackgammonDice,
} from '../engines/backgammon';
import {
  FAMILY_TABOO_CARDS,
  shuffleTabooDeck,
  TABOO_CATEGORIES,
  TabooCard,
  TabooCategory,
} from '../engines/taboo';
import { gameSfx } from '../engines/sound';

export function XoxGameModule({
  onBack,
  onMatchFinish,
}: {
  onBack: () => void;
  onMatchFinish: (result: 'win' | 'loss' | 'draw', score: number, opponent: string, pts: number) => void;
}) {
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [difficulty, setDifficulty] = useState<XoxDifficulty>('orta');
  const [state, setState] = useState<XoxState>(() => createXoxState());
  const [score, setScore] = useState({ x: 0, o: 0, d: 0 });
  const [reported, setReported] = useState(false);
  const [view3D, setView3D] = useState(true);

  const reset = () => {
    setState(createXoxState());
    setReported(false);
    gameSfx.click();
  };

  useEffect(() => {
    if (state.winner && !reported) {
      setReported(true);
      if (state.winner === 'X') {
        setScore((s) => ({ ...s, x: s.x + 1 }));
        onMatchFinish('win', 1, mode === 'ai' ? `YZ (${difficulty})` : 'Oyuncu 2', 20);
        gameSfx.win();
      } else if (state.winner === 'O') {
        setScore((s) => ({ ...s, o: s.o + 1 }));
        onMatchFinish('loss', 0, mode === 'ai' ? `YZ (${difficulty})` : 'Oyuncu 2', 5);
      } else {
        setScore((s) => ({ ...s, d: s.d + 1 }));
        onMatchFinish('draw', 0, mode === 'ai' ? `YZ (${difficulty})` : 'Oyuncu 2', 10);
      }
    }
  }, [state.winner, reported, mode, difficulty, onMatchFinish]);

  useEffect(() => {
    if (mode !== 'ai' || state.winner || state.turn !== 'O') return;
    const t = window.setTimeout(() => {
      const idx = chooseXoxAiMove(state, difficulty);
      if (idx >= 0) {
        const res = applyXoxMove(state, idx);
        if (res.ok) {
          gameSfx.stone();
          setState(res.state);
        }
      }
    }, 360);
    return () => window.clearTimeout(t);
  }, [state, mode, difficulty]);

  const handleCell = (i: number) => {
    if (state.winner || (mode === 'ai' && state.turn === 'O')) return;
    const res = applyXoxMove(state, i);
    if (res.ok) {
      gameSfx.stone();
      setState(res.state);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap">
          <ArrowLeft className="h-4 w-4" /> Geri
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button onClick={() => { setMode('ai'); reset(); }} className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap ${mode === 'ai' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>Yapay Zekâ</button>
            <button onClick={() => { setMode('local'); reset(); }} className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap ${mode === 'local' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>2 Oyuncu</button>
          </div>
          {mode === 'ai' && (
            <select value={difficulty} onChange={(e) => { setDifficulty(e.target.value as XoxDifficulty); reset(); }} className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <option value="kolay">Kolay</option>
              <option value="orta">Orta</option>
              <option value="zor">Zor (Minimax)</option>
            </select>
          )}
          <button
            onClick={() => setView3D((v) => !v)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold whitespace-nowrap ${
              view3D ? 'border-amber-400 bg-amber-500 text-slate-950' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100'
            }`}
          >
            {view3D ? <Box className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
            {view3D ? '3D' : '2D'}
          </button>
          <button onClick={reset} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap">
            <RotateCcw className="h-4 w-4" /> Yeni Oyun
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px] items-start">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-sm">
          <div className="mb-3 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">
            {state.winner
              ? state.winner === 'draw'
                ? 'Oyun Berabere!'
                : `Kazanan: ${state.winner === 'X' ? 'X (Siz)' : mode === 'ai' ? 'O (Yapay Zekâ)' : 'O (Oyuncu 2)'}`
              : `Sıra: ${state.turn === 'X' ? 'X (Siz)' : mode === 'ai' ? 'O (Yapay Zekâ düşünüyor...)' : 'O (Oyuncu 2)'}`}
          </div>
          {view3D ? (
            <Xox3DTable state={state} onCellClick={handleCell} />
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {state.board.map((cell, i) => {
                const isWin = state.winLine?.includes(i);
                return (
                  <button
                    key={i}
                    onClick={() => handleCell(i)}
                    className={`flex aspect-square min-h-[84px] items-center justify-center rounded-2xl border-2 text-5xl font-bold transition-transform active:scale-95 ${
                      isWin
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-400'
                    } ${cell === 'X' ? 'text-blue-600 dark:text-blue-400' : 'text-amber-600 dark:text-amber-400'}`}
                  >
                    {cell}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Oturum Skoru</h3>
          <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 p-3">
              <div className="text-xs text-blue-700 dark:text-blue-300">X</div>
              <div className="text-2xl font-bold text-blue-900 dark:text-white">{score.x}</div>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3">
              <div className="text-xs text-slate-600 dark:text-slate-300">Berabere</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">{score.d}</div>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-3">
              <div className="text-xs text-amber-700 dark:text-amber-300">O</div>
              <div className="text-2xl font-bold text-amber-900 dark:text-white">{score.o}</div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Zor mod Minimax algoritmasıyla yenilmez oynar. Arkadaşınızla oynamak için Arkadaşlarım bölümünden gerçek oda oluşturabilirsiniz.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ChessGameModule({
  onBack,
  onMatchFinish,
}: {
  onBack: () => void;
  onMatchFinish: (result: 'win' | 'loss' | 'draw', score: number, opponent: string, pts: number) => void;
}) {
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [depth, setDepth] = useState<1 | 2>(2);
  const [state, setState] = useState<ChessState>(() => createChessState());
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [promoPending, setPromoPending] = useState<ChessMove | null>(null);
  const [reported, setReported] = useState(false);
  const [view3D, setView3D] = useState(true);

  const legalForSelected = useMemo(() => {
    if (!selected) return [];
    return getLegalChessMoves(state, selected.r, selected.c);
  }, [state, selected]);

  useEffect(() => {
    if (reported) return;
    if (state.status === 'checkmate') {
      setReported(true);
      const win = state.winner === 'w';
      onMatchFinish(win ? 'win' : 'loss', state.fullMove, mode === 'ai' ? 'Satranç YZ' : 'Oyuncu 2', win ? 60 : 12);
      if (win) gameSfx.win();
    } else if (state.status === 'stalemate' || state.status === 'draw') {
      setReported(true);
      onMatchFinish('draw', state.fullMove, mode === 'ai' ? 'Satranç YZ' : 'Oyuncu 2', 25);
    }
  }, [state.status, state.winner, state.fullMove, reported, mode, onMatchFinish]);

  useEffect(() => {
    if (mode !== 'ai' || state.turn !== 'b' || ['checkmate', 'stalemate', 'draw'].includes(state.status)) return;
    const t = window.setTimeout(() => {
      const m = chooseChessAiMove(state, depth);
      if (m) {
        const res = applyChessMove(state, m);
        if (res.ok) {
          if (state.board[m.toR][m.toC]) gameSfx.capture();
          else gameSfx.chess();
          setState(res.state);
        }
      }
    }, 320);
    return () => window.clearTimeout(t);
  }, [state, mode, depth]);

  const reset = () => {
    setState(createChessState());
    setSelected(null);
    setPromoPending(null);
    setReported(false);
    gameSfx.click();
  };

  const handleSquare = (r: number, c: number) => {
    if (['checkmate', 'stalemate', 'draw'].includes(state.status)) return;
    if (mode === 'ai' && state.turn === 'b') return;

    const matching = legalForSelected.filter((m) => m.toR === r && m.toC === c);
    if (matching.length > 0) {
      if (matching.some((m) => m.promotion)) {
        setPromoPending(matching[0]);
        return;
      }
      const res = applyChessMove(state, matching[0]);
      if (res.ok) {
        if (state.board[r][c] || matching[0].isEnPassant) gameSfx.capture();
        else gameSfx.chess();
        setState(res.state);
      }
      setSelected(null);
      return;
    }

    const piece = state.board[r][c];
    if (piece && piece.color === state.turn) {
      setSelected({ r, c });
      gameSfx.click();
    } else {
      setSelected(null);
    }
  };

  const finishPromo = (type: ChessPieceType) => {
    if (!promoPending) return;
    const res = applyChessMove(state, { ...promoPending, promotion: type });
    if (res.ok) {
      gameSfx.chess();
      setState(res.state);
    }
    setPromoPending(null);
    setSelected(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
          <ArrowLeft className="h-4 w-4" /> Geri
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button onClick={() => { setMode('ai'); reset(); }} className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap ${mode === 'ai' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>YZ Rakip</button>
            <button onClick={() => { setMode('local'); reset(); }} className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap ${mode === 'local' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>2 Oyuncu</button>
          </div>
          {mode === 'ai' && (
            <select value={depth} onChange={(e) => setDepth(Number(e.target.value) as 1 | 2)} className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <option value={1}>Kolay</option>
              <option value={2}>Orta</option>
            </select>
          )}
          <button
            onClick={() => setView3D((v) => !v)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold whitespace-nowrap ${
              view3D ? 'border-amber-400 bg-amber-500 text-slate-950' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100'
            }`}
          >
            {view3D ? <Box className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
            {view3D ? '3D' : '2D'}
          </button>
          <button onClick={reset} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-emerald-600 px-4 text-xs font-semibold text-white whitespace-nowrap">
            <RotateCcw className="h-4 w-4" /> Yeni Maç
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,560px)_1fr] items-start">
        <div className="w-full rounded-2xl border border-amber-900/20 bg-[#5C4033] p-2.5 sm:p-3.5 shadow-md">
          <div className="mb-2 flex items-center justify-between px-1 text-xs font-semibold text-amber-50">
            <span>{state.statusText}</span>
            <span className="tabular-nums">Hamle {state.fullMove}</span>
          </div>
          {view3D ? (
            <Chess3DTable
              board={state.board}
              selected={selected}
              legalMoves={legalForSelected}
              onSquareClick={handleSquare}
            />
          ) : (
            <div className="grid grid-cols-8 overflow-hidden rounded-xl border border-amber-950/60">
              {state.board.map((row, r) =>
                row.map((piece, c) => {
                  const dark = (r + c) % 2 === 1;
                  const isSel = selected?.r === r && selected?.c === c;
                  const isTarget = legalForSelected.some((m) => m.toR === r && m.toC === c);
                  return (
                    <button
                      key={`${r}-${c}`}
                      onClick={() => handleSquare(r, c)}
                      aria-label={`${r},${c}`}
                      className={`relative flex aspect-square items-center justify-center text-3xl sm:text-4xl transition-colors ${
                        dark ? 'bg-[#8D6245]' : 'bg-[#F0D9B5]'
                      } ${isSel ? 'ring-4 ring-inset ring-emerald-400' : ''}`}
                    >
                      {piece && (
                        <span
                          className={`select-none leading-none drop-shadow ${
                            piece.color === 'w' ? 'text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85)]' : 'text-slate-950'
                          }`}
                        >
                          {PIECE_GLYPH[`${piece.color}${piece.type.toUpperCase()}`]}
                        </span>
                      )}
                      {isTarget && (
                        <span
                          className={`pointer-events-none absolute rounded-full ${
                            piece ? 'h-full w-full border-4 border-emerald-400/80' : 'h-3.5 w-3.5 bg-emerald-500/80'
                          }`}
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          )}
          {promoPending && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-xl bg-amber-50 p-3">
              <span className="text-xs font-bold text-amber-950">Piyon Terfisi:</span>
              {(['q', 'r', 'b', 'n'] as ChessPieceType[]).map((t) => (
                <button key={t} onClick={() => finishPromo(t)} className="min-h-[44px] min-w-[44px] rounded-lg border border-amber-300 bg-white text-2xl hover:bg-amber-100">
                  {PIECE_GLYPH[`${state.turn}${t.toUpperCase()}`]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Hamle Geçmişi</h3>
          <div className="max-h-[340px] overflow-y-auto rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs font-mono tabular-nums">
            {state.history.length === 0 ? (
              <p className="text-slate-500">Henüz hamle yapılmadı. Beyaz bir taş seçin.</p>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {state.history.map((h, i) => (
                  <div key={i} className="text-slate-700 dark:text-slate-200">
                    {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ''}{h}
                  </div>
                ))}
              </div>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Rok, geçerken alma (en passant), piyon terfisi, pat, 50 hamle ve üçlü tekrar beraberliği desteklenir.
          </p>
        </div>
      </div>
    </div>
  );
}

export function BackgammonGameModule({
  onBack,
  onMatchFinish,
}: {
  onBack: () => void;
  onMatchFinish: (result: 'win' | 'loss' | 'draw', score: number, opponent: string, pts: number) => void;
}) {
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [state, setState] = useState<BackgammonState>(() => createBackgammonState());
  const [selectedFrom, setSelectedFrom] = useState<number | 'bar' | null>(null);
  const [reported, setReported] = useState(false);
  const [view3D, setView3D] = useState(true);

  const legalMoves = useMemo(() => getAllLegalBgMoves(state), [state]);
  const movesFromSelected = useMemo(
    () => (selectedFrom === null ? [] : legalMoves.filter((m) => m.from === selectedFrom)),
    [legalMoves, selectedFrom]
  );

  useEffect(() => {
    if (state.winner && !reported) {
      setReported(true);
      const win = state.winner === 'white';
      onMatchFinish(win ? 'win' : 'loss', state.winPoints, mode === 'ai' ? 'Tavla YZ' : 'Siyah Oyuncu', win ? 45 * state.winPoints : 10);
      if (win) gameSfx.win();
    }
  }, [state.winner, state.winPoints, reported, mode, onMatchFinish]);

  useEffect(() => {
    if (mode !== 'ai' || state.turn !== 'black' || state.winner) return;
    if (state.phase === 'roll') {
      const t = window.setTimeout(() => {
        gameSfx.dice();
        setState((s) => rollBackgammonDice(s));
      }, 480);
      return () => window.clearTimeout(t);
    }
    if (state.phase === 'move') {
      const t = window.setTimeout(() => {
        const mv = chooseBackgammonAiMove(state);
        if (mv) {
          const res = applyBackgammonMove(state, mv);
          if (res.ok) {
            gameSfx.stone();
            setState(res.state);
          }
        }
      }, 420);
      return () => window.clearTimeout(t);
    }
  }, [state, mode]);

  const handleRoll = () => {
    if (state.phase !== 'roll' || (mode === 'ai' && state.turn === 'black')) return;
    gameSfx.dice();
    setState(rollBackgammonDice(state));
  };

  const handlePointClick = (idx: number | 'bar' | 'off') => {
    if (state.phase !== 'move' || (mode === 'ai' && state.turn === 'black')) return;
    if (selectedFrom !== null && idx !== 'bar') {
      const targetMove = movesFromSelected.find((m) => m.to === idx);
      if (targetMove) {
        const res = applyBackgammonMove(state, targetMove);
        if (res.ok) {
          gameSfx.stone();
          setState(res.state);
          setSelectedFrom(null);
          return;
        }
      }
    }
    if (idx !== 'off' && legalMoves.some((m) => m.from === idx)) {
      setSelectedFrom(idx);
      gameSfx.click();
    } else {
      setSelectedFrom(null);
    }
  };

  const reset = () => {
    setState(createBackgammonState());
    setSelectedFrom(null);
    setReported(false);
    gameSfx.click();
  };

  const topRow = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
  const botRow = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

  const renderPoint = (idx: number, isTop: boolean) => {
    const val = state.points[idx];
    const count = Math.abs(val);
    const isWhite = val > 0;
    const isOrigin = legalMoves.some((m) => m.from === idx);
    const isDest = movesFromSelected.some((m) => m.to === idx);
    const isSel = selectedFrom === idx;
    const triColor = idx % 2 === 0 ? 'bg-[#8B4A2B]' : 'bg-[#E6CBA8]';

    return (
      <button
        key={idx}
        onClick={() => handlePointClick(idx)}
        className={`relative flex min-h-[116px] flex-col ${isTop ? 'justify-start' : 'justify-end'} items-center overflow-hidden rounded-sm border ${
          isDest ? 'border-emerald-400 ring-2 ring-emerald-400' : isSel ? 'border-blue-400 ring-2 ring-blue-400' : 'border-amber-950/30'
        } bg-[#C9A06C]/35 py-1`}
      >
        <div
          className={`pointer-events-none absolute inset-x-1 ${isTop ? 'top-0 h-[82%]' : 'bottom-0 h-[82%]'} ${triColor} opacity-85`}
          style={{
            clipPath: isTop ? 'polygon(0 0, 100% 0, 50% 100%)' : 'polygon(50% 0, 0 100%, 100% 100%)',
          }}
        />
        <span className="relative z-10 text-[10px] font-bold text-amber-950/75 tabular-nums">{idx + 1}</span>
        <div className={`relative z-10 flex flex-col ${isTop ? 'mt-0.5' : 'mb-0.5 flex-col-reverse'} items-center gap-[1px]`}>
          {Array.from({ length: Math.min(count, 5) }).map((_, i) => (
            <div
              key={i}
              className={`flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full border text-[9px] font-bold shadow ${
                isWhite
                  ? 'border-amber-700/60 bg-gradient-to-br from-white to-amber-100 text-amber-950'
                  : 'border-slate-700 bg-gradient-to-br from-slate-700 to-slate-950 text-white'
              }`}
            >
              {i === 4 && count > 5 ? count : ''}
            </div>
          ))}
        </div>
        {isOrigin && !isSel && <span className="pointer-events-none absolute inset-x-1 bottom-0 h-1 bg-amber-300/90" />}
      </button>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200">
          <ArrowLeft className="h-4 w-4" /> Geri
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button onClick={() => { setMode('ai'); reset(); }} className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold ${mode === 'ai' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>YZ Rakip</button>
            <button onClick={() => { setMode('local'); reset(); }} className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold ${mode === 'local' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>2 Oyuncu</button>
          </div>
          <button
            onClick={() => setView3D((v) => !v)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold whitespace-nowrap ${
              view3D ? 'border-amber-400 bg-amber-500 text-slate-950' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100'
            }`}
          >
            {view3D ? <Box className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
            {view3D ? '3D' : '2D'}
          </button>
          <button onClick={handleRoll} disabled={state.phase !== 'roll' || (mode === 'ai' && state.turn === 'black')} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-45 whitespace-nowrap">
            <Dice5 className="h-4 w-4" /> Zar At
          </button>
          <button onClick={reset} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white whitespace-nowrap">
            <RotateCcw className="h-4 w-4" /> Sıfırla
          </button>
        </div>
      </div>

      <div className="rounded-2xl border-4 border-[#4A2E1A] bg-[#5F3C23] p-3 shadow-lg">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-950/60 px-3 py-2 text-xs text-amber-50">
          <span className="font-semibold">{state.lastAction}</span>
          <div className="flex items-center gap-3 tabular-nums">
            <span>Zar: <strong>{state.dice[0] > 0 ? `${state.dice[0]} - ${state.dice[1]}` : '-'}</strong></span>
            <span>Kalan: <strong>{state.remainingDice.join(', ') || '-'}</strong></span>
            <span>Toplanan: B:{state.borneOff.white} / S:{state.borneOff.black}</span>
          </div>
        </div>

        {view3D ? (
          <Backgammon3DTable
            state={state}
            selectedFrom={selectedFrom}
            legalMoves={legalMoves}
            onPointClick={handlePointClick}
          />
        ) : (
          <div className="grid grid-cols-12 gap-1 rounded-xl bg-[#D9B98C] p-1.5">
            {topRow.map((idx) => renderPoint(idx, true))}
          </div>
        )}

        <div className="my-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <button
            onClick={() => handlePointClick('bar')}
            disabled={!legalMoves.some((m) => m.from === 'bar')}
            className="min-h-[40px] rounded-lg border border-amber-300/60 bg-amber-900 px-3 text-xs font-semibold text-amber-50 disabled:opacity-40"
          >
            Bar (Kırılan) · B:{state.bar.white} / S:{state.bar.black}
          </button>
          <button
            onClick={() => handlePointClick('off')}
            disabled={!movesFromSelected.some((m) => m.to === 'off')}
            className="min-h-[40px] rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white disabled:opacity-35"
          >
            Seçili Pulu Topla
          </button>
        </div>

        {!view3D && (
          <div className="grid grid-cols-12 gap-1 rounded-xl bg-[#D9B98C] p-1.5">
            {botRow.map((idx) => renderPoint(idx, false))}
          </div>
        )}
      </div>
    </div>
  );
}

export function TabooGameModule({
  onBack,
  onMatchFinish,
}: {
  onBack: () => void;
  onMatchFinish: (result: 'win' | 'loss' | 'draw' | 'completed', score: number, opponent: string, pts: number) => void;
}) {
  const [customCards, setCustomCards] = useState<TabooCard[]>([]);
  const [category, setCategory] = useState<'Tümü' | TabooCategory>('Tümü');
  const [teamAName, setTeamAName] = useState('Aile Takımı A');
  const [teamBName, setTeamBName] = useState('Aile Takımı B');
  const [activeTeam, setActiveTeam] = useState<'A' | 'B'>('A');
  const [scores, setScores] = useState({ A: 0, B: 0 });
  const [deck, setDeck] = useState<TabooCard[]>(() => shuffleTabooDeck(FAMILY_TABOO_CARDS));
  const [cardIdx, setCardIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [passesLeft, setPassesLeft] = useState(3);
  const [running, setRunning] = useState(false);

  const [newWord, setNewWord] = useState('');
  const [newForb, setNewForb] = useState('');
  const [newCat, setNewCat] = useState<TabooCategory>('Doğa ve Hayvanlar');

  const pool = useMemo(() => {
    const all = [...customCards, ...FAMILY_TABOO_CARDS];
    return category === 'Tümü' ? all : all.filter((c) => c.category === category);
  }, [category, customCards]);

  const currentCard = deck[cardIdx % Math.max(1, deck.length)] || pool[0];

  useEffect(() => {
    if (!running) return;
    if (timeLeft <= 0) {
      setRunning(false);
      gameSfx.win();
      onMatchFinish('completed', scores[activeTeam], activeTeam === 'A' ? teamBName : teamAName, 35);
      return;
    }
    const t = window.setTimeout(() => {
      if (timeLeft <= 6) gameSfx.tick();
      setTimeLeft((v) => v - 1);
    }, 1000);
    return () => window.clearTimeout(t);
  }, [running, timeLeft, scores, activeTeam, teamAName, teamBName, onMatchFinish]);

  const startRound = (team: 'A' | 'B') => {
    setActiveTeam(team);
    setDeck(shuffleTabooDeck(pool));
    setCardIdx(0);
    setTimeLeft(60);
    setPassesLeft(3);
    setRunning(true);
    gameSfx.click();
  };

  const handleCorrect = () => {
    if (!running) return;
    setScores((s) => ({ ...s, [activeTeam]: s[activeTeam] + 1 }));
    setCardIdx((i) => i + 1);
    gameSfx.win();
  };

  const handleTaboo = () => {
    if (!running) return;
    setScores((s) => ({ ...s, [activeTeam]: Math.max(0, s[activeTeam] - 1) }));
    setCardIdx((i) => i + 1);
    gameSfx.stone();
  };

  const handlePass = () => {
    if (!running || passesLeft <= 0) return;
    setPassesLeft((p) => p - 1);
    setCardIdx((i) => i + 1);
    gameSfx.card();
  };

  const addCustomCard = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = newForb.split(',').map((s) => s.trim()).filter(Boolean);
    if (!newWord.trim() || parts.length < 3) return;
    while (parts.length < 5) parts.push('—');
    const card: TabooCard = {
      id: `tc-${Date.now()}`,
      word: newWord.trim(),
      category: newCat,
      forbidden: [parts[0], parts[1], parts[2], parts[3], parts[4]],
      isCustom: true,
    };
    setCustomCards((c) => [card, ...c]);
    setNewWord('');
    setNewForb('');
    gameSfx.win();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200">
          <ArrowLeft className="h-4 w-4" /> Geri
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <select value={category} onChange={(e) => setCategory(e.target.value as 'Tümü' | TabooCategory)} className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100">
            <option value="Tümü">Tüm Kategoriler ({FAMILY_TABOO_CARDS.length + customCards.length})</option>
            {TABOO_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button onClick={() => startRound(activeTeam === 'A' ? 'B' : 'A')} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-700 whitespace-nowrap">
            <Timer className="h-4 w-4" /> {running ? 'Sıradaki Takıma Geç' : 'Tur Başlat (60 sn)'}
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px] items-start">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 tabular-nums">
            <div className={`rounded-2xl border p-4 ${activeTeam === 'A' ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/30' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'}`}>
              <input value={teamAName} onChange={(e) => setTeamAName(e.target.value)} className="w-full bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none" />
              <div className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{scores.A}</div>
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500">Kalan Süre</div>
              <div className={`text-3xl font-bold ${timeLeft <= 10 && running ? 'text-rose-600' : 'text-slate-900 dark:text-white'}`}>{timeLeft}s</div>
            </div>
            <div className={`rounded-2xl border p-4 ${activeTeam === 'B' ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/30' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'}`}>
              <input value={teamBName} onChange={(e) => setTeamBName(e.target.value)} className="w-full bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none" />
              <div className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{scores.B}</div>
            </div>
          </div>

          <div className="rounded-3xl border border-violet-200 dark:border-violet-900 bg-white dark:bg-slate-900 p-6 text-center shadow-sm">
            <div className="text-xs font-medium text-violet-600 dark:text-violet-400">
              {currentCard.category} · Aktif: {activeTeam === 'A' ? teamAName : teamBName}
            </div>
            <div className="my-4 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              {running ? currentCard.word : 'Turu Başlatın'}
            </div>
            <div className="mx-auto max-w-sm space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
              {(running ? currentCard.forbidden : ['Yasaklı kelimeler', 'tur başlayınca', 'burada görünür', 'Çocuklara uygun', 'Türkçe kütüphane']).map((w, i) => (
                <div key={i} className="rounded-xl bg-rose-50 dark:bg-rose-950/30 py-2 text-sm font-semibold text-rose-700 dark:text-rose-300">
                  {w}
                </div>
              ))}
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <button onClick={handleTaboo} disabled={!running} className="min-h-[48px] rounded-xl bg-rose-600 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-40">
                Tabu (-1)
              </button>
              <button onClick={handlePass} disabled={!running || passesLeft <= 0} className="min-h-[48px] rounded-xl bg-amber-500 text-sm font-bold text-white hover:bg-amber-600 disabled:opacity-40">
                Pas ({passesLeft})
              </button>
              <button onClick={handleCorrect} disabled={!running} className="min-h-[48px] rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-40">
                Doğru (+1)
              </button>
            </div>
          </div>
        </div>

        <form onSubmit={addCustomCard} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Users className="h-4 w-4 text-violet-600" /> Özel Kart Ekle
          </div>
          <input value={newWord} onChange={(e) => setNewWord(e.target.value)} placeholder="Ana kelime (ör: Vapur)" className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm outline-none" />
          <input value={newForb} onChange={(e) => setNewForb(e.target.value)} placeholder="Yasaklılar (virgülle, en az 3)" className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm outline-none" />
          <select value={newCat} onChange={(e) => setNewCat(e.target.value as TabooCategory)} className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm">
            {TABOO_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="submit" className="inline-flex w-full min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-violet-600 text-xs font-semibold text-white">
            <Plus className="h-4 w-4" /> Karta Ekle
          </button>
        </form>
      </div>
    </div>
  );
}
