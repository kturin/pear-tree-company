// GENERATED STUB: the sentences about people and places in this file were written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
import { castOff, idle } from './machines.ts';
import type { Action, Entry, FactionId, Person, Pos, Thing, Variation, World } from './types.ts';
import { BASIC, BLAST, BURN, CHOKE, COLD, CROWD, concentrationRegain, fullConcentration, fullStamina, staminaRegain } from './data.ts';
import { able, add, at, canStand, houseOf, inside, onIce, makeThing, outside, removeThing, same, shutAt, spread, DIRS, distance, flat, isOut, isWall, levelAt, looseAt, peopleAt, person, reachable, rises, thing, tileAt } from './world.ts';
import { notice, seesPlace } from './sight.ts';
import type { Ctx } from './react.ts';
import { context, overcharge, updateStatus } from './actions.ts';
import { breakIce, loadAt, scorch, collapse, die, drain, dropLoad, explodeThing, harm, heatAll, heatThing, getUp, goDown, heatTile, hitThing, leak, noise, say } from './react.ts';

/** Chance for real play. The same seed gives the same fight. */
export function chance(seed: number): Variation & { state(): number } {
  let s = seed >>> 0;
  const next = () => { // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { harm: () => Math.floor(next() * 41) - 20, tiles: () => Math.floor(next() * 3) - 1, state: () => s };
}

export type Change = { world: World; record: Entry[] };

/** Fuses of this side burn, then its people regain strength. */
export function beginTurn(world: World, f: FactionId, v: Variation): Change {
  const w = structuredClone(world);
  w.turn = f;
  const x = context(w, v, null, world);
  for (const t of w.things.filter((q) => q.fuse?.owner === f)) {
    // The blast before this one may have thrown it into a puddle, or set it off.
    if (!t.fuse || !w.things.includes(t)) continue;
    t.fuse.left--;
    if (t.fuse.left <= 0) { explodeThing(x, t); drain(x); }
  }
  // Whoever was knocked out misses this turn, or gets up now.
  const woken = new Set<string>();
  for (const p of w.people) if (p.faction === f && rises(p) && --p.out <= 0) { getUp(x, p, concentrationRegain(p)); woken.add(p.id); say(x, { t: 'note', kind: 'up', who: p.id, at: at(p), text: `${p.name} comes round.` }, p); }
  for (const p of w.people) {
    if (p.faction !== f || !able(p)) continue;
    if (w.round > 1 && !woken.has(p.id)) {
      p.stamina = Math.min(fullStamina(p), p.stamina + staminaRegain(p));
      p.concentration = Math.min(fullConcentration(p), p.concentration + concentrationRegain(p));
    }
    p.spent = 0; p.walked = 0; p.swinging = p.prepared?.kind === 'sweep'; p.prepared = null; p.sharedArmour = 0; p.handled = [];
  }
  notice(w);
  updateStatus(w);
  return { world: w, record: x.rec };
}

/** Fire spreads, smoke fades, and whoever is down comes closer to the end. */
export function worldTurn(world: World, v: Variation): Change {
  const w = structuredClone(world);
  w.turn = 'world';
  const x = context(w, v, null, world);
  const spots: Pos[] = [];
  w.tiles.forEach((t, i) => { if (t.fire) spots.push({ x: i % w.width, y: Math.floor(i / w.width) }); });
  for (const p of spots) {
    for (const q of peopleAt(w, p)) {
      scorch(x, q, 'fire');
    }
    for (const d of DIRS) {
      const q = add(p, d);
      if (!inside(w, q)) continue;
      x.queue.push(() => heatTile(x, q, 2));
      for (const t of w.things) if (!t.holder && !t.hangs && t.x === q.x && t.y === q.y) x.queue.push(() => heatThing(x, t, 2));
    }
  }
  // Casks that were already burning before this turn set off what is inside.
  const old = w.things.filter((q) => q.burning), roofs = w.houses.filter((h) => h.fire);
  const glowing = w.things.filter((t) => t.smoulders), straw = w.houses.filter((h) => h.smoulders);
  // Whatever lies in the fire gets the heat of its own tile too.
  for (const p of spots) for (const t of looseAt(w, p)) x.queue.push(() => heatThing(x, t, 2));
  for (const t of old) {
    if (t.kind === 'powder-cask') { x.queue.unshift(() => heatThing(x, t, 1, true)); heatThing(x, t, 3); continue; }
    // A burning rope or pin holds nothing.
    if (t.kind === 'crane') x.queue.push(() => dropLoad(x, t.id));
    for (const d of DIRS) { const q = add(t, d); if (inside(w, q)) x.queue.push(() => { heatTile(x, q, 2); for (const o of looseAt(w, q)) heatThing(x, o, 2); }); }
    if (t.kind === 'hay') embers(x, [t]);
    if (t.toughness === null) { if (--t.fuel <= 0) { t.burning = false; if (t.kind === 'tree') { t.burnt = true; t.wood = false; t.cover = 'low'; } } } else { hitThing(x, t, BURN.thing); x.queue.push(() => heatAll(x, at(t), 2)); }
  }
  // What only smouldered so far breaks into flames now. It spreads from the next turn on.
  for (const t of glowing) if (t.smoulders) x.queue.push(() => heatThing(x, t, 2));
  for (const h of straw) x.queue.push(() => { if (h.smoulders) heatTile(x, h, 2); });
  for (const h of roofs) {
    const ring: Pos[] = [];
    for (let y = h.y - 1; y <= h.y + h.h; y++) for (let q = h.x - 1; q <= h.x + h.w; q++) if ((q < h.x || q >= h.x + h.w || y < h.y || y >= h.y + h.h) && inside(w, { x: q, y })) ring.push({ x: q, y });
    for (const q of ring) x.queue.push(() => { heatTile(x, q, 2); for (const t of looseAt(w, q)) heatThing(x, t, 2); });
    if (h.made === 'straw') embers(x, ring.map((q) => ({ x: Math.max(h.x, Math.min(h.x + h.w - 1, q.x)), y: Math.max(h.y, Math.min(h.y + h.h - 1, q.y)) })));
    x.queue.push(() => { if (h.fire && --h.fire === 0) collapse(x, h); });
  }
  w.tiles.forEach((t, i) => { if (t.smoulders) x.queue.push(() => heatTile(x, { x: i % w.width, y: Math.floor(i / w.width) }, 2, true)); });
  for (const t of w.things) if (t.leaks && !t.holder) leak(x, t, t);
  // Burning hay smokes. Whoever wants to stay unseen may like that.
  for (const t of w.things) if (t.burning && t.kind === 'hay') for (const d of [{ x: 0, y: 0 }, ...DIRS]) if (!isWall(w, add(t, d))) tileAt(w, add(t, d)).smoke = 3;
  mishaps(x);
  castOff(x);
  idle(x);
  relieve(x);
  river(x);
  press(x);
  crush(x);
  drain(x);
  indoors(x);
  for (const t of w.tiles) {
    if (t.fire) { t.fire--; if (t.ground === 'wood') t.toughness -= 30; if (!t.fire) t.slick = false; }
    if (t.smoke) t.smoke--;
    if (t.flour) t.flour--;
    if (t.wet) t.wet--;
  }
  // A fire dries what is beside it.
  for (const p of spots) for (const d of DIRS) { const q = add(p, d); if (inside(w, q) && tileAt(w, q).wet > 1) tileAt(w, q).wet = 1; }
  for (const t of w.things) if (t.dries && --t.dries === 0) t.wet = false;
  for (const h of w.houses) if (h.wet) h.wet--;
  // A goose does not travel quietly.
  for (const p of w.people) if (able(p) && p.tools.some((t) => t.kind === 'goose')) { say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name}'s bag ${['honks', 'hisses', 'honks twice', 'complains', 'has seen something, and says so'][w.round % 5]}.` }, p); noise(x, p, 2); }
  for (const p of w.people) if (p.wet && !p.inWell) p.wet--;
  // Planks that burn through take down whoever stands on them.
  w.tiles.forEach((t, i) => {
    if (t.ground !== 'wood' || t.toughness > 0) return;
    const p = { x: i % w.width, y: Math.floor(i / w.width) };
    const flatFloor = !t.height;
    t.ground = 'dirt'; t.height = 0; t.fire = 0; if (flatFloor) { t.ash = true; return; }
    say(x, { t: 'break', at: p, kind: 'planks', text: 'The burnt planks give way.' }, p);
    for (const q of peopleAt(w, p)) harm(x, q, 30, 'fall');
  });
  for (const p of w.people) {
    if (p.condition !== 'down' || p.stable) continue;
    p.roundsLeft--;
    if (p.roundsLeft <= 0) die(x, p);
  }
  w.round++;
  for (const p of w.people) { if (p.bound && p.bound.until < w.round) p.bound = null; if (p.panic && p.panic.until < w.round) p.panic = null; }
  w.factsThisRound = [];
  notice(w);
  updateStatus(w);
  return { world: w, record: x.rec };
}

/** Things that were going to happen anyway. */
/** Whoever was called by the noise arrives, on foot and out of breath, as close to the end of the road as there is room. */
function relieve(x: Ctx) {
  const w = x.w, r = w.relief; if (!r || r.heard === null || !r.people.length || w.round < r.heard + r.wait) return;
  for (const p of r.people) {
    const spot = [...reachable(w, p, 6).values()].map((q) => q.at).find((q) => canStand(w, q)) ?? at(p);
    w.people.push({ ...p, x: spot.x, y: spot.y });
  }
  r.people = []; x.rec.push({ t: 'note', kind: 'bell-relief', at: { x: 0, y: 0 }, text: r.text });
}
function mishaps(x: Ctx) {
  for (const f of x.w.falls) if (f.round === x.w.round && !f.fire) for (const p of f.places) for (const t of looseAt(x.w, p)) if (t.toughness !== null) { x.rec.push({ t: 'note', at: at(p), kind: 'creak', text: f.text }); hitThing(x, t, 1000); }
}
/** What happens whether anybody is ready or not. */
function press(x: Ctx) {
  const w = x.w, c = w.clock; if (!c || c.over || w.status !== 'playing') return;
  const q = c.kind === 'patient' ? person(w, w.patient ?? '') : undefined; if (c.kind === 'patient' && (!q || q.condition === 'dead')) return;
  const s = c.steps.find((o) => o.round === w.round);
  if (s) { x.rec.push({ t: 'note', kind: `clock:${s.cue}`, ...(q ? { who: q.id, at: at(q) } : {}), text: s.text }); if (s.scar) w.scars.push(s.scar); }
  if (!c.end || w.round < c.end) return;
  c.over = true; x.rec.push({ t: 'note', kind: 'clock:over', ...(q ? { who: q.id, at: at(q) } : {}), text: c.last });
  if (q) { q.health = 0; die(x, q); }
}
/** The river in winter: cold for whoever is in it, honest about cracks, and on its way out. */
function river(x: Ctx) {
  const w = x.w, b = w.breakup;
  if (!b) return;
  for (const p of w.people) if (p.inWater && p.condition !== 'dead') {
    p.inWater--; p.stamina = Math.max(0, p.stamina - COLD.stamina);
    const n = Math.min(p.health, COLD.health); p.health -= n;
    x.rec.push({ t: 'harm', who: p.id, at: at(p), n, text: `${p.name} loses ${n} health (cold water).` });
    if (!p.inWater || p.condition === 'down') { x.rec.push({ t: 'note', at: at(p), text: `The current takes ${p.name} under the ice.` }); p.inWater = 0; die(x, p); } else if (p.health <= 0) goDown(x, p);
  }
  // Whoever stays where the ice has cracked finds out why one should not.
  const heavy = new Map([...w.people.filter((p) => p.condition !== 'dead' && !p.inWater), ...w.things.filter((t) => !t.holder && t.mass !== 'fixed' && t.mass !== 'light')].map((o) => [`${o.x},${o.y}`, at(o)]));
  for (const p of heavy.values()) if (onIce(w, p) && loadAt(w, p) > tileAt(w, p).ice) breakIce(x, p);
  if (w.round === b.from - 2) x.rec.push({ t: 'note', kind: 'creak', text: 'Far upstream, something booms like a gun.' });
  if (w.round === b.from - 1) x.rec.push({ t: 'note', kind: 'creak', text: 'The Roven timber jam has let go. The whole river groans, and the ice in the north begins to move.' });
  if (w.round < b.from) return;
  const until = b.row + b.step;
  x.rec.push({ t: 'break', at: { x: Math.min(w.width - 1, Math.max(0, w.people.find((p) => p.faction === 'team' && able(p))?.x ?? 0)), y: Math.min(w.height - 1, until) }, kind: 'floes', text: 'The river takes another piece of its ice.' });
  for (let y = b.row; y < until && y < w.height; y++) for (let q = 0; q < w.width; q++) if (onIce(w, { x: q, y })) breakIce(x, { x: q, y }, true);
  // What goes next can be seen and heard.
  for (let y = until; y < until + b.step && y < w.height; y++) for (let q = 0; q < w.width; q++) if (onIce(w, { x: q, y })) { const t = tileAt(w, { x: q, y }); t.snow = false; t.ice = Math.min(t.ice, 1 + ((q * 7 + y * 3) % 3 === 0 ? 1 : 0)); }
  b.row = until;
}
/** Too many people in front of a gate that does not open. It has happened here before. */
/** Once a part of a gate is gone, there is a way past what is left of it, and nobody has to push. */
const ajar = (w: World, t: Thing) => ([[0, 4], [2, 6]] as const).some(([a, b]) => {
  const p = add(t, DIRS[a]), q = add(t, DIRS[b]); return ![p, q].some((n) => !inside(w, n) || isWall(w, n) || shutAt(w, n)) && spread(w, [p], 4).some((n) => same(n, q));
});
function crush(x: Ctx) {
  const w = x.w, leaves = w.things.filter((t) => t.kind === 'gate');
  if (w.goal !== 'folk') return;
  // The rest of the company is on its way, and it is a large company.
  const left = w.doom - w.round;
  if (left === 8) x.rec.push({ t: 'note', kind: 'creak', text: 'Drums, far off, on the west road.' });
  if (left === 4) x.rec.push({ t: 'note', kind: 'creak', text: 'The drums are close now. That is not a handful of men.' });
  if (left === 1) x.rec.push({ t: 'note', kind: 'creak', text: 'Dust above the west road, and the points of pikes. After the next round nobody leaves this market any more.' });
  const done = new Set<string>();
  for (const t of leaves) {
    if (ajar(w, t)) continue;
    const crowd = w.people.filter((p) => p.faction === 'folk' && able(p) && flat(p, t) <= 2 && !done.has(p.id));
    if (crowd.length < 3) continue;
    x.rec.push({ t: 'note', at: at(t), kind: 'creak', text: 'Everybody pushes against the gate, and the gate does not move.' });
    for (const p of crowd) { done.add(p.id); harm(x, p, CROWD, 'the crush'); }
  }
}
/** What happens under a roof: smoke that stays, things that come down, friends who work on a door, and the end of the roof. */
function indoors(x: Ctx) {
  const w = x.w, under = w.tiles.flatMap((t, i) => (t.roof && t.ground !== 'wall' ? [{ x: i % w.width, y: Math.floor(i / w.width) }] : []));
  if (!under.length) return;
  // Smoke creeps three tiles further each turn, and leaves only near an opening.
  const from = under.filter((p) => !shutAt(w, p) && (tileAt(w, p).smoke || tileAt(w, p).fire || looseAt(w, p).some((t) => t.burning)));
  const doors = under.filter((p) => !shutAt(w, p) && DIRS.some((d) => inside(w, add(p, d)) && outside(w, add(p, d)) && !shutAt(w, add(p, d))));
  const draught = new Set(spread(w, doors, 2).map((p) => `${p.x},${p.y}`));
  for (const p of spread(w, from, 3, Infinity, (q) => tileAt(w, q).roof)) if (!draught.has(`${p.x},${p.y}`)) tileAt(w, p).smoke = 3; else tileAt(w, p).smoke = Math.min(1, tileAt(w, p).smoke);
  for (const p of w.people) {
    if (p.condition === 'dead' || p.inWell || !tileAt(w, p).roof || tileAt(w, p).smoke < 3) continue;
    if (p.condition === 'down' && !isOut(p)) { if (!p.stable) continue; p.stable = false; p.roundsLeft = 3; say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} is breathing smoke.` }); continue; }
    const n = Math.min(p.health, Math.max(0, (p.low ? CHOKE.low : CHOKE.standing) - (p.wet ? CHOKE.wet : 0)));
    if (!n) continue;
    p.health -= n; x.rec.push({ t: 'harm', who: p.id, at: at(p), n, text: `${p.name} loses ${n} health (smoke).` });
    if (p.health <= 0) goDown(x, p);
  }
  for (const p of w.people) if (p.inWell && p.condition === 'able' && !w.things.some((t) => t.roped && same(t, p))) {
    // Staying afloat costs strength, and then more than strength.
    if (p.stamina >= 40) { p.stamina -= 40; continue; }
    p.stamina = 0; p.health = Math.max(0, p.health - 20); x.rec.push({ t: 'harm', who: p.id, at: at(p), n: 20, text: `${p.name} loses 20 health (cold water).` });
    if (p.health <= 0) goDown(x, p);
  }
  for (const f of w.falls) {
    if (f.round === w.round + 1) x.rec.push({ t: 'note', kind: 'creak', text: f.warning });
    if (f.round !== w.round) continue;
    x.rec.push({ t: 'break', at: at(f.places[f.places.length >> 1]), kind: 'house', text: f.text });
    for (const p of f.places) {
      for (const q of peopleAt(w, p)) harm(x, q, 45, 'falling beams');
      if (tileAt(w, p).ground !== 'wall') tileAt(w, p).fire = f.fire + 1;
    }
    noise(x, f.places[0], 4);
  }
  if (w.help && w.help.round === w.round) {
    const id = w.help.door, door = w.things.find((t) => t.id === id)!;
    x.rec.push({ t: 'break', at: at(door), kind: 'gate', text: 'Hooves, swearing, and the sound of a heavy wagon. The back door is torn open from the outside.' });
    for (const c of w.things.filter((o) => o.kind === 'cart' && flat(o, door) <= 1)) removeThing(w, c.id);
    removeThing(w, id);
  }
  if (w.doom && w.round === w.doom - 2) x.rec.push({ t: 'note', kind: 'creak', text: 'A long crack runs through the roof beam. It will not hold for three more rounds.' });
  if (w.doom && w.round === w.doom - 1) x.rec.push({ t: 'note', kind: 'creak', text: 'The roof is sagging. The next round is the last one in here.' });
  if (w.doom && w.round === w.doom) {
    x.rec.push({ t: 'break', at: at(under[under.length >> 1]), kind: 'house', text: 'The roof of the Pear Tree comes down.' });
    for (const p of w.people) if (!outside(w, p) && !p.inWell && p.condition !== 'dead') { p.health = 0; die(x, p); }
    for (const p of under) { const t = tileAt(w, p); t.fire = 3; t.ash = true; t.roof = false; t.smoke = 3; }
    for (const p of w.people) if (p.inWell) x.rec.push({ t: 'note', who: p.id, at: at(p), text: `Much later somebody lets down a rope, and pulls up ${p.name}, blue in the face and swearing.` });
  }
}
/** Burning straw flies. It is only a spark where it lands, but straw and loose powder need no more. */
function embers(x: Ctx, from: Pos[]) {
  const w = x.w, near = (p: Pos) => from.some((f) => flat(f, p) <= BURN.ember && flat(f, p) > 0);
  for (const t of w.things) if (t.kind === 'hay' && !t.holder && !t.wet && !t.burning && !t.smoulders && near(t)) x.queue.push(() => {
    if (t.burning || t.smoulders) return;
    heatThing(x, t, 1, true);
    say(x, { t: 'note', at: at(t), text: 'Burning straw drifts over and settles in the hay.' }, t);
  });
  const done = new Set<object>();
  w.tiles.forEach((t, i) => {
    const p = { x: i % w.width, y: Math.floor(i / w.width) };
    if (t.spill === 'powder' && near(p)) x.queue.push(() => heatTile(x, p, 1));
    const h = t.ground === 'wall' ? houseOf(w, p) : undefined;
    if (!h || h.made !== 'straw' || h.fire || h.smoulders || h.wet || done.has(h) || !near(p)) return;
    done.add(h);
    x.queue.push(() => { heatTile(x, p, 1, true); if (h.smoulders) say(x, { t: 'note', at: at(p), text: 'Burning straw lands on a straw roof.' }); });
  });
}

/** Whether this side still has anybody who can act, or will be able to again. */
export const hasAble = (w: World, f: FactionId) => w.people.some((p) => p.faction === f && (able(p) || rises(p)));

// ---- Diving away ----

const canPayDive = (p: Person) => p.concentration >= BASIC.dive[1] && overcharge(p, { stamina: BASIC.dive[0], concentration: 0, kinetic: false }) === 0;

/** Does this fuse end before the person has another turn of their own? */
export function endsBeforeTurn(w: World, owner: FactionId, left: number, f: FactionId, acting: FactionId): boolean {
  // Walk through the coming turns, starting after the one in progress.
  let i = w.order.indexOf(acting), n = left;
  for (let step = 0; step < 12; step++) {
    i = (i + 1) % w.order.length;
    const turn = w.order[i];
    if (turn === owner && --n <= 0) return true;
    if (turn === f) return false;
  }
  return false;
}
/** People who may dive away from a burning grenade that has just come to rest near them. */
export function divesOffered(w: World, record: Entry[], acting: FactionId): { who: string; from: string }[] {
  const out: { who: string; from: string }[] = [];
  for (const g of w.things) {
    if (!g.fuse || g.holder || !record.some((e) => e.thing === g.id && (e.t === 'throw' || e.t === 'push') || (e.t === 'shot' && e.kind === 'grenade'))) continue;
    for (const p of w.people) {
      if (!able(p) || distance(w, p, g) > BLAST.grenade.radius || p.faction === acting || out.some((o) => o.who === p.id)) continue;
      if (!seesPlace(w, p, g) || !canPayDive(p) || !endsBeforeTurn(w, g.fuse.owner, g.fuse.left, p.faction, acting)) continue;
      if (diveSpot(w, p, g)) out.push({ who: p.id, from: g.id });
    }
  }
  return out;
}
/** The tile within two steps that is best to dive to. */
export function diveSpot(w: World, p: Person, g: Pos): Pos | null {
  let best: Pos | null = null, score = distance(w, p, g) + 0.5;
  for (const r of reachable(w, p, 2).values()) {
    if (!r.steps || !canStand(w, r.at, p.id) || levelAt(w, r.at) !== levelAt(w, p)) continue;
    const d = flat(r.at, g) - (tileAt(w, r.at).fire ? 5 : 0) - r.steps * 0.1;
    if (d > score) { score = d; best = r.at; }
  }
  return best && flat(best, g) > BLAST.grenade.radius ? best : null;
}
export function dive(who: string, to: Pos): Action { return { type: 'dive', who, to }; }
export { person, thing };
