// GENERATED STUB: the names, the people and the story of this place were written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
// Goose Fair on the Hem. Market day, and three hundred Roven soldiers who have not been paid. Their sergeants have come for the toll box.
// It rained all night, so the roofs and the stalls are wet through. Nobody here is the company's enemy, unless the company makes them one. The market people only want to get away.
import type { Pos, ThingKind, Tool, World } from '../rules/types.ts';
import { makeThing } from '../rules/world.ts';
import { muster, type Party } from './company.ts';
import { emptyWorld, type Ground, type House, makePerson, type Sheet } from './tanners-yard.ts';

export const WIDTH = 64, HEIGHT = 46;
/** Five ways out, each shut in its own way: the ferry, the churchyard, the south lane, the timber raft, and the road the soldiers come by. */
export const CHURCH = { x0: 20, x1: 38, wall: 11 }, TOLL_GATE = 56, LANE = { x0: 29, x1: 31, y: 33 };
export const HOUSES: House[] = [
  { sprite: 'house-4', x: 8, y: 13, w: 7, h: 4 }, { sprite: 'house-1', x: 40, y: 6, w: 6, h: 4 }, { sprite: 'house-3', x: 45, y: 12, w: 4, h: 5 }, { sprite: 'house-2', x: 9, y: 27, w: 5, h: 4 }, { sprite: 'church', x: 31, y: 3, w: 6, h: 4 },
  { sprite: 'house-1', x: 18, y: 33, w: 6, h: 4 }, { sprite: 'house-2', x: 24, y: 33, w: 5, h: 4 }, { sprite: 'house-1', x: 32, y: 33, w: 6, h: 4 }, { sprite: 'house-2', x: 38, y: 33, w: 5, h: 4 }, { sprite: 'house-1', x: 4, y: 38, w: 6, h: 4 },
];
const shore = (y: number) => 54.3 + Math.sin(y * .33 + 1) * .6 + Math.sin(y * .12) * .7;
export function groundAt(x: number, y: number): Ground {
  if (x >= 50.5 && x < 61.5 && y >= 17.5 && y < 20.5 || x >= 53.2 && x < 58.5 && y >= 37.5 && y < 40.5) return 'planks';
  if (x > shore(y)) return 'water';
  if (x > shore(y) - 1.2 || x > 44.5 && y > 33.5 && y < 43 && x + Math.sin(y) * .6 > 46) return 'mud';
  if (x >= 17.5 && x < 51.5 && y >= 12.5 + Math.sin(x * .7) * .25 && y < 32.4 + Math.sin(x * .5) * .3) return 'paved';
  if (x < 17.6 && Math.abs(y - 22 - Math.sin(x * .17) * .6) < 1.9) return 'dirt';
  if (Math.abs(x - 28.6 - Math.sin(y * .2) * .3) < 1.2 && y < 13) return 'dirt';
  if (Math.abs(x - 30 - Math.sin(y * .2) * .3) < 1.4 && y > 32 || y > 32 && y < 37 && x > 42.6 && x < 46.5) return 'dirt';
  if (y < -8 && x < 16 || x < -10 && y > 26) return 'field';
  if (x > 9 && x < 16 && y > 31 && y < 36 || x > 40 && x < 47 && y > 1 && y < 5) return 'garden';
  return 'grass';
}
const row = (kind: ThingKind, y: number, ...xs: number[]): [ThingKind, number, number][] => xs.map((x) => [kind, x, y]);
const PROPS: [ThingKind, number, number][] = [
  // the market: four rows of stalls, and a broad lane through the middle, along which the shooting will happen
  ...row('stall', 16, 20, 21, 23, 24, 26, 32, 33, 35, 36), ...row('stall', 19, 21, 22, 24, 25, 33, 34, 36, 37, 39), ...row('stall', 26, 20, 21, 23, 24, 25, 33, 34, 36, 37, 39, 40), ...row('stall', 29, 22, 23, 25, 26, 34, 35, 37, 38),
  ['brazier', 27, 17], ['brazier', 38, 27], ['geese', 19, 29], ['geese', 19, 30], ['geese', 20, 31], ['geese', 22, 31], ['oil-cask', 27, 26], ['oil-cask', 38, 16], ['powder-cask', 50, 16],
  ['water-barrel', 23, 21], ['water-barrel', 35, 24], ['water-barrel', 43, 18], ['water-barrel', 18, 18], ['well', 30, 24], ['hay', 17, 27], ['hay', 18, 31], ['hay', 43, 30], ['crate', 28, 14], ['crate', 42, 21], ['crate', 19, 23], ['crate', 44, 25],
  ['cart', 41, 23], ['cart', 26, 23], ['cart', 16, 25], ['table', 31, 18], ['table', 32, 23], ['table', 29, 28], ['chest', 49, 18], ['rack', 41, 29], ['rack', 42, 14],
  ['tree', 24, 4], ['tree', 27, 8], ['tree', 36, 8], ['tree', 45, 28], ['tree', 4, 17], ['tree', 6, 28], ['tree', 14, 24], ['tree', 3, 31], ['tree', 14, 38], ['tree', 22, 41], ['tree', 37, 41], ['tree', 50, 25], ['tree', 12, 8], ['tree', 3, 8],
  // the south lane is full of carts, because on market day nobody needs to get through there
  ['cart', 29, 34], ['cart', 30, 34], ['cart', 31, 34], ['cart', 30, 33],
  // Roven timber, stacked across the way to the raft
  ['logs', 43, 34], ['logs', 44, 34], ['logs', 45, 34], ['logs', 46, 34], ['logs', 48, 40], ['logs', 49, 42],
];
const s = (id: string, name: string, role: string, faction: Sheet['faction'], x: number, y: number, pmk: [number, number, number], armour: number, weapon: Sheet['weapon'], skills: Sheet['skills'], more: Partial<Sheet> = {}): Sheet =>
  ({ id, name, role, faction, x, y, physical: pmk[0], mental: pmk[1], kinetic: pmk[2], armour, weapon, skills, ...more });
const folk = (id: string, name: string, role: string, x: number, y: number, look: string, more: Partial<Sheet> = {}) => s(id, name, role, 'folk', x, y, [1, 1, 0], 0, 'fists', [], { look, caution: 1, ...more });
/** Where geese stand all day, somebody puts down straw. */
export const strewn = (x: number, y: number) => x >= 18 && x <= 23 && y >= 30 && y <= 31;
export const PEOPLE: Sheet[] = [
  s('amar', 'Luce Amar', 'Toll corporal', 'red', 46, 18, [1, 1, 0], 10, 'pike', ['set-pike', 'close-ranks'], { look: 'amel', caution: .7 }),
  s('remy', 'Remy Vall', 'Toll gunner', 'red', 48, 19, [1, 1, 0], 0, 'arquebus', ['overwatch', 'volley'], { look: 'cezin', caution: .6 }),
  s('colin', 'Colin Dure', 'Toll guard', 'red', 46, 20, [1, 1, 0], 0, 'crossbow', ['overwatch', 'called-shot'], { look: 'feri', caution: .8 }),
  s('sella', 'Sella Marchand', 'Toll guard', 'red', 47, 21, [1, 1, 0], 10, 'pike', ['set-pike', 'close-ranks'], { look: 'amel', caution: .6 }),
  s('tibo', 'Tibo Ferrand', 'Toll guard', 'red', 47, 17, [1, 1, 0], 0, 'crossbow', ['overwatch', 'called-shot'], { look: 'feri', caution: .8 }),
  s('brod', 'Karel Brod', 'Roven sergeant', 'blue', 7, 22, [1, 1, 0], 10, 'greatsword', ['charge', 'goad'], { look: 'lev', caution: .3 }),
  s('vanek', 'Vanek Ruml', 'Roven gunner', 'blue', 4, 21, [1, 1, 0], 0, 'arquebus', ['overwatch', 'volley'], { caution: .5 }),
  s('osk', 'Jan Osk', 'Roven pikeman', 'blue', 6, 23, [1, 1, 0], 10, 'pike', ['set-pike', 'close-ranks'], { caution: .4 }),
  s('hask', 'Petr Hask', 'Roven grenadier', 'blue', 4, 23, [1, 1, 0], 0, 'sabre', ['heave', 'vault'], { look: 'toma', grenades: 2, caution: .4 }),
  s('krel', 'Dusan Krel', 'Roven soldier', 'blue', 6, 21, [1, 1, 0], 10, 'sabre', ['charge', 'goad'], { look: 'lev', caution: .5 }),
  s('milo', 'Milo Vashek', 'Roven gunner', 'blue', 3, 22, [1, 1, 0], 0, 'pistol', ['overwatch', 'volley'], { look: 'vanek', caution: .6 }),
  folk('dorte', 'Dorte Lamm', 'sells geese', 21, 30, 'wife', { frozen: true }), folk('pavel', 'Pavel Rusin', 'grinds knives', 22, 17, 'old', { frozen: true }),
  folk('linne', 'Linne Aster', 'sells lace', 34, 17, 'maid', { frozen: true }), folk('odo', 'Brother Odo', 'collects for the bell', 31, 16, 'monk'),
  folk('miro', 'Miro Zel', 'sells lamp oil', 26, 27, 'trader'), folk('greet', 'Greet Holm', 'sells sausages', 26, 18, 'wife'),
  folk('tomas', 'Tomas Vint', 'sells wine', 40, 25, 'trader'), folk('ysa', 'Ysa Carde', 'writes letters', 33, 22, 'maid', { frozen: true }),
  folk('hanne', 'Hanne Brook', 'sells butter', 35, 27, 'wife', { frozen: true }), folk('jonas', 'Jonas Till', 'mends boats', 42, 26, 'trader', { frozen: true }),
  folk('berte', 'Berte Moll', 'sells eggs', 24, 28, 'wife', { frozen: true }), folk('rafe', 'Rafe Colm', 'plays the fiddle', 28, 25, 'old'),
  folk('agnes', 'Agnes Pell', 'buys candles', 38, 20, 'maid', { frozen: true }), folk('wim', 'Wim Dorn', 'hauls timber', 40, 19, 'trader', { frozen: true }),
];
export function rows(): string[] {
  const g = Array.from({ length: HEIGHT }, () => Array<string>(WIDTH).fill('.'));
  for (let x = CHURCH.x0; x <= CHURCH.x1; x++) if (x !== 28 && x !== 29) g[CHURCH.wall][x] = '#';
  for (let y = 0; y < CHURCH.wall; y++) { g[y][CHURCH.x0] = '#'; g[y][CHURCH.x1] = '#'; }
  for (const h of HOUSES) for (let y = 0; y < h.h; y++) for (let x = 0; x < h.w; x++) g[h.y + y][h.x + x] = '#';
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) if (groundAt(x, y) === 'water') g[y][x] = '~';
  return g.map((r) => r.join(''));
}
const box = (x0: number, y0: number, x1: number, y1: number): Pos[] => { const l: Pos[] = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) l.push({ x, y }); return l; };
/** The ways out, with the names people on the Hem have for them. */
export const EXITS: { name: string; at: Pos; tiles: Pos[] }[] = [
  { name: 'Ferry', at: { x: 59, y: 19 }, tiles: box(58, 18, 61, 20) }, { name: 'Churchyard', at: { x: 28, y: 5 }, tiles: box(21, 0, 37, 6) }, { name: 'South lane', at: { x: 30, y: 44 }, tiles: box(28, 43, 32, 45) },
  { name: 'Timber raft', at: { x: 57, y: 39 }, tiles: box(56, 38, 58, 40) }, { name: 'West road', at: { x: 0, y: 22 }, tiles: box(0, 20, 0, 24) },
];
export const SAFE: Pos[] = EXITS.flatMap((e) => e.tiles);

/** After this round the rest of the Roven company is there. */
export const LAST = 11;
export const STARTS: Pos[] = [{ x: 29, y: 20 }, { x: 27, y: 20 }, { x: 31, y: 20 }, { x: 29, y: 18 }, { x: 29, y: 22 }];
export function gooseFair(party?: Party): World {
  const w = emptyWorld(rows());
  Object.assign(w, { mission: 'fair', goal: 'folk', feuds: ['blue-red'], order: ['team', 'folk', 'red', 'blue'], doom: LAST, need: 9, weather: 'damp' } satisfies Partial<World>);
  w.houses = HOUSES.map((h) => ({ ...h, made: h.sprite === 'house-2' ? 'straw' : h.sprite === 'house-3' || h.sprite === 'church' ? 'stone' : 'timber', smoulders: false, wet: 0, fire: 0, fallen: false }));
  for (const [kind, x, y] of PROPS) makeThing(w, kind, { x, y });
  // The sexton barred the churchyard from the inside, against goose droppings. This morning he added a second bar, against everything else.
  for (const x of [28, 29]) makeThing(w, 'gate', { x, y: CHURCH.wall }, { barred: 9 });
  // No toll, no ferry. The guards shut the stage when the shouting began.
  for (const y of [18, 19, 20]) makeThing(w, 'gate', { x: TOLL_GATE, y });
  // Not every stall sells the same, and one of the boats is waiting for Jonas.
  for (const [x, y, skin] of [[36, 19, 'fish'], [40, 26, 'fish'], [23, 29, 'fish'], [21, 16, 'stall'], [35, 16, 'stall'], [24, 26, 'stall'], [35, 29, 'stall'], [41, 23, 'cart'], [44, 25, 'traps'], [42, 14, 'wash'], [48, 40, 'skiff']] as const) w.things.find((t) => t.x === x && t.y === y)!.skin = skin;
  // An ox with a load of cloth, in the middle of the lane. Its owner is having breakfast somewhere.
  const cloth = makeThing(w, 'cart', { x: 37, y: 22 }, { facing: 4 }); makeThing(w, 'ox', { x: 36, y: 22 }, { facing: 4, pulls: cloth.id });
  // The noon gun. Every fair on the Hem is opened with it, so there is powder in it, and no ball. The balls are for show.
  makeThing(w, 'cannon', { x: 28, y: 15 }, { facing: 2, charged: true }); makeThing(w, 'ball', { x: 30, y: 14 }, { count: 3 });
  // A clockwork lion from Seran, two pence to see it walk.
  makeThing(w, 'lion', { x: 30, y: 27 }, { facing: 4, wound: 1 });
  // Ferrymen do not wait for a second shot.
  w.ferry = { at: { x: 62, y: 19 }, hears: 34, wait: 4, casts: null, gone: false, landing: box(58, 18, 61, 20) };
  // Greet has other worries than her brazier. Somebody is going to run into it.
  w.falls = [{ round: 2, places: [{ x: 27, y: 17 }], fire: 0, warning: '', text: 'Somebody runs into the sausage brazier. Hot coals go everywhere.' }];
  // Hedges and fences close the gaps between the houses.
  const fence = (x0: number, x1: number, y: number) => { for (let x = x0; x <= x1; x++) if (groundAt(x, y) !== 'water' && !w.things.some((t) => t.x === x && t.y === y)) makeThing(w, 'fence', { x, y }); };
  fence(0, 17, 34); fence(47, 55, 34); fence(39, 44, 11); fence(49, 55, 13); fence(15, 19, 12); fence(0, 7, 15);
  w.tiles.forEach((t, i) => { const g = groundAt(i % WIDTH, Math.floor(i / WIDTH)); t.grass = t.ground === 'dirt' && g === 'grass'; const x = i % WIDTH, y = Math.floor(i / WIDTH); if (strewn(x, y)) t.spill = 'straw'; });
  w.people = [...muster(party, STARTS), ...PEOPLE.map((p) => makePerson(p))];
  // Things people brought to sell, or lost.
  const hide = (x: number, y: number, loot: Tool) => { const t = w.things.find((o) => o.x === x && o.y === y); if (t) t.loot = loot; };
  hide(26, 16, { kind: 'whistle' }); hide(28, 14, { kind: 'crowbar' }); hide(22, 29, { kind: 'goose' }); hide(39, 26, { kind: 'bottle', holds: 'brandy' }); hide(24, 19, { kind: 'cards' }); hide(34, 26, { kind: 'flour' }); hide(36, 29, { kind: 'blanket' });
  // Soldiers have bags as well.
  for (const [id, holds] of [['hask', 'brandy'], ['osk', 'brandy'], ['remy', 'oil']] as const) w.people.find((p) => p.id === id)!.tools.push({ kind: 'bottle', holds });
  w.gate = SAFE.filter((p) => w.tiles[p.y * WIDTH + p.x].ground === 'dirt');
  w.hold = [{ x: 25, y: 14 }, { x: 25, y: 15 }];
  w.goals.blue = { x: 25, y: 14 };
  for (const p of w.people) if (p.faction !== 'team') w.known.team[p.id] = { x: p.x, y: p.y, round: 0 };
  // The two sides have been shouting at each other for a while.
  for (const p of w.people) if (p.faction === 'red') w.known.blue[p.id] = { x: p.x, y: p.y, round: 0 }; else if (p.faction === 'blue') w.known.red[p.id] = { x: p.x, y: p.y, round: 0 };
  return w;
}
