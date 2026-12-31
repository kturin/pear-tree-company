// The market: neutral soldiers, frightened people, and gates that are shut.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { World } from '../src/rules/types.ts';
import { blockerAt, hostile, isWall, reachable, same } from '../src/rules/world.ts';
import { forecast, objection, resolve, updateStatus } from '../src/rules/actions.ts';
import { beginTurn, chance, worldTurn } from '../src/rules/turns.ts';
import { restOfRound } from '../src/rules/play.ts';
import { MISSIONS } from '../src/maps/index.ts';
import { gooseFair } from '../src/maps/goose-fair.ts';
import { act, fixed, who } from './helpers.ts';

const round = (w: World, seed = 1) => { const g = restOfRound(w, chance(seed)); for (let s = g.next(); ; s = g.next()) if (s.done) return s.value; };
const start = () => beginTurn(gooseFair(), 'team', fixed()).world;

test('on every map everybody and everything starts on a tile of its own', () => {
  for (const m of Object.values(MISSIONS)) {
    const w = m.make(); assert.equal(w.width, m.width); assert.equal(w.height, m.height);
    for (const p of w.people) { if (w.things.some((t) => t.rider === p.id)) continue; assert.ok(!isWall(w, p) && !blockerAt(w, p), `${m.id}: ${p.id} at ${p.x},${p.y}`); assert.ok(!w.people.some((q) => q !== p && same(p, q)), `${m.id}: ${p.id}`); }
    for (const t of w.things) if (t.blocks) assert.ok(!isWall(w, t) && !w.things.some((o) => o !== t && o.blocks && same(o, t)), `${m.id}: ${t.id} at ${t.x},${t.y}`);
    assert.equal(w.status, 'playing');
  }
});
test('no way out is open at the start, apart from the road the soldiers come by', () => {
  const w = start(), far = reachable(w, who(w, 'nela'), 90), open = w.gate.filter((g) => far.has(`${g.x},${g.y}`));
  assert.ok(open.length && open.every((g) => g.x === 0), JSON.stringify(open.filter((g) => g.x)));
});
test('soldiers leave the company alone until it hurts one of them', () => {
  const w = start(), rob = Object.assign(who(w, 'remy'), { x: 31, y: 22 });
  assert.ok(!hostile(w, who(w, 'orel'), rob)); assert.equal(who(round(w), 'orel').health, 120);
  const jam = act(w, { type: 'tamper', who: 'nela', target: 'remy' }); assert.ok(!hostile(jam, who(jam, 'nela'), who(jam, 'remy')), 'spoiling a gun is no attack');
  const f = forecast(w, { type: 'attack', who: 'orel', target: 'remy' }); assert.ok(f.ok && f.people[0].friend, 'harm to bystanders is shown like harm to friends');
  const r = resolve(w, { type: 'attack', who: 'orel', target: 'remy' }, fixed());
  assert.ok(r.ok && hostile(r.world, who(r.world, 'bela'), who(r.world, 'amar')) && !hostile(r.world, who(r.world, 'bela'), who(r.world, 'brod')));
});
test('steel nearby freezes people, and a hand or a shout helps', () => {
  let w = start(); w.people = w.people.filter((p) => p.faction !== 'blue' || p.id === 'brod'); Object.assign(who(w, 'brod'), { x: 26, y: 24 });
  w = round(w); assert.ok(who(w, 'rafe').frozen);
  w = start(); Object.assign(who(w, 'bela'), { x: 23, y: 17 }); assert.ok(who(w, 'pavel').frozen);
  assert.ok(!who(act(w, { type: 'handle', who: 'bela', target: 'pavel' }), 'pavel').frozen);
  assert.ok(!who(act(w, { type: 'point-out', who: 'orel', target: '28,13', to: 'red' }), 'ysa').frozen);
});
test('three people in front of a shut gate hurt each other, and an open gate saves them', () => {
  const w = start(); ['linne', 'odo', 'greet'].forEach((id, i) => Object.assign(who(w, id), { x: 27 + i, y: 12, frozen: false }));
  assert.equal(who(worldTurn(w, fixed()).world, 'odo').health, 85);
  for (const t of w.things.filter((q) => q.kind === 'gate' && q.y === 11)) w.things.splice(w.things.indexOf(t), 1);
  assert.equal(who(worldTurn(w, fixed()).world, 'odo').health, 100); assert.ok(round(round(w)).away.length >= 3);
});
test('the two gates are two gates', () => {
  const w = start(), leaf = w.things.find((t) => t.kind === 'gate' && t.y === 11)!.id; Object.assign(who(w, 'nela'), { x: 28, y: 12, concentration: 260 });
  let after = act(w, { type: 'tamper', who: 'nela', target: leaf }); assert.ok(after.things.some((t) => t.id === leaf), 'the bar is on the other side');
  for (let i = 0; i < 9; i++) after = act(after, { type: 'handle', who: 'nela', target: leaf });
  assert.ok(!after.things.some((t) => t.kind === 'gate' && t.y === 11)); assert.equal(after.things.filter((t) => t.kind === 'gate').length, 3);
});
test('it rained all night: stalls and thatch do not burn, loose straw does', () => {
  let w = start(); w.people = w.people.filter((p) => p.faction === 'team');
  for (let i = 0; i < 6; i++) w = worldTurn(w, fixed()).world;
  assert.ok(!w.houses.some((h) => h.fire || h.fallen)); assert.equal(w.things.filter((t) => t.kind === 'stall').length, 37); assert.equal(w.things.filter((t) => t.kind === 'brazier').length, 1);
});
test('a wounded stranger can be carried to safety', () => {
  const w = start(); Object.assign(who(w, 'odo'), { condition: 'down', health: 0, roundsLeft: 3, x: 1, y: 22 }); Object.assign(who(w, 'bela'), { x: 2, y: 22 }); w.people = w.people.filter((p) => p.faction !== 'blue');
  let v = act(w, { type: 'handle', who: 'bela', target: 'odo' }); assert.equal(who(v, 'bela').carries, 'odo');
  v = act(v, { type: 'walk', who: 'bela', path: [{ x: 1, y: 22 }] }); v = act(v, { type: 'walk', who: 'bela', path: [{ x: 0, y: 22 }] });
  assert.ok(v.away.some((p) => p.id === 'odo')); assert.equal(who(v, 'bela').carries, null);
});
const eight = (w: World) => { w.away = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `${n}`, name: '' })); w.people = w.people.filter((p) => p.faction !== 'folk' || ['odo', 'ysa', 'pavel', 'greet'].includes(p.id)); return w; };
const ninth = (w: World) => { w.away.push({ id: '9', name: '' }); w.people = w.people.filter((p) => p.id !== 'odo'); return w; };
const leave = (w: World, ...ids: string[]) => { ids.forEach((id, i) => Object.assign(who(w, id), { x: 28 + i, y: 44 })); return w; };
const now = (w: World) => { w.status = 'playing'; updateStatus(w); return w.status; };
test('first the others, then yourself', () => {
  const w = eight(start()), team = w.people.filter((p) => p.faction === 'team').map((p) => p.id);
  leave(w, ...team); assert.equal(now(w), 'playing', 'nobody leaves before enough people are safe');
  ninth(w); assert.equal(now(w), 'won'); who(w, team[0]).y = 20; assert.equal(now(w), 'playing', 'one of us is still in there');
});
test('a market without soldiers is safe for everybody in it', () => {
  const w = start(); for (const p of w.people) if (p.faction === 'red' || p.faction === 'blue') Object.assign(p, { condition: 'down', stable: true, health: 0 });
  assert.equal(now(w), 'won'); who(w, 'remy').condition = 'able'; assert.equal(now(w), 'playing');
});
test('after the last round the market is shut, and whoever is still in it stays', () => {
  const w = eight(start()); w.round = w.doom + 1; leave(w, 'bela'); assert.equal(now(w), 'lost');
  ninth(w); assert.equal(now(w), 'won', 'one of us got out'); who(w, 'bela').y = 20; assert.equal(now(w), 'lost', 'none of us did');
  for (const k of ['won', 'lost'] as const) { w.status = k; assert.doesNotMatch(MISSIONS.fair.ending(w), /undefined|NaN/); }
});
