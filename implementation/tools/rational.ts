// A player who thinks. Every round it invents many plans, plays each of them forward, lets the others answer, and does what looked best.
// It sees only what the team sees. It is no genius: it plans one round ahead, and does not know any tricks with the furniture.
// Usage: node tools/rational.ts [games] [seed] [map=yard|fair|lodge] [team=4|bela.sabre,iva.rope] [plans=20] [show] [talk]
import { beginTurn, chance } from '../src/rules/turns.ts';
import { restOfRound } from '../src/rules/play.ts';
import { notice, Talk } from '../src/talk/talk.ts';
import { forecast, objection, resolve, saved, stepsOf, visitors, weaponOf } from '../src/rules/actions.ts';
import { perceivedBy, seesPerson } from '../src/rules/sight.ts';
import { MISSIONS } from '../src/maps/index.ts';
import { COMPANY, HABIT, parse, USUAL } from '../src/maps/company.ts';
import { able, flat, hostile, person, reachable, rises, tileAt } from '../src/rules/world.ts';
import { RUN } from '../src/rules/data.ts';
import type { Action, Entry, Person, Pos, Variation, World } from '../src/rules/types.ts';

const arg = (k: string) => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1), show = process.argv.includes('show');
const games = Number(process.argv[2] ?? 4), seed = Number(process.argv[3] ?? 1), map = (arg('map') ?? 'yard') as 'yard' | 'fair' | 'lodge', plans = Number(arg('plans') ?? 20), given = arg('team');
/** Orders to tie somebody up, in all the plans that were tried. */
let tied = 0;
const party = !given ? USUAL : /^\d$/.test(given) ? COMPANY.slice(0, Number(given)).map((c) => ({ id: c.id, kit: HABIT[c.id] })) : parse(given)!;
const ROLES = ['fight', 'fight', 'onward', 'hide', 'help'] as const; type Role = (typeof ROLES)[number];

let dice = chance(seed * 77 + 5); const roll = (n: number) => Math.min(n - 1, Math.floor(((dice.harm() + 20) / 41) * n)), pick = <T>(l: T[]): T => l[roll(l.length)];
/** Steps to the goal along real paths. A barred gate can be passed, but it counts as a long way. */
let field: { key: string; d: Int16Array } = { key: '', d: new Int16Array(0) };
function wayOut(w: World): Int16Array {
  const key = `${w.mission} ${w.things.filter((t) => t.kind === 'gate').map((t) => t.barred).join()} ${w.things.length}`; if (field.key === key) return field.d;
  const d = new Int16Array(w.width * w.height).fill(999), at = (x: number, y: number) => y * w.width + x, shut = new Map<number, number>();
  for (const t of w.things) if (t.blocks && !t.holder && t.mass !== 'light') shut.set(at(t.x, t.y), t.kind === 'gate' ? 6 + t.barred : 999);
  const queue = w.gate.map((g) => { d[at(g.x, g.y)] = 0; return g; });
  for (let i = 0; i < queue.length; i++) { const p = queue[i], n = d[at(p.x, p.y)]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + a, y = p.y + b; if (x < 0 || y < 0 || x >= w.width || y >= w.height) continue; const k = at(x, y), g = w.tiles[k].ground; if (g === 'wall' || g === 'water') continue; const c = n + 1 + (shut.get(k) ?? 0); if (c < d[k] && c < 900) { d[k] = c; queue.push({ x, y }); } } }
  field = { key, d }; return d;
}
/** A team with cudgels counts breath as well as blood. */
const gentle = party.some((m) => m.kit[0] === 'cudgel');
const steps = (w: World, p: Pos) => wayOut(w)[p.y * w.width + p.x];
/** How good a position is for the team, in health points, more or less. */
function worth(w: World): number {
  const left = (p: Person) => !able(p) && !w.gate.some((g) => g.x === p.x && g.y === p.y);
  // Friends are not left lying in the yard, as long as there is a choice.
  if (w.status === 'won') return 1500 + w.people.filter((p) => p.faction === 'team').reduce((s, p) => s + (able(p) ? p.health : p.condition === 'dead' ? -700 : left(p) && w.goal === 'gate' ? -600 : -60), 0);
  if (w.status === 'lost') return -5000;
  let s = 0;
  for (const p of w.people) {
    if (p.faction === 'team') { s += p.condition === 'dead' ? -260 : !able(p) ? (p.stable ? -90 : -150) : p.health + p.stamina * .1 + p.concentration * .1; if (able(p) && w.goal === 'gate') { s -= Math.min(80, steps(w, p)) * 2.5; } }
    else if (hostile(w, { faction: 'team' }, p)) s -= able(p) ? 70 + p.health * .6 + (gentle ? p.stamina * .6 : 0) : rises(p) ? 45 : 0;
  }
  if (w.goal === 'folk') { s += saved(w) * 70; for (const p of w.people) if (p.faction === 'folk') s += p.condition === 'dead' ? -120 : !able(p) ? -60 : p.frozen ? -30 : p.bound ? 4 : 0; s -= Math.min(...w.things.filter((t) => t.kind === 'gate' && t.y === 11).map((t) => t.barred * 12), 90) % 90; if (saved(w) >= w.need) for (const p of w.people) if (p.faction === 'team' && able(p)) s -= Math.min(60, steps(w, p)) * 4; }
  if (w.goal === 'stand') for (const p of w.people) if (p.faction === 'folk') s += p.condition === 'dead' ? -300 : p.condition === 'down' ? -120 : p.health;
  // An open gate is worth a walk.
  if (w.goal === 'gate') for (const t of w.things) if (t.kind === 'gate') s -= t.barred * 8;
  return s;
}
function act(w: World, a: Action | null, v: Variation): World | null { if (!a || objection(w, a)) return null; const r = resolve(w, a, v); return r.ok ? r.world : null; }
/** Everything somebody could do to somebody else, tried at random, the best of it by what it would really do. */
function blow(w: World, p: Person): Action | null {
  const foes = w.people.filter((q) => able(q) && hostile(w, p, q) && flat(p, q) <= 14); if (!foes.length) return null;
  let best: Action | null = null, top = 4; const who = p.id;
  const loose = w.things.filter((t) => t.mass === 'light' && !t.holder && !t.hangs && flat(t, p) <= 8).slice(0, 4);
  for (const q of foes) {
    const l: Action[] = [{ type: 'attack', who, target: q.id }, { type: 'shove', who, target: q.id }];
    for (const s of p.skills) { if (s === 'weighted-blow' || s === 'pull' || s === 'spark' || s === 'tamper') l.push({ type: s, who, target: q.id } as Action); if (s === 'hurl') for (const t of loose) l.push({ type: 'hurl', who, item: t.id, target: q.id }); if (s === 'called-shot') l.push({ type: 'called-shot', who, target: q.id, part: 'held' }); if (s === 'launch') l.push({ type: 'launch', who, target: q.id, dir: roll(8) }); if (s === 'goad') l.push({ type: 'goad', who, target: q.id }); }
    for (const a of l) { if (objection(w, a)) continue; const f = forecast(w, a); if (!f.ok) continue; const c = f.price; let s = (a.type === 'attack' ? Math.min(q.stamina, weaponOf(p).tires) * .7 + (weaponOf(p).tires >= q.stamina && weaponOf(p).tires ? 30 : 0) : 0) + ((a.type === 'tamper' || a.type === 'called-shot') && q.weapon && !q.weapon.jammed ? 14 : 0); for (const o of f.people) s += (o.friend ? -1.6 : 1) * ((o.low + o.high) / 2 + (o.down === 'yes' ? 45 : o.down === 'maybe' ? 18 : 0)); s -= (c.concentration + c.stamina) * .06 + f.overcharge * 1.2; if (s > top) { top = s; best = a; } }
  }
  // What only this weapon can do.
  const special: Action[] = p.weapon?.kind === 'greatsword' ? [{ type: 'sweep', who }] : p.weapon?.kind === 'sabre' ? [...reachable(w, p, RUN, (q) => tileAt(w, q).fire > 0).values()].filter((q) => q.steps && [p as Pos, ...q.path.slice(0, -1)].some((s) => foes.some((o) => flat(o, s) <= 1))).sort(() => roll(2) - .5).slice(0, 3).map((q) => ({ type: 'slash', who, path: q.path }) as Action) : [];
  for (const a of special) { if (objection(w, a)) continue; const f = forecast(w, a); if (!f.ok) continue; let s = -(f.price.concentration + f.price.stamina) * .06; for (const o of f.people) s += (o.friend ? -1.6 : 1) * ((o.low + o.high) / 2 + (o.down === 'yes' ? 45 : o.down === 'maybe' ? 18 : 0)); if (s > top) { top = s; best = a; } }
  if (p.skills.includes('spark')) for (const t of w.things) if (t.kind === 'powder-cask' && !t.wet) { const a: Action = { type: 'spark', who, target: t.id }; if (objection(w, a)) continue; const f = forecast(w, a); if (!f.ok) continue; const s = f.people.reduce((n, o) => n + (o.friend ? -2 : 1) * ((o.low + o.high) / 2 + (o.down === 'yes' ? 45 : 0)), 0); if (s > top) { top = s; best = a; } }
  return best;
}
function walkTo(w: World, p: Person, ok: (q: Pos) => number): Action[] {
  const far = [...reachable(w, p, 12, (q) => tileAt(w, q).fire > 0).values()].filter((r) => r.steps); let best = far[0], top = -1e9;
  for (const r of far) { const s = ok(r.at) - r.steps * .3; if (s > top) { top = s; best = r; } }
  if (!best || top <= ok(p)) return [];
  const out: Action[] = []; if (p.low) out.push({ type: 'stance', who: p.id }); let left = best.path; const most = stepsOf(p, 'walk');
  while (left.length && out.length < 5) { let k = Math.min(most, left.length); while (k > 1 && w.people.some((q) => q !== p && able(q) && flat(q, left[k - 1]) === 0)) k--; out.push({ type: 'walk', who: p.id, path: left.slice(0, k) }); left = left.slice(k); }
  return out;
}
/** Plays one turn of the team at random, but sensibly. Returns the orders and what they led to. */
function invent(w0: World, v: Variation, calm: boolean): { orders: Action[]; world: World } {
  let w = w0; const orders: Action[] = [], go = (a: Action | null): boolean => { const n = act(w, a, v); if (!n) return false; orders.push(a!); w = n; return true; };
  const ids = w.people.filter((p) => p.faction === 'team').map((p) => p.id).sort(() => roll(2) - .5);
  for (const id of ids) {
    const role: Role = calm ? pick(['onward', 'help', 'onward']) : pick([...ROLES]), me = () => person(w, id)!; if (!able(me())) continue;
    for (let n = 0; n < 6 && w.status === 'playing' && able(me()); n++) {
      const p = me();
      if (p.carries && w.goal === 'gate') { for (const a of walkTo(w, p, (q) => -steps(w, q))) if (!go(a)) break; break; }
      const hurt = w.people.find((q) => q.faction === 'team' && q.condition === 'down' && !q.stable && flat(q, p) <= 7 && !w.people.some((o) => o.carries === q.id));
      if (hurt && (role === 'help' || role === 'onward')) { if (flat(hurt, p) > 1) for (const a of walkTo(w, p, (q) => -flat(q, hurt))) if (!go(a)) break; if (go({ type: 'tend', who: id, target: hurt.id })) continue; }
      // Whoever is knocked out will get up again, unless somebody with a rope is quick.
      const sleeper = p.tools.some((t) => t.kind === 'rope') && !p.holding ? w.people.filter((q) => rises(q) && hostile(w, p, q) && flat(q, p) <= 8).sort((a, b) => flat(a, p) - flat(b, p))[0] : undefined;
      if (sleeper) { if (flat(sleeper, p) > 1) for (const a of walkTo(w, p, (q) => -flat(q, sleeper))) if (!go(a)) break; if (go({ type: 'tie', who: id, target: sleeper.id })) { tied++; continue; } }
      if (role === 'help') {
        if (p.health < 70 && !p.tended && go({ type: 'tend', who: id, target: id })) continue;
        if (w.goal === 'folk') {
          const cold = w.people.filter((q) => q.faction === 'folk' && (able(q) && q.frozen || q.condition === 'down' && !q.stable)).sort((a, b) => flat(a, p) - flat(b, p))[0];
          if (cold) { if (flat(cold, p) > 1) for (const a of walkTo(w, p, (q) => -flat(q, cold))) if (!go(a)) break; if (go(cold.condition === 'down' ? { type: 'tend', who: id, target: cold.id } : { type: 'handle', who: id, target: cold.id })) continue; }
          if (p.tools.some((t) => t.kind === 'whistle') && go({ type: 'tool', who: id, tool: 'whistle', target: id })) continue;
        }
        const down = calm && w.goal === 'gate' ? w.people.find((q) => q.faction === 'team' && q.condition === 'down' && !w.people.some((o) => o.carries === q.id)) : undefined;
        if (down) { if (flat(down, p) > 1) for (const a of walkTo(w, p, (q) => -flat(q, down))) if (!go(a)) break; go({ type: 'handle', who: id, target: down.id }); break; }
        break;
      }
      if (role === 'onward' && !w.gate.length) break;
      if (role === 'onward') {
        const bars = w.things.filter((t) => t.kind === 'gate' && t.barred > 0 && (w.goal === 'gate' || t.y === 11)).sort((a, b) => flat(a, p) - flat(b, p))[0];
        if (bars && flat(bars, p) <= 1) { const bar = p.tools.some((t) => t.kind === 'crowbar'); if (go(bar ? { type: 'tool', who: id, tool: 'crowbar', target: bars.id } : { type: 'handle', who: id, target: bars.id })) continue; break; }
        let moved = false; const eyes = w.goal === 'gate' ? w.people.filter((o) => able(o) && hostile(w, p, o)) : [];
        for (const a of walkTo(w, p, (q) => -(w.goal === 'gate' ? steps(w, q) : bars ? flat(q, bars) : Math.min(...w.gate.map((g) => flat(g, q)))) - eyes.filter((o) => flat(o, q) <= 10 && seesPerson(w, o, { ...p, ...q })).length * 1.5)) { if (!go(a)) break; moved = true; }
        if (!moved) break; continue;
      }
      if (role === 'hide') { let moved = false; const foes = w.people.filter((o) => able(o) && hostile(w, p, o)); if (foes.length && !p.low) { for (const a of walkTo(w, p, (q) => -foes.filter((o) => seesPerson(w, o, { ...p, ...q, low: true })).length * 6)) { if (!go(a)) break; moved = true; } go({ type: 'stance', who: id }); } if (p.weapon?.unloaded) go({ type: 'reload', who: id }); void moved; break; }
      if (p.weapon?.jammed && go({ type: 'use', who: id, what: 'clear-jam' })) continue;
      const b = blow(w, p); if (b && go(b)) continue;
      if (p.low && blow({ ...w, people: w.people.map((q) => (q.id === id ? { ...q, low: false } : q)) }, { ...p, low: false }) && go({ type: 'stance', who: id })) continue;
      if (p.weapon?.unloaded && go({ type: 'reload', who: id })) continue;
      const near = w.people.filter((q) => able(q) && hostile(w, p, q)).sort((a, c) => flat(a, p) - flat(c, p))[0]; if (!near || n > 2) break;
      // Whoever cannot strike any more waits for the others to do it.
      if (flat(near, p) <= 4 && (p.weapon?.kind === 'rapier' && go({ type: 'parry', who: id }) || p.weapon?.kind === 'pike' && go({ type: 'set-pike', who: id }))) break;
      const reach = p.weapon?.kind === 'crossbow' ? 8 : p.weapon?.kind === 'pistol' ? 4 : 1; let moved = false; if (flat(near, p) > reach) for (const a of walkTo(w, p, (q) => -Math.abs(flat(q, near) - reach))) { if (!go(a)) break; moved = true; } if (!moved) break;
    }
    if (p_(w, id)?.skills.includes('deflect') && roll(3) === 0) { const p = person(w, id)!, foe = w.people.filter((q) => able(q) && hostile(w, p, q) && q.weapon).sort((a, b) => flat(a, p) - flat(b, p))[0]; if (foe && able(p) && p.stamina >= 20) go({ type: 'deflect', who: id, from: Math.round(Math.atan2(foe.y - p.y, foe.x - p.x) / Math.PI * 4 + 8) % 8, bend: 'left' }); }
  }
  return { orders, world: w };
}
const p_ = (w: World, id: string) => person(w, id);
/** What the others would do, as far as anybody can guess. */
function answer(w: World, v: Variation): World { const g = restOfRound(w, v); for (let s = g.next(); ; s = g.next()) if (s.done) return s.value; }

/** `talk` prints what would be said, beside what has happened. A step takes about three seconds, like on the screen. */
const chat = process.argv.includes('talk'); let talk = new Talk(), clock = 0, words = 0;
function overhear(before: World, after: World, record: Entry[], a: Action | null) {
  clock += a ? 3000 : 2200; const cues = notice(before, after, record, a), said = talk.hear(after, cues, clock), seen = record.filter((e) => e.text && (!e.seenBy || e.seenBy.includes('team'))).map((e) => e.text).join(' ');
  if (seen || said.length) console.log(`   ${seen.slice(0, 230)}${cues.length ? ` [${cues.map((c) => c.id).slice(0, 4).join(' ')}]` : ''}`); for (const s of said) { words++; console.log(`        ${s.who.toUpperCase()}: ${s.text}${s.style === 'say' ? '' : ` (${s.style})`}`); }
}
function played(w: World, v: Variation): World { const g = restOfRound(w, v); let old = w; for (let s = g.next(); ; s = g.next()) { if (s.done) return s.value; overhear(old, s.value.world, s.value.record, null); old = s.value.world; } }

const tally: Record<string, number> = {}, rounds: number[] = []; let killed = 0, prisoners = 0, fallen = 0, dead = 0, all = 0, turns = 0, strolls = 0, steps_ = 0; const got: number[] = [];
for (let n = 0; n < games; n++) {
  const v = chance(seed * 1000 + n); dice = chance(seed * 500 + n * 13 + 3); let w = beginTurn(MISSIONS[map].make(party), 'team', v).world;
  // With nobody left to stop them, the rest is carrying. That takes patience, not thought, so it is not played.
  const over = () => w.goal === 'gate' && !w.relief?.people.length && !w.people.some((q) => able(q) && hostile(w, { faction: 'team' }, q)) && w.people.some((p) => p.faction === 'team' && able(p) && p.health > 0);
  while (w.status === 'playing' && w.round <= 40 && !over()) {
    const known = perceivedBy(w, 'team').world, calm = w.goal === 'gate' && !known.people.some((q) => able(q) && hostile(known, { faction: 'team' }, q));
    let best: Action[] = [], top = -1e9;
    for (let k = 0; k < (calm ? 6 : plans); k++) { const g = chance(seed * 99 + w.round * 31 + k), one = invent(known, g, calm), after = one.world.status === 'playing' ? answer(one.world, g) : one.world, s = worth(after); if (s > top) { top = s; best = one.orders; } }
    // A round in which the team does nothing but walk is a round without a decision.
    turns++; if (best.length && best.every((a) => ['walk', 'crawl', 'stance'].includes(a.type))) strolls++; for (const a of best) if ('path' in a) steps_ += a.path.length;
    for (const a of best) { const old = w, r = objection(w, a) ? null : resolve(w, a, v); if (!r?.ok) continue; w = r.world; if (chat) overhear(old, w, r.record, a); if (show) console.log(`  ${w.round} ${JSON.stringify(a).slice(0, 110)}`); if (w.status !== 'playing') break; }
    if (w.status === 'playing') w = chat ? played(w, v) : answer(w, v);
    if (show) console.log(`round ${w.round}: ${w.people.filter((p) => p.condition !== 'dead' && p.faction !== 'folk').map((p) => `${p.id} ${able(p) ? p.health : 'down'} ${p.x},${p.y}`).join(' | ')}${w.goal === 'folk' ? ` saved ${saved(w)} of ${visitors(w)}` : ''}`);
  }
  const early = over() && w.status === 'playing', k = early ? 'won' : w.status === 'playing' ? 'undecided' : w.status; tally[k] = (tally[k] ?? 0) + 1; rounds.push(w.round); const team = w.people.filter((p) => p.faction === 'team'); fallen += team.filter((p) => !able(p)).length; killed += w.people.filter((p) => p.faction !== 'team' && p.faction !== 'folk' && (p.condition === 'dead' || p.condition === 'down' && !p.tied && !p.out)).length; prisoners += w.people.filter((p) => p.tied).length; dead += team.filter((p) => p.condition === 'dead').length; if (k === 'won' && team.every((p) => p.condition !== 'dead' && (able(p) || early || w.goal !== 'gate' || w.gate.some((g) => g.x === p.x && g.y === p.y)))) all++; if (w.goal === 'folk') got.push(saved(w));
}
console.log(JSON.stringify({ map, team: party.length, games, ...tally, all, onlyWalking: `${strolls} of ${turns} rounds`, stepsPerRound: +(steps_ / Math.max(1, turns)).toFixed(1), fallen, dead, killed, prisoners, rounds: rounds.join(' '), ...(got.length ? { saved: got.join(' ') } : {}) }));
if (chat) console.log(`${words} lines in ${turns} rounds`);
