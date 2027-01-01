// Who says what, and when. `notice` finds out what has happened, `Talk` decides whether somebody has a word to say about it.
// Neither of them touches the game: they only look at the world before and after.
import type { Action, Entry, Person, Pos, World } from '../rules/types.ts';
import { fullHealth, fullStamina } from '../rules/data.ts';
import { isOut, able, flat, person, thing, tileAt } from '../rules/world.ts';
import { nameOf } from '../rules/react.ts';
import { sideSeesPerson } from '../rules/sight.ts';
import { LINES, type Persona } from './lines.ts';

export type Style = 'say' | 'shout' | 'mutter' | 'sing';
export type Said = { who: string; text: string; style: Style };
/** Something worth a word. `a` did it, `v` felt it. */
export type Cue = { id: string; a?: string; v?: string; thing?: string; n?: number; at?: Pos };
const TEAM = ['bela', 'nela', 'orel', 'iva', 'marin'];
export const personaOf = (p: Person): Persona | null => (TEAM.includes(p.id) ? (p.id as Persona) : p.faction === 'red' || p.faction === 'blue' || p.faction === 'folk' ? p.faction : null);
/** The women among the soldiers and the people of the market. */
const SHE = ['Petra', 'Sella', 'Luce', 'Ysa', 'Dorte', 'Linne', 'Greet', 'Hanne', 'Berte', 'Agnes', 'Marthe', 'Nela', 'Iva', 'Anna', 'Joan'];
export const first = (p?: Person) => p?.name.replace(/^(Brother \w+|\S+).*$/, '$1') ?? '';

/** How likely somebody opens their mouth. Whatever is missing here is worth a word every second time. */
const CHANCE: Record<string, number> = {
  'start.yard': 1, 'start.fair': 1, 'start.inn': 1, 'start.weigh': 1, 'start.lodge': 1, light: 1, 'start.ice': 1, banter: 1, down: 1, dead: 1, oops: 1, oopsDown: 1, insulted: 1, insultedNurse: 1, ripped: 1, 'no.wall': .5, 'no.reload': 1, indecisive: 1, bell: 1, relief: 1, cask: 1, net: 1, breeches: 1, ox: .9, fever: 1, failing: 1, tow: 1, towFast: 1, scatter: .7, ferry: 1, ferryGone: 1, cannon: 1, lion: 1, jet: .8, tossGoose: 1, 'item.goose': 1, grenadeNear: .9, hotGrenade: .9, drown: 1, chain: 1, housefire: .9, housefall: .8, sillyAgain: 1, folkDead: 1, returned: .9, ownGoal: .9, away: .5, gate: .9,
  knockedOut: .8, tiedUp: .8, untied: .8, wakes: .5, mateOut: 1, 'silly.tie': .75, hit: .22, armour: .35, thud: .4, hurt: .35, badlyHurt: .7, letThem: .08, honk: .22, 'folk.fear': .3, poked: .4, toss: .35, acrobat: .5, broke: .4, 'foe.hits': .25, 'foe.spots': .8, 'foe.kinetic': .8, creak: .35, lit: .4,
  'silly.self': .75, 'silly.tend': .75, 'silly.goad': .75, 'silly.coordinate': .75, 'silly.attack': .5, 'silly.push': .5, 'silly.use': .3, 'silly.spark': .5, 'silly.tamper': .5, 'silly.read': .5, 'silly.air': .25,
  'no.reach': .4, 'no.sight': .5, 'no.strength': .6, 'no.hands': .5, 'no.way': .4, 'no.bolts': .8, 'no.tool': .7, 'no.else': .25, 'self.hurt': .5, 'self.crouch': .5,
};
/** Who is likely to speak: whoever did it, whoever felt it, or somebody who watched. */
const ROLE: Record<string, [number, number, number]> = { scatter: [0, 4, 1], cannon: [3, 0, 3], lion: [3, 1, 2], jet: [3, 0, 2], hit: [3, 3, 1], oops: [2, 6, 1], tended: [1, 3, 0], tendFoe: [2, 2, 1], knockedOut: [3, 0, 2], tiedUp: [2, 2, 1], wakes: [0, 3, 1], untied: [0, 1, 3], hurt: [0, 3, 1], badlyHurt: [0, 3, 2], downed: [3, 0, 3], insulted: [0, 1, 0], insultedNurse: [0, 1, 0], 'item.goose': [1, 3, 3], 'item.brandy': [0, 3, 1], 'item.cards': [2, 2, 1], breeches: [2, 1, 4], toss: [1, 2, 0], tossGoose: [1, 3, 0] };
const EARS = 15;
/** For how many seconds something like this spoils the mood. */
const GRIM: Record<string, number> = { fever: 60, failing: 120, hurt: 40, badlyHurt: 60, ambush: 40, burnt: 40, choke: 40, cold: 40, down: 90, oopsDown: 90, drown: 60, dead: 150, folkDead: 90, folkHurt: 40 };

export class Talk {
  private decks = new Map<string, string[]>();
  private quiet = 0;
  private grim = 0;
  private lastSpeaker = '';
  private recent: string[] = [];
  private nonsense = 0;
  /** Who dressed whose wound last, and when. */
  private nurse = { a: '', v: '', until: 0 };
  private changes = { key: '', n: 0 };
  private random: () => number;
  /** Whoever the player can see goes first. */
  private inView: (id: string) => boolean;
  constructor(random: () => number = Math.random, inView: (id: string) => boolean = () => true) { this.random = random; this.inView = inView; }

  /** One conversation, or nothing. `now` is in milliseconds. */
  hear(w: World, cues: Cue[], now: number): Said[] {
    for (const c of cues) { const s = GRIM[c.id]; if (s) this.grim = Math.max(this.grim, now + s * 1000); }
    for (const c of cues) {
      if ((c.id === 'tended' || c.id === 'saved') && c.a && c.v) this.nurse = { a: c.a, v: c.v, until: now + 60000 };
      if (c.id === 'insulted' && c.a === this.nurse.v && c.v === this.nurse.a && now < this.nurse.until) c.id = 'insultedNurse';
      // Three pointless orders in a row are a topic of their own.
      if (c.id.startsWith('silly.')) { if (++this.nonsense % 3 === 0) c.id = 'sillyAgain'; } else if (!c.id.startsWith('no.') && !c.id.startsWith('self.') && c.a) this.nonsense = 0;
      // Changing the weapon is nothing to talk about, unless it does not stop.
      if (c.id === 'indecisive') { const k = `${c.a} ${c.n}`; if (this.changes.key !== k) this.changes = { key: k, n: 0 }; if (++this.changes.n !== 3) continue; }
      const p = CHANCE[c.id] ?? .5;
      // People do not talk over each other, unless it matters.
      if (p < .9 && now < this.quiet || this.random() >= p) continue;
      const said = this.pick(w, c); if (!said.length) continue;
      this.quiet = now + 2600 + said.reduce((n, s) => n + s.text.length * 45, 0); this.lastSpeaker = said[0].who; return said;
    }
    return [];
  }
  /** Something for a quiet moment. */
  idle(w: World, now: number, patient = true): Said[] {
    // Nobody talks about soup while somebody is bleeding.
    const l = moods(w).filter((c) => now >= this.grim || patient && now >= this.grim - 60000 && /^(self|near)/.test(c.id)); if (!l.length) return [];
    if (patient) this.quiet = 0; return this.hear(w, [l[Math.floor(this.random() * l.length)]], now);
  }

  private pick(w: World, c: Cue): Said[] {
    const e = LINES[c.id]; if (!e) return [];
    /** What somebody could say here: what everybody like them says, and what only they would say. */
    const words_ = (p: Person, role: 'a' | 'v' | 'o'): string[] => { const k = personaOf(p), l = e[role]; return !k || !l ? [] : k === 'folk' ? [...(l.folk ?? []), ...((l as Record<string, string[]>)[p.id] ?? [])] : l[k] ?? []; };
    const a = c.a ? person(w, c.a) : undefined, v = c.v ? person(w, c.v) : undefined, spot = c.at ?? v ?? a;
    const speaks = (p: Person | undefined, role: 'a' | 'v' | 'o'): p is Person => { return !!p && !!words_(p, role).length && (able(p) || role === 'v' && c.id === 'drown') && !p.inWell && (p.faction === 'team' || sideSeesPerson(w, 'team', p)); };
    const near = w.people.filter((p) => p.id !== c.a && p.id !== c.v && speaks(p, 'o') && !p.inWater && (p.faction === 'team' || !v || p.faction === v.faction) && (!spot || flat(p, spot) <= EARS));
    // Not always the same one, if there is a choice.
    const crowd = near.length > 1 ? near.filter((p) => p.id !== this.lastSpeaker) : near, [wa, wv, wo] = ROLE[c.id] ?? [3, 2, 2];
    const pool: { p: Person; role: 'a' | 'v' | 'o'; weight: number }[] = [...(speaks(a, 'a') ? [{ p: a, role: 'a' as const, weight: wa }] : []), ...(speaks(v, 'v') ? [{ p: v, role: 'v' as const, weight: wv }] : []), ...crowd.map((p) => ({ p, role: 'o' as const, weight: wo / crowd.length }))].filter((q) => q.weight > 0).map((q) => (this.inView(q.p.id) ? q : { ...q, weight: q.weight * .1 }));
    // Whoever would only repeat themselves leaves it to somebody else.
    let who: (typeof pool)[number] | undefined, line: string | undefined;
    while (pool.length && !line) { let r = this.random() * pool.reduce((n, q) => n + q.weight, 0); who = pool.find((q) => (r -= q.weight) < 0) ?? pool.at(-1)!; line = this.draw(`${c.id} ${who.role} ${personaOf(who.p) === 'folk' ? who.p.id : personaOf(who.p)}`, words_(who.p, who.role)); if (!line) pool.splice(pool.indexOf(who), 1); }
    if (!who || !line) return []; const out: Said[] = [];
    const about = v ?? w.people.find((p) => spot && p.x === spot.x && p.y === spot.y), she = SHE.includes(first(about)), words: Record<string, string> = { A: first(a), V: first(v), full: v?.name ?? '', role: v?.role ?? '', thing: c.thing || 'thing', n: String(c.n ?? ''), ...(she ? { he: 'she', him: 'her', his: 'her', sir: 'madam', lad: 'girl' } : { he: 'he', him: 'him', his: 'his', sir: 'sir', lad: 'lad' }) };
    const fill = (l: string) => l.replace(/\{(\w+)\}/g, (_, k: string) => words[k] ?? (k === 'He' || k === 'His' ? words[k.toLowerCase()].replace(/^./, (x) => x.toUpperCase()) : '')).replace(/\b([Aa]) (?=[aeiou])/g, '$1n ');
    for (const [i, part] of line.split(' | ').entries()) {
      const m = i ? /^([a-z]+|\{A\}): (.*)$/.exec(part) : null, id = i ? m![1] === '{A}' ? c.a : m![1] : who.p.id, p = id ? person(w, id) : undefined;
      // Whoever should answer is not there, or cannot. Then the joke has to do without.
      if (!p || !able(p) || i && (p.inWater || p.inWell || flat(p, who.p) > EARS)) { if (i === 1 && line.includes('?') === false) break; if (i) break; continue; }
      const raw = fill(i ? m![2] : part), style: Style = raw[0] === '!' ? 'shout' : raw[0] === '~' ? 'mutter' : raw[0] === '♪' ? 'sing' : 'say';
      out.push({ who: p.id, text: style === 'shout' || style === 'mutter' ? raw.slice(1) : raw, style });
    }
    return out;
  }
  /** Every line is heard once before any of them comes back. */
  private draw(key: string, lines: string[]): string | undefined {
    let d = this.decks.get(key); if (!d?.length) { d = [...lines]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(this.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } this.decks.set(key, d); }
    const at = d.findLastIndex((l) => !this.recent.includes(l)); if (at < 0) return undefined;
    const [line] = d.splice(at, 1); if (line.length > 4 && !/uck off/.test(line)) { this.recent.push(line); if (this.recent.length > 25) this.recent.shift(); } return line;
  }
}

/** What could be on somebody's mind when nothing happens. */
export function moods(w: World): Cue[] {
  const team = w.people.filter((p) => p.faction === 'team' && able(p)), out: Cue[] = []; if (!team.length) return [{ id: 'banter' }];
  out.push({ id: w.mission === 'inn' ? 'weather.smoke' : w.mission === 'ice' ? 'weather.frost' : w.weather === 'damp' ? 'weather.damp' : 'weather.dry' });
  if (team.length > 1) out.push({ id: 'banter' }, { id: 'banter' }); else if (w.people.some((p) => p.faction === 'team' && p !== team[0])) out.push({ id: 'self.alone' }, { id: 'self.alone' });
  for (const p of team) {
    const mine = (id: string): Cue => ({ id, at: { x: p.x, y: p.y } });
    if (p.health < fullHealth(p) * .4) out.push(only(p, 'self.hurt')); if (p.wet && !p.inWater) out.push(only(p, 'self.wet')); if (p.stamina < fullStamina(p) * .2) out.push(only(p, 'self.tired')); if (p.carries) out.push(only(p, 'self.carry')); else if (p.low) out.push(only(p, 'self.crouch'));
    const close = new Set(w.things.filter((t) => !t.holder && flat(t, p) <= 3).map((t) => t.kind)); for (const [k, id] of [['vat', 'near.vat'], ['hay', 'near.hay'], ['well', 'near.well'], ['stall', 'near.stall'], ['chest', 'near.chest'], ['geese', 'near.geese']] as const) if (close.has(k)) out.push(mine(id));
    const body = w.people.find((q) => q.condition === 'dead' && q.faction !== 'team' && flat(q, p) <= 4); if (body) out.push({ id: 'near.dead', at: { x: body.x, y: body.y } }); if (w.houses.some((h) => h.fire)) out.push(mine('near.fire'));
    if (!w.breakup) for (let d = 1; d <= 3; d++) if (p.x + d < w.width && tileAt(w, { x: p.x + d, y: p.y }).ground === 'water') { out.push(mine('near.river')); break; }
  }
  return out;
}
/** A thought that only one person can have. */
const only = (p: Person, id: string): Cue => ({ id, a: p.id });

/** What has just happened, the most remarkable things first. Only what the team can know about. */
export function notice(before: World, after: World, record: Entry[], a: Action | null): Cue[] {
  const out: [number, Cue][] = [], add = (weight: number, c: Cue) => { out.push([weight, c]); };
  const seen = record.filter((e) => !e.seenBy || e.seenBy.includes('team')), has = (t: Entry['t'], kind?: string) => seen.some((e) => e.t === t && (!kind || e.kind === kind));
  const me = a ? person(after, a.who) : undefined, ours = me?.faction === 'team', by = me?.id, blasts = seen.filter((e) => e.t === 'blast'), visible = (p: Person) => p.faction === 'team' || sideSeesPerson(after, 'team', p);
  const target = a && 'target' in a ? a.target : undefined, thingName = target ? (thing(before, target) ? nameOf(thing(before, target)!) : /,/.test(target) ? placeName(before, target) : '') : '';
  let someone = false;
  for (const p of after.people) {
    const q = person(before, p.id); if (!q || !visible(p)) continue;
    const lost = q.health - p.health, sleeps = q.condition === 'able' && isOut(p), fell = q.condition === 'able' && p.condition !== 'able' && !sleeps, mate = p.faction === 'team', swam = p.inWater > 0 && !q.inWater;
    if (p !== me && (lost > 0 || fell || p.x !== q.x || p.y !== q.y)) someone = true;
    if (mate) {
      if (p.condition === 'dead' && q.condition !== 'dead') add(100, { id: 'dead', v: p.id });
      else if (sleeps) add(88, { id: 'mateOut', v: p.id });
      else if (fell) add(95, { id: ours && by !== p.id ? 'oopsDown' : 'down', a: ours ? by : undefined, v: p.id });
      else if (swam) add(90, { id: 'drown', v: p.id });
      else if (lost > 0 && ours && by !== p.id) add(85, { id: 'oops', a: by, v: p.id });
      else if (lost > 0 && !ours) { const shot = record.find((e) => e.t === 'shot'); if (shot?.seenBy && !shot.seenBy.includes('team')) add(62, { id: 'ambush', v: p.id }); else { const why = seen.filter((e) => e.t === 'harm' && e.who === p.id).map((e) => e.text ?? '').join(' '); add(lost >= 30 ? 60 : 40, { id: /cold water/.test(why) ? 'cold' : /smoke/.test(why) ? 'choke' : /fire|burn|heat|flames/.test(why) ? 'burnt' : lost >= 30 ? 'badlyHurt' : 'hurt', a: by, v: p.id }); } }
      else if (seen.some((e) => e.t === 'harm' && e.who === p.id && !e.n)) add(35, ours && by !== p.id ? { id: 'ownArmour', a: by, v: p.id } : { id: 'shrug', v: p.id });
    } else if (p.faction === 'folk') {
      if (p.condition === 'dead' && q.condition !== 'dead') add(92, { id: 'folkDead', v: p.id }); else if (lost > 0) add(55, { id: 'folkHurt', v: p.id });
      else if (q.frozen && !p.frozen && ours) add(50, { id: 'freed', a: by, v: p.id }); else if (!q.frozen && p.frozen) add(12, { id: 'folk.fear', v: p.id });
    } else {
      if (sleeps && ours) add(67, { id: 'knockedOut', a: by, v: p.id }); else if (p.tied && !q.tied && ours) add(67, { id: 'tiedUp', a: by, v: p.id }); else if (q.tied && !p.tied && able(p)) add(72, { id: 'untied', v: p.id }); else if (isOut(q) && able(p)) add(56, { id: 'wakes', v: p.id });
      if (fell && !ours && me && me.faction === p.faction) add(70, { id: 'ownGoal', v: p.id });
      else if (fell && ours) add(66, { id: 'downed', a: by, v: p.id });
      else if (swam && ours) add(65, { id: 'splash', a: by, v: p.id });
      else if (lost > 0 && ours) { const pushed = seen.some((e) => e.t === 'harm' && e.who === p.id && /collision/.test(e.text ?? '')); add(lost >= 45 ? 48 : 30, { id: pushed ? 'thud' : lost >= 45 ? 'bigHit' : 'hit', a: by, v: p.id }); }
      else if (lost > 0) add(8, { id: 'letThem', v: p.id });
      else if (ours && seen.some((e) => e.t === 'harm' && e.who === p.id && !e.n)) add(28, { id: 'armour', a: by, v: p.id });
      if (ours && p.weapon?.jammed && !q.weapon?.jammed) add(52, { id: 'jammed', a: by, v: p.id }); if (ours && p.breeches && !q.breeches) add(72, { id: 'breeches', a: by, v: p.id });
      if (!q.goadedBy && p.goadedBy && ours) someone = true;
    }
  }
  const foe = (id: string, a_?: string): Cue => ({ id, a: a_ });
  if (blasts.some((e) => (e.radius ?? 0) > 1)) add(80, { id: 'cask', a: ours ? by : undefined, at: blasts[0].at }); else if (blasts.length) add(45, { id: 'bang', a: ours ? by : undefined, at: blasts[0].at });
  if (blasts.length > 2 && ours) add(82, { id: 'chain', a: by });
  if (has('break', 'net')) add(78, { id: 'net', a: ours ? by : undefined }); if (has('break', 'ice') && !out.some(([, c]) => c.id === 'drown')) add(50, { id: 'icebreak' }); if (seen.some((e) => e.kind === 'creak')) add(14, { id: 'creak' });
  after.houses.forEach((h, i) => { const o = before.houses[i]; if (h.fallen && !o.fallen) add(64, { id: 'housefall', at: h }); else if (h.fire && !o.fire) add(74, { id: 'housefire', a: ours ? by : undefined, at: h }); });
  if (after.relief?.heard && !before.relief?.heard) add(76, { id: 'bell' }); if (after.relief && !after.relief.people.length && before.relief?.people.length) add(88, { id: 'relief' });
  const kind = (k: string) => seen.find((e) => e.kind === k); let e = kind('panic'); if (e?.who) add(41, { id: 'scatter', v: e.who });
  if (kind('clock:light')) add(88, { id: 'light' }); if (kind('clock:fever')) add(88, { id: 'fever' }); if (kind('clock:failing')) add(91, { id: 'failing' }); if (kind('clock:tow')) add(88, { id: 'tow' }); if (kind('clock:towFast')) add(91, { id: 'towFast' });
  e = kind('ox'); if (e) add(79, { id: 'ox', at: e.at }); if (kind('ferry-gone')) add(87, { id: 'ferryGone' }); else if (kind('ferry')) add(77, { id: 'ferry' });
  e = kind('cannon'); if (e) add(93, { id: 'cannon', a: ours ? by : undefined, at: e.at }); e = kind('lion'); if (e) { const l = after.people.find((p) => p.faction !== 'team' && able(p) && visible(p) && flat(p, e!.at!) <= 3); add(89, { id: 'lion', a: ours ? by : undefined, v: l?.id, at: e.at }); } e = kind('jet'); if (e) add(71, { id: 'jet', a: ours ? by : undefined, at: e.at });
  // Whoever was waiting for it.
  e = kind('parry'); if (e?.who && person(after, e.who)?.faction === 'team') { const by_ = after.people.find((p) => e!.at && p.x === e!.at.x && p.y === e!.at.y && p.id !== e!.who); add(47, { id: 'parried', a: e.who, ...(by_ ? { v: by_.id } : {}) }); }
  const spiked = seen.find((q) => q.t === 'melee' && /runs into/.test(q.text ?? '')); if (spiked?.who && person(after, spiked.who)?.faction === 'team') add(47, { id: 'braced', a: spiked.who });
  if (after.away.length > before.away.length) add(38, { id: 'away', n: after.away.length });
  const smashed = seen.find((e) => /'s bag breaks/.test(e.text ?? ''));
  if (smashed) { const o = after.people.find((p) => smashed.text!.includes(p.name)); if (o?.faction === 'team') add(47, { id: 'smash', v: o.id }); }
  const honk = seen.find((e) => /'s bag (?!breaks)/.test(e.text ?? '') && !/breaks/.test(e.text ?? '')); if (honk?.who) add(10, { id: 'honk', a: honk.who });
  const lit = (w: World) => w.things.filter((t) => t.burning || t.smoulders).length + w.tiles.filter((t) => t.fire || t.smoulders).length;
  if (!a || !me) {
    const g = after.things.find((t) => t.fuse && !t.holder && t.fuse.owner !== 'team' && after.people.some((p) => p.faction === 'team' && able(p) && flat(p, t) <= 1) && !before.things.some((o) => o.id === t.id && !o.holder && o.x === t.x && o.y === t.y));
    if (g) add(84, { id: 'grenadeNear', at: g });
    const thrower = seen.find((e) => e.t === 'throw' && e.kind === 'grenade'); if (thrower?.who && person(after, thrower.who)?.faction !== 'team') add(18, foe('foe.grenade', thrower.who));
    const hitter = seen.find((e) => (e.t === 'melee' || e.t === 'note' && /shoots at/.test(e.text ?? '')) && e.who)?.who; if (hitter && out.some(([, c]) => c.id === 'badlyHurt' || c.id === 'down')) add(16, foe('foe.hits', hitter));
  }
  // The other side finds out that somebody is here, and what they can do.
  for (const f of ['red', 'blue'] as const) {
    const knew = (w: World) => Object.keys(w.known[f]).some((id) => person(w, id)?.faction === 'team'), one = after.people.find((p) => p.faction === f && able(p) && visible(p)); if (!one || !after.feuds.some((q) => q.includes(f) && q.includes('team'))) continue;
    if (after.kineticSeen[f] && !before.kineticSeen[f]) add(34, { id: 'foe.kinetic', a: one.id }); else if (knew(after) && !knew(before)) add(33, { id: 'foe.spots', a: one.id });
  }
  if (a && me && ours) act();
  return out.sort((p, q) => q[0] - p[0]).map(([, c]) => c);

  /** What the player ordered, and what came of it. */
  function act() {
    if (!a || !me) return;
    const old = person(before, me.id)!, v = target ? person(after, target) : undefined, gates = (w: World) => w.things.filter((t) => t.kind === 'gate').length, cue = (weight: number, id: string, more: Partial<Cue> = {}) => add(weight, { id, a: me.id, ...(v && v !== me ? { v: v.id } : {}), ...(thingName ? { thing: thingName } : {}), ...more });
    if (seen.some((e) => e.kind === 'overcharge')) add(44, { id: 'overcharge', a: me.id });
    if (seen.some((e) => e.kind === 'rip')) cue(69, 'ripped');
    if (gates(after) < gates(before)) cue(68, 'gate');
    const more = lit(after) - lit(before); if (more > 0 && ['spark', 'tool', 'throw', 'hurl'].includes(a.type)) cue(42, 'lit'); if (more < 0 && (a.type === 'tool' || a.type === 'gust')) cue(43, 'doused');
    if (has('break') && !has('break', 'net') && !has('break', 'gate') && !has('break', 'ice') && !blasts.length) cue(36, 'broke');
    switch (a.type) {
      case 'sweep': cue(31, 'sweep'); break;
      case 'slash': if (seen.some((e) => e.t === 'melee' && /in passing/.test(e.text ?? ''))) cue(32, 'slash'); break;
      case 'tend': if (v && person(before, v.id)!.condition === 'down' && !person(before, v.id)!.stable) cue(58, 'saved'); else if (v === me) add(24, { id: 'tendSelf', a: me.id }); else if (v && v.condition === 'able') cue(40, v.faction === 'team' ? 'tended' : 'tendFoe'); break;
      case 'handle': if (me.carries && !old.carries) cue(45, 'carry'); else if (v && v !== me && v.condition === 'able' && v.faction !== 'red' && v.faction !== 'blue' && !out.some(([, c]) => c.id === 'freed')) cue(20, 'poked'); break;
      case 'goad': if (v && v !== me && v.faction === me.faction && able(v)) cue(90, 'insulted'); break;
      case 'pick-up': if (thing(before, a.item)?.fuse) cue(75, 'hotGrenade'); break;
      case 'throw': case 'hurl': { const t = thing(before, a.type === 'throw' ? old.holding ?? '' : a.item); if (t?.fuse && t.fuse.owner !== 'team') cue(75, 'returned'); else if (t?.loot?.kind === 'goose') cue(70, 'item.goose', nearestFoe()); break; }
      case 'give': case 'swap': { const b = before.people.find((p) => p.id === a.target)!, items = [a.slot !== null && a.slot >= 0 ? old.tools[a.slot] : null, a.type === 'swap' && a.theirs >= 0 ? b.tools[a.theirs] : null]; const v_ = person(after, a.target)!; const goose = items.some((t) => t?.kind === 'goose'); add(goose ? 70 : 22, { id: goose && flat(me, v_) > 1 ? 'tossGoose' : 'toss', a: me.id, v: v_.id }); break; }
      case 'take-out': case 'stow': add(5, { id: 'indecisive', a: me.id, n: after.round }); break;
      case 'swing': case 'vault': case 'jump': cue(26, 'acrobat'); break;
      case 'tool': {
        const kind = a.tool, bottle = old.tools.find((t) => t.kind === 'bottle' && (t.holds === 'brandy' || t.holds === 'beer')), drank = kind === 'bottle' && bottle && (v ?? me).stamina >= (person(before, (v ?? me).id)?.stamina ?? 0) && (!!v);
        if (kind === 'goose') cue(70, 'item.goose', v && v !== me ? {} : nearestFoe()); else if (kind === 'whistle') cue(48, 'item.whistle'); else if (drank && v) add(46, { id: 'item.brandy', a: me.id, v: v.id }); else if (kind === 'cards' && v && v !== me) cue(46, 'item.cards'); else if (kind === 'sausage' && v) add(44, { id: 'item.sausage', a: me.id, v: v.id });
        else if (kind === 'flour') cue(46, 'item.flour'); else if (kind === 'blanket' && v && v !== me && v.faction !== 'team') cue(46, 'item.blanket'); else if (kind === 'dagger' && me.tools.length > old.tools.length) cue(46, 'item.steal'); else if (kind === 'rope' && (me.x !== old.x || me.y !== old.y)) cue(46, 'item.rope');
      }
    }
    // Nothing moved, nothing broke, nobody felt it: that was for its own sake.
    if (!out.some(([, c]) => c.a === me.id && !c.id.startsWith('foe')) && !someone && idle(a, me, v)) cue(20, v === me && ['shove', 'nudge', 'pull', 'launch', 'weighted-blow', 'goad', 'coordinate', 'attack', 'spark', 'tamper', 'read', 'handle'].includes(a.type) ? 'silly.self' : sense(a, v));
  }
  function nearestFoe(): Partial<Cue> { const f = after.people.filter((p) => p.faction !== 'team' && p.faction !== 'folk' && able(p) && visible(p) && me && flat(p, me) <= 6).sort((p, q) => flat(p, me!) - flat(q, me!))[0]; return f ? { v: f.id } : {}; }
  function idle(act_: Action, m: Person, v?: Person): boolean {
    if (!['tend', 'tie', 'goad', 'coordinate', 'attack', 'shoot-at', 'shove', 'nudge', 'pull', 'launch', 'weighted-blow', 'spark', 'tamper', 'read', 'handle', 'tool', 'gust', 'called-shot'].includes(act_.type)) return false;
    if (v && v !== m && ['coordinate', 'goad', 'read', 'tend', 'attack', 'called-shot'].includes(act_.type) && able(v)) return false;
    if (act_.type === 'handle' && m.tools.length + (m.holding ? 1 : 0) > person(before, m.id)!.tools.length + (person(before, m.id)!.holding ? 1 : 0)) return false;
    const still = (w: World) => JSON.stringify(w.things.map((t) => [t.id, t.x, t.y, t.barred, t.leaks, t.open, t.toughness, t.fuse, t.wet, t.weapon?.jammed, t.holder]));
    return still(before) === still(after) && !after.tiles.some((t, i) => t.spill !== before.tiles[i].spill || t.wet !== before.tiles[i].wet || t.smoke > before.tiles[i].smoke || t.ice !== before.tiles[i].ice);
  }
}
function sense(a: Action, v?: Person): string {
  switch (a.type) {
    case 'tend': return 'silly.tend'; case 'tie': return 'silly.tie'; case 'goad': return 'silly.goad'; case 'coordinate': return 'silly.coordinate'; case 'attack': case 'shoot-at': case 'called-shot': return 'silly.attack';
    case 'shove': case 'nudge': case 'pull': case 'launch': case 'weighted-blow': return 'silly.push'; case 'spark': return v ? 'silly.use' : 'silly.spark'; case 'tamper': return v ? 'silly.use' : 'silly.tamper'; case 'read': return 'silly.read'; case 'gust': return 'silly.air'; default: return 'silly.use';
  }
}
function placeName(w: World, id: string): string { const [x, y] = id.split(',').map(Number), t = tileAt(w, { x, y }); return t.ground === 'water' ? 'river' : t.ground === 'wall' ? 'wall' : t.ground === 'ice' ? 'lump of ice' : 'patch of dirt'; }

/** Why somebody will not do something, as a topic. */
export function refusal(reason: string): string {
  return /has no (rope|bandages)/.test(reason) ? 'no.tool' : /nothing to reload/.test(reason) ? 'no.reload' : /\b(wall|door|gate|boards)\b.*in the way/.test(reason) ? 'no.wall' : /reach|too far|tiles/.test(reason) ? 'no.reach' : /see|view|sight/.test(reason) ? 'no.sight' : /stamina|concentration|needs \d/.test(reason) ? 'no.strength' : /bolts|not loaded|jammed/.test(reason) ? 'no.bolts' : /hand|carrying/.test(reason) ? 'no.hands' : /way|blocked|standing there/.test(reason) ? 'no.way' : 'no.else';
}
