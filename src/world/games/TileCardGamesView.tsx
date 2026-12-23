import React, { useEffect, useState } from 'react';
import { ArrowLeft, Box, Layers, LayoutGrid, RotateCcw, Sparkles } from 'lucide-react';
import { Okey3DTable } from '../../game3d/Okey3DTable';
import {
  canWinWithHand14,
  createOkeyGame,
  isOkeyWildcard,
  OKEY_COLOR_META,
  okeyDiscard,
  okeyDraw,
  OkeyState,
  OkeyTile,
  sortOkeyHand,
  stepOkeyAiTurn,
} from '../engines/okey';
import {
  createOkey101Game,
  okey101Discard,
  okey101Draw,
  okey101LayOff,
  okey101OpenHand,
  Okey101State,
} from '../engines/okey101';
import {
  canPlayColorCard,
  cardLabel,
  COLOR_SUIT_META,
  ColorGameState,
  ColorSuit,
  createColorGame,
  drawColorCardAndPass,
  playColorCard,
  resolvePendingWildColor,
  stepAiColorTurn,
} from '../engines/colorCard';
import { gameSfx } from '../engines/sound';

function OkeyTileChip({
  tile,
  okeyDef,
  selected,
  onClick,
}: {
  tile: OkeyTile;
  okeyDef: { color: OkeyTile['color']; num: number };
  selected?: boolean;
  onClick?: () => void;
}) {
  const wild = isOkeyWildcard(tile, okeyDef);
  const colorHex = tile.isFakeJoker ? '#6B7280' : OKEY_COLOR_META[tile.color].hex;
  return (
    <button
      onClick={onClick}
      className={`relative flex h-16 w-11 shrink-0 flex-col items-center justify-center rounded-lg border-2 bg-gradient-to-b from-[#FFFDF7] to-[#EFE8D6] shadow-sm transition-transform active:scale-95 ${
        selected ? '-translate-y-2 border-emerald-500 ring-2 ring-emerald-400' : 'border-amber-200'
      }`}
    >
      <span className="text-lg font-extrabold leading-none tabular-nums" style={{ color: colorHex }}>
        {tile.isFakeJoker ? 'S' : tile.num}
      </span>
      <span className="mt-1 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colorHex }} />
      {wild && <span className="absolute -top-1.5 -right-1.5 rounded bg-emerald-600 px-1 text-[9px] font-bold text-white">★</span>}
    </button>
  );
}

export function ClassicOkeyModule({
  onBack,
  onMatchFinish,
}: {
  onBack: () => void;
  onMatchFinish: (result: 'win' | 'loss' | 'draw', score: number, opponent: string, pts: number) => void;
}) {
  const [state, setState] = useState<OkeyState>(() =>
    createOkeyGame(['Siz', 'Deniz (YZ)', 'Ece (YZ)', 'Mert (YZ)'])
  );
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [reported, setReported] = useState(false);
  const [view3D, setView3D] = useState(true);

  const player = state.players[0];

  useEffect(() => {
    if (state.phase === 'ended' && !reported) {
      setReported(true);
      const win = state.winnerId === player.id;
      onMatchFinish(win ? 'win' : state.winnerId ? 'loss' : 'draw', player.score, '3 YZ Oyuncu', win ? 55 : 12);
      if (win) gameSfx.win();
    }
  }, [state.phase, state.winnerId, player.id, player.score, reported, onMatchFinish]);

  useEffect(() => {
    if (state.phase === 'ended' || state.currentIndex === 0) return;
    const t = window.setTimeout(() => {
      setState((s) => stepOkeyAiTurn(s));
      gameSfx.stone();
    }, 520);
    return () => window.clearTimeout(t);
  }, [state]);

  const handleSort = () => {
    setState((s) => ({
      ...s,
      players: s.players.map((p, i) => (i === 0 ? { ...p, hand: sortOkeyHand(p.hand, s.okeyTile) } : p)),
    }));
    gameSfx.click();
  };

  const handleDraw = (src: 'pool' | 'discard') => {
    const res = okeyDraw(state, src);
    if (!res.ok) { setMsg(res.error || ''); return; }
    setMsg('');
    gameSfx.stone();
    setState(res.state);
  };

  const handleDiscard = (attemptFinish = false) => {
    if (!selectedUid) { setMsg('Önce atmak için ıstakanızdan bir taş seçin.'); return; }
    const res = okeyDiscard(state, selectedUid, attemptFinish);
    if (!res.ok) { setMsg(res.error || ''); return; }
    setMsg('');
    setSelectedUid(null);
    gameSfx.stone();
    setState(res.state);
  };

  const canFinishNow = selectedUid
    ? canWinWithHand14(player.hand.filter((t) => t.uid !== selectedUid), state.okeyTile).canWin
    : false;

  const reset = () => {
    setState(createOkeyGame(['Siz', 'Deniz (YZ)', 'Ece (YZ)', 'Mert (YZ)']));
    setSelectedUid(null);
    setReported(false);
    setMsg('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200">
          <ArrowLeft className="h-4 w-4" /> Geri
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setView3D((v) => !v)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold ${
              view3D
                ? 'border-amber-400 bg-amber-500 text-slate-950'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100'
            }`}
          >
            {view3D ? <Box className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
            {view3D ? '3D Istaka' : '2D'}
          </button>
          <button onClick={handleSort} className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-xs font-semibold text-slate-800 dark:text-slate-100">
            Eli Sırala
          </button>
          <button onClick={reset} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white">
            <RotateCcw className="h-4 w-4" /> Yeni El
          </button>
        </div>
      </div>

      {view3D ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0F5132] px-4 py-2.5 text-xs text-emerald-50">
            <span className="font-semibold">{state.lastAction}</span>
            <span className="tabular-nums">
              Okey: <strong>{OKEY_COLOR_META[state.okeyTile.color].label} {state.okeyTile.num}</strong> · Ortada: {state.pool.length} taş · Sıra: {state.players[state.currentIndex].name}
            </span>
          </div>
          <Okey3DTable
            variant="classic"
            playerHand={player.hand}
            opponents={[
              {
                name: state.players[1].name,
                handCount: state.players[1].hand.length,
                lastDiscard: state.players[1].discards[state.players[1].discards.length - 1] ?? null,
              },
              {
                name: state.players[2].name,
                handCount: state.players[2].hand.length,
                lastDiscard: state.players[2].discards[state.players[2].discards.length - 1] ?? null,
              },
              {
                name: state.players[3].name,
                handCount: state.players[3].hand.length,
                lastDiscard: state.players[3].discards[state.players[3].discards.length - 1] ?? null,
              },
            ]}
            indicator={state.indicator}
            okeyDef={state.okeyTile}
            poolCount={state.pool.length}
            leftDiscard={state.lastDiscard}
            playerLastDiscard={player.discards[player.discards.length - 1] ?? null}
            selectedUids={selectedUid ? [selectedUid] : []}
            currentIndex={state.currentIndex}
            canDrawPool={state.currentIndex === 0 && state.phase === 'draw'}
            canDrawDiscard={state.currentIndex === 0 && state.phase === 'draw' && Boolean(state.lastDiscard)}
            onTileClick={(uid) => { setSelectedUid((cur) => (cur === uid ? null : uid)); gameSfx.click(); }}
            onDrawPool={() => handleDraw('pool')}
            onDrawDiscard={() => handleDraw('discard')}
          />
          {msg && <div className="rounded-xl bg-amber-100 dark:bg-amber-950/60 px-3 py-2 text-xs font-bold text-amber-900 dark:text-amber-200">{msg}</div>}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => handleDraw('pool')} disabled={state.currentIndex !== 0 || state.phase !== 'draw'} className="min-h-[44px] rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white disabled:opacity-40">
              Ortadan Çek
            </button>
            <button onClick={() => handleDraw('discard')} disabled={state.currentIndex !== 0 || state.phase !== 'draw' || !state.lastDiscard} className="min-h-[44px] rounded-xl bg-sky-700 px-4 text-xs font-bold text-white disabled:opacity-40">
              Yandan Al
            </button>
            <button onClick={() => handleDiscard(false)} disabled={state.currentIndex !== 0 || state.phase !== 'discard' || !selectedUid} className="min-h-[44px] rounded-xl bg-amber-500 px-5 text-xs font-bold text-slate-950 disabled:opacity-40">
              Seçili Taşı At
            </button>
            <button onClick={() => handleDiscard(true)} disabled={state.currentIndex !== 0 || state.phase !== 'discard' || !selectedUid || !canFinishNow} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white border border-emerald-600 px-5 text-xs font-bold text-emerald-900 disabled:opacity-40">
              <Sparkles className="h-4 w-4" /> Eli Bitir
            </button>
          </div>
        </div>
      ) : (
      <div className="rounded-3xl bg-[#0F5132] p-4 sm:p-6 text-emerald-50 shadow-lg space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-semibold">{state.lastAction}</span>
          <span className="tabular-nums">Ortada: {state.pool.length} taş · Sıra: {state.players[state.currentIndex].name}</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {state.players.slice(1).map((p) => (
            <div key={p.id} className="rounded-2xl bg-emerald-950/50 p-3 text-xs">
              <div className="font-bold text-white">{p.name}</div>
              <div className="mt-1 text-emerald-200 tabular-nums">{p.hand.length} taş · Atılan: {p.discards.length}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 py-2">
          <div className="flex flex-col items-center gap-1">
            <span className="text-[11px] text-emerald-200">Gösterge</span>
            <OkeyTileChip tile={state.indicator} okeyDef={state.okeyTile} />
          </div>
          <button
            onClick={() => handleDraw('pool')}
            disabled={state.currentIndex !== 0 || state.phase !== 'draw'}
            className="flex min-h-[72px] flex-col items-center justify-center rounded-2xl border-2 border-amber-300 bg-amber-600/90 px-5 text-xs font-bold text-white shadow disabled:opacity-45"
          >
            <Layers className="mb-1 h-5 w-5" />
            Ortadan Çek
          </button>
          <div className="flex flex-col items-center gap-1">
            <span className="text-[11px] text-emerald-200">Yandaki Taş</span>
            {state.lastDiscard ? (
              <OkeyTileChip
                tile={state.lastDiscard}
                okeyDef={state.okeyTile}
                onClick={() => handleDraw('discard')}
              />
            ) : (
              <div className="flex h-16 w-11 items-center justify-center rounded-lg border-2 border-dashed border-emerald-400/50 text-[10px]">Boş</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border-4 border-[#5C3A21] bg-[#8A5A36] p-3">
          <div className="mb-2 flex items-center justify-between text-xs text-amber-100">
            <span>Istakanız ({player.hand.length} taş) · Okey: {OKEY_COLOR_META[state.okeyTile.color].label} {state.okeyTile.num}</span>
            {msg && <span className="font-bold text-amber-200">{msg}</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            {player.hand.map((tile) => (
              <OkeyTileChip
                key={tile.uid}
                tile={tile}
                okeyDef={state.okeyTile}
                selected={selectedUid === tile.uid}
                onClick={() => { setSelectedUid(selectedUid === tile.uid ? null : tile.uid); gameSfx.click(); }}
              />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => handleDiscard(false)} disabled={state.currentIndex !== 0 || state.phase !== 'discard' || !selectedUid} className="min-h-[44px] rounded-xl bg-amber-500 px-5 text-xs font-bold text-slate-950 disabled:opacity-40">
              Seçili Taşı At
            </button>
            <button onClick={() => handleDiscard(true)} disabled={state.currentIndex !== 0 || state.phase !== 'discard' || !selectedUid || !canFinishNow} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-5 text-xs font-bold text-emerald-900 disabled:opacity-40">
              <Sparkles className="h-4 w-4" /> Eli Bitir
            </button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}

export function Okey101GameModule({
  onBack,
  onMatchFinish,
}: {
  onBack: () => void;
  onMatchFinish: (result: 'win' | 'loss' | 'draw', score: number, opponent: string, pts: number) => void;
}) {
  const [state, setState] = useState<Okey101State>(() =>
    createOkey101Game(['Siz', 'Efe (YZ)', 'Defne (YZ)', 'Can (YZ)'])
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [groups, setGroups] = useState<string[][]>([]);
  const [msg, setMsg] = useState('');
  const [reported, setReported] = useState(false);
  const [view3D, setView3D] = useState(true);

  const player = state.players[0];

  useEffect(() => {
    if (state.phase === 'ended' && !reported) {
      setReported(true);
      const win = state.winnerId === player.id;
      onMatchFinish(win ? 'win' : 'loss', -player.penaltyScore, '3 YZ Oyuncu', win ? 65 : 15);
      if (win) gameSfx.win();
    }
  }, [state.phase, state.winnerId, player.id, player.penaltyScore, reported, onMatchFinish]);

  useEffect(() => {
    if (state.phase === 'ended' || state.currentIndex === 0) return;
    const t = window.setTimeout(() => {
      setState((s) => {
        let cur = s;
        if (cur.phase === 'draw') cur = okey101Draw(cur);
        if (cur.phase === 'ended') return cur;
        const hand = cur.players[cur.currentIndex].hand;
        const safe = hand.filter((x) => !isOkeyWildcard(x, cur.okeyTile)).sort((a, b) => b.num - a.num);
        const pick = safe[0] || hand[0];
        return okey101Discard(cur, pick.uid).state;
      });
      gameSfx.stone();
    }, 520);
    return () => window.clearTimeout(t);
  }, [state]);

  const toggleSelect = (uid: string) => {
    setSelected((prev) => (prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]));
    gameSfx.click();
  };

  const addGroup = () => {
    if (selected.length < 2) { setMsg('Grup için en az 2 taş (çift) veya 3 taş (per) seçin.'); return; }
    setGroups((g) => [...g, selected]);
    setSelected([]);
    setMsg('');
  };

  const openHand = (kind: 'seri_per' | 'cift') => {
    const allGroups = groups.length > 0 ? groups : selected.length > 0 ? [selected] : [];
    const res = okey101OpenHand(state, allGroups, kind);
    if (!res.ok) { setMsg(res.error || 'Açılamadı.'); return; }
    setGroups([]);
    setSelected([]);
    setMsg(`El açıldı! (${res.points} ${kind === 'cift' ? 'çift' : 'puan'})`);
    gameSfx.win();
    setState(res.state);
  };

  const discardOne = () => {
    if (selected.length !== 1) { setMsg('Atmak için tam olarak 1 taş seçin.'); return; }
    const res = okey101Discard(state, selected[0]);
    if (!res.ok) { setMsg(res.error || ''); return; }
    setSelected([]);
    setMsg('');
    gameSfx.stone();
    setState(res.state);
  };

  const tryLayOff = (meldId: string) => {
    if (selected.length !== 1) { setMsg('İşlemek için 1 taş seçin.'); return; }
    const res = okey101LayOff(state, selected[0], meldId);
    if (!res.ok) { setMsg(res.error || ''); return; }
    setSelected([]);
    setMsg('Taş işlendi!');
    gameSfx.win();
    setState(res.state);
  };

  const reset = () => {
    setState(createOkey101Game(['Siz', 'Efe (YZ)', 'Defne (YZ)', 'Can (YZ)']));
    setSelected([]);
    setGroups([]);
    setMsg('');
    setReported(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200">
          <ArrowLeft className="h-4 w-4" /> Geri
        </button>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setView3D((v) => !v)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold ${
              view3D
                ? 'border-amber-400 bg-amber-500 text-slate-950'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100'
            }`}
          >
            {view3D ? <Box className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
            {view3D ? '3D Istaka' : '2D'}
          </button>
          <button onClick={() => setState((s) => ({ ...s, players: s.players.map((p, i) => (i === 0 ? { ...p, hand: sortOkeyHand(p.hand, s.okeyTile) } : p)) }))} className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-xs font-semibold">Sırala</button>
          <button onClick={reset} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white">
            <RotateCcw className="h-4 w-4" /> Yeni El
          </button>
        </div>
      </div>

      {view3D ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0C4A6E] px-4 py-2.5 text-xs text-sky-50">
            <span className="font-semibold">{state.lastAction}</span>
            <span className="tabular-nums">
              Okey: <strong>{OKEY_COLOR_META[state.okeyTile.color].label} {state.okeyTile.num}</strong> · Ortada: {state.pool.length} · Hazır grup: {groups.length}
            </span>
          </div>
          <Okey3DTable
            variant="101"
            playerHand={player.hand}
            opponents={[
              {
                name: state.players[1].name,
                handCount: state.players[1].hand.length,
                lastDiscard: state.players[1].discards[state.players[1].discards.length - 1] ?? null,
              },
              {
                name: state.players[2].name,
                handCount: state.players[2].hand.length,
                lastDiscard: state.players[2].discards[state.players[2].discards.length - 1] ?? null,
              },
              {
                name: state.players[3].name,
                handCount: state.players[3].hand.length,
                lastDiscard: state.players[3].discards[state.players[3].discards.length - 1] ?? null,
              },
            ]}
            indicator={state.indicator}
            okeyDef={state.okeyTile}
            poolCount={state.pool.length}
            leftDiscard={state.lastDiscard}
            playerLastDiscard={player.discards[player.discards.length - 1] ?? null}
            selectedUids={Array.from(new Set([...selected, ...groups.flat()]))}
            currentIndex={state.currentIndex}
            canDrawPool={state.currentIndex === 0 && state.phase === 'draw'}
            canDrawDiscard={false}
            melds={state.melds}
            onTileClick={toggleSelect}
            onDrawPool={() => { if (state.currentIndex === 0 && state.phase === 'draw') { setState(okey101Draw(state)); gameSfx.stone(); } }}
            onMeldClick={tryLayOff}
          />
          {msg && <div className="rounded-xl bg-amber-100 dark:bg-amber-950/60 px-3 py-2 text-xs font-bold text-amber-900 dark:text-amber-200">{msg}</div>}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { setState(okey101Draw(state)); gameSfx.stone(); }} disabled={state.currentIndex !== 0 || state.phase !== 'draw'} className="min-h-[44px] rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 disabled:opacity-40">
              Ortadan Çek
            </button>
            <button onClick={addGroup} className="min-h-[44px] rounded-xl bg-white border border-slate-300 px-4 text-xs font-bold text-slate-900">Grup Ekle ({selected.length})</button>
            <button onClick={() => openHand('seri_per')} disabled={state.currentIndex !== 0 || state.phase !== 'play'} className="min-h-[44px] rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white disabled:opacity-40">101+ Aç</button>
            <button onClick={() => openHand('cift')} disabled={state.currentIndex !== 0 || state.phase !== 'play'} className="min-h-[44px] rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white disabled:opacity-40">5+ Çift Aç</button>
            <button onClick={() => { setGroups([]); setSelected([]); }} className="min-h-[44px] rounded-xl bg-slate-800 px-3 text-xs font-semibold text-white">Temizle</button>
            <button onClick={discardOne} disabled={state.currentIndex !== 0 || state.phase !== 'play'} className="min-h-[44px] rounded-xl bg-amber-400 px-4 text-xs font-bold text-slate-950 disabled:opacity-40">1 Taş At</button>
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
            Ceza puanları: {state.players.map((p) => `${p.name.split(' ')[0]}:${p.penaltyScore}`).join(' | ')}
          </div>
        </div>
      ) : (
      <div className="rounded-3xl bg-[#0C4A6E] p-4 sm:p-6 text-sky-50 space-y-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold">{state.lastAction}</span>
          <span className="tabular-nums">Ortada: {state.pool.length} taş · Okey: {OKEY_COLOR_META[state.okeyTile.color].label} {state.okeyTile.num}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => { setState(okey101Draw(state)); gameSfx.stone(); }} disabled={state.currentIndex !== 0 || state.phase !== 'draw'} className="min-h-[44px] rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 disabled:opacity-40">
            Ortadan Taş Çek
          </button>
          <span className="text-xs text-sky-100 tabular-nums">
            Hazır gruplar: {groups.length} · Ceza puanları: {state.players.map((p) => `${p.name.split(' ')[0]}:${p.penaltyScore}`).join(' | ')}
          </span>
        </div>

        <div className="rounded-2xl bg-sky-950/45 p-3 min-h-[76px]">
          <div className="mb-2 text-[11px] font-semibold text-sky-200">Açılan Perler (taş seçip üstüne tıklayarak işleyebilirsiniz)</div>
          {state.melds.length === 0 ? (
            <p className="text-xs text-sky-300/80">Henüz kimse el açmadı (101 puan veya 5 çift gerekir).</p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {state.melds.map((m) => (
                <button key={m.id} onClick={() => tryLayOff(m.id)} className="flex gap-1 rounded-xl border border-sky-400/40 bg-sky-900/50 p-1.5 hover:border-amber-300">
                  {m.tiles.map((t) => (
                    <span key={t.uid} className="rounded bg-white px-1.5 py-0.5 text-xs font-bold tabular-nums" style={{ color: OKEY_COLOR_META[t.color].hex }}>{t.isFakeJoker ? 'S' : t.num}</span>
                  ))}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border-4 border-[#5C3A21] bg-[#8A5A36] p-3">
          {msg && <div className="mb-2 text-xs font-bold text-amber-200">{msg}</div>}
          <div className="flex flex-wrap gap-1.5">
            {player.hand.map((tile) => (
              <OkeyTileChip
                key={tile.uid}
                tile={tile}
                okeyDef={state.okeyTile}
                selected={selected.includes(tile.uid) || groups.some((g) => g.includes(tile.uid))}
                onClick={() => toggleSelect(tile.uid)}
              />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={addGroup} className="min-h-[44px] rounded-xl bg-white/90 px-4 text-xs font-bold text-slate-900">Grup Ekle ({selected.length})</button>
            <button onClick={() => openHand('seri_per')} disabled={state.currentIndex !== 0 || state.phase !== 'play'} className="min-h-[44px] rounded-xl bg-emerald-500 px-4 text-xs font-bold text-white disabled:opacity-40">101+ Aç</button>
            <button onClick={() => openHand('cift')} disabled={state.currentIndex !== 0 || state.phase !== 'play'} className="min-h-[44px] rounded-xl bg-indigo-500 px-4 text-xs font-bold text-white disabled:opacity-40">5+ Çift Aç</button>
            <button onClick={() => { setGroups([]); setSelected([]); }} className="min-h-[44px] rounded-xl bg-slate-800/80 px-3 text-xs font-semibold text-white">Seçimi Temizle</button>
            <button onClick={discardOne} disabled={state.currentIndex !== 0 || state.phase !== 'play'} className="min-h-[44px] rounded-xl bg-amber-400 px-4 text-xs font-bold text-slate-950 disabled:opacity-40">1 Taş At</button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}

export function ColorCardGameModule({
  onBack,
  onMatchFinish,
}: {
  onBack: () => void;
  onMatchFinish: (result: 'win' | 'loss' | 'draw', score: number, opponent: string, pts: number) => void;
}) {
  const [state, setState] = useState<ColorGameState>(() =>
    createColorGame(['Siz', 'Ayşe (YZ)', 'Kaan (YZ)'])
  );
  const [reported, setReported] = useState(false);

  const player = state.players[0];
  const top = state.discard[state.discard.length - 1];

  useEffect(() => {
    if (state.winnerId && !reported) {
      setReported(true);
      const win = state.winnerId === player.id;
      onMatchFinish(win ? 'win' : 'loss', player.score, '2 YZ Oyuncu', win ? 40 : 10);
      if (win) gameSfx.win();
    }
  }, [state.winnerId, player.id, player.score, reported, onMatchFinish]);

  useEffect(() => {
    if (state.winnerId || state.currentIndex === 0 || state.pendingColorChoice) return;
    const t = window.setTimeout(() => {
      setState((s) => stepAiColorTurn(s));
      gameSfx.card();
    }, 620);
    return () => window.clearTimeout(t);
  }, [state]);

  const handlePlay = (cardId: string) => {
    if (state.currentIndex !== 0 || state.pendingColorChoice || state.winnerId) return;
    const res = playColorCard(state, cardId);
    if (res.ok) {
      gameSfx.card();
      setState(res.state);
    }
  };

  const reset = () => {
    setState(createColorGame(['Siz', 'Ayşe (YZ)', 'Kaan (YZ)']));
    setReported(false);
    gameSfx.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200">
          <ArrowLeft className="h-4 w-4" /> Geri
        </button>
        <button onClick={reset} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white">
          <RotateCcw className="h-4 w-4" /> Yeni Oyun
        </button>
      </div>

      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-blue-50/40 to-emerald-50/40 dark:from-slate-900 dark:to-slate-800 p-5 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <span>{state.lastAction}</span>
          <span>Aktif Renk: <strong style={{ color: COLOR_SUIT_META[state.activeColor].hex }}>{COLOR_SUIT_META[state.activeColor].label}</strong></span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {state.players.slice(1).map((p, idx) => (
            <div key={p.id} className={`rounded-2xl border p-3.5 text-xs ${state.currentIndex === idx + 1 ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'}`}>
              <div className="font-bold text-slate-900 dark:text-white">{p.name}</div>
              <div className="mt-1 text-slate-500 tabular-nums">{p.hand.length} kart elde</div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-6 py-2">
          <button
            onClick={() => { setState(drawColorCardAndPass(state)); gameSfx.card(); }}
            disabled={state.currentIndex !== 0 || state.pendingColorChoice || Boolean(state.winnerId)}
            className="flex h-28 w-20 flex-col items-center justify-center rounded-2xl border-2 border-slate-300 bg-slate-900 text-xs font-bold text-white shadow-md hover:-translate-y-0.5 transition-transform disabled:opacity-45"
          >
            Kart Çek
            <span className="mt-1 text-[10px] text-slate-300 tabular-nums">({state.deck.length})</span>
          </button>

          <div
            className="flex h-28 w-20 flex-col items-center justify-center rounded-2xl border-4 border-white text-xl font-extrabold text-white shadow-lg"
            style={{ backgroundColor: top.suit === 'joker' ? '#334155' : COLOR_SUIT_META[top.suit].hex }}
          >
            {cardLabel(top)}
          </div>
        </div>

        {state.pendingColorChoice && (
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-700">
            <span className="w-full text-center text-xs font-bold text-slate-800 dark:text-slate-100">Yeni rengi seçin:</span>
            {(['mavi', 'yesil', 'sari', 'mercan'] as Array<Exclude<ColorSuit, 'joker'>>).map((c) => (
              <button
                key={c}
                onClick={() => { setState(resolvePendingWildColor(state, c)); gameSfx.click(); }}
                className="min-h-[44px] rounded-xl px-4 text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: COLOR_SUIT_META[c].hex }}
              >
                {COLOR_SUIT_META[c].label}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Kartlarınız ({player.hand.length})</div>
          <div className="flex flex-wrap gap-2.5">
            {player.hand.map((card) => {
              const playable = state.currentIndex === 0 && !state.pendingColorChoice && canPlayColorCard(card, top, state.activeColor);
              const bg = card.suit === 'joker' ? '#1E293B' : COLOR_SUIT_META[card.suit].hex;
              return (
                <button
                  key={card.id}
                  onClick={() => handlePlay(card.id)}
                  disabled={!playable}
                  className={`flex h-24 w-16 flex-col items-center justify-center rounded-2xl border-2 border-white text-base font-extrabold text-white shadow transition-transform ${
                    playable ? 'hover:-translate-y-1.5 active:scale-95 ring-2 ring-emerald-400/70' : 'opacity-45'
                  }`}
                  style={{ backgroundColor: bg }}
                >
                  {cardLabel(card)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
