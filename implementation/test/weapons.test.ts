// What every weapon does that no other does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { act, field, fixed, put, ready, straight, who } from './helpers.ts';
import { objection, priceOf, resolve } from '../src/rules/actions.ts';
import { decide, freshMemory } from '../src/rules/ai.ts';
import { FARTHEST, RUN, SWEEP, WEAPONS } from '../src/rules/data.ts';
import { pushPerson } from '../src/rules/react.ts';
import { context } from '../src/rules/actions.ts';
import { beginTurn } from '../src/rules/turns.ts';
import { MANNER } from '../src/rules/verbs.ts';
import { handOf, muster, parse } from '../src/maps/company.ts';
import type { Action, WeaponKind, World } from '../src/rules/types.ts';

const rich = { stamina: 130, concentration: 130 };
/** Somebody with this weapon, and an enemy beside them with that one. */
const pair = (mine: WeaponKind, theirs: WeaponKind = 'sabre', more = {}, far = 1): World => { const w = field(); put(w, 'me', 5, 4, { weapon: mine, set: rich }); put(w, 'foe', 5 + far, 4, { faction: 'red', weapon: theirs, set: rich, ...more }); return ready(w); };
const hit = (w: World, by = 'me', on = 'foe') => act(w, { type: 'attack', who: by, target: on });

test('every weapon says what is special about it, and no two do the same', () => {
  const l = Object.keys(WEAPONS) as WeaponKind[]; assert.equal(new Set(l.map((k) => MANNER[k])).size, l.length);
  for (const [k, order] of [['rapier', 'Parry'], ['sabre', 'Slash in passing'], ['greatsword', 'Sweep'], ['pike', 'Brace']] as const) assert.match(MANNER[k], new RegExp(`Order ${order}`));
});
test('a dagger strikes more often than anything else', () => {
  const c = (k: WeaponKind) => priceOf(pair(k), { type: 'attack', who: 'me', target: 'foe' }); for (const k of ['rapier', 'sabre', 'greatsword', 'pike', 'cudgel'] as const) assert.ok(c('dagger').concentration < c(k).concentration && c('dagger').stamina < c(k).stamina, k);
});
test('a rapier finds the gaps in armour', () => {
  assert.equal(who(hit(pair('rapier', 'sabre', { armour: 10 })), 'foe').health, 100 - WEAPONS.rapier.hit); assert.equal(who(hit(pair('sabre', 'sabre', { armour: 10 })), 'foe').health, 100 - WEAPONS.sabre.hit + 10);
});
test('parry: the next blow is turned aside and answered, and only that one', () => {
  const w = act(pair('rapier', 'sabre', { armour: 10 }), { type: 'parry', who: 'me' }); w.turn = 'red'; const a = hit(w, 'foe', 'me');
  assert.equal(who(a, 'me').health, who(w, 'me').health); assert.equal(who(a, 'foe').health, 100 - WEAPONS.rapier.hit); assert.ok(who(hit(a, 'foe', 'me'), 'me').health < who(w, 'me').health);
  // A pike is out of reach for an answer, and a bolt is not a blow.
  const p = act(pair('rapier', 'pike', {}, 2), { type: 'parry', who: 'me' }); p.turn = 'red'; const b = hit(p, 'foe', 'me'); assert.equal(who(b, 'me').health, who(p, 'me').health); assert.equal(who(b, 'foe').health, 100);
  const q = act(pair('rapier', 'crossbow', {}, 4), { type: 'parry', who: 'me' }); q.turn = 'red'; assert.ok(who(hit(q, 'foe', 'me'), 'me').health < who(q, 'me').health);
  assert.equal(objection(pair('sabre'), { type: 'parry', who: 'me' }), 'needs a rapier');
});
test('slash in passing: whoever is passed is struck once and cannot answer, whoever stands at the end is not', () => {
  const w = field(); put(w, 'me', 3, 4, { weapon: 'sabre', set: rich }); put(w, 'a', 4, 3, { faction: 'red', set: rich }); put(w, 'b', 6, 5, { faction: 'red', set: rich }); put(w, 'end', 9, 3, { faction: 'red', set: rich }); ready(w);
  const v = act(w, { type: 'slash', who: 'me', path: straight({ x: 3, y: 4 }, 1, RUN) }), h = (id: string) => who(v, id).health;
  assert.deepEqual([who(v, 'me').x, h('a'), h('b'), h('end'), who(v, 'me').health], [3 + RUN, 100 - WEAPONS.sabre.hit, 100 - WEAPONS.sabre.hit, 100, who(w, 'me').health]);
  assert.ok(who(v, 'a').answers, 'they are as quick as before'); assert.equal(objection(w, { type: 'slash', who: 'me', path: straight({ x: 3, y: 4 }, 1, RUN + 1) }), 'too far'); assert.match(objection(w, { type: 'slash', who: 'me', path: [] })!, /nowhere/);
});
test('sweep: everybody beside it, then everybody who comes close, friend or foe, on foot or through the air, each of them once', () => {
  const w = field(); put(w, 'me', 5, 4, { weapon: 'greatsword', set: rich }); put(w, 'friend', 4, 4); put(w, 'foe', 6, 4, { faction: 'red' }); put(w, 'far', 9, 4, { faction: 'red', set: rich }); put(w, 'thrown', 5, 1, { faction: 'red' }); ready(w);
  const v = act(w, { type: 'sweep', who: 'me' }); assert.deepEqual(['friend', 'foe', 'far'].map((id) => who(v, id).health), [100 - SWEEP.hit, 100 - SWEEP.hit, 100]);
  v.turn = 'red'; who(v, 'far').y = 5; const a = act(v, { type: 'walk', who: 'far', path: [{ x: 8, y: 5 }, { x: 7, y: 5 }, { x: 6, y: 5 }] }); assert.equal(who(a, 'far').health, 100 - SWEEP.hit);
  const b = act(a, { type: 'walk', who: 'far', path: [{ x: 5, y: 5 }] }); assert.equal(who(b, 'far').health, 100 - SWEEP.hit, 'once in a turn');
  const x = context(structuredClone(v), fixed(), null, v); pushPerson(x, who(x.w, 'thrown'), 2, 2); assert.equal(who(x.w, 'thrown').health, 100 - SWEEP.hit);
});
test('going on with a sweep costs breath and hardly any thought, and any other order ends it', () => {
  const w = act(pair('greatsword'), { type: 'sweep', who: 'me' }), next = beginTurn(w, 'team', fixed()).world, c = priceOf(next, { type: 'sweep', who: 'me' }); assert.deepEqual([c.stamina, c.concentration], [...SWEEP.on]);
  assert.equal(who(next, 'me').prepared, null); const other = act(next, { type: 'stance', who: 'me' }); assert.equal(priceOf(other, { type: 'sweep', who: 'me' }).concentration, SWEEP.begin[1]); assert.equal(who(act(w, { type: 'stance', who: 'me' }), 'me').prepared, null);
  const full = pair('greatsword'); who(full, 'me').holding = 'stone'; assert.match(objection(full, { type: 'sweep', who: 'me' })!, /both hands/); assert.match(objection(full, { type: 'attack', who: 'me', target: 'foe' })!, /both hands/);
});
test('brace: the first one is hit and stopped, the second gets through, and nobody has to be taught', () => {
  const w = field(); put(w, 'me', 5, 4, { weapon: 'pike', set: rich }); put(w, 'one', 10, 4, { faction: 'red', set: rich }); put(w, 'two', 10, 5, { faction: 'red', set: rich }); ready(w);
  const v = act(w, { type: 'set-pike', who: 'me' }); v.turn = 'red'; const a = act(v, { type: 'walk', who: 'one', path: straight({ x: 10, y: 4 }, -1, 4) });
  assert.deepEqual([who(a, 'one').x, who(a, 'one').health, who(a, 'one').walked], [7, 100 - WEAPONS.pike.hit, FARTHEST]); assert.match(objection(a, { type: 'walk', who: 'one', path: [{ x: 6, y: 4 }] })!, /nobody walks/);
  const b = act(a, { type: 'walk', who: 'two', path: straight({ x: 10, y: 5 }, -1, 4) }); assert.deepEqual([who(b, 'two').x, who(b, 'two').health], [6, 100]);
});
test('a pistol is in the hand at once, and takes long to load', () => {
  const w = pair('sabre'); who(w, 'me').tools.push({ kind: 'pistol', weapon: { kind: 'pistol', unloaded: 0, jammed: false } }, { kind: 'dagger', weapon: { kind: 'dagger', unloaded: 0, jammed: false } });
  const draw = (slot: number): Action => ({ type: 'take-out', who: 'me', slot }); assert.ok(priceOf(w, draw(0)).concentration < priceOf(w, draw(1)).concentration); assert.equal(priceOf(w, draw(0)).stamina, 0);
  const v = act(act(w, draw(0)), { type: 'attack', who: 'me', target: 'foe' }); assert.equal(who(v, 'foe').health, 100 - WEAPONS.pistol.hit); assert.equal(who(v, 'me').weapon!.unloaded, 2);
  assert.ok(priceOf(v, { type: 'reload', who: 'me' }).concentration * 2 > 50); assert.ok(priceOf(v, draw(0)).concentration < priceOf(w, draw(1)).concentration, 'and it is put away as fast');
});
test('what burns powder does not like water, and a gun hits harder than anything else', () => {
  for (const k of ['pistol', 'arquebus'] as const) assert.ok(WEAPONS[k].powder); for (const [k, x] of Object.entries(WEAPONS)) if (k !== 'arquebus') assert.ok(x.hit < WEAPONS.arquebus.hit, k);
});
test('a big sword is in the hands, wherever it was packed, and the old blade is a sabre now', () => {
  assert.equal(handOf(['dagger', 'greatsword']), 1); const [p] = muster([{ id: 'bela', kit: ['dagger', 'greatsword', 'rope'] }], [{ x: 0, y: 0 }]); assert.equal(p.weapon!.kind, 'greatsword'); assert.deepEqual(p.tools.map((t) => t.kind), ['dagger', 'rope']); assert.deepEqual(parse('bela.blade')![0].kit, ['sabre']);
});
test('soldiers know their weapons', () => {
  const g = pair('greatsword', 'sabre'); who(g, 'me').faction = 'blue'; who(g, 'foe').faction = 'red'; g.feuds = ['blue-red', 'red-blue']; put(g, 'more', 5, 3, { faction: 'red' }); g.turn = 'blue'; ready(g); assert.equal(decide(g, 'me', freshMemory())?.type, 'sweep');
  const r = pair('rapier', 'sabre', {}, 3); who(r, 'me').faction = 'blue'; r.feuds = ['blue-red', 'red-blue']; who(r, 'me').concentration = 34; r.turn = 'blue'; ready(r); const seen = new Set<string>(); let w = r; const m = freshMemory();
  for (let n = 0; n < 6; n++) { const a = decide(w, 'me', m); if (!a) break; seen.add(a.type); const v = resolve(w, a, fixed()); if (!v.ok) { m.tried.add(JSON.stringify(a)); continue; } if (a.type === 'walk') m.moves++; w = v.world; } assert.ok(seen.has('parry') || seen.has('attack'), [...seen].join());
});
