// GENERATED STUB: the sentences about people and places in this file were written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
import type { Action, Entry, FactionId, Person, Pos, Resolved, Thing, ToolKind, Variation, World } from './types.ts';
import { BASIC, type Cost, EARSHOT, FARTHEST, fullConcentration, fullStamina, FUSE_TURNS, kineticReach, LAST, preciseReach, RUN, SAFE_STAMINA, SKILLS, SWEEP, TOSS, WEAPONS } from './data.ts';
import {
  braced, overhead, able, ableAt, add, at, blockerAt, canStand, cornerClosed, coverAt, dirTo, DIRS, distance, feud, flat, hostile, inside, isOut, isWall, isWater,
  key, levelAt, line, makeThing, onIce, outside, person, removeThing, rises, same, shut, thing, tileAt,
} from './world.ts';
import { notice, perceivedBy, seesPerson, sideSeesPerson, sideSeesPlace, visibility } from './sight.ts';
import {
  type Ctx, breakIce, die, haulOut, recoil, ring, tread, scorch, drain, dropLoad, dropWeapon, fly, goDown, gust, harm, heatThing, heatTile, hitThing, nameOf, noise, pushPerson, quietly,
  pour, pushThing, say, shatter, smoke, tire, toolName, strike, swept } from './react.ts';
import { climb, exchange, find, isWeapon, itemAt, laden, leave, putAside, reachOf, stow, takeOut, takes, toolOf, useTool } from './tools.ts';
import { lender, WHEEL } from './machines.ts';
import { callForHelp, handle, inVain, musing, spark, stubborn, tamper } from './tinker.ts';

export type Price = { stamina: number; concentration: number; kinetic: boolean };
const price = (c: readonly [number, number], kinetic = false): Price => ({ stamina: c[0], concentration: c[1], kinetic });

export const weaponOf = (p: Person) => WEAPONS[p.weapon?.kind ?? 'fists'];
export const isLoaded = (p: Person) => !!p.weapon && weaponOf(p).shot && p.weapon.unloaded === 0 && !p.weapon.jammed;
export const throwDistance = (w: World, a: Pos, b: Pos) => Math.max(1, 6 + 2 * (levelAt(w, a) - levelAt(w, b)));
/** A bad leg, a person on the shoulders or a chest in the arms: each of them halves a move. */
const first_ = (p: Person) => p.name.replace(/^(Brother \w+|\S+).*$/, '$1');
const slowed = (p: Person) => !!(p.legHurt || p.carries || p.tows || p.holding?.startsWith('chest'));
/** How many tiles one price pays for. */
export const strideOf = (p: Person) => (slowed(p) ? 1 : 3);
/** What a way of so many tiles costs: stamina, then concentration. */
export function wayPrice(p: Person, type: 'walk' | 'crawl', tiles: number): Cost {
  const [stamina, concentration] = BASIC[type], n = Math.ceil(tiles / strideOf(p));
  return [stamina * n, concentration * n];
}
/** The longest way in one order. */
export const stepsOf = (p: Person, type: 'walk' | 'crawl') => (type === 'crawl' ? strideOf(p) : slowed(p) ? 3 : 6);
const full = (p: Person) => (p.carries ? 'is carrying someone' : p.holding?.startsWith('chest') ? 'is carrying a chest' : null);

const farther = (w: World, p: Person, to: Pos) => {
  const over = distance(w, p, to) - weaponOf(p).range;
  return over > 0 ? 10 * Math.ceil(over / 2) : 0;
};
/** Handling a burning fuse takes extra attention, once per turn, and not from whoever just lit it. */
export function fuseExtra(w: World, p: Person, t: Thing | undefined): number {
  if (!t?.fuse || p.handled.includes(t.id) || (t.fuse.litBy === p.id && t.fuse.litRound === w.round)) return 0;
  return t.fuse.left >= 2 ? 20 : 40;
}
const placeOf = (w: World, id: string): Pos | undefined => {
  const p = person(w, id) ?? thing(w, id);
  if (p && 'holder' in p && p.holder) return person(w, p.holder);
  if (p) return p;
  const m = /^(\d+),(\d+)$/.exec(id);
  const at_ = m && { x: +m[1], y: +m[2] };
  return at_ && inside(w, at_) ? at_ : undefined;
};
/** Nobody sees into a wall. Its face can be seen from the tile in front of it. */
const faceOf = (w: World, p: Pos, to: Pos): Pos => (isWall(w, to) ? line(p, to).at(-2) ?? p : to);
const climbs = (w: World, from: Pos, path: Pos[]) => {
  let n = 0, a = from;
  for (const p of path) { n += Math.max(0, levelAt(w, p) - levelAt(w, a)); a = p; }
  return n;
};

/** The price after a flywheel close by has given what it can. */
export function priceOf(w: World, a: Action): Price {
  const c = fullPrice(w, a), p = person(w, a.who)!, t = c.kinetic && c.stamina ? lender(w, p) : undefined;
  return t ? { ...c, stamina: Math.max(0, c.stamina - t.wound) } : c;
}
function fullPrice(w: World, a: Action): Price {
  const p = person(w, a.who)!;
  const skill = (k: keyof typeof SKILLS) => price(SKILLS[k].cost, SKILLS[k].kinetic);
  const plus = (c: Price, concentration: number, stamina = 0): Price => ({ ...c, concentration: c.concentration + concentration, stamina: c.stamina + stamina });
  switch (a.type) {
    case 'walk': case 'crawl': { const [stamina, concentration] = wayPrice(p, a.type, Math.max(1, a.path.length)); return plus(price([stamina, concentration]), 0, 10 * climbs(w, p, a.path)); }
    case 'jump': return price(BASIC.jump);
    case 'stance': return price(BASIC.stance);
    case 'pick-up': return plus(price(BASIC['pick-up']), fuseExtra(w, p, thing(w, a.item)));
    case 'drop': return price(BASIC.drop);
    case 'throw': return plus(price(BASIC.throw), fuseExtra(w, p, thing(w, p.holding ?? '')));
    case 'attack': {
      const to = placeOf(w, a.target);
      return weaponOf(p).shot ? plus(price(BASIC.shot), to ? farther(w, p, to) : 0) : price(weaponOf(p).strike);
    }
    case 'shoot-at': return plus(price(BASIC.shot), farther(w, p, a.to));
    case 'shove': return price(BASIC.shove);
    case 'handle': return plus(price(BASIC.use), 0, thing(w, a.target)?.kind === 'flywheel' && thing(w, a.target)!.wound < WHEEL.full ? WHEEL.sweat : 0);
    case 'use': case 'tool': return price(BASIC.use);
    case 'take-out': { const t = p.tools[a.slot]?.weapon; return price(!t ? BASIC['pick-up'] : WEAPONS[t.kind].quick || weaponOf(p).quick ? BASIC.draw : BASIC.switch); }
    case 'stow': return price(p.holding && !a.weapon ? BASIC['pick-up'] : weaponOf(p).quick ? BASIC.draw : BASIC.switch);
    case 'give': case 'swap': return price(BASIC.swap);
    // Opening the hand is easy. Digging in a bag is not.
    case 'leave': return price(a.slot < 0 ? BASIC.drop : BASIC['pick-up']);
    case 'tend': return price(BASIC.tend);
    case 'tie': return price(BASIC.tie);
    case 'reload': return price(weaponOf(p).reload);
    case 'nudge': return plus(price(BASIC.nudge, true), fuseExtra(w, p, thing(w, a.target)));
    case 'gust': return price(BASIC.nudge, true);
    case 'hurl': return plus(skill('hurl'), fuseExtra(w, p, thing(w, a.item)));
    case 'pull': {
      const t = thing(w, a.target), lift = t && (t.mass === 'heavy' || t.mass === 'fixed') ? Math.max(0, levelAt(w, t) - levelAt(w, p)) : 0;
      return plus(skill('pull'), fuseExtra(w, p, t), 10 * lift);
    }
    case 'spark': return plus(skill('spark'), fuseExtra(w, p, thing(w, a.target)));
    case 'read': { const t = thing(w, a.target); return t && (w.factsOf[t.id] ?? 0) < factsAbout(t).length ? price([0, 15 * (w.factsRead + 1)]) : skill('read'); }
    case 'called-shot': { const to = placeOf(w, a.target); return plus(skill('called-shot'), to && weaponOf(p).shot ? farther(w, p, to) : 0); }
    case 'dive': return price(BASIC.dive);
    case 'parry': return price(BASIC.parry);
    case 'slash': return price(BASIC.slash);
    case 'sweep': return price(p.swinging ? SWEEP.on : SWEEP.begin);
    default: return skill(a.type);
  }
}
/** Health a kinetic burns when an action needs more stamina than there is. */
export function overcharge(p: Person, c: Price): number {
  return Math.max(0, c.stamina - p.stamina, c.stamina + p.spent - SAFE_STAMINA);
}

/** The first unmet requirement, in words, or null. */
export function objection(w: World, a: Action): string | null {
  const p = person(w, a.who);
  if (!able(p)) return 'is not able to act';
  if (p.inWater && a.type !== 'jump') return 'is in the water';
  if (p.inWell && a.type !== 'jump' && a.type !== 'handle') return 'is holding on to a rope';
  const c = priceOf(w, a);
  const w8 = weaponOf(p);
  const need = (id: SkillKey) => (p.skills.includes(id) ? null : 'has not learned this');
  const grip = (id: string): string | null => {
    const to = placeOf(w, id);
    if (!to) return 'nothing there';
    if (distance(w, p, to) > kineticReach(p)) return `out of kinetic reach (${kineticReach(p)} tiles)`;
    const q = person(w, id);
    return (q ? sideSeesPerson(w, p.faction, q) : sideSeesPlace(w, p.faction, faceOf(w, p, to))) ? null : 'out of sight for everybody in the team now';
  };
  const precise = (to: Pos, low = false): string | null => {
    if (same(p, to)) return null;
    if (distance(w, p, to) > preciseReach(p)) return `out of precise reach (${preciseReach(p)} tiles)`;
    return visibility(w, p, faceOf(w, p, to), low) === 'clear' ? null : 'needs a clear view of it, with their own eyes';
  };
  /** What stands between two people who want to throw each other something. */
  const between = (to: Pos): string | null => {
    let prev: Pos = p;
    for (const q of line(p, to)) { if (isWall(w, q) || cornerClosed(w, prev, q)) return 'a wall is in the way'; const s = w.things.find((t) => shut(t) && same(t, q)); if (s) return `the ${nameOf(s)} is in the way`; prev = q; }
    return null;
  };
  /** Hands do not go around the corner of a house. */
  const corner = (to: Pos) => (distance(w, p, to) <= 1 && !isWall(w, to) && cornerClosed(w, p, to) ? 'a wall is in the way' : null);
  const upright = () => (p.low ? 'has to stand up first' : null);
  const shootable = (to: Pos, inArea = false): string | null => {
    if (!w8.shot) return 'needs a crossbow or a gun';
    if (p.weapon!.jammed) return 'weapon is jammed';
    if (p.weapon!.unloaded) return 'weapon is not loaded';
    if (!inArea && distance(w, p, to) > 2 * w8.range) return 'too far away';
    return null;
  };
  const melee = (id: string): string | null => {
    const to = placeOf(w, id);
    if (!to) return 'nothing there';
    if (upright()) return upright();
    const r = w8.shot ? 1 : w8.range;
    if (distance(w, p, to) > r) return `out of reach (${r} tile${r > 1 ? 's' : ''})`;
    let prev: Pos = p;
    for (const q of line(p, to)) { if (isWall(w, q) || cornerClosed(w, prev, q)) return 'a wall is in the way'; prev = q; }
    return null;
  };
  /** What is wrong with a way on foot. */
  const way = (path: Pos[]): string | null => {
    if (p.walked + path.length > FARTHEST) return `nobody walks more than ${FARTHEST} tiles in one turn`;
    let cur: Pos = p;
    for (const q of path) {
      if (flat(cur, q) !== 1 || isWall(w, q) || cornerClosed(w, cur, q)) return 'the way is blocked';
      if (blockerAt(w, q)) return 'something is in the way';
      const up = levelAt(w, q) - levelAt(w, cur);
      if (up < 0) return 'too steep to walk, try jumping';
      if (up > 1) return 'too high';
      const o = ableAt(w, q);
      if (o && hostile(w, o, p)) return 'an enemy is in the way';
      cur = q;
    }
    return canStand(w, cur, p.id) ? null : 'someone is standing there';
  };
  type SkillKey = Person['skills'][number];

  const why = ((): string | null => {
    switch (a.type) {
      case 'walk': case 'crawl': {
        if (!a.path.length) return 'nowhere to go';
        if (a.type === 'crawl' !== p.low) return p.low ? 'can only crawl while crouching' : 'can only crawl while crouching';
        if (a.path.length > stepsOf(p, a.type)) return 'too far';
        return way(a.path);
      }
      case 'jump': {
        if (!p.inWater && (upright() ?? full(p))) return upright() ?? full(p);
        if (coverAt(w, a.to)?.kind === 'well' && flat(p, a.to) <= 1) return w.people.filter((q) => q.inWell).length >= (coverAt(w, a.to)!.roped ? 3 : 2) ? `${coverAt(w, a.to)!.roped ? 'three' : 'two'} people are in there already` : null;
        if (p.inWater) return flat(p, a.to) > 1 ? 'too far' : isWall(w, a.to) || isWater(w, a.to) || !canStand(w, a.to, p.id) ? 'nothing to climb onto' : null;
        const n = flat(p, a.to), down = levelAt(w, p) - levelAt(w, a.to);
        // Whoever wants to jump into the river may do so.
        if (isWall(w, a.to) || !isWater(w, a.to) && !canStand(w, a.to, p.id) || cornerClosed(w, p, a.to)) return 'no place to land';
        if (down < 0) return 'too high';
        if (n <= 1) return null;
        if (n !== 2) return 'too far';
        const mid = line(p, a.to)[0];
        return isWall(w, mid) || blockerAt(w, mid) && !isWater(w, mid) ? 'cannot jump over that' : null;
      }
      case 'stance': return null;
      case 'pick-up': {
        const t = thing(w, a.item);
        if (!t || t.holder || t.hangs) return 'nothing to pick up';
        if (t.mass !== 'light') return 'too heavy';
        if (distance(w, p, t) > 1) return 'out of reach (1 tile)';
        if (corner(t)) return corner(t);
        if (t.kind === 'weapon') return full(p) ?? (p.weapon || !laden(p) ? null : 'has no room for it');
        if (t.kind === 'tool' || t.kind === 'line') return laden(p) ? 'has no room for it' : null;
        return p.holding ? 'no free hand' : null;
      }
      case 'drop': return p.holding || p.carries || p.tows ? null : 'holds nothing';
      case 'throw': {
        if (!p.holding) return 'holds nothing to throw';
        if (full(p)) return 'too heavy to throw';
        if (thing(w, p.holding)?.kind === 'ball' && flat(p, a.to) > 2) return 'too heavy to throw that far';
        if (!inside(w, a.to) || isWall(w, a.to)) return 'cannot land there';
        return flat(p, a.to) > throwDistance(w, p, a.to) ? `too far to throw (${throwDistance(w, p, a.to)} tiles)` : null;
      }
      case 'attack': {
        if (a.target === p.id) return 'would rather not';
        if (full(p)) return full(p);
        const to = placeOf(w, a.target);
        if (!to) return 'nobody there';
        if (w8.both && p.holding) return 'needs both hands for that';
        if (!w8.shot) return melee(a.target);
        const s = shootable(to);
        if (s) return s;
        const q = person(w, a.target);
        return (q ? seesPerson(w, p, q) : visibility(w, p, to) !== 'hidden') ? null : 'cannot see the target';
      }
      case 'shoot-at': return shootable(a.to) ?? (same(p, a.to) ? 'too close' : null);
      case 'shove': {
        const to = placeOf(w, a.target);
        if (!to) return 'nothing there';
        return distance(w, p, to) > 1 ? 'out of reach (1 tile)' : corner(to);
      }
      case 'use':
        if (a.what === 'clear-jam') return p.weapon?.jammed ? null : 'nothing is jammed';
        { const h = thing(w, p.holding ?? ''); if (h?.kind === 'grenade') return h.fuse ? 'already lit' : h.wet ? 'the fuse is wet' : null; }
        return p.grenades < 1 ? 'has no grenade' : p.holding ? 'no free hand' : null;
      case 'handle': { const to = placeOf(w, a.target); return !to ? 'nothing there' : thing(w, a.target)?.hangs ? 'it hangs out of reach' : distance(w, p, to) > 1 ? 'out of reach (1 tile)' : corner(to); }
      case 'tend': {
        const to = placeOf(w, a.target), q = person(w, a.target);
        if (!to) return 'nothing there'; if (distance(w, p, to) > 1) return 'out of reach (1 tile)'; if (corner(to)) return corner(to);
        // Bare hands are enough to stop somebody from bleeding, or for a buckle. Soldiers have what they need.
        return p.faction !== 'team' || q && (q.condition === 'dead' || q.condition === 'down' && !q.stable || q.breeches) || p.tools.some((t) => t.kind === 'bandage') ? null : 'has no bandages';
      }
      case 'tie': {
        const to = placeOf(w, a.target);
        return !to ? 'nothing there' : distance(w, p, to) > 1 ? 'out of reach (1 tile)' : corner(to) ?? full(p) ?? (p.tools.some((t) => t.kind === 'rope') ? null : 'has no rope');
      }
      case 'reload': return !w8.shot ? 'nothing to reload' : p.weapon!.jammed ? 'weapon is jammed' : p.weapon!.unloaded ? p.faction === 'team' && p.weapon!.kind === 'crossbow' && !p.tools.some((t) => t.kind === 'quiver') ? 'has no bolts' : null : 'is already loaded';
      case 'nudge': {
        if (!p.kinetic) return 'is not a kinetic';
        return grip(a.target);
      }
      case 'gust':
        if (!p.kinetic) return 'is not a kinetic';
        if (!inside(w, a.at) || isWall(w, a.at)) return 'not possible there';
        // Smoke can be seen from outside, even if nothing behind it can.
        return distance(w, p, a.at) > kineticReach(p) ? `out of kinetic reach (${kineticReach(p)} tiles)` : null;
      case 'hurl': {
        const t = thing(w, a.item), to = placeOf(w, a.target);
        if (need('hurl')) return need('hurl');
        if (t?.kind === 'ball') return 'is far too heavy for that';
        if (!t || t.hangs || t.mass !== 'light' || (t.holder && t.holder !== p.id)) return 'needs a small loose object';
        if (!to) return 'no target';
        const from = t.holder ? p : t;
        if (same(from, to)) return 'too close';
        return (t.holder ? null : grip(t.id)) ?? (flat(from, to) > 10 ? 'target is more than 10 tiles from the object' : null);
      }
      case 'pull': {
        if (need('pull')) return need('pull');
        const t = thing(w, a.target);
        if (t?.hangs) return 'it hangs out of reach';
        return t?.holder ? 'someone is holding it' : grip(a.target);
      }
      case 'weighted-blow': return need(a.type) ?? full(p) ?? melee(a.target);
      case 'deflect': return need('deflect');
      case 'read': {
        if (need('read')) return need('read');
        const t = thing(w, a.target), q = person(w, a.target), to = placeOf(w, a.target);
        if (!to) return 'nothing there';
        if (q) return distance(w, p, q) > EARSHOT ? 'too far to read' : q.faction === p.faction || seesPerson(w, p, q) ? null : `${first_(p)} cannot see that person now`;
        if (t && factsAbout(t).length && w.factsThisRound.includes(t.id)) return 'only one fact per round';
        return visibility(w, p, faceOf(w, p, to)) === 'hidden' ? 'cannot see it' : null;
      }
      case 'spark': {
        if (need('spark')) return need('spark');
        const q = person(w, a.target), to = placeOf(w, a.target);
        return !to ? 'nothing there' : precise(to, q?.low);
      }
      case 'tamper': {
        if (need('tamper')) return need('tamper');
        const q = person(w, a.target), to = placeOf(w, a.target);
        return !to ? 'nothing there' : precise(to, q?.low);
      }
      case 'point-out': {
        if (need('point-out')) return need('point-out');
        // Pointing at a thing or a place is allowed. Somebody may even look.
        if (!person(w, a.target)) return placeOf(w, a.target) ? null : 'nothing there';
        if (person(w, a.target)?.faction !== p.faction && !w.known[p.faction][a.target]) return 'does not know where they are';
        // Nobody may be listening. That does not stop anybody from shouting.
        return null;
      }
      case 'overwatch': return need('overwatch') ?? shootable(a.at, true);
      case 'called-shot': {
        if (need('called-shot')) return need('called-shot');
        const to = placeOf(w, a.target);
        if (!to) return 'no target';
        const s = shootable(to);
        if (s) return s;
        const q = person(w, a.target);
        if (a.part === 'rope') return !w.things.some((n) => n.hangs?.by === a.target) ? 'nothing hangs there' : visibility(w, p, to) === 'hidden' ? 'cannot see it' : null;
        if (!q || !able(q)) return visibility(w, p, to) === 'hidden' ? 'cannot see it' : null;
        return seesPerson(w, p, q) ? null : 'cannot see the target';
      }
      case 'swing': {
        if (need('swing') ?? upright() ?? full(p)) return need('swing') ?? upright() ?? full(p);
        const n = flat(p, a.to);
        if (n < 2) return 'too close';
        if (n > 6) return 'too far to swing';
        if (!canStand(w, a.to, p.id) || levelAt(w, a.to) > levelAt(w, p) + 1) return 'no place to land';
        return overhead(w, p, a.to, kineticReach(p)) ? null : 'nothing overhead to swing from';
      }
      case 'launch': return need('launch') ?? (braced(w, p) ? null : `needs something solid beside ${first_(p)} to brace against`) ?? grip(a.target);
      case 'coordinate': {
        const q = person(w, a.target);
        if (need('coordinate')) return need('coordinate');
        const to = placeOf(w, a.target);
        if (!to) return 'nothing there';
        return distance(w, p, to) > EARSHOT ? 'too far to hear' : comrade(p, q) && q!.roused === w.round ? 'already coordinated this turn' : null;
      }
      case 'rally': return need('rally') ?? (w.people.filter((q) => comrade(p, q) && distance(w, p, q) <= EARSHOT).some((q) => q.rallied) && !w.people.some((q) => comrade(p, q) && !q.rallied && distance(w, p, q) <= EARSHOT) ? 'everyone is already rallied' : null);
      case 'tool': {
        if (!toolOf(p, a.tool)) return 'does not have that';
        if (p.carries || p.holding?.startsWith('chest')) return full(p);
        const to = placeOf(w, a.target);
        if (!to) return 'nothing there';
        if (distance(w, p, to) > reachOf(a.tool)) return `out of reach (${reachOf(a.tool)} tile${reachOf(a.tool) > 1 ? 's' : ''})`;
        if (reachOf(a.tool) <= 1 && corner(to)) return corner(to);
        return a.tool === 'rope' && !same(p, to) && visibility(w, p, faceOf(w, p, to)) === 'hidden' ? 'cannot see it' : null;
      }
      case 'take-out': return !p.tools[a.slot] ? 'empty slot' : p.tools[a.slot].weapon ? full(p) : p.holding ? 'no free hand' : full(p);
      case 'stow': {
        if (p.holding?.startsWith('chest')) return 'it does not fit';
        if (p.holding && !a.weapon) return laden(p) ? 'has no room for it' : null;
        return !p.weapon || p.weapon.kind === 'fists' ? 'hands are empty' : isWeapon(p.weapon.kind as ToolKind) ? null : 'too long for a bag';
      }
      case 'give': case 'swap': {
        const q = person(w, a.target), mine = a.slot === null ? null : itemAt(p, a.slot), theirs = a.type === 'swap' ? q && itemAt(q, a.theirs) : null;
        if (a.slot !== null && !mine || a.type === 'swap' && !theirs) return 'empty slot';
        if (!q || q === p || q.condition === 'dead' || hostile(w, p, q) || a.type === 'give' && !able(q)) return 'nobody there to take it';
        const name = q.name.replace(/^(Brother \w+|\S+).*$/, '$1');
        if (a.type === 'swap' && q.faction !== p.faction) return `${name} does not want to`;
        // Somebody who is down neither throws nor catches. Their friends have to come close.
        if (flat(p, q) > (able(q) ? TOSS : 1) || Math.abs(levelAt(w, p) - levelAt(w, q)) > 1) return `${name} is too far away`;
        if (corner(q)) return corner(q);
        if (flat(p, q) > 1 && visibility(w, p, q) === 'hidden') return between(q) ?? `cannot see ${name}`;
        return full(p) ?? (able(q) && full(q) ? `${name} has no free hand` : null) ?? (mine && !takes(q, mine, theirs) ? `${name} has no room for it` : theirs && !takes(p, theirs, mine) ? 'has no room for it' : null);
      }
      case 'leave': return !itemAt(p, a.slot) ? 'empty slot' : full(p);
      case 'charge': return need('charge') ?? upright() ?? (canEnter(w, p, add(p, DIRS[a.dir])) || ableAt(w, add(p, DIRS[a.dir])) ? null : 'no room to run');
      case 'vault': {
        if (need('vault')) return need('vault');
        if (upright()) return upright();
        if (flat(p, a.to) !== 2 || !canStand(w, a.to, p.id) || levelAt(w, a.to) !== levelAt(w, p)) return 'cannot land there';
        return coverAt(w, line(p, a.to)[0])?.cover === 'low' ? null : 'nothing to vault over';
      }
      case 'heave': {
        const t = thing(w, a.item);
        if (need('heave')) return need('heave');
        if (upright()) return upright();
        if (!t || t.mass !== 'medium' || t.holder) return 'needs a cask or barrel';
        if (distance(w, p, t) > 1) return 'out of reach (1 tile)';
        return flat(p, a.to) > 3 || isWall(w, a.to) || !!blockerAt(w, a.to) ? 'cannot throw it there' : null;
      }
      case 'goad': {
        const to = placeOf(w, a.target);
        return need('goad') ?? (!to ? 'nothing there' : distance(w, p, to) > EARSHOT ? 'too far to hear' : null);
      }
      case 'set-pike': return p.weapon?.kind === 'pike' ? upright() ?? full(p) : 'needs a pike';
      case 'parry': return p.weapon?.kind === 'rapier' ? upright() ?? full(p) : 'needs a rapier';
      case 'sweep': return p.weapon?.kind !== 'greatsword' ? 'needs a two-handed sword' : upright() ?? full(p) ?? (p.holding ? 'needs both hands for that' : null);
      case 'slash': return p.weapon?.kind !== 'sabre' ? 'needs a sabre' : upright() ?? full(p) ?? (!a.path.length ? 'nowhere to go' : a.path.length > (slowed(p) ? 2 : RUN) ? 'too far' : way(a.path));
      case 'close-ranks': return need('close-ranks');
      case 'volley': return need('volley') ?? shootable(p, true);
      case 'dive': return flat(p, a.to) > 2 || !canStand(w, a.to, p.id) ? 'cannot dive there' : null;
    }
  })();
  if (why) return why;
  if (c.concentration > p.concentration) return `needs ${c.concentration} concentration, has ${p.concentration}`;
  if (!c.kinetic && overcharge(p, c) > 0) return p.stamina >= c.stamina ? `needs ${c.stamina} stamina, but has used ${p.spent} of ${SAFE_STAMINA} this turn` : `needs ${c.stamina} stamina, has ${p.stamina}`;
  return null;
}
const canEnter = (w: World, from: Pos, p: Pos) => !isWall(w, p) && !cornerClosed(w, from, p) && !blockerAt(w, p) && !ableAt(w, p) && levelAt(w, p) === levelAt(w, from);

export function factsAbout(t: Thing): string[] {
  switch (t.kind) {
    case 'crane': return ['A single pin in the post holds the net.', 'The net hangs two levels above the tile north-west of the post. Whatever is below would take about 120 harm.'];
    case 'powder-cask': return ['It is full and dry. It would reach 2 tiles: 130 harm in the middle, then 100 and 70.', 'The staves keep out a spark from outside. Fire on the wood would need a round.'];
    case 'oil-cask': return ['Broken, it spreads oil over the tiles around it.', 'Oil burns for three rounds.'];
    case 'water-barrel': return ['Broken, it soaks everything around it. Wet powder is harmless.'];
    default: return [];
  }
}

// ---- Resolving ----

/** Whoever leaves the side of an armed enemy may be answered with a blow. */
function answers(x: Ctx, mover: Person, to: Pos) {
  for (const q of x.w.people) {
    if (!able(q) || !able(mover) || !hostile(x.w, q, mover) || q.low || !q.answers) continue;
    if (distance(x.w, q, mover) > 1 || distance(x.w, q, to) <= 1) continue;
    const k = weaponOf(q);
    if (k.shot || k.label === 'fists' || q.prepared?.kind === 'sweep' || !x.w.known[q.faction][mover.id]) continue;
    const c = price(k.strike);
    if (q.concentration < c.concentration || overcharge(q, c) > 0) continue;
    q.stamina -= c.stamina; q.concentration -= c.concentration; q.spent += c.stamina;
    say(x, { t: 'melee', who: q.id, from: at(q), at: at(mover), text: `${q.name} strikes as ${mover.name} walks away.` }, q);
    strike(x, q, mover);
  }
}
/** Says whether somebody was stopped. */
function watchersReact(x: Ctx, mover: Person, from: Pos): boolean {
  let stopped = false; swept(x, mover);
  for (const q of x.w.people) {
    if (!able(q) || !able(mover) || !hostile(x.w, q, mover) || !q.prepared) continue;
    const pr = q.prepared;
    if (pr.kind === 'overwatch' && isLoaded(q) && (flat(pr.at, from) <= pr.radius || flat(pr.at, mover) <= pr.radius)
      && seesPerson(x.w, q, mover) && distance(x.w, q, mover) <= 2 * weaponOf(q).range) {
      q.prepared = null;
      say(x, { t: 'note', who: q.id, at: at(q), text: `${q.name} was waiting for this.` }, q);
      shoot(x, q, at(mover), mover, null);
    } else if (pr.kind === 'set-pike' && distance(x.w, q, mover) <= 2 && distance(x.w, q, from) > 1) {
      q.prepared = null;
      say(x, { t: 'melee', who: q.id, from: at(q), at: at(mover), text: `${mover.name} runs into ${q.name}'s pike.` }, q);
      harm(x, mover, weaponOf(q).hit, 'pike'); mover.walked = FARTHEST; stopped = true;
    }
  }
  return stopped;
}
function shoot(x: Ctx, p: Person, to: Pos, targetPerson: Person | null, targetThing: Thing | null, effect?: (q: Person, s: number) => void, echo = false) {
  const k = weaponOf(p);
  p.weapon!.unloaded = k.steps;
  const path = line(p, to);
  if (k.powder) {
    noise(x, p, 4);
    if (path[0]) x.queue.push(() => { heatTile(x, path[0], 1); smoke(x, path[0]); });
  }
  fly(x, { from: at(p), to, strength: k.hit, shooter: p, why: k.powder ? 'shot' : 'bolt', targetPerson, targetThing, effect, kind: p.weapon!.kind });
  if (echo) return;
  for (const q of x.w.people) {
    if (able(q) && q.prepared?.kind === 'volley' && q.prepared.ally === p.id && isLoaded(q) && distance(x.w, q, to) <= 2 * weaponOf(q).range) {
      q.prepared = null;
      say(x, { t: 'note', who: q.id, at: at(q), text: `${q.name} fires in the same moment.` }, q);
      shoot(x, q, to, targetPerson, targetThing, undefined, true);
    }
  }
}
function move(x: Ctx, p: Person, path: Pos[]) {
  for (const q of path) {
    if (!able(p)) return;
    const from = at(p);
    answers(x, p, q);
    if (!able(p)) return;
    if (!canPass(x.w, p, q)) return;
    p.x = q.x; p.y = q.y; p.walked++;
    say(x, { t: 'step', who: p.id, from, at: at(q) }, q);
    const load = p.carries ? person(x.w, p.carries) : undefined;
    if (load) { load.x = p.x; load.y = p.y; }
    tread(x, q);
    if (p.inWater) return;
    // The sledge comes along, one step behind.
    const s = p.tows ? thing(x.w, p.tows) : undefined;
    if (p.tows && (!s || flat(s, from) > 1)) p.tows = null;
    else if (s) {
      const was = at(s), rider = s.rider ? person(x.w, s.rider) : undefined; s.x = from.x; s.y = from.y;
      if (rider) { rider.x = from.x; rider.y = from.y; }
      x.rec.push({ t: 'push', thing: s.id, from: was, at: from });
      tread(x, from);
      if (!x.w.things.includes(s)) { p.tows = null; return; }
    }
    // Fire has to be crossed, and it is not nothing.
    if (tileAt(x.w, q).fire) { scorch(x, p, 'fire'); if (load) scorch(x, load, 'fire'); }
    if (!able(p)) return;
    const stopped = watchersReact(x, p, from);
    drain(x);
    if (stopped) break;
  }
  // An interrupted move can end on somebody else's tile. Step back to a free one.
  if (able(p) && x.w.people.some((q) => q !== p && able(q) && same(q, p))) {
    const free = DIRS.map((d) => add(p, d)).find((q) => canStand(x.w, q, p.id) && levelAt(x.w, q) === levelAt(x.w, p));
    if (free) { p.x = free.x; p.y = free.y; }
  }
}
const canPass = (w: World, p: Person, q: Pos) => { const o = ableAt(w, q); return !blockerAt(w, q) && (!o || o === p || !hostile(w, o, p)); };

function markHandled(p: Person, t: Thing | undefined) { if (t?.fuse && !p.handled.includes(t.id)) p.handled.push(t.id); }

function open(x: Ctx, p: Person, a: Action) {
  const w = x.w;
  const put = (t: Thing, q: Pos) => { t.holder = null; t.x = q.x; t.y = q.y; };
  const bump = (q: Pos) => { const o = ableAt(w, q); if (o) harm(x, o, 5, 'bump'); };
  switch (a.type) {
    case 'walk': case 'crawl': return move(x, p, a.path);
    case 'take-out': return takeOut(x, p, a.slot);
    case 'stow': return stow(x, p, a.weapon);
    case 'give': return exchange(x, p, a.slot, person(w, a.target)!, null);
    case 'swap': return exchange(x, p, a.slot, person(w, a.target)!, a.theirs);
    case 'leave': return leave(x, p, a.slot);
    case 'tool': return useTool(x, p, a.tool, aimAt(w, a.target), a.slot);
    case 'handle': {
      const aim = aimAt(w, a.target), t = aim.thing, line = w.things.find((o) => o.kind === 'line' && same(o, aim.place));
      if (line && !aim.person && climb(x, p, line)) return;
      if (t?.loot && t.kind !== 'tool') {
        const what = toolName(t.loot, true), room = !laden(p); find(x, p, t);
        return say(x, { t: 'note', who: p.id, at: at(p), text: `Between other things: ${what}. ${room ? `${p.name.split(' ')[0]} takes it along.` : 'There is no room for it, so it lies on the ground now.'}` }, p);
      }
      return handle(x, p, aim);
    }
    case 'swing': {
      const from = at(p), hold = overhead(w, p, a.to, kineticReach(p))!;
      answers(x, p, a.to);
      if (!able(p)) return;
      p.x = a.to.x; p.y = a.to.y; p.low = false;
      say(x, { t: 'step', who: p.id, from, at: at(p), kind: 'jump', text: `${p.name} swings from ${hold === 'beam' ? 'a beam' : `the ${nameOf(hold)}`}, and lands with a little skip.` }, p);
      // The anchor feels it, too.
      if (hold !== 'beam' && hold.kind === 'crane') dropLoad(x, hold.id);
      tread(x, p, 1);
      watchersReact(x, p, from); return;
    }
    case 'launch': {
      const q = person(w, a.target), t = thing(w, a.target);
      markHandled(p, t);
      const what = q?.name ?? (t ? `the ${nameOf(t)}` : 'nothing in particular');
      say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} braces, and launches ${what}.` }, p);
      if (q && q !== p) pushPerson(x, q, a.dir, 4); else if (t && t.mass !== 'fixed' && !t.hangs) pushThing(x, takeOne(w, t), a.dir, 4);
      return;
    }
    case 'coordinate': { const q = person(w, a.target)!; if (!comrade(p, q)) return inVain(x, p, 'coordinate', aimAt(w, a.target)); q.roused = w.round; q.concentration = Math.min(fullConcentration(q), q.concentration + 30); return say(x, { t: 'note', who: p.id, at: at(q), text: `${p.name}, quietly: “${q.name.split(' ')[0]}. That one first.”` }, p); }
    case 'rally':
      noise(x, p, 3);
      if (!w.people.some((q) => comrade(p, q) && distance(w, p, q) <= EARSHOT)) return inVain(x, p, 'rally', aimAt(w, p.id));
      for (const q of w.people) if (q !== p && able(q) && q.faction === p.faction && !q.rallied && distance(w, p, q) <= EARSHOT) { q.rallied = true; q.stamina = Math.min(fullStamina(q), q.stamina + 20); q.concentration = Math.min(fullConcentration(q), q.concentration + 20); }
      return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} says what needs to be said, in a voice that carries.` }, p);
    case 'jump': case 'vault': {
      const from = at(p);
      if (coverAt(w, a.to)?.kind === 'well') {
        p.x = a.to.x; p.y = a.to.y; p.inWell = true; p.wet = 4;
        return say(x, { t: 'soak', who: p.id, at: at(a.to), kind: 'splash', text: `${p.name} climbs over the edge of the well, takes the rope, and is gone. After a while there is a splash.` }, p);
      }
      if (p.inWell) { p.inWell = false; }
      if (p.inWater) {
        // An edge that is too thin breaks off. That is a way to move, too.
        if (onIce(w, a.to) && tileAt(w, a.to).ice < 3) { say(x, { t: 'note', who: p.id, at: from, text: `The edge breaks off under ${p.name}'s arms.` }, p); breakIce(x, a.to); p.x = a.to.x; p.y = a.to.y; return; }
        return haulOut(x, p, a.to);
      }
      answers(x, p, a.to);
      if (!able(p)) return;
      if (isWater(w, a.to)) {
        say(x, { t: 'note', who: p.id, at: from, text: `${p.name} jumps into the river. Nobody asked them to.` }, p);
        return pushPerson(x, p, dirTo(p, a.to), 2);
      }
      if (same(a.to, p)) return say(x, { t: 'step', who: p.id, from, at: from, kind: 'jump', text: `${p.name} hops.` }, p);
      p.x = a.to.x; p.y = a.to.y;
      say(x, { t: 'step', who: p.id, from, at: at(p), kind: 'jump', text: `${p.name} ${a.type === 'vault' ? 'vaults over' : 'jumps'}.` }, p);
      tread(x, p, 1);
      if (p.inWater) return;
      watchersReact(x, p, from); return;
    }
    case 'dive': {
      const from = at(p);
      p.x = a.to.x; p.y = a.to.y; p.low = true;
      return say(x, { t: 'step', who: p.id, from, at: at(p), kind: 'jump', text: `${p.name} dives away.` }, p);
    }
    case 'stance': p.low = !p.low; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} ${p.low ? 'gets low' : 'stands up'}.` }, p);
    case 'pick-up': {
      const t = thing(w, a.item)!;
      markHandled(p, t);
      if (t.kind === 'line') { removeThing(w, t.id); p.tools.push({ kind: 'rope' }); return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} shakes the anchor loose, and coils up the rope.` }, p); }
      if (t.kind === 'tool') { const name = nameOf(t); find(x, p, t); removeThing(w, t.id); return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} picks up the ${name}.` }, p); }
      if (t.kind === 'weapon') { const old = p.weapon; p.weapon = t.weapon; p.prepared = null; removeThing(w, t.id); putAside(x, p, old); return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} picks up the ${weaponOf(p).label}.` }, p); }
      let one = t;
      if (t.count > 1) { t.count--; one = makeThing(w, t.kind, t); }
      one.holder = p.id; p.holding = one.id;
      return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} picks up the ${one.fuse ? 'burning ' : ''}${nameOf(one)}.` }, p);
    }
    case 'drop': {
      if (p.tows) { p.tows = null; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} lets go of the rope.` }, p); }
      const q = p.carries ? person(w, p.carries) : undefined;
      if (q) { p.carries = null; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} puts ${q.name} down, gently.` }, p); }
      const h = thing(w, p.holding!)!;
      if (h.kind === 'chest') {
        const spot = DIRS.map((d) => add(p, d)).find((c) => canStand(w, c) && levelAt(w, c) === levelAt(w, p)) ?? at(p);
        p.holding = null; h.blocks = true; put(h, spot);
        return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} sets the chest down.` }, p);
      }
      const t = thing(w, p.holding!)!; p.holding = null; put(t, p); return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} drops the ${nameOf(t)}.` }, p); }
    case 'throw': {
      const t = thing(w, p.holding!)!;
      markHandled(p, t); p.holding = null; put(t, a.to);
      say(x, { t: 'throw', who: p.id, thing: t.id, from: at(p), at: at(a.to), kind: t.kind, text: `${p.name} throws the ${t.fuse ? 'burning ' : ''}${nameOf(t)}.` }, p);
      const catcher = ableAt(w, a.to);
      const frail = t.kind === 'tool' && t.loot && (t.loot.kind === 'bottle' || t.loot.kind === 'flour' || t.loot.kind === 'goose') ? t.loot : null;
      if (catcher && catcher !== p && catcher.faction === p.faction && !catcher.holding && t.kind !== 'weapon' && frail?.kind !== 'goose') {
        t.holder = catcher.id; catcher.holding = t.id;
        return say(x, { t: 'note', who: catcher.id, at: at(catcher), text: `${catcher.name} catches it.` }, catcher);
      }
      const c = coverAt(w, a.to);
      if (c?.kind === 'well') {
        say(x, { t: 'soak', at: at(c), kind: 'splash', text: t.fuse ? 'The well swallows the grenade. A moment later it gives back most of its water.' : `The ${nameOf(t)} drops into the well.` }, c);
        noise(x, c, t.fuse ? 4 : 2);
        if (t.fuse) pour(x, c);
        return removeThing(w, t.id);
      }
      if (c?.kind === 'vat') { say(x, { t: 'soak', at: at(c), kind: 'splash', text: `The ${nameOf(t)} sinks into the vat. Nobody will go and get it.` }, c); return removeThing(w, t.id); }
      if (frail) { removeThing(w, t.id); if (catcher) harm(x, catcher, 5, frail.kind === 'goose' ? 'goose' : 'bump'); return shatter(x, at(a.to), frail); }
      if (c && c.blocks) { // It bounces off and stays in front.
        const back = line(a.to, p).find((q) => !blockerAt(w, q) && !isWall(w, q));
        if (back) put(t, back);
      }
      if (onIce(w, t)) { bump(t); if (!t.fuse) ring(x, at(t)); return; }
      if (isWater(w, a.to)) { say(x, { t: 'soak', at: at(a.to), kind: 'splash', text: `The ${nameOf(t)} disappears in the river.` }, a.to); return removeThing(w, t.id); }
      // Anything that clatters makes people look, and look the wrong way.
      if (!t.fuse) noise(x, t, 2);
      bump(t);
      if (t.fuse) heatTile(x, t, 1);
      return;
    }
    case 'attack': {
      const q = person(w, a.target), t = thing(w, a.target), k = weaponOf(p);
      if (k.shot) {
        say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} shoots at ${q?.name ?? (t ? `the ${nameOf(t)}` : 'a place')}.` }, p);
        return shoot(x, p, at((q ?? t ?? placeOf(w, a.target))!), q ?? null, t ?? null);
      }
      const spot = placeOf(w, a.target)!, what = q?.name ?? (t ? `the ${nameOf(t)}` : isWall(w, spot) ? 'the wall' : isWater(w, spot) ? 'the river' : 'the ground');
      say(x, { t: 'melee', who: p.id, from: at(p), at: at(spot), text: `${p.name} strikes at ${what}.` }, p);
      if (q) strike(x, p, q);
      else if (t && (t.toughness !== null || t.kind === 'ox')) { if (quietly(x, () => hitThing(x, t, k.hit))) say(x, { t: 'note', who: p.id, at: at(spot), text: `It leaves a mark on the ${nameOf(t)}.` }, p); }
      else if (!t && onIce(w, spot)) chop(x, spot, 1);
      else { noise(x, spot, 2); say(x, { t: 'note', who: p.id, at: at(spot), text: `${what[0].toUpperCase()}${what.slice(1)} does not mind.` }, p); }
      return;
    }
    case 'shoot-at':
      say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} shoots at a place.` }, p);
      return shoot(x, p, a.to, ableAt(w, a.to) ?? null, coverAt(w, a.to) ?? null);
    case 'shove': case 'weighted-blow': {
      const q = person(w, a.target), t = thing(w, a.target), to = at(placeOf(w, a.target)!), dir = Math.max(0, dirTo(p, to));
      const blow = a.type === 'weighted-blow', what = t ? nameOf(t) : isWall(w, to) ? 'wall' : isWater(w, to) ? 'river' : 'air';
      say(x, { t: 'melee', who: p.id, from: at(p), at: to, kind: blow ? 'heavy' : 'shove', text: `${p.name} ${blow ? 'lands a weighted blow on' : 'shoves'} ${q === p ? 'themselves' : q?.name ?? `the ${what}`}.` }, p);
      if (!q && t && !blow && onIce(w, p) && (t.mass === 'fixed' || t.mass === 'heavy' && !t.rolls)) return pushOff(x, p, what, (dir + 4) % 8, 2);
      if (!q && !t || t && (t.mass === 'fixed' || t.mass === 'heavy' && !t.rolls) && !(blow && t.toughness !== null)) say(x, { t: 'note', who: p.id, at: to, text: stubborn(p, what) }, p);
      const hit = weaponOf(p).shot ? WEAPONS.fists.hit : weaponOf(p).hit;
      if (q) { if (blow) { harm(x, q, hit + 30, 'weighted blow'); if (!weaponOf(p).shot) tire(x, q, weaponOf(p).tires); } pushPerson(x, q, dir, 2); }
      else if (t) { if (blow) hitThing(x, t, hit + 30); pushThing(x, t, dir, 2); }
      else if (blow && onIce(w, to)) return chop(x, to, 2);
      if (q !== p && (q || t)) recoil(x, p, (dir + 4) % 8, 2);
      return;
    }
    case 'use':
      if (a.what === 'clear-jam') { p.weapon!.jammed = false; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} clears the ${weaponOf(p).label}.` }, p); }
      else {
        const own = thing(w, p.holding ?? '');
        if (own?.kind === 'grenade') { own.fuse = { left: FUSE_TURNS, owner: p.faction, litBy: p.id, litRound: w.round }; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} lights the grenade.` }, p); }
        p.grenades--;
        const g = makeThing(w, 'grenade', p, { holder: p.id, fuse: { left: FUSE_TURNS, owner: p.faction, litBy: p.id, litRound: w.round } });
        p.holding = g.id;
        return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} lights a grenade.` }, p);
      }
    case 'tend': {
      if (!person(w, a.target)) return inVain(x, p, 'tend', aimAt(w, a.target));
      const q = person(w, a.target)!, tell = (text: string, n?: number) => say(x, { t: 'note', who: p.id, at: at(q), n, text }, q);
      if (q.condition === 'dead') return tell(`${p.name} closes ${q.name}'s eyes.`);
      if (isOut(q)) return tell(`${p.name} loosens ${q.name}'s collar.`);
      if (q.condition === 'down') { if (q.stable) return tell(`${p.name} looks after ${q.name}, who is as well as can be expected.`); q.stable = true; return tell(`${p.name} keeps ${q.name} alive.`); }
      if (q.breeches) { q.breeches = false; q.legHurt = false; return tell(`${p.name} ${q === p ? 'does up a buckle' : `helps ${q.name} with a buckle`}.`); }
      const full = 100 + 10 * (q.physical - 1), n = q.tended ? 0 : Math.min(30, full - q.health);
      if (!n && !q.legHurt) return tell(q.health < full ? q === p ? `${p.name} checks the bandage.` : `There is nothing more to be done for ${q.name} here.` : `${p.name} bandages a scratch.`);
      q.health += n; q.tended = true; q.legHurt = false;
      return tell(`${p.name} ${q === p ? 'puts on a bandage' : `tends ${q.name}`} (+${n})${q.faction !== p.faction ? `. ${q.name} does not know what to say` : ''}.`, n);
    }
    case 'tie': {
      const q = person(w, a.target), spot = aimAt(w, a.target);
      if (!q || !rises(q)) return inVain(x, p, 'tie', spot);
      q.tied = true; q.out = 0;
      // Whoever has their hands on their back holds nothing in them.
      if (q.weapon) { makeThing(w, 'weapon', at(q), { weapon: q.weapon }); q.weapon = null; }
      if (q.grenades) { makeThing(w, 'grenade', at(q), { count: q.grenades }); q.grenades = 0; }
      return say(x, { t: 'note', kind: 'tied', who: p.id, at: at(q), text: `${p.name} ties ${q.name} up.` }, q);
    }
    case 'reload': p.weapon!.unloaded--; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} ${p.weapon!.unloaded ? 'is reloading' : 'has reloaded'}.` }, p);
    case 'nudge': {
      const q = person(w, a.target), t = thing(w, a.target);
      markHandled(p, t);
      const spot = placeOf(w, a.target)!, what = t ? nameOf(t) : isWall(w, spot) ? 'wall' : isWater(w, spot) ? 'river' : 'ground';
      if (!q && t && (t.mass === 'fixed' || t.mass === 'heavy') && !t.hangs && onIce(w, p)) return pushOff(x, p, nameOf(t), (a.dir + 4) % 8, 1);
      if (q === p || !q && (!t || t.mass === 'fixed' || t.mass === 'heavy' || t.hangs)) return say(x, { t: 'note', who: p.id, at: at(spot), text: q ? `${p.name} leans on nothing, and nearly falls over.` : `${p.name} nudges the ${what}. The ${what} stays where it is.` }, p);
      say(x, { t: 'note', who: p.id, at: at((q ?? t)!), text: `${p.name} nudges ${q?.name ?? `the ${nameOf(t!)}`}.` }, p);
      if (q) pushPerson(x, q, a.dir, 1);
      else if (t) pushThing(x, takeOne(w, t), a.dir, 1);
      recoil(x, p, (a.dir + 4) % 8, 1);
      return;
    }
    case 'gust': return gust(x, a.at, a.dir, 1);
    case 'hurl': {
      const src = thing(w, a.item)!;
      markHandled(p, src);
      const from = src.holder ? at(p) : at(src);
      const t = takeOne(w, src);
      if (t.holder) p.holding = null;
      const q = person(w, a.target), aim = q ?? thing(w, a.target);
      const to = aim ? at(aim) : placeOf(w, a.target)!;
      say(x, { t: 'note', who: p.id, at: from, text: `${p.name} hurls the ${nameOf(t)}${q ? ` at ${q.name}` : ''}.` }, p);
      const said = x.rec.length, end = fly(x, { from, to, strength: 30, shooter: p, why: nameOf(t), targetPerson: q ?? null, targetThing: aim && !q ? (aim as Thing) : null, kind: t.kind });
      if (t.kind === 'tool' && t.loot && ['bottle', 'flour', 'goose'].includes(t.loot.kind)) { removeThing(w, t.id); return shatter(x, end, t.loot); }
      put(t, blockerAt(w, end) ? from : end);
      if (!x.rec.slice(said).some((e) => e.text)) say(x, { t: 'note', at: end, text: `The ${nameOf(t)} hits nothing${flat(end, to) ? ', and falls short' : ''}.` }, end);
      if (!t.fuse && w.things.includes(t)) noise(x, t, 1);
      if (t.fuse) heatTile(x, t, 1);
      return;
    }
    case 'pull': {
      const q = person(w, a.target), t = thing(w, a.target), from = at(placeOf(w, a.target)!), dir = dirTo(from, p);
      markHandled(p, t);
      if (q === p) return say(x, { t: 'note', who: p.id, at: from, text: `${p.name} pulls themselves together.` }, p);
      if (!q && !t && !isWall(w, from)) return say(x, { t: 'note', who: p.id, at: from, text: `${p.name} pulls, and gets a handful of nothing.` }, p);
      if (flat(p, from) <= 1) return say(x, { t: 'note', who: p.id, at: from, text: 'It cannot come any closer.' }, p);
      if (!q && (!t || t.mass === 'heavy' || t.mass === 'fixed')) {
        const start = at(p);
        let cur = start;
        // On ice, one good pull goes a long way.
        for (const s of line(p, from).slice(0, onIce(w, start) ? 6 : 2)) { if (!canStand(w, s, p.id) || cornerClosed(w, cur, s)) break; cur = s; }
        p.x = cur.x; p.y = cur.y;
        const load = p.carries ? person(w, p.carries) : undefined; if (load) { load.x = p.x; load.y = p.y; }
        if (!same(cur, start)) x.queue.push(() => tread(x, p));
        return say(x, { t: 'push', who: p.id, from: start, at: at(p), text: `${p.name} pulls towards the ${t ? nameOf(t) : 'wall'}.` }, p);
      }
      say(x, { t: 'note', who: p.id, at: at(from), text: `${p.name} pulls ${q?.name ?? `the ${nameOf(t!)}`} closer.` }, p);
      const max = Math.max(1, flat(p, from) - 1);
      const far = onIce(w, from) || q?.inWater ? 6 : 2;
      if (q) pushPerson(x, q, dir, 2, Math.min(far, max)); else pushThing(x, takeOne(w, t!), dir, 2, { gentle: true, max });
      recoil(x, p, dirTo(p, from), 2);
      return;
    }
    case 'deflect': p.prepared = { kind: 'deflect', from: a.from, bend: a.bend }; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} gets ready to deflect shots.` }, p);
    case 'overwatch': p.prepared = { kind: 'overwatch', at: at(a.at), radius: 2 }; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} aims and waits.` }, p);
    case 'set-pike': p.prepared = { kind: 'set-pike' }; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} sets the pike.` }, p);
    case 'parry': p.prepared = { kind: 'parry' }; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} raises the rapier and waits.` }, p);
    case 'sweep': {
      const near = w.people.filter((q) => q !== p && q.condition !== 'dead' && distance(w, p, q) <= 1);
      p.prepared = { kind: 'sweep', hit: near.map((q) => q.id) };
      say(x, { t: 'melee', kind: 'sweep', who: p.id, from: at(p), at: at(p), text: `${p.name} ${p.swinging ? 'keeps swinging' : 'swings the big sword all the way round'}.` }, p);
      for (const q of near) harm(x, q, SWEEP.hit, 'two-handed sword');
      return;
    }
    case 'slash': {
      // Whoever is beside the way is struck once, and has no time to answer. Whoever only stands at the end of it is not passed.
      const met: Person[] = [], end = a.path[a.path.length - 1]; let from = at(p); say(x, { t: 'note', who: p.id, at: from, text: `${p.name} runs, with the sabre out.` }, p);
      const cut = (spot: Pos) => { for (const q of w.people) if (able(q) && hostile(w, p, q) && !met.includes(q) && distance(w, spot, q) <= 1) { met.push(q); say(x, { t: 'melee', who: p.id, from: at(p), at: at(q), text: `${p.name} strikes at ${q.name} in passing.` }, p); strike(x, p, q); if (!able(p)) return; } };
      const quick = w.people.filter((q) => q.answers && hostile(w, p, q)); for (const q of quick) q.answers = false;
      for (const step of a.path) { cut(from); if (!able(p)) break; move(x, p, [step]); if (!able(p) || !same(p, step)) break; from = at(p); if (same(step, end) || p.walked >= FARTHEST) break; }
      for (const q of quick) q.answers = true;
      return;
    }
    case 'volley': p.prepared = { kind: 'volley', ally: a.ally }; return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} waits for the signal to fire.` }, p);
    case 'close-ranks': {
      const near = w.people.filter((q) => able(q) && q.faction === p.faction && distance(w, p, q) <= 1);
      const best = Math.max(...near.map((q) => q.armour));
      for (const q of near) q.sharedArmour = best;
      return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} calls to close ranks.` }, p);
    }
    case 'read': {
      const t = thing(w, a.target), q = person(w, a.target), spot = placeOf(w, a.target)!;
      if (!q && !t && onIce(w, spot)) { say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} looks at the colour of the ice for a while.` }, p); for (let y = spot.y - 2; y <= spot.y + 2; y++) for (let u = spot.x - 2; u <= spot.x + 2; u++) if (onIce(w, { x: u, y })) tileAt(w, { x: u, y }).snow = false; return; }
      if (q && q.faction !== p.faction && able(q)) return say(x, { t: 'note', who: p.id, at: at(p), kind: 'read-person', text: `${p.name} watches ${q.name} closely.` }, p);
      if (!t || (w.factsOf[t.id] ?? 0) >= factsAbout(t).length) return say(x, { t: 'note', who: p.id, at: at(p), text: musing(p, aimAt(w, a.target), w) }, p);
      const n = w.factsOf[t.id] ?? 0;
      w.factsRead++; w.factsThisRound.push(t.id); w.factsOf[t.id] = n + 1;
      return say(x, { t: 'note', who: p.id, at: at(p), kind: 'fact', text: `${p.name} on the ${nameOf(t)}: “${factsAbout(t)[n]}”` }, p);
    }
    case 'spark': markHandled(p, thing(w, a.target)); return spark(x, p, aimAt(w, a.target));
    case 'tamper': markHandled(p, thing(w, a.target)); return tamper(x, p, aimAt(w, a.target));
    case 'point-out': {
      if (!person(w, a.target)) {
        const { thing: t, place } = aimAt(w, a.target);
        noise(x, p, 3);
        // Nobody can resist looking where somebody points.
        for (const f of ['red', 'blue'] as const) if (w.heard[f]) w.heard[f] = { ...place, round: w.round };
        for (const q of w.people) if (q.faction === 'folk' && able(q) && distance(w, p, q) <= EARSHOT) { q.bound = { to: at(place), until: w.round + 1 }; q.frozen = false; }
        callForHelp(x, t ?? shutThing(w, place));
        return say(x, { t: 'note', who: p.id, at: at(p), text: `“There!” ${p.name} points at ${t ? `the ${nameOf(t)}` : 'nothing in particular'}.` }, p);
      }
      for (const q of w.people) if (q.id === a.target && q.faction === 'folk') { q.frozen = false; q.bound = { to: p.id, until: w.round + 1 }; }
      const q = person(w, a.target)!, k = q.faction === p.faction ? { x: q.x, y: q.y, round: w.round } : w.known[p.faction][a.target];
      if (q.faction === a.to || !w.people.some((o) => able(o) && o.faction === a.to && distance(w, p, o) <= EARSHOT)) { noise(x, p, 3); return say(x, { t: 'note', who: p.id, at: at(p), text: q === p ? `${p.name} points at themselves. It is a bold claim.` : q.faction === 'folk' ? `“Over here!” ${p.name} calls ${q.name}${person(x.before, q.id)?.frozen ? ', who looks up' : ''}.` : `“There!” ${p.name} points at ${q.name}. Nobody who would care is listening.` }, p); }
      w.known[a.to][a.target] = { ...k };
      noise(x, p, 3);
      return say(x, { t: 'note', who: p.id, at: at(p), text: q.faction === 'folk' ? `“Over here!” ${p.name} calls ${q.name}${person(x.before, q.id)?.frozen ? ', who looks up' : ''}.` : q.faction === p.faction ? `${p.name} shouts and points at ${q === p ? 'themselves' : q.name}. It works.` : `${p.name} shouts and points at ${q.name}.` }, p);
    }
    case 'called-shot': {
      const q = person(w, a.target);
      if (a.part === 'rope') {
        say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} aims at the rope.` }, p);
        p.weapon!.unloaded = weaponOf(p).steps;
        x.rec.push({ t: 'shot', from: at(p), at: at(thing(w, a.target)!), kind: p.weapon!.kind });
        return dropLoad(x, a.target);
      }
      if (!q || !able(q)) {
        const { thing: t, place } = aimAt(w, a.target);
        say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} takes very careful aim at ${person(w, a.target)?.name ?? (t ? `the ${nameOf(t)}` : 'a spot on the ground')}.` }, p);
        return shoot(x, p, place, null, t ?? null);
      }
      say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} aims at ${q!.name}'s ${a.part === 'held' ? 'weapon' : 'leg'}.` }, p);
      return shoot(x, p, at(q!), q!, null, (hitPerson, s) => {
        if (a.part === 'held' && hitPerson.weapon) return dropWeapon(x, hitPerson, 'shot out of the hand');
        harm(x, hitPerson, s, 'leg');
        if (able(hitPerson)) { hitPerson.legHurt = true; say(x, { t: 'note', who: hitPerson.id, at: at(hitPerson), text: `${hitPerson.name} can only limp.` }, hitPerson); }
      });
    }
    case 'charge': {
      let n = 0;
      for (; n < 6 && able(p); n++) {
        const q = add(p, DIRS[a.dir]);
        if (!canEnter(w, p, q)) break;
        move(x, p, [q]);
      }
      if (!able(p)) return;
      const ahead = add(p, DIRS[a.dir]), o = ableAt(w, ahead), b = blockerAt(w, ahead);
      const strength = Math.floor(n / 2);
      say(x, { t: 'melee', who: p.id, from: at(p), at: ahead, kind: 'shove', text: `${p.name} charges${o ? ` into ${o.name}` : ''}.` }, p);
      if (strength && o) pushPerson(x, o, a.dir, strength); else if (strength && b) pushThing(x, b, a.dir, strength);
      return;
    }
    case 'heave': {
      const t = thing(w, a.item)!;
      put(t, a.to);
      say(x, { t: 'throw', who: p.id, thing: t.id, from: at(p), at: at(a.to), kind: t.kind, text: `${p.name} heaves the ${nameOf(t)}.` }, p);
      const o = ableAt(w, a.to);
      if (o) { harm(x, o, 45, nameOf(t)); if (able(o)) pushPerson(x, o, Math.max(0, dirTo(p, o)), 1); }
      return hitThing(x, t, 45);
    }
    case 'goad': { const q = person(w, a.target)!; if (!able(q) || !hostile(w, p, q)) return inVain(x, p, 'goad', aimAt(w, a.target)); q.goadedBy = p.id; noise(x, p, 3); return say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} shouts something about ${q.name}'s mother.` }, p); }
  }
}
/** On ice, a push against something that does not move sends the other one off. */
function pushOff(x: Ctx, p: Person, what: string, dir: number, strength: number) {
  say(x, { t: 'note', who: p.id, at: at(p), text: `${p.name} pushes off from the ${what}.` }, p);
  pushPerson(x, p, dir, strength);
}
/** A blade or a heavy blow, straight down. */
function chop(x: Ctx, p: Pos, by: number) { const t = tileAt(x.w, p); t.snow = false; t.ice -= by; if (t.ice <= 0) breakIce(x, p); else say(x, { t: 'note', at: at(p), text: 'Splinters of ice. A crack runs outwards.' }, p); }
/** Somebody of the same side who can listen. */
const comrade = (p: Person, q: Person | undefined): q is Person => !!q && q !== p && able(q) && q.faction === p.faction;
const shutThing = (w: World, p: Pos) => w.things.find((t) => t.kind === 'iron-door' && flat(t, p) <= 1);
const aimAt = (w: World, id: string) => ({ person: person(w, id), thing: thing(w, id), place: at(placeOf(w, id)!) });
function takeOne(w: World, t: Thing): Thing {
  if (t.count <= 1) return t;
  t.count--;
  return makeThing(w, t.kind, t);
}

export function context(w: World, v: Variation, actor: Person | null, before: World, quiet = false): Ctx {
  return { w, v, rec: [], queue: [], done: new Set(), actor, before, quiet };
}

/** One path for every action, by anyone. The given world is never changed. */
export function resolve(world: World, a: Action, v: Variation, quiet = false): Resolved {
  const reason = objection(world, a);
  if (reason) return { ok: false, reason };
  const w = structuredClone(world);
  const p = person(w, a.who)!;
  const x = context(w, v, p, world, quiet);
  const c = priceOf(w, a), whole = fullPrice(w, a).stamina, wheel = whole > c.stamina ? lender(w, p) : undefined;
  if (wheel) { wheel.wound -= whole - c.stamina; say(x, { t: 'note', kind: 'creak-wheel', at: at(wheel), text: wheel.wound ? 'The flywheel slows down.' : 'The flywheel stops.' }, wheel); }
  const over = c.kinetic ? overcharge(p, c) : 0;
  p.stamina = Math.max(0, p.stamina - c.stamina); p.spent += c.stamina; p.concentration -= c.concentration;
  if (c.kinetic) for (const f of ['team', 'red', 'blue', 'folk'] as FactionId[]) if (f !== p.faction && w.people.some((q) => q.faction === f && seesPerson(w, q, p))) w.kineticSeen[f] = true;
  if (over) {
    p.health = Math.max(0, p.health - over);
    say(x, { t: 'harm', who: p.id, at: at(p), n: over, kind: 'overcharge', text: `${p.name} burns ${over} of their own health (overcharge).` }, p);
  }
  // Whoever does something is no longer just a part of the hay.
  p.hidden = false;
  if (p.prepared?.kind === 'sweep') p.prepared = null;
  open(x, p, a); p.swinging = false;
  drain(x);
  for (const q of w.people) if (q.hidden && !w.things.some((t) => t.kind === 'hay' && !t.burning && distance(w, t, q) <= 1)) q.hidden = false;
  // Burning the last health still completes the action first.
  if (p.condition === 'able' && p.health <= 0) goDown(x, p);
  if (!quiet) { turnAgainst(x, p, world); notice(w); }
  // Whoever makes a noise knows about it.
  if (p.faction !== 'team') delete w.heard[p.faction];
  updateStatus(w);
  return { ok: true, world: w, record: x.rec };
}

/** Neutral people who are hurt by somebody stop being neutral, if one of them is left to be angry about it. */
function turnAgainst(x: Ctx, p: Person, before: World) {
  const w = x.w;
  for (const f of ['red', 'blue'] as const) {
    if (f === p.faction || w.feuds.includes(feud(f, p.faction)) || p.faction !== 'team') continue;
    const hurt = w.people.some((q) => q.faction === f && person(before, q.id) && q.health < person(before, q.id)!.health);
    if (!hurt || !w.people.some((q) => q.faction === f && able(q))) continue;
    w.feuds.push(feud(f, p.faction));
    x.rec.push({ t: 'note', kind: 'turn', text: f === 'red' ? 'The toll guards have seen enough. You are in this now.' : 'The Roven men turn on you as well.' });
  }
}
/** Nobody with a weapon is left standing, apart from the team. Whoever is only knocked out will stand again, unless they are tied up. */
export const peace = (w: World) => !w.people.some((p) => (p.faction === 'red' || p.faction === 'blue') && (able(p) || rises(p)));
/** Market people who are out of it: gone, or lying safely where nobody is going to die. Once the fight is over, everybody who lives is out of it. */
export const saved = (w: World) => w.away.length + w.people.filter((p) => p.faction === 'folk' && (peace(w) ? p.condition !== 'dead' : p.condition === 'down' && p.stable && !isOut(p))).length;
/** Somebody stands where the map ends for them. */
export const atExit = (w: World, p: Pos) => w.gate.some((g) => same(g, p));
/** Everybody who came to sell or buy something. */
export const visitors = (w: World) => w.away.length + w.people.filter((p) => p.faction === 'folk').length;
export function updateStatus(w: World) {
  const team = w.people.filter((p) => p.faction === 'team' && able(p));
  if (w.goal === 'folk') {
    for (const p of [...w.people]) {
      if (p.faction !== 'folk' || p.condition === 'dead' || !w.gate.some((g) => same(g, p))) continue;
      for (const q of w.people) if (q.carries === p.id) q.carries = null;
      w.away.push({ id: p.id, name: p.name }); w.people.splice(w.people.indexOf(p), 1);
    }
    const folk = w.people.filter((p) => p.faction === 'folk'), hope = w.away.length + folk.filter((p) => p.condition !== 'dead').length;
    if (!team.length || hope < w.need) w.status = 'lost';
    // First the others, then yourself: everybody who can walk is at a way out, or there is nobody left to run from.
    else if (saved(w) >= w.need && (peace(w) || team.every((p) => atExit(w, p)))) w.status = 'won';
    // After the last round, whoever has not left stays.
    else if (w.doom && w.round > w.doom) w.status = saved(w) >= w.need && team.some((p) => atExit(w, p)) ? 'won' : 'lost';
    return;
  }
  if (w.goal === 'outside') {
    const all = w.people.filter((p) => p.faction === 'team' && p.condition !== 'dead');
    if (!team.length) w.status = 'lost';
    else if (all.every((p) => outside(w, p) || p.inWell && w.round > w.doom || p.condition === 'down' && w.round > w.doom) && team.some((p) => outside(w, p) || p.inWell)) w.status = 'won';
    return;
  }
  if (w.goal === 'stand') {
    // Nobody leaves before it is decided. A second boat does not land where nobody answers its light.
    const kept = w.people.filter((p) => p.faction === 'folk' && p.condition !== 'dead');
    if (!team.length || !kept.length) w.status = 'lost'; else if (peace(w)) w.status = 'won';
    return;
  }
  if (w.goal === 'across') {
    const ill = w.people.find((p) => p.id === w.patient);
    if (!team.length || !ill || ill.condition === 'dead') w.status = 'lost';
    else if (w.gate.some((g) => same(g, ill)) && team.every((p) => w.gate.some((g) => same(g, p)))) w.status = 'won';
    return;
  }
  if (!team.length) w.status = 'lost';
  else if (w.gate.length && team.every((p) => w.gate.some((g) => same(g, p)))) w.status = 'won';
  else if (w.clock?.over) w.status = 'lost';
}

// ---- Forecast ----

const constant = (h: number, t: number): Variation => ({ harm: () => h, tiles: () => t });
export const PLAIN = constant(0, 0);

export type Outcome = {
  id: string; name: string; friend: boolean; remembered: boolean;
  low: number; high: number; down: 'no' | 'maybe' | 'yes';
  /** Ends in the river. */
  water: boolean;
};
export type Forecast =
  | { ok: false; reason: string; price: Price }
  | { ok: true; price: Price; overcharge: number; people: Outcome[]; notes: string[]; world: World; record: Entry[] };

/** What this side can expect. It never tells about people the side does not know of. */
export function forecast(world: World, a: Action): Forecast {
  const me = person(world, a.who)!;
  const seen = perceivedBy(world, me.faction);
  const c = priceOf(seen.world, a);
  const runs = [constant(-20, 0), constant(20, 0), PLAIN].map((v) => resolve(seen.world, a, v, true));
  const [lo, hi, mid] = runs;
  if (!lo.ok || !hi.ok || !mid.ok) return { ok: false, reason: (runs.find((r) => !r.ok) as { reason: string }).reason, price: c };
  const people: Outcome[] = [];
  for (const before of seen.world.people) {
    const l = person(lo.world, before.id), h = person(hi.world, before.id);
    if (!l || !h) continue;
    const low = before.health - l.health, high = before.health - h.health;
    const worse = (q: Person) => (q.condition !== before.condition ? 1 : 0) + (before.condition === 'down' ? before.roundsLeft - q.roundsLeft : 0);
    const m = person(mid.world, before.id), water = !before.inWater && !!(l.inWater || h.inWater || m?.inWater);
    if (Math.max(low, high) <= 0 && !worse(h) && !water) continue;
    people.push({
      id: before.id, name: before.name, friend: !hostile(world, before, me), remembered: seen.remembered.has(before.id),
      low: Math.min(low, high), high: Math.max(low, high), down: worse(l) && worse(h) ? 'yes' : worse(l) || worse(h) ? 'maybe' : 'no', water,
    });
  }
  // It warns about people. What else may happen is for the player to find out.
  const notes: string[] = [];
  const dark = mid.record.some((e) => (e.t === 'blast' || e.t === 'shot' || e.t === 'throw') && e.at && !sideSeesPlace(world, me.faction, e.at));
  if (world.breakup && mid.record.some((e) => e.at && inside(world, e.at) && tileAt(world, e.at).snow && tileAt(world, e.at).ground === 'ice')) notes.push('Nobody knows what is under the snow.');
  if (dark) notes.push('Part of this happens where nobody on your side can see. Anyone could be there.');
  return { ok: true, price: c, overcharge: c.kinetic ? overcharge(me, c) : 0, people, notes, world: mid.world, record: mid.record };
}
export { die, LAST, key };
