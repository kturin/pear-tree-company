// Draws a world, and plays back what happened. It never changes a world.
import type { Entry, FactionId, Person, Pos, Thing, World } from '../rules/types.ts';
import { inside, DIRS, dirTo, flat, hostile, isOut, isWall, key, levelAt, person, shut, tileAt, same } from '../rules/world.ts';
import { sideSeesPerson } from '../rules/sight.ts';
import type { Mission } from '../maps/index.ts';
import { nameOf } from '../rules/react.ts';
import type { Assets, Sprite } from './assets.ts';
import { decor } from './decor.ts';
import { LEVEL, type Point, project, TH, tileUnder, TW } from './iso.ts';

export type Mark = { at: Pos; color: string };
export type Overlay = { tiles: Mark[]; path: Pos[]; pathOk: boolean; stops: number[]; label?: { at: Pos; text: string; /** Stamina, then concentration. */ price?: [number, number] }; line?: { from: Pos; to: Pos; color: string }; arrow?: { at: Pos; dir: number }; /** How far somebody can walk. */ range?: { tiles: Set<string>; color: string }; /** One event from the log. */ event?: Trace | null; /** Who or what an order will land on, and whether it can. */ lit?: { id: string; ok: boolean } };
/** Something that hurt somebody. Without `from`, nobody saw where it came from, but `dir` may tell. */
export type Trace = { from?: Pos; dir?: number; to: Pos; n: number; ours: boolean; what: 'shot' | 'melee' | 'throw' | 'blast' | 'other' };
export const blank = (): Overlay => ({ tiles: [], path: [], pathOk: true, stops: [] });
type Float = { p: Pos; n: number; text: string; color: string; t: number };
type Fx = { kind: 'blast' | 'shot' | 'throw' | 'swing' | 'gust' | 'flash' | 'splash' | 'birds'; from: Pos; to: Pos; t: number; dur: number; r: number; what?: string };
type G = CanvasRenderingContext2D;

/** While somebody is in a hurry, other people's turns pass four times as fast. */
export const pace = { hurry: false };
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, pace.hurry ? ms / 4 : ms));
const INSTANT = new URLSearchParams(location.search).has('fast');
export const COLOR: Record<FactionId, string> = { team: '#c9c072', red: '#d0604a', blue: '#7fa8d8', folk: '#d9d0b4' };
const FONT = '"Book Antiqua", Palatino, "Palatino Linotype", Georgia, serif';
/** How far the picture of a thing reaches from the middle of its tile: sideways and up. */
const SIZE: Partial<Record<Thing['kind'], [number, number]>> = { ox: [30, 48], cannon: [26, 30], lion: [22, 46], pump: [24, 40], flywheel: [24, 56], tree: [30, 100], crane: [6, 110], gate: [20, 50], well: [18, 48], hay: [20, 34], net: [16, 34], rack: [20, 38], fence: [20, 22], panel: [22, 44], door: [22, 44], 'iron-door': [24, 70], copper: [20, 44], stall: [24, 44], table: [18, 24], beam: [22, 26], chest: [14, 20], sledge: [24, 22], barge: [34, 50], pile: [9, 48], brazier: [12, 30], geese: [18, 26] };
const grain = (x: number, y: number, n = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };

export class Scene {
  w: World;
  chosen: string | null = null;
  overlay: Overlay = blank();
  /** Height of the panel at the bottom, which the camera has to look over. */
  panel = 160;
  private a: Assets;
  private canvas: HTMLCanvasElement;
  private small = document.createElement('canvas');
  private g: G;
  scale = 1;
  /** The middle of the view, in pixels of the picture. */
  cam: Point = { x: 0, y: 0 };
  private goal: Point | null = null;
  private slide = new Map<string, { from: Pos; to: Pos; t: number; dur: number; hop: boolean }>();
  private facing = new Map<string, number>();
  private acting = new Map<string, { pose: 'strike' | 'aim'; t: number; dur: number }>();
  private hurt = new Map<string, number>();
  private floats: Float[] = [];
  private fx: Fx[] = [];
  private shake = 0;
  /** When the ferry left. */
  private sailed = 0;
  /** Lions that have shown their flowers. */
  private blown = new Set<string>();
  private fixed: { d: number; s: Sprite; at: Point; slice?: [number, number]; house?: Pos; n?: number; from?: number }[] = [];

  private m: Mission;
  constructor(canvas: HTMLCanvasElement, w: World, assets: Assets, mission: Mission) {
    this.canvas = canvas; this.w = w; this.a = assets; this.m = mission;
    this.g = this.small.getContext('2d')!;
    const post = assets.sprites.get('post');
    if (post) assets.sprites.set('post-small', { ...post, h: 40, ay: post.ay - (post.h - 40), y: post.y + post.h - 40 });
    const full = new Set(w.things.map((t) => key(t)));
    for (const d of [...mission.houses.map((h, n) => ({ sprite: h.sprite, x: h.x, y: h.y, w: h.w, h: h.h, n })), ...decor(mission, (x, y) => full.has(`${x},${y}`))]) this.place(d);
    this.fixed.sort((p, q) => p.d - q.d);
    addEventListener('resize', () => this.fit());
    this.fit(); this.look(mission.look, true);
    const loop = (t: number) => { this.draw(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  /** Big pictures are cut into upright strips, one per tile along the front, so that people can stand around them. */
  private place(d: { sprite: string; x: number; y: number; w?: number; h?: number; n?: number; from?: number }) {
    const s = this.a.sprites.get(d.sprite);
    if (!s) return;
    if (!d.w || !d.h) { this.fixed.push({ d: d.x + d.y, s, at: project(d.x, d.y), from: d.from }); return; }
    const at = project(d.x + (d.w - 1) / 2, d.y + (d.h - 1) / 2), x1 = d.x + d.w - 1, y1 = d.y + d.h - 1;
    const strip = (tx: number, ty: number, from: number, to: number) => this.fixed.push({ d: tx + ty, s, at, slice: [from, to], house: { x: x1, y: y1 }, n: d.n });
    for (let x = d.x; x <= x1; x++) { const c = project(x, y1).x - at.x; strip(x, y1, x === d.x ? -1e4 : c - TW / 2, c + (x === x1 ? 0 : 0)); }
    for (let y = y1; y >= d.y; y--) { const c = project(x1, y).x - at.x; strip(x1, y, c, y === d.y ? 1e4 : c + TW / 2); }
  }
  names = false;
  /** What the tutorial is talking about. */
  point: Pos | null = null;
  private dark = document.createElement('canvas');
  /** Where the map ends for whoever is done here. */
  exits: Pos[] = [];
  /** What the others did in their last turn. */
  traces: Trace[] = [];
  /** Told about everything at the moment it is shown. */
  heard: (e: Entry, w: World) => void = () => {};
  private step = 0;
  /** Closer or farther, in whole steps, with the point under the pointer staying where it is. */
  zoom(d: number, x: number, y: number) {
    const o = this.origin(), at = { x: x / this.scale - o.x, y: y / this.scale - o.y }, before = this.scale;
    this.step = Math.max(-1, Math.min(2, this.step + d)); this.fit();
    if (this.scale === before) return;
    const n = this.origin(); this.goal = null;
    this.cam = { x: this.cam.x + at.x + n.x - x / this.scale, y: this.cam.y + at.y + n.y - y / this.scale };
  }
  fit() {
    this.canvas.width = innerWidth; this.canvas.height = innerHeight;
    // Whole steps only, as on a monitor of the time.
    this.scale = Math.max(1, Math.round(innerWidth / 1500)) + this.step; if (this.scale < 1) this.scale = .5;
    this.small.width = Math.ceil(innerWidth / this.scale); this.small.height = Math.ceil(innerHeight / this.scale);
  }
  look(p: Pos, now = false) { const c = project(p.x, p.y, levelAt(this.w, p)); if (now) { this.cam = c; this.goal = null; } else this.goal = c; }
  pan(dx: number, dy: number) { this.goal = null; this.cam = { x: this.cam.x + dx, y: this.cam.y + dy }; }
  private origin(): Point { return { x: Math.round(this.small.width / 2 - this.cam.x), y: Math.round((this.small.height - this.panel / this.scale) / 2 - this.cam.y) }; }
  private at(p: Pos, h = levelAt(this.w, p)): Point { const q = project(p.x, p.y, h), o = this.origin(); return { x: Math.round(q.x + o.x), y: Math.round(q.y + o.y) }; }
  screen(p: Pos, up = 0): Point { const q = this.at(p); return { x: q.x * this.scale, y: (q.y - up) * this.scale }; }
  /** Where somebody's head is on the screen, for whatever they have to say. */
  head(id: string): Point | null {
    const p = this.w.people.find((q) => q.id === id); if (!p || !this.shown(p) || p.inWell) return null;
    const c = this.where(id, this.placeOf(p), performance.now()), y = c.y - (p.condition !== 'able' ? 22 : p.inWater ? 34 : p.low ? 44 : 62);
    return c.x < -20 || c.x > this.small.width + 20 || y < -40 || y > this.small.height - this.panel / this.scale ? null : { x: c.x * this.scale, y: y * this.scale };
  }
  /** The part of the map that is in view, for the small map. */
  view(): Point[] { const o = this.origin(), W = this.small.width, H = this.small.height - this.panel / this.scale; return [[0, 0], [W, 0], [W, H], [0, H]].map(([x, y]) => ({ x: (x - o.x) / TW + (y - o.y) / TH, y: (y - o.y) / TH - (x - o.x) / TW })); }

  /** Walls and houses turn thin while the chosen person stands behind them. */
  private thin(x: number, y: number, deep = 7, wide = 6): boolean {
    const p = this.chosen ? person(this.w, this.chosen) : undefined;
    if (!p) return false;
    const d = x + y - p.x - p.y;
    return d > 0 && d <= deep && Math.abs(x - y - p.x + p.y) <= wide;
  }
  private gone(f: { n?: number; s?: Sprite; from?: number }) { if (f.from !== undefined && this.w.round <= f.from) return true; if (this.w.ferry?.gone && f.s === this.a.sprites.get('ferry')) return performance.now() - this.sailed > 9000; return f.n !== undefined && this.w.houses[f.n]?.fallen; }
  /** Where the pointer looks for a place to walk to. Walls and roofs turn thin there, so that the ground behind them can be chosen. */
  private lens: Point | null = null;
  private lensHouse: number | undefined;
  private underLens(x: number, y: number): boolean {
    if (!this.lens) return false;
    const c = this.at({ x, y }, 0);
    return Math.abs(this.lens.x - c.x) <= 76 && this.lens.y <= c.y + 18 && this.lens.y >= c.y - 1.82 * LEVEL - 18;
  }
  private pale(f: { house?: Pos; n?: number }): boolean { return !!f.house && (this.thin(f.house.x, f.house.y, 17, 9) || f.n !== undefined && f.n === this.lensHouse); }
  private isHouse(x: number, y: number) { return this.m.houses.some((h) => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h); }
  /** How high a wall is drawn. The southern wall is drawn low, so that it hides nobody in the yard. */
  private wallHeight(p: Pos): number { return tileAt(this.w, p).ground !== 'wall' || this.isHouse(p.x, p.y) || this.underLens(p.x, p.y) ? 0 : this.m.tall(p) && !this.thin(p.x, p.y) ? 1.82 : .49; }
  private probe = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
  /** The house whose picture is at this point, if one is. */
  private houseAt(p: Point, seek = false): Pos | null {
    for (const f of [...this.fixed].reverse()) {
      if (!f.house || this.gone(f) || !seek && this.pale(f)) continue;
      const x = Math.round(p.x - f.at.x + f.s.ax), y = Math.round(p.y - f.at.y + f.s.ay);
      if (x < 0 || y < 0 || x >= f.s.w || y >= f.s.h) continue;
      this.probe.clearRect(0, 0, 1, 1); this.probe.drawImage(f.s.body, f.s.x + x, f.s.y + y, 1, 1, 0, 0, 1, 1);
      if (this.probe.getImageData(0, 0, 1, 1).data[3] > 100) { if (seek) { this.lensHouse = f.n; return null; } return this.nearest(f.n) ?? { ...f.house }; }
    }
    return null;
  }
  /** The part of a house that is closest to whoever acts. A house is one target, however large it is. */
  private nearest(n?: number): Pos | null {
    const h = n === undefined ? undefined : this.w.houses[n], p = this.chosen ? person(this.w, this.chosen) : undefined;
    return h && p ? { x: Math.max(h.x, Math.min(h.x + h.w - 1, p.x)), y: Math.max(h.y, Math.min(h.y + h.h - 1, p.y)) } : null;
  }
  /** What is under the mouse: somebody, or a tile. */
  pick(mx: number, my: number, things = false): { tile: Pos | null; person: Person | null; thing: Thing | null; behind: (Person | Thing)[] } {
    const p = { x: mx / this.scale, y: my / this.scale }, o = this.origin();
    const q0 = { x: p.x - o.x, y: p.y - o.y };
    this.lens = things ? null : p; this.lensHouse = undefined;
    if (!things) this.houseAt(q0, true);
    const tile = this.houseAt(q0) ?? tileUnder(this.w, q0, (t) => this.wallHeight(t));
    let best: Person | null = null, depth = -1;
    // Friends are pointed at by the feet, so that they do not cover the ground behind them. Their portraits choose them as well.
    for (const q of this.w.people) {
      if (q.condition === 'dead' || !this.shown(q)) continue;
      const c = this.at(this.placeOf(q)), h = q.condition !== 'able' ? 14 : !things && !this.foe(q) ? 22 : q.low ? 34 : 50;
      if (Math.abs(p.x - c.x) <= (q.condition === 'able' ? 12 : 22) && p.y <= c.y + 6 && p.y >= c.y - h && q.x + q.y > depth) { best = q; depth = q.x + q.y; }
    }
    // While somebody chooses a target, tall things can be pointed at where they are drawn.
    let found: Thing | null = null; const under: { it: Person | Thing; d: number }[] = [], top = best;
    if (things) for (const t of this.w.things) {
      if (t.holder) continue;
      // Small things only count when somebody or something stands before them.
      if (!t.blocks && !t.hangs) { const c = this.at(t); if (Math.abs(p.x - c.x) <= 16 && p.y <= c.y + 9 && p.y >= c.y - 16) under.push({ it: t, d: t.x + t.y }); continue; }
      const c = this.at(t, t.hangs ? t.hangs.level : undefined), [wide, high] = SIZE[t.kind] ?? [15, 28], d = t.x + t.y + (t.hangs ? 3 : 0);
      if (Math.abs(p.x - c.x) <= wide && p.y <= c.y + 7 && p.y >= c.y - high) { under.push({ it: t, d }); if (d > depth && !(top?.condition === 'down' && top.faction === 'team')) { found = t; depth = d; } }
    }
    // Somebody who lies at another one's feet is found there.
    if (things && best?.condition === 'able' && p.y > this.at(best).y - 12) { const b = best; best = this.w.people.find((q) => q.condition === 'down' && q.x === b.x && q.y === b.y) ?? best; }
    // Something small at somebody's feet can be meant, too.
    if (things && best?.condition === 'able') for (const t of this.w.things) {
      const c = this.at(best);
      if (!t.holder && t.mass === 'light' && t.x === best.x && t.y === best.y && p.y > c.y - 9 && Math.abs(p.x - c.x) <= 14) found = t;
    }
    // Pointing at a sledge means the sledge. Whoever lies on it can be pointed at a little higher up.
    if (best) { const s = this.w.things.find((t) => t.rider === best!.id), c = this.at(best); if (s && (!things || p.y > c.y - 15)) found = s; }
    // The bar and the word above somebody's head belong to them, unless something stands in front.
    if (!best) for (const q of this.w.people) {
      if (q.condition !== 'able' || !this.shown(q) || !things && !this.foe(q) || found && q.x + q.y < depth) continue;
      const c = this.at(this.placeOf(q)); if (Math.abs(p.x - c.x) <= 26 && p.y < c.y - 30 && p.y >= c.y - (q.low ? 56 : 74) || Math.abs(p.x - c.x) <= 17 && p.y <= c.y + 10 && p.y >= c.y - 40) { best = q; found = null; break; }
    }
    const one: Person | Thing | null = found ?? best; if (best && best !== one) under.push({ it: best, d: best.x + best.y });
    const behind = things ? under.filter((u) => u.it !== one).sort((a, b) => b.d - a.d).slice(0, 4).map((u) => u.it) : [];
    if (found) return { tile: { x: found.x, y: found.y }, person: null, thing: found, behind };
    return { tile: best ? { x: best.x, y: best.y } : tile, person: best, thing: null, behind };
  }
  private foe(q: Person) { return hostile(this.w, { faction: 'team' }, q); }
  private shown(p: Person) { return p.faction === 'team' || sideSeesPerson(this.w, 'team', p) || !!this.w.known.team[p.id]; }
  private placeOf(p: Person): Pos { return p.faction !== 'team' && !sideSeesPerson(this.w, 'team', p) && this.w.known.team[p.id] ? this.w.known.team[p.id] : p; }

  private blit(g: G, s: Sprite, at: Point, layer: 'body' | 'shade', slice?: [number, number]) {
    let x = s.x, w = s.w, dx = at.x - s.ax;
    if (slice) { const a = Math.max(0, slice[0] + s.ax), b = Math.min(s.w, slice[1] + s.ax); if (b <= a) return; x += a; w = b - a; dx += a; }
    if (dx > this.small.width || dx + w < 0 || at.y - s.ay > this.small.height || at.y - s.ay + s.h < 0) return;
    g.drawImage(s[layer], x, s.y, w, s.h, Math.round(dx), Math.round(at.y - s.ay), w, s.h);
  }
  private spriteOfThing(t: Thing): string {
    if (t.skin) return `skin-${t.skin}`;
    const v = (t.x * 3 + t.y * 7) % 4;
    switch (t.kind) {
      case 'stone': return `stone-${Math.min(3, t.count)}`;
      case 'low-wall': return `low-wall-${v}`;
      case 'tree': return t.burnt ? 'tree-burnt' : this.w.breakup ? `tree-bare-${1 + v % 3}` : `tree-${1 + v}`;
      case 'ruin': return `ruin-${v}`;
      case 'panel': case 'door': case 'gate': {
        const along = [-1, 1].some((d) => this.w.things.some((o) => (o.kind === 'panel' || o.kind === 'door' || o.kind === 'gate') && o.y === t.y && o.x === t.x + d) || t.kind === 'gate' && isWall(this.w, { x: t.x + d, y: t.y }) && !this.w.things.some((o) => o.kind === 'gate' && o.x === t.x && Math.abs(o.y - t.y) === 1));
        return `${t.kind}${t.kind === 'gate' && !along ? '' : along ? '-x' : '-y'}${t.open ? '-open' : ''}`;
      }
      case 'line': return this.m.tall(t) ? 'line' : 'line-low';
      case 'tool': return t.loot?.kind === 'stone' ? 'stone-1' : 'tool';
      case 'stall': return `stall-${v & 1}`;
      case 'fence': return this.w.things.some((o) => o.kind === 'fence' && o.x === t.x && Math.abs(o.y - t.y) === 1) ? 'fence-y' : 'fence-x';
      case 'ball': return `ball-${Math.min(3, t.count)}`;
      case 'ox': return this.slide.has(t.id) ? `ox-run${Math.floor(performance.now() / 70) % 4}-${t.facing}` : `ox-${t.facing}`;
      case 'lion': return this.slide.has(t.id) ? `lion-run${Math.floor(performance.now() / 130) % 2}-${t.facing}` : `lion${this.blown.has(t.id) ? '-open' : ''}-${t.facing}`;
      case 'cannon': case 'pump': return `${t.kind}-${t.facing}`;
      case 'flywheel': return `flywheel-${t.wound ? Math.floor(performance.now() / (2600 / (t.wound + 12))) % 6 : 0}`;
      case 'cart': return t.facing >= 0 ? `wain-${t.facing}` : 'cart';
      default: return t.kind;
    }
  }
  private poseOf(p: Person, time: number): string {
    // The company is drawn with whatever they hold.
const kind = p.weapon?.kind ?? 'none', has = (n: string) => this.a.sprites.has(`${n}-stand-0`), id = [`${p.id}+${kind === 'fists' ? 'none' : kind}`, p.id, p.look ?? '', `${p.id}+none`].find((n) => has(n)) ?? 'tomas';
    const dir = this.facing.get(p.id) ?? (p.faction === 'team' ? 0 : 4), sl = this.slide.get(p.id), act = this.acting.get(p.id);
    if (p.condition !== 'able') return `${id}-fallen-${dir}`;
    if (act && time < act.t + act.dur) return act.pose === 'aim' && this.a.sprites.has(`${id}-aim-${dir}`) ? `${id}-aim-${dir}` : `${id}-strike${Math.min(2, Math.max(0, Math.floor(((time - act.t) / act.dur) * 3)))}-${dir}`;
    if (p.inWater) return `${id}-stand-${dir}`;
    if (p.low) return `${id}-low-${dir}`;
    if (sl && !sl.hop) return `${id}-walk${Math.floor(time / 75) % 6}-${dir}`;
    if (p.prepared?.kind === 'overwatch' && this.a.sprites.has(`${id}-aim-${dir}`)) return `${id}-aim-${dir}`;
    return `${id}-stand-${dir}`;
  }

  draw(time: number) {
    const g = this.g, w = this.w, W = this.small.width, H = this.small.height;
    if (this.goal) { const dx = this.goal.x - this.cam.x, dy = this.goal.y - this.cam.y; this.cam = { x: this.cam.x + dx * .16, y: this.cam.y + dy * .16 }; if (Math.hypot(dx, dy) < 2) this.goal = null; }
    // The view never leaves the painted ground.
    const G0 = this.a.at, vh = H - this.panel / this.scale;
    this.cam.x = Math.max(G0.left + W / 2, Math.min(G0.left + G0.w - W / 2, this.cam.x)); this.cam.y = Math.max(G0.top + vh / 2, Math.min(G0.top + G0.h - H + vh / 2, this.cam.y));
    const o = this.origin();
    g.imageSmoothingEnabled = false;
    g.save();
    if (this.shake > .3) { g.translate(Math.round((Math.random() - .5) * this.shake), Math.round((Math.random() - .5) * this.shake)); this.shake *= .88; }
    g.drawImage(this.a.ground, Math.max(0, -o.x - G0.left), Math.max(0, -o.y - G0.top), W, H, 0, 0, W, H);
    this.shimmer(g, time, o);
    if (w.breakup) this.drawIce(g, time);
    this.drawSpills(g);
    this.drawDust(g, time);
    // Shadows lie on the ground, below everything that stands on it.
    for (const f of this.fixed) if (!this.gone(f)) { const a = this.adrift(f); this.blit(g, f.s, { x: f.at.x + o.x + a.x, y: f.at.y + o.y + a.y }, 'shade', f.slice); }
    type Job = { d: number; f: () => void };
    const jobs: Job[] = [], S = this.a.sprites, late: (() => void)[] = [], lit = this.overlay.lit, shine: (() => void)[] = [];
    const add = (d: number, name: string, at: Point, shade = true) => { const s = S.get(name); if (!s) return; if (shade) this.blit(g, s, at, 'shade'); jobs.push({ d, f: () => this.blit(g, s, at, 'body') }); };
    const x0 = Math.max(0, Math.floor((-o.x) / TW + (-o.y) / TH) - 2);
    for (let y = 0; y < w.height; y++) for (let x = x0; x < w.width; x++) {
      const t = w.tiles[y * w.width + x];
      if (t.ground === 'dirt' && !t.fire && !t.smoke && !t.smoulders || t.ground === 'water') continue;
      const c = this.at({ x, y }, 0);
      if (c.x < -120 || c.x > W + 120 || c.y < -80 || c.y > H + 160) continue;
      const v = (x * 3 + y * 7) % 4;
      // The southern wall is ruined down to its lower courses, so that it hides nobody in the yard.
      if (t.ground === 'wall' && !this.isHouse(x, y)) {
        const tall = this.m.tall({ x, y });
        if (tall && (this.thin(x, y) || this.underLens(x, y))) { add(x + y, `wall-cut-${v}`, c); const s = S.get(`wall-${v}`); if (s) jobs.push({ d: x + y + .01, f: () => { g.globalAlpha = .22; this.blit(g, s, c, 'body'); g.globalAlpha = 1; } }); }
        else add(x + y, tall ? `wall-${v}` : `wall-cut-${v}`, c);
      }
      if (t.ground === 'wood' && t.height) add(x + y, t.toughness < 60 ? `burnt-${v}` : `platform-${v}`, c);
      // No two tiles burn alike: every flame has its own place, its own moment, and sometimes it is not there.
      if (t.fire) for (let k = 0; k < 3; k++) { if (k && grain(x, y, k + 60) < .22) continue; const dx = Math.round([-13, 12, -1][k] + (grain(x, y, k + 70) - .5) * 16), dy = Math.round([1, 0, 8][k] + (grain(x, y, k + 80) - .5) * 10), beat = 78 + 30 * grain(x, y, k + 90), from = Math.floor(grain(x, y, k + 95) * 10); jobs.push({ d: x + y + .45 + dy / 60, f: () => { const s = S.get(`flame-${(Math.floor(time / beat) + from) % 10}`); if (s) this.blit(g, s, { x: c.x + dx, y: c.y + dy - t.height * LEVEL }, 'body'); } }); }
      if (t.smoulders) jobs.push({ d: x + y + .3, f: () => { const s = S.get(`smoke-1-${(Math.floor(time / 240) + x) % 8}`); if (s) { g.globalAlpha = .45; this.blit(g, s, { x: c.x, y: c.y - 2 - t.height * LEVEL }, 'body'); g.globalAlpha = 1; } } });
      if (t.smoke) jobs.push({ d: x + y + .9, f: () => { const s = S.get(`smoke-${t.smoke > 1 ? 0 : 1}-${(Math.floor(time / 190) + x * 3 + y * 5) % 8}`); if (s) { if (t.roof) g.globalAlpha = .5; this.blit(g, s, { x: c.x + Math.round(Math.sin(time / 1700 + x) * 4), y: c.y - 6 - t.height * LEVEL - (t.roof ? 12 : 0) }, 'body'); g.globalAlpha = 1; } } });
    }
    for (const t of w.things) {
      if (t.holder) { const q = person(w, t.holder), s = t.kind === 'chest' && q ? S.get('chest') : undefined; if (q && s) { const c = this.where(q.id, q, time); jobs.push({ d: q.x + q.y + .45, f: () => this.blit(g, s, { x: c.x + 3, y: c.y - 20 }, 'body') }); } continue; }
      if (t.hangs) { const c = this.at(t, 0); g.fillStyle = '#0005'; g.beginPath(); g.ellipse(c.x + 6, c.y, 18, 8, 0, 0, 7); g.fill(); const s = S.get('net'); if (s) jobs.push({ d: t.x + t.y + 2.4, f: () => this.blit(g, s, { x: c.x - 7 + Math.round(Math.sin(time / 1100) * 1.5), y: c.y - LEVEL * t.hangs!.level }, 'body') }); continue; }
      const c = this.where(t.id, t, time);
      if (lit?.id === t.id) { const s = S.get(this.spriteOfThing(t)); if (s) shine.push(() => this.shine(g, s, c, lit.ok, nameOf(t))); }
      add(t.x + t.y + (t.blocks ? .05 : .02), this.spriteOfThing(t), c);
      if (t.smoulders) jobs.push({ d: t.x + t.y + .3, f: () => { const s = S.get(`smoke-1-${Math.floor(time / 240) % 8}`); if (s) { g.globalAlpha = .6; this.blit(g, s, { x: c.x, y: c.y - (t.kind === 'tree' ? 70 : 26) }, 'body'); g.globalAlpha = 1; } } });
      if (t.burning && t.kind === 'tree') for (let i = 0; i < 6; i++) jobs.push({ d: t.x + t.y + .3, f: () => { const s = S.get(`flame-${(Math.floor(time / 85) + i * 3) % 10}`); if (s) this.blit(g, s, { x: c.x + [-30, 24, -8, 12, -20, 34][i], y: c.y - [58, 66, 92, 48, 80, 90][i] }, 'body'); } });
      else if (t.burning) jobs.push({ d: t.x + t.y + .3, f: () => { const s = S.get(`flame-${Math.floor(time / 85) % 10}`); if (s) { this.blit(g, s, { x: c.x, y: c.y - 16 }, 'body'); this.blit(g, s, { x: c.x + 8, y: c.y - 6 }, 'body'); } } });
      if (t.fuse) late.push(() => this.fuse(g, c, time, t.fuse!.left));
    }
    if (this.m.id === 'camp') { const c = this.at({ x: 14, y: 11 }, 0); jobs.push({ d: 25.3, f: () => { for (const [dx, k] of [[-5, 0], [4, 4]] as const) { const s = S.get(`flame-${(Math.floor(time / 95) + k) % 10}`); if (s) this.blit(g, s, { x: c.x + dx, y: c.y + 2 }, 'body'); } const m = S.get(`smoke-1-${Math.floor(time / 230) % 8}`), u = (time / 3000) % 1; if (m) { g.globalAlpha = .4 * (1 - u); this.blit(g, m, { x: c.x + u * 20, y: c.y - 44 - u * 50 }, 'body'); g.globalAlpha = 1; } } }); }
    // A house burns from the roof. The picture is full of flames before anything falls.
    for (const h of w.houses) {
      if (h.fallen || !h.fire && !h.smoulders) continue;
      const wide = h.w >= h.h, x1 = h.x + h.w - 1, y1 = h.y + h.h - 1, n = h.fire ? 10 + 9 * (4 - h.fire) : 0, d = x1 + y1 + .6;
      const spot = (k: number): Point => { const a = grain(h.x + k, h.y, 5), b = grain(h.x, h.y + k, 9), up = (1 - Math.abs(b * 2 - 1)) * 1.15 + 1.2, u = .15 + (wide ? a : b) * (h.w - 1.4), v = .15 + (wide ? b : a) * (h.h - 1.4), c = this.at({ x: h.x + u, y: h.y + v }, 0); return { x: c.x, y: c.y - up * LEVEL }; };
      for (let k = 0; k < n; k++) jobs.push({ d, f: () => { const s = S.get(`flame-${(Math.floor(time / 85) + k * 3) % 10}`), c = spot(k); if (s) this.blit(g, s, c, 'body'); } });
      for (let k = 0; k < (h.fire ? 5 + 3 * (4 - h.fire) : 2); k++) jobs.push({ d: d + .1, f: () => { const c = spot(k + 40), rise = (time / 2600 + grain(k, h.x)) % 1, s = S.get(`smoke-${k & 1}-${(Math.floor(time / 210) + k) % 8}`); if (s) { g.globalAlpha = (h.fire ? .75 : .4) * (1 - rise); this.blit(g, s, { x: c.x + rise * 26, y: c.y - 14 - rise * 70 }, 'body'); g.globalAlpha = 1; } } });
    }
    const carried = new Set(w.people.map((p) => p.carries)), riders = new Set(w.things.map((t) => t.rider));
    for (const p of w.people) {
      if (!this.shown(p) || p.inWell) continue;
      const up = carried.has(p.id) ? 34 : riders.has(p.id) ? 11 : 0;
      const place = this.placeOf(p), ghost = place !== p, sl = this.slide.get(p.id), c = this.where(p.id, place, time), s = S.get(this.poseOf(p, time));
      if (!s) continue;
      const hop = sl?.hop ? Math.sin(Math.min(1, (time - sl.t) / sl.dur) * Math.PI) * 26 : 0, d = (sl ? Math.max(sl.from.x + sl.from.y, sl.to.x + sl.to.y) : place.x + place.y) + (p.condition === 'able' ? .4 : up ? .41 : .1), at = { x: c.x, y: c.y - hop - up };
      if (!ghost && !up && !p.inWater) this.blit(g, s, c, 'shade');
      if (this.chosen === p.id) this.circle(g, c, '#e8d98a', time);
      if (lit?.id === p.id) shine.push(() => this.shine(g, s, at, lit.ok, p.name));
      jobs.push({ d, f: () => {
        if (ghost) g.globalAlpha = .42;
        // In the river only head and shoulders show.
        if (p.inWater) { g.save(); g.beginPath(); g.rect(at.x - 40, at.y - 80, 80, 82); g.clip(); this.blit(g, s, { x: at.x, y: at.y + 25 + Math.round(Math.sin(time / 260) * 2) }, 'body'); g.restore(); g.fillStyle = '#c8dce4a0'; g.fillRect(at.x - 11, at.y + 1, 22, 1); g.fillRect(at.x - 15, at.y + 3, 30, 1); return; }
        this.blit(g, s, at, 'body');
        if ((this.hurt.get(p.id) ?? 0) > time) { g.globalAlpha = .6; g.globalCompositeOperation = 'lighter'; this.blit(g, s, at, 'body'); g.globalCompositeOperation = 'source-over'; }
        g.globalAlpha = 1;
      } });
      // Whoever is behind something shows as a faint outline.
      if (!ghost && !p.inWater) late.push(() => { g.globalAlpha = p.faction === 'team' ? .42 : .2; this.blit(g, s, at, 'body'); g.globalAlpha = 1; });
    }
    // Walls go on where the map ends, and boats are tied to something.
    for (const p of this.m.beyond ?? []) { const c = this.at(p, 0); if (c.x > -60 && c.x < W + 60 && c.y > -30 && c.y < H + 120) add(p.x + p.y, `wall-${((p.x * 3 + p.y * 7) % 4 + 4) % 4}`, c); }
    for (const [n, [a, b]] of (this.m.ropes ?? []).entries()) { if (n < 2 && w.ferry?.gone) continue; const p = this.at(a, 0), q = this.at(b, 0); jobs.push({ d: Math.max(a.x + a.y, b.x + b.y) + 1.6, f: () => { for (const [c, k] of [['#2a2016', 1], ['#b89c68', 0]] as const) { g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x + .5, p.y - 19.5 + k); g.quadraticCurveTo((p.x + q.x) / 2, Math.max(p.y - 12, q.y - 12) + 6 + k, q.x + .5, q.y - 13.5 + k); g.stroke(); } } }); }
    this.drawExits(g); this.drawRange(g);
    this.drawMarks(g);
    for (const f of this.fixed) { if (this.gone(f)) continue; const pale = this.pale(f); jobs.push({ d: f.d, f: () => { if (pale) g.globalAlpha = .42; const a = this.adrift(f); this.blit(g, f.s, { x: f.at.x + o.x + a.x, y: f.at.y + o.y + a.y }, 'body', f.slice); g.globalAlpha = 1; } }); }
    jobs.sort((p, q) => p.d - q.d).forEach((j) => j.f());
    late.forEach((f) => f());
    this.drawFx(g, time);
    if (this.m.night) this.drawNight(g, time);
    shine.forEach((f) => f());
    this.drawPointer(g);
    this.drawSigns(g, time);
    if (this.point) this.drawPoint(g, this.point, time);
    this.drawTraces(g);
    g.restore();
    const c = this.canvas.getContext('2d')!;
    c.imageSmoothingEnabled = this.scale < 1;
    c.drawImage(this.small, 0, 0, W * this.scale, H * this.scale);
  }
  /** The outline of a picture, in one colour. Each is made once. */
  private rims = new Map<string, HTMLCanvasElement>();
  private contour(s: Sprite, color: string): HTMLCanvasElement {
    const k = `${color} ${s.x},${s.y},${s.w} ${s.body.width}x${s.body.height}`, old = this.rims.get(k); if (old) return old;
    const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = s.w + 4; c.height = s.h + 4;
    for (const [x, y] of [[0, 2], [4, 2], [2, 0], [2, 4], [1, 1], [3, 1], [1, 3], [3, 3]]) g.drawImage(s.body, s.x, s.y, s.w, s.h, x, y, s.w, s.h);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    if (this.rims.size > 400) this.rims.clear(); this.rims.set(k, c); return c;
  }
  /** Lights up whoever or whatever an order will land on, in front of everything else. */
  private shine(g: G, s: Sprite, at: Point, ok: boolean, name: string) {
    g.drawImage(this.contour(s, ok ? '#ffe9a8' : '#ff8a6a'), Math.round(at.x - s.ax) - 2, Math.round(at.y - s.ay) - 2);
    this.blit(g, s, at, 'body'); g.globalAlpha = .28; g.globalCompositeOperation = 'lighter'; this.blit(g, s, at, 'body'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    this.text(g, name, at.x, at.y + 16, ok ? '#ffe9a8' : '#ffb09a', 12);
  }
  /** The river in winter. Only what can be seen from above: snow hides everything. */
  private drawIce(g: G, time: number) {
    const w = this.w, W = this.small.width, H = this.small.height, S = this.a.sprites, gone = w.breakup!.row;
    const open = (x: number, y: number) => (y < 0 ? gone > 0 : x < 0 || y >= w.height || x >= w.width ? false : w.tiles[y * w.width + x].ground !== 'ice');
    // Upstream of the map the river is open as well, once it has begun.
    for (let y = gone > 0 ? -18 : 0; y < w.height; y++) for (let x = 0; x < w.width; x++) {
      const c = this.at({ x, y }, 0); if (c.x < -50 || c.x > W + 50 || c.y < -30 || c.y > H + 30) continue;
      if (y < 0 && this.m.ground(x, y) !== 'ice') continue;
      const t = y < 0 ? { ground: 'water', snow: false, ice: 0 } : w.tiles[y * w.width + x]; if (t.ground !== 'ice' && t.ground !== 'water') continue;
      const v = ((x * 3 + y * 7) % 4 + 4) % 4, s = S.get(t.ground === 'water' ? (open(x - 1, y) && open(x + 1, y) && open(x, y - 1) && open(x, y + 1) ? `deep-${v}` : `hole-${v}`) : t.snow ? `drift-${v}` : t.ice <= 3 ? `ice-${Math.max(1, t.ice)}-${v}` : '');
      if (s) this.blit(g, s, c, 'body');
      // Pieces of ice go past where the river is open.
      if (t.ground === 'water' && y < gone && grain(x, y) > .55) { const k = (time / 3800 + grain(x, y, 2)) % 1, d = project(0, k * 1.6 - .8), r_ = 5 + grain(x, y, 3) * 9; g.fillStyle = '#c9d6dc'; g.beginPath(); g.ellipse(c.x + d.x, c.y + d.y, r_, r_ * .45, 0, 0, 7); g.fill(); g.fillStyle = '#8fa4ae'; g.fillRect(Math.round(c.x + d.x - r_ * .6), Math.round(c.y + d.y + r_ * .4), Math.round(r_ * 1.2), 1); }
    }
  }
  /** The ferry goes with the river. */
  private adrift(f: { s: Sprite }): Point { if (!this.sailed || f.s !== this.a.sprites.get('ferry')) return { x: 0, y: 0 }; const k = (performance.now() - this.sailed) / 1000; return project(Math.min(2.4, k * .5), k * k * .28); }
  /** Dust trickles from the ceiling where something is about to come down. */
  private drawDust(g: G, time: number) {
    for (const f of this.w.falls) if (f.round === this.w.round) f.places.forEach((p, i) => { if (i % 3) return; const c = this.at(p); g.fillStyle = '#d8c8a0'; for (let k = 0; k < 5; k++) { const u = (time / 900 + grain(p.x, p.y, k)) % 1; g.fillRect(Math.round(c.x + (grain(p.x, p.y, k + 9) - .5) * 30), Math.round(c.y - 60 + u * 60), 1, 2); } });
  }
  private shimmer(g: G, time: number, o: Point) {
    if (this.m.river === null) return;
    const [s0, s1] = this.m.stage;
    g.fillStyle = '#b4c8c440';
    for (let i = 0; i < 200; i++) {
      const k = (time / 2600 + grain(i, 1)) % 1, x = this.m.river + grain(i, 2) * 22, y = -14 + grain(i, 3) * 70 + k * 1.4;
      if (x < this.m.river + 2.8 && y > s0 && y < s1) continue;
      const p = project(x, y), n = Math.sin(k * Math.PI) * 7;
      if (n > 1) g.fillRect(Math.round(p.x + o.x - n / 2), Math.round(p.y + o.y), Math.round(n), 1);
    }
  }
  private drawSpills(g: G) {
    this.w.tiles.forEach((t, i) => {
      if (t.spill === 'none' && !t.wet && !t.ash && !t.slick && !t.flour) return;
      const p = { x: i % this.w.width, y: Math.floor(i / this.w.width) }, c = this.at(p);
      const blot = (color: string, size: number, n: number) => { g.fillStyle = color; for (let k = 0; k < n; k++) { const a = grain(p.x, p.y, k) * 6.28, r = Math.sqrt(grain(p.x, p.y, k + 20)); g.beginPath(); g.ellipse(c.x + Math.cos(a) * r * 22, c.y + Math.sin(a) * r * 11, size * (1 + grain(p.x, p.y, k + 40)), size * .5 * (1 + grain(p.x, p.y, k + 40)), 0, 0, 7); g.fill(); } };
      if (t.ash) { blot('#1a1613b0', 10, 14); blot('#5a524a55', 4, 8); }
      if (t.wet && t.ground !== 'wall') { blot('#24343c55', 9, 12); blot('#7f9aa04d', 5, 5); blot('#c4d4d255', 1.5, 4); }
      if (t.slick && t.fire) blot('#17130ed0', 9, 10);
      if (t.spill === 'oil') { blot('#17130ed0', 9, 12); blot('#6a614a66', 2, 5); }
      if (t.spill === 'straw') { for (let k = 0; k < 46; k++) { const a = grain(p.x, p.y, k) * 3.14, u = c.x + (grain(p.x, p.y, k + 60) - .5) * 56, v = c.y + (grain(p.x, p.y, k + 120) - .5) * 26; g.strokeStyle = k % 3 ? '#b89c54' : '#8a713a'; g.lineWidth = 1; g.beginPath(); g.moveTo(u, v); g.lineTo(u + Math.cos(a) * 6, v + Math.sin(a) * 3); g.stroke(); } }
      if (t.spill === 'brandy') blot('#8a6a3a55', 6, 9);
      if (t.flour) blot('#f0ece0a0', 7, 14);
      if (t.spill === 'powder') { blot('#1f1c19b0', 3, 16); g.fillStyle = '#0f0d0c'; for (let k = 0; k < 60; k++) g.fillRect(c.x + (grain(p.x, p.y, k) - .5) * 44, c.y + (grain(p.x, p.y, k + 70) - .5) * 20, 1, 1); }
    });
  }
  private circle(g: G, c: Point, color: string, time: number) {
    g.strokeStyle = '#1a140cc0'; g.lineWidth = 3; g.beginPath(); g.ellipse(c.x, c.y, 17, 9, 0, 0, 7); g.stroke();
    g.strokeStyle = color; g.lineWidth = 1.5; g.setLineDash([8, 4]); g.lineDashOffset = -time / 60; g.beginPath(); g.ellipse(c.x, c.y, 17, 9, 0, 0, 7); g.stroke(); g.setLineDash([]);
  }
  private diamond(g: G, c: Point, s: number) { g.beginPath(); g.moveTo(c.x, c.y - (TH / 2) * s); g.lineTo(c.x + (TW / 2) * s, c.y); g.lineTo(c.x, c.y + (TH / 2) * s); g.lineTo(c.x - (TW / 2) * s, c.y); g.closePath(); }
  private drawMarks(g: G) {
    for (const m of this.overlay.tiles) { const c = this.at(m.at); g.strokeStyle = m.color; g.lineWidth = 1; g.globalAlpha = .85; this.diamond(g, c, .9); g.stroke(); g.globalAlpha = 1; }
    this.overlay.path.forEach((p, i) => {
      const c = this.at(p), stop = this.overlay.stops.includes(i);
      g.fillStyle = '#17110ac0'; g.beginPath(); g.ellipse(c.x, c.y + 1, stop ? 7 : 4, stop ? 4 : 2.5, 0, 0, 7); g.fill();
      g.fillStyle = this.overlay.pathOk ? '#e8d98a' : '#c8553d'; g.beginPath(); g.ellipse(c.x, c.y, stop ? 6 : 3, stop ? 3.2 : 1.8, 0, 0, 7); g.fill();
    });
  }
  private where(id: string, p: Pos, time: number): Point {
    const s = this.slide.get(id);
    if (!s) return this.at(p);
    const k = Math.min(1, (time - s.t) / s.dur), a = this.at(s.from), b = this.at(s.to);
    return { x: Math.round(a.x + (b.x - a.x) * k), y: Math.round(a.y + (b.y - a.y) * k) };
  }
  private fuse(g: G, c: Point, time: number, left: number) {
    for (let i = 0; i < 5; i++) { const a = grain(i, Math.floor(time / 60)) * 6.28, r = grain(i, Math.floor(time / 60), 3) * 9; g.fillStyle = ['#fff2b0', '#ffc04a', '#ff7a2a'][i % 3]; g.fillRect(Math.round(c.x + 4 + Math.cos(a) * r), Math.round(c.y - 11 + Math.sin(a) * r), 2, 2); }
    this.text(g, left >= 2 ? '2' : '1', c.x + 1, c.y - 24, left >= 2 ? '#ffd98a' : '#ff7a5a', 15);
  }
  private drawFx(g: G, time: number) {
    this.fx = this.fx.filter((f) => time - f.t < f.dur);
    for (const f of this.fx) {
      const k = Math.max(0, (time - f.t) / f.dur), a = this.at(f.from), b = this.at(f.to), lerp = (q: number) => ({ x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q });
      if (f.kind === 'blast' || f.kind === 'flash') {
        const s = this.a.sprites.get(f.kind === 'blast' ? `blast-${Math.min(13, Math.floor(k * 14))}` : `flash-${Math.min(5, Math.floor(k * 6))}`);
        if (s) { if (f.r > 1) {
          g.save(); g.translate(b.x, b.y); g.scale(1.6, 1.6); this.blitRaw(g, s); g.restore();
          // A whole keg throws fire over the tiles around it, a moment later.
          for (let i = 0; i < 6; i++) { const q = k * 1.35 - .1 - .05 * i, n = this.a.sprites.get(`blast-${Math.min(13, Math.floor(q * 14))}`), v = i * 1.05 + .4; if (n && q >= 0 && q < 1) this.blit(g, n, { x: Math.round(b.x + Math.cos(v) * 74), y: Math.round(b.y + Math.sin(v) * 36) }, 'body'); }
        } else this.blit(g, s, { x: b.x, y: b.y - (f.kind === 'flash' ? 22 : 0) }, 'body'); }
        g.fillStyle = '#33271a'; if (f.kind === 'blast') for (let i = 0; i < 20; i++) { const t = i * .63 + 1, R = (20 + f.r * 34) * k * (.6 + grain(i, 4) * .8); g.fillRect(Math.round(b.x + Math.cos(t) * R), Math.round(b.y - 12 + Math.sin(t) * R * .5 - Math.sin(k * 3.1) * 46 * grain(i, 5)), 2, 2); }
      } else if (f.kind === 'shot') {
        const p = lerp(k), q = lerp(Math.max(0, k - .12)); g.strokeStyle = '#1a140c90'; g.lineWidth = 3; g.beginPath(); g.moveTo(q.x, q.y - 27); g.lineTo(p.x, p.y - 27); g.stroke();
        g.strokeStyle = f.what === 'arquebus' || f.what === 'pistol' ? '#ffd890' : '#d9c9a0'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(q.x, q.y - 28); g.lineTo(p.x, p.y - 28); g.stroke();
      } else if (f.kind === 'throw') {
        const p = lerp(k), s = this.a.sprites.get(f.what === 'grenade' ? 'grenade' : f.what === 'stone' ? 'stone-1' : f.what ?? 'stone-1'); if (s) this.blit(g, s, { x: p.x, y: p.y - 22 * (1 - k) - Math.sin(k * Math.PI) * 62 }, 'body');
        if (f.what === 'grenade') { g.fillStyle = '#ffc04a'; g.fillRect(p.x + 3, p.y - 34 * (1 - k) - Math.sin(k * Math.PI) * 62, 2, 2); }
      } else if (f.kind === 'splash') {
        g.fillStyle = '#cfe0dc'; for (let i = 0; i < 26; i++) { const t = i * .5, R = 26 * k * (.4 + grain(i, 6)); g.fillRect(Math.round(b.x + Math.cos(t) * R), Math.round(b.y + Math.sin(t) * R * .5 - Math.sin(k * 3.14) * 30 * grain(i, 7)), 2, 2); }
      } else if (f.kind === 'birds') {
        // Up, and away from whatever that was.
        for (let i = 0; i < f.r; i++) { const u = grain(f.from.x + i, f.from.y, 3), q = Math.max(0, k - u * .12), s = 300 + 260 * grain(i, f.from.y, 4), a0 = (grain(i, f.from.x, 5) - .5) * 1.6 - (b.x < a.x ? 0 : Math.PI), x = a.x + (grain(i, 6) - .5) * 50 + Math.cos(a0) * s * q, y = a.y - 78 - 24 * grain(i, 7) - q * (230 + 90 * grain(i, 8)), flap = Math.sin(time / 38 + i * 2) * 3; if (q > 0) { g.strokeStyle = '#1c1814'; g.lineWidth = 1.4; g.globalAlpha = Math.min(1, (1 - k) * 4); g.beginPath(); g.moveTo(x - 4, y - flap); g.lineTo(x, y); g.lineTo(x + 4, y - flap); g.stroke(); g.globalAlpha = 1; } }
      } else if (f.kind === 'gust') {
        g.strokeStyle = f.what === 'jet' ? '#a9d4e6' : '#e6e8df'; g.lineWidth = f.what === 'jet' ? 2 : 1; g.globalAlpha = .75 * (1 - k);
        for (let i = -2; i < 3; i++) { const p = lerp(k * .7), q = lerp(Math.min(1, k * .7 + .4)); g.beginPath(); g.moveTo(p.x, p.y - 18 + i * 7); g.quadraticCurveTo((p.x + q.x) / 2, (p.y + q.y) / 2 - 24 + i * 7, q.x, q.y - 18 + i * 7); g.stroke(); }
        g.globalAlpha = 1;
      }
    }
  }
  private blitRaw(g: G, s: Sprite) { g.drawImage(s.body, s.x, s.y, s.w, s.h, -s.ax, -s.ay, s.w, s.h); }
  private drawPointer(g: G) {
    const l = this.overlay.line, r = this.overlay.arrow;
    if (l) { const a = this.at(l.from), b = this.at(l.to); for (const [c, w] of [['#17110ab0', 3], [l.color, 1]] as const) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(a.x, a.y - 26); g.lineTo(b.x, b.y - 22); g.stroke(); } g.setLineDash([]); }
    if (r) {
      const a = this.at(r.at), d = DIRS[r.dir], e = project(d.x * 1.3, d.y * 1.3), n = Math.hypot(e.x, e.y) || 1, ux = e.x / n, uy = e.y / n, tx = a.x + e.x, ty = a.y - 6 + e.y;
      for (const [c, w] of [['#17110ac0', 5], ['#b99ae0', 2]] as const) { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a.x + ux * 12, a.y - 6 + uy * 12); g.lineTo(tx, ty); g.stroke(); g.beginPath(); const q = w > 3 ? 11 : 8; g.moveTo(tx + ux * q, ty + uy * q); g.lineTo(tx - uy * q * .6, ty + ux * q * .6); g.lineTo(tx + uy * q * .6, ty - ux * q * .6); g.fill(); }
    }
  }
  /** A line from whoever did it to whoever felt it, with an arrow head and what it cost. */
  private drawTrace(g: G, t: Trace, n: number, strong: boolean) {
    const b = this.at(t.to), color = t.ours ? '#ff7a5a' : '#c9bda0', to = { x: b.x, y: b.y - 24 }; let a: Point | null = null;
    if (t.from) { const q = this.at(t.from); a = { x: q.x, y: q.y - (t.what === 'blast' ? 6 : 28) }; } else if (t.dir !== undefined) { const d = project(DIRS[t.dir].x * 2.2, DIRS[t.dir].y * 2.2); a = { x: to.x + d.x, y: to.y + d.y }; }
    g.globalAlpha = strong ? 1 : t.ours ? .85 : .4;
    if (a && Math.hypot(a.x - to.x, a.y - to.y) > 14) {
      const l = Math.hypot(to.x - a.x, to.y - a.y), ux = (to.x - a.x) / l, uy = (to.y - a.y) / l, end = { x: to.x - ux * 11, y: to.y - uy * 11 };
      for (const [c, w] of [['#120c08', 5], [color, 2]] as const) {
        g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.setLineDash(t.from ? t.what === 'throw' ? [2, 5] : [] : [3, 4]);
        g.beginPath(); g.moveTo(a.x, a.y); if (t.what === 'throw') g.quadraticCurveTo((a.x + end.x) / 2, Math.min(a.y, end.y) - 46, end.x, end.y); else g.lineTo(end.x, end.y); g.stroke(); g.setLineDash([]);
        const s = w > 3 ? 11 : 8; g.beginPath(); g.moveTo(end.x + ux * s * .7, end.y + uy * s * .7); g.lineTo(end.x - ux * s * .5 - uy * s * .6, end.y - uy * s * .5 + ux * s * .6); g.lineTo(end.x - ux * s * .5 + uy * s * .6, end.y - uy * s * .5 - ux * s * .6); g.closePath(); g.fill();
      }
      if (!t.from) this.text(g, '?', a.x, a.y - 4, color, 14);
    }
    // Above the bar of whoever it was, and never on somebody else's.
    const p = this.w.people.find((q) => same(q, t.to) && q.condition !== 'dead');
    if (t.n) this.text(g, `−${t.n}`, b.x, b.y - (!p || p.condition !== 'able' ? 34 : p.low ? 47 : 65) - n * 14, color, strong ? 17 : 15);
    g.globalAlpha = 1;
  }
  private drawTraces(g: G) {
    const seen = new Map<string, number>(), one = (t: Trace, strong: boolean) => { const k = key(t.to), n = seen.get(k) ?? 0; seen.set(k, n + 1); this.drawTrace(g, t, n, strong); };
    if (this.overlay.event) return one(this.overlay.event, true);
    // Other people's quarrels first, so that ours lie on top.
    for (const t of [...this.traces].sort((a, b) => Number(a.ours) - Number(b.ours))) one(t, false);
  }
  /** Everything around an area. A barrel in the middle of it is not around it. */
  private rim: { of: Set<string>; tiles: Set<string> } | null = null;
  private outside(area: Set<string>): Set<string> {
    if (this.rim?.of === area) return this.rim.tiles;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const k of area) { const [x, y] = k.split(',').map(Number); x0 = Math.min(x0, x - 1); y0 = Math.min(y0, y - 1); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1); }
    const seen = new Set([`${x0},${y0}`]), queue = [[x0, y0]];
    for (let i = 0; i < queue.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = queue[i][0] + dx, y = queue[i][1] + dy, k = `${x},${y}`; if (x < x0 || y < y0 || x > x1 || y > y1 || seen.has(k) || area.has(k)) continue; seen.add(k); queue.push([x, y]); }
    this.rim = { of: area, tiles: seen }; return seen;
  }
  /** The ground of every way out: paler than the rest, with an edge. Where outside is enough, the edge runs around the house. */
  private drawExits(g: G) {
    const inn = this.w.goal === 'outside', tiles = inn ? [] : this.exits; if (this.m.id === 'camp') return;
    const set = new Set(tiles.map((p) => key(p))), edge = new Path2D();
    const corner = (c: Point) => ({ E: { x: c.x + TW / 2, y: c.y }, W: { x: c.x - TW / 2, y: c.y }, N: { x: c.x, y: c.y - TH / 2 }, S: { x: c.x, y: c.y + TH / 2 } });
    const rim = (p: Pos, end: (q: Pos) => boolean) => { const { E, W, N, S } = corner(this.at(p)); for (const [dx, dy, a, b] of [[1, 0, E, S], [0, 1, S, W], [-1, 0, W, N], [0, -1, N, E]] as const) if (end({ x: p.x + dx, y: p.y + dy })) { edge.moveTo(a.x, a.y); edge.lineTo(b.x, b.y); } };
    g.save(); g.fillStyle = '#fff3b8'; g.globalAlpha = .16;
    for (const p of tiles) { this.diamond(g, this.at(p), 1); g.fill(); rim(p, (q) => inside(this.w, q) && !set.has(key(q))); }
    if (inn) for (let y = 0; y < this.w.height; y++) for (let x = 0; x < this.w.width; x++) { const p = { x, y }; if (tileAt(this.w, p).roof || tileAt(this.w, p).ground === 'wall') continue; rim(p, (q) => inside(this.w, q) && (tileAt(this.w, q).roof || tileAt(this.w, q).ground === 'wall')); }
    g.setLineDash([9, 6]); for (const [c, w, a] of [['#120c08', 4, .45], ['#ffe9a0', 2, .95]] as const) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.stroke(edge); }
    g.restore();
  }
  /** The edge of everything within walking range. */
  private drawRange(g: G) {
    const r = this.overlay.range; if (!r || r.tiles.size < 2) return;
    const path = new Path2D(), outer = this.outside(r.tiles), out = (x: number, y: number) => outer.has(`${x},${y}`);
    for (const k of r.tiles) {
      const [x, y] = k.split(',').map(Number), c = this.at({ x, y }), E = { x: c.x + TW / 2, y: c.y }, W = { x: c.x - TW / 2, y: c.y }, N = { x: c.x, y: c.y - TH / 2 }, S = { x: c.x, y: c.y + TH / 2 };
      for (const [dx, dy, a, b] of [[1, 0, E, S], [0, 1, S, W], [-1, 0, W, N], [0, -1, N, E]] as const) if (out(x + dx, y + dy)) { path.moveTo(a.x, a.y); path.lineTo(b.x, b.y); }
    }
    g.lineCap = 'round'; for (const [c, w, a] of [['#120c08', 4, .5], [r.color, 1.5, .9]] as const) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.stroke(path); } g.globalAlpha = 1; g.lineCap = 'butt';
  }
  private text(g: G, t: string, x: number, y: number, color: string, size: number) {
    g.font = `bold ${size}px ${FONT}`; g.textAlign = 'center';
    g.fillStyle = '#0d0a07'; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) g.fillText(t, x + dx, y + dy);
    g.fillStyle = color; g.fillText(t, x, y);
  }
  /** A ring on the ground, and an arrow above it that nobody can miss. */
  private drawPoint(g: G, p: Pos, time: number) {
    const c = this.at(p), k = (Math.sin(time / 260) + 1) / 2, y = c.y - 64 - k * 7;
    for (const [col, w] of [['#1a0f08', 5], ['#ffd860', 2.5]] as const) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(c.x, c.y, 24 + k * 4, 12 + k * 2, 0, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(c.x, y + 16); g.lineTo(c.x - 9, y + 4); g.lineTo(c.x - 3.5, y + 4); g.lineTo(c.x - 3.5, y - 9); g.lineTo(c.x + 3.5, y - 9); g.lineTo(c.x + 3.5, y + 4); g.lineTo(c.x + 9, y + 4); g.closePath(); g.fillStyle = '#ffd860'; g.strokeStyle = '#1a0f08'; g.lineWidth = 2; g.stroke(); g.fill();
  }
  /** Moonlight, and warm light around lamps, lanterns and fire. */
  private drawNight(g: G, time: number) {
    const W = this.small.width, H = this.small.height, d = this.dark; if (d.width !== W || d.height !== H) { d.width = W; d.height = H; }
    const n = d.getContext('2d')!; n.globalCompositeOperation = 'source-over'; n.fillStyle = 'rgb(104,116,164)'; n.fillRect(0, 0, W, H); n.globalCompositeOperation = 'lighter';
    const glow = (p: Pos, r: number, k: number) => { const c = this.at(p); if (c.x < -r || c.x > W + r || c.y < -r || c.y > H + r) return; const f = k * (.94 + .06 * Math.sin(time / 170 + p.x * 3 + p.y)), q = n.createRadialGradient(c.x, c.y - 22, 0, c.x, c.y - 22, r); q.addColorStop(0, `rgba(170,128,58,${f})`); q.addColorStop(1, 'rgba(170,128,58,0)'); n.fillStyle = q; n.beginPath(); n.ellipse(c.x, c.y - 22, r, r * .62, 0, 0, 7); n.fill(); };
    for (const p of this.m.lamps ?? []) { glow(p, 260, 1); glow(p, 150, .5); }
    for (const p of this.w.people) if (p.faction === 'blue' && p.condition === 'able' && this.shown(p)) glow(this.placeOf(p), 90, .7);
    this.w.tiles.forEach((t, i) => { if (t.fire) glow({ x: i % this.w.width, y: Math.floor(i / this.w.width) }, 120, .8); });
    g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(d, 0, 0); g.restore();
  }
  private drawSigns(g: G, time: number) {
    if (this.m.id !== 'camp') for (const p of this.w.people) {
      if (p.condition === 'dead' || !this.shown(p) || p.inWell) continue;
      const place = this.placeOf(p), c = this.where(p.id, place, time), top = c.y - (p.condition === 'able' ? (p.low ? 40 : 58) : 20);
      if (place !== p) { this.text(g, '?', c.x, top, '#cfc6b2', 14); continue; }
      if (p.inWater) { this.text(g, String(p.inWater), c.x, top, '#a8d8ff', 15); continue; }
      if (isOut(p)) { this.text(g, p.tied ? 'tied up' : p.out > 1 ? 'knocked out' : 'coming round', c.x, c.y + 14, p.tied ? '#c9bfa4' : '#ffe08a', 12); continue; }
      if (p.condition === 'down') { if (!p.stable) this.text(g, `bleeding: ${p.roundsLeft}`, c.x, c.y + 14, '#ff8a6a', 12); continue; }
      const full = 100 + 10 * (p.physical - 1), W = 26, h = Math.max(1, Math.round((W * p.health) / full));
      g.fillStyle = '#0d0a07'; g.fillRect(c.x - W / 2 - 1, top - 1, W + 2, 5); g.fillStyle = '#4a2018'; g.fillRect(c.x - W / 2, top, W, 3); g.fillStyle = COLOR[p.faction]; g.fillRect(c.x - W / 2, top, h, 3);
      const sign = p.weapon?.jammed ? 'jammed' : !p.weapon && p.faction !== 'folk' && p.faction !== 'team' ? 'unarmed' : p.prepared?.kind === 'overwatch' ? 'overwatch' : p.prepared?.kind === 'deflect' ? 'deflecting' : p.prepared?.kind === 'set-pike' ? 'braced' : p.prepared?.kind === 'parry' ? 'parrying' : p.prepared?.kind === 'sweep' ? 'sweeping' : p.legHurt ? 'limping' : p.frozen ? 'terrified' : '';
      if (sign) this.text(g, sign, c.x, top - 5, '#e2d6b4', 11);
    }
    this.floats = this.floats.filter((f) => time - f.t < 1400);
    for (const f of this.floats) { const c = this.at(f.p), k = (time - f.t) / 1400; g.globalAlpha = 1 - k ** 3; this.text(g, f.text, c.x + f.n * 14, c.y - 52 - k * 26, f.color, 17); g.globalAlpha = 1; }
    if (this.names) {
      for (const p of this.w.people) if (p.condition !== 'dead' && this.shown(p) && !p.inWell) { const c = this.where(p.id, this.placeOf(p), time); this.text(g, p.name, c.x, c.y + 14, COLOR[p.faction], 12); }
      const done = new Set<string>(); for (const t of this.w.things) if (!t.holder && t.mass !== 'fixed' && t.kind !== 'stall' && !done.has(key(t))) { done.add(key(t)); const c = this.at(t); this.text(g, nameOf(t), c.x, c.y + 4, '#b8ac8c', 10); }
    }
    const l = this.overlay.label;
    if (l) { const c = this.at(l.at); if (l.price) { this.text(g, String(l.price[0]), c.x - 11, c.y - 12, '#f0c860', 14); this.text(g, String(l.price[1]), c.x + 13, c.y - 12, '#9cc8f0', 14); } else this.text(g, l.text, c.x, c.y - 12, this.overlay.pathOk ? '#efe2a4' : '#ff9a80', 13); }
  }

  /** Bring something into view if it is close to the edge or outside. */
  private follow(p: Pos) {
    const c = this.at(p), W = this.small.width, H = this.small.height - this.panel / this.scale;
    if (c.x < W * .16 || c.x > W * .84 || c.y < H * .2 || c.y > H * .84) this.look(p);
  }
  /** Every playback has a number. Starting over makes the old ones stop at their next step. */
  private playing = 0;
  reset(w: World) {
    this.sailed = 0; this.blown.clear();
    this.playing++; this.w = w; this.overlay = blank(); this.shake = 0;
    this.slide.clear(); this.facing.clear(); this.acting.clear(); this.hurt.clear(); this.floats = []; this.fx = [];
  }
  turn(id: string, dir: number) { this.facing.set(id, dir); }
  face(id: string, to: Pos) { const p = person(this.w, id), d = p ? dirTo(p, to) : -1; if (d >= 0) this.facing.set(id, d); }
  /** Crows in the trees have opinions about gunfire. */
  private flush(p: Pos) {
    const l = this.w.things.filter((t) => t.kind === 'tree' && !t.burnt && flat(t, p) <= 16).sort((a, b) => flat(a, p) - flat(b, p)).slice(0, 3);
    for (const t of l) if (!this.fx.some((f) => f.kind === 'birds' && f.from.x === t.x && f.from.y === t.y)) this.fx.push({ kind: 'birds', from: { x: t.x, y: t.y }, to: { x: p.x, y: p.y }, t: performance.now(), dur: 2600, r: 3 + (t.x + t.y) % 4 });
  }
  /** Play a record on top of the present world, then switch to the new one. */
  async play(next: World, record: Entry[]) {
    if (INSTANT) { for (const e of record) if (!e.seenBy || e.seenBy.includes('team')) this.heard(e, next); this.w = next; return; }
    const mine = ++this.playing, over = () => mine !== this.playing;
    const vis = (e: Entry) => !e.seenBy || e.seenBy.includes('team'), count = new Map<string, number>();
    const step = async (id: string, from: Pos, to: Pos, dur: number, hop = false, turn = true) => {
      if (pace.hurry) dur /= 4;
      if (turn) { const d = dirTo(from, to); if (d >= 0) this.facing.set(id, d); }
      this.slide.set(id, { from, to, t: performance.now(), dur, hop }); this.follow(to);
      await new Promise((r) => setTimeout(r, dur));
      if (over()) return;
      // Only the picture moves here. The real change arrives with the next world.
      this.w = { ...this.w, people: this.w.people.map((p) => (p.id === id ? { ...p, x: to.x, y: to.y } : p)), things: this.w.things.map((t) => (t.id === id ? { ...t, x: to.x, y: to.y } : t)) };
      this.slide.delete(id);
    };
    const ran = new Set<Entry>();
    const add = (kind: Fx['kind'], from: Pos, to: Pos, dur: number, r = 0, what?: string) => this.fx.push({ kind, from, to, t: performance.now(), dur, r, what });
    for (const e of record) {
      if (over()) return;
      if (!vis(e)) continue;
      this.heard(e, this.w);
      switch (e.t) {
        case 'step': await step(e.who!, e.from!, e.at!, e.kind === 'jump' ? 320 : 150, e.kind === 'jump'); break;
        case 'push': if (e.kind === 'run') { if (ran.has(e)) break; const l = [e]; for (let i = record.indexOf(e) + 1; i < record.length && record[i].kind === 'run' && !l.some((o) => o.thing === record[i].thing); i++) l.push(record[i]); for (const o of l) ran.add(o); this.w = { ...this.w, things: this.w.things.map((t) => { const o = l.find((q) => q.thing === t.id); return o ? { ...t, facing: o.n! } : t; }) }; await Promise.all(l.map((o) => step(o.thing!, o.from!, o.at!, this.w.things.find((t) => t.id === e.thing)?.kind === 'lion' ? 260 : 115, false, false))); break; }
          if (e.from && e.at) await step((e.who ?? e.thing)!, e.from, e.at, 200, false, false); break;
        case 'shot': {
          const p = this.w.people.find((q) => q.x === e.from!.x && q.y === e.from!.y && q.condition === 'able');
          if (p) { this.face(p.id, e.at!); this.acting.set(p.id, { pose: 'aim', t: performance.now(), dur: 620 }); this.follow(p); await wait(260); }
          const d = Math.max(110, 20 * Math.hypot(e.at!.x - e.from!.x, e.at!.y - e.from!.y)); add('shot', e.from!, e.at!, d, 0, e.kind);
          if (e.kind === 'arquebus' || e.kind === 'pistol') { add('flash', e.from!, e.from!, 260); this.shake = 4; }
          await wait(d); break;
        }
        case 'throw': this.face(e.who!, e.at!); this.acting.set(e.who!, { pose: 'strike', t: performance.now(), dur: 480 }); await wait(180); add('throw', e.from!, e.at!, 560, 0, e.kind); this.follow(e.at!); await wait(560); break;
        case 'melee': this.face(e.who!, e.at!); this.acting.set(e.who!, { pose: 'strike', t: performance.now(), dur: 430 }); this.follow(e.at!); await wait(290); break;
        case 'noise': if ((e.n ?? 0) >= 4 && this.m.id !== 'inn') this.flush(e.at!); break;
        case 'note': if (e.kind === 'ferry-gone') { this.sailed = performance.now(); this.w = { ...this.w, ferry: next.ferry }; this.follow(e.at!); await wait(1800); } else if (e.kind === 'ferry' || e.kind === 'ox') { this.follow(e.at!); await wait(450); } else if (e.kind === 'lion') { const l = this.w.things.find((t) => t.kind === 'lion' && t.x === e.at!.x && t.y === e.at!.y); if (l) this.blown.add(l.id); await wait(300); } break;
        case 'gust': add('gust', e.at!, e.from!, 620, 0, e.kind); await wait(420); break;
        case 'blast': if (e.thing) this.w = { ...this.w, things: this.w.things.filter((t) => t.id !== e.thing) }; this.follow(e.at!); add('blast', e.at!, e.at!, 1150, e.radius!); this.shake = 8 + e.radius! * 5; await wait(330); break;
        case 'flash': add('flash', e.at!, e.at!, 380); if (e.kind === 'cannon') { this.shake = 14; add('flash', e.at!, e.at!, 700); } await wait(200); break;
        case 'break': if (e.kind === 'house') { this.follow(e.at!); this.shake = 14; await wait(500); } else if (e.kind === 'floes') { this.shake = 10; await wait(300); } else if (e.kind === 'ice') { this.shake = 3; } else if (e.thing) this.w = { ...this.w, things: this.w.things.filter((t) => t.id !== e.thing) }; break;
        case 'soak': if (e.kind === 'splash') { add('splash', e.at!, e.at!, 620); await wait(350); } break;
        case 'harm': {
          const n = count.get(e.who!) ?? 0, now = performance.now(); count.set(e.who!, n + 1); this.follow(e.at!);
          this.floats.push({ p: e.at!, n, text: e.n ? String(e.n) : 'armour', color: e.kind === 'overcharge' ? '#cba8f0' : '#ff8a6a', t: now }); this.hurt.set(e.who!, now + 140); await wait(190); break;
        }
        case 'down': case 'dead': await wait(320); break;
      }
    }
    if (!over()) this.w = next;
  }
  portrait(id: string): Sprite | undefined { return this.a.sprites.get(id); }
}
export { isWall, tileAt };
