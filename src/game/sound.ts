class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem('emlak_krali_muted') === '1';
    } catch {
      this.muted = false;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(value: boolean): void {
    this.muted = value;
    try {
      localStorage.setItem('emlak_krali_muted', value ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.08,
    delay = 0,
    freqEnd?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  diceRoll(): void {
    for (let i = 0; i < 6; i++) {
      this.tone(180 + Math.random() * 140, 0.045, 'square', 0.03, i * 0.055, 90);
    }
  }

  step(): void {
    this.tone(520, 0.055, 'sine', 0.05, 0, 310);
  }

  buy(): void {
    this.tone(523.25, 0.1, 'triangle', 0.08, 0);
    this.tone(659.25, 0.12, 'triangle', 0.08, 0.06);
    this.tone(783.99, 0.22, 'triangle', 0.09, 0.12);
  }

  cashIn(): void {
    this.tone(698.46, 0.09, 'sine', 0.07, 0);
    this.tone(1046.5, 0.2, 'sine', 0.08, 0.06);
  }

  pay(): void {
    this.tone(330, 0.1, 'triangle', 0.07, 0, 220);
    this.tone(246.94, 0.16, 'triangle', 0.06, 0.07, 170);
  }

  build(): void {
    this.tone(220, 0.07, 'square', 0.05, 0, 140);
    this.tone(440, 0.12, 'triangle', 0.07, 0.06, 520);
  }

  card(): void {
    this.tone(480, 0.08, 'sine', 0.05, 0, 740);
    this.tone(740, 0.14, 'triangle', 0.06, 0.07, 560);
  }

  jail(): void {
    this.tone(180, 0.18, 'sawtooth', 0.05, 0, 95);
    this.tone(140, 0.26, 'square', 0.04, 0.12, 70);
  }

  bid(): void {
    this.tone(600, 0.06, 'sine', 0.055, 0, 680);
  }

  bankrupt(): void {
    this.tone(293.66, 0.22, 'sawtooth', 0.05, 0, 260);
    this.tone(261.63, 0.24, 'sawtooth', 0.05, 0.2, 230);
    this.tone(196, 0.45, 'sawtooth', 0.055, 0.42, 130);
  }

  victory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.26, 'triangle', 0.09, idx * 0.11);
    });
  }
}

export const sound = new SoundEngine();
