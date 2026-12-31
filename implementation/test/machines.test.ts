// The ox, the noon gun, the lion, the fire engine, the flywheel, and everybody who minds a loud noise.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Action, World } from '../src/rules/types.ts';
import { flat, makeThing, person, thing, tileAt } from '../src/rules/world.ts';
import { objection, priceOf, resolve } from '../src/rules/actions.ts';
import { flee } from '../src/rules/folk.ts';
import { worldTurn } from '../src/rules/turns.ts';
import { gooseFair } from '../src/maps/goose-fair.ts';
import { act, field, fixed, put, ready, who } from './helpers.ts';

const rich = { stamina: 900, concentration: 900 };
const hands = (id: string): Action => ({ type: 'handle', who: 'nela', target: id });
const stage = (x = 10, y = 4) => { const w = field(30, 9); put(w, 'nela', x, y, { kinetic: 3, mental: 4, skills: ['spark', 'tamper', 'nudge' as never], set: rich }); return w; };
const whistle = (w: World, id: string) => { who(w, id).tools.push({ kind: 'whistle' }); return act(ready(w), { type: 'tool', who: id, tool: 'whistle', target: id }); };

test('an ox runs from a whistle, its cart behind it, and pushes aside whoever is in the lane', () => {
  const w = stage(4), cart = makeThing(w, 'cart', { x: 9, y: 4 }, { facing: 0 }), ox = makeThing(w, 'ox', { x: 10, y: 4 }, { pulls: cart.id }); put(w, 'orel', 13, 4);
  const v = whistle(w, 'nela'), o = thing(v, ox.id)!, c = thing(v, cart.id)!; assert.equal(o.x, 18); assert.equal(flat(o, c), 1); assert.equal(who(v, 'orel').health, 80); assert.ok(who(v, 'orel').y !== 4 || who(v, 'orel').x !== 13);
  assert.ok(!v.people.some((p) => p.x === o.x && p.y === o.y));
});
test('somebody who has scratched it between the horns has a round of peace', () => {
  const w = stage(9), ox = makeThing(w, 'ox', { x: 10, y: 4 }); const v = whistle(act(ready(w), hands(ox.id)), 'nela'); assert.equal(thing(v, ox.id)!.x, 10);
  assert.ok(thing(whistle(w, 'nela'), ox.id)!.x > 10);
});
test('an ox does not run into fire, water or walls, and never dies of a scratch', () => {
  const w = stage(4), ox = makeThing(w, 'ox', { x: 10, y: 4 }); for (let y = 0; y < 9; y++) w.tiles[y * w.width + 14].ground = 'water'; const v = whistle(w, 'nela'); assert.ok(thing(v, ox.id)!.x < 14);
  const hit = act(ready({ ...w, people: [{ ...who(w, 'nela'), x: 9 }] }), { type: 'attack', who: 'nela', target: ox.id }); assert.ok(thing(hit, ox.id)); assert.ok(flat(thing(hit, ox.id)!, { x: 10, y: 4 }) > 0);
});
test('a gun wants powder, then a ball, then a flame, in that order', () => {
  const w = stage(9), gun = makeThing(w, 'cannon', { x: 10, y: 4 }).id, keg = makeThing(w, 'powder-cask', { x: 10, y: 5 }), ball = makeThing(w, 'ball', { x: 9, y: 5 }, { count: 2 }).id, gate = makeThing(w, 'gate', { x: 18, y: 4 }).id; put(w, 'foe', 15, 4, { faction: 'red' });
  const inHand = act(ready(w), { type: 'pick-up', who: 'nela', item: ball }); assert.ok(!thing(act(inHand, hands(gun)), gun)!.shot, 'without powder it rolls out again');
  let v = act(ready(w), hands(gun)); assert.ok(thing(v, gun)!.charged); assert.ok(!thing(v, gun)!.shot); v.things = v.things.filter((t) => t.id !== keg.id);
  v = act(act(v, { type: 'pick-up', who: 'nela', item: ball }), hands(gun)); assert.ok(thing(v, gun)!.shot); assert.equal(who(v, 'nela').holding, null);
  const r = act(ready(v), { type: 'spark', who: 'nela', target: gun }); assert.equal(who(r, 'foe').condition, 'down'); assert.equal(thing(r, gate), undefined); assert.ok(!thing(r, gun)!.charged);
  // Whoever stands behind a gun learns why nobody does.
  assert.ok(who(r, 'nela').health < who(v, 'nela').health);
});
test('a gun without a ball is only loud, and turns away from whoever pushes it', () => {
  const w = stage(10, 5), gun = makeThing(w, 'cannon', { x: 10, y: 4 }, { charged: true, facing: 0 }).id; put(w, 'far', 10, 0, { faction: 'red' });
  const t = act(ready(w), hands(gun)); assert.equal(thing(t, gun)!.facing, 6); const v = act(t, { type: 'spark', who: 'nela', target: gun }); assert.equal(who(v, 'far').health, 100);
});
test('nobody hurls a cannonball by thought', () => { const w = stage(9), b = makeThing(w, 'ball', { x: 10, y: 4 }).id; who(w, 'nela').skills = ['hurl']; put(w, 'foe', 15, 4, { faction: 'red' }); assert.match(objection(ready(w), { type: 'hurl', who: 'nela', item: b, target: 'foe' })!, /too heavy/); });
test('the lion walks as far as it was wound, and people who could not move look up', () => {
  const w = stage(9), lion = makeThing(w, 'lion', { x: 10, y: 4 }, { wound: 2 }).id; put(w, 'linne', 17, 5, { faction: 'folk', weapon: 'fists', set: { frozen: true, low: true } }); put(w, 'orel', 12, 4);
  let v = act(ready(w), hands(lion)); assert.equal(thing(v, lion)!.wound, 3); v = act(v, hands(lion)); assert.equal(thing(v, lion)!.x, 19); assert.ok(!who(v, 'linne').frozen); assert.equal(who(v, 'orel').health, 100);
});
test('a fire engine puts out what is in front of it, three times', () => {
  const w = stage(9), pump = makeThing(w, 'pump', { x: 10, y: 4 }).id; for (let x = 12; x < 16; x++) { w.tiles[4 * w.width + x].fire = 3; } let v = act(ready(w), hands(pump)); assert.ok([12, 13, 14, 15].every((x) => !tileAt(v, { x, y: 4 }).fire));
  v = act(act(act(v, hands(pump)), hands(pump)), hands(pump)); assert.equal(thing(v, pump)!.wound, 0); const b = makeThing(v, 'water-barrel', { x: 9, y: 5 }).id; v = act(ready(v), hands(pump)); assert.equal(thing(v, pump)!.wound, 3); assert.equal(thing(v, b), undefined);
});
test('a flywheel pays for a push, slows down, and wants to be cranked', () => {
  const w = stage(9), wheel = makeThing(w, 'flywheel', { x: 10, y: 4 }, { wound: 60 }).id, stone = makeThing(w, 'stone', { x: 9, y: 7 }).id, a: Action = { type: 'nudge', who: 'nela', target: stone, dir: 0 };
  assert.equal(priceOf(ready(w), a).stamina, 0); const v = act(w, a); assert.equal(thing(v, wheel)!.wound, 50); assert.equal(who(v, 'nela').stamina, 900); assert.equal(who(v, 'nela').concentration, 890);
  const later = worldTurn(v, fixed()).world; assert.equal(thing(later, wheel)!.wound, 40); const c = act(later, hands(wheel)); assert.equal(thing(c, wheel)!.wound, 60); assert.equal(who(later, 'nela').stamina - who(c, 'nela').stamina, 20);
  // Hands get nothing out of it, and neither does somebody across the yard.
  assert.ok(priceOf(w, { type: 'shove', who: 'nela', target: wheel }).stamina > 0); who(w, 'nela').x = 4; assert.equal(priceOf(w, a).stamina, 10);
});
test('a loud noise sends people running from it, unless somebody holds their hand', () => {
  const w = stage(10); w.goal = 'folk'; w.need = 1; w.order = ['team', 'folk']; put(w, 'miro', 13, 4, { faction: 'folk', weapon: 'fists', set: { bound: { to: 'nela', until: 9 } } }); put(w, 'dorte', 13, 6, { faction: 'folk', weapon: 'fists', set: { frozen: true } });
  put(w, 'hanne', 11, 4, { faction: 'folk', weapon: 'fists', set: { bound: { to: 'nela', until: 9 } } });
  put(w, 'orel', 10, 0, { faction: 'red' }); who(w, 'nela').weapon = put(field(), 'gun', 0, 0, { weapon: 'arquebus' }).weapon;
  const v = act(ready(w), { type: 'attack', who: 'nela', target: 'orel' }); assert.ok(!who(v, 'hanne').panic, 'held by the hand'); assert.ok(who(v, 'miro').panic && !who(v, 'miro').bound); assert.ok(!who(v, 'dorte').panic, 'stiff with fear is stiff with fear'); const a = flee(v, 'miro', 0)!; assert.equal(a.type, 'walk'); if (a.type === 'walk') assert.ok(flat(a.path.at(-1)!, who(v, 'nela')) > 3 + 3);
});
test('fire makes even the frightened run', () => {
  const w = stage(3); w.goal = 'folk'; w.need = 1; put(w, 'dorte', 13, 4, { faction: 'folk', weapon: 'fists', set: { frozen: true, low: true } }); w.tiles[4 * w.width + 14].fire = 3; const v = worldTurn(w, fixed()).world; assert.ok(!who(v, 'dorte').frozen && who(v, 'dorte').panic);
});
test('the ferry at the fair leaves four rounds after the first shot, and the other ways out stay', () => {
  let w = gooseFair(); const all = w.gate.length, gun = w.things.find((t) => t.kind === 'cannon')!; Object.assign(person(w, 'nela')!, { x: 28, y: 18, ...rich }); person(w, 'nela')!.skills.push('spark');
  const r = resolve(ready(w), { type: 'spark', who: 'nela', target: gun.id }, fixed()); assert.ok(r.ok); w = r.world; assert.equal(w.ferry!.casts, 5); for (let i = 0; i < 5; i++) { assert.ok(!w.ferry!.gone); w = worldTurn(w, fixed()).world; } assert.ok(w.ferry!.gone); assert.ok(w.gate.length < all && w.gate.length > 40);
});
