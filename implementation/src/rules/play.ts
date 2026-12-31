// Runs a fight step by step. The view and the self-play tool both use this.
import type { Action, Entry, FactionId, Variation, World } from './types.ts';
import { decide, freshMemory, type Memory } from './ai.ts';
import { flee, petrified } from './folk.ts';
import { resolve } from './actions.ts';
import { able, person } from './world.ts';
import { beginTurn, dive, diveSpot, divesOffered, hasAble, worldTurn } from './turns.ts';

export type Step = { world: World; record: Entry[]; label?: string };

/**
 * Every step is handed out before the next one is decided. Whoever plays the steps may hand back a
 * changed world, for example after somebody dived away from a grenade.
 */
export type Steps = Generator<Step, World, World | undefined>;

/** What a computer-controlled side does in its turn, one committed action at a time. */
export function* sideTurn(start: World, f: FactionId, v: Variation): Steps {
  const begun = beginTurn(start, f, v);
  let w = (yield { ...begun, label: f }) ?? begun.world;
  if (f === 'folk') {
    const fresh = structuredClone(w), rec: Entry[] = [];
    for (const p of fresh.people) if (p.faction === 'folk' && able(p) && !p.frozen && petrified(w, p)) { p.frozen = true; p.low = true; rec.push({ t: 'note', who: p.id, at: { x: p.x, y: p.y }, text: `${p.name} cannot move for fear.` }); }
    if (rec.length) w = (yield { world: fresh, record: rec }) ?? fresh;
  }
  for (const id of w.people.filter((p) => p.faction === f).map((p) => p.id)) {
    const mem: Memory = freshMemory();
    for (let n = 0; n < 14 && w.status === 'playing' && able(person(w, id)); n++) {
      const a = f === 'folk' ? flee(w, id, mem.moves) : decide(w, id, mem);
      if (!a) break;
      const r = resolve(w, a, v);
      // A refused action costs nothing, but nobody tries it twice.
      if (!r.ok) { mem.tried.add(JSON.stringify(a)); continue; }
      if (a.type === 'walk' || a.type === 'jump') mem.moves++;
      if (a.type === 'stance' || a.type === 'charge') mem.tried.add(JSON.stringify(a));
      w = (yield { world: r.world, record: r.record }) ?? r.world;
      for (const s of dives(w, r.record, f, v)) w = (yield s) ?? s.world;
    }
  }
  // An insult lasts for one turn.
  if (w.people.some((p) => p.faction === f && p.goadedBy)) { w = structuredClone(w); for (const p of w.people) if (p.faction === f) p.goadedBy = null; }
  return w;
}
/** Computer-controlled people dive whenever they are offered to. The team is asked by the view. */
export function dives(start: World, record: Entry[], acting: FactionId, v: Variation): Step[] {
  let w = start;
  const out: Step[] = [];
  for (const d of divesOffered(w, record, acting)) {
    const p = person(w, d.who)!, g = w.things.find((t) => t.id === d.from);
    if (p.faction === 'team' || !g) continue;
    const to = diveSpot(w, p, g), r = to && resolve(w, dive(p.id, to), v);
    if (r && r.ok) { w = r.world; out.push({ world: w, record: r.record }); }
  }
  return out;
}
/** Everything between two turns of the team. Sides with nobody left are skipped. */
export function* restOfRound(start: World, v: Variation): Steps {
  let w = start;
  for (const f of w.order.filter((q) => q !== 'team')) {
    if (w.status !== 'playing') return w;
    if (!hasAble(w, f) && !w.things.some((t) => t.fuse?.owner === f)) continue;
    const turn = sideTurn(w, f, v);
    let s = turn.next();
    while (!s.done) s = turn.next(yield s.value);
    w = s.value;
  }
  if (w.status !== 'playing') return w;
  const world = worldTurn(w, v);
  w = (yield { ...world, label: 'world' }) ?? world.world;
  if (w.status !== 'playing') return w;
  const next = beginTurn(w, 'team', v);
  return (yield { ...next, label: 'team' }) ?? next.world;
}
export type { Action };
