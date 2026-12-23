import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import {
  BilliardMode,
  BilliardState,
  createBilliardState,
  POOL_HEIGHT,
  POOL_POCKETS,
  POOL_WIDTH,
  shootCueBall,
  stepBilliardPhysics,
} from '../engines/billiards';
import { gameSfx } from '../engines/sound';

export function BilliardsGameModule({
  initialMode = '8ball',
  onBack,
  onMatchFinish,
}: {
  initialMode?: BilliardMode;
  onBack: () => void;
  onMatchFinish: (result: 'win' | 'loss' | 'draw', score: number, opponent: string, pts: number) => void;
}) {
  const [mode, setMode] = useState<BilliardMode>(initialMode);
  const [state, setState] = useState<BilliardState>(() => createBilliardState(initialMode));
  const [aimAngle, setAimAngle] = useState(0);
  const [power, setPower] = useState(0.68);
  const [reported, setReported] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<BilliardState>(state);
  stateRef.current = state;

  useEffect(() => {
    if (state.phase === 'ended' && state.winner !== null && !reported) {
      setReported(true);
      const win = state.winner === 0;
      onMatchFinish(win ? 'win' : 'loss', state.winner + 1, 'Oyuncu 2 (Aynı Cihaz)', win ? 45 : 15);
      if (win) gameSfx.win();
    }
  }, [state.phase, state.winner, reported, onMatchFinish]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const draw = () => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;

      let cur = stateRef.current;
      if (cur.phase === 'rolling') {
        cur = stepBilliardPhysics(
          cur,
          dt,
          (spd) => gameSfx.ballHit(spd),
          () => gameSfx.pocket()
        );
        stateRef.current = cur;
        setState(cur);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d')!;
        // Walnut rail frame
        ctx.fillStyle = '#4A2C1A';
        ctx.fillRect(0, 0, POOL_WIDTH, POOL_HEIGHT);
        // Emerald felt playing surface
        const feltGrad = ctx.createRadialGradient(POOL_WIDTH / 2, POOL_HEIGHT / 2, 40, POOL_WIDTH / 2, POOL_HEIGHT / 2, POOL_WIDTH * 0.65);
        feltGrad.addColorStop(0, '#14805B');
        feltGrad.addColorStop(1, '#0B533B');
        ctx.fillStyle = feltGrad;
        ctx.fillRect(22, 22, POOL_WIDTH - 44, POOL_HEIGHT - 44);

        // Head string line
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(POOL_WIDTH * 0.24, 22);
        ctx.lineTo(POOL_WIDTH * 0.24, POOL_HEIGHT - 22);
        ctx.stroke();

        // Pockets
        for (const p of POOL_POCKETS) {
          ctx.fillStyle = '#090F17';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Aim guide & cue stick when aiming
        const cue = cur.balls.find((b) => b.id === 0);
        if (cue && !cue.pocketed && cur.phase === 'aim') {
          ctx.save();
          ctx.strokeStyle = 'rgba(255,255,255,0.55)';
          ctx.setLineDash([6, 6]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cue.x, cue.y);
          ctx.lineTo(cue.x + Math.cos(aimAngle) * 210, cue.y + Math.sin(aimAngle) * 210);
          ctx.stroke();
          ctx.setLineDash([]);

          // Wooden cue stick pulling back proportional to power
          const back = 20 + power * 42;
          ctx.strokeStyle = '#E5C07B';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cue.x - Math.cos(aimAngle) * back, cue.y - Math.sin(aimAngle) * back);
          ctx.lineTo(cue.x - Math.cos(aimAngle) * (back + 130), cue.y - Math.sin(aimAngle) * (back + 130));
          ctx.stroke();
          ctx.restore();
        }

        // Balls
        for (const b of cur.balls) {
          if (b.pocketed) continue;
          ctx.save();
          ctx.beginPath();
          ctx.arc(b.x, b.y, cur.ballRadius, 0, Math.PI * 2);
          ctx.fillStyle = b.stripe ? '#F8FAFC' : b.color;
          ctx.fill();

          if (b.stripe) {
            ctx.clip();
            ctx.fillStyle = b.color;
            ctx.fillRect(b.x - cur.ballRadius, b.y - cur.ballRadius * 0.48, cur.ballRadius * 2, cur.ballRadius * 0.96);
          }

          // Specular highlight
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.arc(b.x - 3.5, b.y - 3.5, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (b.id > 0) {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(b.x, b.y, 4.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0F172A';
            ctx.font = 'bold 7.5px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(b.id), b.x, b.y + 0.3);
          }
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [aimAngle, power]);

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || state.phase !== 'aim') return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * POOL_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * POOL_HEIGHT;
    const cue = state.balls.find((b) => b.id === 0);
    if (!cue) return;
    if (state.ballInHand) {
      const clampedX = Math.max(40, Math.min(POOL_WIDTH - 40, x));
      const clampedY = Math.max(40, Math.min(POOL_HEIGHT - 40, y));
      setState((s) => ({
        ...s,
        balls: s.balls.map((b) => (b.id === 0 ? { ...b, x: clampedX, y: clampedY } : b)),
      }));
      return;
    }
    setAimAngle(Math.atan2(y - cue.y, x - cue.x));
  };

  const reset = (nextMode: BilliardMode = mode) => {
    setMode(nextMode);
    setState(createBilliardState(nextMode));
    setAimAngle(0);
    setReported(false);
    gameSfx.click();
  };

  const shoot = () => {
    if (state.phase !== 'aim') return;
    gameSfx.ballHit(power * 2.4);
    setState(shootCueBall(state, aimAngle, power));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200">
          <ArrowLeft className="h-4 w-4" /> Geri
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button onClick={() => reset('8ball')} className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold ${mode === '8ball' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>8 Top</button>
            <button onClick={() => reset('9ball')} className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold ${mode === '9ball' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>9 Top</button>
          </div>
          <button onClick={() => reset(mode)} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white">
            <RotateCcw className="h-4 w-4" /> Yeni Masa
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-[#1B1F27] shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-slate-100">
          <span className="font-semibold">{state.lastMessage}</span>
          <span>
            Sıra: <strong>Oyuncu {state.turn + 1}</strong>
            {mode === '8ball' && state.playerGroups[state.turn]
              ? ` (${state.playerGroups[state.turn] === 'solid' ? 'Düz 1–7' : 'Çizgili 9–15'})`
              : ''}
          </span>
        </div>
        <div className="p-2 sm:p-4 flex justify-center">
          <canvas
            ref={canvasRef}
            width={POOL_WIDTH}
            height={POOL_HEIGHT}
            onPointerMove={handlePointer}
            onPointerDown={handlePointer}
            className="w-full max-w-[780px] rounded-xl cursor-crosshair touch-none shadow-lg"
          />
        </div>
        <div className="grid gap-4 bg-[#111827] p-4 sm:grid-cols-[1fr_1fr_auto] items-center">
          <label className="text-xs text-slate-200 space-y-1">
            <span>Istaka Açısı ({Math.round((aimAngle * 180) / Math.PI)}°)</span>
            <input type="range" min={-Math.PI} max={Math.PI} step={0.02} value={aimAngle} onChange={(e) => setAimAngle(Number(e.target.value))} disabled={state.phase !== 'aim'} className="w-full accent-sky-400" />
          </label>
          <label className="text-xs text-slate-200 space-y-1">
            <span>Vuruş Kuvveti (%{Math.round(power * 100)})</span>
            <input type="range" min={0.15} max={1} step={0.05} value={power} onChange={(e) => setPower(Number(e.target.value))} disabled={state.phase !== 'aim'} className="w-full accent-amber-400" />
          </label>
          <button
            onClick={shoot}
            disabled={state.phase !== 'aim'}
            className="min-h-[48px] rounded-xl bg-emerald-500 px-6 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-45"
          >
            {state.ballInHand ? 'Topu Bırak & Vur' : 'Vuruş Yap'}
          </button>
        </div>
      </div>
    </div>
  );
}
