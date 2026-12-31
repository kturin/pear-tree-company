// Things act on things: fire, water, straw, oil and houses, without anybody's help.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { World } from '../src/rules/types.ts';
import { BURN } from '../src/rules/data.ts';
import { DIRS, isWall, makeThing, tileAt } from '../src/rules/world.ts';
import { beginTurn, chance, worldTurn } from '../src/rules/turns.ts';
import { restOfRound } from '../src/rules/play.ts';
import { resolve } from '../src/rules/actions.ts';
import { tannersYard } from '../src/maps/tanners-yard.ts';
import { act, field, fixed, put, ready, who } from './helpers.ts';

const at = (x: number, y: number) => ({ x, y });
const turns = (w: World, n: number) => { for (let i = 0; i < n; i++) w = worldTurn(w, fixed()).world; return w; };
const get = (w: World, id: string) => w.things.find((t) => t.id === id);
const rich = { stamina: 500, concentration: 110 };
/** A field with one straw house, five by four. */
function village(made: 'straw' | 'timber' | 'stone' = 'straw') {
  const w = field(26, 12);
  w.houses.push({ sprite: 'house-2', x: 10, y: 3, w: 5, h: 4, made, smoulders: false, wet: 0, fire: 0, fallen: false });
  for (let y = 3; y < 7; y++) for (let x = 10; x < 15; x++) tileAt(w, at(x, y)).ground = 'wall';
  return w;
}

test('stupid-question: sparking a stone or a wall is allowed, costs the usual and changes nothing', () => {
  const w = field(); put(w, 'nela', 5, 4, { mental: 3, kinetic: 2, skills: ['spark'], set: rich });
  const s = makeThing(w, 'stone', at(8, 4)); tileAt(w, at(8, 5)).ground = 'wall';
  ready(w);
  for (const target of [s.id, '8,5']) {
    const r = resolve(w, { type: 'spark', who: 'nela', target }, fixed());
    assert.ok(r.ok && r.record.some((e) => e.text));
    if (!r.ok) return;
    assert.equal(who(r.world, 'nela').stamina, 495); assert.equal(who(r.world, 'nela').concentration, 55);
    assert.deepEqual(turns(r.world, 2).things, w.things); assert.ok(!turns(r.world, 2).tiles.some((t) => t.fire || t.smoulders));
  }
});
test('oil-takes-a-moment: smoulder, burn, spread, with a turn after each step', () => {
  const w = field(); put(w, 'nela', 5, 4, { mental: 3, kinetic: 2, skills: ['spark'], set: rich }); put(w, 'foe', 9, 5, { faction: 'red' });
  const oil = makeThing(w, 'oil-cask', at(8, 4)).id, hay = makeThing(w, 'hay', at(9, 4)).id;
  const a = act(ready(w), { type: 'spark', who: 'nela', target: oil }), b = turns(a, 1), c = turns(b, 1);
  assert.ok(get(a, oil)!.smoulders && !get(a, oil)!.burning);
  assert.ok(get(b, oil)!.burning && !get(b, hay)!.burning);
  assert.ok(get(c, hay)!.burning); assert.equal(who(b, 'foe').health, 100);
});
test('puddle-against-fire: a broken barrel puts a fire out and keeps it out', () => {
  const w = field(); put(w, 'bela', 7, 6, { physical: 4, kinetic: 2, skills: ['weighted-blow'], set: rich });
  const hays = [6, 7, 8].map((x) => makeThing(w, 'hay', at(x, 4)).id), barrel = makeThing(w, 'water-barrel', at(7, 5)).id;
  get(w, hays[0])!.burning = true;
  const wet = act(ready(w), { type: 'weighted-blow', who: 'bela', target: barrel }), later = turns(wet, 3);
  assert.ok(!get(wet, barrel));
  for (const v of [wet, later]) for (const h of hays) assert.ok(!get(v, h)!.burning);
});
test('burning-barn: a fence carries the fire to the house, the roof falls in, and the keg behind it goes off', () => {
  const w = village();
  for (let x = 7; x < 10; x++) makeThing(w, 'fence', at(x, 5));
  makeThing(w, 'cart', at(6, 5), { burning: true });
  const keg = makeThing(w, 'powder-cask', at(15, 5)).id;
  const seen: string[] = []; let v = w;
  for (let n = 1; n < 12 && !v.houses[0].fallen; n++) {
    const r = worldTurn(v, fixed()); v = r.world;
    if (v.houses[0].fire === BURN.house) seen.push(`house ${n}`);
    if (get(v, keg)?.burning) seen.push(`keg ${n}`);
    if (r.record.some((e) => e.t === 'blast')) seen.push(`blast ${n}`);
    if (v.houses[0].fallen) seen.push(`fallen ${n}`);
  }
  assert.deepEqual(seen, ['house 4', 'keg 5', 'blast 6', 'fallen 7']);
  assert.ok(!isWall(v, at(12, 4))); assert.ok(v.things.some((t) => t.kind === 'ruin'));
});
test('a burned house can be walked through, and one of stone does not burn', () => {
  const w = village(); w.houses[0].fire = 1;
  let v = turns(w, 3);
  const seen = new Set(['12,2']), edge = [at(12, 2)];
  while (edge.length) { const p = edge.pop()!; for (const d of [0, 2, 4, 6]) { const q = at(p.x + DIRS[d].x, p.y + DIRS[d].y); if (q.x < 10 || q.x > 14 || q.y < 2 || q.y > 7 || seen.has(`${q.x},${q.y}`) || isWall(v, q) || v.things.some((t) => t.blocks && t.x === q.x && t.y === q.y)) continue; seen.add(`${q.x},${q.y}`); edge.push(q); } }
  assert.ok(seen.has('12,7'));
  const stone = village('stone'); makeThing(stone, 'hay', at(9, 4), { burning: true });
  v = turns(stone, 4); assert.ok(!v.houses[0].fire && !v.houses[0].fallen);
});
test('a spark starts a straw roof, but not a tiled one, and water stops it', () => {
  for (const made of ['straw', 'timber'] as const) {
    const w = village(made); put(w, 'nela', 7, 5, { mental: 3, kinetic: 2, skills: ['spark'], set: rich });
    const v = act(ready(w), { type: 'spark', who: 'nela', target: '10,5' });
    assert.equal(v.houses[0].smoulders, made === 'straw'); assert.equal(turns(v, 1).houses[0].fire > 0, made === 'straw');
  }
  const w = village(); w.houses[0].fire = 3; put(w, 'bela', 8, 7, { physical: 4, kinetic: 2, skills: ['weighted-blow'], set: rich });
  const barrel = makeThing(w, 'water-barrel', at(9, 6)).id;
  const v = act(ready(w), { type: 'weighted-blow', who: 'bela', target: barrel });
  assert.equal(v.houses[0].fire, 0); assert.ok(!turns(v, 5).houses[0].fallen);
});
test('on trial: water carries burning oil along', () => {
  const w = field(); put(w, 'bela', 6, 4, { physical: 4, kinetic: 2, skills: ['weighted-blow'], set: rich });
  Object.assign(tileAt(w, at(8, 4)), { fire: 3, slick: true });
  const barrel = makeThing(w, 'water-barrel', at(7, 4)).id, v = act(ready(w), { type: 'weighted-blow', who: 'bela', target: barrel });
  assert.ok(tileAt(v, at(7, 3)).fire && tileAt(v, at(8, 4)).fire); assert.ok(!turns(v, 4).tiles.some((t) => t.fire));
});
test('on trial: embers cross a gap of one tile and no more', () => {
  const w = field(); makeThing(w, 'hay', at(5, 4), { burning: true });
  const near = makeThing(w, 'hay', at(7, 4)).id, far = makeThing(w, 'hay', at(5, 7)).id;
  const v = turns(w, 1); assert.ok(get(v, near)!.smoulders); assert.ok(get(turns(v, 1), near)!.burning);
  assert.ok(!get(v, far)!.smoulders);
});
test('on trial: a loaded gun and a grenade do not like lying in a fire', () => {
  const w = field(); for (const x of [5, 12]) Object.assign(tileAt(w, at(x, 4)), { fire: 3 });
  makeThing(w, 'weapon', at(5, 4), { weapon: { kind: 'arquebus', unloaded: 0, jammed: false } }); makeThing(w, 'grenade', at(12, 4));
  const a = worldTurn(w, fixed()), b = worldTurn(a.world, fixed());
  assert.ok(a.record.some((e) => /goes off by itself/.test(e.text ?? ''))); assert.ok(!a.record.some((e) => e.t === 'blast')); assert.ok(b.record.some((e) => e.t === 'blast'));
});
test('every fire ends, even when the whole village is lit', () => {
  let w = tannersYard(); w.people = [];
  for (const h of w.houses) if (h.made !== 'stone') h.fire = 3;
  for (const t of w.things) if (t.wood && t.mass !== 'light') t.burning = true;
  w = turns(w, 25);
  assert.ok(!w.tiles.some((t) => t.fire || t.smoulders) && !w.things.some((t) => t.burning || t.smoulders) && !w.houses.some((h) => h.fire));
});
test('fire harms nobody in the turn in which it arrives', () => {
  const w = field(); put(w, 'foe', 6, 4, { faction: 'red' });
  Object.assign(tileAt(w, at(6, 4)), { spill: 'oil' }); makeThing(w, 'hay', at(5, 4), { burning: true });
  const a = turns(w, 1); assert.ok(tileAt(a, at(6, 4)).fire); assert.equal(who(a, 'foe').health, 100); assert.equal(who(turns(a, 1), 'foe').health, 70);
});
test('one grenade can end the fuse of another without an accident in the rules', () => {
  const w = field(); const fuse = () => ({ left: 1, owner: 'red' as const, litBy: 'x', litRound: 0 });
  makeThing(w, 'grenade', at(5, 4), { fuse: fuse() }); makeThing(w, 'grenade', at(6, 4), { fuse: fuse() }); makeThing(w, 'water-barrel', at(6, 5)); makeThing(w, 'grenade', at(7, 5), { fuse: fuse() });
  const r = beginTurn(w, 'red', fixed()); assert.ok(r.record.some((e) => e.t === 'blast')); assert.ok(!r.world.things.some((t) => t.kind === 'grenade' && t.fuse));
});
test('a falling roof draws a guard away from the yard, and they stay there for a turn', () => {
  const v = chance(1); let w = beginTurn(tannersYard(), 'team', v).world;
  for (const p of w.people) if (p.faction === 'team') Object.assign(p, { x: 1, y: 31 + w.people.indexOf(p), low: true });
  w.people = w.people.filter((p) => p.faction !== 'blue'); w.houses[4].fire = 1;
  for (let r = 0; r < 2; r++) { const g = restOfRound(w, v); for (let s = g.next(); ; s = g.next()) if (s.done) { w = s.value; break; } }
  assert.ok(w.people.some((p) => p.faction === 'red' && Math.hypot(p.x - p.post.x, p.y - p.post.y) > 4));
});
