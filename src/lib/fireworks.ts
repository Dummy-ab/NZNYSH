import { CrackerSound } from './sound';

type Kind = 'spark' | 'confetti' | 'glint';
interface P {
  kind: Kind;
  x: number; y: number; px: number; py: number;
  vx: number; vy: number;
  life: number; max: number;
  hue: number; sat: number; light: number;
  size: number; drag: number; grav: number;
  rot: number; vr: number;
}
interface Flash { x: number; y: number; life: number; max: number; r: number; hue: number }

const TAU = Math.PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Click fireworks + crackers on a transparent canvas laid over a photo.
 * `burst(x, y)` fires a firework at the pointer with confetti and a string of small crackers.
 */
export class Fireworks {
  private ctx: CanvasRenderingContext2D | null;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private parts: P[] = [];
  private flashes: Flash[] = [];
  private raf = 0;
  private last = 0;
  private timers = new Set<number>();
  readonly sound = new CrackerSound();
  private pickHue() {
    return Math.random() * 360;
  }

  constructor(private canvas: HTMLCanvasElement, private reduced = false) {
    this.ctx = canvas.getContext('2d');
  }

  resize(w: number, h: number, dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1)) {
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.timers.forEach((t) => clearTimeout(t));
    this.timers.clear();
    this.parts = [];
  }

  burst(x: number, y: number, opts: { quiet?: boolean; scale?: number } = {}) {
    const R = Math.max(90, Math.min(210, Math.min(this.w, this.h) * 0.24)) * rnd(0.85, 1.25) * (opts.scale ?? 1);
    const hue = this.pickHue();
    const hue2 = this.pickHue();
    const shape = Math.floor(Math.random() * 6);
    const k = 2.1; // drag; reach = v0 / k
    const n = this.reduced ? 60 : 150;
    const spark = (vx: number, vy: number, h: number, life = rnd(1.1, 1.8), grav = 70, light = 62) =>
      this.add({ kind: 'spark', x, y, vx, vy, life, hue: h, sat: 100, light, size: rnd(1.3, 2.4), drag: k, grav });

    if (shape === 0) {
      // peony
      for (let i = 0; i < n; i += 1) { const a = rnd(0, TAU); const s = R * k * Math.sqrt(Math.random()); spark(Math.cos(a) * s, Math.sin(a) * s, hue + rnd(-14, 14)); }
    } else if (shape === 1) {
      // ring
      for (let i = 0; i < n; i += 1) { const a = (i / n) * TAU; const s = R * k; spark(Math.cos(a) * s, Math.sin(a) * s, hue); }
    } else if (shape === 2) {
      // heart
      for (let i = 0; i < n; i += 1) {
        const t = (i / n) * TAU;
        const hx = 16 * Math.sin(t) ** 3;
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        spark((hx / 16) * R * k, (-hy / 16) * R * k, 340 + rnd(-12, 12), rnd(1.2, 1.7), 40);
      }
    } else if (shape === 3) {
      // willow: golden, slow, long drooping trails
      for (let i = 0; i < n; i += 1) { const a = rnd(0, TAU); const s = R * 0.7 * k * rnd(0.4, 1); spark(Math.cos(a) * s, Math.sin(a) * s, rnd(36, 48), rnd(2.2, 3.2), 150, 70); }
    } else if (shape === 4) {
      // star
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * TAU;
        const r = 0.45 + 0.55 * Math.abs(Math.cos((5 * a) / 2));
        spark(Math.cos(a - Math.PI / 2) * R * k * r, Math.sin(a - Math.PI / 2) * R * k * r, 50 + rnd(-8, 8), rnd(1.1, 1.5), 50);
      }
    } else {
      // double ring, two colours
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * TAU; const inner = i % 2 === 0;
        const s = R * k * (inner ? 0.55 : 1);
        spark(Math.cos(a) * s, Math.sin(a) * s, inner ? hue2 : hue);
      }
    }

    // confetti shower
    const c = this.reduced ? 12 : 42;
    for (let i = 0; i < c; i += 1) {
      const a = rnd(-Math.PI, 0); const s = rnd(120, 360);
      this.add({ kind: 'confetti', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(2, 3.4), hue: this.pickHue(), sat: 90, light: 60, size: rnd(4, 8), drag: 1.4, grav: 260, rot: rnd(0, TAU), vr: rnd(-9, 9) });
    }

    this.flashes.push({ x, y, life: 0.28, max: 0.28, r: R * 1.1, hue });
    if (!opts.quiet) this.sound.boom();

    // crackers: small pops scattered around, a beat later
    const pops = this.reduced ? 3 : 7 + Math.floor(Math.random() * 6);
    for (let i = 0; i < pops; i += 1) {
      const delay = rnd(120, 900);
      const px = x + rnd(-R, R) * 1.1;
      const py = y + rnd(-R * 0.8, R * 0.9);
      const id = window.setTimeout(() => {
        this.timers.delete(id);
        this.cracker(px, py);
      }, delay);
      this.timers.add(id);
    }
    if (!opts.quiet) this.sound.crackle(pops, 0.9);
    this.kick();
  }

  /** A cracker fountain: a spray of sparks shooting up from the edge (`dir` = which way it leans), ending in a pop. */
  fountain(x: number, y: number, dir: -1 | 1) {
    const n = this.reduced ? 10 : 30;
    const gold = Math.random() < 0.6;
    for (let i = 0; i < n; i += 1) {
      const id = window.setTimeout(() => {
        this.timers.delete(id);
        for (let k = 0; k < 2; k += 1) {
          const a = -Math.PI / 2 + dir * rnd(0.05, 0.65);
          const s = rnd(300, 560);
          this.add({ kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.9, 1.6), hue: gold ? rnd(30, 55) : rnd(0, 360), sat: 100, light: gold ? 70 : 62, size: rnd(1.3, 2.4), drag: 1.1, grav: 520 });
        }
        this.kick();
      }, i * 24);
      this.timers.add(id);
    }
    const pop = window.setTimeout(() => {
      this.timers.delete(pop);
      this.cracker(x + dir * rnd(30, 110), y - rnd(170, 320));
    }, 760);
    this.timers.add(pop);
  }

  private cracker(x: number, y: number) {
    this.flashes.push({ x, y, life: 0.12, max: 0.12, r: 26, hue: 48 });
    const n = this.reduced ? 5 : 10;
    for (let i = 0; i < n; i += 1) {
      const a = rnd(0, TAU); const s = rnd(60, 190);
      this.add({ kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.25, 0.55), hue: rnd(36, 60), sat: 100, light: 80, size: rnd(1, 1.9), drag: 3, grav: 80 });
    }
    this.kick();
  }

  private add(p: Partial<P> & Pick<P, 'kind' | 'x' | 'y' | 'vx' | 'vy' | 'life' | 'hue' | 'sat' | 'light' | 'size' | 'drag' | 'grav'>) {
    if (this.parts.length > 2200) this.parts.shift();
    this.parts.push({ px: p.x, py: p.y, max: p.life, rot: 0, vr: 0, ...p } as P);
  }

  private kick() {
    if (!this.raf && this.ctx) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  private frame = (now: number) => {
    const ctx = this.ctx;
    if (!ctx) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // fade previous frame for trails while keeping the canvas transparent over the photo
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(0, 0, this.w, this.h);

    ctx.globalCompositeOperation = 'lighter';
    for (const f of this.flashes) {
      f.life -= dt;
      const a = Math.max(0, f.life / f.max);
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, `hsla(${f.hue},100%,85%,${0.38 * a})`);
      g.addColorStop(1, `hsla(${f.hue},100%,60%,0)`);
      ctx.fillStyle = g;
      ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    this.flashes = this.flashes.filter((f) => f.life > 0);

    ctx.lineCap = 'round';
    const live: P[] = [];
    for (const p of this.parts) {
      p.life -= dt;
      if (p.life <= 0) continue;
      p.px = p.x; p.py = p.y;
      const damp = Math.exp(-p.drag * dt);
      p.vx *= damp; p.vy = p.vy * damp + p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const a = Math.min(1, p.life / p.max * 1.6);
      if (p.kind === 'confetti') {
        p.rot += p.vr * dt;
        ctx.globalCompositeOperation = 'source-over';
        ctx.save();
        ctx.translate(p.x + Math.sin(p.life * 6 + p.rot) * 6, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `hsla(${p.hue},${p.sat}%,${p.light}%,${a})`;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
        ctx.globalCompositeOperation = 'lighter';
      } else {
        ctx.strokeStyle = `hsla(${p.hue},${p.sat}%,${p.light}%,${a})`;
        ctx.lineWidth = p.size * (0.6 + 0.4 * a);
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      live.push(p);
    }
    this.parts = live;
    ctx.globalCompositeOperation = 'source-over';
    if (this.parts.length || this.flashes.length) {
      this.raf = requestAnimationFrame(this.frame);
    } else {
      this.raf = 0;
      ctx.clearRect(0, 0, this.w, this.h);
    }
  };
}
