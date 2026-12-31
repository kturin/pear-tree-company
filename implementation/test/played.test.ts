// Found by playing Goose Fair in the browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeThing, removeThing, thing } from '../src/rules/world.ts';
import { worldTurn } from '../src/rules/turns.ts';
import { resolve } from '../src/rules/actions.ts';
import { gooseFair, STARTS } from '../src/maps/goose-fair.ts';
import { act, field, fixed, put, ready, who } from './helpers.ts';

const pushed = (gone: number) => {
  const w = gooseFair(), l = w.things.filter((t) => t.kind === 'gate' && t.y === 11); assert.equal(l.length, 2);
  for (const t of l.slice(0, gone)) removeThing(w, t.id);
  w.people.filter((p) => p.faction === 'folk').slice(0, 5).forEach((p, i) => { p.x = 27 + i % 3; p.y = 12 + Math.floor(i / 3); p.frozen = true; });
  return worldTurn(w, fixed()).record.some((e) => /gate does not move/.test(e.text ?? ''));
};
test('a crowd is only crushed against a gate that is shut', () => { assert.ok(pushed(0)); assert.ok(!pushed(1)); });
test('a whistle calls people near and far, not those stiff with fear, and the ox still runs', () => {
  const w = field(30, 9), one = (id: string, x: number, y: number, more = {}) => put(w, id, x, y, { faction: 'folk', weapon: 'fists', set: more });
  put(w, 'nela', 10, 4); who(w, 'nela').tools.push({ kind: 'whistle' }); one('odo', 13, 4); one('greet', 11, 5); one('miro', 20, 4); one('ysa', 12, 6, { frozen: true }); const ox = makeThing(w, 'ox', { x: 15, y: 2 });
  const v = act(ready(w), { type: 'tool', who: 'nela', tool: 'whistle', target: 'nela' });
  for (const id of ['odo', 'greet', 'miro']) { assert.equal(who(v, id).bound?.to, 'nela', id); assert.equal(who(v, id).panic, null, id); }
  assert.ok(who(v, 'ysa').frozen && !who(v, 'ysa').bound); assert.notDeepEqual([thing(v, ox.id)!.x, thing(v, ox.id)!.y], [15, 2]);
});
test('the ferryman minds a whistle as much as a gun', () => {
  const w = gooseFair(); assert.equal(w.ferry!.casts, null); Object.assign(who(w, 'nela'), { x: w.ferry!.at.x - 8, y: w.ferry!.at.y }); who(w, 'nela').tools.push({ kind: 'whistle' });
  assert.notEqual(act(ready(w), { type: 'tool', who: 'nela', tool: 'whistle', target: 'nela' }).ferry!.casts, null);
});
test('a shot at a thing gets an answer, and so does a call', () => {
  const w = field(20, 9); put(w, 'orel', 3, 4, { weapon: 'crossbow', set: { concentration: 900, stamina: 900 } }); const c = makeThing(w, 'oil-cask', { x: 9, y: 4 });
  const r = resolve(ready(w), { type: 'attack', who: 'orel', target: c.id }, fixed()); assert.ok(r.ok && r.record.some((e) => e.text === 'The bolt sticks in the oil cask.'));
  const f = field(20, 9); put(f, 'marin', 3, 4, { skills: ['point-out'], set: { concentration: 900, stamina: 900 } }); put(f, 'hanne', 9, 4, { faction: 'folk', weapon: 'fists', set: { frozen: true } });
  f.known.team.hanne = { x: 9, y: 4, round: 1 }; const s = resolve(ready(f), { type: 'point-out', who: 'marin', target: 'hanne', to: 'red' }, fixed()); assert.ok(s.ok && s.record.some((e) => /calls .*, who looks up/.test(e.text ?? '')) && !who(s.world, 'hanne').frozen);
});
test('nobody starts beside the brazier that is going to fall over, and nobody stands before the cannon balls', () => {
  const w = gooseFair(); for (const p of STARTS) for (const f of w.falls) for (const q of f.places) assert.ok(Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) > 1);
  const b = w.things.find((t) => t.kind === 'ball')!; assert.ok(!w.people.some((p) => p.x - b.x === p.y - b.y && p.x > b.x && p.x <= b.x + 2));
});
