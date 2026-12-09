class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.65;

  public configure(muted: boolean, volume: number) {
    this.muted = muted;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private getContext(): AudioContext | null {
    if (this.muted || this.volume <= 0.01) return null;
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainAmount = 0.25,
    endFreq?: number,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      const peak = gainAmount * this.volume;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore Web Audio autoplay restrictions
    }
  }

  public playClick() {
    this.playTone(540, 0.06, 'triangle', 0.16, 420);
  }

  public playBounce() {
    this.playTone(360, 0.08, 'sine', 0.22, 510);
  }

  public playBrickBreak(pitchBoost = 0) {
    this.playTone(460 + pitchBoost * 45, 0.11, 'triangle', 0.24, 780 + pitchBoost * 40);
  }

  public playPop(pitchOffset = 0) {
    this.playTone(320 + pitchOffset * 35, 0.09, 'sine', 0.26, 680 + pitchOffset * 40);
  }

  public playMatch(combo = 1) {
    const base = 440 + Math.min(combo, 6) * 55;
    this.playTone(base, 0.12, 'triangle', 0.22, base * 1.25, 0);
    this.playTone(base * 1.25, 0.14, 'sine', 0.2, base * 1.5, 0.06);
  }

  public playMerge(value = 4) {
    const step = Math.min(10, Math.log2(Math.max(2, value)));
    const freq = 260 + step * 48;
    this.playTone(freq, 0.12, 'sine', 0.22, freq * 1.35);
  }

  public playPour() {
    this.playTone(300, 0.14, 'sine', 0.18, 490, 0);
    this.playTone(420, 0.14, 'sine', 0.14, 620, 0.06);
  }

  public playFlip() {
    this.playTone(420, 0.07, 'sine', 0.16, 560);
  }

  public playShoot() {
    this.playTone(260, 0.11, 'triangle', 0.2, 540);
  }

  public playError() {
    this.playTone(210, 0.15, 'sawtooth', 0.12, 130);
  }

  public playCoin() {
    this.playTone(987.77, 0.09, 'sine', 0.18, undefined, 0);
    this.playTone(1318.51, 0.16, 'sine', 0.2, undefined, 0.07);
  }

  public playLevelWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.22, undefined, idx * 0.08);
    });
  }

  public playAchievement() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.25, 'sine', 0.22, undefined, idx * 0.09);
    });
  }
}

export const sound = new SoundEngine();
