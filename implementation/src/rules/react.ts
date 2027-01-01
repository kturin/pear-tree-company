// Actions never decide what happens to a particular thing. They send hits, pushes, heat, water and
// noise into the world, and everything here answers in its own way. Answers can set off more.
import type { Entry, FactionId, House, Liquid, Person, Pos, Thing, Tool, Variation, World } from './types.ts';
import { BLAST, BOTTLE, BURN, COLD, EARSHOT, fullStamina, LAST, OUT, RESCUE_ROUNDS, SWEEP, THING_NAMES, SKINS, WEAPONS } from './data.ts';
import {
  anchored, onIce, spread,
  ableAt, add, at, blockerAt, canStand, cornerClosed, coverAt, dirTo, DIRS, distance, flat, inside, isWall, key,
  houseOf, isOut, isWater, levelAt, line, looseAt, makeThing, peopleAt, removeThing, same, thing, tileAt,
} from './world.ts';
import { watchers } from './sight.ts';

export type Ctx = {
  w: World; v: Variation; rec: Entry[];
  /** Answers still to come. */
  queue: (() => void)[];
  /** What has already broken, burned or exploded in this resolution. This guarantees an end. */
  done: Set<string>;
  actor: Person | null;
  /** The world before the action. Fresh smoke must not hide the event that made it. */
  before: World;
  /** Skip the question of who sees what. Used when the computer only thinks ahead. */
  quiet: boolean;
};

export function say(x: Ctx, e: Entry, place?: Pos) {
  if (!x.quiet && place) {
    const seen = new Set<FactionId>([...watchers(x.before, place), ...watchers(x.w, place)]);
    if (x.actor && e.who === x.actor.id) seen.add(x.actor.faction);
    const who = e.who && x.w.people.find((p) => p.id === e.who);
    if (who) seen.add(who.faction);
    e.seenBy = [...seen];
  }
  x.rec.push(e);
}
export function drain(x: Ctx) {
  for (let n = 0; x.queue.length && n < 500; n++) x.queue.shift()!();
}
const once = (x: Ctx, k: string) => (x.done.has(k) ? false : (x.done.add(k), true));

// ---- People ----

export function goDown(x: Ctx, p: Person) {
  if (p.condition !== 'able') return;
  p.condition = 'down'; p.health = 0; p.roundsLeft = RESCUE_ROUNDS; p.stable = false; p.prepared = null; p.low = true; p.carries = null; p.tows = null; p.bound = null;
  if (p.holding) {
    const t = thing(x.w, p.holding);
    if (t) { t.holder = null; t.x = p.x; t.y = p.y; if (t.kind === 'chest') t.blocks = false; }
    p.holding = null;
  }
  // What they carried lies on the ground, for whoever wants it.
  if (p.weapon) { makeThing(x.w, 'weapon', p, { weapon: p.weapon }); p.weapon = null; }
  if (p.grenades) { makeThing(x.w, 'grenade', p, { count: p.grenades }); p.grenades = 0; }
  // Nothing lies on open water.
  if (isWater(x.w, p)) for (const t of x.w.things.filter((o) => !o.holder && !o.hangs && o.mass !== 'fixed' && same(o, p))) sink(x, t, 'is gone, down the river');
  say(x, { t: 'down', who: p.id, at: at(p), text: `${p.name} goes down.` }, p);
}

/** No health left. Whoever was only knocked out is wounded now. */
function collapsed(x: Ctx, p: Person) { if (isOut(p)) { p.out = 0; p.tied = false; p.condition = 'able'; } goDown(x, p); }
/** Out cold, without a wound. They keep what they have, apart from what they held in the free hand. */
export function knockOut(x: Ctx, p: Person) {
  if (p.condition !== 'able') return;
  Object.assign(p, { condition: 'down', out: OUT, stable: true, stamina: 0, concentration: 0, prepared: null, low: true, carries: null, tows: null, bound: null, panic: null });
  const t = p.holding ? thing(x.w, p.holding) : undefined; if (t) { t.holder = null; t.x = p.x; t.y = p.y; if (t.kind === 'chest') t.blocks = false; }
  p.holding = null; say(x, { t: 'note', kind: 'out', who: p.id, at: at(p), text: `${p.name} is knocked out.` }, p);
}
/** Whoever has slept it off, or has been untied. Half of the strength is back. */
export function getUp(x: Ctx, p: Person, concentration: number) {
  for (const o of x.w.people) if (o.carries === p.id) o.carries = null;
  for (const t of x.w.things) if (t.rider === p.id) t.rider = null;
  Object.assign(p, { condition: 'able', out: 0, tied: false, stable: false, low: true, stamina: Math.max(p.stamina, Math.ceil(fullStamina(p) / 2)), concentration });
}
/** A blow that takes the breath away. Only blows knock somebody out, never one's own exhaustion. */
export function tire(x: Ctx, p: Person, n: number) {
  if (!n || p.condition !== 'able') return;
  const lost = Math.min(p.stamina, n); p.stamina -= lost;
  if (lost) say(x, { t: 'note', kind: 'tire', who: p.id, at: at(p), n: lost, text: `${p.name} loses ${lost} stamina.` }, p);
  if (!p.stamina) knockOut(x, p);
}
/** A hit on a person. Chance changes the size, never whether it hits. */
export function harm(x: Ctx, p: Person, strength: number, why: string, gaps = false): number {
  if (strength <= 0 || p.condition === 'dead') return 0;
  if (p.condition === 'down' && !isOut(p)) {
    if (!p.stable || strength >= 30) {
      p.roundsLeft--;
      p.stable = false;
      say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name}, already down, is hit again.` }, p);
      if (p.roundsLeft <= 0) die(x, p);
    }
    return 0;
  }
  const rolled = Math.max(1, Math.round(strength * (1 + x.v.harm() / 100)));
  const n = Math.max(0, rolled - (gaps ? 0 : Math.max(p.armour, p.sharedArmour)));
  p.health = Math.max(0, p.health - n);
  say(x, { t: 'harm', who: p.id, at: at(p), n, text: n ? `${p.name} loses ${n} health (${why}).` : `${p.name}'s armour stops it (${why}).` }, p);
  if (p.health === 0) collapsed(x, p);
  return n;
}
/** A blow with a weapon in the hand. Whoever waits with a rapier turns the first one aside, and answers it. */
export function strike(x: Ctx, by: Person, q: Person, hit = WEAPONS[by.weapon?.kind ?? 'fists'].hit) {
  const k = WEAPONS[by.weapon?.kind ?? 'fists'];
  if (q.prepared?.kind === 'parry' && q.condition === 'able') {
    q.prepared = null; say(x, { t: 'melee', kind: 'parry', who: q.id, from: at(q), at: at(by), text: `${q.name} turns the blow aside.` }, q);
    if (by.faction !== q.faction && distance(x.w, by, q) <= 1) harm(x, by, WEAPONS.rapier.hit, 'rapier', true);
    return;
  }
  harm(x, q, hit, k.label, k.gaps); tire(x, q, k.tires);
}
/** Whoever comes too close to a big sword that is going round, on foot or through the air. It does not ask whose side they are on. */
export function swept(x: Ctx, p: Person) {
  for (const q of x.w.people) {
    if (q === p || q.condition !== 'able' || q.prepared?.kind !== 'sweep' || q.prepared.hit.includes(p.id) || p.condition === 'dead' || distance(x.w, q, p) > 1) continue;
    q.prepared.hit.push(p.id); say(x, { t: 'melee', who: q.id, from: at(q), at: at(p), text: `${p.name} gets in the way of ${q.name}'s sword.` }, q);
    harm(x, p, SWEEP.hit, 'two-handed sword');
  }
}
/** Fire on somebody. Armour does not help, water does. */
export function scorch(x: Ctx, p: Person, why: string) {
  if (p.condition === 'dead') return;
  if (p.condition === 'down' && !isOut(p)) { harm(x, p, 30, why); return; }
  // Whoever burns with a bottle of liquor in the bag burns twice.
  const bad = p.wet ? [] : p.tools.filter((t) => t.kind === 'bottle' && (t.holds === 'brandy' || t.holds === 'oil' || t.holds === 'powder'));
  const n = Math.min(p.health, (p.wet ? BURN.wet : BURN.person) + bad.length * BOTTLE);
  if (bad.length) {
    p.tools = p.tools.filter((t) => !bad.includes(t));
    say(x, { t: 'flash', at: at(p), text: `${bad.length > 1 ? `${bad.length} bottles burst` : `The bottle of ${bad[0].holds} bursts`} in ${p.name}'s bag.` }, p);
    if (!isWall(x.w, p) && !isWater(x.w, p)) { const f = tileAt(x.w, p); f.fire = Math.max(f.fire, 2); f.slick = bad.some((t) => t.holds === 'oil'); }
  }
  p.health -= n;
  say(x, { t: 'harm', who: p.id, at: at(p), n, text: `${p.name} loses ${n} health (${why}).` }, p);
  if (p.health <= 0) collapsed(x, p);
}
export function die(x: Ctx, p: Person) {
  p.condition = 'dead';
  for (const q of x.w.people) if (q.carries === p.id) q.carries = null;
  say(x, { t: 'dead', who: p.id, at: at(p), text: `${p.name} dies.` }, p);
}
export function dropWeapon(x: Ctx, p: Person, why: string) {
  if (!p.weapon || p.weapon.kind === 'fists') return;
  makeThing(x.w, 'weapon', p, { weapon: p.weapon });
  const label = WEAPONS[p.weapon.kind].label;
  p.weapon = null; p.prepared = null;
  say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} drops the ${label} (${why}).` }, p);
}

// ---- Things ----

const LIQUID: Record<Liquid, string> = { brandy: 'brandy', oil: 'lamp oil', water: 'water', powder: 'powder', brew: 'something from a vat', beer: 'something that will be beer' };
const TOOL: Record<Tool['kind'], [string, string]> = { rapier: ['a', 'rapier'], sabre: ['a', 'sabre'], pistol: ['a', 'pistol'], dagger: ['a', 'dagger'], cudgel: ['a', 'cudgel'], bandage: ['a', 'roll of bandages'], crossbow: ['a', 'crossbow'], quiver: ['a', 'quiver of bolts'], rope: ['a', 'rope with an anchor'], crowbar: ['a', 'crowbar'], skin: ['a', 'water skin'], spikes: ['a pair of', 'boot spikes'], whistle: ['a', 'whistle'], bottle: ['a', 'bottle'], stone: ['a', 'stone'], sausage: ['a', 'sausage'], goose: ['a', 'goose in a sack'], flour: ['a', 'sack of flour'], blanket: ['a', 'blanket'], tinderbox: ['a', 'tinderbox'], cards: ['a', 'pack of cards'] };
export const toolName = (t: Tool, article = false) => `${article ? t.kind === 'bottle' && !t.holds ? 'an ' : `${TOOL[t.kind][0]} ` : ''}${t.kind === 'bottle' ? t.holds ? `bottle of ${LIQUID[t.holds]}` : 'empty bottle' : t.kind === 'skin' && !t.full ? 'water skin, empty' : TOOL[t.kind][1]}`;
export const nameOf = (t: Thing) => (t.skin && SKINS[t.skin] ? SKINS[t.skin] : t.kind === 'tool' && t.loot ? toolName(t.loot) : t.kind === 'weapon' && t.weapon ? WEAPONS[t.weapon.kind].label : THING_NAMES[t.kind]);

/** Machines and animals have their own ideas about noise, heat and blows. They register them here. */
export const hooks: { noise(x: Ctx, p: Pos, n: number): void; heat(x: Ctx, t: Thing, level: number, within: boolean): boolean; hit(x: Ctx, t: Thing): boolean } = { noise: () => {}, heat: () => false, hit: () => false };
export function hitThing(x: Ctx, t: Thing, strength: number) {
  if (strength > 0 && x.w.things.includes(t) && hooks.hit(x, t)) return;
  // An iron shell full of powder does not like being shot.
  if (t.kind === 'grenade' && !t.wet && strength >= 25) { x.queue.push(() => explodeThing(x, t)); return; }
  if (strength < t.plated) return;
  if (strength <= 0 || t.toughness === null || !x.w.things.includes(t)) return;
  t.toughness -= strength;
  if (t.toughness <= 0) breakThing(x, t);
}
export function breakThing(x: Ctx, t: Thing) {
  if (!once(x, `break:${t.id}`)) return;
  const p = at(t), burning = t.burning;
  removeThing(x.w, t.id);
  say(x, { t: 'break', thing: t.id, at: p, kind: t.kind, text: `The ${nameOf(t)} breaks.` }, p);
  const tile = tileAt(x.w, p);
  if (t.kind === 'powder-cask') tile.spill = tile.wet ? 'none' : 'powder';
  if (t.kind === 'oil-cask') {
    for (const q of [p, ...DIRS.map((d) => add(p, d))]) {
      if (!isWall(x.w, q) && levelAt(x.w, q) <= levelAt(x.w, p) && (same(q, p) || flat(q, p) === 1 && (q.x === p.x || q.y === p.y))) tileAt(x.w, q).spill = 'oil';
    }
  }
  if (t.kind === 'water-barrel') pour(x, p);
  // Hot coals, wherever they end up.
  if (t.kind === 'brazier') for (const q of [p, ...DIRS.map((d) => add(p, d))]) x.queue.push(() => heatAll(x, q, 2, true));
  if (t.kind === 'geese') geese(x, p);
  if (t.kind === 'iron-door') for (const c of x.w.things.filter((o) => o.kind === 'cart' && flat(o, p) <= 1)) removeThing(x.w, c.id);
  if (t.kind === 'iron-door') x.rec.push({ t: 'note', text: 'Daylight. The back door is gone, and so is the wagon behind it.' });
  if (burning) x.queue.push(() => heatTile(x, p, 2));
}

/** Rained on, and not dry yet. */
export const damp = (w: World, p: Pos) => w.weather === 'damp' && !tileAt(w, p).roof;
export function heatThing(x: Ctx, t: Thing, level: number, inside_ = false) {
  if (!x.w.things.includes(t) || level <= 0) return;
  if (hooks.heat(x, t, level, inside_)) return;
  const powder = t.kind === 'powder-cask' || t.kind === 'grenade';
  // Damp hay does not burn, but it does its best.
  if (t.kind === 'hay' && t.wet && level >= 2) { for (const d of [{ x: 0, y: 0 }, ...DIRS]) smoke(x, add(t, d)); return; }
  // A loaded gun does not care who holds the match.
  if (t.kind === 'weapon' && t.weapon && WEAPONS[t.weapon.kind].powder && !t.weapon.unloaded && !t.weapon.jammed && level >= 2 && once(x, `gun:${t.id}`)) {
    t.weapon.unloaded = WEAPONS.arquebus.steps;
    say(x, { t: 'flash', at: at(t), text: 'The gun on the ground goes off by itself.' }, t);
    noise(x, t, 4); smoke(x, t);
    for (const q of peopleAt(x.w, t)) harm(x, q, 30, 'stray shot');
    return;
  }
  // Iron does not burn, but it gets hot, and the fuse is right there.
  if (t.kind === 'grenade' && !t.wet && level === 2) {
    if (t.smoulders) x.queue.push(() => explodeThing(x, t));
    else { t.smoulders = true; say(x, { t: 'note', at: at(t), text: 'The grenade in the fire begins to hiss.' }, t); }
    return;
  }
  // A closed container keeps a spark out, unless the spark is made inside.
  if (powder && !t.wet && (inside_ || level >= 3)) { x.queue.push(() => explodeThing(x, t)); return; }
  // The bung is out: there is nothing left to keep a flame from the powder.
  if (t.kind === 'powder-cask' && t.leaks && !t.wet) { x.queue.push(() => explodeThing(x, t)); return; }
  if (level === 1 && damp(x.w, t)) return;
  // A spark is not a fire yet. It needs a moment to become one.
  if (level === 1 && inside_ && t.wood && !t.wet && !t.burning && !t.smoulders) { t.smoulders = true; return; }
  if (damp(x.w, t) && t.kind !== 'oil-cask' && level < 3) return;
  if (t.wood && !t.wet && !t.burning && level >= 2) {
    t.burning = true; t.smoulders = false;
    say(x, { t: 'fire', thing: t.id, at: at(t), text: `The ${nameOf(t)} catches fire.` }, t);
  }
}
/** Something alight touches whatever it comes to rest on. */
function rest(x: Ctx, t: Thing) {
  if (t.fuse) heatTile(x, t, 1);
  if (t.burning) heatTile(x, t, 2);
}

export function explodeThing(x: Ctx, t: Thing) {
  if (!x.w.things.includes(t) || !once(x, `explode:${t.id}`)) return;
  const holder = t.holder && x.w.people.find((p) => p.id === t.holder);
  const centre = holder ? at(holder) : at(t);
  removeThing(x.w, t.id);
  const b = t.kind === 'grenade' ? BLAST.grenade : BLAST.cask;
  explosion(x, centre, b.hit, b.radius, `the ${nameOf(t)} explodes`, t.id);
}

export function explosion(x: Ctx, c: Pos, strength: number, radius: number, why: string, id?: string) {
  const w = x.w;
  say(x, { t: 'blast', at: c, thing: id, radius, text: `${why[0].toUpperCase()}${why.slice(1)}!` }, c);
  noise(x, c, 4);
  type Hit = { p: Pos; d: number; path: Pos[] };
  const reach: Hit[] = [], roofs: Pos[] = [];
  for (let y = c.y - radius; y <= c.y + radius; y++) for (let xx = c.x - radius; xx <= c.x + radius; xx++) {
    const p = { x: xx, y };
    if (isWall(w, p)) { if (houseOf(w, p) && !line(c, p).slice(0, -1).some((q) => isWall(w, q))) roofs.push(p); continue; }
    const path = line(c, p);
    let prev = c, open = true;
    for (const q of path) { if (isWall(w, q) || cornerClosed(w, prev, q)) open = false; prev = q; }
    const d = distance(w, c, p);
    if (open && d <= radius) reach.push({ p, d, path });
  }
  // Everything is judged where it stands at the moment of the blast.
  const people = reach.flatMap((r) => peopleAt(w, r.p).map((q) => ({ q, r })));
  const things = reach.flatMap((r) => w.things.filter((t) => !t.holder && !t.hangs && same(t, r.p)).map((t) => ({ t, r })));
  const weakened = people.map(({ q, r }) => {
    let s = strength - 30 * r.d;
    for (const between of r.path.slice(0, -1)) {
      const cv = coverAt(w, between);
      if (cv) s = afterCover(s, cv, q);
    }
    return s;
  });
  for (const { p } of reach) tileAt(w, p).smoke = LAST.smoke;
  people.forEach(({ q }, i) => harm(x, q, weakened[i], 'blast'));
  // Everybody flies at the same time, so whoever is farther out makes room first.
  for (const { q, r } of [...people].sort((a, b) => b.r.d - a.r.d)) {
    const dir = dirTo(c, r.p);
    if (dir >= 0) pushPerson(x, q, dir, 3 - r.d);
  }
  for (const { t, r } of things) {
    heatThing(x, t, 3);
    // Dry powder goes off where it stands instead of being thrown about first.
    if ((t.kind === 'powder-cask' || t.kind === 'grenade') && !t.wet) continue;
    hitThing(x, t, strength - 30 * r.d);
    const dir = dirTo(c, r.p);
    if (dir >= 0 && w.things.includes(t)) pushThing(x, t, dir, 3 - r.d);
  }
  for (const { p } of reach) x.queue.push(() => heatTile(x, p, 3));
  for (const p of roofs) x.queue.push(() => heatTile(x, p, 3));
}

export function afterCover(s: number, c: Thing, target: Person | null): number {
  const g = c.cover === 'low' && target && !target.low && target.condition === 'able' ? c.guard / 2 : c.guard;
  return Math.max(0, s - g);
}

// ---- Heat, water, noise, air ----

/** `fanned`: the flame is blown here, or somebody holds it there on purpose. */
export function heatTile(x: Ctx, p: Pos, level: number, fanned = false) {
  if (isWall(x.w, p)) return heatHouse(x, p, level, fanned);
  const t = tileAt(x.w, p);
  // Flour in the air goes off like powder, and takes its neighbours along.
  if (t.flour && level >= 1 && once(x, `flour:${key(p)}`)) {
    t.flour = 0;
    say(x, { t: 'flash', at: at(p), text: once(x, 'flour') ? 'The flour in the air goes up in one flash.' : undefined }, p);
    for (const q of peopleAt(x.w, p)) harm(x, q, 45, 'burning flour');
    for (const d of DIRS) x.queue.push(() => heatAll(x, add(p, d), 2));
  }
  // Brandy does not wait for the next turn.
  if (t.spill === 'brandy' && !t.wet && level >= 1) { t.spill = 'none'; t.fire = 2; say(x, { t: 'fire', at: at(p), text: 'The brandy burns, blue and quick.' }, p); for (const d of DIRS) { const q = add(p, d); if (!isWall(x.w, q) && tileAt(x.w, q).spill === 'brandy') x.queue.push(() => heatTile(x, q, 2)); } return; }
  if (t.spill === 'powder' && !t.wet && level >= 1 && once(x, `flash:${key(p)}`)) {
    t.spill = 'none';
    say(x, { t: 'flash', at: at(p), text: 'Spilled powder flashes.' }, p);
    for (const q of peopleAt(x.w, p)) harm(x, q, 30, 'flash');
    for (const d of DIRS) x.queue.push(() => heatAll(x, add(p, d), 2));
  }
  if (t.wet || t.fire) return;
  if (level === 1 && fanned && (t.spill === 'oil' || t.spill === 'straw' || t.ground === 'wood' || t.grass)) { t.smoulders = true; return; }
  if (level >= 2 && (t.spill === 'oil' || t.spill === 'straw' || t.ground === 'wood' || t.grass && fanned)) {
    const what = t.spill === 'oil' ? 'The oil burns.' : t.spill === 'straw' ? 'The straw on the ground burns.' : t.ground === 'wood' ? 'The planks catch fire.' : 'The grass burns.';
    if (t.spill === 'oil') { t.spill = 'none'; t.slick = true; }
    if (t.spill === 'straw') { t.spill = 'none'; t.ash = true; }
    // A floor under a roof is thick, and burns longer than a scaffold.
    t.fire = t.grass && what === 'The grass burns.' ? 2 : t.ground === 'wood' && t.roof ? 5 : LAST.fire; t.smoulders = false; if (t.fire === 2) t.grass = false;
    say(x, { t: 'fire', at: at(p), text: what }, p);
    for (const d of DIRS) {
      const q = add(p, d);
      // Oil and powder carry a flame along at once. Straw takes a turn for every step.
      if (!isWall(x.w, q) && (tileAt(x.w, q).spill === 'oil' || tileAt(x.w, q).spill === 'powder')) x.queue.push(() => heatTile(x, q, 2));
    }
  }
}
/** Heat for everything on a tile. */
export function heatAll(x: Ctx, p: Pos, level: number, fanned = false) {
  heatTile(x, p, level, fanned);
  if (isWall(x.w, p)) return;
  for (const t of looseAt(x.w, p)) heatThing(x, t, level);
  // A flame makes people let go of metal. A blast is over too quickly for that.
  if (level === 2) { const q = ableAt(x.w, p); if (q) dropWeapon(x, q, 'too hot to hold'); }
}
function heatHouse(x: Ctx, p: Pos, level: number, held: boolean) {
  const h = houseOf(x.w, p);
  if (!h || h.fire || h.wet || h.made === 'stone' || x.w.weather === 'damp') return;
  if (level === 1) { if (held && h.made === 'straw') h.smoulders = true; return; }
  if (level < 2) return;
  h.fire = BURN.house; h.smoulders = false;
  say(x, { t: 'fire', at: at(p), text: h.made === 'straw' ? 'The straw roof catches fire.' : 'The house catches fire.' }, front(x, p));
}
/** Somewhere in front of a wall, because nobody can see into it. */
const front = (x: Ctx, p: Pos): Pos => DIRS.map((d) => add(p, d)).find((q) => !isWall(x.w, q)) ?? p;

/** Three turns of fire, and the roof comes down. Where the walls stood there is cover, and there are gaps. */
export function collapse(x: Ctx, h: House) {
  if (h.fallen) return;
  const w = x.w, x1 = h.x + h.w - 1, y1 = h.y + h.h - 1, door = h.x + Math.round((h.w - 1) / 2 - .15 * h.w), c = { x: h.x + (h.w >> 1), y: y1 + 1 };
  // Nobody in the village misses this, smoke or not.
  x.rec.push({ t: 'break', at: c, kind: 'house', text: 'The roof falls in, and the walls go with it.' });
  h.fallen = true; h.fire = 0; h.smoulders = false;
  noise(x, c, 4);
  for (let y = h.y - 1; y <= y1 + 1; y++) for (let q = h.x - 1; q <= x1 + 1; q++) {
    const p = { x: q, y }, out = q < h.x || q > x1 || y < h.y || y > y1;
    if (!inside(w, p) || out && isWall(w, p)) continue;
    const t = tileAt(w, p);
    if (out) { t.smoke = LAST.smoke; continue; }
    Object.assign(t, { ground: 'dirt', height: 0, grass: false, ash: true, smoke: LAST.smoke });
    if (q > h.x && q < x1 && y > h.y && y < y1) t.fire = 2;
    else if (!(y === y1 && q === door) && (q * 3 + y * 5) % 4) makeThing(w, 'ruin', p);
  }
}

/** Twelve geese with opinions, or one with enough for twelve. */
export function geese(x: Ctx, p: Pos, one = false) {
  noise(x, p, 4);
  let n = 0;
  for (const q of x.w.people) if (q.condition === 'able' && flat(q, p) <= 2) { q.concentration = Math.max(0, q.concentration - 25); q.prepared = null; n++; }
  say(x, { t: 'note', at: at(p), kind: 'geese', text: one ? n ? 'The goose is out, and has somebody by the breeches.' : 'The goose looks around, finds nobody worth the trouble, and walks off.' : n ? 'The geese are out. Everybody near them has to look after their own shins.' : 'The geese are out, and offended.' }, p);
}
/** Something fragile arrives, and is not fragile any more. `poured` means that the bottle itself is still whole. */
export function shatter(x: Ctx, p: Pos, t: Tool, poured = false) {
  const w = x.w, wall = isWall(w, p), tile = wall ? undefined : tileAt(w, p), hot = !!tile && (tile.fire > 0 || looseAt(w, p).some((o) => o.burning));
  if (t.kind === 'flour') { say(x, { t: 'note', at: at(p), text: 'The sack bursts, and everything is white.' }, p); for (const q of [p, ...DIRS.map((d) => add(p, d))]) if (!isWall(w, q)) { smoke(x, q); tileAt(w, q).flour = LAST.smoke; if (tileAt(w, q).fire) x.queue.push(() => heatTile(x, q, 2)); } return; }
  if (t.kind === 'goose') { const q = ableAt(w, p); if (q) { q.concentration = Math.max(0, q.concentration - 30); q.prepared = null; } return geese(x, p, true); }
  if (t.kind !== 'bottle') return;
  if (!poured) { noise(x, p, 2); say(x, { t: 'note', at: at(p), text: t.holds ? `Glass, and ${LIQUID[t.holds]}, everywhere.` : 'Glass breaks. Everybody looks.' }, p); }
  if (!t.holds || !tile || isWater(w, p)) return;
  if (t.holds === 'water' || t.holds === 'beer') return soak(x, p);
  if (t.holds === 'brew') { for (const q of [p, ...DIRS.map((d) => add(p, d))]) { smoke(x, q); const o = isWall(w, q) ? undefined : ableAt(w, q); if (o) { o.concentration = Math.max(0, o.concentration - 30); o.prepared = null; } } say(x, { t: 'note', at: at(p), text: 'The smell arrives. People who were busy with something else stop being busy with it.' }, p); return; }
  if (hot) { // Something that burns, into something that burns already.
    say(x, { t: 'flash', at: at(p), text: t.holds === 'powder' ? 'The powder goes up.' : `The ${LIQUID[t.holds]} catches fire in the air.` }, p);
    for (const q of peopleAt(w, p)) if (t.holds === 'powder') harm(x, q, 30, 'flash'); else scorch(x, q, 'burning ' + LIQUID[t.holds]);
    for (const d of DIRS) x.queue.push(() => heatAll(x, add(p, d), 2));
    tile.fire = Math.max(tile.fire, 3); if (t.holds === 'oil') tile.slick = true; return;
  }
  if (!tile.wet || t.holds === 'oil') tile.spill = t.holds;
}
/** Everything a brewing copper holds. It follows the floor, and it does not go through doors that are shut. */
export function flood(x: Ctx, c: Pos, tiles: number) {
  const w = x.w, over = spread(w, [c], 40, tiles, (q) => !isWater(w, q) && levelAt(w, q) <= levelAt(w, c)), oil = over.some((q) => tileAt(w, q).fire && tileAt(w, q).slick);
  for (const q of over) soak(x, q);
  if (oil) for (const q of over) { const t = tileAt(w, q); t.fire = Math.max(t.fire, 2); t.slick = true; }
}
/** A lot of water at once. It runs over the tile and the tiles beside it, but not uphill. */
export function pour(x: Ctx, c: Pos) {
  const w = x.w, over = [c, ...DIRS.map((d) => add(c, d))].filter((q) => inside(w, q) && (isWall(w, q) || levelAt(w, q) <= levelAt(w, c)) && !cornerClosed(w, c, q));
  const oil = over.filter((q) => !isWall(w, q) && tileAt(w, q).fire && tileAt(w, q).slick);
  for (const q of over) soak(x, q);
  if (!oil.length) return;
  // Oil floats. Whoever pours water on it learns that now.
  say(x, { t: 'fire', at: at(oil[0]), text: 'The burning oil floats on the water, and goes where the water goes.' }, oil[0]);
  for (const q of over) { const t = tileAt(w, q); if (!isWall(w, q) && !isWater(w, q)) { t.fire = Math.max(t.fire, 2); t.slick = true; } }
}
export function soak(x: Ctx, p: Pos) {
  if (isWall(x.w, p)) {
    const h = houseOf(x.w, p);
    if (!h) return;
    if (h.fire || h.smoulders) say(x, { t: 'soak', at: at(p), text: 'The water runs down the wall, and the fire in the roof dies.' }, front(x, p));
    h.fire = 0; h.smoulders = false; h.wet = LAST.wet;
    return;
  }
  const t = tileAt(x.w, p);
  if (t.fire && !t.slick) { t.fire = 0; t.smoke = Math.max(t.smoke, LAST.smoke); say(x, { t: 'soak', at: at(p), text: once(x, 'steam') ? 'The fire goes out in a cloud of steam.' : undefined }, p); }
  t.smoulders = false; t.wet = LAST.wet;
  if (t.spill === 'powder' || t.spill === 'brandy') t.spill = 'none';
  t.flour = 0;
  for (const q of looseAt(x.w, p)) { if (q.burning) t.smoke = Math.max(t.smoke, LAST.smoke); q.wet = true; q.dries = LAST.wet; q.burning = false; q.smoulders = false; if (q.fuse) q.fuse = null; }
  for (const q of peopleAt(x.w, p)) q.wet = LAST.wet;
  for (const q of peopleAt(x.w, p)) if (q.weapon && WEAPONS[q.weapon.kind].powder && !q.weapon.jammed) {
    q.weapon.jammed = true;
    say(x, { t: 'note', who: q.id, at: at(p), text: `The powder in ${q.name}'s gun is wet.` }, q);
  }
  say(x, { t: 'soak', at: at(p) }, p);
}
export function noise(x: Ctx, p: Pos, loudness: number) {
  x.rec.push({ t: 'noise', at: at(p), n: loudness });
  hooks.noise(x, p, loudness);
  // Somebody in the village counts on nothing good, and pulls a rope. Everybody hears that.
  const r = x.w.relief; if (r && r.heard === null && loudness >= 4) { r.heard = x.w.round; x.rec.push({ t: 'note', kind: 'bell', at: at(p), text: r.bell }); }
  for (const f of ['red', 'blue'] as const) {
    if (x.w.people.some((q) => q.faction === f && q.condition === 'able' && flat(q, p) <= Math.min(EARSHOT + 5, 5 * loudness))) x.w.heard[f] = { ...at(p), round: x.w.round };
  }
}
export function smoke(x: Ctx, p: Pos) {
  if (isWall(x.w, p)) return;
  tileAt(x.w, p).smoke = LAST.smoke;
  x.rec.push({ t: 'smoke', at: at(p) });
}
/** A push on the air, over three tiles in a row. */
export function gust(x: Ctx, from: Pos, dir: number, strength: number) {
  const d = DIRS[dir], w = x.w;
  const row = [0, 1, 2].slice(0, 3 * strength).map((i) => add(from, d, i)).filter((p) => inside(w, p) && !isWall(w, p));
  const moved = row.filter((p) => tileAt(w, p).smoke).map((p) => {
    const n = tileAt(w, p).smoke;
    tileAt(w, p).smoke = 0;
    let q = p;
    for (let i = 0; i < 2; i++) { const nx = add(q, d); if (isWall(w, nx)) break; q = nx; }
    return { q, n };
  });
  for (const { q, n } of moved) tileAt(w, q).smoke = Math.max(tileAt(w, q).smoke, n);
  // Loose snow goes with the wind, and shows what was below it.
  for (const p of row) for (const q of [p, add(p, DIRS[(dir + 2) % 8]), add(p, DIRS[(dir + 6) % 8])]) if (onIce(w, q)) tileAt(w, q).snow = false;
  for (const p of row) {
    const q = ableAt(w, p);
    if (q?.hat) { q.hat = false; q.concentration = Math.max(0, q.concentration - 10); say(x, { t: 'note', who: q.id, at: at(p), text: `${q.name}'s hat leaves without them.` }, p); }
  }
  say(x, { t: 'gust', at: at(from), from: add(from, d, 2), text: moved.length ? 'A gust carries the smoke away.' : 'A gust passes.' }, from);
  for (const p of row) {
    // Air makes embers burn, and drives flames onwards.
    if (tileAt(w, p).smoulders) x.queue.push(() => heatTile(x, p, 2, true));
    for (const t of looseAt(w, p)) if (t.smoulders) x.queue.push(() => heatThing(x, t, 2));
    if (tileAt(w, p).fire || looseAt(w, p).some((t) => t.burning)) x.queue.push(() => heatAll(x, add(p, d), 2, true));
  }
}

// ---- Ice ----

/** What rests on a tile. Lying down spreads the weight, and somebody on the shoulders doubles it. */
export function loadAt(w: World, p: Pos): number {
  const riders = new Set(w.things.map((t) => t.rider)), carried = new Set(w.people.map((q) => q.carries));
  let n = 0;
  for (const q of w.people) if (q.condition !== 'dead' && !q.inWater && same(q, p) && !riders.has(q.id) && !carried.has(q.id)) n += (q.low || q.condition === 'down' ? 1 : 2) + (q.carries ? 2 : 0) + (q.holding?.startsWith('chest') ? 1 : 0);
  for (const t of w.things) if (!t.holder && !t.hangs && same(t, p)) n += t.mass === 'medium' ? 2 + (t.rider ? 1 : 0) : t.mass === 'heavy' ? 4 : 0;
  return n;
}
/** Somebody or something comes to rest here. The ice holds, cracks or breaks, and it is never a matter of luck. */
export function tread(x: Ctx, p: Pos, impact = 0) {
  if (!onIce(x.w, p)) return;
  const t = tileAt(x.w, p), load = loadAt(x.w, p);
  if (!load) return;
  if (load + impact > t.ice) return breakIce(x, p);
  if (load + impact === t.ice) { t.ice--; t.snow = false; say(x, { t: 'note', at: at(p), kind: 'crack', text: once(x, 'crack') ? 'The ice cracks, and holds.' : undefined }, p); }
}
export function breakIce(x: Ctx, p: Pos, quietly = false) {
  const w = x.w;
  if (!onIce(w, p)) return;
  Object.assign(tileAt(w, p), { ground: 'water', ice: 0, snow: false });
  if (!quietly) { say(x, { t: 'break', at: at(p), kind: 'ice', text: 'The ice breaks.' }, p); noise(x, p, 2); }
  for (const d of DIRS) { const q = add(p, d); if (onIce(w, q) && tileAt(w, q).ice > 1) tileAt(w, q).ice--; }
  for (const t of w.things.filter((o) => !o.holder && !o.hangs && o.mass !== 'fixed' && same(o, p))) sink(x, t);
  for (const q of w.people) if (q.condition !== 'dead' && same(q, p) && !q.inWater) plunge(x, q, p);
}
function sink(x: Ctx, t: Thing, how = 'goes through the ice') {
  const who = t.rider && x.w.people.find((q) => q.id === t.rider), p = at(t);
  say(x, { t: 'soak', at: p, kind: 'splash', text: `The ${nameOf(t)} ${how}.` }, p);
  removeThing(x.w, t.id);
  if (who) plunge(x, who, p);
}
/** Into the river, under the ice, in winter. */
export function plunge(x: Ctx, p: Person, into: Pos) {
  if (p.condition === 'dead') return;
  const load = p.carries ? x.w.people.find((q) => q.id === p.carries) : undefined;
  p.x = into.x; p.y = into.y; p.inWater = COLD.turns; p.wet = LAST.wet + 1; p.low = true; p.prepared = null; p.carries = null; p.tows = null;
  for (const t of x.w.things) if (t.rider === p.id) t.rider = null;
  if (p.weapon && WEAPONS[p.weapon.kind].powder) p.weapon.jammed = true;
  say(x, { t: 'soak', who: p.id, at: at(into), kind: 'splash', text: `${p.name} goes into the river.` }, into);
  if (load) plunge(x, load, into);
}
/** Out of the water and onto the ice, flat on the belly. */
export function haulOut(x: Ctx, p: Person, to: Pos) {
  p.inWater = 0; p.low = true; p.x = to.x; p.y = to.y;
  say(x, { t: 'step', who: p.id, from: at(p), at: at(to), kind: 'jump', text: `${p.name} is out of the water.` }, to);
  tread(x, to);
}
/** Nothing on ice can take a push back. Whoever pushes, or pulls, moves as well, unless they hold on to something. */
export function recoil(x: Ctx, p: Person, dir: number, strength: number) {
  if (dir < 0 || p.condition !== 'able' || !onIce(x.w, p) || anchored(x.w, p) || p.tools.some((t) => t.kind === 'spikes')) return;
  const n = strength - (p.low ? 1 : 0);
  if (n <= 0) return;
  const start = at(p), tr = track(x.w, start, dir, n, false, p.id);
  if (tr.path.length) { const end = tr.path[tr.path.length - 1]; p.x = end.x; p.y = end.y; say(x, { t: 'push', who: p.id, from: start, at: end, text: `The ice gives ${p.name} nothing to stand against. They slide the other way.` }, end); bring(x, p); }
  if (tr.end === 'splash' && tr.into) return plunge(x, p, tr.into);
  if (tr.path.length) tread(x, p);
}
const bring = (x: Ctx, p: Person) => { const q = p.carries && x.w.people.find((o) => o.id === p.carries); if (q) { q.x = p.x; q.y = p.y; } };
/** What somebody hears when something hard meets the ice. */
export function ring(x: Ctx, p: Pos, reach = 1) {
  const t = tileAt(x.w, p);
  for (let y = p.y - reach; y <= p.y + reach; y++) for (let q = p.x - reach; q <= p.x + reach; q++) if (onIce(x.w, { x: q, y })) tileAt(x.w, { x: q, y }).snow = false;
  say(x, { t: 'note', at: at(p), text: t.ice >= 4 ? 'It rings like a plate.' : t.ice === 3 ? 'A dull knock.' : t.ice === 2 ? 'It sounds hollow, and a line runs away from it.' : 'It goes straight through.' }, p);
  if (t.ice <= 1) breakIce(x, p);
}

// ---- Pushes ----

type Track = { path: Pos[]; end: 'free' | 'fall' | 'stopped' | 'splash'; into: Pos | null; left: number };

function track(w: World, from: Pos, dir: number, plain: number, light: boolean, self: string): Track {
  const path: Pos[] = [];
  let cur = from;
  for (let i = 0; i < plain; i++) {
    const nx = add(cur, DIRS[dir]);
    if (isWater(w, nx) && !cornerClosed(w, cur, nx)) return { path, end: 'splash', into: nx, left: 0 };
    if (isWall(w, nx) || cornerClosed(w, cur, nx) || blockerAt(w, nx) || levelAt(w, nx) > levelAt(w, cur)) {
      return { path, end: 'stopped', into: nx, left: plain - i };
    }
    const q = ableAt(w, nx);
    if (q && q.id !== self) {
      if (light) { path.push(nx); return { path, end: 'stopped', into: nx, left: plain - i }; }
      return { path, end: 'stopped', into: nx, left: plain - i };
    }
    path.push(nx);
    if (levelAt(w, nx) < levelAt(w, cur)) return { path, end: 'fall', into: nx, left: plain - i };
    cur = nx;
  }
  return { path, end: 'free', into: null, left: 0 };
}
/** Chance moves the end by one tile, but never into or past something the plain push would not meet. */
function vary(x: Ctx, tr: Track, from: Pos, dir: number, self: string): Pos[] {
  if (tr.end !== 'free' || !tr.path.length) return tr.path;
  const t = x.v.tiles();
  // On thin ice a tile decides everything, so there chance neither dooms anybody nor saves them.
  const weak = (p: Pos) => onIce(x.w, p) && tileAt(x.w, p).ice < 3;
  if (weak(tr.path[tr.path.length - 1])) return tr.path;
  if (t < 0 && tr.path.length > 1 && !weak(tr.path[tr.path.length - 2])) return tr.path.slice(0, -1);
  if (t > 0) {
    const last = tr.path[tr.path.length - 1], more = track(x.w, last, dir, 1, false, self);
    const thin = more.path[0] && weak(more.path[0]);
    if (more.end === 'free' && !tileAt(x.w, more.path[0]).fire && !thin) return [...tr.path, more.path[0]];
  }
  return tr.path;
}

export function pushPerson(x: Ctx, p: Person, dir: number, strength: number, max = Infinity) {
  if (strength <= 0 || dir < 0 || p.condition === 'dead') return;
  // Whoever lies on a sledge moves with it.
  const under = x.w.things.find((o) => o.rider === p.id);
  if (under) return pushThing(x, under, dir, strength, max === Infinity ? {} : { gentle: true, max });
  const w = x.w, start = at(p), t = tileAt(w, p);
  // On ice a push goes on and on, and further still for somebody who lies flat.
  const slip = onIce(w, start) || p.inWater ? (p.low || p.condition !== 'able' ? 3 : 2) : 1;
  const plain = Math.min(max, (strength + (t.wet || t.spill === 'oil' ? 1 : 0)) * slip);
  const swam = p.inWater > 0;
  const tr = track(w, start, dir, plain, false, p.id);
  const path = vary(x, tr, start, dir, p.id);
  if (path.length) {
    const end = path[path.length - 1];
    p.x = end.x; p.y = end.y; p.inWater = 0; bring(x, p);
    // Pushed off somebody's shoulders.
    for (const o of w.people) if (o.carries === p.id) o.carries = null;
    for (const o of w.things) if (o.rider === p.id) o.rider = null;
    if (p.prepared?.kind !== 'overwatch') p.prepared = null;
    say(x, { t: 'push', who: p.id, from: start, at: end, text: swam ? `${p.name} comes out of the water, and slides ${path.length} tile${path.length > 1 ? 's' : ''} over the ice.` : slip > 1 ? `${p.name} slides ${path.length} tile${path.length > 1 ? 's' : ''} over the ice.` : path.length === 1 ? `${p.name} ${p.condition === 'able' ? 'stumbles' : 'slides'} 1 tile.` : `${p.name} is thrown ${path.length} tiles.` }, end);
    if (tr.end !== 'splash') { tread(x, end); swept(x, p); }
  }
  if (tr.end === 'splash' && tr.into && w.breakup) { plunge(x, p, tr.into); return; }
  if (tr.end === 'splash' && tr.into) {
    // The river keeps what they held, and gives them back on the bank.
    say(x, { t: 'soak', who: p.id, at: tr.into, kind: 'splash', text: `${p.name} goes into the river and crawls out soaked and empty-handed.` }, p);
    p.weapon = null; p.prepared = null; p.grenades = 0; p.concentration = 0; p.stamina = Math.max(0, p.stamina - 40);
    if (p.holding) removeThing(w, p.holding);
    if (p.condition === 'able') p.low = true;
  }
  if (max !== Infinity) return;
  if (tr.end === 'stopped' && tr.into) collide(x, p, null, tr.into, tr.left);
  if (tr.end === 'fall') {
    const before = path.length > 1 ? path[path.length - 2] : start;
    fall(x, levelAt(w, before) - levelAt(w, p), p, null);
  }
}

export function pushThing(x: Ctx, t: Thing, dir: number, strength: number, opts: { gentle?: boolean; max?: number } = {}) {
  if (strength <= 0 || dir < 0 || t.hangs || !x.w.things.includes(t)) return;
  const w = x.w, light = t.mass === 'light', start = at(t);
  let plain = light ? 4 * strength : t.mass === 'medium' ? strength : t.mass === 'heavy' && t.rolls ? Math.floor(strength / 2) : 0;
  if (onIce(w, start)) plain *= light ? 2 : 3;
  plain = Math.min(plain, opts.max ?? Infinity);
  if (plain <= 0) return;
  const blocks = t.blocks;
  t.blocks = false;
  const tr = track(w, start, dir, plain, light, t.id);
  const path = opts.gentle ? tr.path : vary(x, tr, start, dir, t.id);
  t.blocks = blocks;
  if (path.length) {
    const end = path[path.length - 1];
    for (const q of [start, ...path]) leak(x, t, q);
    t.x = end.x; t.y = end.y;
    const rider = t.rider && w.people.find((q) => q.id === t.rider);
    if (rider) { rider.x = end.x; rider.y = end.y; }
    say(x, { t: 'push', thing: t.id, from: start, at: end, text: `The ${nameOf(t)} ${onIce(w, start) ? 'slides' : 'rolls'} ${path.length} tile${path.length > 1 ? 's' : ''}.` }, end);
  }
  if (tr.end === 'splash' && tr.into && t.rider) { t.x = tr.into.x; t.y = tr.into.y; sink(x, t); return; }
  if (tr.end === 'splash' && tr.into) {
    say(x, { t: 'soak', at: tr.into, kind: 'splash', text: `The ${nameOf(t)} splashes into the river${t.fuse ? ' and goes out' : ''}.` }, t);
    removeThing(w, t.id);
    return;
  }
  if (tr.end === 'stopped' && tr.into && !opts.gentle) collide(x, null, t, tr.into, tr.left);
  if (tr.end === 'fall') fall(x, 1, null, t);
  rest(x, t);
  if (path.length && !light) tread(x, t);
}

/** An open cask leaves a trail. */
export function leak(x: Ctx, t: Thing, p: Pos) {
  if (!t.leaks || isWall(x.w, p) || isWater(x.w, p)) return;
  if (t.kind === 'water-barrel') return soak(x, p);
  const tile = tileAt(x.w, p);
  if (t.kind === 'powder-cask' && !t.wet && !tile.wet) tile.spill = 'powder';
  if (t.kind === 'oil-cask') tile.spill = 'oil';
}
/** Whatever stops something early shares a hit with it. */
function collide(x: Ctx, p: Person | null, t: Thing | null, into: Pos, left: number) {
  const light = t?.mass === 'light';
  const n = light ? 5 : Math.min(45, 15 * left);
  const other = ableAt(x.w, into), block = blockerAt(x.w, into);
  if (p && block?.kind === 'vat') {
    p.concentration = 0; p.prepared = null;
    if (p.weapon && WEAPONS[p.weapon.kind].powder) p.weapon.jammed = true;
    say(x, { t: 'soak', who: p.id, at: at(into), kind: 'splash', text: `${p.name} goes into the vat head first. It takes them a moment to come out, and longer to forget.` }, p);
    return;
  }
  if (p) {
    harm(x, p, n, 'collision');
    // Bags are not made for this.
    const glass = p.tools.findIndex((o) => o.kind === 'bottle');
    if (glass >= 0 && n >= 15) { const [o] = p.tools.splice(glass, 1); say(x, { t: 'note', who: p.id, at: at(p), text: `Something in ${p.name}'s bag breaks.` }, p); shatter(x, p, o, true); }
  }
  if (t && !light) hitThing(x, t, n);
  if (other && other !== p) harm(x, other, n, 'collision');
  else if (block && block !== t) hitThing(x, block, n);
}
function fall(x: Ctx, levels: number, p: Person | null, t: Thing | null) {
  const place = p ?? t!;
  const n = 30 * Math.max(1, levels) * (t ? (t.mass === 'light' ? 0.5 : t.mass === 'heavy' ? 2 : 1) : 1);
  const below = peopleAt(x.w, place).filter((q) => q !== p);
  say(x, { t: 'fall', who: p?.id, thing: t?.id, at: at(place), text: p ? `${p.name} falls.` : undefined }, place);
  if (p) harm(x, p, n, 'fall');
  if (t) hitThing(x, t, n);
  for (const q of below) harm(x, q, n, 'something falls on them');
}

/** The hanging load comes down on whatever is below. */
export function dropLoad(x: Ctx, by: string) {
  const net = x.w.things.find((t) => t.hangs?.by === by);
  if (!net?.hangs) return;
  const n = 30 * net.hangs.level * 2, p = at(net);
  net.hangs = null;
  say(x, { t: 'break', thing: net.id, at: p, kind: 'net', text: 'The net of stone comes down!' }, p);
  noise(x, p, 4);
  for (const q of peopleAt(x.w, p)) harm(x, q, n, 'falling stone');
  for (const t of looseAt(x.w, p)) if (t !== net) hitThing(x, t, n);
  const stands = ableAt(x.w, p);
  if (stands) {
    const free = DIRS.map((d) => add(p, d)).find((q) => canStand(x.w, q) && levelAt(x.w, q) <= levelAt(x.w, p));
    if (free) { const from = at(stands); stands.x = free.x; stands.y = free.y; say(x, { t: 'push', who: stands.id, from, at: free }, free); }
  }
  removeThing(x.w, net.id);
  if (!ableAt(x.w, p)) makeThing(x.w, 'rubble', p);
}

// ---- Things that fly ----

export type Flight = {
  from: Pos; to: Pos; strength: number; shooter: Person | null; why: string;
  targetPerson?: Person | null; targetThing?: Thing | null;
  /** Instead of harm, for a called shot. */
  effect?: (p: Person, strength: number) => void;
  kind: string;
};

const turned = (a: number, b: number) => { const d = Math.abs(a - b) % 8; return Math.min(d, 8 - d); };

/** A straight flight that meets whatever is in the way. Returns where it ends. */
/** Did nothing come of it that anybody would notice? */
export function quietly(x: Ctx, act: () => void): boolean {
  const before = x.rec.length, waiting = x.queue.length; act();
  return x.queue.length === waiting && !x.rec.slice(before).some((e) => e.text);
}
export function fly(x: Ctx, f: Flight): Pos {
  const w = x.w, high = levelAt(w, f.from);
  let path = line(f.from, f.to), prev = f.from, s = f.strength, bent = false;
  const travel = dirTo(f.from, f.to);
  let end = f.from;
  const shotEntry: Entry = { t: 'shot', from: at(f.from), at: at(f.to), kind: f.kind };
  say(x, shotEntry, f.from);
  for (let i = 0; i < path.length; i++) {
    let p = path[i];
    if (!bent && f.shooter) {
      const guard = w.people.find((q) => q.condition === 'able' && q.prepared?.kind === 'deflect' && q.faction !== f.shooter!.faction
        && flat(q, p) <= 1 && turned(q.prepared.from, dirTo(p, f.from)) <= 1);
      if (guard && guard.prepared?.kind === 'deflect') {
        bent = true;
        const side = (guard.prepared.from + (guard.prepared.bend === 'left' ? 6 : 2)) % 8;
        const shifted = add(p, DIRS[side]);
        say(x, { t: 'note', who: guard.id, at: at(p), text: `${guard.name} bends the shot aside.` }, p);
        const rest_: Pos[] = [];
        for (let n = 0, q = shifted; n < 14 && inside(w, q); n++, q = add(q, DIRS[travel])) rest_.push(q);
        shotEntry.at = at(p);
        x.rec.push({ t: 'shot', from: at(p), at: rest_.at(-1) ?? at(p), kind: f.kind, seenBy: shotEntry.seenBy });
        path = rest_; i = 0;
        if (!path.length) return end;
        p = path[0]; prev = p;
      }
    }
    if (isWall(w, p) || cornerClosed(w, prev, p)) { x.rec.push({ t: 'miss', at: at(p), text: undefined }); return end; }
    const last = !bent && i === path.length - 1;
    const c = coverAt(w, p);
    if (last && f.targetThing) {
      const t = f.targetThing, hard = ['cannon', 'ball', 'iron-door', 'copper', 'lion', 'well', 'low-wall'].includes(t.kind);
      if (quietly(x, () => hitThing(x, t, s))) say(x, { t: 'note', at: at(p), text: hard || !['bolt', 'shot'].includes(f.why) ? `The ${f.why} bounces off the ${nameOf(t)}.` : f.why === 'bolt' ? `The bolt sticks in the ${nameOf(t)}.` : `There is a hole in the ${nameOf(t)} now.` }, p);
      return p;
    }
    if (c) {
      const target = bent ? null : f.targetPerson ?? ableAt(w, f.to) ?? null;
      const beside = i === path.length - 2 && high <= levelAt(w, f.to);
      if (bent || last || (c.cover === 'high' && i > 0) || (c.cover === 'low' && beside)) {
        const after = afterCover(s, c, bent || last ? null : target);
        const taken = s - after;
        s = after;
        if (taken) hitThing(x, c, taken);
        if (s <= 0) { say(x, { t: 'miss', at: at(p), text: `The ${nameOf(c)} stops it.` }, p); return prev; }
        if (taken && f.shooter) say(x, { t: 'note', at: at(p), text: `The ${nameOf(c)} takes a part of it.` }, p);
      }
    }
    const here = ableAt(w, p);
    if (here && here !== f.shooter && (last || !here.low)) {
      if (last && f.effect && here === f.targetPerson) f.effect(here, s);
      else harm(x, here, s, last ? f.why : `${f.why}, in the way`);
      return p;
    }
    if (last && f.targetPerson && f.targetPerson.condition === 'down' && same(f.targetPerson, p)) { harm(x, f.targetPerson, s, f.why); return p; }
    end = p; prev = p;
  }
  return end;
}
