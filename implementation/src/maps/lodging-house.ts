// GENERATED STUB: the names, the people and the story of this place were written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
// A Quiet House. A lodging house of the Burial Club on the reed road, two boys who ran away from the army, and people who are paid to leave nobody behind.
// The one place where no words help: whoever comes up this road has come to kill, and does not stop until somebody stops them.
import type { Pos, ThingKind, World } from '../rules/types.ts';
import { fullConcentration } from '../rules/data.ts';
import { makeThing } from '../rules/world.ts';
import { muster, type Party } from './company.ts';
import { emptyWorld, type Ground, type House, makePerson, type Sheet } from './tanners-yard.ts';

export const WIDTH = 44, HEIGHT = 34;
export const HOUSES: House[] = [];
export const LODGE = { x0: 15, y0: 8, x1: 28, y1: 18, wall: 21 }, FRONT: Pos = { x: 24, y: 18 }, BACK: Pos = { x: 15, y: 12 }, INNER: Pos = { x: 21, y: 14 };
/** Where the walls have windows. People shoot through them, and nobody climbs in while somebody stands behind. */
export const SILLS: Pos[] = [{ x: 18, y: 18 }, { x: 27, y: 18 }, { x: 15, y: 15 }, { x: 28, y: 15 }];
const indoors = (x: number, y: number) => x > LODGE.x0 - .5 && x < LODGE.x1 + .5 && y > LODGE.y0 - .5 && y < LODGE.y1 + .5;
/** Dry ground in the reeds, with one road to it. */
const dry = (x: number, y: number) => ((x - 22) / 17.5) ** 2 + ((y - 15) / 12.4) ** 2 + .05 * Math.sin(x * .9) + .05 * Math.sin(y * 1.1 + 1);
export function groundAt(x: number, y: number): Ground {
  if (indoors(x, y)) return x < LODGE.wall + .5 ? 'flags' : 'boards';
  if (x > .5 && x < 5.5 && y > 12.5 && y < 15.5) return 'planks';
  const road = Math.abs(x - 24 - Math.sin(y * .25) * .5) < 1.5 && y > 18 || Math.abs(y - 14 - Math.sin(x * .4) * .3) < 1.1 && x > 4 && x < 15;
  if (road) return 'dirt'; if (Math.abs(x - 24) < 2.9 && y > 24) return 'mud';
  const d = dry(x, y); if (d > 1.12) return 'water'; if (d > .94) return 'mud';
  if (x > 30.5 && x < 35 && y > 14 && y < 20) return 'garden';
  return 'grass';
}
const PROPS: [ThingKind, number, number][] = [
  // the kitchen
  ['table', 18, 11], ['water-barrel', 16, 9], ['crate', 20, 9], ['logs', 16, 17], ['chest', 20, 17],
  // the room for guests
  ['table', 24, 11], ['table', 26, 13], ['hay', 27, 9], ['hay', 25, 9],
  // the yard: a low wall with a gap, and a net full of stone for a chimney that is still to be built
  ...[17, 18, 19, 20, 21, 22, 27, 28, 29, 30, 31].map((x): [ThingKind, number, number] => ['low-wall', x, 23]), ['crane', 27, 21],
  ['well', 18, 20], ['cart', 31, 20], ['hay', 12, 17], ['hay', 32, 11], ['crate', 12, 11], ['logs', 30, 25], ['logs', 19, 26], ['oil-cask', 31, 14], ['fence', 30, 14], ['fence', 30, 16], ['fence', 30, 17], ['stone', 20, 21], ['stone', 27, 25], ['rack', 13, 8],
  ['tree', 10, 9], ['tree', 9, 18], ['tree', 34, 9], ['tree', 35, 21], ['tree', 14, 23], ['tree', 33, 24], ['tree', 20, 5], ['tree', 27, 5],
];
export function rows(): string[] {
  return Array.from({ length: HEIGHT }, (_, y) => Array.from({ length: WIDTH }, (_, x) => {
    const { x0, y0, x1, y1 } = LODGE, edge = x >= x0 && x <= x1 && y >= y0 && y <= y1 && (x === x0 || x === x1 || y === y0 || y === y1);
    if (edge && ![FRONT, BACK, ...SILLS].some((g) => g.x === x && g.y === y)) return '#';
    return groundAt(x, y) === 'water' ? '~' : '.';
  }).join(''));
}
const s = (id: string, name: string, role: string, x: number, y: number, armour: number, weapon: Sheet['weapon'], skills: Sheet['skills'], look: string, more: Partial<Sheet> = {}): Sheet =>
  ({ id, name, role, faction: 'blue', x, y, physical: 1, mental: 1, kinetic: 0, armour, weapon, skills, look, caution: .3, ...more });
export const KILLERS: Sheet[] = [
  s('morrow', 'Hale Morrow', 'Captain', 24, 29, 10, 'rapier', ['charge', 'goad'], 'morrow', { physical: 2 }),
  s('sting', 'Willem Sting', 'Crossbowman', 23, 30, 0, 'crossbow', ['overwatch', 'called-shot'], 'colin'),
  s('ketter', 'Anna Ketter', 'Crossbowman', 25, 30, 0, 'crossbow', ['overwatch', 'called-shot'], 'feri'),
  s('roth', 'Jost Roth', 'Swordsman', 23, 28, 10, 'greatsword', ['charge', 'goad'], 'roth'),
  s('vane', 'Piet Vane', 'Pikeman', 25, 28, 10, 'pike', ['set-pike', 'close-ranks'], 'osk'),
];
/** They come by water, for whoever tries the back door. */
export const SECOND: Sheet[] = [
  s('dray', 'Corneel Dray', 'Gunner', 3, 14, 0, 'pistol', ['overwatch', 'volley'], 'dray'),
  s('lark', 'Joan Lark', 'Swordsman', 4, 13, 10, 'sabre', ['charge', 'goad'], 'lark'),
];
/** The end of the round in which a light can be seen on the water, and in which the second boat lands. */
export const BOAT = { light: 4, lands: 8 } as const;
export const STARTS: Pos[] = [{ x: 23, y: 15 }, { x: 19, y: 14 }, { x: 25, y: 16 }, { x: 19, y: 16 }, { x: 23, y: 12 }];
export function lodgingHouse(party?: Party): World {
  const w = emptyWorld(rows());
  Object.assign(w, { mission: 'lodge', goal: 'stand', feuds: ['blue-team', 'blue-folk'], order: ['team', 'folk', 'blue'], weather: 'damp' } satisfies Partial<World>);
  w.tiles.forEach((t, i) => {
    const x = i % WIDTH, y = Math.floor(i / WIDTH), g = groundAt(x, y); t.grass = t.ground === 'dirt' && g === 'grass';
    if (t.ground !== 'wall' && indoors(x, y)) { t.roof = true; if (g === 'boards') { t.ground = 'wood'; t.toughness = 150; } }
  });
  for (const [kind, x, y] of PROPS) makeThing(w, kind, { x, y }, kind === 'stone' ? { count: 3 } : {});
  for (let y = LODGE.y0 + 1; y < LODGE.y1; y++) y === INNER.y ? makeThing(w, 'door', { x: LODGE.wall, y }, { open: true, blocks: false, cover: 'none' }) : makeThing(w, 'panel', { x: LODGE.wall, y });
  for (const p of [FRONT, BACK]) makeThing(w, 'door', p);
  for (const p of SILLS) makeThing(w, 'low-wall', p, { skin: 'sill' });
  // Tomorrow it goes home, and it was not going to be empty.
  makeThing(w, 'table', { x: 23, y: 9 }, { skin: 'coffin' });
  const crane = w.things.find((t) => t.kind === 'crane')!; makeThing(w, 'net', { x: 24, y: 22 }, { hangs: { level: 2, by: crane.id } });
  // They have brought something for the door.
  makeThing(w, 'powder-cask', { x: 25, y: 26 });
  const boy = (id: string, name: string, role: string, x: number, y: number, look: string) => makePerson({ id, name, role, faction: 'folk', x, y, physical: 1, mental: 1, kinetic: 0, armour: 0, weapon: 'fists', skills: [], look, caution: 1, low: true });
  w.people = [...muster(party, STARTS), boy('tam', 'Tam Weller', 'sixteen, was a drummer', 26, 10, 'rafe'), boy('ruk', 'Ruk Osla', 'seventeen, was a pikeman', 24, 10, 'miro'), ...KILLERS.map((p) => makePerson(p))];
  w.clock = { kind: 'leave', over: false, end: 0, last: '', steps: [{ round: BOAT.light, cue: 'light', text: 'A light on the water, in the west, and it is coming closer. They have sent a second boat for the back door.' }] };
  w.relief = { heard: 1, wait: BOAT.lands - 1, people: SECOND.map((p) => makePerson(p)), bell: '', text: 'The second boat has landed in the west. Two more of them are on the jetty.' };
  w.goals.blue = { x: 25, y: 11 };
  w.watch = [{ x: 24, y: 12 }, { x: 18, y: 14 }, { x: 25, y: 16 }, { x: 18, y: 10 }, { x: 24, y: 20 }, { x: 13, y: 13 }];
  // Marin was out there for a while. Everybody in the house has had time to get ready.
  for (const p of w.people) if (p.faction === 'team') p.concentration = fullConcentration(p);
  for (const p of w.people) if (p.faction === 'blue') w.known.team[p.id] = { x: p.x, y: p.y, round: 0 };
  return w;
}
