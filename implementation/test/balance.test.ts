// What keeps the jobs from being trivial, and whether it makes sense.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { World } from '../src/rules/types.ts';
import { SKILLS } from '../src/rules/data.ts';
import { flat, makeThing } from '../src/rules/world.ts';
import { beginTurn, chance, worldTurn } from '../src/rules/turns.ts';
import { restOfRound } from '../src/rules/play.ts';
import { decide, freshMemory } from '../src/rules/ai.ts';
import { MISSIONS } from '../src/maps/index.ts';
import { RELIEF_IN } from '../src/maps/tanners-yard.ts';
import { act, field, fixed, put, ready, who } from './helpers.ts';

const rich = { stamina: 500, concentration: 500 };
const reds = (w: World) => w.people.filter((p) => p.faction === 'red').length;
const later = (w: World, n: number) => { for (let i = 0; i < n; i++) w = worldTurn(w, fixed()).world; return w; };

test('a gun wakes the garrison, and it arrives on foot some rounds later', () => {
  const quiet = beginTurn(MISSIONS.yard.make(), 'team', fixed()).world; assert.equal(reds(later(quiet, RELIEF_IN + 4)), 3, 'nobody comes without a reason');
  const w = structuredClone(quiet); w.feuds = ['red-team']; w.people = w.people.filter((p) => p.faction !== 'blue'); Object.assign(who(w, 'cezin'), rich, { x: 24, y: 18 }); Object.assign(who(w, 'orel'), { x: 20, y: 18, low: false }); w.turn = 'red'; ready(w);
  const shot = act(w, { type: 'attack', who: 'cezin', target: 'orel' }); assert.equal(shot.relief!.heard, 1);
  assert.equal(reds(later(shot, RELIEF_IN)), 3); const come = later(shot, RELIEF_IN + 1); assert.equal(reds(come), 6);
  for (const p of come.people.filter((q) => ['dace', 'petr', 'ruben'].includes(q.id))) assert.ok(p.y <= 3, 'at the end of the north road');
  assert.equal(new Set(come.people.map((p) => `${p.x},${p.y}`)).size, come.people.length); assert.equal(reds(later(come, 3)), 6, 'only once');
});
test('a crossbow or a careful hand does not ring the bell', () => {
  const w = beginTurn(MISSIONS.yard.make(), 'team', fixed()).world; Object.assign(who(w, 'orel'), rich, { x: 20, y: 18, low: false }); ready(w);
  assert.equal(act(w, { type: 'attack', who: 'orel', target: 'amel' }).relief!.heard, null);
});
test('the guards of the yard are on guard', () => {
  const w = MISSIONS.yard.make(); assert.equal(who(w, 'feri').prepared?.kind, 'overwatch'); assert.equal(who(w, 'amel').prepared?.kind, 'set-pike');
});
test('nobody can hurl three times in one turn', () => { assert.ok(SKILLS.hurl.cost[1] * 3 > 105); });
test('careless soldiers do not look who stands in between, careful ones do', () => {
  for (const [caution, shoots] of [[.3, true], [.9, false]] as const) {
    const w = field(); w.feuds = ['blue-red']; put(w, 'gunner', 3, 4, { faction: 'blue', weapon: 'arquebus', caution, set: rich }); put(w, 'foe', 8, 4, { faction: 'red' }); put(w, 'odo', 6, 4, { faction: 'folk', weapon: 'fists' }); ready(w);
    // Walled in, so that there is no better place to shoot from.
    for (const [x, y] of [[2, 3], [3, 3], [4, 3], [2, 4], [4, 5], [3, 5], [2, 5]]) makeThing(w, 'fence', { x, y });
    makeThing(w, 'fence', { x: 4, y: 4 });
    const a = decide({ ...w, turn: 'blue' }, 'gunner', freshMemory()); assert.equal(a?.type === 'attack', shoots, `${caution}: ${a?.type}`);
  }
});
test('gunners go to where the fight is', () => {
  const v = chance(4); let w = beginTurn(MISSIONS.fair.make(), 'team', v).world; const far = who(w, 'vanek').x;
  for (let i = 0; i < 3; i++) { const g = restOfRound(w, v); for (let s = g.next(); ; s = g.next()) if (s.done) { w = s.value; break; } }
  const p = who(w, 'vanek'); assert.ok(p.condition !== 'able' || flat(p, { x: far, y: 21 }) > 8, `still at ${p.x},${p.y}`);
});
test('nobody takes the crowbar to the job it came from, but it is in there somewhere', () => {
  const w = MISSIONS.inn.make([{ id: 'nela', kit: ['crowbar', 'rope'] }]); assert.deepEqual(who(w, 'nela').tools.map((t) => t.kind), ['rope']);
  assert.ok(w.things.some((t) => t.loot?.kind === 'crowbar')); assert.ok(MISSIONS.inn.lacks?.includes('crowbar'));
});
