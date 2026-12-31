// GENERATED STUB: the names, the people and the story of this place were written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
// First Ice. The first call across the water, two weeks before anybody should be on it.
// Ysa Carde has a burst appendix, the surgeon lives on the other bank, and upstream a timber jam is about to let go.
import type { Pos, ThingKind, World } from '../rules/types.ts';
import { fullConcentration } from '../rules/data.ts';
import { makeThing } from '../rules/world.ts';
import { muster, type Party } from './company.ts';
import { emptyWorld, type Ground, type House, makePerson, type Sheet } from './tanners-yard.ts';

export const WIDTH = 96, HEIGHT = 50;
export const HOUSES: House[] = [];
const wave = (y: number, a: number, f: number, s = 0) => a * Math.sin(y * f + s);
export const westBank = (y: number) => 7 + wave(y, 1, .3) + wave(y, .8, .11, 2), eastBank = (y: number) => 87.5 + wave(y, 1, .27, 1) + wave(y, .8, .13);
/** Mud and reeds in the middle. It is land, and land does not break. */
const island = (x: number, y: number) => ((x - 46) / 6.5) ** 2 + ((y - 35) / 3.6) ** 2 < 1 + .25 * Math.sin(x * 1.7 + y);
/** The river is never quite still in two places. */
export const mainCurrent = (y: number) => 68 + wave(y, 2.6, .17), sideCurrent = (y: number) => 23 + wave(y, 1.8, .21, 1);
const noise = (x: number, y: number, n = 0) => { const s = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (x: number, y: number, k: number, n: number) => { const X = x / k, Y = y / k, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j; return (noise(i, j, n) * (1 - u) + noise(i + 1, j, n) * u) * (1 - v) + (noise(i, j + 1, n) * (1 - u) + noise(i + 1, j + 1, n) * u) * v; };
export const ROAD = 15;
/** How thick the ice is. Hand-made rules, so that it can be read: near a current thin, on the old winter road thick, in between a patchwork. */
export function thickness(x: number, y: number): number {
  const a = Math.abs(x - mainCurrent(y)), b = Math.abs(x - sideCurrent(y));
  if (a < 1.5 || b < 1.1) return 1;
  if (a < 2.5 || b < 2.1) return 2;
  if (Math.abs(y - ROAD) <= 1) return 5;
  const n = smooth(x, y, 6, 3);
  if (a < 3.8 || b < 3.2) return 3;
  return n < .2 ? 2 : n < .42 ? 3 : n < .8 ? 4 : 5;
}
const drift = (x: number, y: number) => smooth(x + 40, y, 7, 9) > .64 && Math.abs(y - ROAD) > 1;
export function groundAt(x: number, y: number): Ground {
  if (x < westBank(y) || x > eastBank(y)) {
    if (Math.abs(y - ROAD - .2) < 1.3 || x < 1.5 && x > -1.2 || x > 93 && x < 95.5) return 'dirt';
    return 'snow';
  }
  return island(x, y) ? 'snow' : 'ice';
}
const PROPS: [ThingKind, number, number][] = [
  // the barges the Duke's men sank across the river, still in line
  ...[6, 11, 18, 23, 28, 33, 38, 43, 47].map((y): [ThingKind, number, number] => ['barge', Math.round(mainCurrent(y)) - 6, y]),
  // the piles of the boom, on both sides of the smaller current
  ...[4, 8, 12, 18, 22, 26, 30, 34, 38, 42, 46].flatMap((y): [ThingKind, number, number][] => [['pile', Math.round(sideCurrent(y)) - 5, y], ['pile', Math.round(sideCurrent(y)) + 5, y]]),
  // fir branches mark the winter road
  ...Array.from({ length: 19 }, (_, i): [ThingKind, number, number] => ['branch', 11 + i * 4, ROAD - 2]),
  ['stone', 84, 19], ['stone', 80, 24], ['stone', 59, 21], ['stone', 41, 36], ['stone', 33, 27], ['crate', 42, 34], ['tree', 49, 35], ['tree', 44, 36], ['fence', 90, 12], ['fence', 91, 12], ['fence', 92, 12], ['cart', 91, 18], ['hay', 92, 9],
  ['tree', 3, 7], ['tree', 4, 22], ['tree', 2, 30], ['tree', 4, 40], ['tree', 92, 25], ['tree', 93, 33], ['tree', 91, 42], ['fence', 4, 12], ['fence', 5, 12], ['cart', 3, 18],
];
const folk = (id: string, name: string, role: string, x: number, y: number, look: string, more: Partial<Sheet> = {}): Sheet => ({ id, name, role, faction: 'folk', x, y, physical: 1, mental: 1, kinetic: 0, armour: 0, weapon: 'fists', skills: [], look, caution: 1, ...more });
export const PEOPLE: Sheet[] = [
  folk('ysa', 'Ysa Carde', 'writes letters', 84, 16, 'maid'),
  folk('corin', 'Corin Abel', 'carries the winter post', 57, 24, 'trader', { frozen: true }),
  folk('marthe', 'Marthe Aldring', 'sells hot chestnuts', 37, 21, 'wife', { frozen: true }),
  folk('nils', 'Nils Aldring', 'pushes the chestnut barrow', 34, 24, 'old', { frozen: true }),
  folk('stepan', 'Stepan Voll', 'looks after the boom', 28, 33, 'trader', { frozen: true }),
];
export function rows(): string[] { return Array.from({ length: HEIGHT }, () => '.'.repeat(WIDTH)); }
/** The end of the round in which Ysa gets a fever, takes lasting harm, and dies. */
export const ILL = { fever: 14, harm: 20, dies: 26 } as const;
export const STARTS: Pos[] = [{ x: 87, y: 15 }, { x: 87, y: 17 }, { x: 87, y: 13 }, { x: 89, y: 16 }, { x: 88, y: 20 }];
export function firstIce(party?: Party): World {
  const w = emptyWorld(rows());
  Object.assign(w, { mission: 'ice', goal: 'across', feuds: [], order: ['team', 'folk'], weather: 'damp', patient: 'ysa', breakup: { from: 15, row: 0, step: 3 } } satisfies Partial<World>);
  w.clock = { kind: 'patient', over: false, end: ILL.dies, last: 'Ysa stops shivering, and then she stops. Nobody says anything for a while.', steps: [
    { round: ILL.fever, cue: 'fever', text: 'Ysa Carde has a fever. She talks to somebody who is not here, and spells every word.' },
    { round: ILL.harm, cue: 'failing', scar: 'ysa', text: 'Something has burst. Ysa is grey, and quiet. If she lives now, she will not be the same.' }] };
  w.tiles.forEach((t, i) => {
    const x = i % WIDTH, y = Math.floor(i / WIDTH);
    if (groundAt(x, y) !== 'ice') return;
    t.ground = 'ice'; t.ice = thickness(x, y); t.snow = drift(x, y);
  });
  for (const [kind, x, y] of PROPS) makeThing(w, kind, { x, y }, kind === 'stone' ? { count: 3 } : {});
  w.people = [...muster(party, STARTS), ...PEOPLE.map((p) => makePerson(p))];
  const ysa = w.people.find((p) => p.id === 'ysa')!;
  Object.assign(ysa, { condition: 'down', stable: true, health: 0, low: true });
  makeThing(w, 'sledge', ysa, { rider: ysa.id });
  for (const p of w.people) p.concentration = fullConcentration(p);
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) if (x < westBank(y)) w.gate.push({ x, y });
  return w;
}
