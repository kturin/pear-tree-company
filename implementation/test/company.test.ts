// Who comes along, what they bring, and what that makes possible.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Action, ItemId, SkillId, ToolKind, World } from '../src/rules/types.ts';
import { SKILLS, THINGS, fullConcentration, fullHealth, fullStamina } from '../src/rules/data.ts';
import { able, flat, isWall, makeThing, outside, tileAt } from '../src/rules/world.ts';
import { objection, resolve } from '../src/rules/actions.ts';
import { seesPerson } from '../src/rules/sight.ts';
import { worldTurn } from '../src/rules/turns.ts';
import { decide, freshMemory } from '../src/rules/ai.ts';
import { MISSIONS } from '../src/maps/index.ts';
import { COMPANY, HABIT, itemOf, ITEMS, SLOTS, parse, USUAL, usualFor, withNamed, write, type Party } from '../src/maps/company.ts';
import { act, field, fixed, put, ready, who } from './helpers.ts';
import { game } from './pear-tree.test.ts';

const at = (x: number, y: number) => ({ x, y });
const ALL = Object.keys(ITEMS) as ItemId[];
const has = (w: World, id: string, ...kit: ItemId[]) => { who(w, id).tools = kit.map(itemOf); };
const slot = (w: World, id: string, kind: ToolKind) => who(w, id).tools.findIndex((t) => t.kind === kind);
const rich = { stamina: 500, concentration: 500 };
export const teamOf = (n: number): Party => COMPANY.slice(0, n).map((c) => ({ id: c.id, kit: HABIT[c.id] }));

test('every place can be started with every team from one to five', () => {
  for (const m of Object.values(MISSIONS)) if (m.id !== 'camp' && !m.cast) for (let n = 1; n <= 5; n++) {
    const w = m.make(teamOf(n)), team = w.people.filter((p) => p.faction === 'team'); assert.equal(team.length, n);
    for (const p of team) { assert.ok(!isWall(w, p) && !w.things.some((t) => t.blocks && t.x === p.x && t.y === p.y), `${m.id}: ${p.id} at ${p.x},${p.y}`); assert.equal(w.people.filter((q) => q.x === p.x && q.y === p.y).length, 1, `${m.id}: ${p.id}`); }
    assert.equal(w.status, 'playing');
  }
  assert.deepEqual(MISSIONS.yard.make().people.map((p) => p.id), MISSIONS.yard.make(USUAL).people.map((p) => p.id));
});
test('a party survives the way through an address, and nobody takes more than there is', () => {
  const p: Party = [{ id: 'iva', kit: ['sabre', 'rope'] }, { id: 'marin', kit: ['whistle'] }]; assert.deepEqual(parse(write(p)), p);
  assert.equal(parse(''), undefined); assert.equal(parse('nobody,cezin'), undefined);
  assert.deepEqual(parse('bela.sabre.crossbow.rope.skin.whistle,bela,nela.whistle.crowbar')!.map((m) => m.kit), [['sabre', 'crossbow', 'rope', 'skin', 'whistle'], ['crowbar']]);
  const all = parse(COMPANY.map((c) => `${c.id}.crossbow.rope`).join(','))!; assert.equal(parse(`bela.${Array(12).fill('stone').join('.')}`)![0].kit.length, ITEMS.stone.stock); assert.ok(ALL.length >= 19 && parse(`iva.${ALL.join('.')}`)![0].kit.length === SLOTS); assert.equal(all.filter((m) => m.kit.includes('rope')).length, ITEMS.rope.stock);
});
test('no item changes a number of the person who carries it', () => {
  for (const c of COMPANY) for (const kit of [[], ['sabre', 'rope', 'spikes'], ALL.slice(0, 10), ALL.slice(9)] as Party[0]['kit'][]) {
    const p = MISSIONS.fair.make([{ id: c.id, kit }]).people[0]; assert.deepEqual([p.health, p.stamina, p.armour, p.physical, p.mental, p.kinetic], [fullHealth(p), fullStamina(p), c.armour, c.physical, c.mental, c.kinetic]); assert.ok(p.concentration <= fullConcentration(p)); assert.ok(c.skills.length <= 6 && c.kinetic >= 1);
  }
});
test('every item can be used on everything, thrown at everything, and always gets an answer', () => {
  let tried = 0;
  // The big sword fits into no bag, so it is never an item in use.
  for (const item of ALL.filter((k) => k !== 'greatsword')) for (const kind of [...Object.keys(THINGS), 'ground', 'wall', 'river', 'ice', 'friend', 'enemy', 'myself'] as (keyof typeof THINGS | string)[]) {
    const w = field(); put(w, 'me', 5, 4, { physical: 3, mental: 4, kinetic: 4, weapon: 'fists', skills: ['hurl'], set: rich }); has(w, 'me', item); const tool = itemOf(item).kind; let target = '6,4';
    if (kind in THINGS) target = makeThing(w, kind as keyof typeof THINGS, at(6, 4), kind === 'tool' ? { loot: { kind: 'rope' } } : {}).id;
    else if (kind === 'myself') target = 'me'; else if (kind === 'friend' || kind === 'enemy') { put(w, 'other', 6, 4, { faction: kind === 'friend' ? 'team' : 'red' }); target = 'other'; }
    else if (kind !== 'ground') { const t = tileAt(w, at(6, 4)); t.ground = kind === 'wall' ? 'wall' : kind === 'river' ? 'water' : 'ice'; t.ice = 4; }
    const a: Action = { type: 'tool', who: 'me', tool, target }, r = resolve(ready(w), a, fixed());
    const fine = (q: typeof r, label: string) => { if (!q.ok) assert.fail(`${label}: ${q.reason}`); assert.ok(q.record.some((e) => e.text), label); for (const e of q.record) assert.ok(!e.text || !/undefined|null|\[object/.test(e.text), `${label}: ${e.text}`); tried++; worldTurn(worldTurn(q.world, fixed()).world, fixed()); return q.world; };
    fine(r, `${item} on ${kind}`);
    // Out of the bag, and then through the air: by hand and by talent.
    if (kind === 'myself') continue;
    const held = fine(resolve(w, { type: 'take-out', who: 'me', slot: 0 }, fixed()), `take out ${item}`); if (!who(held, 'me').holding) continue;
    if (kind !== 'wall') fine(resolve(held, { type: 'throw', who: 'me', to: at(6, 4) }, fixed()), `throw ${item} at ${kind}`);
    if (target !== who(held, 'me').holding && kind !== 'net') fine(resolve(held, { type: 'hurl', who: 'me', item: who(held, 'me').holding!, target }, fixed()), `hurl ${item} at ${kind}`);
  }
  assert.ok(tried > 2000, `${tried}`);
});
test('a rope goes over a wall, stays there for the others, and can be taken along again', () => {
  const w = field(); put(w, 'me', 5, 4, { set: rich }); put(w, 'friend', 5, 5, { set: rich }); has(w, 'me', 'rope'); for (let y = 0; y < 9; y++) tileAt(w, at(6, y)).ground = 'wall';
  const over = act(w, { type: 'tool', who: 'me', tool: 'rope', target: '6,4' }); assert.equal(who(over, 'me').x, 7); assert.equal(who(over, 'me').tools.length, 0);
  const line = over.things.find((t) => t.kind === 'line')!; Object.assign(who(over, 'friend'), { x: 5, y: 4 });
  const both = act(over, { type: 'handle', who: 'friend', target: line.id }); assert.equal(who(both, 'friend').x > 6, true, `${who(both, 'friend').x}`);
  assert.equal(who(act(both, { type: 'pick-up', who: 'me', item: line.id }), 'me').tools[0].kind, 'rope');
});
test('a rope pulls somebody out of the river, and spikes give a kinetic something to stand on', () => {
  const w = field(); w.breakup = { from: 99, row: 0, step: 3 }; for (const t of w.tiles) { t.ground = 'ice'; t.ice = 5; }
  put(w, 'me', 5, 4, { set: rich }); put(w, 'friend', 9, 4, { set: { inWater: 3, low: true } }); Object.assign(tileAt(w, at(9, 4)), { ground: 'water', ice: 0 }); has(w, 'me', 'rope');
  assert.equal(who(act(w, { type: 'tool', who: 'me', tool: 'rope', target: 'friend' }), 'friend').inWater, 0);
  const slide = act(w, { type: 'shove', who: 'me', target: makeThing(w, 'crate', at(4, 4), { mass: 'medium' }).id }); assert.notEqual(who(slide, 'me').x, 5);
  has(w, 'me', 'spikes'); assert.equal(who(act(w, { type: 'shove', who: 'me', target: w.things[0].id }), 'me').x, 5);
});
test('a crowbar, a skin and a whistle each do what they do', () => {
  const w = field(); put(w, 'me', 5, 4, { set: rich }); has(w, 'me', 'crowbar', 'skin', 'whistle'); const g = makeThing(w, 'gate', at(6, 4), { barred: 7 }).id, hay = makeThing(w, 'hay', at(4, 4), { burning: true }).id;
  let v = act(w, { type: 'tool', who: 'me', tool: 'crowbar', target: g }); assert.ok(v.things.some((t) => t.id === g)); v = act(v, { type: 'tool', who: 'me', tool: 'crowbar', target: g }); assert.ok(!v.things.some((t) => t.id === g));
  v = act(v, { type: 'tool', who: 'me', tool: 'skin', target: hay }); assert.ok(!v.things.find((t) => t.id === hay)!.burning); assert.equal(who(v, 'me').tools[1].full, false);
  const well = makeThing(v, 'well', at(5, 5)).id; assert.equal(who(act(v, { type: 'tool', who: 'me', tool: 'skin', target: well }), 'me').tools[1].full, true);
  put(v, 'odo', 12, 4, { faction: 'folk', weapon: 'fists' }); put(v, 'ysa', 12, 5, { faction: 'folk', weapon: 'fists', frozen: true }); const called = act(v, { type: 'tool', who: 'me', tool: 'whistle', target: 'me' }); assert.ok(who(called, 'odo').bound); assert.ok(who(called, 'ysa').frozen && !who(called, 'ysa').bound);
});
test('ten places, and the weapon in the hand takes one of them', () => {
  const w = field(); put(w, 'me', 5, 4, { set: rich }); has(w, 'me', ...Array<ItemId>(9).fill('stone')); const rope = makeThing(w, 'tool', at(5, 4), { loot: { kind: 'rope' } }).id;
  assert.equal(objection(w, { type: 'pick-up', who: 'me', item: rope }), 'has no room for it'); who(w, 'me').weapon = null; assert.equal(who(act(w, { type: 'pick-up', who: 'me', item: rope }), 'me').tools.length, 10);
});
test('Iva swings over what others walk around, and launches only from something solid', () => {
  const w = field(); put(w, 'iva', 5, 4, { physical: 2, mental: 1, kinetic: 4, skills: COMPANY[3].skills, set: rich }); put(w, 'foe', 8, 6, { faction: 'red' }); for (let y = 0; y < 9; y++) tileAt(w, at(7, y)).fire = 3; ready(w);
  const swing: Action = { type: 'swing', who: 'iva', to: at(10, 4) }, launch: Action = { type: 'launch', who: 'iva', target: 'foe', dir: 0 };
  assert.match(objection(w, swing)!, /nothing overhead/); assert.match(objection(w, launch)!, /something solid/); makeThing(w, 'tree', at(6, 3));
  const v = act(w, swing); assert.equal(who(v, 'iva').x, 10); assert.equal(who(v, 'iva').health, who(w, 'iva').health); assert.equal(who(act(w, launch), 'foe').x, 12);
});
test('Marin makes others think, and makes one of them angry', () => {
  const w = field(); put(w, 'marin', 5, 4, { mental: 5, kinetic: 1, skills: COMPANY[4].skills, weapon: 'fists', set: rich }); put(w, 'friend', 6, 4, { set: { stamina: 20, concentration: 10 } }); put(w, 'foe', 15, 4, { faction: 'red' }); ready(w);
  const v = act(w, { type: 'coordinate', who: 'marin', target: 'friend' }); assert.equal(who(v, 'friend').concentration, 40); assert.ok(objection(v, { type: 'coordinate', who: 'marin', target: 'friend' }));
  const r = act(v, { type: 'rally', who: 'marin' }); assert.deepEqual([who(r, 'friend').stamina, who(r, 'friend').concentration], [40, 60]); assert.ok(objection(r, { type: 'rally', who: 'marin' }));
  const g = act(r, { type: 'goad', who: 'marin', target: 'foe' }), a = decide({ ...g, turn: 'red' }, 'foe', freshMemory()); assert.ok(a && a.type === 'walk' && a.path.at(-1)!.x < 15, JSON.stringify(a));
});
test('whatever people brought, each of them alone finds a way out of the burning inn', () => {
  for (const c of COMPANY) {
    const g = game([{ id: c.id, kit: [] }]), id = c.id;
    g.go(id, 9, 11); g.hands(id, g.kind('door', 9, 10).id); g.go(id, 9, 9); if (g.p(id).x === 9 && g.p(id).y === 9) g.hands(id, g.kind('door', 9, 10).id); g.go(id, 10, 6); g.hands(id, g.kind('iron-door').id);
    while (g.w.status === 'playing' && g.w.round < 8) { g.low(); g.end(); }
    for (let n = 0; n < 2 && g.w.status === 'playing'; n++) { if (able(g.p(id))) g.go(id, 10, 3); if (g.w.status === 'playing') g.end(); }
    assert.equal(g.w.status, 'won', `${id}: ${g.story.slice(-6).join(' / ')}`); assert.ok(outside(g.w, g.p(id)) && flat(g.p(id), at(10, 5)) < 9);
  }
});
test('whoever burns with a bottle of liquor in the bag burns twice, unless they are wet', () => {
  const burn = (kit: ItemId[], wet = 0) => { const w = field(); put(w, 'me', 5, 4, { physical: 4, set: { ...rich, wet } }); has(w, 'me', ...kit); tileAt(w, at(6, 4)).fire = 3; const v = act(w, { type: 'walk', who: 'me', path: [at(6, 4)] }); return [who(w, 'me').health - who(v, 'me').health, who(v, 'me').tools.length]; };
  assert.deepEqual(burn([]), [30, 0]); assert.deepEqual(burn(['brandy']), [60, 0]); assert.deepEqual(burn(['brandy', 'oil', 'stone']), [90, 1]); assert.deepEqual(burn(['bottle']), [30, 1]); assert.deepEqual(burn(['brandy'], 3), [5, 1]);
});
test('a spark finds the bottle in somebody else\'s bag, and a bad fall finds it too', () => {
  const w = field(); put(w, 'nela', 5, 4, { mental: 3, kinetic: 2, skills: ['spark'], set: rich }); put(w, 'foe', 9, 4, { faction: 'red' }); has(w, 'foe', 'brandy'); ready(w);
  const v = act(w, { type: 'spark', who: 'nela', target: 'foe' }); assert.equal(who(v, 'foe').health, 40); assert.ok(tileAt(v, at(9, 4)).fire);
  put(w, 'bela', 8, 4, { set: rich }); tileAt(w, at(10, 4)).ground = 'wall'; const hit = act(w, { type: 'shove', who: 'bela', target: 'foe' }); assert.equal(who(hit, 'foe').tools.length, 0); assert.equal(tileAt(hit, at(9, 4)).spill, 'brandy');
});
test('a bottle holds whatever it was held into, and gives it back where it lands', () => {
  const w = field(); put(w, 'me', 5, 4, { set: rich }); has(w, 'me', 'bottle'); const cask = makeThing(w, 'oil-cask', at(6, 4)).id, powder = makeThing(w, 'powder-cask', at(4, 4)).id, vat = makeThing(w, 'vat', at(5, 5)).id;
  const filled = (target: string) => act(w, { type: 'tool', who: 'me', tool: 'bottle', target }); assert.deepEqual([cask, powder, vat].map((t) => who(filled(t), 'me').tools[0].holds), ['oil', 'powder', 'brew']);
  const throwIt = (v: World) => act(act(v, { type: 'take-out', who: 'me', slot: 0 }), { type: 'throw', who: 'me', to: at(9, 4) });
  assert.equal(tileAt(throwIt(filled(cask)), at(9, 4)).spill, 'oil'); assert.equal(tileAt(throwIt(filled(powder)), at(9, 4)).spill, 'powder');
  tileAt(w, at(9, 4)).fire = 2; put(w, 'foe', 9, 4, { faction: 'red' }); assert.ok(who(throwIt(filled(cask)), 'foe').health < 80, 'oil into a fire');
});
test('flour in the air waits for a spark, and a goose does not wait for anything', () => {
  const w = field(); put(w, 'me', 5, 4, { mental: 3, kinetic: 2, skills: ['spark'], set: rich }); put(w, 'foe', 9, 4, { faction: 'red' }); has(w, 'me', 'flour', 'goose'); ready(w);
  const white = act(act(w, { type: 'take-out', who: 'me', slot: 0 }), { type: 'throw', who: 'me', to: at(9, 4) }); assert.ok(tileAt(white, at(9, 4)).flour && tileAt(white, at(9, 4)).smoke);
  for (const t of white.tiles) t.smoke = 0; const boom = act(white, { type: 'spark', who: 'me', target: '9,4' }); assert.ok(who(boom, 'foe').health < 60);
  const honk = act(act(w, { type: 'take-out', who: 'me', slot: 1 }), { type: 'throw', who: 'me', to: at(9, 4) }); assert.ok(who(honk, 'foe').concentration < who(w, 'foe').concentration); assert.ok(worldTurn(w, fixed()).record.some((e) => /bag/.test(e.text ?? '')));
});
test('neutral soldiers can be made to drink, eat or play, and hostile ones cannot', () => {
  const w = field(); w.feuds = []; put(w, 'marin', 5, 4, { set: rich }); put(w, 'guard', 6, 4, { faction: 'red' }); has(w, 'marin', 'cards', 'brandy'); ready(w);
  assert.equal(who(act(w, { type: 'tool', who: 'marin', tool: 'cards', target: 'guard' }), 'guard').concentration, 0); assert.ok(who(act(w, { type: 'tool', who: 'marin', tool: 'bottle', target: 'guard' }), 'guard').concentration <= 5);
  w.feuds = ['red-team']; assert.equal(who(act(w, { type: 'tool', who: 'marin', tool: 'cards', target: 'guard' }), 'guard').concentration, who(w, 'guard').concentration);
});
test('weapons change places between hand and bag, keep their bolt, and need a quiver for the next one', () => {
  const w = field(); put(w, 'orel', 5, 4, { weapon: 'crossbow', set: rich }); put(w, 'foe', 10, 4, { faction: 'red' }); has(w, 'orel', 'dagger'); ready(w);
  const shot = act(w, { type: 'attack', who: 'orel', target: 'foe' }); assert.equal(objection(shot, { type: 'reload', who: 'orel' }), 'has no bolts');
  const knife = act(shot, { type: 'take-out', who: 'orel', slot: 0 }); assert.equal(who(knife, 'orel').weapon!.kind, 'dagger'); assert.equal(knife.people[0].tools[0].weapon!.unloaded, 1);
  has(shot, 'orel', 'quiver'); assert.equal(objection(shot, { type: 'reload', who: 'orel' }), null); assert.equal(who(act(knife, { type: 'stow', who: 'orel' }), 'orel').weapon, null);
});
test('things can be handed over, pocketed, cut loose and smothered', () => {
  const w = field(); put(w, 'nela', 5, 4, { weapon: 'dagger', set: rich }); put(w, 'orel', 5, 5, { set: rich }); has(w, 'nela', 'goose', 'blanket'); assert.equal(who(act(w, { type: 'give', who: 'nela', slot: slot(w, 'nela', 'goose'), target: 'orel' }), 'orel').tools[0].kind, 'goose');
  const s = makeThing(w, 'stone', at(5, 4)).id; assert.equal(who(act(act(w, { type: 'pick-up', who: 'nela', item: s }), { type: 'stow', who: 'nela' }), 'nela').tools.at(-1)!.kind, 'stone');
  Object.assign(tileAt(w, at(6, 4)), { fire: 3, slick: true }); assert.equal(tileAt(act(w, { type: 'tool', who: 'nela', tool: 'blanket', target: '6,4' }), at(6, 4)).fire, 0);
  put(w, 'foe', 4, 4, { faction: 'red' }); has(w, 'foe', 'brandy'); const cut = act(w, { type: 'tool', who: 'nela', tool: 'dagger', target: 'foe' }); assert.equal(who(cut, 'nela').tools.at(-1)!.holds, 'brandy');
});
test('everybody on the list has skills that exist', () => { for (const c of COMPANY) for (const k of c.skills) assert.ok((Object.keys(SKILLS) as SkillId[]).includes(k)); });

test('of two bottles, the one that was chosen is used', () => {
  for (const [slot, left] of [[0, 'oil'], [1, 'brandy']] as const) {
    const w = MISSIONS.yard.make([{ id: 'orel', kit: ['brandy', 'oil'] }]), p = w.people.find((q) => q.id === 'orel')!; assert.deepEqual(p.tools.map((t) => t.holds), ['brandy', 'oil']);
    const r = resolve(w, { type: 'tool', who: 'orel', tool: 'bottle', target: `${p.x - 1},${p.y}`, slot }, fixed()); assert.ok(r.ok);
    const held = r.world.people.find((q) => q.id === 'orel')!.tools.map((t) => t.holds).filter(Boolean); assert.deepEqual(held, [left]);
  }
});
test('in the camp everybody is there, in line or by the fire', () => {
  for (let n = 0; n <= 5; n++) { const w = MISSIONS.camp.make(teamOf(n)); assert.equal(w.people.length, 5); assert.equal(w.people.filter((p) => !p.low).length, n); assert.equal(new Set(w.people.map((p) => `${p.x},${p.y}`)).size, 5); }
});
test('in the yard, only the crossbowman on the platform can see where the company starts', () => {
  const w = MISSIONS.yard.make(teamOf(5)), team = w.people.filter((p) => p.faction === 'team'), eyes = (p: typeof team[0]) => w.people.filter((q) => q.faction !== 'team' && seesPerson(w, q, p)).map((q) => q.id);
  assert.deepEqual(team.map(eyes), [['feri'], ['feri'], ['feri'], [], []]);
});
test('nobody bandages themselves twice', () => {
  const w = field(); put(w, 'guard', 5, 4, { faction: 'red', set: { health: 30, stamina: 500, concentration: 500 } }); assert.equal(decide(w, 'guard', freshMemory())?.type, 'tend');
  who(w, 'guard').tended = true; assert.notEqual(decide(w, 'guard', freshMemory())?.type, 'tend');
});

test('whoever speaks in the text of a mission comes along', () => {
  for (const m of Object.values(MISSIONS)) {
    const told = `${m.opening} ${m.briefing}`, speak = COMPANY.map((c) => c.id).filter((id) => told.includes(COMPANY.find((c) => c.id === id)!.name.split(' ')[0]));
    if (m.cast) { assert.ok(speak.every((id) => m.cast!.some((q) => q.id === id)), `${m.id}: ${speak}`); continue; }
    assert.deepEqual([...(m.named ?? [])].sort(), speak.sort(), m.id); if (!m.named) continue;
    assert.ok(m.named.length <= m.team.min, m.id); const all = withNamed(['iva'], m.named); assert.ok(all.includes('iva') && m.named.every((id) => all.includes(id))); assert.equal(new Set(all).size, all.length);
    const usual = usualFor(m.team.min, m.named); assert.equal(usual.length, m.team.min); assert.ok(m.named.every((id) => usual.some((q) => q.id === id)));
  }
});
