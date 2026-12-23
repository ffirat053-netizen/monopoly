// Real 2D rigid-body billiard physics & 8-ball / 9-ball rule engine

export type BilliardMode = '8ball' | '9ball';
export type BallGroup = 'solid' | 'stripe' | null;

export interface PoolBall {
  id: number; // 0 = cue ball, 1..15 object balls
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  stripe: boolean;
  pocketed: boolean;
}

export interface BilliardState {
  mode: BilliardMode;
  width: number;
  height: number;
  ballRadius: number;
  balls: PoolBall[];
  turn: 0 | 1;
  playerGroups: [BallGroup, BallGroup];
  ballInHand: boolean;
  phase: 'aim' | 'rolling' | 'ended';
  winner: 0 | 1 | null;
  lastMessage: string;
  shotPocketed: number[];
  firstHitId: number | null;
  scratched: boolean;
}

export const POOL_WIDTH = 760;
export const POOL_HEIGHT = 380;
export const BALL_R = 11.5;

const BALL_COLORS: Record<number, { color: string; stripe: boolean }> = {
  0: { color: '#F8FAFC', stripe: false },
  1: { color: '#EAB308', stripe: false },
  2: { color: '#2563EB', stripe: false },
  3: { color: '#DC2626', stripe: false },
  4: { color: '#7C3AED', stripe: false },
  5: { color: '#EA580C', stripe: false },
  6: { color: '#16A34A', stripe: false },
  7: { color: '#991B1B', stripe: false },
  8: { color: '#111827', stripe: false },
  9: { color: '#EAB308', stripe: true },
  10: { color: '#2563EB', stripe: true },
  11: { color: '#DC2626', stripe: true },
  12: { color: '#7C3AED', stripe: true },
  13: { color: '#EA580C', stripe: true },
  14: { color: '#16A34A', stripe: true },
  15: { color: '#991B1B', stripe: true },
};

export const POOL_POCKETS = [
  { x: 18, y: 18, r: 22 },
  { x: POOL_WIDTH / 2, y: 13, r: 20 },
  { x: POOL_WIDTH - 18, y: 18, r: 22 },
  { x: 18, y: POOL_HEIGHT - 18, r: 22 },
  { x: POOL_WIDTH / 2, y: POOL_HEIGHT - 13, r: 20 },
  { x: POOL_WIDTH - 18, y: POOL_HEIGHT - 18, r: 22 },
];

export function createBilliardState(mode: BilliardMode = '8ball'): BilliardState {
  const balls: PoolBall[] = [];
  balls.push({ id: 0, x: POOL_WIDTH * 0.24, y: POOL_HEIGHT / 2, vx: 0, vy: 0, color: '#F8FAFC', stripe: false, pocketed: false });

  const rackX = POOL_WIDTH * 0.72;
  const rackY = POOL_HEIGHT / 2;
  const dx = BALL_R * 1.76;
  const dy = BALL_R * 2.04;

  if (mode === '8ball') {
    const order = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15];
    let idx = 0;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col <= row; col++) {
        const id = order[idx++];
        balls.push({
          id,
          x: rackX + row * dx,
          y: rackY + (col - row / 2) * dy,
          vx: 0,
          vy: 0,
          color: BALL_COLORS[id].color,
          stripe: BALL_COLORS[id].stripe,
          pocketed: false,
        });
      }
    }
  } else {
    // 9-ball diamond rack (1 at front, 9 in center)
    const positions: Array<[number, number, number]> = [
      [0, 0, 1],
      [1, -0.5, 2],
      [1, 0.5, 3],
      [2, -1, 4],
      [2, 0, 9],
      [2, 1, 5],
      [3, -0.5, 6],
      [3, 0.5, 7],
      [4, 0, 8],
    ];
    for (const [r, c, id] of positions) {
      balls.push({
        id,
        x: rackX + r * dx,
        y: rackY + c * dy,
        vx: 0,
        vy: 0,
        color: BALL_COLORS[id].color,
        stripe: BALL_COLORS[id].stripe,
        pocketed: false,
      });
    }
  }

  return {
    mode,
    width: POOL_WIDTH,
    height: POOL_HEIGHT,
    ballRadius: BALL_R,
    balls,
    turn: 0,
    playerGroups: [null, null],
    ballInHand: false,
    phase: 'aim',
    winner: null,
    lastMessage: mode === '8ball' ? '8 Top: Oyuncu 1 açılış vuruşunu yapar.' : '9 Top: En düşük numaralı topa (1) vurun.',
    shotPocketed: [],
    firstHitId: null,
    scratched: false,
  };
}

export function shootCueBall(state: BilliardState, angleRad: number, power01: number): BilliardState {
  if (state.phase !== 'aim' || state.winner !== null) return state;
  const speed = 220 + Math.max(0.08, Math.min(1, power01)) * 780;
  const balls = state.balls.map((b) =>
    b.id === 0
      ? { ...b, vx: Math.cos(angleRad) * speed, vy: Math.sin(angleRad) * speed, pocketed: false }
      : { ...b }
  );
  return {
    ...state,
    balls,
    phase: 'rolling',
    ballInHand: false,
    shotPocketed: [],
    firstHitId: null,
    scratched: false,
    lastMessage: 'Top hareket halinde...',
  };
}

export function stepBilliardPhysics(
  input: BilliardState,
  dtSec: number,
  onCollision?: (speed: number) => void,
  onPocket?: () => void
): BilliardState {
  if (input.phase !== 'rolling') return input;
  const dt = Math.min(dtSec, 0.032);
  const substeps = 4;
  const sdt = dt / substeps;
  const balls = input.balls.map((b) => ({ ...b }));
  const shotPocketed = input.shotPocketed.slice();
  let firstHitId = input.firstHitId;
  let scratched = input.scratched;

  const railLeft = 22 + BALL_R;
  const railRight = POOL_WIDTH - 22 - BALL_R;
  const railTop = 22 + BALL_R;
  const railBottom = POOL_HEIGHT - 22 - BALL_R;
  const friction = Math.pow(0.32, sdt); // realistic table felt deceleration

  for (let s = 0; s < substeps; s++) {
    for (const b of balls) {
      if (b.pocketed) continue;
      b.x += b.vx * sdt;
      b.y += b.vy * sdt;
      b.vx *= friction;
      b.vy *= friction;
      if (Math.hypot(b.vx, b.vy) < 4) {
        b.vx = 0;
        b.vy = 0;
      }

      // Check pockets first
      let fell = false;
      for (const p of POOL_POCKETS) {
        if (Math.hypot(b.x - p.x, b.y - p.y) < p.r) {
          b.pocketed = true;
          b.vx = 0;
          b.vy = 0;
          fell = true;
          if (b.id === 0) {
            scratched = true;
          } else {
            shotPocketed.push(b.id);
          }
          onPocket?.();
          break;
        }
      }
      if (fell) continue;

      // Cushion bounces
      if (b.x < railLeft) {
        b.x = railLeft;
        b.vx = Math.abs(b.vx) * 0.84;
      } else if (b.x > railRight) {
        b.x = railRight;
        b.vx = -Math.abs(b.vx) * 0.84;
      }
      if (b.y < railTop) {
        b.y = railTop;
        b.vy = Math.abs(b.vy) * 0.84;
      } else if (b.y > railBottom) {
        b.y = railBottom;
        b.vy = -Math.abs(b.vy) * 0.84;
      }
    }

    // Ball-to-ball elastic collisions
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      if (a.pocketed) continue;
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        if (b.pocketed) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = BALL_R * 2;
        if (dist > 0 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) / 2;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const rvx = a.vx - b.vx;
          const rvy = a.vy - b.vy;
          const velAlongNormal = rvx * nx + rvy * ny;
          if (velAlongNormal > 0) {
            const impulse = velAlongNormal * 0.96;
            a.vx -= impulse * nx;
            a.vy -= impulse * ny;
            b.vx += impulse * nx;
            b.vy += impulse * ny;
            if (firstHitId === null) {
              if (a.id === 0) firstHitId = b.id;
              else if (b.id === 0) firstHitId = a.id;
            }
            if (impulse > 35) onCollision?.(impulse / 220);
          }
        }
      }
    }
  }

  const moving = balls.some((b) => !b.pocketed && Math.hypot(b.vx, b.vy) > 0);
  if (moving) {
    return { ...input, balls, shotPocketed, firstHitId, scratched };
  }

  // Shot finished — apply official 8-ball or 9-ball rules
  return resolveBilliardShot({ ...input, balls, shotPocketed, firstHitId, scratched });
}

function resolveBilliardShot(state: BilliardState): BilliardState {
  const turn = state.turn;
  const opp: 0 | 1 = turn === 0 ? 1 : 0;
  const balls = state.balls.map((b) => ({ ...b }));
  const playerGroups: [BallGroup, BallGroup] = [...state.playerGroups];
  let ballInHand = false;
  let nextTurn: 0 | 1 = opp;
  let winner: 0 | 1 | null = null;
  let msg = '';

  const cue = balls.find((b) => b.id === 0)!;
  if (state.scratched) {
    cue.pocketed = false;
    cue.x = POOL_WIDTH * 0.24;
    cue.y = POOL_HEIGHT / 2;
    cue.vx = 0;
    cue.vy = 0;
    ballInHand = true;
  }

  if (state.mode === '8ball') {
    const pocketed8 = state.shotPocketed.includes(8);
    const myGroup = playerGroups[turn];
    const remainingMyGroup = balls.filter(
      (b) => !b.pocketed && b.id !== 0 && b.id !== 8 && (myGroup === 'solid' ? b.id < 8 : myGroup === 'stripe' ? b.id > 8 : false)
    );

    if (pocketed8) {
      if (myGroup !== null && remainingMyGroup.length === 0 && !state.scratched) {
        winner = turn;
        msg = `Oyuncu ${turn + 1} siyah 8 numaralı topu kurallara uygun soktu ve kazandı!`;
      } else {
        winner = opp;
        msg = `Faullü 8-top! Oyuncu ${opp + 1} maçı kazandı.`;
      }
    } else {
      const objectHits = state.shotPocketed.filter((id) => id !== 8);
      if (playerGroups[0] === null && objectHits.length > 0 && !state.scratched) {
        const grp: BallGroup = objectHits[0] < 8 ? 'solid' : 'stripe';
        playerGroups[turn] = grp;
        playerGroups[opp] = grp === 'solid' ? 'stripe' : 'solid';
      }

      const activeGrp = playerGroups[turn];
      const legalFirstHit =
        state.firstHitId !== null &&
        (activeGrp === null
          ? state.firstHitId !== 8
          : remainingMyGroup.length === 0
            ? state.firstHitId === 8
            : activeGrp === 'solid'
              ? state.firstHitId < 8
              : state.firstHitId > 8);

      const pottedOwn =
        activeGrp !== null &&
        objectHits.some((id) => (activeGrp === 'solid' ? id < 8 : id > 8));

      if (state.scratched || !legalFirstHit) {
        ballInHand = true;
        nextTurn = opp;
        msg = `Faul! Sıra Oyuncu ${opp + 1} oyuncusuna geçti (top elde).`;
      } else if (pottedOwn || (state.playerGroups[0] === null && objectHits.length > 0)) {
        nextTurn = turn;
        msg = `Harika vuruş! Oyuncu ${turn + 1} devam ediyor.`;
      } else {
        nextTurn = opp;
        msg = `Sıra Oyuncu ${opp + 1} oyuncusunda.`;
      }
    }
  } else {
    // 9-ball rules: must hit lowest remaining ball first; potting 9 legally wins
    const remainingBefore = balls
      .filter((b) => b.id > 0 && (!b.pocketed || state.shotPocketed.includes(b.id)))
      .sort((a, b) => a.id - b.id);
    const lowestId = remainingBefore[0]?.id ?? 9;
    const legalFirst = state.firstHitId === lowestId && !state.scratched;

    if (state.shotPocketed.includes(9)) {
      if (legalFirst) {
        winner = turn;
        msg = `Oyuncu ${turn + 1} 9 numaralı topu soktu ve kazandı!`;
      } else {
        // Re-spot 9-ball on foul
        const nine = balls.find((b) => b.id === 9)!;
        nine.pocketed = false;
        nine.x = POOL_WIDTH * 0.75;
        nine.y = POOL_HEIGHT / 2;
        nine.vx = 0;
        nine.vy = 0;
        ballInHand = true;
        nextTurn = opp;
        msg = `Faullü 9-top! 9 numara geri kondu, sıra Oyuncu ${opp + 1}'de.`;
      }
    } else if (!legalFirst) {
      ballInHand = true;
      nextTurn = opp;
      msg = `Faul (${lowestId} numaralı topa ilk vurulmalı). Sıra Oyuncu ${opp + 1}'de.`;
    } else if (state.shotPocketed.length > 0) {
      nextTurn = turn;
      msg = `Oyuncu ${turn + 1} top soktu, devam ediyor!`;
    } else {
      nextTurn = opp;
      msg = `Sıra Oyuncu ${opp + 1} oyuncusunda.`;
    }
  }

  return {
    ...state,
    balls,
    turn: nextTurn,
    playerGroups,
    ballInHand,
    phase: winner !== null ? 'ended' : 'aim',
    winner,
    lastMessage: msg,
  };
}
