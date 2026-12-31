import { canStand } from '../src/rules/world.ts';
// The scenarios from docs/intent/game.hlpc that concern this map.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { act, field, fixed, put, ready, straight, who } from './helpers.ts';
import { makeThing } from '../src/rules/world.ts';
import { forecast, objection, priceOf, resolve } from '../src/rules/actions.ts';
import { visibility } from '../src/rules/sight.ts';
import { beginTurn, divesOffered } from '../src/rules/turns.ts';
import { tannersYard } from '../src/maps/tanners-yard.ts';
import type { Action, World } from '../src/rules/types.ts';

function yard() {
  const w = field();
  makeThing(w, 'low-wall', { x: 3, y: 4 });
  const keg = makeThing(w, 'powder-cask', { x: 10, y: 4 });
  put(w, 'nela', 2, 4, { mental: 3, physical: 2, kinetic: 2, skills: ['spark', 'tamper'], low: true });
  put(w, 'hostile', 11, 4, { faction: 'red' });
  put(w, 'guard', 12, 6, { faction: 'blue' });
  return { w: ready(w), keg };
}

test('powder-yard', () => {
  for (const [h, near, far] of [[-20, 80, 56], [0, 100, 70], [20, 120, 84]]) {
    const { w, keg } = yard();
    const after = act(w, { type: 'spark', who: 'nela', target: keg.id }, fixed(h));
    assert.equal(who(after, 'hostile').health, Math.max(0, 100 - near));
    assert.equal(who(after, 'guard').health, 100 - far, 'the guard survives');
    assert.ok(who(after, 'guard').x > 12, 'and is pushed away');
    assert.equal(who(after, 'nela').concentration, 20);
    assert.equal(who(after, 'nela').stamina, 105);
  }
});

test('careless-friend', () => {
  const { w, keg } = yard();
  put(w, 'bela', 8, 4, { armour: 10, physical: 4 });
  const f = forecast(ready(w), { type: 'spark', who: 'nela', target: keg.id });
  assert.ok(f.ok);
  const bela = f.people.find((p) => p.id === 'bela');
  assert.ok(bela?.friend, 'the friend is in the forecast');
  assert.deepEqual([bela.low, bela.high], [46, 74]);
});

test('no-backfire: every variation spares the user and reaches the same people', () => {
  const { w, keg } = yard();
  const actions: Action[] = [
    { type: 'spark', who: 'nela', target: keg.id },
    { type: 'nudge', who: 'nela', target: keg.id, dir: 0 },
  ];
  for (const a of actions) {
    const reached = new Set<string>();
    for (let h = -20; h <= 20; h++) for (const t of [-1, 0, 1]) {
      const r = resolve(w, a, fixed(h, t));
      if (!r.ok) continue;
      assert.equal(who(r.world, 'nela').health, who(w, 'nela').health);
      reached.add([...new Set(r.record.filter((e) => e.t === 'harm').map((e) => e.who))].sort().join());
    }
    assert.ok(reached.size <= 1, `${a.type} reached ${[...reached].join(' / ')}`);
  }
});

function grenadeAt(left: number, handled = false) {
  const w = field();
  put(w, 'bela', 5, 4, { physical: 4, kinetic: 2, set: { concentration: 65 } });
  put(w, 'toma', 10, 4, { faction: 'blue', set: { concentration: 65 } });
  w.round = 2; w.turn = 'team';
  const g = makeThing(w, 'grenade', { x: 5, y: 4 }, { fuse: { left, owner: 'blue', litBy: 'toma', litRound: 1 } });
  if (handled) who(w, 'bela').handled = [g.id];
  return { w: ready(w), g };
}

test('returned-grenade', () => {
  const { w, g } = grenadeAt(2);
  const up = act(w, { type: 'pick-up', who: 'bela', item: g.id });
  const back = act(up, { type: 'throw', who: 'bela', to: { x: 10, y: 4 } });
  assert.equal(who(w, 'bela').concentration - who(back, 'bela').concentration, 45);
  assert.equal(who(w, 'bela').stamina - who(back, 'bela').stamina, 10);
  assert.deepEqual(divesOffered(back, [{ t: 'throw', thing: g.id }], 'team'), [], 'no dive needed');
  const turn = beginTurn(back, 'blue', fixed());
  assert.equal(who(turn.world, 'toma').condition, 'able', 'the grenadier still has a turn');
});

test('late-return', () => {
  const { w, g } = grenadeAt(1);
  const up = act(w, { type: 'pick-up', who: 'bela', item: g.id });
  const r = resolve(up, { type: 'throw', who: 'bela', to: { x: 10, y: 4 } }, fixed());
  assert.ok(r.ok);
  assert.equal(who(w, 'bela').concentration - who(r.world, 'bela').concentration, 65);
  assert.deepEqual(divesOffered(r.world, r.record, 'team').map((d) => d.who), ['toma']);
  who(r.world, 'toma').concentration = 10;
  assert.deepEqual(divesOffered(r.world, r.record, 'team'), [], 'nothing left to dive with');
  const turn = beginTurn(r.world, 'blue', fixed());
  assert.equal(who(turn.world, 'toma').health, 15, 'and is caught: 5 from the bump, 80 from the blast');
});

test('peeking', () => {
  const w = field();
  makeThing(w, 'crate', { x: 3, y: 4 });
  const me = { x: 2, y: 4 }, near = { x: 12, y: 4 }, far = { x: 18, y: 4 };
  assert.equal(visibility(w, me, near), 'clear');
  assert.equal(visibility(w, me, far), 'clear');
  assert.equal(visibility(w, near, me), 'partial');
  assert.equal(visibility(w, far, me), 'hidden');
  put(w, 'orel', 2, 4); put(w, 'foe', 12, 4, { faction: 'red', weapon: 'arquebus' });
  const after = act(ready(w), { type: 'attack', who: 'foe', target: 'orel' });
  assert.equal(who(after, 'orel').health, 100, 'crates take 45 from a hit of 45');
});

test('tired-legs', () => {
  const w = field();
  put(w, 'p', 2, 4, { set: { stamina: 10 } });
  assert.match(objection(w, { type: 'walk', who: 'p', path: straight({ x: 2, y: 4 }, 1, 6) })!, /stamina/);
  const after = act(w, { type: 'walk', who: 'p', path: straight({ x: 2, y: 4 }, 1, 3) });
  assert.equal(who(after, 'p').x, 5);
  assert.equal(who(after, 'p').health, 100);
});

test('last-reserves: overcharge completes the action, then the kinetic goes down', () => {
  const w = field();
  put(w, 'bela', 5, 4, { kinetic: 2, skills: ['weighted-blow'], set: { stamina: 10, health: 30, concentration: 65 } });
  put(w, 'foe', 6, 4, { faction: 'red' });
  const a: Action = { type: 'weighted-blow', who: 'bela', target: 'foe' };
  const f = forecast(ready(w), a);
  assert.ok(f.ok);
  assert.equal(f.overcharge, 30);
  assert.equal(f.people.find((p) => p.id === 'bela')?.down, 'yes');
  const after = act(w, a);
  assert.equal(who(after, 'foe').health, 40, 'the blow lands in full');
  assert.equal(who(after, 'foe').x, 8);
  assert.equal(who(after, 'bela').condition, 'down');
  assert.equal(who(after, 'bela').roundsLeft, 3);
});

test('beginner-turn', () => {
  const start = () => {
    const w = field();
    put(w, 'p', 2, 4, { weapon: 'crossbow' }); put(w, 'foe', 9, 4, { faction: 'red' });
    return ready(w);
  };
  let w = start();
  const shot: Action = { type: 'attack', who: 'p', target: 'foe' }, load: Action = { type: 'reload', who: 'p' };
  w = act(act(act(w, shot), load), shot);
  assert.equal(who(w, 'p').concentration, 0);
  assert.equal(who(w, 'foe').health, 50);
  w = act(act(act(start(), shot), { type: 'walk', who: 'p', path: straight({ x: 2, y: 4 }, 1, 3) }), load);
  assert.equal(who(w, 'p').concentration, 29);
  assert.match(objection(w, shot)!, /concentration/);
});

test('surprise', () => {
  const w = tannersYard();
  assert.deepEqual(w.people.map((p) => p.concentration), [65, 75, 75, 65, 65, 65, 65, 65]);
  const first = beginTurn(w, 'red', fixed()).world;
  assert.equal(who(first, 'cezin').concentration, 65, 'nobody regains in the first round');
});

test('the price of an action never surprises', () => {
  const { w, keg } = yard();
  const c = priceOf(w, { type: 'spark', who: 'nela', target: keg.id });
  assert.deepEqual([c.stamina, c.concentration, c.kinetic], [5, 55, true]);
});
export type { World };

test('chance decides nothing about a single blast except who is left standing at the end of their strength', () => {
  let s = 5; const rnd = (n: number) => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) % n; };
  let blasts = 0, saved = 0;
  for (let n = 0; n < 200; n++) {
    const { w, keg } = yard(), weak = n % 2 === 1;
    // No second keg: whoever lands a tile further may stand differently towards the next blast.
    // A river on one side, a step down on the other, and plenty that can break or burn.
    for (let x = 0; x < w.width; x++) { w.tiles[x].ground = w.tiles[w.width + x].ground = 'water'; } for (let y = 2; y < 9; y++) for (let x = 0; x < 13; x++) w.tiles[y * w.width + x].height = 1;
    for (const kind of ['crate', 'crate', 'oil-cask', 'water-barrel', 'fence', 'hay'] as const) { const x = keg.x - 5 + rnd(11), y = 2 + rnd(7); if (canStand(w, { x, y })) makeThing(w, kind, { x, y }); }
    put(w, 'third', 0, 8, { faction: 'red' }); put(w, 'fourth', 0, 7, { faction: 'blue' });
    // Everybody but Nela is dropped somewhere around the keg.
    for (const p of w.people) if (p.id !== 'nela') for (let i = 0; i < 40; i++) { const x = keg.x - 5 + rnd(11), y = 2 + rnd(7); if (!canStand(w, { x, y }, p.id)) continue; p.x = x; p.y = y; break; }
    for (const p of w.people) if (weak && p.id !== 'nela') p.health = 20 + rnd(50);
    ready(w); if (objection(w, { type: 'spark', who: 'nela', target: keg.id })) continue;
    const seen = [-20, 0, 20].flatMap((h) => [-1, 0, 1].map((t) => {
      const r = resolve(w, { type: 'spark', who: 'nela', target: keg.id }, fixed(h, t)); assert.ok(r.ok);
      const of = (k: string) => [...new Set(r.record.filter((e) => e.t === k).map((e) => e.who ?? `${e.kind} ${e.at?.x},${e.at?.y}`))].sort().join();
      return { same: JSON.stringify([of('blast'), of('break'), of('fall'), of('soak'), r.world.tiles.flatMap((q, i) => (q.fire ? [i] : []))]), down: of('down') };
    }));
    if (new Set(seen.map((q) => q.down)).size > 1) { saved++; continue; }
    blasts++; assert.equal(new Set(seen.map((q) => q.same)).size, 1, `case ${n}: ${[...new Set(seen.map((q) => q.same))].join(' <> ').slice(0, 600)}`);
  }
  assert.ok(blasts >= 20, `${blasts} blasts, ${saved} left to chance`);
});

test('walking costs the same in one order and in several', () => {
  const w = field(); put(w, 'p', 2, 4); const from = { x: 2, y: 4 };
  const whole = act(w, { type: 'walk', who: 'p', path: straight(from, 1, 6) }), parts = act(act(w, { type: 'walk', who: 'p', path: straight(from, 1, 3) }), { type: 'walk', who: 'p', path: straight({ x: 5, y: 4 }, 1, 3) });
  for (const v of [whole, parts]) { assert.equal(who(v, 'p').x, 8); assert.equal(who(v, 'p').stamina, 80); assert.equal(who(v, 'p').concentration, who(w, 'p').concentration - 2); }
});

test('nobody walks more than 18 tiles in one turn, and the next turn counts anew', () => {
  let w = field(30); put(w, 'p', 1, 4, { set: { stamina: 100 } }); for (const x of [1, 7, 13]) w = act(w, { type: 'walk', who: 'p', path: straight({ x, y: 4 }, 1, 6) });
  assert.equal(who(w, 'p').x, 19); assert.equal(who(w, 'p').stamina, 40); assert.match(objection(w, { type: 'walk', who: 'p', path: straight({ x: 19, y: 4 }, 1, 1) })!, /18 tiles/);
  const next = beginTurn(w, 'team', fixed()).world; assert.equal(objection(next, { type: 'walk', who: 'p', path: straight({ x: 19, y: 4 }, 1, 6) }), null);
});
