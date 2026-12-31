// Machines, and an ox. Machines do one thing and do it well, and all of them face somewhere. Whoever puts a hand on one stands behind it: it turns away from them first.
// The ox does not like loud noises, pain or fire. It runs away from them, with its cart, and whoever is in the lane has to look out.
import type { Entry, Person, Pos, Thing, World } from './types.ts';
import { able, ableAt, add, at, blockerAt, cornerClosed, dirTo, DIRS, distance, flat, houseOf, inside, isWall, isWater, levelAt, removeThing, same, tileAt } from './world.ts';
import { type Ctx, explodeThing, harm, hitThing, hooks, nameOf, noise, pushPerson, pushThing, say, smoke, soak } from './react.ts';

const first = (p: Person) => p.name.replace(/^(Brother \w+|\S+).*$/, '$1');
const once = (x: Ctx, k: string) => (x.done.has(k) ? false : (x.done.add(k), true));
const apart = (a: number, b: number) => { const d = Math.abs(a - b) % 8; return Math.min(d, 8 - d); };
/** What is loud: a gun, a whistle, geese. Shouting is not. */
export const LOUD = 4;
/** How far an animal or a crowd minds it. */
export const SCARE = { ox: 10, folk: 5 } as const;
export const CANNON = { ball: 160, blank: 35, reach: 24, noise: 6 } as const;
export const LION = { turns: 3, tiles: 3, awe: 3 } as const;
export const PUMP = { full: 3, reach: 6 } as const;
/** How much of its swing a flywheel holds, gets from one good turn of the crank, and loses each round. */
export const WHEEL = { full: 60, crank: 20, sweat: 15, loss: 10, reach: 2 } as const;

// ---- Loud noises ----

hooks.noise = (x, p, n) => {
  if (n < LOUD) return;
  x.queue.push(() => {
    for (const t of x.w.things.filter((o) => o.kind === 'ox' && flat(o, p) <= SCARE.ox)) bolt(x, t, same(t, p) ? null : p);
    scatter(x, p); whistle(x, p);
  });
};
/** Nobody waits for an explanation, except those whom somebody holds by the hand, and those whom a whistle has just called. Whoever is stiff with fear stays that way. */
const held = (w: World, q: Person) => { const b = q.bound, by = b && typeof b.to === 'string' ? w.people.find((o) => o.id === b.to) : undefined; return !!by && able(by) && flat(by, q) <= 1; };
function scatter(x: Ctx, p: Pos) {
  const l = x.w.people.filter((q) => q.faction === 'folk' && able(q) && !q.frozen && !q.inWater && flat(q, p) <= SCARE.folk && !q.panic && !held(x.w, q) && !x.done.has(`called:${q.id}`)); if (!l.length) return;
  for (const q of l) { q.panic = { from: at(p), until: x.w.round + 1 }; q.bound = null; q.low = false; }
  say(x, { t: 'note', kind: 'panic', who: l[0].id, at: at(l[0]), text: `${l.length > 2 ? 'The people near it scream and run.' : `${l.map(first).join(' and ')} ${l.length > 1 ? 'scream and run' : 'screams and runs'}.`}` }, l[0]);
}
/** The ferryman has seen one shooting on this river and does not want to see another. */
function whistle(x: Ctx, p: Pos) {
  const f = x.w.ferry; if (!f || f.casts !== null || flat(f.at, p) > f.hears) return;
  f.casts = x.w.round + f.wait; x.rec.push({ t: 'note', kind: 'ferry', at: at(f.at), text: 'A whistle from the river. The ferryman is untying his ropes.' });
}
/** At the end of a round. */
export function castOff(x: Ctx) {
  const f = x.w.ferry; if (!f || f.gone || f.casts === null) return;
  if (x.w.round === f.casts - 1) x.rec.push({ t: 'note', kind: 'ferry', at: at(f.at), text: 'The ferryman whistles again. Only one rope is left.' });
  if (x.w.round < f.casts) return;
  f.gone = true; x.w.gate = x.w.gate.filter((g) => !f.landing.some((l) => same(l, g)));
  x.rec.push({ t: 'note', kind: 'ferry-gone', at: at(f.at), text: 'The ferry leaves.' });
}

// ---- The ox ----

/** Up to eight tiles, away from the fright, along the easiest way. */
export function bolt(x: Ctx, ox: Thing, from: Pos | null) {
  const w = x.w; if (!w.things.includes(ox) || ox.calm >= w.round || !once(x, `bolt:${ox.id}`)) return;
  const cart = () => w.things.find((t) => t.id === ox.pulls), steps: Pos[] = []; let cur = at(ox), dir = from ? dirTo(from, ox) : ox.facing; if (dir < 0) dir = ox.facing;
  const way = (d: number): Pos | null => { const n = add(cur, DIRS[d]); if (!inside(w, n) || isWall(w, n) || isWater(w, n) || cornerClosed(w, cur, n) || levelAt(w, n) !== levelAt(w, cur) || tileAt(w, n).fire) return null; const b = blockerAt(w, n); return b && b !== cart() && b !== ox && (b.mass === 'fixed' || b.mass === 'heavy') ? null : n; };
  say(x, { t: 'note', kind: 'ox', at: cur, text: `The ox ${from ? 'bellows and runs' : 'has had enough, and runs'}.` }, cur);
  for (let i = 0; i < 8; i++) {
    const best = [0, 1, 7, 2, 6].map((k) => (dir + k) % 8).filter((d) => way(d)).sort((a, b) => apart(a, dir) - apart(b, dir) || (from ? flat(add(cur, DIRS[b]), from) - flat(add(cur, DIRS[a]), from) : 0))[0]; if (best === undefined) break;
    const n = way(best)!, load = blockerAt(w, n); dir = best;
    if (load && load !== cart()) { pushThing(x, load, dir, 2); if (w.things.includes(load) && same(load, n)) hitThing(x, load, 60); if (w.things.includes(load) && same(load, n)) break; }
    let stuck = false;
    for (const q of w.people.filter((o) => o.condition !== 'dead' && same(o, n) && !o.inWell)) {
      if (q.condition !== 'able') { harm(x, q, 20, 'hooves'); continue; }
      // To the side, if there is room, and only once.
      if (once(x, `hooves:${ox.id}:${q.id}`)) harm(x, q, 20, 'ox'); for (const d of [(dir + 2) % 8, (dir + 6) % 8, (dir + 1) % 8, (dir + 7) % 8, dir]) { if (!same(q, n)) break; pushPerson(x, q, d, 2, 2); }
      if (same(q, n) && able(q)) stuck = true;
    }
    if (stuck) break;
    const last = cur, c = cart(); cur = n; steps.push(n); ox.x = n.x; ox.y = n.y; ox.facing = dir;
    say(x, { t: 'push', kind: 'run', thing: ox.id, n: dir, from: last, at: at(n) }, n);
    if (c) { if (flat(c, last) > 1) { ox.pulls = null; continue; } const old = at(c), d = dirTo(old, last); c.x = last.x; c.y = last.y; if (d >= 0) c.facing = d; say(x, { t: 'push', kind: 'run', thing: c.id, n: d, from: old, at: at(last) }, last); if (c.burning) { ox.pulls = null; } }
  }
  if (steps.length) x.rec.push({ t: 'noise', at: at(ox), n: 3 });
  else say(x, { t: 'note', at: at(ox), text: 'It has nowhere to go, and stamps.' }, ox);
}

// ---- The gun ----

export function fire(x: Ctx, t: Thing) {
  const w = x.w; if (!w.things.includes(t) || !t.charged || t.wet || !once(x, `gun:${t.id}`)) return;
  const dir = t.facing, from = at(t), ball = t.shot; t.charged = false; t.shot = false;
  say(x, { t: 'flash', kind: 'cannon', thing: t.id, at: add(from, DIRS[dir]), text: ball ? 'The cannon fires.' : 'The cannon goes off without a ball. It is still very loud.' }, from);
  noise(x, from, CANNON.noise);
  for (let i = 1; i <= 3; i++) { const p = add(from, DIRS[dir], i); if (!inside(w, p) || isWall(w, p)) break; smoke(x, p); }
  if (!ball) for (let i = 1; i <= 2; i++) { const p = add(from, DIRS[dir], i); if (!inside(w, p) || isWall(w, p)) break; for (const q of w.people.filter((o) => o.condition !== 'dead' && same(o, p))) { harm(x, q, CANNON.blank, 'muzzle flash'); pushPerson(x, q, dir, 2); } }
  else {
    const line: Entry = { t: 'shot', from, at: from, kind: 'cannon' }; say(x, line, from);
    let s: number = CANNON.ball, prev = from;
    const after: (() => void)[] = [];
    for (let i = 1; i <= CANNON.reach && s > 0; i++) {
      const p = add(from, DIRS[dir], i); if (!inside(w, p) || levelAt(w, p) > levelAt(w, from)) break; line.at = p;
      if (isWall(w, p) || cornerClosed(w, prev, p)) { const h = houseOf(w, p); after.push(() => say(x, { t: 'note', kind: 'wood', at: at(prev), text: h ? 'The ball goes into the house. Something heavy falls over in there.' : 'The ball breaks on the wall.' }, prev)); break; }
      for (const o of w.things.filter((o) => !o.holder && same(o, p) && o !== t && (o.blocks || o.hangs))) {
        if (o.toughness === null) { if (o.mass === 'fixed') { after.push(() => say(x, { t: 'note', kind: 'wood', at: p, text: `The ball stops in the ${nameOf(o)}.` }, p)); s = 0; } continue; }
        const hit = s; s -= 40; after.push(() => { if (o.kind === 'powder-cask' && !o.wet) x.queue.push(() => explodeThing(x, o)); else hitThing(x, o, hit); });
      }
      for (const q of w.people.filter((o) => o.condition !== 'dead' && same(o, p) && !o.inWell)) { const hit = s; s -= 40; if (hit > 0) after.push(() => { harm(x, q, hit, 'cannonball'); pushPerson(x, q, dir, 3); }); }
      prev = p;
    }
    for (const f of after) f();
  }
  // What goes forward pushes back, talent or not.
  if (w.things.includes(t)) pushThing(x, t, (dir + 4) % 8, 4);
}
hooks.heat = (x, t, level, within) => {
  if (t.kind === 'ox') { if (level >= 2) x.queue.push(() => bolt(x, t, null)); return true; }
  if (t.kind === 'pump' && t.wound > 0) return true;
  if (t.kind === 'cannon') { if (t.charged && !t.wet && (within || level >= 2)) x.queue.push(() => fire(x, t)); return true; }
  return false;
};
hooks.hit = (x, t) => { if (t.kind !== 'ox') return false; x.queue.push(() => bolt(x, t, null)); return true; };

// ---- The lion ----

/** It walks straight ahead until the spring has run down. Then it does what it was built for. */
export function roam(x: Ctx, t: Thing) {
  const w = x.w, far = t.wound * LION.tiles; t.wound = 0; if (!far) return;
  say(x, { t: 'note', kind: 'click', at: at(t), text: 'The lion gets up and walks.' }, t); noise(x, t, 2);
  for (let i = 0; i < far; i++) {
    const n = add(t, DIRS[t.facing]), from = at(t); if (!inside(w, n) || isWall(w, n) || cornerClosed(w, t, n) || levelAt(w, n) !== levelAt(w, t)) break;
    if (isWater(w, n)) { say(x, { t: 'soak', at: n, kind: 'splash', text: 'The lion walks into the river. It does not swim.' }, from); return removeThing(w, t.id); }
    const b = blockerAt(w, n); if (b) { if (b.mass === 'medium') pushThing(x, b, t.facing, 1, { gentle: true }); if (w.things.includes(b) && same(b, n)) break; }
    const q = ableAt(w, n); if (q) { for (const d of [(t.facing + 1) % 8, (t.facing + 7) % 8, (t.facing + 2) % 8, (t.facing + 6) % 8, t.facing]) if (same(q, n)) pushPerson(x, q, d, 1, 1); if (same(q, n)) break; }
    t.x = n.x; t.y = n.y; say(x, { t: 'push', kind: 'run', thing: t.id, n: t.facing, from, at: at(n) }, n);
  }
  const near = w.people.filter((q) => able(q) && flat(q, t) <= LION.awe), l = near.filter((q) => q.frozen);
  for (const q of l) { q.frozen = false; q.low = false; } for (const q of near) if (q.faction !== 'team' && q.faction !== 'folk') { q.concentration = Math.max(0, q.concentration - 20); q.prepared = null; }
  say(x, { t: 'note', kind: 'lion', at: at(t), text: `The lion sits down. Its chest opens, and lilies fall out.${l.length ? ` ${l.length > 2 ? 'The people around it' : l.map(first).join(' and ')} forget${l.length > 1 ? '' : 's'} to be afraid.` : ''}` }, t);
}

// ---- Hands on machines ----

/** What a machine does with a plain pair of hands. Returns false for anything that is no machine. */
export function operate(x: Ctx, p: Person, t: Thing, note: (s: string) => void): boolean {
  const w = x.w;
  if (t.kind === 'ox') { t.calm = w.round + 1; note(`${first(p)} scratches the ox between the horns. It breathes out.`); return true; }
  if (t.kind === 'flywheel') {
    if (t.wound >= WHEEL.full) { note('It cannot go any faster.'); return true; }
    t.wound = Math.min(WHEEL.full, t.wound + WHEEL.crank); note(`${first(p)} leans on the crank. The wheel ${t.wound >= WHEEL.full ? 'hums' : 'turns faster'}.`); noise(x, t, 1); return true;
  }
  if (t.kind !== 'cannon' && t.kind !== 'lion' && t.kind !== 'pump') return false;
  const held = p.holding ? w.things.find((o) => o.id === p.holding) : undefined, away = dirTo(p, t);
  if (t.kind === 'cannon' && held?.kind === 'ball') {
    if (!t.charged) { note('The ball rolls in, and out again. There is no powder behind it.'); return true; }
    if (t.shot) { note('There is a ball in it already.'); return true; }
    removeThing(w, held.id); p.holding = null; t.shot = true; note(`${first(p)} rams the ball home.`); return true;
  }
  if (away >= 0 && t.facing !== away) { t.facing = away; noise(x, t, 1); note(`${first(p)} turns the ${nameOf(t)} around.`); return true; }
  if (t.kind === 'cannon') {
    const cask = w.things.find((o) => o.kind === 'powder-cask' && !o.holder && !o.wet && (distance(w, o, t) <= 1 || distance(w, o, p) <= 1));
    if (!t.charged && t.wet) note('The barrel is full of water.');
    else if (!t.charged && cask) { t.charged = true; note(`${first(p)} ladles powder out of the cask and into the cannon.`); }
    else note(t.charged ? t.shot ? 'It is loaded.' : 'There is powder in it, and a wad. No ball.' : `${first(p)} looks into the barrel. It is empty, and somebody lives in there. A spider.`);
    return true;
  }
  if (t.kind === 'lion') {
    if (t.wound >= LION.turns) roam(x, t); else { t.wound++; note(`${first(p)} turns the key. ${['Something in the lion begins to tick.', 'The ticking gets louder.', 'The key does not go any further.'][t.wound - 1]}`); }
    return true;
  }
  if (t.wound > 0) { t.wound--; note(`${first(p)} works the lever of the fire engine.`); jet(x, t); return true; }
  const barrel = w.things.find((o) => o.kind === 'water-barrel' && !o.holder && (distance(w, o, t) <= 1 || distance(w, o, p) <= 1));
  if (barrel) { removeThing(w, barrel.id); t.wound = PUMP.full; note(`${first(p)} empties the barrel into the fire engine.`); } else note('It coughs. Nothing comes out.');
  return true;
}
/** Water in a straight line, as far as the lever throws it. */
function jet(x: Ctx, t: Thing) {
  const w = x.w, d = DIRS[t.facing]; let prev = at(t), pushed = false;
  say(x, { t: 'gust', kind: 'jet', at: add(t, d), from: add(t, d, PUMP.reach), text: undefined }, t); noise(x, t, 2);
  for (let i = 1; i <= PUMP.reach; i++) {
    const p = add(t, d, i); if (!inside(w, p)) break; if (isWall(w, p)) { soak(x, p); break; } if (cornerClosed(w, prev, p)) break;
    soak(x, p); const b = blockerAt(w, p), q = ableAt(w, p); if (q && !pushed) { pushed = true; q.concentration = Math.max(0, q.concentration - 20); q.prepared = null; pushPerson(x, q, t.facing, 1, 1); } if (b?.cover === 'high') break; prev = p;
  }
}
/** The small part of a machine that can be slipped from afar. */
export function slip(x: Ctx, p: Person, t: Thing, note: (s: string) => void): boolean {
  if (t.kind === 'lion') { if (!t.wound) note('The catch opens. Nothing happens, because nobody has wound it up.'); else { note(`${p.name} slips the catch.`); roam(x, t); } return true; }
  if (t.kind === 'ox') { const c = x.w.things.find((o) => o.id === t.pulls); if (!c) note('It has no buckles.'); else { t.pulls = null; note('The pin of the shaft falls out. The ox does not need the cart any more.'); } return true; }
  if (t.kind === 'cart' && x.w.things.some((o) => o.pulls === t.id)) { x.w.things.find((o) => o.pulls === t.id)!.pulls = null; note('The pin of the shaft falls out. The cart is alone now.'); return true; }
  if (t.kind === 'cannon') { note(t.charged ? 'The wad comes loose. Then it falls back into place.' : 'The barrel tips forward, and slowly back.'); return true; }
  if (t.kind === 'flywheel') { note(t.wound ? 'The brake falls onto the wheel. It screams, and stops.' : 'The brake lies on the wheel already.'); if (t.wound) noise(x, t, LOUD); t.wound = 0; return true; }
  if (t.kind === 'pump') { note(t.wound ? 'The valve opens. The fire engine makes a puddle.' : 'The valve opens. A drop falls out.'); if (t.wound) soak(x, at(t)); t.wound = 0; return true; }
  return false;
}

// ---- What a flywheel lends ----

/** A turning wheel close by gives a push something to come from. */
export function lender(w: World, p: Person): Thing | undefined { return p.kinetic ? w.things.filter((t) => t.kind === 'flywheel' && t.wound > 0 && distance(w, t, p) <= WHEEL.reach).sort((a, b) => b.wound - a.wound)[0] : undefined; }
/** What happens to machines and animals when a round ends. */
export function idle(x: Ctx) {
  const w = x.w;
  for (const t of w.things) if (t.kind === 'flywheel') t.wound = Math.max(0, t.wound - WHEEL.loss);
  for (const t of w.things.filter((o) => o.kind === 'ox')) {
    const hot = w.tiles.length ? nearFire(w, t) : null; if (hot) x.queue.push(() => bolt(x, t, hot));
  }
  // Fear of the fire is stronger than fear of the soldiers.
  for (const p of w.people) if (p.faction === 'folk' && p.frozen && able(p)) { const hot = nearFire(w, p, 1); if (hot) { p.frozen = false; p.low = false; p.panic = { from: hot, until: w.round + 1 }; say(x, { t: 'note', kind: 'panic', who: p.id, at: at(p), text: `${first(p)} sees the fire, and runs.` }, p); } }
}
export function nearFire(w: World, p: Pos, r = 2): Pos | null {
  for (let y = p.y - r; y <= p.y + r; y++) for (let x = p.x - r; x <= p.x + r; x++) if (inside(w, { x, y }) && tileAt(w, { x, y }).fire) return { x, y };
  const t = w.things.find((o) => o.burning && !o.holder && flat(o, p) <= r); return t ? at(t) : null;
}
