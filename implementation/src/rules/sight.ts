import type { FactionId, Person, Pos, World } from './types.ts';
import { SIGHT } from './data.ts';
import { able, ableAt, at, cornerClosed, coverAt, FACTIONS, shutAt, flat, isWall, levelAt, line, same, tileAt, distance } from './world.ts';

export type Visibility = 'clear' | 'partial' | 'hidden';

/** Only solid walls, floors and distance hide something. Cover and smoke shorten the distance. */
export function visibility(w: World, from: Pos, to: Pos, subjectLow = false): Visibility {
  if (same(from, to)) return 'clear';
  const top = Math.max(levelAt(w, from), levelAt(w, to));
  const path = line(from, to);
  let prev = from, clouds = 0, covered = false;
  path.forEach((t, i) => {
    const last = i === path.length - 1;
    if (isWall(w, t) || cornerClosed(w, prev, t) || (!last && levelAt(w, t) > top)) clouds = Infinity;
    if (tileAtSafe(w, t)?.smoke) clouds++;
    if (!last) {
      const c = coverAt(w, t);
      // A closed gate is as good as a wall.
      if (shutAt(w, t)) clouds = Infinity;
      if (c?.cover === 'high' && i > 0) covered = true;
      if (c?.cover === 'low' && subjectLow && i === path.length - 2 && levelAt(w, from) <= levelAt(w, to)) covered = true;
    }
    prev = t;
  });
  if (clouds === Infinity) return 'hidden';
  let limit = covered ? SIGHT / 2 : SIGHT;
  limit -= 8 * clouds;
  if (tileAt(w, from).smoke) limit = Math.min(limit, 1);
  if (distance(w, from, to) > limit) return 'hidden';
  return covered || clouds ? 'partial' : 'clear';
}
const tileAtSafe = (w: World, p: Pos) => (isWall(w, p) ? undefined : tileAt(w, p));

export const seesPerson = (w: World, a: Person, b: Person) => able(a) && (!b.hidden || a.faction === b.faction || distance(w, a, b) <= 1) && visibility(w, a, b, b.low || b.condition !== 'able') !== 'hidden';
export const seesPlace = (w: World, a: Person, p: Pos) => able(a) && visibility(w, a, p) !== 'hidden';

/** People of one side share their eyes. */
export function sideSeesPlace(w: World, f: FactionId, p: Pos): boolean {
  return w.people.some((q) => q.faction === f && seesPlace(w, q, p));
}
export function sideSeesPerson(w: World, f: FactionId, b: Person): boolean {
  return b.faction === f || w.people.some((q) => q.faction === f && seesPerson(w, q, b));
}
export const watchers = (w: World, p: Pos): FactionId[] => FACTIONS.filter((f) => sideSeesPlace(w, f, p));

/** Everyone looks around. Called after every committed action. */
export function notice(w: World) {
  for (const f of FACTIONS) {
    for (const b of w.people) {
      if (b.faction === f || b.condition === 'dead') continue;
      if (sideSeesPerson(w, f, b)) w.known[f][b.id] = { x: b.x, y: b.y, round: w.round };
      else {
        const k = w.known[f][b.id];
        // Seeing the empty place where somebody was is enough to forget it.
        if (k && sideSeesPlace(w, f, k) && !(ableAt(w, k)?.id === b.id)) delete w.known[f][b.id];
      }
    }
  }
}

export type Perceived = { world: World; remembered: Set<string>; unknown: boolean };

/**
 * The world as one side perceives it. People it does not know about are missing, and people it
 * remembers stand where they were last seen. Terrain and things count as known.
 */
export function perceivedBy(w: World, f: FactionId): Perceived {
  const p = structuredClone(w);
  const remembered = new Set<string>();
  p.people = p.people.filter((b) => {
    if (b.faction === f || b.condition === 'dead' || sideSeesPerson(w, f, w.people.find((q) => q.id === b.id)!)) return true;
    const k = w.known[f][b.id];
    if (!k) return false;
    b.x = k.x; b.y = k.y; b.prepared = null;
    remembered.add(b.id);
    return true;
  });
  // Snow keeps its secrets, also from a forecast.
  if (p.breakup) for (const t of p.tiles) if (t.snow && t.ground === 'ice') t.ice = 4;
  // Two people cannot stand on one tile: whoever is really there wins over a memory.
  p.people = p.people.filter((b) => !remembered.has(b.id) || !p.people.some((o) => o !== b && !remembered.has(o.id) && o.condition === 'able' && same(o, b)));
  return { world: p, remembered, unknown: false };
}
export { at, flat };
