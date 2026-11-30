/**
 * Zero-dependency 8-bit Retro Arcade SFX synthesizer built on Web Audio API.
 * Instant 0ms playback, no external audio downloads required.
 */

class RetroSfxEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(mute: boolean) {
    this.muted = mute;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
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

  private tone(
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    durationSec: number,
    volume = 0.12,
    delaySec = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playLaser() {
    this.tone('square', 960, 220, 0.12, 0.09);
    this.tone('triangle', 640, 180, 0.09, 0.07, 0.02);
  }

  public playExplosion() {
    const ctx = this.getContext();
    if (!ctx) return;
    // Low punchy thump + retro noise burst
    this.tone('sawtooth', 160, 42, 0.22, 0.13);
    try {
      const bufferSize = Math.floor(ctx.sampleRate * 0.16);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.11, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch {
      // Ignore noise fallback error
    }
  }

  public playCombo(combo: number) {
    const base = 440 * Math.pow(1.06, Math.min(combo, 10));
    this.tone('square', base, base * 1.25, 0.08, 0.08, 0);
    this.tone('square', base * 1.25, base * 1.5, 0.11, 0.09, 0.06);
  }

  public playFreeze() {
    const notes = [880, 1174, 1396, 1760];
    notes.forEach((f, idx) => {
      this.tone('triangle', f, f * 1.05, 0.14, 0.1, idx * 0.055);
    });
  }

  public playCrit() {
    this.tone('square', 523, 784, 0.09, 0.11, 0);
    this.tone('square', 784, 1046, 0.11, 0.12, 0.07);
    this.tone('sawtooth', 1046, 1568, 0.16, 0.1, 0.14);
  }

  public playRocket() {
    this.tone('sawtooth', 180, 920, 0.28, 0.11, 0);
    this.tone('square', 523, 1046, 0.14, 0.1, 0.22);
    this.tone('square', 659, 1318, 0.18, 0.11, 0.3);
  }

  public playDamage() {
    this.tone('sawtooth', 220, 85, 0.18, 0.13, 0);
    this.tone('square', 150, 65, 0.2, 0.11, 0.09);
  }

  public playVictory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((f, i) => {
      this.tone('square', f, f, i === 3 ? 0.32 : 0.11, 0.1, i * 0.1);
    });
  }

  public playGameOver() {
    const notes = [392, 349, 311, 261];
    notes.forEach((f, i) => {
      this.tone('triangle', f, f * 0.96, 0.18, 0.12, i * 0.14);
    });
  }
}

export const retroSfx = new RetroSfxEngine();
