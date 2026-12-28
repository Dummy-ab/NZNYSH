import { audio } from './audio';

/** Tiny procedural firecracker sounds (no audio files): booms, pops and crackle. */
export class CrackerSound {
  private ready() {
    if (audio.muted) return null;
    audio.resume();
    return audio.graph();
  }

  private burstNoise(filterType: BiquadFilterType, freq: number, peak: number, dur: number, delay = 0) {
    const g = audio.graph();
    if (!g) return;
    const t = g.ctx.currentTime + delay;
    const src = g.ctx.createBufferSource();
    src.buffer = g.noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.5;
    const f = g.ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq;
    const env = g.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(peak, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(env).connect(g.sfx);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  /** Big firework burst: low thump + crack. */
  boom() {
    const g = this.ready();
    if (!g) return;
    this.burstNoise('lowpass', 420, 0.9, 0.7);
    this.burstNoise('highpass', 2400, 0.35, 0.12);
    const o = g.ctx.createOscillator();
    const env = g.ctx.createGain();
    const t = g.ctx.currentTime;
    o.type = 'sine';
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.35);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.8, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(env).connect(g.sfx);
    o.start(t);
    o.stop(t + 0.5);
  }

  /** One small cracker pop; `delay` in seconds. */
  pop(delay = 0, loud = 0.5) {
    if (!this.ready()) return;
    this.burstNoise('highpass', 1500 + Math.random() * 1800, loud, 0.05 + Math.random() * 0.04, delay);
  }

  /** A run of rapid pops. */
  crackle(count: number, spread = 0.5) {
    if (!this.ready()) return;
    for (let i = 0; i < count; i += 1) this.pop(Math.random() * spread, 0.25 + Math.random() * 0.3);
  }
}
