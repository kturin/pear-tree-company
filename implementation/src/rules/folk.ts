// People who are not part of any fight. They run from it, by the way that looks best to them, and they are often wrong.
import type { Action, Person, Pos, World } from './types.ts';
import { BLAST, EARSHOT } from './data.ts';
import { able, add, coverAt, DIRS, distance, flat, hostile, inside, key, person, reachable, same, tileAt } from './world.ts';
import { objection, stepsOf, strideOf } from './actions.ts';

/** People with weapons who have somebody to use them on. */
const fighters = (w: World) => w.people.filter((q) => able(q) && q.faction !== 'folk' && q.weapon && w.people.some((o) => able(o) && hostile(w, q, o)));

/** Steel this close turns the knees to water. */
export const PANIC = 2;
export const petrified = (w: World, p: Person) => !p.bound && fighters(w).some((q) => distance(w, p, q) <= PANIC);

/** How little somebody wants to be here. */
function fear(w: World, p: Pos, armed: Person[]): number {
  let n = 0;
  if (tileAt(w, p).fire) n += 60;
  else for (const d of DIRS) { const q = add(p, d); if (inside(w, q) && tileAt(w, q).fire) { n += 12; break; } }
  for (const t of w.things) {
    if (t.holder) continue;
    const d = flat(t, p);
    if (t.burning && d <= 1) n += 8;
    if (t.fuse && d <= BLAST.grenade.radius + 1) n += 50;
    if (t.kind === 'powder-cask' && t.burning && d <= 3) n += 60;
  }
  for (const q of armed) { const d = flat(q, p); if (d <= 4) n += 6 * (5 - d); }
  return n;
}
/** One action at a time, like everybody else. `done` counts the moves of this turn. */
export function flee(w: World, id: string, done: number): Action | null {
  const p = person(w, id)!;
  if (!able(p) || p.frozen || p.inWater) return null;
  const ok = (a: Action) => (objection(w, a) === null ? a : null);
  if (done >= 1) return null;
  // Somebody told them to stay in the corner with their heads down.
  if (w.goal === 'stand' && !p.panic && !p.bound) return p.low ? null : ok({ type: 'stance', who: id });
  if (p.low) return ok({ type: 'stance', who: id });
  const armed = fighters(w), far = reachable(w, p, 80, (q) => tileAt(w, q).fire > 0 || tileAt(w, q).ground === 'ice' && tileAt(w, q).ice < 4), spots = [...far.values()];
  const go = (path: Pos[]): Action | null => {
    const n = [...path.slice(0, stepsOf(p, 'walk'))];
    while (n.length && w.people.some((q) => q !== p && able(q) && same(q, n[n.length - 1]))) n.pop();
    return n.length ? ok({ type: 'walk', who: id, path: n }) ?? ok({ type: 'walk', who: id, path: n.slice(0, strideOf(p)) }) : null;
  };
  /** Safe steps count once, frightening ones more. */
  const cost = (path: Pos[]) => path.reduce((s, q) => s + 1 + fear(w, q, armed) * .25, 0);
  const near = (to: Pos) => spots.filter((r) => flat(r.at, to) <= 1).sort((a, b) => flat(a.at, to) - flat(b.at, to) || a.steps - b.steps)[0] ?? spots.sort((a, b) => flat(a.at, to) - flat(b.at, to) || a.steps - b.steps)[0];
  // Nobody runs into the arms of soldiers on purpose. A way out that leads past them does not count.
  const exits = w.gate.map((g) => far.get(key(g))).filter((r) => !!r).map((r) => ({ r, c: cost(r.path) })).filter((e) => e.c <= e.r.steps * 1.4 + 9).sort((a, b) => a.c - b.c);
  // Whoever is close to a way out takes it, whatever anybody says.
  if (exits[0] && exits[0].r.steps <= stepsOf(p, 'walk')) return go(exits[0].r.path);
  // Away from the noise, wherever that is.
  if (p.panic) {
    const from = p.panic.from, r = spots.filter((q) => q.steps && q.steps <= stepsOf(p, 'walk')).map((q) => ({ q, c: -flat(q.at, from) * 3 + fear(w, q.at, armed) * .5 })).sort((a, b) => a.c - b.c)[0];
    if (r) return go(r.q.path);
  }
  if (p.bound && p.bound.until >= w.round) {
    const to = typeof p.bound.to === 'string' ? person(w, p.bound.to) : p.bound.to, r = to && near(to);
    if (r && r.steps && flat(p, to) > 1) return go(r.path);
    if (r && typeof p.bound.to === 'string') return null;
  }
  if (exits[0]) return go(exits[0].r.path);
  // The ferry is where everybody came from, so that is where everybody runs, shut or not.
  const doors = w.things.filter((t) => t.kind === 'gate').map((t) => near(t)).filter((r) => !!r).sort((a, b) => cost(a.path) - cost(b.path));
  const door = doors.find((r) => w.things.some((t) => t.kind === 'gate' && flat(t, r.at) <= 2));
  if (door && flat(door.at, p) > 0 && !w.things.some((t) => t.kind === 'gate' && flat(t, p) <= 1)) return go(door.path);
  if (door && w.things.some((t) => t.kind === 'gate' && flat(t, p) <= 1)) return null;
  // No way out. Then away from the noise, and behind something.
  const here = fear(w, p, armed) + (coverAround(w, p) ? 0 : 6);
  const best = spots.filter((r) => r.steps <= stepsOf(p, 'walk')).map((r) => ({ r, c: fear(w, r.at, armed) + (coverAround(w, r.at) ? 0 : 6) + r.steps * .3 })).sort((a, b) => a.c - b.c)[0];
  if (best && best.c < here - 1) return go(best.r.path);
  return ok({ type: 'stance', who: id });
}
const coverAround = (w: World, p: Pos) => w.things.some((t) => !t.holder && !t.burning && flat(t, p) === 1 && !!coverAt(w, t));
/** People within earshot of somebody who shouts. */
export const hearers = (w: World, p: Person) => w.people.filter((q) => q.faction === 'folk' && able(q) && distance(w, p, q) <= EARSHOT);
