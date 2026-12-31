// Plays the sounds: from the left or the right, loud or far away, and never twice exactly alike.
import type { Entry, MissionId, Pos, World } from '../rules/types.ts';
import { soundOf } from '../sound/events.ts';
import { build, RATE, SOUNDS } from '../sound/synth.ts';
import { settings } from './settings.ts';

const AIR: Partial<Record<MissionId, string[]>> = { camp: ['air-field'],  weigh: ['air-field'], lodge: ['air-frost', 'air-river'], yard: ['air-field', 'air-river'], fair: ['air-crowd', 'air-field'], inn: ['air-fire'], ice: ['air-frost'] };
/** Seconds before the same noise may be heard again. */
const GAP: Record<string, number> = { ignite: .35, hiss: .2, honk: .4, clang: .08, thud: .08, creak: .6, wood: .1, crash: .12, spark: .15 };
export class Sound {
  /** What was played last, for tests and the curious. */
  played: string[] = [];
  private ctx: AudioContext | null = null;
  private effects!: GainNode; private air!: GainNode;
  private made = new Map<string, AudioBuffer>();
  private last = new Map<string, number>();
  private wanted: string[] = [];
  private spot: (p: Pos) => { x: number; y: number };
  constructor(spot: (p: Pos) => { x: number; y: number }) {
    this.spot = spot;
    // A page may only make a noise after somebody has touched it.
    const wake = () => { if (!this.ctx) this.open(); void this.ctx?.resume(); }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake);
    document.addEventListener('visibilitychange', () => { if (document.hidden) void this.ctx?.suspend(); else void this.ctx?.resume(); });
  }
  private open() {
    try { this.ctx = new AudioContext(); } catch { return; }
    const out = this.ctx.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.connect(this.ctx.destination);
    this.effects = this.ctx.createGain(); this.air = this.ctx.createGain(); this.effects.connect(out); this.air.connect(out); this.volume(); for (const n of this.wanted) this.loop(n);
    // The rest is made while nobody is waiting for it.
    const names = Object.keys(SOUNDS).filter((n) => !SOUNDS[n].loop), later = () => { const n = names.shift(); if (!n) return; this.buffer(n, 0); setTimeout(later, 30); }; setTimeout(later, 400);
  }
  volume() { if (!this.ctx) return; this.effects.gain.value = settings.sound ** 1.6; this.air.gain.value = settings.ambience ** 1.6 * .6; }
  private buffer(name: string, v: number): AudioBuffer {
    const key = `${name}${v}`; let b = this.made.get(key); if (b) return b;
    const w = build(name, v); b = this.ctx!.createBuffer(1, w.length, RATE); b.getChannelData(0).set(w); this.made.set(key, b); return b;
  }
  ambience(m: MissionId) { this.wanted = AIR[m] ?? []; if (this.ctx) for (const n of this.wanted) this.loop(n); }
  private loop(name: string) { const s = this.ctx!.createBufferSource(), g = this.ctx!.createGain(); s.buffer = this.buffer(name, 0); s.loop = true; g.gain.value = 0; g.gain.linearRampToValueAtTime(name === this.wanted[0] ? 1 : .5, this.ctx!.currentTime + 2.5); s.connect(g).connect(this.air); s.start(); }
  play(name: string, at?: Pos | null, k = 1, muffled = false) {
    const s = SOUNDS[name]; if (!s) return; this.played.push(name); if (this.played.length > 200) this.played.shift();
    const c = this.ctx; if (!c || c.state !== 'running' || !settings.sound) return;
    // Ten fences that break at once are one noise.
    if (c.currentTime - (this.last.get(name) ?? -1) < (GAP[name] ?? .045)) return; this.last.set(name, c.currentTime);
    const src = c.createBufferSource(), g = c.createGain(); src.buffer = this.buffer(name, Math.floor(Math.random() * (s.versions ?? 1))); src.playbackRate.value = .95 + Math.random() * .1;
    let loud = k, side = 0; if (at) { const p = this.spot(at), dx = (p.x - innerWidth / 2) / innerWidth, dy = (p.y - innerHeight / 2) / innerHeight, far = Math.hypot(dx, dy); side = Math.max(-.85, Math.min(.85, dx * 1.5)); loud *= 1 / (1 + Math.max(0, far - .35) * 2.2); }
    g.gain.value = loud; const pan = c.createStereoPanner(); pan.pan.value = side; let node: AudioNode = src;
    if (muffled) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; node = src.connect(f); }
    node.connect(g).connect(pan).connect(this.effects); src.start();
  }
  /** The sound of something that has just happened. */
  entry(e: Entry, w: World) { const c = soundOf(e, w); if (c) this.play(c.name, c.name === 'bell' ? null : e.at ?? e.from, c.k ?? 1); }
}
