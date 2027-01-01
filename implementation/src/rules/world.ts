import type { FactionId, House, Person, Pos, Thing, ThingKind, Tile, World } from './types.ts';
import { THINGS } from './data.ts';

export const FACTIONS: FactionId[] = ['team', 'folk', 'red', 'blue'];
export const DIRS: Pos[] = [
  { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: -1, y: 1 },
  { x: -1, y: 0 }, { x: -1, y: -1 }, { x: 0, y: -1 }, { x: 1, y: -1 },
];

export const inside = (w: World, p: Pos) => p.x >= 0 && p.y >= 0 && p.x < w.width && p.y < w.height;
export const tileAt = (w: World, p: Pos): Tile => w.tiles[p.y * w.width + p.x];
export const same = (a: Pos, b: Pos) => a.x === b.x && a.y === b.y;
export const key = (p: Pos) => `${p.x},${p.y}`;
export const at = (p: Pos): Pos => ({ x: p.x, y: p.y });
export const isWall = (w: World, p: Pos) => !inside(w, p) || tileAt(w, p).ground === 'wall';
export const houseOf = (w: World, p: Pos): House | undefined => w.houses.find((h) => !h.fallen && p.x >= h.x && p.x < h.x + h.w && p.y >= h.y && p.y < h.y + h.h);
export const levelAt = (w: World, p: Pos) => (inside(w, p) ? tileAt(w, p).height : 0);

/** Distance is the largest of the three offsets. */
export function distance(w: World, a: Pos, b: Pos): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(levelAt(w, a) - levelAt(w, b)));
}
export const flat = (a: Pos, b: Pos) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

export const person = (w: World, id: string): Person | undefined => w.people.find((p) => p.id === id);
export const thing = (w: World, id: string): Thing | undefined => w.things.find((t) => t.id === id);
export const able = (p: Person | undefined): p is Person => !!p && p.condition === 'able';
/** Knocked out or tied up, and not wounded. */
export const isOut = (p: Person) => p.condition === 'down' && (p.out > 0 || p.tied);
/** Down for now, but going to get up again without help. */
export const rises = (p: Person) => p.condition === 'down' && p.out > 0 && !p.tied;
export const ableAt = (w: World, p: Pos) => w.people.find((q) => q.condition === 'able' && same(q, p));
export const peopleAt = (w: World, p: Pos) => w.people.filter((q) => q.condition !== 'dead' && same(q, p));
export const looseAt = (w: World, p: Pos) => w.things.filter((t) => !t.holder && !t.hangs && same(t, p));
export const isWater = (w: World, p: Pos) => inside(w, p) && tileAt(w, p).ground === 'water';
const RIVER = { id: 'river', kind: 'well', mass: 'fixed', cover: 'none', blocks: true, toughness: null, guard: 0 } as unknown as Thing;
/** What stops somebody from walking here. The river counts, although it is not a thing. */
export const blockerAt = (w: World, p: Pos): Thing | undefined => (isWater(w, p) ? RIVER : w.things.find((t) => t.blocks && !t.holder && !t.hangs && same(t, p)));
export const coverAt = (w: World, p: Pos) => w.things.find((t) => t.cover !== 'none' && !t.holder && !t.hangs && same(t, p));
export const feud = (a: FactionId, b: FactionId) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export const hostile = (w: World, a: { faction: FactionId }, b: { faction: FactionId }) => a.faction !== b.faction && w.feuds.includes(feud(a.faction, b.faction));
/** Nobody sees through these, and no smoke gets past them. */
export const shut = (t: Thing | undefined) => !!t && !t.open && (t.kind === 'gate' || t.kind === 'panel' || t.kind === 'door' || t.kind === 'iron-door');
export const shutAt = (w: World, p: Pos) => w.things.some((t) => shut(t) && same(t, p));
export const onIce = (w: World, p: Pos) => inside(w, p) && tileAt(w, p).ground === 'ice';
/** Something that does not move, close enough to hold on to. */
export const anchored = (w: World, p: Pos) => DIRS.some((d) => { const q = add(p, d); return inside(w, q) && (isWall(w, q) || w.things.some((t) => !t.holder && (t.mass === 'fixed' || t.mass === 'heavy') && same(t, q)) || !onIce(w, q) && !isWater(w, q)); });
/** Something heavy enough to push against. */
export const braced = (w: World, p: Pos) => DIRS.some((d) => { const q = add(p, d); return isWall(w, q) || w.things.some((t) => !t.holder && !t.hangs && (t.mass === 'fixed' || t.mass === 'heavy') && same(t, q)); });
/** What somebody can swing from on the way from one place to another: a crane, a tree, a mast, the eaves of a house, or the beams of a roof. */
export function overhead(w: World, a: Pos, b: Pos, reach: number): Thing | 'beam' | null {
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, near = (q: Pos) => flat(q, a) <= reach && Math.max(Math.abs(q.x - mid.x), Math.abs(q.y - mid.y)) <= 3;
  if (tileAt(w, a).roof && tileAt(w, b).roof) return 'beam';
  if (tileAt(w, a).roof || tileAt(w, b).roof) return null;
  const t = w.things.filter((o) => !o.holder && !o.burnt && (o.kind === 'crane' || o.kind === 'tree' || o.kind === 'barge') && near(o)).sort((p, q) => flat(p, a) - flat(q, a))[0];
  if (t) return t;
  return w.houses.some((h) => !h.fallen && near({ x: Math.max(h.x, Math.min(h.x + h.w - 1, a.x)), y: Math.max(h.y, Math.min(h.y + h.h - 1, a.y)) })) ? 'beam' : null;
}
/** Neither a wall, nor a roof, nor the river: a place where rain falls. */
export const outside = (w: World, p: Pos) => !isWall(w, p) && !tileAt(w, p).roof;

export const add = (a: Pos, d: Pos, n = 1): Pos => ({ x: a.x + d.x * n, y: a.y + d.y * n });

/** The nearest of the eight directions. A tie goes to the straight one. */
export function dirTo(a: Pos, b: Pos): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (!dx && !dy) return -1;
  const ax = Math.abs(dx), ay = Math.abs(dy);
  // tan(22.5 degrees): below this the shorter offset does not count
  const T = Math.SQRT2 - 1;
  const sx = ax > ay * T + 1e-9 ? Math.sign(dx) : 0;
  const sy = ay > ax * T + 1e-9 ? Math.sign(dy) : 0;
  return DIRS.findIndex((d) => d.x === sx && d.y === sy);
}

/** Two solid walls that touch at a corner close the gap between them. */
export function cornerClosed(w: World, a: Pos, b: Pos): boolean {
  if (a.x === b.x || a.y === b.y) return false;
  const p = { x: b.x, y: a.y }, q = { x: a.x, y: b.y }, one = isWall(w, p), two = isWall(w, q);
  // A closed door in the corner is no gap either.
  return one && two || one && shutAt(w, q) || two && shutAt(w, p);
}

/** Tiles after `a`, up to and including `b`. The same tiles in both directions. */
export function line(a: Pos, b: Pos): Pos[] {
  const n = flat(a, b);
  if (n === 0) return [];
  const swap = b.y < a.y || (b.y === a.y && b.x < a.x);
  const s = swap ? b : a, e = swap ? a : b;
  const out: Pos[] = [];
  for (let i = 0; i <= n; i++) {
    out.push({ x: Math.floor(s.x + ((e.x - s.x) * i) / n + 0.5), y: Math.floor(s.y + ((e.y - s.y) * i) / n + 0.5) });
  }
  if (swap) out.reverse();
  return out.slice(1);
}

export function makeThing(w: { nextId: number; things: Thing[] }, kind: ThingKind, p: Pos, extra: Partial<Thing> = {}): Thing {
  const t: Thing = { ...structuredClone(THINGS[kind]), id: `${kind}-${w.nextId++}`, kind, x: p.x, y: p.y, ...extra };
  w.things.push(t);
  return t;
}

/** The tiles closest to a place on foot, water and smoke included. Shut doors stop it. */
export function spread(w: World, from: Pos[], steps: number, most = Infinity, may: (p: Pos) => boolean = () => true): Pos[] {
  const seen = new Set(from.map(key)), out = [...from];
  for (let i = 0, end = out.length, s = 0; s < steps && i < out.length; s++) {
    for (; i < end; i++) for (const d of [0, 2, 4, 6, 1, 3, 5, 7]) {
      const q = add(out[i], DIRS[d]);
      if (seen.has(key(q)) || isWall(w, q) || shutAt(w, q) || cornerClosed(w, out[i], q) || !may(q)) continue;
      if (d % 2 && (shutAt(w, { x: q.x, y: out[i].y }) || shutAt(w, { x: out[i].x, y: q.y }))) continue;
      if (out.length >= most) return out;
      seen.add(key(q)); out.push(q);
    }
    end = out.length;
  }
  return out;
}

export function removeThing(w: World, id: string) {
  const i = w.things.findIndex((t) => t.id === id);
  if (i >= 0) w.things.splice(i, 1);
  for (const p of w.people) if (p.holding === id) p.holding = null;
  if (w.help?.door === id) w.help = null;
}

/** Whether somebody could end a move here. */
export function canStand(w: World, p: Pos, who?: string): boolean {
  if (isWall(w, p) || blockerAt(w, p)) return false;
  const q = ableAt(w, p);
  return !q || q.id === who;
}

export type Reach = { cost: number; prev: number; stamina: number };

/**
 * Tiles reachable within `limit` steps. Allies and people who are down can be passed.
 * One level up per step is possible, going down is not (that takes a jump).
 */
export function reachable(w: World, who: Person, limit: number, blocked?: (p: Pos) => boolean): Map<string, { at: Pos; steps: number; path: Pos[]; climbs: number }> {
  const start = at(who);
  const seen = new Map<string, { at: Pos; steps: number; path: Pos[]; climbs: number }>();
  seen.set(key(start), { at: start, steps: 0, path: [], climbs: 0 });
  let edge = [seen.get(key(start))!];
  for (let s = 1; s <= limit && edge.length; s++) {
    const next: typeof edge = [];
    for (const e of edge) {
      for (const d of [0, 2, 4, 6, 1, 3, 5, 7]) {
        const p = add(e.at, DIRS[d]);
        if (seen.has(key(p)) || isWall(w, p) || blockerAt(w, p) || cornerClosed(w, e.at, p)) continue;
        const up = levelAt(w, p) - levelAt(w, e.at);
        if (up > 1 || up < 0) continue;
        const q = ableAt(w, p);
        if (q && hostile(w, q, who)) continue;
        if (blocked?.(p)) continue;
        const r = { at: p, steps: s, path: [...e.path, p], climbs: e.climbs + up };
        seen.set(key(p), r);
        next.push(r);
      }
    }
    edge = next;
  }
  for (const [k, r] of [...seen]) if (r.steps && !canStand(w, r.at, who.id)) seen.delete(k);
  return seen;
}
