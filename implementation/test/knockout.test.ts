// Non-lethal combat: knocking people out, tying them up, and what their friends do about it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { act, field, fixed, put, ready, who } from './helpers.ts';
import { context, objection, peace, priceOf, resolve, saved } from '../src/rules/actions.ts';
import { decide, freshMemory } from '../src/rules/ai.ts';
import { beginTurn, hasAble } from '../src/rules/turns.ts';
import { able, isOut, makeThing, rises } from '../src/rules/world.ts';
import { verb } from '../src/rules/verbs.ts';
import { harm, scorch } from '../src/rules/react.ts';
import { restOfRound } from '../src/rules/play.ts';
import { WEAPONS } from '../src/rules/data.ts';
import type { World } from '../src/rules/types.ts';

const strong = { stamina: 400, concentration: 400 };
/** One of ours beside one of theirs, who are enemies. */
function pair(weapon: 'cudgel' | 'fists' | 'sabre' = 'cudgel', more = {}): World {
  const w = field(); put(w, 'me', 5, 4, { weapon, set: strong }); put(w, 'foe', 6, 4, { faction: 'red', ...more }); w.feuds = ['red-team']; who(w, 'me').tools.push({ kind: 'rope' }); return ready(w);
}
const hit = (w: World) => act(w, { type: 'attack', who: 'me', target: 'foe' });
const out = () => { let w = pair(); who(w, 'foe').stamina = 10; w = hit(w); return w; };
const tie = (w: World) => act(w, { type: 'tie', who: 'me', target: 'foe' });
const turn = (w: World, f: 'red' | 'team' = 'red') => { const c = structuredClone(w); c.round = 3; return beginTurn(c, f, fixed()).world; };

test('a cudgel wears people out, also through armour, and fists do it more slowly', () => {
  const v = hit(pair('cudgel', { armour: 10 })); assert.equal(who(v, 'foe').stamina, 100 - WEAPONS.cudgel.tires); assert.equal(who(v, 'foe').health, 100);
  const f = hit(pair('fists')); assert.equal(who(f, 'foe').stamina, 100 - WEAPONS.fists.tires); assert.equal(who(f, 'foe').health, 100 - WEAPONS.fists.hit);
  assert.ok(WEAPONS.cudgel.tires > WEAPONS.fists.tires && WEAPONS.fists.tires > 0);
  const c = priceOf(pair('fists'), { type: 'attack', who: 'me', target: 'foe' }); assert.deepEqual([c.stamina, c.concentration], WEAPONS.fists.strike);
  assert.equal(who(hit(pair('sabre')), 'foe').stamina, 100);
});
test('no stamina left after a blow: knocked out, without a wound', () => {
  const w = out(), p = who(w, 'foe'); assert.ok(isOut(p) && rises(p) && !able(p)); assert.equal(p.stamina + p.concentration, 0); assert.equal(p.health, 90); assert.ok(p.stable); assert.ok(p.weapon, 'the weapon stays with them');
});
test('nobody is knocked out by their own exhaustion', () => {
  const w = pair(); who(w, 'foe').stamina = 20; w.turn = 'red'; who(w, 'foe').concentration = 200; const v = act(w, { type: 'attack', who: 'foe', target: 'me' }); assert.equal(who(v, 'foe').stamina, 0); assert.ok(able(who(v, 'foe')));
});
test('one turn is missed, and then they get up with half of their strength', () => {
  const a = turn(out()); assert.ok(rises(who(a, 'foe'))); const b = turn(a), p = who(b, 'foe'); assert.ok(able(p)); assert.equal(p.stamina, 50); assert.equal(p.concentration, 65); assert.ok(p.low);
  // One blow in every turn does not keep anybody out forever.
  assert.ok(able(who(hit(b), 'foe')));
});
test('a side with only sleepers still gets its turn, one with only prisoners does not', () => { const w = out(); assert.ok(hasAble(w, 'red')); assert.ok(!hasAble(tie(w), 'red')); });
test('whoever is tied up stays tied, and lays down the weapon', () => {
  let w = tie(out()); assert.ok(who(w, 'foe').tied && !who(w, 'foe').weapon); assert.ok(w.things.some((t) => t.kind === 'weapon' && t.x === 6 && t.y === 4)); assert.ok(who(w, 'me').tools.some((t) => t.kind === 'rope'), 'the rope is not used up');
  for (let i = 0; i < 6; i++) w = turn(w); assert.ok(who(w, 'foe').tied);
});
test('tying up needs a rope and somebody who is knocked out, and everything else gets a dry answer', () => {
  const w = out(); who(w, 'me').tools = []; assert.match(objection(w, { type: 'tie', who: 'me', target: 'foe' })!, /rope/);
  const v = tie(pair()); assert.ok(!who(v, 'foe').tied); const s = pair(), stone = makeThing(s, 'stone', { x: 5, y: 5 }).id, r = resolve(s, { type: 'tie', who: 'me', target: stone }, fixed()); assert.ok(r.ok && r.record.some((e) => /bow/.test(e.text ?? '')));
});
test('a friend unties them, an enemy can only carry them', () => {
  const w = tie(out()); assert.equal(verb(w, who(w, 'me'), 'foe'), 'Carry foe'); put(w, 'mate', 7, 4, { faction: 'red', set: strong }); assert.equal(verb(w, who(w, 'mate'), 'foe'), 'Untie foe');
  const v = act(w, { type: 'handle', who: 'mate', target: 'foe' }), p = who(v, 'foe'); assert.ok(able(p) && !p.tied); assert.equal(p.concentration, 0);
});
test('soldiers go and untie their own', () => {
  const w = tie(out()); Object.assign(who(w, 'me'), { x: 24, y: 1 }); put(w, 'mate', 12, 4, { faction: 'red' }); const a = decide(w, 'mate', freshMemory()); assert.ok(a?.type === 'walk' && a.path.at(-1)!.x < 12, JSON.stringify(a));
  Object.assign(who(w, 'mate'), { x: 7, y: 4 }); assert.deepEqual(decide(w, 'mate', freshMemory()), { type: 'handle', who: 'mate', target: 'foe' });
});
test('the fight is over when everybody is tied or down, and not while somebody only sleeps', () => { const w = out(); assert.ok(!peace(w)); assert.ok(peace(tie(w))); });
test('people on the market are not saved by a blow on the head', () => { const w = field(); put(w, 'egg', 5, 4, { faction: 'folk', weapon: 'fists' }); w.feuds = ['blue-red']; put(w, 'r', 20, 4, { faction: 'red' }); Object.assign(who(w, 'egg'), { condition: 'down', stable: true, out: 2 }); assert.equal(saved(w), 0); });
test('whoever is tied up can still be hurt, burned and killed, and somebody has to carry them away', () => {
  const base = tie(out()), x = context(structuredClone(base), fixed(), null, base); const p = who(x.w, 'foe'); harm(x, p, 30, 'x'); assert.equal(p.health, 60); assert.ok(p.tied);
  scorch(x, p, 'fire'); scorch(x, p, 'fire'); assert.equal(p.health, 0); assert.ok(p.condition === 'down' && !p.stable && !isOut(p));
  const v = act(tie(out()), { type: 'handle', who: 'me', target: 'foe' }); assert.equal(who(v, 'me').carries, 'foe');
});
test('somebody who comes round on a shoulder gets off it', () => { let w = act(out(), { type: 'handle', who: 'me', target: 'foe' }); assert.equal(who(w, 'me').carries, 'foe'); w = turn(turn(w)); assert.ok(able(who(w, 'foe'))); assert.equal(who(w, 'me').carries, null); });
test('bandages are needed for a wound, and not for a life', () => {
  const w = pair(); who(w, 'me').health = 50; assert.match(objection(w, { type: 'tend', who: 'me', target: 'me' })!, /bandages/); put(w, 'pal', 4, 4, { set: { condition: 'down', health: 0, roundsLeft: 2 } }); assert.ok(who(act(w, { type: 'tend', who: 'me', target: 'pal' }), 'pal').stable);
  who(w, 'me').tools.push({ kind: 'bandage' }); const v = act(w, { type: 'tend', who: 'me', target: 'me' }); assert.equal(who(v, 'me').health, 80); assert.ok(who(v, 'me').tools.some((t) => t.kind === 'bandage'), 'the roll is not used up');
});
test('a whole round with a sleeper in it', () => { const w = out(); w.order = ['team', 'red']; const g = restOfRound(w, fixed()); let v: World; for (let s = g.next(); ; s = g.next()) if (s.done) { v = s.value; break; } assert.ok(rises(who(v, 'foe'))); });
