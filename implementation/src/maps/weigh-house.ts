// GENERATED STUB: the names, the people and the story of this place were written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
// Chalk and Straw. The yard of the weigh house at Lisse, where the company shows once a year that it can be trusted with a barrel.
// This is where the plain things are explained. What happens when they meet is not, because finding out is the game.
import type { Action, Pos, ThingKind, World } from '../rules/types.ts';
import { able, flat, makeThing, person, removeThing } from '../rules/world.ts';
import { itemOf, muster, type Party } from './company.ts';
import { emptyWorld, type Ground, type House, makePerson } from './tanners-yard.ts';

export const WIDTH = 34, HEIGHT = 25;
export const HOUSES: House[] = [];
export const YARD = { x0: 2, y0: 4, x1: 27, y1: 20, wall: 11 }, DOOR: Pos = { x: 11, y: 12 }, GATE: Pos[] = [{ x: 27, y: 12 }, { x: 27, y: 13 }];
export const CHALK: Pos = { x: 8, y: 12 }, STRAW: Pos = { x: 24, y: 17 };
const inYard = (x: number, y: number) => x > YARD.x0 && x < YARD.x1 && y > YARD.y0 && y < YARD.y1;
export function groundAt(x: number, y: number): Ground {
  if (Math.abs(x - STRAW.x) < 1.1 && Math.abs(y - STRAW.y) < 1.1) return 'straw';
  if (x > YARD.x0 - .5 && x < YARD.x1 + .5 && y > YARD.y0 - .5 && y < YARD.y1 + .5) return 'paved';
  if (Math.abs(y - 12.5 - Math.sin(x * .2) * .3) < 2.1 && x > 26) return 'dirt';
  if (Math.abs(x - 30.5 - Math.sin(y * .3) * .4) < 1.6 || Math.abs(y - 23 - Math.sin(x * .2) * .5) < 1.3) return 'dirt';
  if (x > 34 && y < 9 || x < -3 && y > 6 && y < 16) return 'garden';
  return 'grass';
}
const PROPS: [ThingKind, number, number][] = [
  ['table', 5, 7], ['crate', 3, 18], ['crate', 4, 19], ['rack', 3, 10], ['tree', 9, 6],
  ['water-barrel', 14, 13], ['low-wall', 14, 16], ['low-wall', 15, 16], ['low-wall', 16, 16], ['stone', 13, 10], ['crate', 25, 6], ['crate', 26, 6], ['rack', 13, 19], ['cart', 20, 19], ['well', 13, 6], ['tree', 31, 5], ['tree', 32, 18], ['fence', 32, 8], ['fence', 32, 9],
];
export function rows(): string[] {
  return Array.from({ length: HEIGHT }, (_, y) => Array.from({ length: WIDTH }, (_, x) => {
    const { x0, y0, x1, y1, wall } = YARD, edge = x >= x0 && x <= x1 && y >= y0 && y <= y1 && (x === x0 || x === x1 || y === y0 || y === y1 || x === wall);
    return edge && !(x === DOOR.x && y === DOOR.y) && !GATE.some((g) => g.x === x && g.y === y) ? '#' : '.';
  }).join(''));
}
/** Everybody comes here with the same things, because the list asks for them. */
export const CAST: Party = [{ id: 'bela', kit: ['sabre', 'bandage'] }, { id: 'nela', kit: ['dagger'] }, { id: 'orel', kit: ['crossbow', 'quiver', 'sausage'] }];
export const STARTS: Pos[] = [{ x: 5, y: 11 }, { x: 5, y: 13 }, { x: 4, y: 15 }];
export const OUT: Pos[] = [11, 12, 13, 14].flatMap((y) => [29, 30, 31].map((x) => ({ x, y })));
export function weighHouse(): World {
  const w = emptyWorld(rows());
  Object.assign(w, { mission: 'weigh', goal: 'gate', feuds: [], order: ['team', 'folk'] } satisfies Partial<World>);
  w.tiles.forEach((t, i) => { t.grass = t.ground === 'dirt' && groundAt(i % WIDTH, Math.floor(i / WIDTH)) === 'grass'; });
  for (const [kind, x, y] of PROPS) makeThing(w, kind, { x, y }, kind === 'stone' ? { count: 3 } : {});
  for (const [x, y] of [[16, 8], [19, 8], [22, 8]]) makeThing(w, 'crate', { x, y }, { skin: 'dummy', count: 0 });
  makeThing(w, 'door', DOOR);
  for (const p of GATE) makeThing(w, 'gate', p, { barred: 60 });
  makeThing(w, 'cannon', { x: 21, y: 12 }, { facing: 2, charged: true }); makeThing(w, 'ball', { x: 20, y: 14 }, { count: 3 });
  w.people = [...muster(CAST, STARTS),
    makePerson({ id: 'pim', name: 'Pim Ossel', role: 'is paid by the hour', faction: 'folk', x: 19, y: 17, physical: 1, mental: 1, kinetic: 0, armour: 0, weapon: 'fists', skills: [], look: 'wim' }),
    makePerson({ id: 'aldous', name: 'Aldous Fenn', role: 'carries things for the weigh house', faction: 'folk', x: 25, y: 9, physical: 1, mental: 1, kinetic: 0, armour: 0, weapon: 'fists', skills: [], look: 'nils', frozen: true })];
  Object.assign(person(w, 'pim')!, { condition: 'down', stable: true, health: 0, low: true });
  person(w, 'bela')!.health -= 25;
  for (const p of w.people) if (p.faction === 'team') p.concentration = 100;
  w.gate = OUT.map((p) => ({ ...p }));
  return w;
}

/** What the lesson can see: the world, what has been ordered since it began, and what is on the screen. */
export type Watch = { w: World; acts: Action[]; chosen: string; since: number };
export type Lesson = { title: string; text: string; task: string; done(s: Watch): boolean; /** Steps of more than one part have a tick for each. */ parts?: { text: string; done(s: Watch): boolean }[]; at?(w: World): Pos | null; /** Does it for whoever does not want to. */ skip?(w: World): void; /** Puts back what is needed. */ mend?(w: World): void };
const did = (s: Watch, type: Action['type'], who?: string) => s.acts.some((a) => a.type === type && (!who || a.who === who));
const thingAt = (w: World, kind: ThingKind) => w.things.find((t) => t.kind === kind), spot = (o?: Pos) => (o ? { x: o.x, y: o.y } : null);
const straw = (w: World) => spot(w.things.find((t) => t.skin === 'dummy')), at = (id: string) => (w: World) => spot(person(w, id));
const isDummy = (s: Watch, target: string) => target.startsWith('crate');
export const LESSONS: Lesson[] = [
  { title: 'Your people', text: 'You lead three people today. Their portraits are at the bottom left. Click a portrait to select somebody. The space bar brings the view to them. The arrow keys move the view, and so does the edge of the screen. The mouse wheel zooms.',
    task: 'Select Bela.', done: (s) => s.chosen === 'bela' },
  { title: 'Walking', text: 'The line on the ground shows how far Bela can go now. Point at a place, and two numbers appear: yellow is stamina, blue is concentration. Stamina is muscle, concentration is attention. Everything costs some of one or of both.',
    task: 'Click the marked place, and Bela walks there.', done: (s) => flat(person(s.w, 'bela')!, CHALK) <= 1, at: () => CHALK },
  { title: 'Turns', text: 'Both bars come back a little every round. What is left over stays, so waiting is never a waste. Strong people have more than 100 stamina, but only 100 in one turn are safe. Beyond that the body refuses, and kinetic work costs health. When you have done all you want, end the turn. Then it is everybody else\'s turn.',
    task: 'End the turn, with the button or with E.', done: (s) => s.w.round > s.since },
  { title: 'The right button', text: 'A right click on anything lists what the selected person can do with it, and the price. Whatever is not possible stands below, with the reason. Hands and blades reach one tile, so somebody has to stand right beside a thing to use it. What hands do depends on the thing: open, carry, load, search.',
    task: '', parts: [{ text: 'Walk with anybody to a place right beside the marked door.', done: (s) => { const d = thingAt(s.w, 'door'); return !d || d.open || s.w.people.some((p) => p.faction === 'team' && flat(p, DOOR) <= 1); } }, { text: 'Right-click the door, and choose “Open the door”.', done: (s) => { const d = thingAt(s.w, 'door'); return !d || d.open; } }], done: (s) => { const d = thingAt(s.w, 'door'); return !d || d.open || s.w.people.some((p) => p.faction === 'team' && p.x > YARD.wall); }, at: () => DOOR, skip: (w) => { const d = thingAt(w, 'door'); if (d) Object.assign(d, { open: true, blocks: false, cover: 'none' }); } },
  { title: 'Striking', text: 'The buttons at the bottom give the same orders as the list, and each has a letter. Point at a button to read what it does. Many orders then ask for a target. Esc or a right click puts an order away again. Nobody walks to their target by themselves.',
    task: '', parts: [{ text: 'Walk with Bela to a place right beside a straw man. It may take more than one turn.', done: (s) => s.acts.some((a) => a.type === 'attack') || s.w.things.some((t) => t.skin === 'dummy' && flat(t, person(s.w, 'bela')!) <= 1) }, { text: 'Strike it: F, then click the straw man.', done: (s) => s.acts.some((a) => a.type === 'attack' && a.who === 'bela' && isDummy(s, a.target)) }], done: (s) => s.acts.some((a) => a.type === 'attack' && a.who === 'bela' && isDummy(s, a.target)), at: straw },
  { title: 'Shooting', text: 'Orel\'s crossbow reaches 10 tiles, and has to be reloaded after each shot. Orel has to see the target, so he cannot shoot from behind a wall. A shot flies in a straight line. Whatever else is in its way takes a part of it, or all of it, and that includes friends.',
    task: '', parts: [{ text: 'Walk with Orel through the door, and shoot a straw man: F, then click the straw man himself.', done: (s) => s.acts.some((a) => a.type === 'attack' && a.who === 'orel' && isDummy(s, a.target)) }, { text: 'Reload with R.', done: (s) => did(s, 'reload', 'orel') }], done: (s) => s.acts.some((a) => a.type === 'attack' && a.who === 'orel' && isDummy(s, a.target)) && did(s, 'reload', 'orel'), at: straw },
  { title: 'Cover', text: 'Point at any object, and it says how much of a shot it stops. High cover works wherever it stands in the way. Low cover only helps people right behind it, and twice as much if they crouch. Whoever crouches is also harder to see.',
    task: 'Let somebody crouch right behind the low wall, with C.', done: (s) => s.w.people.some((p) => p.faction === 'team' && able(p) && p.low && s.w.things.some((t) => t.kind === 'low-wall' && flat(t, p) <= 1)), at: () => ({ x: 15, y: 17 }) },
  { title: 'Pushing', text: 'Anybody can shove what stands beside them. Bela, Nela and Orel are kinetics: they can also push without touching. That takes the same muscles, so it costs stamina as well.',
    task: '', parts: [{ text: 'Stand right beside the barrel and shove it: V, then click the barrel.', done: (s) => did(s, 'shove') }, { text: 'Nudge something from a few steps away: N, then click the thing, then click the side it should move to.', done: (s) => did(s, 'nudge') }], done: (s) => did(s, 'shove') && did(s, 'nudge'), at: (w) => spot(thingAt(w, 'water-barrel')) },
  { title: 'Hurling', text: 'Hurl flings a small loose object at a target, without hands. Right-click the object, choose “Hurl”, then choose where it should go. A stone hits as hard as a sabre.',
    task: 'Right-click a stone, choose “Hurl the stone…”, then click a straw man.', done: (s) => s.acts.some((a) => a.type === 'hurl' && isDummy(s, a.target)), at: (w) => spot(thingAt(w, 'stone')) },
  { title: 'Bags', text: 'Everybody has room for ten things. I opens the inventory. Drag a thing to another place, or click the thing and then the place. Friends can be up to 3 tiles away, and whoever starts the swap pays for it.',
    task: 'Select Orel, press I, and move his sausage into the bag of somebody else.', done: (s) => !person(s.w, 'orel')!.tools.some((t) => t.kind === 'sausage'), at: at('orel'), mend: (w) => { if (!w.people.some((p) => p.tools.some((t) => t.kind === 'sausage'))) person(w, 'orel')!.tools.push(itemOf('sausage')); } },
  { title: 'Wounds', text: 'Bela cut himself at breakfast. Whoever carries bandages can give back 30 health, once for each person in a mission. Somebody who goes down bleeds for three rounds and then dies. Anybody beside them can stop that with bare hands.',
    task: 'Bandage Bela, with A.', done: (s) => person(s.w, 'bela')!.tended, at: at('bela') },
  { title: 'Carrying', text: 'Somebody who is down can be carried. It takes both hands, and it is slow. Pim is not hurt. He is paid by the hour for lying there.',
    task: '', parts: [{ text: 'Stand beside Pim, right-click him, and choose “Carry Pim”.', done: (s) => s.w.people.some((p) => p.carries === 'pim') || flat(person(s.w, 'pim')!, STRAW) <= 1 }, { text: 'Take him to the marked straw on the ground, near the gate, and put him down with P.', done: (s) => flat(person(s.w, 'pim')!, STRAW) <= 1 && !s.w.people.some((p) => p.carries === 'pim') }], done: (s) => flat(person(s.w, 'pim')!, STRAW) <= 1 && !s.w.people.some((p) => p.carries === 'pim'), at: (w) => (w.people.some((p) => p.carries === 'pim') ? STRAW : spot(person(w, 'pim'))) },
  { title: 'Frightened people', text: 'Some people are too frightened to move. Aldous is afraid of kinetics, straw men and cannons. Take somebody like that by the hand, and they follow you for a round or two.',
    task: 'Stand beside Aldous, right-click him, and choose “Take Aldous by the hand”.', done: (s) => !person(s.w, 'aldous')?.frozen, at: at('aldous') },
  { title: 'Loading the cannon', text: 'Aldous has gone to look for the examiner. A cannon needs three things to fire: powder, a ball, and a flame at the touch hole. There is powder in this one already. Pick up a cannonball, then right-click the cannon and choose “Load the cannonball”. With empty hands you turn it: the muzzle always turns away from whoever pushes. Point at the cannon to see where it aims.',
    task: '', parts: [{ text: 'Pick up a cannonball.', done: (s) => s.w.people.some((p) => p.holding && s.w.things.some((t) => t.id === p.holding && t.kind === 'ball')) || !!thingAt(s.w, 'cannon')?.shot }, { text: 'Stand beside the cannon and load it.', done: (s) => !!thingAt(s.w, 'cannon')?.shot }, { text: 'The gate is in the east. Stand on the west side of the cannon, at the marked place, and choose “Turn the cannon to the east”.', done: (s) => thingAt(s.w, 'cannon')?.facing === 0 }], done: (s) => { const c = thingAt(s.w, 'cannon'); return !c || c.shot && c.facing === 0; }, at: (w) => { const c = thingAt(w, 'cannon'), carried = w.people.some((p) => p.holding && w.things.some((t) => t.id === p.holding && t.kind === 'ball')); return !c ? null : c.shot ? { x: c.x - 1, y: c.y } : carried ? spot(c) : spot(thingAt(w, 'ball')); }, skip: (w) => Object.assign(thingAt(w, 'cannon') ?? {}, { shot: true, charged: true, facing: 0 }), mend: (w) => { Object.assign(thingAt(w, 'cannon') ?? {}, { charged: true }); w.people = w.people.filter((p) => p.id !== 'aldous'); } },
  { title: 'Firing the cannon', text: 'Nela can make a spark on anything she sees clearly, up to 8 tiles away. A spark at the touch hole is enough. Any other flame does it too. Check who stands in front of the muzzle, and right behind it. A shot is heard by everybody, everywhere.',
    task: 'Fire the cannon: Spark with Nela, S, then the cannon.', done: (s) => s.w.things.filter((t) => t.kind === 'gate').length < GATE.length, at: (w) => spot(thingAt(w, 'cannon')), skip: (w) => { for (const t of w.things.filter((o) => o.kind === 'gate')) removeThing(w, t.id); },
    mend: (w) => { const c = thingAt(w, 'cannon'); if (c && !c.shot) { Object.assign(c, { charged: true, wet: false }); if (!thingAt(w, 'ball')) makeThing(w, 'ball', { x: 20, y: 14 }, { count: 3 }); } } },
  { title: 'Leaving', text: 'What you have to do always stands at the top of the screen. Every way out has a sign and a dashed edge on the ground. If it is out of view, the sign waits at the edge of the screen. The examiner is still at lunch.',
    task: 'Bring everybody who can walk out through the gate.', done: (s) => s.w.status !== 'playing', at: () => ({ x: 29, y: 12 }) },
];
