// GENERATED STUB: the names, the people and the story of this place were written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
// The Pear Tree. The company's first job: a pay escort, an inn that burns at both ends, and nobody in command.
// There is nobody to fight here. The building is the enemy, and it follows the same rules as everything else.
import type { ItemId, Pos, ThingKind, World } from '../rules/types.ts';
import { fullConcentration } from '../rules/data.ts';
import { makeThing } from '../rules/world.ts';
import { muster, type Party } from './company.ts';
import { emptyWorld, type Ground, type House } from './tanners-yard.ts';

export const WIDTH = 32, HEIGHT = 24;
/** The outer walls of the inn. */
export const INN = { x0: 6, y0: 5, x1: 24, y1: 17 };
export const HOUSES: House[] = [];
export const BACK: Pos = { x: 10, y: 5 }, FRONT: Pos = { x: 15, y: 17 };
const inn = (x: number, y: number) => x >= INN.x0 - .5 && x < INN.x1 + .5 && y >= INN.y0 - .5 && y < INN.y1 + .5;
export function groundAt(x: number, y: number): Ground {
  if (inn(x, y)) return y >= 9.5 ? 'boards' : x < 15 ? 'flags' : 'straw';
  if (y < 5 && y > 1.2 + Math.sin(x * .5) * .4 && x > 3 && x < 27) return 'paved';
  if (Math.abs(y - 20.2 - Math.sin(x * .16) * .6) < 1.5) return 'dirt';
  if (Math.abs(x - 15.2 - Math.sin(y) * .2) < .9 && y >= 17 && y < 20) return 'dirt';
  if (Math.abs(x - 27.3 - Math.sin(y * .3) * .4) < 1.2 && y < 21 && y > 1) return 'dirt';
  if (x > 34 && y < 12 || x < -6 && y > 24) return 'field';
  if (x < 4 && x > -3 && y > 7 && y < 16) return 'garden';
  return 'grass';
}
const PROPS: [ThingKind, number, number][] = [
  // the kitchen
  ['copper', 7, 6], ['well', 13, 7], ['water-barrel', 12, 9], ['crate', 14, 6], ['logs', 14, 9], ['table', 11, 8],
  // the taproom
  ['powder-cask', 12, 12], ['table', 10, 14], ['table', 13, 11], ['table', 18, 12], ['table', 21, 14], ['oil-cask', 20, 16], ['crate', 23, 16], ['crate', 23, 11],
  ['chest', 7, 12], ['chest', 7, 13], ['chest', 7, 14], ['chest', 7, 15], ['chest', 7, 16], ['chest', 8, 16],
  // outside
  ['cart', 10, 4], ['hay', 26, 11], ['tree', 3, 3], ['tree', 29, 5], ['tree', 4, 19], ['tree', 28, 18], ['fence', 8, 19], ['fence', 9, 19], ['fence', 10, 19], ['fence', 20, 19], ['fence', 21, 19], ['fence', 22, 19], ['water-barrel', 17, 19], ['cart', 21, 3],
];
export function rows(): string[] {
  return Array.from({ length: HEIGHT }, (_, y) => Array.from({ length: WIDTH }, (_, x) => {
    const edge = x >= INN.x0 && x <= INN.x1 && y >= INN.y0 && y <= INN.y1 && (x === INN.x0 || x === INN.x1 || y === INN.y0 || y === INN.y1);
    const gap = x === BACK.x && y === BACK.y || x === FRONT.x && y === FRONT.y || x === INN.x1 && (y === 7 || y === 8);
    return edge && !gap ? '#' : '.';
  }).join(''));
}
/** The last round with a roof. */
export const ROOF = 10;
export const STARTS: Pos[] = [{ x: 9, y: 13 }, { x: 9, y: 15 }, { x: 11, y: 13 }, { x: 9, y: 11 }, { x: 11, y: 15 }];
/** What the company did not own yet on its first job. */
export const LACKS: ItemId[] = ['crowbar'];
export function pearTree(party?: Party): World {
  const w = emptyWorld(rows()), T = (x: number, y: number) => w.tiles[y * WIDTH + x];
  Object.assign(w, { mission: 'inn', goal: 'outside', feuds: [], order: ['team'], doom: ROOF } satisfies Partial<World>);
  for (let y = INN.y0; y <= INN.y1; y++) for (let x = INN.x0; x <= INN.x1; x++) {
    const t = T(x, y);
    if (t.ground === 'wall') continue;
    t.roof = true;
    if (groundAt(x, y) === 'boards') { t.ground = 'wood'; t.toughness = 150; }
  }
  w.tiles.forEach((t, i) => { t.grass = t.ground === 'dirt' && groundAt(i % WIDTH, Math.floor(i / WIDTH)) === 'grass'; });
  for (const [kind, x, y] of PROPS) makeThing(w, kind, { x, y });
  // Timber walls between the rooms, with two doors in them, both shut.
  for (let x = INN.x0 + 1; x < INN.x1; x++) makeThing(w, x === 9 || x === 19 ? 'door' : 'panel', { x, y: 10 });
  for (let y = INN.y0 + 1; y < 10; y++) makeThing(w, 'panel', { x: 15, y });
  makeThing(w, 'iron-door', BACK);
  for (const y of [7, 8]) makeThing(w, 'gate', { x: INN.x1, y });
  // Fire at both ends. That is not an accident.
  for (const [x, y] of [[17, 6], [18, 6], [22, 6], [21, 9]]) makeThing(w, 'hay', { x, y }, { burning: true });
  // The brewer has bought a fire engine in the city. Nobody has read the instructions.
  makeThing(w, 'pump', { x: 7, y: 9 }, { facing: 0 });
  const stable: Pos[] = [];
  for (let y = INN.y0 + 1; y < 10; y++) for (let x = 16; x < INN.x1; x++) { stable.push({ x, y }); T(x, y).fire = 4; T(x, y).smoke = 3; }
  for (let y = 14; y <= 16; y++) for (let x = 13; x <= 17; x++) { T(x, y).toughness = 120; T(x, y).fire = 4; T(x, y).smoke = 3; }
  for (const [x, y] of [[14, 16], [15, 16], [16, 16], [15, 15]]) makeThing(w, 'beam', { x, y }, { burning: true });
  w.falls = [{ round: 4, places: stable, fire: 3, warning: 'Above the stable, the hay loft groans.', text: 'The hay loft comes down into the stable, and everything in there burns again.' }];
  // The crowbar of the company comes from here, so nobody can have brought it. It lies in a crate in the kitchen.
  w.people = muster(party?.map((m) => ({ ...m, kit: m.kit.filter((k) => !LACKS.includes(k)) })), STARTS);
  w.things.find((t) => t.kind === 'crate' && t.x === 14 && t.y === 6)!.loot = { kind: 'crowbar' };
  // Nobody is surprised by a fire that has been roaring for a while. In a riddle everybody starts with full bars.
  for (const p of w.people) p.concentration = fullConcentration(p);
  return w;
}
/** Pay chests that made it out from under the roof. */
export const chestsOut = (w: World) => w.things.filter((t) => t.kind === 'chest' && !w.tiles[t.y * w.width + t.x].roof && !(t.x > INN.x0 && t.x < INN.x1 && t.y > INN.y0 && t.y < INN.y1)).length
  + w.things.filter((t) => t.kind === 'chest' && t.holder && w.people.some((p) => p.id === t.holder && !(p.x >= INN.x0 && p.x <= INN.x1 && p.y >= INN.y0 && p.y <= INN.y1))).length;
