// Every order on everything: nothing may crash, nothing may be answered with silence.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Action, SkillId, World } from '../src/rules/types.ts';
import { THINGS, SKILLS } from '../src/rules/data.ts';
import { makeThing, tileAt } from '../src/rules/world.ts';
import { forecast, resolve } from '../src/rules/actions.ts';
import { worldTurn } from '../src/rules/turns.ts';
import { tannersYard } from '../src/maps/tanners-yard.ts';
import { titled } from '../src/rules/tinker.ts';
import { act, field, fixed, put, ready, who } from './helpers.ts';

const ALL = Object.keys(SKILLS) as SkillId[], KINDS = Object.keys(THINGS) as (keyof typeof THINGS)[];
const rich = { stamina: 500, concentration: 500 };
/** Somebody who can do everything, beside the target. */
function stage(prepare: (w: World) => string, weapon: 'sabre' | 'crossbow' = 'sabre') {
  const w = field();
  put(w, 'me', 5, 4, { physical: 3, mental: 4, kinetic: 4, weapon, skills: ALL, set: rich }).tools.push({ kind: 'bandage' }, { kind: 'rope' });
  const target = prepare(w);
  return { w: ready(w), target };
}
const orders = (target: string): Action[] => {
  const who = 'me';
  return [
    { type: 'attack', who, target }, { type: 'shove', who, target }, { type: 'nudge', who, target, dir: 0 }, { type: 'tend', who, target }, { type: 'tie', who, target }, { type: 'handle', who, target },
    { type: 'pull', who, target }, { type: 'weighted-blow', who, target }, { type: 'read', who, target }, { type: 'spark', who, target }, { type: 'tamper', who, target },
    { type: 'point-out', who, target, to: 'blue' }, { type: 'called-shot', who, target, part: 'held' }, { type: 'called-shot', who, target, part: 'leg' },
    { type: 'goad', who, target }, { type: 'coordinate', who, target }, { type: 'rally', who }, { type: 'point-out', who, target, to: 'red' },
  ];
};
const spots: [string, (w: World) => string][] = [
  ...KINDS.flatMap((k): [string, (w: World) => string][] => [
    [k, (w) => makeThing(w, k, { x: 6, y: 4 }).id],
    [`burning ${k}`, (w) => makeThing(w, k, { x: 6, y: 4 }, { burning: true }).id],
    [`wet ${k}`, (w) => makeThing(w, k, { x: 6, y: 4 }, { wet: true }).id],
  ]),
  ['myself', () => 'me'], ['ground', () => '6,4'],
  ['grass', (w) => { tileAt(w, { x: 6, y: 4 }).grass = true; return '6,4'; }], ['river', (w) => { tileAt(w, { x: 6, y: 4 }).ground = 'water'; return '6,4'; }],
  ['wall', (w) => { tileAt(w, { x: 6, y: 4 }).ground = 'wall'; return '6,4'; }],
  ['oil', (w) => { tileAt(w, { x: 6, y: 4 }).spill = 'oil'; return '6,4'; }], ['powder', (w) => { tileAt(w, { x: 6, y: 4 }).spill = 'powder'; return '6,4'; }],
  ...(['able', 'down', 'dead'] as const).flatMap((condition): [string, (w: World) => string][] => (['team', 'red'] as const).map((faction) => [`${condition} ${faction}`, (w) => { put(w, 'other', 6, 4, { faction, weapon: 'arquebus', set: { condition, health: condition === 'able' ? 90 : 0, roundsLeft: 2 } }); return 'other'; }])),
];
/** The few things a body really cannot do: reach, see, or shoot with a blade. That something is pointless is no reason. */
const FAIR = /would rather not|needs a crossbow or a gun|does not know where|cannot see|wall is in the way|this side can see/;
test('every order can be tried on everything, and always gets an answer', () => {
  let tried = 0;
  for (const weapon of ['sabre', 'crossbow'] as const) for (const [name, prepare] of spots) {
    const { w, target } = stage(prepare, weapon);
    for (const a of orders(target)) {
      const label = `${a.type} on ${name} (${weapon})`, r = resolve(w, a, fixed());
      forecast(w, a);
      if (!r.ok) { assert.match(r.reason, FAIR, label); continue; }
      tried++;
      assert.ok(r.record.some((e) => e.text), `${label} is answered with silence`);
      for (const e of r.record) assert.ok(!e.text || !/undefined|null|\[object/.test(e.text), `${label}: ${e.text}`);
      worldTurn(worldTurn(r.world, fixed()).world, fixed());
    }
  }
  assert.ok(tried > 1000, `${tried} combinations`);
});
test('a spark on an oil cask is no explosion, but a fire in the next turn that spreads', () => {
  const { w, target } = stage((q) => makeThing(q, 'oil-cask', { x: 8, y: 4 }).id);
  makeThing(w, 'hay', { x: 9, y: 4 });
  const now = resolve(w, { type: 'spark', who: 'me', target }, fixed());
  assert.ok(now.ok && !now.record.some((e) => e.t === 'blast' || e.t === 'fire'));
  const one = worldTurn(now.ok ? now.world : w, fixed()), two = worldTurn(one.world, fixed());
  assert.ok(one.world.things.find((t) => t.id === target)!.burning);
  assert.ok(two.world.things.find((t) => t.kind === 'hay')!.burning);
  assert.ok(![...one.record, ...two.record].some((e) => e.t === 'blast'));
});
test('a spark on a stone changes nothing', () => {
  const { w, target } = stage((q) => makeThing(q, 'stone', { x: 8, y: 4 }).id);
  const r = act(w, { type: 'spark', who: 'me', target }), later = worldTurn(r, fixed()).world;
  assert.deepEqual(later.things, w.things);
  assert.ok(!later.tiles.some((t) => t.fire));
});
test('an open powder cask leaves a trail, and the trail burns back to it', () => {
  const { w, target } = stage((q) => makeThing(q, 'powder-cask', { x: 6, y: 4 }).id);
  const open = act(w, { type: 'tamper', who: 'me', target }), rolled = act(open, { type: 'shove', who: 'me', target });
  assert.equal(tileAt(rolled, { x: 6, y: 4 }).spill, 'powder');
  const r = resolve(rolled, { type: 'spark', who: 'me', target: '6,4' }, fixed());
  assert.ok(r.ok && r.record.some((e) => e.t === 'blast'));
});
test('the barred gate opens by hand, from afar, and with a keg', () => {
  const start = () => { const w = tannersYard(); const p = who(w, 'nela'); Object.assign(p, { x: 32, y: 17, low: false }, rich); return { w: ready(w), leaf: w.things.find((t) => t.kind === 'gate' && t.y === 17)!.id }; };
  const shut = (w: World) => w.things.some((t) => t.kind === 'gate');
  const { w, leaf } = start();
  const half = act(w, { type: 'handle', who: 'nela', target: leaf });
  assert.ok(shut(half)); assert.ok(!shut(act(half, { type: 'handle', who: 'nela', target: leaf })));
  assert.ok(!shut(act(w, { type: 'tamper', who: 'nela', target: leaf })));
  const keg = makeThing(w, 'powder-cask', { x: 32, y: 16 });
  assert.ok(!act(w, { type: 'spark', who: 'nela', target: keg.id }).things.some((t) => t.id === leaf));
});
test('a friend with a free hand catches what is thrown', () => {
  const { w } = stage((q) => { put(q, 'friend', 8, 4); const g = makeThing(q, 'stone', { x: 5, y: 4 }, { holder: 'me' }); who(q, 'me').holding = g.id; return g.id; });
  const after = act(w, { type: 'throw', who: 'me', to: { x: 8, y: 4 } });
  assert.ok(who(after, 'friend').holding); assert.equal(who(after, 'friend').health, who(w, 'friend').health);
});
test('silly orders leave a trace, and friends talk back', () => {
  const { w, target } = stage((q) => makeThing(q, 'crate', { x: 6, y: 4 }).id);
  let v = act(w, { type: 'tend', who: 'me', target }); assert.equal(titled(v, target, 'stack of crates'), 'Bandaged stack of crates');
  v = act(v, { type: 'goad', who: 'me', target }); v = act(v, { type: 'goad', who: 'me', target }); assert.equal(titled(v, target, 'stack of crates'), 'Bandaged, insulted stack of crates');
  const r = resolve(w, { type: 'tend', who: 'me', target }, fixed()); assert.ok(r.ok && r.record.some((e) => e.kind === 'quip' && e.label === 'Bandaged stack of crates.'));
  put(w, 'orel', 7, 4); ready(w); const s = resolve(w, { type: 'goad', who: 'me', target: 'orel' }, fixed()); assert.ok(s.ok && s.record.some((e) => /provokes orel/.test(e.text ?? ''))); assert.equal(who(s.world, 'orel').goadedBy, null);
});
