// GENERATED STUB: the names, the people and the story of this place were written by Codex and Claude, two AI models. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
import type { House as HouseState, Person, Pos, SkillId, ThingKind, Tile, WeaponKind, World } from '../rules/types.ts';
import { WEAPONS } from '../rules/data.ts';
import { makeThing } from '../rules/world.ts';
import { muster, type Party } from './company.ts';
import { makePerson, type Sheet } from './person.ts';

/**
 * The yard of the shared brief, docs/tanners-yard-brief.md, exactly as given there. It lies in the middle of
 * a larger map, because the author asked for at least 20 by 20 tiles and a world that goes on.
 */
export const YARD = [
  '#####################',
  '...............PPP..#',
  '........W......PPP..#',
  '.w...................',
  '.w...........K.......',
  '.w..............H....',
  '.....s...........C..#',
  '..........O.........#',
  '.........######.#####',
  '.....................',
];
const THING: Record<string, ThingKind> = { W: 'water-barrel', w: 'low-wall', K: 'powder-cask', O: 'oil-cask', s: 'stone', C: 'crane' };

/** Where the corner of the yard lies on the larger map. */
export const OX = 13, OY = 13;
export const WIDTH = 46, HEIGHT = 38;

/** Houses fill whole tiles. `sprite` names the picture, x and y are the corner in the back. */
export type House = { sprite: string; x: number; y: number; w: number; h: number };
/** Only two roofs in the village are straw. The house by the river is stone. */
const MADE: Record<string, HouseState['made']> = { 'house-1': 'timber', 'house-2': 'straw', 'house-3': 'stone', 'house-4': 'timber' };
export const HOUSES: House[] = [
  { sprite: 'house-4', x: 15, y: 5, w: 7, h: 4 }, { sprite: 'house-1', x: 27, y: 5, w: 6, h: 4 }, { sprite: 'house-2', x: 4, y: 5, w: 5, h: 4 },
  { sprite: 'house-3', x: 35, y: 5, w: 4, h: 5 }, { sprite: 'house-2', x: 15, y: 26, w: 5, h: 4 }, { sprite: 'house-1', x: 26, y: 27, w: 6, h: 4 },
  { sprite: 'house-3', x: 5, y: 27, w: 4, h: 5 },
];
/** Things around the yard that people can hide behind, burn or push. */
const AROUND: [ThingKind, number, number][] = [
  // the lane in the north
  ['cart', 18, 11], ['logs', 12, 10], ['crate', 23, 10], ['crate', 32, 10], ['well', 24, 7], ['rack', 25, 9], ['rack', 23, 5], ['logs', 26, 11], ['hay', 10, 8], ['oil-cask', 31, 12], ['fence', 10, 4], ['fence', 11, 4], ['fence', 12, 4],
  // orchard and meadow in the west
  ['tree', 3, 13], ['tree', 7, 12], ['tree', 2, 17], ['tree', 6, 16], ['tree', 9, 18], ['tree', 4, 20], ['tree', 8, 14], ['hay', 11, 20], ['cart', 9, 22],
  // the alley and the gardens in the south
  ['fence', 14, 25], ['fence', 15, 25], ['fence', 16, 25], ['fence', 19, 25], ['fence', 20, 25], ['crate', 21, 27], ['logs', 22, 25], ['hay', 13, 28], ['tree', 12, 32], ['tree', 21, 32], ['water-barrel', 25, 26], ['cart', 32, 25],
  // the tanning pits
  ['vat', 34, 27], ['vat', 36, 27], ['vat', 34, 29], ['vat', 36, 29], ['rack', 34, 31], ['rack', 36, 31], ['rack', 38, 28], ['crate', 38, 25],
  // the landing beyond the gate
  ['crate', 36, 13], ['logs', 37, 20], ['water-barrel', 35, 20], ['cart', 36, 22],
];
/** The landing is closed off: by the gate, by a wall in the north and by a fence in the south. */
export const GATE: Pos[] = [16, 17, 18].map((y) => ({ x: OX + 20, y }));
/** A gap in the north wall, for people who prefer not to come from the front. */
export const POSTERN: Pos = { x: 24, y: OY };

/** What the ground looks like. It has an answer for every place, also far beyond the map. */
export type Ground = 'grass' | 'dirt' | 'paved' | 'planks' | 'water' | 'mud' | 'field' | 'garden' | 'boards' | 'flags' | 'straw' | 'snow' | 'ice';
export function groundAt(x: number, y: number): Ground {
  const shore = 40 + Math.sin(y * .31) * .7 + Math.sin(y * .11 + 2) * 1.1;
  if (x >= 33.5 && x < 43.5 && y >= 15.5 && y < 18.5) return 'planks';
  if (x > shore) return 'water';
  if (x > shore - 1.3) return 'mud';
  if (x >= 21.6 && x < 33.5 && y >= 13 && y < 21) return 'paved';
  if (x >= 33.5 && y >= 11.5 && y < 23) return 'paved';
  const lane = 11.4 + Math.sin(x * .19) * .45, alley = 22.7 + Math.sin(x * .13 + 1) * .5, road = 23.6 + Math.sin(y * .17) * .6;
  if (Math.abs(y - lane) < 1.05 && x < 34 || Math.abs(y - alley) < 1.15 && x < 39) return 'dirt';
  if (y > 22 && Math.abs(x - road) < .95 || y < 12 && Math.abs(x - 24.4 - Math.sin(y * .3) * .5) < .8 && y > -30) return 'dirt';
  if (Math.abs(x - 11.6 - Math.sin(y * .4) * .4) < .8 && y > 11 && y < 23) return 'dirt';
  if (x > 32.8 && x < 39 && y > 25.6 && y < 32) return 'mud';
  if (x < 1.5 && x > -26 && y > 24.5 && y < 46 || x > 25 && x < 38 && y > 36 && y < 52) return 'field';
  if (y > 25.4 && y < 31 && (x > 9.4 && x < 14.4 || x > 20.4 && x < 22.4)) return 'garden';
  return 'grass';
}

const s = (id: string, name: string, role: string, faction: Sheet['faction'], x: number, y: number, pmk: [number, number, number],
  armour: number, weapon: WeaponKind, skills: SkillId[], more: Partial<Sheet> = {}): Sheet =>
  ({ id, name, role, faction, x, y, physical: pmk[0], mental: pmk[1], kinetic: pmk[2], armour, weapon, skills, ...more });

export const PEOPLE: Sheet[] = [
  s('cezin', 'Cezin Tor', 'Gunner', 'red', 14, 4, [1, 1, 0], 0, 'arquebus', ['overwatch', 'volley'], { caution: 0.3 }),
  s('amel', 'Amel Rusk', 'Pikeman', 'red', 13, 6, [1, 1, 0], 10, 'pike', ['set-pike', 'close-ranks'], { caution: 0.4 }),
  s('feri', 'Feri Val', 'Crossbowman', 'red', 15, 2, [1, 1, 0], 0, 'crossbow', ['overwatch', 'called-shot'], { caution: 0.8 }),
  s('lev', 'Lev Arno', 'Swordsman', 'blue', 17, 9, [1, 1, 0], 10, 'sabre', ['charge', 'goad'], { caution: 0.3 }),
  s('toma', 'Toma Sed', 'Grenadier', 'blue', 18, 9, [1, 1, 0], 0, 'dagger', ['heave', 'vault'], { grenades: 2, caution: 0.7 }),
];

/** The rest of the garrison sleeps in the village, up the north road, and wakes up to the bell. */
const RELIEF: Sheet[] = [
  s('dace', 'Dace Orlin', 'Sergeant', 'red', 11, -13, [2, 1, 0], 10, 'crossbow', ['overwatch', 'called-shot'], { look: 'feri', caution: 0.4 }),
  s('petr', 'Petra Lind', 'Pikeman', 'red', 12, -13, [1, 1, 0], 10, 'pike', ['set-pike', 'close-ranks'], { look: 'amel', caution: 0.4 }),
  s('ruben', 'Ruben Hale', 'Gunner', 'red', 11, -12, [1, 1, 0], 0, 'arquebus', ['overwatch', 'volley'], { look: 'cezin', caution: 0.5 }),
];
export function emptyWorld(rows: string[]): World {
  const width = rows[0].length, height = rows.length, tiles: Tile[] = [];
  for (const row of rows) for (const ch of row) {
    tiles.push({
      height: ch === 'P' ? 1 : 0, ground: ch === '#' ? 'wall' : ch === '~' ? 'water' : ch === 'P' ? 'wood' : 'dirt',
      fire: 0, smoke: 0, wet: 0, spill: 'none', toughness: ch === 'P' ? 90 : 0, grass: false, smoulders: false, slick: false, ash: false, roof: false, ice: 0, snow: false, flour: 0,
    });
  }
  const w: World = {
    mission: 'yard', goal: 'gate', weather: 'dry', need: 0, breakup: null, clock: null, lesson: 0, scars: [], relief: null, ferry: null, marks: {}, patient: null, feuds: ['blue-red', 'blue-team', 'red-team'], away: [], doom: 0, falls: [], help: null,
    width, height, tiles, houses: [], people: [], things: [], round: 1, order: ['team', 'red', 'blue'], turn: 'team', gate: [], hold: [], watch: [],
    goals: {}, heard: {}, known: { team: {}, red: {}, blue: {}, folk: {} }, kineticSeen: { team: false, red: false, blue: false, folk: false },
    factsRead: 0, factsThisRound: [], factsOf: {}, status: 'playing', nextId: 1,
  };
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (THING[ch]) makeThing(w, THING[ch], { x, y }, ch === 's' ? { count: 3 } : {});
  }));
  const crane = w.things.find((t) => t.kind === 'crane');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === 'H' && crane) makeThing(w, 'net', { x, y }, { hangs: { level: 2, by: crane.id } });
  }));
  return w;
}

/** The whole map as rows of signs: the yard, its surroundings and the walls of the houses. */
export function rows(): string[] {
  const g = Array.from({ length: HEIGHT }, () => Array<string>(WIDTH).fill('.'));
  YARD.forEach((row, y) => [...row].forEach((ch, x) => { g[OY + y][OX + x] = ch; }));
  g[POSTERN.y][POSTERN.x] = '.';
  for (let y = 0; y < OY; y++) g[y][OX + 20] = '#';
  for (const h of HOUSES) for (let y = 0; y < h.h; y++) for (let x = 0; x < h.w; x++) g[h.y + y][h.x + x] = '#';
  // Nobody wades into the river. The landing stage can be walked on.
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) if (groundAt(x, y) === 'water') g[y][x] = '~';
  return g.map((r) => r.join(''));
}
/** Where the company lies in wait, at the western edge. The low wall hides three. The fourth is behind the hay, the fifth behind the corner of the high wall. */
export const STARTS: Pos[] = [...[4, 3, 5].map((y) => ({ x: OX, y: OY + y })), { x: 10, y: 20 }, { x: 13, y: 12 }];
/** Rounds between the first shot and the soldiers. */
export const RELIEF_IN = 5;
/** The end of the round in which the tow comes in sight, is ready, and leaves. */
export const TOW = { oars: 10, rope: 14, gone: 18 } as const;
/** Where the boat lies, behind the gate. */
export const LANDING: Pos[] = [16, 17, 18].flatMap((y) => [36, 37, 38, 39].map((x) => ({ x, y })));
export function tannersYard(party?: Party): World {
  const w = emptyWorld(rows());
  w.houses = HOUSES.map((h) => ({ ...h, made: MADE[h.sprite], smoulders: false, wet: 0, fire: 0, fallen: false }));
  for (const [kind, x, y] of AROUND) makeThing(w, kind, { x, y });
  for (const p of GATE) makeThing(w, 'gate', p);
  for (let y = OY + 9; y < HEIGHT; y++) makeThing(w, 'fence', { x: OX + 20, y });
  w.tiles.forEach((t, i) => { t.grass = t.ground === 'dirt' && groundAt(i % WIDTH, Math.floor(i / WIDTH)) === 'grass'; });
  w.people = [...muster(party, STARTS, { low: true }), ...PEOPLE.map((p) => makePerson({ ...p, x: p.x + OX, y: p.y + OY }))];
  // Monday's washing.
  w.things.find((t) => t.kind === 'rack' && t.x === 23 && t.y === 5)!.skin = 'wash';
  // A field gun on its way uphill. It has been here since Tuesday, because nobody has brought the oxen.
  makeThing(w, 'cannon', { x: 29, y: 16 }, { facing: 4 }); makeThing(w, 'ball', { x: 31, y: 19 }, { count: 2 });
  // The bark mill has run all morning, and its wheel is still turning.
  makeThing(w, 'flywheel', { x: 22, y: 18 }, { wound: 60 });
  // They were told to keep their eyes open, and two of them do.
  w.people.find((p) => p.id === 'feri')!.prepared = { kind: 'overwatch', at: { x: OX + 7, y: OY + 4 }, radius: 2 };
  w.people.find((p) => p.id === 'amel')!.prepared = { kind: 'set-pike' };
  w.relief = { heard: null, wait: RELIEF_IN, people: RELIEF.map((p) => makePerson({ ...p, x: p.x + OX, y: p.y + OY })), bell: 'Up in the village, a bell begins to ring.', text: 'Boots on the north road. The rest of the garrison is awake.' };
  // The boat lies at the landing, behind the gate.
  w.gate.push(...LANDING.map((p) => ({ ...p })));
  // Ordel tows it away this morning, whatever else happens.
  w.clock = { kind: 'leave', over: false, end: TOW.gone, last: 'The tow rope goes tight, and the ferryboat moves off with nobody of yours aboard.', steps: [
    { round: TOW.oars, cue: 'tow', text: 'Oars on the river. A long rowing boat with six people in it is coming down to the landing: the tow.' },
    { round: TOW.rope, cue: 'towFast', scar: 'tow', text: 'The tow has made its rope fast to the ferryboat, and is waiting for the last keg. They will know your faces again.' }] };
  w.hold = GATE.map((p) => ({ x: p.x - 1, y: p.y }));
  // The raiders want the yard, and what lies in the middle of it.
  w.goals.blue = { x: OX + 16, y: OY + 4 };
  // The team can see the guards and has scouted the raiders. Nobody has noticed the team, except for Feri, who stands on the scaffold and sees over the wall.
  for (const p of w.people) if (p.faction !== 'team') w.known.team[p.id] = { x: p.x, y: p.y, round: 0 };
  return w;
}
export { makePerson, type Sheet, WEAPONS };
