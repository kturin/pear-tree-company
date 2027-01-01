// The music, made by the author. Two pieces for every mood take turns, and one mood fades into the next.
// A piece that is faded out goes on later from where it was. A fight begins from its quiet start, unless the last one has only just ended.
import type { Mood } from '../sound/mood.ts';
import { settings } from './settings.ts';

const FADE = { in: { camp: 3500, road: 5000, fight: 1400 }, out: { camp: 2500, road: 1600, fight: 6000 } } as const;
/** Silence between two pieces of the same mood. */
const REST = { camp: 6000, road: 9000, fight: 700 } as const;
/** A fight that starts again within this time goes on in the same place. */
const FRESH = 45000;
type Piece = { a: HTMLAudioElement; mood: Mood; at: number; from: number; to: number; t: number; dur: number; left: number };

export class Music {
  /** For trials and the curious. */
  get state() { return { mood: this.mood, awake: this.awake, pieces: this.pieces.map((p) => ({ src: p.a.src.split('/').pop(), playing: !p.a.paused, volume: Math.round(p.a.volume * 100) / 100, time: Math.round(p.a.currentTime * 10) / 10 })) }; }
  private mood: Mood | null = null;
  private awake = false;
  private duck = 1;
  private pieces: Piece[] = [];
  private turn: Record<Mood, number> = { camp: Math.random() < .5 ? 0 : 1, road: Math.random() < .5 ? 0 : 1, fight: Math.random() < .5 ? 0 : 1 };
  private rest: ReturnType<typeof setTimeout> | null = null;
  constructor() {
    // Browsers want to be touched before they sing.
    const wake = () => { if (this.awake) return; this.awake = true; if (this.mood) this.start(this.mood); }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake);
    document.addEventListener('visibilitychange', () => { for (const p of this.pieces) if (document.hidden) p.a.pause(); else if (p.to > 0) void p.a.play().catch(() => {}); });
    setInterval(() => this.tick(), 50);
  }
  play(mood: Mood) {
    if (mood === this.mood) return; const old = this.mood; this.mood = mood; if (!this.awake) return;
    if (this.rest) { clearTimeout(this.rest); this.rest = null; } if (old) for (const p of this.pieces) if (p.mood === old && p.to > 0) { this.fade(p, 0, FADE.out[old]); p.left = performance.now(); }
    this.start(mood);
  }
  /** Everything fades out, for good. */
  stop() { this.mood = null; if (this.rest) { clearTimeout(this.rest); this.rest = null; } for (const p of this.pieces) this.fade(p, 0, 900); }
  /** Quieter for a while, so that something else can be heard. */
  hush(on: boolean) { this.duck = on ? .4 : 1; }
  private start(mood: Mood) {
    let p = this.pieces.find((q) => q.mood === mood && !q.a.ended && q.a.currentTime > 0);
    if (p && mood === 'fight' && performance.now() - p.left > FRESH) { this.drop(p); this.turn.fight ^= 1; p = undefined; }
    if (!p) {
      const a = new Audio(new URL(`assets/music/${mood}-${this.turn[mood] + 1}.ogg`, location.href).href); a.preload = 'auto'; a.volume = 0; p = { a, mood, at: 0, from: 0, to: 0, t: 0, dur: 1, left: 0 }; const one = p; this.pieces.push(p);
      a.onended = () => { this.drop(one); this.turn[mood] ^= 1; if (this.mood === mood) this.rest = setTimeout(() => { this.rest = null; if (this.mood === mood) this.start(mood); }, REST[mood]); };
      // The version in one file has no music, unless the folder lies beside it.
      a.onerror = () => { this.drop(one); };
    }
    this.fade(p, 1, FADE.in[mood]); if (!document.hidden) void p.a.play().catch(() => {});
  }
  private drop(p: Piece) { p.a.onended = p.a.onerror = null; p.a.pause(); this.pieces = this.pieces.filter((q) => q !== p); }
  private fade(p: Piece, to: number, dur: number) { p.from = p.at; p.to = to; p.t = performance.now(); p.dur = dur; }
  private low = 1;
  private tick() {
    this.low += (this.duck - this.low) * .06;
    for (const p of this.pieces) {
      const k = Math.min(1, (performance.now() - p.t) / p.dur); p.at = p.from + (p.to - p.from) * k;
      // An even fade for the ear, and a volume slider that does something in its lower half as well.
      p.a.volume = Math.max(0, Math.min(1, Math.sin(p.at * Math.PI / 2) * settings.music ** 1.6 * .7 * this.low)); if (k >= 1 && !p.to && !p.a.paused) p.a.pause();
    }
  }
}
