// A player without any sense: random orders on random targets, to find crashes, impossible states and surprises.
// Usage: node tools/monkey.ts [fights] [seed] [all] [free] [yard|fair|inn|ice|weigh|lodge] [usual] [talk] [all sounds] [chance] [seconds=40]. Every fight has its own team of 1 to 5 with
// anything in their bags, or `usual`. `free`: everybody knows every skill, never tires and starts anywhere.
import { beginTurn, chance } from '../src/rules/turns.ts';
import { restOfRound } from '../src/rules/play.ts';
import { forecast, resolve, stepsOf } from '../src/rules/actions.ts';
import { MISSIONS } from '../src/maps/index.ts';
import { COMPANY, ITEMS, SLOTS } from '../src/maps/company.ts';
import { SKILLS } from '../src/rules/data.ts';
import { able, ableAt, blockerAt, canStand, flat, isWall, isWater, reachable } from '../src/rules/world.ts';
import { soundOf } from '../src/sound/events.ts';
import { notice, Talk } from '../src/talk/talk.ts';
import type { Action, Entry, ItemId, Person, World } from '../src/rules/types.ts';

const fights = Number(process.argv[2] ?? 50), seed = Number(process.argv[3] ?? 1);
const free = process.argv.includes('free'), all = process.argv.includes('all'), map = (['yard', 'fair', 'inn', 'ice', 'weigh', 'lodge'] as const).find((m) => process.argv.includes(m)) ?? 'yard';
let s = seed * 7919; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
const pick = <T>(a: T[]): T => a[Math.floor(rnd() * a.length)];
const limit = 1000 * Number(process.argv.find((a) => a.startsWith('seconds='))?.slice(8) ?? 1e6); let begun = 0, rounds = 0;
const count: Record<string, number> = {}, said: Record<string, number> = {}, refused: Record<string, number> = {}, bad: string[] = [];
const add = (o: Record<string, number>, k: string) => { o[k] = (o[k] ?? 0) + 1; };

function idea(w: World, p: Person): Action {
  const who = p.id, near = (r: number) => ({ x: Math.max(0, Math.min(w.width - 1, p.x + Math.round((rnd() - .5) * 2 * r))), y: Math.max(0, Math.min(w.height - 1, p.y + Math.round((rnd() - .5) * 2 * r))) });
  const ids = (r: number) => { const l = [...w.people, ...w.things].filter((t) => flat(t, p) <= r).map((t) => t.id); const q = near(r); return rnd() < .25 || !l.length ? `${q.x},${q.y}` : pick(l); };
  const dir = Math.floor(rnd() * 8), roll = rnd();
  if (p.low && roll < .5) return { type: 'stance', who };
  if (roll < .3) { const type = 'walk' as const; const r = [...reachable(w, p, stepsOf(p, type)).values()].filter((q) => q.steps); return { type, who, path: r.length ? pick(r).path : [] }; }
  const reach = ids(10), beside = ids(1);
  if (p.tools.length && rnd() < .3) { const slot = Math.floor(rnd() * p.tools.length); return pick<Action>([{ type: 'tool', who, tool: p.tools[slot].kind, target: beside, slot }, { type: 'tool', who, tool: p.tools[slot].kind, target: beside, slot }, { type: 'tool', who, tool: p.tools[slot].kind, target: reach }, { type: 'tool', who, tool: p.tools[slot].kind, target: who }, { type: 'take-out', who, slot }, { type: 'give', who, slot, target: beside }]); }
  if (rnd() < .06) { const mate = pick(w.people.filter((q) => q.faction === p.faction)), one = () => Math.floor(rnd() * 6) - 1; return pick<Action>([{ type: 'swap', who, slot: rnd() < .4 ? null : one(), target: mate.id, theirs: one() }, { type: 'give', who, slot: one(), target: mate.id }, { type: 'leave', who, slot: one() }, { type: 'stow', who, weapon: true }]); }
  const own = ({ rapier: 'parry', pike: 'set-pike', greatsword: 'sweep' } as const)[p.weapon?.kind as 'rapier'];
  if (own && rnd() < .25) return { type: own, who } as Action;
  if (p.weapon?.kind === 'sabre' && rnd() < .25) { const r = [...reachable(w, p, 6).values()].filter((q) => q.steps); if (r.length) return { type: 'slash', who, path: pick(r).path }; }
  if (p.holding && rnd() < .3) return pick<Action>([{ type: 'stow', who }, { type: 'throw', who, to: near(6) }]);
  if (rnd() < .15) return pick<Action>([{ type: 'swing', who, to: near(6) }, { type: 'launch', who, target: beside, dir }, { type: 'vault', who, to: near(4) }, { type: 'coordinate', who, target: reach }, { type: 'rally', who }, { type: 'goad', who, target: reach }]);
  return pick<Action>([
    { type: 'attack', who, target: rnd() < .5 ? reach : beside }, { type: 'shove', who, target: beside }, { type: 'nudge', who, target: reach, dir }, { type: 'gust', who, at: near(6), dir }, { type: 'handle', who, target: beside }, { type: 'tie', who, target: w.people.find((q) => q.id !== who && q.condition === 'down' && flat(q, p) <= 1)?.id ?? beside }, { type: 'handle', who, target: beside },
    { type: 'pull', who, target: reach }, { type: 'weighted-blow', who, target: beside }, { type: 'read', who, target: reach }, { type: 'spark', who, target: reach }, { type: 'spark', who, target: reach }, { type: 'tamper', who, target: reach },
    { type: 'point-out', who, target: reach, to: pick(['red', 'blue'] as const) }, { type: 'called-shot', who, target: reach, part: pick(['held', 'leg', 'rope'] as const) }, { type: 'throw', who, to: near(6) }, { type: 'jump', who, to: near(2) }, { type: 'reload', who },
    { type: 'pick-up', who, item: w.things.find((t) => flat(t, p) === 0)?.id ?? 'none' }, { type: 'hurl', who, item: w.things.find((t) => t.mass === 'light' && flat(t, p) <= 6)?.id ?? 'none', target: reach }, { type: 'use', who, what: 'light-grenade' }, { type: 'tend', who, target: beside }, { type: 'drop', who },
  ]);
}
function check(w: World, what: string) {
  const say = (t: string) => { if (bad.length < 20) bad.push(`${what}: ${t}`); };
  for (const p of w.people) {
    if (p.faction === 'team' && p.tools.length + (p.weapon && p.weapon.kind !== 'fists' ? 1 : 0) > SLOTS) say(`${p.id} carries more than ${SLOTS} things`);
    if (![p.health, p.stamina, p.concentration, p.x, p.y].every(Number.isInteger)) say(`${p.id} has a broken number`);
    if (p.health < 0 || p.stamina < 0 || p.concentration < 0) say(`${p.id} is below zero`);
    if (able(p) && !p.inWell && !p.inWater && (isWall(w, p) || blockerAt(w, p))) say(`${p.id} stands inside ${isWall(w, p) ? 'a wall' : blockerAt(w, p)!.kind}`);
    if (able(p) && !p.inWell && !p.inWater && ableAt(w, p)!.id !== p.id) say(`${p.id} shares a tile`);
    if (p.carries && !w.people.some((q) => q.id === p.carries && q.condition === 'down' && q.x === p.x && q.y === p.y)) say(`${p.id} carries nobody`);
    if (p.holding && !w.things.some((t) => t.id === p.holding)) say(`${p.id} holds nothing`);
  }
  for (const t of w.things) if (t.rider && !w.people.some((p) => p.id === t.rider && p.x === t.x && p.y === t.y)) say(`${t.id} has lost its rider`);
  for (const t of w.things) if (!t.holder && t.blocks && (isWall(w, t) || w.things.some((o) => o !== t && o.blocks && !o.holder && o.x === t.x && o.y === t.y))) say(`${t.id} is inside something`);
  for (const t of w.things) if (t.burning && t.wet || !t.holder && isWater(w, t) && t.mass !== 'fixed') say(`${t.id} is impossible`);
}
/** `talk` prints what the team would say about all this. */
const chat = process.argv.includes('talk'), talk = new Talk(rnd); let clock = 0;
function overhear(before: World, after: World, record: Entry[], a: Action | null) { const cues = notice(before, after, record, a); clock += 3500; const said = talk.hear(after, cues, clock); if (chat && said.length) console.log(`${record.filter((e) => e.text).map((e) => e.text).join(' ').slice(0, 170)} [${cues[0].id}]\n${said.map((s) => `      ${s.who.toUpperCase()}: ${s.text}`).join('\n')}`); }
/** `sounds` lists every message with the sound that goes with it. */
const ears = process.argv.includes('sounds'); let where: World;
const note = (r: Entry[]) => { for (const e of r) if (e.text) add(said, (ears ? `${(soundOf(e, where)?.name ?? '-').padEnd(9)} ` : '') + e.text.replace(/\b(Bela|Nela|Orel|Iva|Marin|Cezin|Amel|Feri|Lev|Toma)( \w+)?\b/g, 'N').replace(/\d+/g, '#')); };
/** `chance` repeats every order with the smallest and the largest luck, and lists what luck has decided. */
const edges = process.argv.includes('chance'), decided: Record<string, number> = {}, example: Record<string, string> = {}; let tried = 0;
function luck(w: World, a: Action) {
  const marks = [-20, 0, 20].flatMap((h) => [-1, 0, 1].map((t) => {
    const r = resolve(w, a, { harm: () => h, tiles: () => t }); if (!r.ok) return null; const e = r.record, of = (k: Entry['t']) => [...new Set(e.filter((q) => q.t === k).map((q) => q.who ?? `${q.kind} ${q.at?.x},${q.at?.y}`))].sort().join();
    return { broken: of('break'), blasts: of('blast'), 'over an edge': [of('fall'), of('soak')].join('/'), 'on fire': r.world.things.filter((q) => q.burning || q.smoulders).map((q) => q.id).join() + r.world.tiles.flatMap((q, i) => (q.fire ? [i] : [])).join(), down: of('down'), reached: of('harm') };
  })).filter((m) => !!m); tried++;
  for (const k of ['broken', 'blasts', 'over an edge', 'on fire', 'down', 'reached'] as const) if (new Set(marks.map((m) => m[k])).size > 1) { const fell = new Set(marks.map((m) => m.down)).size > 1 && k !== 'down' ? `${k}, because somebody went down or not` : k; add(decided, fell); example[fell] ??= `${JSON.stringify(a)} ${[...new Set(marks.map((m) => m[k]))].join(' <> ')}`.slice(0, 260); }
}
let fallenHouses = 0, blasts = 0, orders = 0; const t0 = performance.now();
for (let n = 0; n < fights && performance.now() - t0 < limit; n++) {
  begun++;
  const kinds = Object.keys(ITEMS) as ItemId[], team = process.argv.includes('usual') ? undefined : COMPANY.map((c) => c.id).sort(() => rnd() - .5).slice(0, 1 + n % 5).map((id) => ({ id, kit: Array.from({ length: Math.floor(rnd() * (SLOTS + 1)) }, () => pick(kinds)) }));
  const v = chance(seed * 1000 + n); let w = beginTurn(MISSIONS[map].make(team), 'team', v).world; where = w;
  while (w.status === 'playing' && w.round <= 25 && performance.now() - t0 < limit) {
    rounds++;
    if (free) for (const p of w.people) if (p.faction === 'team') {
      if (w.round === 1) { const spots = w.tiles.flatMap((_, i) => { const q = { x: i % w.width, y: Math.floor(i / w.width) }; return canStand(w, q) && (q.x < 33 || map === 'lodge') && (map !== 'inn' || w.tiles[q.y * w.width + q.x].roof) ? [q] : []; }); Object.assign(p, pick(spots), { skills: Object.keys(SKILLS), low: false, mental: 4, kinetic: 4 }); }
      Object.assign(p, { health: 100, stamina: 130, concentration: 130, spent: 0, walked: 0 }); if (p.condition === 'down' && canStand(w, p)) p.condition = 'able';
    }
    for (let i = 0; i < 24 && w.status === 'playing'; i++) {
      const p = pick(w.people.filter((q) => q.faction === 'team')); if (!able(p)) continue;
      const a = idea(w, p);
      try { if (i % 4 === 0) forecast(w, a); const r = resolve(w, a, v); orders++; if (!r.ok) { add(refused, `${a.type}: ${r.reason}`); continue; } add(count, a.type); note(r.record); overhear(w, r.world, r.record, a); if (edges) luck(w, a); blasts += r.record.filter((e) => e.t === 'blast').length; w = r.world; check(w, JSON.stringify(a)); }
      catch (e) { bad.push(`${JSON.stringify(a)}: ${(e as Error).stack?.split('\n').slice(0, 3).join(' ')}`); }
    }
    if (w.status !== 'playing') break;
    const g = restOfRound(w, v); for (let q = g.next(); ; q = g.next()) { if (q.done) { w = q.value; break; } note(q.value.record); overhear(w, q.value.world, q.value.record, null); }
    check(w, `round ${w.round}`);
  }
  fallenHouses += w.houses.filter((h) => h.fallen).length; add(count, `= ${w.status}`);
}
const top = (o: Record<string, number>, n: number) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
console.log(JSON.stringify({ map, fights: begun, rounds, orders, fallenHouses, blasts, seconds: Math.round((performance.now() - t0) / 1000) }));
console.log('problems', bad.length, [...new Set(bad)].slice(0, 12));
if (edges) console.log(`decided by chance, of ${tried} orders:`, decided, example);
if (all) { console.log(JSON.stringify(top(count, 40))); console.log(top(refused, 30)); console.log(top(said, 400).map(([k, c]) => `${c} ${k}`).join('\n')); }
