// Which music fits. It follows what the team can see and hear, so it gives nothing away.
import type { Entry, World } from '../rules/types.ts';
import { able, hostile } from '../rules/world.ts';
import { sideSeesPerson } from '../rules/sight.ts';

export type Mood = 'camp' | 'road' | 'fight';
/** Rounds without anything bad until the music calms down. */
export const CALM = 2;
/** Something that makes hearts beat faster: somebody is hurt or shot at, or something explodes. */
export const alarming = (w: World, record: Entry[]): boolean => record.some((e) => (!e.seenBy || e.seenBy.includes('team')) && (e.t === 'blast' || e.t === 'shot' || e.t === 'melee' || e.t === 'down' || e.t === 'dead' || e.t === 'harm' && !!e.n && e.kind !== 'overcharge') || e.t === 'noise' && (e.n ?? 0) >= 4 && w.people.some((p) => p.faction === 'team' && able(p) && Math.max(Math.abs(p.x - e.at!.x), Math.abs(p.y - e.at!.y)) <= 24));
/** `last` is the round of the last alarm, or null. */
export function moodOf(w: World, last: number | null): Mood {
  if (w.mission === 'camp') return 'camp'; if (w.status !== 'playing') return 'road';
  if (last !== null && w.round - last < CALM) return 'fight';
  // An enemy who knows about the team and stands in plain sight is reason enough. One who has noticed nothing is not.
  // The first round belongs to the team.
  return w.round > 1 && w.people.some((q) => q.faction !== 'team' && able(q) && w.people.some((p) => p.faction === 'team' && able(p) && hostile(w, p, q) && !!w.known[q.faction][p.id] && w.round - w.known[q.faction][p.id].round <= 1) && sideSeesPerson(w, 'team', q)) ? 'fight' : 'road';
}
