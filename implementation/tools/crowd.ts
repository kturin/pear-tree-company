// Goose Fair without a screen: how many market people get away, depending on what the company does.
// Usage: node tools/crowd.ts [fights] [seed] [watch|open|help|items] [show]
import { beginTurn, chance } from '../src/rules/turns.ts';
import { restOfRound } from '../src/rules/play.ts';
import { objection, resolve, saved, stepsOf, strideOf } from '../src/rules/actions.ts';
import { gooseFair } from '../src/maps/goose-fair.ts';
import { COMPANY, HABIT, parse } from '../src/maps/company.ts';
import { able, flat, person, reachable, tileAt } from '../src/rules/world.ts';
import type { Action, Pos, World } from '../src/rules/types.ts';

const fights = Number(process.argv[2] ?? 40), seed = Number(process.argv[3] ?? 1), style = process.argv.slice(4).find((a) => !a.includes('=') && a !== 'show') ?? 'watch', show = process.argv.includes('show');
/** A number from 1 to 5, or a list as in the address of the page. */
const given = process.argv.find((a) => /^team=/.test(a))?.slice(5), party = !given ? undefined : /^\d$/.test(given) ? COMPANY.slice(0, Number(given)).map((c) => ({ id: c.id, kit: HABIT[c.id] })) : parse(given), ids = (party ?? COMPANY.slice(0, 3)).map((c) => c.id);
const tally: Record<string, number> = {}, spread: Record<number, number> = {}, rounds: number[] = []; let team = 0, dead = 0, fire = 0, soldiers = 0, slow = 0;
for (let n = 0; n < fights; n++) {
  const v = chance(seed * 1000 + n); let w = beginTurn(gooseFair(party), 'team', v).world;
  const act = (a: Action) => { if (objection(w, a)) return false; const r = resolve(w, a, v); if (r.ok) w = r.world; return r.ok; };
  const go = (id: string, to: Pos) => { for (let i = 0; i < 4; i++) { const p = person(w, id)!; if (!able(p) || flat(p, to) <= 1) return; if (p.low) act({ type: 'stance', who: id }); const r = [...reachable(w, p, 60, (q) => tileAt(w, q).fire > 0).values()].sort((a, b) => flat(a.at, to) - flat(b.at, to) || a.steps - b.steps)[0]; if (!r?.steps || !act({ type: 'walk', who: id, path: r.path.slice(0, stepsOf(p, 'walk')) }) && !act({ type: 'walk', who: id, path: r.path.slice(0, strideOf(p)) })) return; } };
  /** People hesitate, misread a hint, or try something that does not work. That costs one person a turn. */
  const luck = chance(seed * 77 + n), everybody = ids, slip = Number(process.argv.find((a) => a.startsWith('slip='))?.slice(5) ?? 0);
  while (w.status === 'playing' && w.round <= 20) {
    const ids = everybody.filter(() => (luck.harm() + 20) / 41 >= slip);
    if (style === 'watch') { for (const id of ids) if (able(person(w, id)) && !person(w, id)!.low) act({ type: 'stance', who: id }); }
    else {
      // With the right things: a crowbar for the gate, a whistle behind it, and everybody else fetches whoever cannot move.
      if (style === 'items') {
        const has = (kind: string) => ids.find((id) => able(person(w, id)) && person(w, id)!.tools.some((t) => t.kind === kind)), lever = has('crowbar'), pipe = has('whistle'), shut = () => w.things.find((t) => t.kind === 'gate' && t.y === 11);
        if (lever && shut()) { go(lever, shut()!); for (let i = 0; i < 3 && shut(); i++) act({ type: 'tool', who: lever, tool: 'crowbar', target: shut()!.id }); }
        if (pipe) { go(pipe, shut() ? { x: 28, y: 13 } : { x: 28, y: 5 }); act({ type: 'tool', who: pipe, tool: 'whistle', target: pipe }); }
        for (const id of ids) { if (id === pipe || id === lever && shut() || !able(person(w, id))) continue; const cold = w.people.filter((q) => q.faction === 'folk' && (q.condition === 'down' && !q.stable || able(q) && q.frozen)).sort((a, b) => flat(a, person(w, id)!) - flat(b, person(w, id)!))[0]; if (!cold) continue; go(id, cold); act(cold.condition === 'down' ? { type: 'tend', who: id, target: cold.id } : { type: 'handle', who: id, target: cold.id }); }
      }
      // Nela opens the churchyard, Orel shouts, Bela fetches whoever is too frightened to move.
      const gate = () => w.things.find((t) => t.kind === 'gate');
      if (style !== 'items') for (const id of ids.slice(-2)) if (gate()?.y === 11 && able(person(w, id))) { go(id, gate()!); for (let i = 0; i < 4 && gate()?.y === 11; i++) act({ type: 'handle', who: id, target: gate()!.id }); }
      if (style === 'help') {
        for (const id of ids) {
          if (!able(person(w, id))) continue;
          const cold = w.people.filter((q) => q.faction === 'folk' && (q.condition === 'down' && !q.stable || able(q) && q.frozen)).sort((a, b) => flat(a, person(w, id)!) - flat(b, person(w, id)!))[0];
          if (!cold) continue;
          go(id, cold); act(cold.condition === 'down' ? { type: 'tend', who: id, target: cold.id } : { type: 'handle', who: id, target: cold.id });
        }
        if (w.round <= 6 && gate()?.y !== 11) for (const who of ids) if (person(w, who)!.skills.includes('point-out')) act({ type: 'point-out', who, target: '28,10', to: 'red' });
      }
    }
    // Once enough people are safe, everybody goes to the closest way out.
    if (saved(w) >= w.need || w.round >= w.doom - 1) for (const id of ids) { const p = person(w, id)!; if (!able(p) || w.gate.some((g) => g.x === p.x && g.y === p.y)) continue; const far = reachable(w, p, 60), to = w.gate.filter((g) => far.has(`${g.x},${g.y}`)).sort((a, b) => far.get(`${a.x},${a.y}`)!.steps - far.get(`${b.x},${b.y}`)!.steps)[0]; if (to) { go(id, to); act({ type: 'walk', who: id, path: [...(reachable(w, person(w, id)!, 3).get(`${to.x},${to.y}`)?.path ?? [])] }); } }
    if (w.status !== 'playing') break;
    const t0 = performance.now(), g = restOfRound(w, v); for (let s = g.next(); ; s = g.next()) { if (s.done) { w = s.value; break; } if (show) for (const e of s.value.record) if (e.text) console.log(`  ${w.round} ${e.text}`); }
    slow = Math.max(slow, performance.now() - t0);
    if (show) console.log(`round ${w.round}: away ${w.away.map((p) => p.name).join(', ')} | ${w.people.map((p) => `${p.id} ${p.condition === 'able' ? p.health : p.condition} ${p.x},${p.y}`).join(' | ')}`);
  }
  const k = w.status === 'playing' ? 'undecided' : w.status, s = saved(w); tally[k] = (tally[k] ?? 0) + 1; spread[s] = (spread[s] ?? 0) + 1; rounds.push(w.round);
  team += w.people.filter((p) => p.faction === 'team' && !able(p)).length; dead += w.people.filter((p) => p.faction === 'folk' && p.condition === 'dead').length; fire += w.things.filter((t) => t.burning).length; soldiers += w.people.filter((p) => (p.faction === 'red' || p.faction === 'blue') && !able(p)).length;
}
rounds.sort((a, b) => a - b); const per = (n: number) => +(n / fights).toFixed(2);
console.log(JSON.stringify({ team: ids.length, style, fights, ...tally, saved: spread, folkDead: per(dead), teamDown: per(team), soldiersDown: per(soldiers), burningAtTheEnd: per(fire), medianRounds: rounds[rounds.length >> 1], longest: rounds.at(-1), slowestRoundMs: Math.round(slow) }));
