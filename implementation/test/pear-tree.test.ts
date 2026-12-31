// SPOILERS. The burning inn, solved in every way it was built for, and proof that force alone does not do it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Action, World } from '../src/rules/types.ts';
import { able, flat, key, outside, person, reachable, tileAt } from '../src/rules/world.ts';
import { objection, resolve, stepsOf, strideOf } from '../src/rules/actions.ts';
import { beginTurn, worldTurn } from '../src/rules/turns.ts';
import type { Party } from '../src/maps/company.ts';
import { BACK, chestsOut, pearTree } from '../src/maps/pear-tree.ts';
import { fixed } from './helpers.ts';

/** Plays the inn by hand: orders are given in words close to what a player does. */
export function game(party?: Party) {
  const v = fixed(); let w = beginTurn(pearTree(party), 'team', v).world; const story: string[] = [];
  const act = (a: Action, must = true) => { const r = resolve(w, a, v); if (!r.ok) { if (must) throw new Error(`round ${w.round}, ${JSON.stringify(a)}: ${r.reason}`); return false; } w = r.world; story.push(...r.record.flatMap((e) => (e.text ? [e.text] : []))); return true; };
  const p = (id: string) => person(w, id)!;
  const g = {
    get w() { return w; }, story, act, p, up: () => w.people.filter((q) => able(q)).length,
    kind: (k: string, x?: number, y?: number) => w.things.find((t) => t.kind === k && (x === undefined || t.x === x && t.y === y))!,
    /** As far as the legs go, around the fire if there is a way, through it if asked. */
    go(id: string, x: number, y: number, through = false) {
      for (let n = 0; n < 6 && able(p(id)) && (p(id).x !== x || p(id).y !== y); n++) {
        if (p(id).low) act({ type: 'stance', who: id });
        const all = reachable(w, p(id), 80, (q) => !through && tileAt(w, q).fire > 0), r = all.get(key({ x, y })) ?? [...all.values()].sort((a, b) => flat(a.at, { x, y }) - flat(b.at, { x, y }) || a.steps - b.steps)[0];
        if (!r.path.length) break;
        const legs = (n: number): Action => ({ type: 'walk', who: id, path: r.path.slice(0, n) });
        if (!act(legs(stepsOf(p(id), 'walk')), false) && !act(legs(strideOf(p(id))), false)) break;
      }
      return p(id).x === x && p(id).y === y;
    },
    hands: (id: string, target: string) => act({ type: 'handle', who: id, target }),
    low() { for (const q of w.people) if (able(q) && !q.low && !q.inWell && !objection(w, { type: 'stance', who: q.id })) act({ type: 'stance', who: q.id }); },
    end() { const c = worldTurn(w, v); w = c.world; story.push(...c.record.flatMap((e) => (e.text ? [e.text] : []))); if (w.status === 'playing') w = beginTurn(w, 'team', v).world; },
  };
  return g;
}
type Game = ReturnType<typeof game>;
/** Everybody into the kitchen, and the door shut behind them. */
function kitchen(g: Game) {
  g.go('nela', 9, 11); g.hands('nela', g.kind('door', 9, 10).id); g.go('nela', 8, 8); g.go('orel', 10, 8); g.go('bela', 9, 9); g.hands('bela', g.kind('door', 9, 10).id);
}
const wait = (g: Game, until: number) => { while (g.w.round < until && g.w.status === 'playing') { g.low(); g.end(); } };
const wins = (g: Game, atLeast: number, by: number) => { assert.equal(g.w.status, 'won', g.story.slice(-12).join('\n')); assert.ok(g.up() >= atLeast, `${g.up()} on their feet`); assert.ok(g.w.round <= by, `round ${g.w.round}`); };
const out = (g: Game, id: string, through = false) => g.go(id, id === 'bela' ? 15 : id === 'nela' ? 14 : 16, 19, through) || g.go(id, 15, 18, through);

test('whoever waits is lost, and the building says so in time', () => {
  const g = game(); wait(g, 99); assert.equal(g.w.status, 'lost');
});
test('running straight for the front door costs at least one life, in every round', () => {
  for (let r = 1; r <= 9; r++) {
    const g = game(); wait(g, r); if (g.w.status !== 'playing') continue;
    for (const id of ['bela', 'nela', 'orel']) if (able(g.p(id))) out(g, id, true);
    const alive = g.w.people.filter((q) => able(q) && outside(g.w, q));
    if (process.env.SHOW) console.log(`round ${r}: ${g.w.people.map((q) => `${q.id} ${q.health} ${q.x},${q.y}`)}`);
    assert.ok(alive.length <= 2 && alive.every((q) => q.health <= 50), `round ${r}: ${g.w.people.map((q) => `${q.id} ${q.health} ${q.x},${q.y}`)}`);
  }
});
test('way 1: the keg opens the back door', () => {
  const g = game(), keg = () => g.kind('powder-cask');
  g.go('nela', 9, 11); g.hands('nela', g.kind('door', 9, 10).id); g.go('nela', 7, 9);
  g.go('bela', 9, 12); g.act({ type: 'pull', who: 'bela', target: keg().id }); g.go('bela', 9, 8);
  g.act({ type: 'nudge', who: 'orel', target: keg().id, dir: 4 });
  g.act({ type: 'pull', who: 'bela', target: keg().id }); g.act({ type: 'pull', who: 'bela', target: keg().id });
  g.end();
  g.go('bela', 9, 6); g.act({ type: 'pull', who: 'bela', target: keg().id });
  g.act({ type: 'nudge', who: 'nela', target: keg().id, dir: 6 }, false);
  assert.ok(flat(keg(), BACK) <= 2, `keg at ${keg().x},${keg().y}`);
  g.go('orel', 9, 9); if (flat(keg(), BACK) > 1) { g.go('bela', 9, 8); g.act({ type: 'shove', who: 'bela', target: keg().id }); }
  g.go('bela', 12, 8); g.go('nela', 9, 10);
  g.act({ type: 'spark', who: 'nela', target: keg().id });
  assert.ok(!g.kind('iron-door'), g.story.slice(-8).join('\n'));
  if (!g.go('bela', 9, 3)) { g.end(); }
  for (let n = 0; n < 3 && g.w.status === 'playing'; n++) { g.go('bela', 9, 3); g.go('orel', 11, 3); g.go('nela', 10, 3); if (g.w.status === 'playing') g.end(); }
  wins(g, 3, 5);
});
test('way 2: the copper clears a path to the front', () => {
  const g = game(); kitchen(g); wait(g, 5);
  g.go('nela', 8, 7); g.go('bela', 9, 9); if (!g.kind('door', 9, 10).open) g.hands('bela', g.kind('door', 9, 10).id);
  g.hands('nela', g.kind('copper').id);
  for (let n = 0; n < 3 && g.w.status === 'playing'; n++) { for (const id of ['bela', 'orel', 'nela']) out(g, id); if (g.w.status === 'playing') g.end(); }
  wins(g, 3, 7);
});
test('way 3: whoever is soaked can cross the fire', () => {
  const g = game(); kitchen(g); wait(g, 5);
  const well = g.kind('well').id; for (const [id, x] of [['nela', 12], ['orel', 13], ['bela', 14]] as const) { g.go(id, x, 8); g.hands(id, well); }
  g.go('nela', 9, 9); g.hands('nela', g.kind('door', 9, 10).id);
  for (let n = 0; n < 3 && g.w.status === 'playing'; n++) { for (const id of ['nela', 'bela', 'orel']) out(g, id, true); if (g.w.status === 'playing') g.end(); }
  wins(g, 3, 7);
});
test('way 4: somebody outside hears them knock', () => {
  const g = game(); kitchen(g); g.go('orel', 10, 6); g.act({ type: 'point-out', who: 'orel', target: g.kind('iron-door').id, to: 'red' });
  wait(g, 8); assert.ok(!g.kind('iron-door'));
  for (const id of ['orel', 'bela', 'nela']) g.go(id, id === 'orel' ? 9 : id === 'bela' ? 11 : 10, 3);
  if (g.w.status === 'playing') { g.end(); for (const id of ['orel', 'bela', 'nela']) if (able(g.p(id))) g.go(id, 10, 3); }
  wins(g, 3, 9);
});
test('way 5: the fire leaves by the stable, and so can they', () => {
  const g = game(); kitchen(g); wait(g, 8);
  for (let n = 0; n < 2 && g.w.status === 'playing'; n++) { for (const [id, y] of [['orel', 7], ['bela', 8], ['nela', 6]] as const) g.go(id, 25, y); if (g.w.status === 'playing') g.end(); }
  wins(g, 3, 10);
});
test('way 6: the well has room for two', () => {
  const g = game(); kitchen(g); wait(g, 8);
  const well = g.kind('well'); for (const id of ['nela', 'orel'] as const) { g.go(id, id === 'nela' ? 12 : 13, 8); g.act({ type: 'jump', who: id, to: { x: well.x, y: well.y } }); }
  g.go('bela', 14, 8); assert.equal(objection(g.w, { type: 'jump', who: 'bela', to: { x: well.x, y: well.y } }), 'two people are in there already');
  for (let n = 0; n < 4 && g.w.status === 'playing'; n++) g.end();
  wins(g, 2, 11);
});
test('somebody who is down can be carried out, and so can the silver', () => {
  const g = game(); g.go('bela', 8, 13); g.hands('bela', g.kind('chest', 7, 13).id);
  assert.ok(g.p('bela').holding?.startsWith('chest')); assert.equal(stepsOf(g.p('bela'), 'walk'), 3); assert.equal(chestsOut(g.w), 0);
  g.act({ type: 'drop', who: 'bela' }); assert.equal(g.w.things.filter((t) => t.kind === 'chest' && t.blocks).length, 6);
  Object.assign(g.p('nela'), { condition: 'down', health: 0, x: 9, y: 13, roundsLeft: 3 }); g.go('bela', 9, 12); g.hands('bela', 'nela'); g.go('bela', 9, 11);
  assert.deepEqual([g.p('nela').x, g.p('nela').y], [9, 11]);
});
