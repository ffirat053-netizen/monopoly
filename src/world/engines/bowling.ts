// Real 10-frame, 10-pin bowling scoring engine (Strike, Spare, 10th-frame bonus roll)

export interface BowlingFrame {
  rolls: number[];
}

export interface BowlingScoreResult {
  frameTotals: Array<number | null>;
  cumulative: Array<number | null>;
  totalScore: number;
  currentFrame: number; // 0..9
  isComplete: boolean;
  strikes: number;
  spares: number;
}

export function createBowlingGame(): number[] {
  return [];
}

export function computeBowlingScore(rolls: number[]): BowlingScoreResult {
  const frameTotals: Array<number | null> = [];
  const cumulative: Array<number | null> = [];
  let idx = 0;
  let running = 0;
  let strikes = 0;
  let spares = 0;

  for (let frame = 0; frame < 10; frame++) {
    if (idx >= rolls.length) {
      frameTotals.push(null);
      cumulative.push(null);
      continue;
    }

    if (frame < 9) {
      if (rolls[idx] === 10) {
        strikes++;
        if (idx + 2 < rolls.length) {
          const pts = 10 + rolls[idx + 1] + rolls[idx + 2];
          running += pts;
          frameTotals.push(pts);
          cumulative.push(running);
        } else {
          frameTotals.push(null);
          cumulative.push(null);
        }
        idx += 1;
      } else if (idx + 1 < rolls.length) {
        const sum = rolls[idx] + rolls[idx + 1];
        if (sum === 10) {
          spares++;
          if (idx + 2 < rolls.length) {
            const pts = 10 + rolls[idx + 2];
            running += pts;
            frameTotals.push(pts);
            cumulative.push(running);
          } else {
            frameTotals.push(null);
            cumulative.push(null);
          }
        } else {
          running += sum;
          frameTotals.push(sum);
          cumulative.push(running);
        }
        idx += 2;
      } else {
        frameTotals.push(null);
        cumulative.push(null);
        idx += 1;
      }
    } else {
      // 10th frame: up to 3 rolls
      const r1 = rolls[idx];
      const r2 = rolls[idx + 1];
      const r3 = rolls[idx + 2];
      if (r1 === 10) strikes++;
      if (r1 === 10 && r2 === 10) strikes++;
      if (r1 === 10 && r2 === 10 && r3 === 10) strikes++;
      if (r1 !== 10 && r2 !== undefined && r1 + r2 === 10) spares++;

      const needsThird = r1 === 10 || (r2 !== undefined && r1 + r2 === 10);
      if (needsThird) {
        if (r2 !== undefined && r3 !== undefined) {
          const pts = r1 + r2 + r3;
          running += pts;
          frameTotals.push(pts);
          cumulative.push(running);
        } else {
          frameTotals.push(null);
          cumulative.push(null);
        }
      } else if (r2 !== undefined) {
        const pts = r1 + r2;
        running += pts;
        frameTotals.push(pts);
        cumulative.push(running);
      } else {
        frameTotals.push(null);
        cumulative.push(null);
      }
      idx = rolls.length;
    }
  }

  const state = getBowlingTurnInfo(rolls);
  return {
    frameTotals,
    cumulative,
    totalScore: running,
    currentFrame: state.frameIndex,
    isComplete: state.isComplete,
    strikes,
    spares,
  };
}

export function getBowlingTurnInfo(rolls: number[]): {
  frameIndex: number; // 0..9
  rollInFrame: number; // 0, 1, or 2
  pinsStandingBeforeRoll: number;
  shouldResetRack: boolean;
  isComplete: boolean;
  frameDisplay: Array<string[]>;
} {
  const frameDisplay: string[][] = Array.from({ length: 10 }, () => []);
  let idx = 0;
  let frame = 0;

  while (frame < 9 && idx < rolls.length) {
    const r1 = rolls[idx];
    if (r1 === 10) {
      frameDisplay[frame] = ['', 'X'];
      idx += 1;
      frame += 1;
    } else if (idx + 1 < rolls.length) {
      const r2 = rolls[idx + 1];
      frameDisplay[frame] = [r1 === 0 ? '-' : String(r1), r1 + r2 === 10 ? '/' : r2 === 0 ? '-' : String(r2)];
      idx += 2;
      frame += 1;
    } else {
      frameDisplay[frame] = [r1 === 0 ? '-' : String(r1)];
      return {
        frameIndex: frame,
        rollInFrame: 1,
        pinsStandingBeforeRoll: 10 - r1,
        shouldResetRack: false,
        isComplete: false,
        frameDisplay,
      };
    }
  }

  if (frame === 9) {
    const r1 = rolls[idx];
    const r2 = rolls[idx + 1];
    const r3 = rolls[idx + 2];
    const tenth: string[] = [];
    if (r1 !== undefined) tenth.push(r1 === 10 ? 'X' : r1 === 0 ? '-' : String(r1));
    if (r2 !== undefined) {
      if (r1 === 10) tenth.push(r2 === 10 ? 'X' : r2 === 0 ? '-' : String(r2));
      else tenth.push(r1 + r2 === 10 ? '/' : r2 === 0 ? '-' : String(r2));
    }
    if (r3 !== undefined) {
      if (r2 !== undefined && r1 !== 10 && r1 + r2 === 10) tenth.push(r3 === 10 ? 'X' : r3 === 0 ? '-' : String(r3));
      else if (r2 === 10) tenth.push(r3 === 10 ? 'X' : r3 === 0 ? '-' : String(r3));
      else if (r2 !== undefined && r1 === 10 && r2 + r3 === 10) tenth.push('/');
      else tenth.push(r3 === 0 ? '-' : String(r3));
    }
    frameDisplay[9] = tenth;

    if (r1 === undefined) {
      return { frameIndex: 9, rollInFrame: 0, pinsStandingBeforeRoll: 10, shouldResetRack: true, isComplete: false, frameDisplay };
    }
    if (r2 === undefined) {
      return {
        frameIndex: 9,
        rollInFrame: 1,
        pinsStandingBeforeRoll: r1 === 10 ? 10 : 10 - r1,
        shouldResetRack: r1 === 10,
        isComplete: false,
        frameDisplay,
      };
    }
    const qualifiesThird = r1 === 10 || r1 + r2 === 10;
    if (qualifiesThird && r3 === undefined) {
      const reset = r1 + r2 === 10 || (r1 === 10 && r2 === 10);
      return {
        frameIndex: 9,
        rollInFrame: 2,
        pinsStandingBeforeRoll: reset ? 10 : 10 - r2,
        shouldResetRack: reset,
        isComplete: false,
        frameDisplay,
      };
    }
    return { frameIndex: 9, rollInFrame: qualifiesThird ? 3 : 2, pinsStandingBeforeRoll: 0, shouldResetRack: false, isComplete: true, frameDisplay };
  }

  return { frameIndex: frame, rollInFrame: 0, pinsStandingBeforeRoll: 10, shouldResetRack: true, isComplete: false, frameDisplay };
}
