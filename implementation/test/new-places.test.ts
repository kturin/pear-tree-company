// The tutorial can be finished by doing what it says, the night in the lodging house comes to an end, and no clock stands still.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Action, Pos, World } from '../src/rules/types.ts';
import { flat, makeThing, person, reachable } from '../src/rules/world.ts';
import { objection, resolve, updateStatus } from '../src/rules/actions.ts';
import { beginTurn, worldTurn } from '../src/rules/turns.ts';
import { restOfRound } from '../src/rules/play.ts';
import { decide, freshMemory } from '../src/rules/ai.ts';
import { flee } from '../src/rules/folk.ts';
import { verb, WORKS } from '../src/rules/verbs.ts';
import { THINGS } from '../src/rules/data.ts';
import { MISSIONS } from '../src/maps/index.ts';
import { CHALK, LESSONS, STRAW, weighHouse } from '../src/maps/weigh-house.ts';
import { BOAT, lodgingHouse } from '../src/maps/lodging-house.ts';
import { ILL } from '../src/maps/first-ice.ts';
import { TOW } from '../src/maps/tanners-yard.ts';
import { field, fixed, put, who } from './helpers.ts';

const rest = (w: World) => { const g = restOfRound(w, fixed()); for (let s = g.next(); ; s = g.next()) if (s.done) return s.value; };
/** Somebody who does exactly what the list says, and waits when they are tired. */
function pupil() {
  let w = beginTurn(weighHouse(), 'team', fixed()).world, acts: Action[] = [], since = 1, chosen = 'nela';
  const go = (a: Action) => { for (let i = 0; i < 12 && /stamina|concentration|in one turn/.test(objection(w, a) ?? ''); i++) w = rest(w); const no = objection(w, a); assert.equal(no, null, `${JSON.stringify(a)}: ${no}`); const r = resolve(w, a, fixed()); assert.ok(r.ok); if (r.ok) w = r.world; acts.push(a); };
  const walk = (id: string, to: Pos, d = 0) => { for (let i = 0; i < 40; i++) { const p = person(w, id)!; if (flat(p, to) <= d) return; const r = [...reachable(w, p, 60).values()].filter((q) => flat(q.at, to) <= d && !w.people.some((o) => o.condition === 'able' && o.id !== id && o.x === q.at.x && o.y === q.at.y)).sort((a, b) => a.steps - b.steps)[0]; assert.ok(r, `${id} finds no way to ${to.x},${to.y}`); let path = r.path.slice(0, p.carries ? 1 : 3); while (path.length > 1 && w.people.some((o) => o.id !== id && o.condition === 'able' && o.x === path.at(-1)!.x && o.y === path.at(-1)!.y)) path = path.slice(0, -1); go({ type: 'walk', who: id, path }); } assert.fail(`${id} never arrives`); };
  const lesson = (n: number, f: () => void) => { assert.equal(w.lesson, n); LESSONS[n].mend?.(w); acts = []; since = w.round; f(); assert.ok(LESSONS[n].done({ w, acts, chosen, since }), LESSONS[n].title); if (n < LESSONS.length - 1) w.lesson++; };
  return { go, walk, lesson, get w() { return w; }, wait: () => { w = rest(w); }, choose: (id: string) => { chosen = id; } };
}
test('whoever does what the list says gets the paper', () => {
  const p = pupil(), it = (f: (t: World['things'][number]) => boolean) => p.w.things.find(f)!; let n = 0;
  const next = (title: string, f: () => void) => { assert.equal(LESSONS[n].title, title); p.lesson(n++, f); };
  next('Your people', () => p.choose('bela')); next('Walking', () => p.walk('bela', CHALK)); next('Turns', () => p.wait());
  next('The right button', () => { p.walk('bela', it((t) => t.kind === 'door'), 1); p.go({ type: 'handle', who: 'bela', target: it((t) => t.kind === 'door').id }); });
  next('Striking', () => { const d = it((t) => t.skin === 'dummy'); p.walk('bela', d, 1); p.go({ type: 'attack', who: 'bela', target: d.id }); });
  next('Shooting', () => { const d = it((t) => t.skin === 'dummy'); p.walk('orel', { x: 16, y: 11 }, 1); p.go({ type: 'attack', who: 'orel', target: d.id }); p.go({ type: 'reload', who: 'orel' }); });
  next('Cover', () => { p.walk('orel', { x: 15, y: 17 }); p.go({ type: 'stance', who: 'orel' }); });
  next('Pushing', () => { const b = it((t) => t.kind === 'water-barrel'); p.walk('nela', b, 1); p.go({ type: 'shove', who: 'nela', target: b.id }); p.go({ type: 'nudge', who: 'nela', target: b.id, dir: 0 }); });
  next('Hurling', () => { const s = it((t) => t.kind === 'stone'); p.walk('nela', s, 2); p.go({ type: 'hurl', who: 'nela', item: s.id, target: it((t) => t.skin === 'dummy').id }); });
  next('Bags', () => { p.go({ type: 'stance', who: 'orel' }); p.walk('orel', who(p.w, 'nela'), 1); p.go({ type: 'give', who: 'orel', slot: who(p.w, 'orel').tools.findIndex((t) => t.kind === 'sausage'), target: 'nela' }); });
  next('Wounds', () => p.go({ type: 'tend', who: 'bela', target: 'bela' }));
  next('Carrying', () => { p.walk('bela', who(p.w, 'pim'), 1); p.go({ type: 'handle', who: 'bela', target: 'pim' }); p.walk('bela', STRAW); p.go({ type: 'drop', who: 'bela' }); });
  next('Frightened people', () => { p.walk('nela', who(p.w, 'aldous'), 1); p.go({ type: 'handle', who: 'nela', target: 'aldous' }); });
  next('Loading the cannon', () => { const b = it((t) => t.kind === 'ball'); p.walk('orel', b, 1); p.go({ type: 'pick-up', who: 'orel', item: b.id }); p.walk('orel', { x: 20, y: 12 }); const c = it((t) => t.kind === 'cannon'); assert.equal(verb(p.w, who(p.w, 'orel'), c.id), 'Load the cannonball'); p.go({ type: 'handle', who: 'orel', target: c.id }); assert.equal(verb(p.w, who(p.w, 'orel'), c.id), 'Turn the cannon to the east'); p.go({ type: 'handle', who: 'orel', target: c.id }); });
  next('Firing the cannon', () => { p.walk('nela', { x: 22, y: 16 }, 1); p.go({ type: 'spark', who: 'nela', target: it((t) => t.kind === 'cannon').id }); });
  next('Leaving', () => { ['nela', 'orel', 'bela'].forEach((id, i) => p.walk(id, { x: 30, y: 12 + i }, 0)); });
  assert.equal(p.w.status, 'won');
});
test('every step of the tutorial can be skipped', () => { const w = weighHouse(); for (const l of LESSONS) { l.skip?.(w); l.mend?.(w); } assert.ok(!w.things.some((t) => t.kind === 'gate')); });
test('hands have a word for everything', () => { const w = field(); const me = put(w, 'me', 5, 4); for (const kind of Object.keys(THINGS) as (keyof typeof THINGS)[]) { const t = makeThing(w, kind, { x: 6, y: 4 }); const v = verb(w, me, t.id); assert.ok(v.length > 3 && !/undefined/.test(v), kind); } for (const t of Object.values(WORKS)) assert.match(t!, /\.$/); });

test('a boat that nobody takes is towed away, and a patient who is not brought across dies', () => {
  let y = MISSIONS.yard.make(); y.people = y.people.filter((p) => p.faction === 'team'); for (let i = 0; i < TOW.gone; i++) { assert.equal(y.status, 'playing'); y = worldTurn(y, fixed()).world; } assert.equal(y.status, 'lost'); assert.deepEqual(y.scars, ['tow']); assert.match(MISSIONS.yard.ending(y), /boat has gone/);
  let i = MISSIONS.ice.make(); i.breakup = null; const said: string[] = []; for (let n = 0; n < ILL.dies; n++) { assert.equal(i.status, 'playing', `round ${i.round}`); const r = worldTurn(i, fixed()); i = r.world; said.push(...r.record.filter((e) => e.kind?.startsWith('clock')).map((e) => e.kind!)); }
  assert.equal(i.status, 'lost'); assert.equal(who(i, 'ysa').condition, 'dead'); assert.deepEqual(said, ['clock:fever', 'clock:failing', 'clock:over']); assert.match(MISSIONS.ice.ending(i), /Ysa Carde died/);
});
test('the hired men come through a shut door, and go for the boys as well', () => {
  let w = lodgingHouse(); w.people = w.people.filter((p) => p.faction !== 'team' || p.id === 'bela'); Object.assign(who(w, 'bela'), { x: 18, y: 10, low: true }); const doors = w.things.filter((t) => t.kind === 'door').length;
  for (let n = 0; n < 12 && w.status === 'playing'; n++) w = rest(w); assert.ok(w.things.filter((t) => t.kind === 'door' && !t.open).length < doors); assert.equal(w.status, 'lost');
});
test('the boys stay down, and the second boat needs somebody to answer its light', () => {
  const w = lodgingHouse(); assert.equal(flee(w, 'tam', 0), null); assert.ok(decide(w, 'morrow', freshMemory()));
  let v = structuredClone(w); v.people = v.people.filter((p) => p.faction !== 'blue' || p.id === 'morrow'); Object.assign(who(v, 'morrow'), { x: 1, y: 14, weapon: null }); for (let n = 0; n < BOAT.lands; n++) v = worldTurn(v, fixed()).world; assert.ok(person(v, 'dray'));
  for (const p of w.people) if (p.faction === 'blue') p.condition = 'down'; updateStatus(w); assert.equal(w.status, 'won'); assert.match(MISSIONS.lodge.ending(w), /second boat put about/);
});
