/** One shared AudioContext for effects (crackers) and music, with a single mute switch. */
interface Graph {
  ctx: AudioContext;
  sfx: GainNode;
  music: GainNode;
  noise: AudioBuffer;
}

const SFX_LEVEL = 0.55;
const MUSIC_LEVEL = 0.6;
let graph: Graph | null = null;

export const audio = {
  muted: false,

  graph(): Graph | null {
    if (graph) return graph;
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    try {
      const ctx = new AC();
      const sfx = ctx.createGain();
      const music = ctx.createGain();
      sfx.gain.value = audio.muted ? 0 : SFX_LEVEL;
      music.gain.value = audio.muted ? 0 : MUSIC_LEVEL;
      sfx.connect(ctx.destination);
      music.connect(ctx.destination);
      const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
      graph = { ctx, sfx, music, noise };
    } catch {
      return null;
    }
    return graph;
  },

  /** Call from a user gesture so the browser allows sound. */
  resume() {
    const g = audio.graph();
    if (g && g.ctx.state === 'suspended') void g.ctx.resume();
  },

  setMuted(m: boolean) {
    audio.muted = m;
    if (!graph) return;
    const t = graph.ctx.currentTime;
    graph.sfx.gain.setTargetAtTime(m ? 0 : SFX_LEVEL, t, 0.05);
    graph.music.gain.setTargetAtTime(m ? 0 : MUSIC_LEVEL, t, 0.05);
  },
};
