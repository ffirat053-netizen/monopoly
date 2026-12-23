// Lightweight Web Audio API sound effects (zero external audio files, family-friendly)

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export function setGameSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
}

export function isGameSoundEnabled(): boolean {
  return soundEnabled;
}

function getCtx(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq: number, dur = 0.08, type: OscillatorType = 'sine', gainVal = 0.07, endFreq?: number): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + dur);
    }
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(gainVal, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  } catch {
    // Audio playback can fail silently in restricted environments
  }
}

export const gameSfx = {
  click: () => tone(520, 0.045, 'triangle', 0.05, 420),
  stone: () => tone(310, 0.06, 'triangle', 0.08, 170),
  card: () => tone(680, 0.05, 'sine', 0.04, 480),
  dice: () => {
    tone(420, 0.05, 'triangle', 0.06, 260);
    setTimeout(() => tone(540, 0.05, 'triangle', 0.06, 300), 65);
    setTimeout(() => tone(380, 0.07, 'triangle', 0.07, 220), 130);
  },
  chess: () => tone(240, 0.07, 'triangle', 0.09, 130),
  capture: () => {
    tone(290, 0.06, 'sawtooth', 0.06, 110);
    setTimeout(() => tone(190, 0.08, 'triangle', 0.06, 95), 55);
  },
  pinHit: (count = 1) => {
    const base = 600 + Math.min(count, 10) * 35;
    tone(base, 0.08, 'triangle', 0.08, 180);
    setTimeout(() => tone(base * 0.78, 0.09, 'square', 0.04, 150), 40);
  },
  ballHit: (speed = 1) => {
    const vol = Math.min(0.11, Math.max(0.02, speed * 0.04));
    tone(880, 0.04, 'triangle', vol, 260);
  },
  pocket: () => {
    tone(220, 0.08, 'sine', 0.08, 110);
    setTimeout(() => tone(330, 0.12, 'triangle', 0.06, 140), 70);
  },
  win: () => {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, idx) => setTimeout(() => tone(n, 0.16, 'triangle', 0.08), idx * 90));
  },
  tick: () => tone(860, 0.03, 'sine', 0.035),
};
