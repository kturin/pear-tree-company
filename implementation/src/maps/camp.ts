// GENERATED STUB: the names, the people and the story of this place were written by Codex and Claude, two AI models. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
// The camp of the Pear Tree Company, above the west bank. Nothing happens here, apart from choosing who goes and what they carry.
import type { MissionId, Pos, ThingKind, World } from '../rules/types.ts';
import { makeThing } from '../rules/world.ts';
import { COMPANY, HABIT, muster, type Party } from './company.ts';
import { emptyWorld, type Ground } from './tanners-yard.ts';

export const WIDTH = 30, HEIGHT = 26, FIRE: Pos = { x: 14, y: 11 };
/** Around the fire, and in line on the road. */
export const SEATS: Pos[] = [{ x: 12, y: 10 }, { x: 13, y: 13 }, { x: 15, y: 9 }, { x: 16, y: 11 }, { x: 15, y: 13 }], LINE: Pos[] = [12, 14, 16, 18, 20].map((x) => ({ x, y: 17 }));
export function groundAt(x: number, y: number): Ground {
  if (Math.abs(y - 18.4 - Math.sin(x * .22) * .7) < 1.5) return 'dirt';
  if (((x - 14) / 5.2) ** 2 + ((y - 11.2) / 3.6) ** 2 < 1 + .2 * Math.sin(x * 1.9 + y)) return 'dirt';
  if (Math.abs(x - 21 - Math.sin(y) * .2) < .9 && y > 11 && y < 18) return 'dirt';
  if (x < -9 && y > 6 && y < 26 || x > 36 && y > 22) return 'field';
  return 'grass';
}
const PROPS: [ThingKind, number, number][] = [['crate', 20, 13], ['crate', 22, 11], ['water-barrel', 23, 13], ['logs', 17, 8], ['table', 9, 13], ['tree', 4, 5], ['tree', 26, 6], ['tree', 5, 20], ['tree', 25, 21], ['fence', 1, 15], ['fence', 2, 15], ['fence', 3, 15]];
export function camp(party?: Party): World {
  const w = emptyWorld(Array.from({ length: HEIGHT }, () => '.'.repeat(WIDTH))), list = party ?? [];
  Object.assign(w, { mission: 'camp' as MissionId, feuds: [], order: ['team'], goal: 'gate' } satisfies Partial<World>);
  for (const [kind, x, y] of PROPS) makeThing(w, kind, { x, y });
  const all: Party = COMPANY.map((c) => list.find((m) => m.id === c.id) ?? { id: c.id, kit: HABIT[c.id] });
  w.people = muster(all, SEATS, { low: true });
  let n = 0;
  for (const p of w.people) if (list.some((m) => m.id === p.id)) { Object.assign(p, LINE[n++], { low: false }); }
  return w;
}
