// Guarantees of the rules that the scenarios do not cover.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WEAPONS } from '../src/rules/data.ts';
import { act, field, fixed, put, ready, straight, who } from './helpers.ts';
import { dirTo, line, makeThing, tileAt } from '../src/rules/world.ts';
import { forecast, objection, resolve } from '../src/rules/actions.ts';
import { perceivedBy, visibility } from '../src/rules/sight.ts';
import { beginTurn, chance, worldTurn } from '../src/rules/turns.ts';
import { OX, OY, tannersYard } from '../src/maps/tanners-yard.ts';
import type { Action, World } from '../src/rules/types.ts';

const at = (x: number, y: number) => ({ x, y });
/** A place in the yard, counted as in the brief. */
const yard = (x: number, y: number) => at(OX + x, OY + y);

test('lines are the same in both directions', () => {
  for (let i = 0; i < 200; i++) {
    const a = at(i % 13, (i * 7) % 9), b = at((i * 5) % 17, (i * 3) % 11);
    const there = [a, ...line(a, b)].map((p) => `${p.x},${p.y}`), back = [b, ...line(b, a)].map((p) => `${p.x},${p.y}`).reverse();
    assert.deepEqual(there, back);
  }
});
test('directions round to the nearest of eight', () => {
  assert.equal(dirTo(at(0, 0), at(5, 1)), 0);
  assert.equal(dirTo(at(0, 0), at(5, 4)), 1);
  assert.equal(dirTo(at(3, 3), at(3, 0)), 6);
});
test('resolving never changes the world it was given', () => {
  const w = tannersYard(), before = JSON.stringify(w);
  resolve(w, { type: 'stance', who: 'nela' }, fixed());
  forecast(w, { type: 'hurl', who: 'bela', item: w.things.find((t) => t.kind === 'stone')!.id, target: 'amel' });
  worldTurn(w, fixed()); beginTurn(w, 'red', fixed());
  assert.equal(JSON.stringify(w), before);
});
test('nobody on the ground can see the team at the start, and Feri sees over the wall', () => {
  const w = tannersYard();
  for (const id of ['cezin', 'amel', 'lev', 'toma']) for (const t of ['bela', 'nela', 'orel']) {
    assert.equal(visibility(w, who(w, id), who(w, t), true), 'hidden', `${id} sees ${t}`);
  }
  assert.equal(visibility(w, who(w, 'feri'), who(w, 'orel'), true), 'clear');
  assert.deepEqual(Object.keys(w.known.red), [], 'but nobody has noticed them yet');
});
test('cover weakens a shot, strong cover stops it whatever chance says', () => {
  const shotAt = (kind: 'low-wall' | 'water-barrel', low: boolean, weapon: 'crossbow' | 'arquebus') => {
    const w = field();
    makeThing(w, kind, at(8, 4));
    put(w, 'foe', 2, 4, { faction: 'red', weapon }); put(w, 'p', 9, 4, { low });
    return 100 - who(act(ready(w), { type: 'attack', who: 'foe', target: 'p' }, fixed(0)), 'p').health;
  };
  assert.equal(shotAt('low-wall', true, 'arquebus'), 0);
  assert.equal(shotAt('low-wall', false, 'arquebus'), WEAPONS.arquebus.hit - 30);
  assert.equal(shotAt('water-barrel', true, 'arquebus'), WEAPONS.arquebus.hit - 30);
  assert.equal(shotAt('water-barrel', false, 'crossbow'), 10);
});
test('a shot hits whoever stands in the way', () => {
  const w = field();
  put(w, 'p', 2, 4, { weapon: 'crossbow' }); put(w, 'friend', 5, 4); put(w, 'foe', 9, 4, { faction: 'red' });
  const a: Action = { type: 'attack', who: 'p', target: 'foe' };
  const f = forecast(ready(w), a);
  assert.ok(f.ok && f.people.length === 1 && f.people[0].id === 'friend' && f.people[0].friend);
  who(w, 'friend').low = true;
  assert.equal(who(act(w, a), 'foe').health, 75);
});
test('smoke protects powder from Spark, and a gust uncovers it', () => {
  const w = field();
  const keg = makeThing(w, 'powder-cask', at(8, 4));
  put(w, 'nela', 2, 4, { mental: 3, kinetic: 2, skills: ['spark'] });
  tileAt(w, keg).smoke = 2;
  const spark: Action = { type: 'spark', who: 'nela', target: keg.id };
  assert.match(objection(w, spark)!, /clear view/);
  const clear = act(w, { type: 'gust', who: 'nela', at: at(7, 4), dir: 0 });
  assert.equal(tileAt(clear, keg).smoke, 0);
  assert.equal(tileAt(clear, at(10, 4)).smoke, 2);
});
test('chain reaction: a blast sets off a second cask and burning oil', () => {
  const w = field();
  const a = makeThing(w, 'powder-cask', at(6, 4));
  makeThing(w, 'powder-cask', at(8, 4)); makeThing(w, 'oil-cask', at(6, 6));
  put(w, 'nela', 0, 4, { mental: 3, kinetic: 2, skills: ['spark'] }); put(w, 'foe', 10, 4, { faction: 'red' });
  const r = resolve(ready(w), { type: 'spark', who: 'nela', target: a.id }, fixed());
  assert.ok(r.ok);
  assert.equal(r.record.filter((e) => e.t === 'blast').length, 2);
  assert.equal(who(r.world, 'foe').health, 30, 'only the second cask reaches this far');
  assert.ok(r.world.tiles.some((t) => t.fire), 'the oil burns');
  assert.equal(r.world.things.length, 0);
});
test('water makes powder harmless', () => {
  const w = field();
  const keg = makeThing(w, 'powder-cask', at(6, 4)), barrel = makeThing(w, 'water-barrel', at(6, 5));
  put(w, 'bela', 5, 5, { physical: 4, kinetic: 2, skills: ['weighted-blow'] }); put(w, 'nela', 2, 4, { mental: 3, kinetic: 2, skills: ['spark'] });
  const wet = act(ready(w), { type: 'weighted-blow', who: 'bela', target: barrel.id });
  const tried = worldTurn(act(ready(wet), { type: 'spark', who: 'nela', target: keg.id }), fixed());
  assert.ok(!tried.record.some((e) => e.t === 'blast' || e.t === 'fire'), 'it may be tried, and only hisses');
});
test('a burning cask explodes in the next world turn, not at once', () => {
  let w = field();
  const keg = makeThing(w, 'powder-cask', at(6, 4));
  put(w, 'p', 0, 0);
  keg.burning = true;
  const r = worldTurn(w, fixed());
  assert.ok(r.record.some((e) => e.t === 'blast'));
  w = field();
  makeThing(w, 'powder-cask', at(6, 4)); makeThing(w, 'oil-cask', at(20, 4));
  tileAt(w, at(5, 4)).fire = 3;
  const one = worldTurn(w, fixed());
  assert.ok(!one.record.some((e) => e.t === 'blast'), 'first it catches fire');
  assert.ok(worldTurn(one.world, fixed()).record.some((e) => e.t === 'blast'), 'then it goes off');
});
test('deflect bends a shot away from the kinetic and their neighbours', () => {
  const w = field();
  put(w, 'bela', 8, 4, { kinetic: 2, skills: ['deflect'] }); put(w, 'orel', 8, 5); put(w, 'foe', 2, 4, { faction: 'red', weapon: 'arquebus' });
  const safe = act(ready(w), { type: 'deflect', who: 'bela', from: 4, bend: 'right' });
  const r = resolve(safe, { type: 'attack', who: 'foe', target: 'bela' }, fixed());
  assert.ok(r.ok);
  assert.equal(who(r.world, 'bela').health, 100);
  assert.equal(who(r.world, 'orel').health, 100);
  assert.ok(forecast(safe, { type: 'attack', who: 'foe', target: 'bela' }).ok);
});
test('overwatch interrupts a move, and the move goes on if the mover can', () => {
  const w = field();
  put(w, 'orel', 2, 4, { weapon: 'crossbow', skills: ['overwatch'] }); put(w, 'foe', 12, 4, { faction: 'red' });
  const wait = act(ready(w), { type: 'overwatch', who: 'orel', at: at(9, 4) });
  const after = act(wait, { type: 'walk', who: 'foe', path: straight(at(12, 4), -1, 5) });
  assert.equal(who(after, 'foe').health, 75);
  assert.equal(who(after, 'foe').x, 7);
  assert.equal(who(after, 'orel').prepared, null);
});
test('walking away from an armed enemy costs a blow, if they can pay for it', () => {
  const setup = (c: number) => {
    const w = field();
    put(w, 'p', 5, 4); put(w, 'foe', 6, 4, { faction: 'red', set: { concentration: c } });
    return who(act(ready(w), { type: 'walk', who: 'p', path: straight(at(5, 4), -1, 2) }), 'p').health;
  };
  assert.equal(setup(65), 70);
  assert.equal(setup(24), 100);
});
test('the net falls on whoever is below, by pin or by rope', () => {
  for (const type of ['tamper', 'called-shot'] as const) {
    const w = tannersYard();
    const crane = w.things.find((t) => t.kind === 'crane')!;
    Object.assign(who(w, 'nela'), yard(12, 3), { low: false }); Object.assign(who(w, 'orel'), yard(12, 7), { low: false, concentration: 100 });
    Object.assign(who(w, 'cezin'), yard(16, 5));
    const a: Action = type === 'tamper' ? { type, who: 'nela', target: crane.id } : { type, who: 'orel', target: crane.id, part: 'rope' };
    assert.equal(who(act(ready(w), a), 'cezin').condition, 'down', type);
  }
});
test('a called shot disarms or slows, a jammed or empty gun does not fire', () => {
  const w = field();
  put(w, 'orel', 2, 4, { weapon: 'crossbow', skills: ['called-shot'], mental: 3 }); put(w, 'foe', 8, 4, { faction: 'red', weapon: 'arquebus' });
  const a = act(ready(w), { type: 'called-shot', who: 'orel', target: 'foe', part: 'held' });
  assert.equal(who(a, 'foe').weapon, null);
  assert.equal(who(a, 'foe').health, 100);
  assert.ok(a.things.some((t) => t.kind === 'weapon' && t.x === 8));
  const b = act(w, { type: 'called-shot', who: 'orel', target: 'foe', part: 'leg' });
  assert.ok(who(b, 'foe').legHurt);
  assert.match(objection(b, { type: 'attack', who: 'orel', target: 'foe' })!, /not loaded/);
});
test('packed grenades are safe, a loaded gun is not', () => {
  const w = field();
  put(w, 'nela', 2, 4, { mental: 3, kinetic: 2, skills: ['spark'] });
  put(w, 'toma', 6, 4, { faction: 'blue', grenades: 2 }); put(w, 'cezin', 6, 6, { faction: 'red', weapon: 'arquebus' });
  const tried = resolve(ready(w), { type: 'spark', who: 'nela', target: 'toma' }, fixed());
  assert.ok(tried.ok && !tried.record.some((e) => e.t === 'blast' || e.t === 'harm'));
  const after = act(w, { type: 'spark', who: 'nela', target: 'cezin' });
  assert.equal(who(after, 'cezin').health, 70);
  assert.equal(who(after, 'cezin').weapon!.unloaded, 2);
});
test('a forecast does not give away people the side has not noticed', () => {
  const w = field();
  for (let y = 0; y < 9; y++) tileAt(w, at(10, y)).ground = 'wall';
  tileAt(w, at(10, 4)).ground = 'dirt';
  put(w, 'p', 2, 0, { kinetic: 3, skills: ['hurl'] }); put(w, 'secret', 13, 0, { faction: 'red' });
  assert.equal(perceivedBy(ready(w), 'team').world.people.length, 1);
});
test('low people crawl, and someone who is down can be saved', () => {
  const w = field();
  put(w, 'p', 2, 4, { low: true }); put(w, 'friend', 3, 4, { set: { condition: 'down', health: 0, roundsLeft: 1 } });
  assert.match(objection(w, { type: 'walk', who: 'p', path: [at(2, 5)] })!, /crawl/);
  const saved = act(w, { type: 'tend', who: 'p', target: 'friend' });
  assert.equal(who(worldTurn(saved, fixed()).world, 'friend').condition, 'down');
  assert.equal(who(worldTurn(w, fixed()).world, 'friend').condition, 'dead');
});
test('falling off the platform hurts, jumping does not', () => {
  const w = tannersYard();
  Object.assign(who(w, 'feri'), yard(15, 2)); Object.assign(who(w, 'bela'), yard(16, 2), { low: false });
  const pushed = act(ready(w), { type: 'shove', who: 'bela', target: 'feri' });
  assert.deepEqual([who(pushed, 'feri').x - OX, who(pushed, 'feri').health], [14, 70]);
  Object.assign(who(w, 'bela'), yard(0, 4));
  const jumped = act(w, { type: 'jump', who: 'feri', to: yard(14, 2) });
  assert.equal(who(jumped, 'feri').health, 100);
});
test('chance is fair, stays within its limits and repeats with the same seed', () => {
  const a = chance(7), b = chance(7), seen = new Set<number>();
  for (let i = 0; i < 4000; i++) { const h = a.harm(); assert.equal(h, b.harm()); assert.ok(h >= -20 && h <= 20); seen.add(h); }
  assert.equal(seen.size, 41);
});
test('any action on any state either refuses or keeps the bars within limits', () => {
  // A small storm of random actions, to find states nobody thought of.
  const rnd = chance(99), pick = <T>(l: T[]): T => l[(rnd.harm() + 20 + 41 * (rnd.harm() + 20)) % l.length];
  let w: World = tannersYard(), done = 0;
  for (let i = 0; i < 2500; i++) {
    const p = pick(w.people), q = pick(w.people), t = pick(w.things), spot = yard(pick([...Array(21).keys()]), pick([...Array(10).keys()])), dir = pick([0, 1, 2, 3, 4, 5, 6, 7]);
    const target = pick([q.id, t.id]);
    const a = pick<Action>([
      { type: 'stance', who: p.id }, { type: 'attack', who: p.id, target }, { type: 'reload', who: p.id }, { type: 'nudge', who: p.id, target, dir },
      { type: 'gust', who: p.id, at: spot, dir }, { type: 'hurl', who: p.id, item: t.id, target: q.id }, { type: 'pull', who: p.id, target },
      { type: 'weighted-blow', who: p.id, target }, { type: 'spark', who: p.id, target }, { type: 'tamper', who: p.id, target }, { type: 'shove', who: p.id, target },
      { type: 'use', who: p.id, what: 'light-grenade' }, { type: 'throw', who: p.id, to: spot }, { type: 'pick-up', who: p.id, item: t.id }, { type: 'tend', who: p.id, target: q.id },
      { type: 'walk', who: p.id, path: [at(p.x + (dir % 3) - 1, p.y + (i % 3) - 1)] }, { type: 'overwatch', who: p.id, at: spot }, { type: 'heave', who: p.id, item: t.id, to: spot },
      { type: 'charge', who: p.id, dir }, { type: 'jump', who: p.id, to: spot }, { type: 'called-shot', who: p.id, target, part: pick(['held', 'leg', 'rope']) }, { type: 'deflect', who: p.id, from: dir, bend: 'left' },
    ]);
    const r = resolve(w, a, rnd);
    if (r.ok) { w = r.world; done++; }
    if (i % 25 === 0) w = worldTurn(beginTurn(w, pick(['team', 'red', 'blue'] as const), rnd).world, rnd).world;
    for (const s of w.people) {
      assert.ok(s.health >= 0 && s.stamina >= 0 && s.concentration >= 0 && s.concentration <= 200, JSON.stringify(s));
      assert.ok((s.condition === 'able') === (s.health > 0), `${s.name} ${s.condition} with ${s.health}`);
      assert.notEqual(tileAt(w, s).ground, 'wall', `${s.name} inside a wall after ${a.type}`);
    }
    const standing = w.people.filter((s) => s.condition === 'able').map((s) => `${s.x},${s.y}`);
    assert.equal(new Set(standing).size, standing.length, `two people on one tile after ${a.type}`);
    if (w.people.filter((s) => s.condition === 'able').length < 3) w = tannersYard();
  }
  assert.ok(done > 200, `only ${done} actions happened`);
});
test('fresh smoke does not hide the harm of the blast that made it', () => {
  const w = tannersYard();
  Object.assign(who(w, 'nela'), yard(6, 2), { low: false });
  const r = resolve(ready(w), { type: 'spark', who: 'nela', target: w.things.find((t) => t.kind === 'powder-cask')!.id }, fixed());
  assert.ok(r.ok);
  const told = r.record.filter((e) => e.t === 'harm' && e.seenBy?.includes('team')).map((e) => e.who).sort();
  assert.deepEqual(told, ['amel', 'cezin', 'feri']);
});

test('the yard is the one from the brief, inside a larger map', () => {
  const w = tannersYard();
  assert.ok(w.width >= 20 && w.height >= 20);
  const kegs = w.things.filter((t) => t.kind === 'powder-cask');
  assert.deepEqual(kegs.map((t) => [t.x - OX, t.y - OY]), [[13, 4]]);
  assert.deepEqual(w.people.map((p) => [p.x - OX, p.y - OY]), [[0, 4], [0, 3], [0, 5], [14, 4], [13, 6], [15, 2], [17, 9], [18, 9]]);
  // Nothing stands inside a wall, in the river or on top of something else.
  const seen = new Set<string>();
  for (const t of w.things) if (!t.hangs) { assert.equal(tileAt(w, t).ground, 'dirt', `${t.kind} at ${t.x},${t.y}`); assert.ok(!seen.has(`${t.x},${t.y}`), `two things at ${t.x},${t.y}`); seen.add(`${t.x},${t.y}`); }
});

// ---- Can I do that? ----

test('a shot sets off a grenade that lies around', () => {
  const w = field();
  const g = makeThing(w, 'grenade', at(9, 4));
  put(w, 'orel', 2, 4, { weapon: 'crossbow' }); put(w, 'foe', 10, 4, { faction: 'red' });
  assert.equal(who(act(ready(w), { type: 'attack', who: 'orel', target: g.id }), 'foe').health, 50);
});
test('a thrown stone sends the nearest guard to look, away from the team', () => {
  let w = field();
  put(w, 'nela', 2, 0, { low: true }); put(w, 'guard', 20, 4, { faction: 'red' }); put(w, 'other', 25, 8, { faction: 'red' });
  const s = makeThing(w, 'stone', at(3, 0));
  // They have not noticed anybody.
  w = act(act(w, { type: 'pick-up', who: 'nela', item: s.id }), { type: 'throw', who: 'nela', to: at(8, 1) });
  assert.equal(w.heard.red, undefined, 'too far to hear');
  const near = makeThing(w, 'stone', at(3, 0)); who(w, 'nela').concentration = 100; who(w, 'nela').holding = near.id; near.holder = 'nela'; Object.assign(who(w, 'nela'), at(8, 0));
  w.known.red = {};
  w = act(w, { type: 'throw', who: 'nela', to: at(13, 2) });
  assert.deepEqual([w.heard.red?.x, w.heard.red?.y], [13, 2]);
});
test('the river takes weapons and puts out fuses', () => {
  const w = field();
  for (let y = 0; y < 9; y++) tileAt(w, at(12, y)).ground = 'water';
  put(w, 'bela', 10, 4, { kinetic: 2 }); put(w, 'foe', 11, 4, { faction: 'red', weapon: 'arquebus' });
  const wet = act(ready(w), { type: 'shove', who: 'bela', target: 'foe' });
  assert.equal(who(wet, 'foe').weapon, null);
  assert.equal(who(wet, 'foe').condition, 'able');
  const g = makeThing(w, 'grenade', at(9, 6), { fuse: { left: 1, owner: 'red', litBy: 'foe', litRound: 1 } });
  assert.equal(act(w, { type: 'nudge', who: 'bela', target: g.id, dir: 0 }).things.length, 0);
  assert.match(objection(w, { type: 'walk', who: 'bela', path: [at(11, 5), at(12, 5)] })!, /in the way/);
});
test('water makes a gun useless until somebody dries it', () => {
  const w = field();
  const b = makeThing(w, 'water-barrel', at(6, 4));
  put(w, 'bela', 5, 4, { physical: 4, kinetic: 2, skills: ['weighted-blow'] }); put(w, 'foe', 7, 4, { faction: 'red', weapon: 'arquebus' });
  assert.ok(who(act(ready(w), { type: 'weighted-blow', who: 'bela', target: b.id }), 'foe').weapon!.jammed);
});
test('burning hay smokes, burnt planks fall', () => {
  let w = tannersYard();
  const hay = w.things.find((t) => t.kind === 'hay')!;
  hay.burning = true;
  tileAt(w, yard(15, 2)).fire = 3; tileAt(w, yard(15, 2)).toughness = 20;
  w = worldTurn(w, fixed()).world;
  assert.ok(tileAt(w, hay).smoke > 0);
  assert.equal(tileAt(w, yard(15, 2)).height, 0);
  assert.equal(who(w, 'feri').health, 40, '30 from the fire, 30 from the fall');
});
