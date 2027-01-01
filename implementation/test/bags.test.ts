// What people carry, and how it changes hands in the middle of a job.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ItemId, World } from '../src/rules/types.ts';
import { objection, priceOf } from '../src/rules/actions.ts';
import { makeThing, thing } from '../src/rules/world.ts';
import { BASIC } from '../src/rules/data.ts';
import { itemOf } from '../src/maps/company.ts';
import { act, field, put, ready, who } from './helpers.ts';

const rich = { stamina: 500, concentration: 500 };
const has = (w: World, id: string, ...kit: ItemId[]) => { who(w, id).tools = kit.map(itemOf); };
const bag = (w: World, id: string) => who(w, id).tools.map((t) => t.holds ?? t.kind);
const pair = (far = 1) => { const w = field(); put(w, 'nela', 5, 4, { weapon: 'dagger', set: rich }); put(w, 'orel', 5 + far, 4, { weapon: 'sabre', set: rich }); return ready(w); };

test('changing weapons takes attention more than strength, and the old one takes the place of the new one', () => {
  const w = pair(); has(w, 'nela', 'rope', 'sabre', 'stone'); const a = { type: 'take-out', who: 'nela', slot: 1 } as const, c = priceOf(w, a);
  assert.ok(c.concentration >= 3 * c.stamina && c.concentration > BASIC['pick-up'][1]); who(w, 'nela').prepared = { kind: 'set-pike' };
  const v = act(w, a); assert.equal(who(v, 'nela').weapon!.kind, 'sabre'); assert.deepEqual(bag(v, 'nela'), ['rope', 'dagger', 'stone']); assert.equal(who(v, 'nela').prepared, null);
  assert.equal(who(v, 'nela').concentration, 500 - c.concentration);
  // The weapon can be put away although the other hand holds something.
  const s = act(act(w, { type: 'take-out', who: 'nela', slot: 0 }), { type: 'stow', who: 'nela', weapon: true }); assert.ok(who(s, 'nela').holding && !who(s, 'nela').weapon); assert.ok(bag(s, 'nela').includes('dagger'));
});
test('a pike fits into no bag', () => {
  const w = pair(); who(w, 'nela').weapon = { kind: 'pike', unloaded: 0, jammed: false }; has(w, 'nela', 'dagger');
  assert.equal(objection(w, { type: 'stow', who: 'nela' }), 'too long for a bag');
  const v = act(w, { type: 'take-out', who: 'nela', slot: 0 }); assert.equal(who(v, 'nela').weapon!.kind, 'dagger'); assert.deepEqual(bag(v, 'nela'), []); assert.ok(v.things.some((t) => t.kind === 'weapon' && t.weapon!.kind === 'pike'));
  // It can go from hand to hand, if the other hand is empty.
  assert.equal(objection(w, { type: 'give', who: 'nela', slot: -1, target: 'orel' }), 'orel has no room for it'); who(w, 'orel').weapon = null;
  const g = act(w, { type: 'give', who: 'nela', slot: -1, target: 'orel' }); assert.equal(who(g, 'orel').weapon!.kind, 'pike'); assert.equal(who(g, 'nela').weapon, null);
});
test('whoever picks up a second weapon keeps the first one, if it fits', () => {
  const w = pair(), t = makeThing(w, 'weapon', { x: 5, y: 4 }, { weapon: { kind: 'arquebus', unloaded: 2, jammed: false } }).id, v = act(w, { type: 'pick-up', who: 'nela', item: t });
  assert.equal(who(v, 'nela').weapon!.kind, 'arquebus'); assert.deepEqual(bag(v, 'nela'), ['dagger']); assert.ok(priceOf(w, { type: 'pick-up', who: 'nela', item: t }).concentration > 0);
});
test('things change hands up to three tiles apart, and not through a wall', () => {
  for (const [far, ok] of [[1, true], [3, true], [4, false]] as const) {
    const w = pair(far); has(w, 'nela', 'rope'); has(w, 'orel', 'crowbar'); const a = { type: 'swap', who: 'nela', slot: 0, target: 'orel', theirs: 0 } as const;
    if (!ok) { assert.equal(objection(w, a), 'orel is too far away'); continue; }
    const v = act(w, a); assert.deepEqual([bag(v, 'nela'), bag(v, 'orel')], [['crowbar'], ['rope']]); assert.ok(who(v, 'nela').concentration < 500); assert.equal(who(v, 'orel').concentration, 500);
  }
  const w = pair(3); has(w, 'nela', 'rope'); for (let y = 0; y < 9; y++) w.tiles[y * w.width + 6].ground = 'wall'; ready(w);
  assert.equal(objection(w, { type: 'give', who: 'nela', slot: 0, target: 'orel' }), 'a wall is in the way');
  for (let y = 0; y < 9; y++) if (y !== 4) w.tiles[y * w.width + 6].ground = 'stone'; w.tiles[4 * w.width + 6].ground = 'stone'; makeThing(w, 'door', { x: 6, y: 4 }, { blocks: true }); ready(w);
  assert.equal(objection(w, { type: 'give', who: 'nela', slot: 0, target: 'orel' }), 'the door is in the way');
});
test('no hand reaches around the closed corner of a house', () => {
  const w = pair(); who(w, 'orel').y = 5; has(w, 'nela', 'rope', 'bandage'); w.tiles[4 * w.width + 6].ground = 'wall'; const stone = makeThing(w, 'stone', { x: 6, y: 5 }).id;
  const all = () => [{ type: 'give', who: 'nela', slot: 0, target: 'orel' }, { type: 'tend', who: 'nela', target: 'orel' }, { type: 'handle', who: 'nela', target: 'orel' }, { type: 'pick-up', who: 'nela', item: stone }] as const;
  ready(w); for (const a of all()) assert.equal(objection(w, a), null, a.type);
  makeThing(w, 'door', { x: 5, y: 5 }, { blocks: true }); ready(w); for (const a of all()) assert.equal(objection(w, a), 'a wall is in the way', `door ${a.type}`);
  w.things = w.things.filter((t) => t.kind !== 'door'); w.tiles[5 * w.width + 5].ground = 'wall'; ready(w); for (const a of all()) assert.equal(objection(w, a), 'a wall is in the way', a.type);
});
test('two full bags can still swap, and one full bag takes nothing more', () => {
  const w = pair(); has(w, 'nela', ...Array<ItemId>(9).fill('stone')); has(w, 'orel', ...Array<ItemId>(8).fill('stone'), 'goose');
  assert.equal(objection(w, { type: 'give', who: 'nela', slot: 0, target: 'orel' }), 'orel has no room for it'); assert.equal(objection(w, { type: 'swap', who: 'nela', slot: null, target: 'orel', theirs: 8 }), 'has no room for it');
  const v = act(w, { type: 'swap', who: 'nela', slot: 2, target: 'orel', theirs: 8 }); assert.equal(bag(v, 'nela')[2], 'goose'); assert.equal(bag(v, 'orel')[8], 'stone'); assert.equal(who(v, 'nela').tools.length, 9);
});
test('weapons can be swapped from hand to hand, with whatever is wrong with them', () => {
  const w = pair(2); who(w, 'orel').weapon = { kind: 'crossbow', unloaded: 1, jammed: true };
  const v = act(w, { type: 'swap', who: 'nela', slot: -1, target: 'orel', theirs: -1 }); assert.deepEqual(who(v, 'nela').weapon, { kind: 'crossbow', unloaded: 1, jammed: true }); assert.equal(who(v, 'orel').weapon!.kind, 'dagger');
});
test('friends who are down can be relieved of their things from close by, strangers cannot', () => {
  const w = pair(2); has(w, 'orel', 'brandy'); Object.assign(who(w, 'orel'), { condition: 'down', health: 0, weapon: null }); const a = { type: 'swap', who: 'nela', slot: null, target: 'orel', theirs: 0 } as const;
  assert.equal(objection(w, a), 'orel is too far away'); who(w, 'orel').x = 6; assert.deepEqual(bag(act(w, a), 'nela'), ['brandy']);
  const v = field(); v.feuds = []; put(v, 'nela', 5, 4, { set: rich }); put(v, 'guard', 6, 4, { faction: 'red' }); has(v, 'guard', 'brandy'); assert.equal(objection(v, { ...a, target: 'guard' }), 'guard does not want to');
});
test('things can be laid down, and are there afterwards', () => {
  const w = pair(); has(w, 'nela', 'oil', 'stone'); let v = act(w, { type: 'leave', who: 'nela', slot: 0 }); v = act(v, { type: 'leave', who: 'nela', slot: 0 }); v = act(v, { type: 'leave', who: 'nela', slot: -1 });
  assert.equal(who(v, 'nela').weapon, null); assert.deepEqual(bag(v, 'nela'), []); assert.deepEqual(v.things.filter((t) => t.x === 5 && t.y === 4).map((t) => t.kind).sort(), ['stone', 'tool', 'weapon']);
  const oil = v.things.find((t) => t.kind === 'tool')!; assert.deepEqual(bag(act(v, { type: 'pick-up', who: 'nela', item: oil.id }), 'nela'), ['oil']); assert.ok(thing(v, oil.id));
});
