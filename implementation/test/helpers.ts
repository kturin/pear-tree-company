import type { Action, Person, Pos, Resolved, Variation, World } from '../src/rules/types.ts';
import { emptyWorld, makePerson, type Sheet } from '../src/maps/tanners-yard.ts';
import { resolve } from '../src/rules/actions.ts';
import { notice } from '../src/rules/sight.ts';

export const fixed = (harm = 0, tiles = 0): Variation => ({ harm: () => harm, tiles: () => tiles });
export const field = (width = 26, height = 9): World => emptyWorld(Array.from({ length: height }, () => '.'.repeat(width)));

export function put(w: World, id: string, x: number, y: number, more: Partial<Sheet> & { set?: Partial<Person> } = {}): Person {
  const { set, ...sheet } = more;
  const p = makePerson({ id, name: id, role: '', faction: 'team', x, y, physical: 1, mental: 1, kinetic: 0, armour: 0, weapon: 'sabre', skills: [], ...sheet });
  // A crossbow without bolts is a club.
  if (p.weapon?.kind === 'crossbow') p.tools.push({ kind: 'quiver' });
  Object.assign(p, set);
  w.people.push(p);
  return p;
}
export const who = (w: World, id: string) => w.people.find((p) => p.id === id)!;
export function must(r: Resolved): World {
  if (!r.ok) throw new Error(`refused: ${r.reason}`);
  return r.world;
}
export const act = (w: World, a: Action, v = fixed()) => must(resolve(w, a, v));
export const ready = (w: World) => { notice(w); return w; };
export const straight = (from: Pos, dx: number, n: number): Pos[] => Array.from({ length: n }, (_, i) => ({ x: from.x + dx * (i + 1), y: from.y }));
