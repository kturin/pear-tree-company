// Computer-controlled people. They know only what their side has perceived, and use the same actions
// and the same resolver as the player. Caution decides how much they mind danger to themselves.
import { nearFire } from './machines.ts';
import type { Action, Person, Pos, World } from './types.ts';
import { BASIC, BLAST, EARSHOT, fullHealth, RUN, SKILLS, WEAPONS } from './data.ts';
import {
  able, add, at, coverAt, DIRS, distance, flat, hostile, isWall, key, levelAt, line, person, reachable, same, thing, tileAt,
} from './world.ts';
import { perceivedBy, visibility } from './sight.ts';
import { afterCover } from './react.ts';
import { forecast, isLoaded, objection, PLAIN, resolve, stepsOf, strideOf, throwDistance, weaponOf } from './actions.ts';

export type Memory = {
  /** Moves made and actions tried this turn. */
  moves: number; tried: Set<string>;
  /** Went to see what that noise was. */
  looked?: boolean;
  /** The shut door that is in the way, or null if there is none. */
  shut?: string | null;
};
export const freshMemory = (): Memory => ({ moves: 0, tried: new Set() });

/** Harm this side would expect from a shot along a line, without chance. */
function shotHarm(w: World, from: Pos, shooter: Person, to: Pos, target: Person): number {
  const k = weaponOf(shooter);
  if (flat(from, to) > k.range || visibility(w, from, to, target.low) === 'hidden') return 0;
  let s = k.hit;
  const path = line(from, to);
  for (let i = 0; i < path.length - 1; i++) {
    if (w.people.some((q) => able(q) && !q.low && q !== shooter && q !== target && same(q, path[i]))) return 0;
    const c = coverAt(w, path[i]);
    if (c && ((c.cover === 'high' && i > 0) || (i === path.length - 2 && levelAt(w, from) <= levelAt(w, to)))) s = afterCover(s, c, target);
  }
  return Math.max(0, s - target.armour);
}
function threatAt(w: World, me: Person, p: Pos, foes: Person[]): number {
  let sum = 0;
  const here = { ...me, x: p.x, y: p.y };
  for (const f of foes) {
    const k = weaponOf(f);
    if (k.shot) sum += shotHarm(w, f, f, p, here);
    else if (flat(f, p) <= k.range + 3) sum += k.hit * 0.6;
    if (f.grenades > 0 && flat(f, p) <= 7) sum += 8;
  }
  return sum;
}
function hazardAt(w: World, me: Person, p: Pos): number {
  let sum = 0;
  if (tileAt(w, p).fire) sum += 80; else if (nearFire(w, p, 1)) sum += 25;
  if (tileAt(w, p).spill === 'powder') sum += 15;
  for (const t of w.things) {
    if (t.holder) continue;
    if (t.fuse && distance(w, p, t) <= BLAST.grenade.radius) sum += 150;
    if (t.kind === 'powder-cask' && !t.wet && distance(w, p, t) <= BLAST.cask.radius) sum += t.burning ? 200 : w.kineticSeen[me.faction] ? 90 * me.caution : 0;
    if (t.hangs && same(t, p) && w.kineticSeen[me.faction]) sum += 60 * me.caution;
  }
  // Nobody walks into a big sword that is going round, not even a friend's.
  for (const q of w.people) if (q !== me && q.id !== me.id && able(q) && q.prepared?.kind === 'sweep' && !q.prepared.hit.includes(me.id) && distance(w, q, p) <= 1) sum += 45;
  return sum;
}

type Option = { action: Action; score: number };

export function decide(real: World, id: string, mem: Memory): Action | null {
  const f = person(real, id)!.faction;
  const { world: w, remembered } = perceivedBy(real, f);
  const me = person(w, id)!;
  if (!able(me)) return null;
  const k = weaponOf(me);
  const foes = w.people.filter((q) => able(q) && hostile(w, me, q));
  const seen = foes.filter((q) => !remembered.has(q.id));
  const ok = (a: Action) => !mem.tried.has(JSON.stringify(a)) && objection(w, a) === null;
  const first = (...l: (Action | null | false | undefined)[]) => l.find((a): a is Action => !!a && ok(a)) ?? null;

  // A burning grenade in the hand has to go, towards an enemy if possible.
  if (me.holding && thing(w, me.holding)?.fuse) {
    const t = bestThrow(w, me, foes);
    if (t && ok(t)) return t;
    for (const d of DIRS) { const a: Action = { type: 'throw', who: id, to: add(me, d, 4) }; if (ok(a)) return a; }
  }
  // Danger underfoot.
  const lit = w.things.find((t) => t.fuse && !t.holder && distance(w, me, t) <= BLAST.grenade.radius);
  if (lit) {
    const extra = lit.fuse!.left >= 2 ? 20 : 40;
    const target = foes.some((q) => flat(q, me) <= 6 && flat(q, me) > 2);
    if (target && me.concentration >= BASIC['pick-up'][1] + BASIC.throw[1] + extra && me.caution < 0.6) {
      const up = first({ type: 'pick-up', who: id, item: lit.id });
      if (up) return up;
    }
  }
  if (me.weapon?.jammed) { const a = first({ type: 'use', who: id, what: 'clear-jam' }); if (a) return a; }
  if (!me.weapon) {
    const near = w.things.filter((t) => t.kind === 'weapon' && !t.holder).sort((a, b) => flat(a, me) - flat(b, me))[0];
    const a = near && first({ type: 'pick-up', who: id, item: near.id });
    if (a) return a;
  }

  // Somebody said something about their mother. That has to be settled at close range.
  const rude = me.goadedBy && mem.moves === 0 ? person(w, me.goadedBy) : undefined;
  if (rude && able(rude) && !me.low) {
    const near = [...reachable(w, me, stepsOf(me, 'walk'), (p) => tileAt(w, p).fire > 0).values()].sort((a, b) => flat(a.at, rude) - flat(b.at, rude) || a.steps - b.steps)[0];
    if (near?.steps && flat(near.at, rude) < flat(me, rude)) { const a = first({ type: 'walk', who: id, path: trim(w, me, near.path) }); if (a) return a; }
  }

  // Careless soldiers do not look who stands in between. The bullet finds out.
  const aim = me.caution <= .5 && w.people.some((q) => q.faction === 'folk') ? { ...w, people: w.people.filter((q) => q.faction !== 'folk' || hostile(w, me, q)) } : w;
  const here = hazardAt(w, me, me);
  const options: Option[] = [];

  // Attacks, judged by what they would really do.
  if (here < 100) {
    const tries: Action[] = [];
    for (const q of seen) {
      tries.push({ type: 'attack', who: id, target: q.id });
      if (me.skills.includes('called-shot') && me.concentration >= 90 && weaponOf(q).shot && weaponOf(q).hit > 30) tries.push({ type: 'called-shot', who: id, target: q.id, part: 'held' });
      const dir = DIRS.findIndex((d) => [2, 3, 4, 5, 6].some((n) => same(add(me, d, n), q)));
      if (dir >= 0 && me.skills.includes('charge')) tries.push({ type: 'charge', who: id, dir });
    }
    // The big sword goes round when somebody is there to be hit, and keeps others away as well.
    if (me.weapon?.kind === 'greatsword' && seen.some((q) => distance(w, q, me) <= 1)) tries.push({ type: 'sweep', who: id });
    // Past somebody with the sabre, to where it is quieter.
    if (me.weapon?.kind === 'sabre' && !me.low && seen.some((q) => flat(q, me) <= 5)) {
      const beside = (p: Pos) => seen.filter((q) => flat(q, p) <= 1).length;
      const runs = [...reachable(w, me, RUN, (p) => tileAt(w, p).fire > 0).values()].filter((r) => r.steps && !w.people.some((q) => able(q) && q.id !== id && same(q, r.at)) && [at(me), ...r.path.slice(0, -1)].some((p) => beside(p)));
      const quiet = (r: { at: Pos }) => threatAt(w, me, r.at, foes) + hazardAt(w, me, r.at); for (const r of runs.sort((a, b) => quiet(a) - quiet(b)).slice(0, 3)) tries.push({ type: 'slash', who: id, path: r.path });
    }
    for (const a of tries) {
      if (!ok(a)) continue;
      const s = judge(aim, me, a) + (a.type === 'sweep' ? 8 : 0);
      if (s > 4) options.push({ action: a, score: s });
    }
    if (me.grenades > 0 && !me.holding && me.concentration >= BASIC.use[1] + BASIC.throw[1]) {
      const t = bestThrow(aim, me, foes);
      const a: Action = { type: 'use', who: id, what: 'light-grenade' };
      if (t && ok(a)) options.push({ action: a, score: 45 });
    }
  }

  // A better place.
  const known = foes.length ? foes : [];
  // The garrison guards the way out: whoever is closest holds a gate tile once intruders are known.
  const gap = (p: Person) => Math.min(...w.hold.map((g) => flat(g, p)));
  const keeper = f === 'red' && w.hold.length > 0 && known.length > 0 && (w.mission !== 'yard' || known.some((q) => q.faction === 'team'))
    && w.people.filter((q) => q.faction === 'red' && able(q)).sort((a, b) => gap(a) - gap(b) || a.id.localeCompare(b.id))[0]?.id === id;
  // A strange noise is worth a look, for whoever is closest and not afraid.
  const odd = !known.length && w.heard[f] && w.round - w.heard[f].round <= 1 ? w.heard[f] : null;
  const curious = odd && !tooHurt(me) && w.people.filter((q) => q.faction === f && able(q) && !levelAt(w, q)).sort((a, b) => flat(a, odd) - flat(b, odd))[0]?.id === id;
  if (curious) mem.looked = true;
  // Whoever went to look stays there until the next turn. That is what makes a noise useful.
  const wait = !known.length && mem.looked && !curious;
  const goal: Pos = curious ? odd : (!tooHurt(me) && w.goals[f]) || me.post;
  const value = (p: Pos, steps: number) => {
    let v = -hazardAt(w, me, p) - threatAt(w, me, p, known) * (0.35 + me.caution * 0.8) - steps * 0.8;
    if (k.shot) {
      const best = Math.max(0, ...known.map((q) => shotHarm(w, p, me, q, q) * (remembered.has(q.id) ? 0.5 : 1)));
      v += best * 1.6;
      // Out of range is out of the fight. That has to be worth the walk.
      if (!best && known.length) v -= Math.min(...known.map((q) => flat(q, p))) * 2.2;
    } else if (known.length) {
      const near = Math.min(...known.map((q) => flat(q, p)));
      v += near <= k.range ? 45 : -near * 3;
      if (me.grenades > 0) v += near >= 3 && near <= 6 ? 40 : 0;
    }
    if (keeper) v += w.hold.some((g) => same(g, p)) ? 90 : -Math.min(...w.hold.map((g) => flat(g, p))) * 5;
    else if (!known.length) v -= flat(p, goal) * 4;
    else if (f === 'red') v -= Math.max(0, flat(p, me.post) - 7) * 6;
    if (tooHurt(me)) v -= threatAt(w, me, p, known) * me.caution;
    return v;
  };
  let place: { path: Pos[]; gain: number } | null = null;
  const relentless = w.goal === 'stand' && f === 'blue' && me.health < 45;
  if (!me.low && mem.moves < 3 && !wait && !relentless) {
    const base = value(me, 0);
    for (const r of reachable(w, me, 12, (p) => tileAt(w, p).fire > 0).values()) {
      if (!r.steps) continue;
      const gain = value(r.at, r.steps) - base;
      if (gain > 6 && (!place || gain > place.gain)) place = { path: r.path, gain };
    }
  }
  if (place) {
    const leg = (n: number): Action => ({ type: 'walk', who: id, path: trim(w, me, place!.path.slice(0, n)) });
    // As far as one order goes, or else a few steps.
    const a = first(leg(stepsOf(me, 'walk')), leg(strideOf(me)));
    if (a) options.push({ action: a, score: place.gain * (here >= 100 ? 10 : 0.9) });
  } else if (here >= 80 && levelAt(w, me) > 0) {
    for (const d of DIRS) { const a: Action = { type: 'jump', who: id, to: add(me, d) }; if (ok(a)) options.push({ action: a, score: 60 }); }
  }
  if (me.low && (here >= 80 || !seen.length || !k.shot)) { const a = first({ type: 'stance', who: id }); if (a && me.stamina >= 25) options.push({ action: a, score: here >= 80 ? 200 : 8 }); }

  // Whoever has come to kill does not wait to be found.
  if (w.goal === 'stand' && f === 'blue' && here < 80 && !options.some((o) => ['attack', 'charge', 'called-shot', 'use'].includes(o.action.type))) {
    if (me.low) { const a = first({ type: 'stance', who: id }); if (a) return a; }
    const a = hunt(w, me, mem, foes, remembered); if (a && ok(a)) return a;
  }
  // A shut door between them and what they came for. Doors are made of wood, and there are several of them.
  if (!seen.length || !options.length) { const b = breach(w, me, mem, foes.length ? foes : w.goals[f] ? [w.goals[f]] : []); if (b && ok(b)) options.push({ action: b, score: 7 }); }
  // Somebody of their own who is tied up, and within earshot. The closest one goes, and nobody turns their back on an enemy for it.
  const tied = here < 80 ? w.people.filter((q) => q.faction === f && q.tied && !w.people.some((o) => o.carries === q.id) && flat(q, me) <= EARSHOT && !w.people.some((o) => o.id !== id && o.faction === f && able(o) && flat(o, q) < flat(me, q))).sort((a, b) => flat(a, me) - flat(b, me))[0] : undefined;
  if (tied) {
    const pressed = seen.some((q) => flat(q, me) <= 3 || flat(q, tied) <= 2);
    const free: Action = { type: 'handle', who: id, target: tied.id };
    if (flat(tied, me) <= 1) { if (me.low) { const up: Action = { type: 'stance', who: id }; if (ok(up)) options.push({ action: up, score: pressed ? 18 : 60 }); } if (ok(free)) options.push({ action: free, score: pressed ? 18 : 60 }); }
    else if (mem.moves < 2) {
      const way = [...reachable(w, me, 24, (p) => tileAt(w, p).fire > 0).values()].filter((r) => r.steps && flat(r.at, tied) <= 1 && !w.people.some((o) => able(o) && o.id !== id && same(o, r.at))).sort((a, b) => a.steps - b.steps)[0];
      const go: Action | null = way ? { type: 'walk', who: id, path: trim(w, me, way.path.slice(0, stepsOf(me, 'walk'))) } : null; if (go && !me.low && ok(go)) options.push({ action: go, score: pressed ? 6 : 45 });
    }
  }
  options.sort((a, b) => b.score - a.score);
  if (options.length) return options[0].action;

  // Nothing urgent: get ready.
  if (k.shot && me.weapon!.unloaded) { const a = first({ type: 'reload', who: id }); if (a) return a; }
  const friend = w.people.find((q) => q.faction === f && q.condition === 'down' && !q.stable && distance(w, q, me) <= 1);
  if (friend) { const a = first({ type: 'tend', who: id, target: friend.id }); if (a) return a; }
  if (!me.tended && me.health < fullHealth(me) * 0.55) { const a = first({ type: 'tend', who: id, target: id }); if (a) return a; }
  if (known.length && !me.prepared) {
    const near = [...known].sort((a, b) => flat(a, me) - flat(b, me))[0];
    const a = first(
      isLoaded(me) && flat(near, me) <= 2 * k.range && { type: 'overwatch', who: id, at: at(near) },
      me.weapon?.kind === 'pike' && flat(near, me) <= 9 && { type: 'set-pike', who: id },
      me.weapon?.kind === 'rapier' && flat(near, me) <= 7 && { type: 'parry', who: id },
    );
    if (a) return a;
    // Get low behind something, if that helps against what is known.
    if (!me.low && k.shot && threatAt(w, { ...me, low: true }, me, known) < threatAt(w, me, me, known)) { const s = first({ type: 'stance', who: id }); if (s) return s; }
  }
  return null;
}
/** Goes to where somebody was last seen, by the shortest way on foot, and looks into the rooms one after the other if nobody is there. */
function hunt(w: World, me: Person, mem: Memory, foes: Person[], remembered: Set<string>): Action | null {
  const k = weaponOf(me), shoots = k.shot, seen = foes.filter((q) => !remembered.has(q.id));
  // A shot is as good as a blow, and somebody has to reload before it.
  if (shoots && me.weapon!.unloaded && seen.length) return null;
  const old = foes.filter((q) => remembered.has(q.id) && flat(q, me) > 2), rooms = w.watch.length ? [w.watch[(w.round + me.id.length) % w.watch.length]] : [];
  const far = [...reachable(w, me, 60, (p) => tileAt(w, p).fire > 0).values()], near = (l: Pos[], d: number) => l.flatMap((q) => far.filter((r) => flat(r.at, q) <= d && !w.people.some((o) => able(o) && o.id !== me.id && same(o, r.at)))).sort((a, b) => a.steps - b.steps)[0];
  /** Where a shot would get through, close by. */
  const nest = () => far.filter((r) => r.steps && r.steps <= 24 && !w.people.some((o) => able(o) && o.id !== me.id && same(o, r.at)) && seen.some((q) => shotHarm(w, r.at, me, q, q) > 6)).sort((a, b) => a.steps - b.steps)[0];
  for (const [l, d] of [[seen, 1], [old, 1], [rooms, 2]] as [Pos[], number][]) {
    if (!l.length) continue; const to = shoots && l === seen ? nest() ?? near(l, d) : near(l, d);
    if (!to) { const b = breach(w, me, mem, l); if (b) return b; continue; }
    if (!to.steps) { if (l === rooms) return null; continue; }
    if (mem.moves >= 2) return null;
    const path = trim(w, me, to.path.slice(0, stepsOf(me, 'walk'))); if (path.length) return { type: 'walk', who: me.id, path };
  }
  return null;
}
/** Towards the closest shut door, and then through it. Only for people who cannot get where they want to be. */
function breach(w: World, me: Person, mem: Memory, wanted: Pos[]): Action | null {
  if (me.low || !wanted.length || !w.things.some((t) => t.kind === 'door' && !t.open)) return null;
  const far = [...reachable(w, me, 40, (p) => tileAt(w, p).fire > 0).values()];
  if (mem.shut === undefined || mem.shut && !thing(w, mem.shut)) {
    const open = far.some((r) => wanted.some((q) => flat(q, r.at) <= 1)), l = w.things.filter((t) => t.kind === 'door' && !t.open && far.some((r) => flat(r.at, t) <= 1));
    mem.shut = open ? null : l.sort((a, b) => Math.min(...wanted.map((q) => flat(a, q))) + flat(a, me) - Math.min(...wanted.map((q) => flat(b, q))) - flat(b, me))[0]?.id ?? null;
  }
  const d = mem.shut ? thing(w, mem.shut) : undefined; if (!d) return null;
  const k = weaponOf(me); if (flat(d, me) <= (k.shot ? 1 : k.range)) return { type: 'attack', who: me.id, target: d.id };
  if (mem.moves >= 3) return null;
  const to = far.filter((r) => flat(r.at, d) === 1 && !w.people.some((q) => able(q) && q.id !== me.id && same(q, r.at))).sort((a, b) => a.steps - b.steps)[0]; if (!to?.steps) return null;
  const path = trim(w, me, to.path.slice(0, stepsOf(me, 'walk'))); return path.length ? { type: 'walk', who: me.id, path } : null;
}
const tooHurt = (p: Person) => p.health < 100 * 0.45 * p.caution * 1.6;

/** Cut a path so that it ends on a free tile. */
function trim(w: World, me: Person, path: Pos[]): Pos[] {
  const p = [...path];
  while (p.length && w.people.some((q) => able(q) && q.id !== me.id && same(q, p[p.length - 1]))) p.pop();
  return p;
}
function judge(w: World, me: Person, a: Action): number {
  const r = resolve(w, a, PLAIN, true);
  if (!r.ok) return -Infinity;
  let s = 0;
  for (const b of w.people) {
    const n = person(r.world, b.id);
    // Somebody who got away in the meantime.
    if (!n) continue;
    const lost = b.health - n.health + (b.condition === 'able' && n.condition !== 'able' ? 40 : 0);
    if (b.id === me.id) s -= lost * (0.5 + 2 * me.caution);
    else if (b.faction === me.faction) s -= lost * (0.8 + me.caution);
    // Bystanders are nobody's target. Some soldiers mind that more than others.
    else if (!hostile(w, me, b)) s -= lost * (0.4 + me.caution);
    else s += lost;
  }
  if (a.type === 'called-shot') s += 25;
  if (a.type === 'charge') s += person(r.world, me.id)!.x !== me.x || person(r.world, me.id)!.y !== me.y ? 6 : -50;
  return s;
}
function bestThrow(w: World, me: Person, foes: Person[]): Action | null {
  let best: Action | null = null, score = 20;
  const spots = new Map<string, Pos>();
  for (const q of foes) for (const d of [{ x: 0, y: 0 }, ...DIRS]) { const p = add(q, d); if (!isWall(w, p)) spots.set(key(p), p); }
  for (const p of spots.values()) {
    if (flat(p, me) > throwDistance(w, me, p) || distance(w, p, me) <= BLAST.grenade.radius) continue;
    let s = 0;
    for (const q of w.people) {
      const n = distance(w, p, q);
      if (!able(q) || n > 1) continue;
      const hit = BLAST.grenade.hit - 30 * n;
      s += hostile(w, me, q) ? hit : -hit * (q.faction === me.faction ? 0.6 + me.caution : me.caution * 0.8);
    }
    if (s > score) { score = s; best = { type: 'throw', who: me.id, to: p }; }
  }
  return best;
}

/** What Read tells about a person: what they would do next if nothing changed. */
export function plan(w: World, id: string): string {
  const p = person(w, id)!;
  const ready = structuredClone(w);
  const q = person(ready, id)!;
  q.concentration = Math.min(100, q.concentration + 65); q.stamina = Math.min(100, q.stamina + 20); q.spent = 0; q.walked = 0;
  const a = decide(ready, id, freshMemory());
  const name = (t: string) => person(w, t)?.name ?? 'something';
  if (!a) return `${p.name} means to stay put.`;
  switch (a.type) {
    case 'attack': return `${p.name} is about to attack ${name(a.target)}.`;
    case 'called-shot': return `${p.name} wants to shoot the weapon out of ${name(a.target)}'s hand.`;
    case 'walk': { const e = a.path[a.path.length - 1]; return `${p.name} is about to move ${['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][Math.max(0, DIRS.findIndex((d) => d.x === Math.sign(e.x - p.x) && d.y === Math.sign(e.y - p.y)))]}.`; }
    case 'use': return a.what === 'light-grenade' ? `${p.name} is about to light a grenade.` : `${p.name} will clear the weapon first.`;
    case 'reload': return `${p.name} is going to reload.`;
    case 'parry': return `${p.name} is going to wait for a blow.`;
    case 'sweep': return `${p.name} is about to swing at everybody around.`;
    case 'slash': return `${p.name} is about to run past somebody.`;
    case 'overwatch': case 'set-pike': return `${p.name} is going to wait for somebody to move.`;
    case 'charge': return `${p.name} is about to charge.`;
    case 'tend': return `${p.name} is going to look after wounds.`;
    default: return `${p.name} is about to ${a.type.replace('-', ' ')}.`;
  }
}
export { forecast, SKILLS, WEAPONS };
