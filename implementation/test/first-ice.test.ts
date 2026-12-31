// SPOILERS. The river in winter: what carries, what slides, who can be saved, and that the crossing can be done.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Action, World } from '../src/rules/types.ts';
import { able, flat, key, line, makeThing, onIce, person, reachable, tileAt } from '../src/rules/world.ts';
import { forecast, objection, resolve, stepsOf } from '../src/rules/actions.ts';
import { loadAt } from '../src/rules/react.ts';
import { beginTurn, worldTurn } from '../src/rules/turns.ts';
import { restOfRound } from '../src/rules/play.ts';
import type { Party } from '../src/maps/company.ts';
import { firstIce, mainCurrent, sideCurrent, westBank } from '../src/maps/first-ice.ts';
import { act, field, fixed, put, ready, who } from './helpers.ts';

const at = (x: number, y: number) => ({ x, y });
/** A frozen pond, as thick as asked. */
function pond(ice = 5, width = 26, height = 9) {
  const w = field(width, height); w.breakup = { from: 99, row: 0, step: 4 };
  for (const t of w.tiles) { t.ground = 'ice'; t.ice = ice; }
  return w;
}
const T = (w: World, x: number, y: number) => tileAt(w, at(x, y));
const mover = (w: World, id: string, x: number, y: number, set = {}) => put(w, id, x, y, { physical: 4, mental: 2, kinetic: 2, skills: ['hurl', 'pull', 'weighted-blow', 'read'], set: { stamina: 400, concentration: 400, ...set } });

test('standing weighs two, lying one, and every step is remembered', () => {
  const w = pond(3); mover(w, 'me', 5, 4);
  assert.equal(loadAt(w, at(5, 4)), 2);
  const walked = act(w, { type: 'walk', who: 'me', path: [at(6, 4), at(7, 4)] }); assert.equal(T(walked, 6, 4).ice, 3);
  for (const t of w.tiles) t.ice = 2;
  const crept = act(act(w, { type: 'stance', who: 'me' }), { type: 'crawl', who: 'me', path: [at(6, 4), at(7, 4)] }); assert.equal(T(crept, 6, 4).ice, 2);
  const cracked = act(w, { type: 'walk', who: 'me', path: [at(6, 4)] }); assert.equal(T(cracked, 6, 4).ice, 1); assert.equal(who(cracked, 'me').inWater, 0);
  assert.ok(who(worldTurn(cracked, fixed()).world, 'me').inWater, 'whoever stays on cracked ice falls in');
  assert.ok(who(act(cracked, { type: 'walk', who: 'me', path: [at(5, 4), at(6, 4)] }), 'me').inWater, 'nobody crosses it twice');
});
test('both moved: whoever pulls on ice slides too, unless there is something to hold on to', () => {
  const w = pond(); mover(w, 'me', 5, 4); put(w, 'friend', 12, 4);
  const a = act(w, { type: 'pull', who: 'me', target: 'friend' }); assert.ok(who(a, 'me').x > 5); assert.ok(who(a, 'friend').x < 10);
  makeThing(w, 'pile', at(4, 3));
  const b = act(w, { type: 'pull', who: 'me', target: 'friend' }); assert.equal(who(b, 'me').x, 5);
});
test('a person who slides crosses ice that would not carry them', () => {
  const w = pond(); mover(w, 'me', 4, 4); makeThing(w, 'pile', at(3, 3)); put(w, 'friend', 11, 4); for (const x of [7, 8, 9]) for (let y = 0; y < 9; y++) T(w, x, y).ice = 1;
  assert.ok(who(act(w, { type: 'walk', who: 'friend', path: [at(10, 4), at(9, 4)] }), 'friend').inWater);
  assert.ok(who(act(w, { type: 'pull', who: 'me', target: 'friend' }), 'friend').inWater, 'standing, they do not slide far enough');
  who(w, 'friend').low = true;
  const saved = act(w, { type: 'pull', who: 'me', target: 'friend' }); assert.equal(who(saved, 'friend').inWater, 0); assert.ok(who(saved, 'friend').x < 7); assert.equal(T(saved, 8, 4).ice, 1);
});
test('somebody in the water can be pulled out from afar, by hand, or climb out where the edge holds', () => {
  const w = pond(4); mover(w, 'me', 5, 4); makeThing(w, 'pile', at(4, 4)); const f = put(w, 'friend', 9, 4, { set: { inWater: 3, low: true } }); Object.assign(T(w, 9, 4), { ground: 'water', ice: 0 });
  const far = act(w, { type: 'pull', who: 'me', target: 'friend' }); assert.equal(who(far, 'friend').inWater, 0); assert.ok(onIce(far, who(far, 'friend')));
  Object.assign(who(w, 'me'), { x: 8, y: 4 }); const near = act(w, { type: 'handle', who: 'me', target: 'friend' }); assert.equal(who(near, 'friend').inWater, 0);
  const out = act(w, { type: 'jump', who: 'friend', to: at(10, 4) }); assert.equal(who(out, 'friend').x, 10); assert.equal(who(out, 'friend').inWater, 0);
  let v = w; for (let i = 0; i < 3; i++) v = worldTurn(v, fixed()).world; assert.equal(who(v, 'friend').condition, 'dead'); assert.equal(f.condition, 'able');
});
test('a forecast warns about the water, but not about what lies under the snow', () => {
  const w = pond(1); mover(w, 'me', 5, 4); T(w, 5, 4).ice = 5;
  const walk: Action = { type: 'walk', who: 'me', path: [at(6, 4)] }, f = forecast(ready(w), walk); assert.ok(f.ok && f.people.some((p) => p.water));
  T(w, 6, 4).snow = true; const g = forecast(w, walk); assert.ok(g.ok && !g.people.some((p) => p.water) && g.notes.some((n) => /snow/.test(n)));
  const read = act(w, { type: 'read', who: 'me', target: '6,4' }); assert.ok(!T(read, 6, 4).snow);
  T(w, 6, 4).snow = true; const blown = act(w, { type: 'gust', who: 'me', at: at(6, 4), dir: 0 }); assert.ok(!T(blown, 6, 4).snow);
});
test('the ice goes out row by row, and the next rows can be seen beforehand', () => {
  let w = firstIce(); w.people = w.people.filter((p) => p.faction === 'team');
  for (let r = 1; r <= 15; r++) w = worldTurn(w, fixed()).world;
  assert.equal(w.breakup!.row, 3); assert.equal(T(w, 50, 2).ground, 'water'); assert.ok(T(w, 50, 5).ground === 'ice' && T(w, 50, 5).ice <= 2);
  for (let r = 16; r <= 32; r++) w = worldTurn(w, fixed()).world; assert.ok(!w.tiles.some((t) => t.ground === 'ice'));
});

/** A crossing, played with a few simple habits. `lane` is the row the sledge keeps to. */
export function crossing(lane: (x: number, round: number) => number, party?: Party) {
  const v = fixed(); let w = beginTurn(firstIce(party), 'team', v).world; const story: string[] = [];
  const p = (id: string) => person(w, id)!, sledge = () => w.things.find((t) => t.kind === 'sledge');
  const act = (a: Action) => { if (objection(w, a)) return false; const f = forecast(w, a); if (f.ok && f.people.some((o) => o.water)) return false; const r = resolve(w, a, v); if (!r.ok) return false; w = r.world; story.push(...r.record.flatMap((e) => (e.text ? [`${w.round} ${e.text}`] : []))); return true; };
  /** Only over ice that holds. */
  const go = (id: string, x: number, y: number) => {
    for (let n = 0; n < 4 && able(p(id)) && !p(id).inWater && (p(id).x !== x || p(id).y !== y); n++) {
      if (onIce(w, p(id)) && tileAt(w, p(id)).ice < 3) return false;
      if (p(id).low) act({ type: 'stance', who: id });
      const r = [...reachable(w, p(id), 40, (q) => onIce(w, q) && tileAt(w, q).ice < 3).values()].sort((a, b) => flat(a.at, { x, y }) - flat(b.at, { x, y }) || a.steps - b.steps)[0];
      if (!r?.path.length) return false;
      if (!act({ type: 'walk', who: id, path: r.path.slice(0, stepsOf(p(id), 'walk')) }) && !act({ type: 'walk', who: id, path: r.path.slice(0, 3) })) return false;
    }
    return p(id).x === x && p(id).y === y;
  };
  return { get w() { return w; }, p, sledge, act, go, story, lane,
    end() { const g = restOfRound(w, v); for (let s = g.next(); ; s = g.next()) { if (s.done) { w = s.value; break; } story.push(...s.value.record.flatMap((e) => (e.text ? [`${w.round} ${e.text}`] : []))); } } };
}
test('the map: two currents without a bridge of thick ice, and a river that is wide', () => {
  const w = firstIce(), far = reachable(w, { ...person(w, 'bela')!, faction: 'team' }, 200, (q) => onIce(w, q) && tileAt(w, q).ice < 3);
  assert.ok(![...far.values()].some((r) => r.at.x < mainCurrent(r.at.y) - 4), 'nobody just walks across'); assert.ok(w.width * w.height > 4000); assert.ok(line(at(0, 15), at(90, 15)).length === 90);
  assert.ok(westBank(15) < sideCurrent(15) && key(at(1, 2)) === '1,2');
});
type Crossing = ReturnType<typeof crossing>;
/** The sledge goes west in slides of six or three tiles, and never rests on ice that does not carry it. */
function slides(g: Crossing, to: number): number[] {
  const s = g.sledge()!, holds = (x: number) => !onIce(g.w, at(x, s.y)) || tileAt(g.w, at(x, s.y)).ice >= 4 || tileAt(g.w, at(x, s.y)).ice === 3, free = (x: number, n: number) => { for (let i = 1; i <= n; i++) if (g.w.things.some((t) => t.blocks && t !== s && t.x === x - i && t.y === s.y)) return false; return true; };
  const seen = new Map<number, number[]>([[s.x, []]]), edge = [s.x];
  for (const x of edge) { if (x <= to) return seen.get(x)!; for (const n of [6, 3]) if (x - n >= 0 && !seen.has(x - n) && holds(x - n) && free(x, n)) { seen.set(x - n, [...seen.get(x)!, n]); edge.push(x - n); } }
  return [];
}
/** Whoever pushes on ice slides back. So look behind you first. */
const steady = (g: Crossing, id: string) => { const p = g.p(id); return p.low || !onIce(g.w, p) || [1, 2].every((n) => !onIce(g.w, at(p.x + n, p.y)) || tileAt(g.w, at(p.x + n, p.y)).ice >= 3); };
/** Follow the sledge: on foot where it holds, on the belly where it does not. */
function follow(g: Crossing, id: string, x: number, y: number) {
  // Nobody stops where it is thin.
  const thinHere = () => onIce(g.w, g.p(id)) && tileAt(g.w, g.p(id)).ice < 3;
  for (let n = 0; n < 6 && able(g.p(id)) && !g.p(id).inWater && (g.p(id).x > x || thinHere()); n++) {
    const p = g.p(id), row = [1, 2, 3, 4, 5, 6].map((i) => at(p.x - i, p.y)), thin = row.findIndex((q) => onIce(g.w, q) && tileAt(g.w, q).ice < 3);
    // Everybody has a row of their own, because nobody crosses the same thin ice twice.
    if (thin === 0 && !p.low && p.y !== y && !thinHere()) { if (!g.go(id, p.x, y) && !g.go(id, p.x + 1, y)) return; continue; }
    if (thin === 0 || p.low && (thinHere() || row.slice(0, 2).some((q) => onIce(g.w, q) && tileAt(g.w, q).ice < 3))) { const breath = Math.min(p.stamina, 100 - p.spent); if (!p.low && (breath < 45 || !g.act({ type: 'stance', who: id }))) return; if (!g.act({ type: 'crawl', who: id, path: row.slice(0, 3) })) return; continue; }
    if (p.low) { if (!g.act({ type: 'stance', who: id })) return; continue; }
    const far = Math.min(p.x - x, thin < 0 ? 6 : thin); if (far <= 0) return;
    const path = row.slice(0, far);
    if (!g.act({ type: 'walk', who: id, path }) && !g.go(id, p.x - Math.min(3, far), p.y + (p.y < 25 ? 1 : -1))) return;
  }
}
export function drive(g: Crossing, rows: Record<string, number>, rounds: number, log = false) {
  const others = Object.keys(rows);
  while (g.w.status === 'playing' && g.w.round <= rounds) {
    for (let k = 0; k < 12; k++) {
      const s = g.sledge(); if (!s || s.x <= 5) break;
      const plan = slides(g, 5)[0]; if (!plan) break;
      let did = false;
      for (const id of others) { const p = g.p(id); if (did || !able(p) || p.inWater) continue;
        if (plan === 6 && p.x === s.x + 1 && Math.abs(p.y - s.y) === 0 && steady(g, id)) did = g.act({ type: 'shove', who: id, target: s.id });
        else if (plan === 3 && steady(g, id)) did = g.act({ type: 'nudge', who: id, target: s.id, dir: 4 }); }
      if (!did && plan === 6) for (const id of others) if (!did && able(g.p(id)) && !g.p(id).inWater && g.p(id).stamina >= 24 && flat(g.p(id), s) <= 9 && g.p(id).x > s.x) did = g.go(id, s.x + 1, s.y);
      const mid = at(s.x - 3, s.y);
      if (!did && plan === 6 && (!onIce(g.w, mid) || tileAt(g.w, mid).ice > 3)) for (const id of others) if (!did && able(g.p(id)) && !g.p(id).inWater && steady(g, id)) did = g.act({ type: 'nudge', who: id, target: s.id, dir: 4 });
      if (!did) for (const id of others) if (!did && able(g.p(id)) && g.p(id).stamina >= 30 && g.p(id).x > s.x + 4) { const was = g.p(id).x; follow(g, id, s.x + 3, rows[id]); did = g.p(id).x < was; }
      if (!did) break;
    }
    const s = g.sledge();
    for (const id of others) if (able(g.p(id))) follow(g, id, s && s.x > 10 ? s.x + 2 : 3, rows[id]);
    if (log) console.log(`end of ${g.w.round}: sledge ${s?.x},${s?.y} | ${others.map((id) => `${id} ${g.p(id).x},${g.p(id).y} s${g.p(id).stamina} h${g.p(id).health}${g.p(id).low ? ' low' : ''}${g.p(id).inWater ? ' WATER' : ''}`).join(' | ')} | row ${g.w.breakup!.row}`);
    if (g.w.status === 'playing') g.end();
  }
}
test('the crossing: three people and a sledge can do it on the old road, without anybody getting wet', () => {
  const g = crossing(() => 16); drive(g, { nela: 15, orel: 17, bela: 14 }, 24, !!process.env.SHOW);
  assert.equal(g.w.status, 'won', g.story.slice(-8).join('\n')); assert.ok(g.w.round <= 20); assert.ok(g.w.people.filter((p) => p.faction === 'team').every(able)); assert.ok(!g.story.some((l) => /goes into the river/.test(l)));
});
test('whoever stays on the ice is lost with it', () => {
  const g = crossing(() => 16); while (g.w.status === 'playing' && g.w.round < 40) g.end(); assert.equal(g.w.status, 'lost');
});
test('whoever pushes off from something solid flies', () => {
  const w = pond(); mover(w, 'me', 5, 4); const b = makeThing(w, 'barge', at(4, 4));
  assert.equal(who(act(w, { type: 'shove', who: 'me', target: b.id }), 'me').x, 9);
});
test('a sledge can be walked along on its rope, slowly and exactly', () => {
  const w = pond(); mover(w, 'me', 5, 4); const s = makeThing(w, 'sledge', at(6, 4)).id;
  let v = act(w, { type: 'handle', who: 'me', target: s }); assert.equal(stepsOf(who(v, 'me'), 'walk'), 3);
  v = act(v, { type: 'walk', who: 'me', path: [at(4, 4), at(3, 4), at(2, 4)] }); assert.equal(v.things.find((t) => t.id === s)!.x, 3);
  assert.equal(who(act(v, { type: 'drop', who: 'me' }), 'me').tows, null);
});
test('whoever lies on the sledge stays on it when somebody pushes them', () => {
  const w = pond(); mover(w, 'me', 9, 4); put(w, 'ill', 8, 4, { faction: 'folk', set: { condition: 'down', stable: true, health: 0, low: true } }); const s = makeThing(w, 'sledge', at(8, 4), { rider: 'ill' }).id;
  const v = act(w, { type: 'shove', who: 'me', target: 'ill' }), after = v.things.find((t) => t.id === s)!; assert.equal(after.x, 2); assert.equal(who(v, 'ill').x, 2); assert.equal(after.rider, 'ill');
});
test('what somebody lets go of in open water is gone', () => {
  const w = pond(4); mover(w, 'me', 5, 4, { weapon: { kind: 'blade' } }); Object.assign(T(w, 6, 4), { ground: 'water', ice: 0 });
  const f = put(w, 'foe', 6, 4, { faction: 'red', weapon: 'blade', set: { inWater: 2, low: true, health: 1 } }), c = makeThing(w, 'crate', at(6, 4)); c.holder = 'foe'; f.holding = c.id;
  const r = act(ready(w), { type: 'attack', who: 'me', target: 'foe' }); assert.equal(who(r, 'foe').condition, 'down'); assert.deepEqual(r.things.filter((t) => t.x === 6 && t.y === 4), []);
});
