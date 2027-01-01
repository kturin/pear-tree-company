// GENERATED STUB: the sentences about people and places in this file were written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
import type { Action, Entry, FactionId, House, MissionId, Person, Pos, SkillId, Thing, Tool, World, Weapon } from '../rules/types.ts';
import { FARTHEST, BASIC, fullConcentration, fullHealth, fullStamina, kineticReach, preciseReach, RUN, SKILLS, staminaRegain, SWEEP, WEAPONS } from '../rules/data.ts';
import { able, dirTo, distance, flat, hostile, houseOf, inside, isOut, levelAt, person, reachable, rises, same, thing, tileAt } from '../rules/world.ts';
import { seesPerson, seesPlace, sideSeesPerson, sideSeesPlace } from '../rules/sight.ts';
import { PLAIN, type Forecast, forecast, objection, priceOf, resolve, saved, stepsOf, visitors, wayPrice, weaponOf } from '../rules/actions.ts';
import { beginTurn, chance, dive, diveSpot, divesOffered } from '../rules/turns.ts';
import { dives, restOfRound, type Step } from '../rules/play.ts';
import { plan } from '../rules/ai.ts';
import { titled } from '../rules/tinker.ts';
import { MANNER, solid, TOWARDS, verb, WORKS } from '../rules/verbs.ts';
import { type Cue, first, notice, refusal, Talk } from '../talk/talk.ts';
import { Balloons } from './balloons.ts';
import { keep, settings } from './settings.ts';
import { Sound } from './sound.ts';
import { Music } from './music.ts';
import { alarming, moodOf } from '../sound/mood.ts';
import { type Exit, type Goal, MISSIONS } from '../maps/index.ts';
import { parse, SLOTS, usualFor, write } from '../maps/company.ts';
import { iconOf, inventory } from './bag.ts';
import { type Entry as Line, Menu, type Subject } from './menu.ts';
import { runCamp } from './camp.ts';
import { options } from './options.ts';
import { title } from './title.ts';
import { nameOf, toolName } from '../rules/react.ts';
import { type Assets, load } from './assets.ts';
import { dress, home, inLook, type LookId, LOOKS, offered } from './looks.ts';
import { blank, COLOR, type Overlay, pace, Scene, type Trace } from './scene.ts';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const packed = (name: string) => window.PACKED?.[name] ?? home(name);
/** The page may ask for a look of its own. */
const asked = new URLSearchParams(location.search).get('look') ?? ''; if (offered().includes(asked as LookId)) settings.look = asked as LookId;
const wear = () => dress(LOOKS[settings.look], settings.look, (name) => new URL(packed(name), location.href).href); wear();

type Hover = { tile: Pos | null; person: Person | null; thing?: Thing | null; behind?: (Person | Thing)[]; x: number; y: number };
/** An action that waits for a target. `make` turns what is under the mouse into an action. */
type Mode = {
  id: string; label: string; hint: string;
  make: (h: Hover) => Action | null;
  /** People, things and places can all be chosen. */
  any?: boolean;
  picked?: string | Pos;
};

let world: World, dice = chance(1), seed = 1, chosen = 'nela', mode: Mode | null = null, busy = false, bend: 'left' | 'right' = 'right';
let hover: Hover = { tile: null, person: null, x: 0, y: 0 };
let run = 0;

const params = new URLSearchParams(location.search);
const mission = MISSIONS[(params.get('map') ?? 'camp') as MissionId] ?? MISSIONS.camp, wanted = parse(params.get('team')), party = mission.cast ?? wanted ?? (mission.named && usualFor(mission.team.min, mission.named));
/** Without a place in the address, the game begins at the main menu. The camp is loaded behind it. */
const sound = new Sound((p) => scene.screen(p)), music = new Music(), door = params.has('map') ? null : title((name) => new URL(packed(name), location.href).href, () => void options(ask, sound, wear), () => music.stop()); if (door) music.play('road');
document.title = door ? 'The Pear Tree Company' : mission.title;
world = mission.make(party);
const box = $<HTMLDialogElement>('box');
/** What is seen while the pictures come. The settings may have used the same window before. */
const loading = () => { box.innerHTML = `<img class="place" src="${packed(`place-${mission.id}.png`)}" width="600" height="150" alt=""><h2>${mission.title}</h2><p>Loading…</p><div id="load"><i></i></div>`; box.showModal(); };
let ready = false; if (door) void door.then(() => { if (!ready) loading(); }); else loading();
const assets: Assets = await load(mission.picture, (n) => { const i = document.querySelector<HTMLElement>('#load i'); if (i) i.style.width = `${n * 100}%`; });
ready = true;
// Whoever loads the page again is still in the camp.
if (door) { await door; const u = new URL(location.href); u.searchParams.set('map', 'camp'); history.replaceState(null, '', u.href); document.title = mission.title; }
box.close();
const scene = new Scene($<HTMLCanvasElement>('scene'), world, assets, mission);
/** Copies a sprite onto a small canvas of the interface. */
function paint(c: HTMLCanvasElement, name: string, w: number, h: number) {
  c.width = w; c.height = h;
  const q = inLook(LOOKS[settings.look], name).map((n) => assets.sprites.get(n)).find((n) => !!n), g = c.getContext('2d')!;
  if (q) g.drawImage(q.body, q.x, q.y, q.w, q.h, Math.round((w - q.w) / 2), name.startsWith('face') ? h - q.h : Math.round((h - q.h) / 2), q.w, q.h);
}

sound.ambience(mission.id);
let alarm: number | null = null; music.play(moodOf(world, null)); Object.assign(window, { music });
scene.heard = (e, w) => sound.entry(e, w);
if (mission.id === 'camp') {
  addEventListener('click', (e) => { if ((e.target as Element).closest('button')) sound.play('tick'); });
  runCamp(scene, assets, paint, { party, place: params.get('for') ?? undefined });
  // The camp has its own ways. Nothing below this line is needed there, and none of it runs.
  await new Promise(() => {});
}

// ---- Log ----

const DIRNAME = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
function log(html: string, cls = ''): HTMLElement {
  // Five fences that catch fire are one line.
  const last = $('log').lastElementChild as HTMLElement | null;
  if (last?.tagName === 'P' && last.dataset.text === html) { const n = Number(last.dataset.n ?? 1) + 1; last.dataset.n = String(n); last.innerHTML = `${html} (${n} times)`; return last; }
  const p = document.createElement('p'); p.className = cls; p.innerHTML = html; p.dataset.text = html; $('log').append(p); $('log').scrollTop = 1e6; return p;
}
/** A line in the log knows its place. Pointing at it shows the place, a click goes there. */
function link(p: HTMLElement, t: Trace) {
  p.classList.add('link'); p.onmouseenter = () => { scene.overlay = { ...scene.overlay, event: t }; }; p.onmouseleave = () => { scene.overlay = { ...scene.overlay, event: null }; }; p.onclick = () => scene.look(t.to);
}
function heading(text: string) { const h = document.createElement('h4'); h.textContent = text; $('log').append(h); $('log').scrollTop = 1e6; }
/** What came of it, right where it happened. The log keeps it for later. */
let quip = 0, quipAt: Pos | null = null;
function pop(text: string, p: Pos) {
  const q = $('quip'); q.textContent = text; q.hidden = false; quipAt = { x: p.x, y: p.y }; pin();
  clearTimeout(quip); quip = window.setTimeout(() => { q.hidden = true; }, 1500 + text.length * 45);
}
/** The note stays with the place it is about, also when the view moves. */
function pin() {
  const q = $('quip'); if (q.hidden || !quipAt) return;
  const c = scene.screen(quipAt, 46); q.style.left = `${Math.max(8, Math.min(innerWidth - q.offsetWidth - 8, c.x - q.offsetWidth / 2))}px`; q.style.top = `${Math.max(54, c.y - q.offsetHeight - 22)}px`;
}
/** What nobody should miss, below the goals: the world is moving on. */
const NEWS = /^(clock|creak|ferry|floes|turn|bell)/; let newsUntil = 0;
function news(text: string) { const n = $('news'), p = document.createElement('p'); p.textContent = text; if (performance.now() > newsUntil) n.innerHTML = ''; n.append(p); while (n.childElementCount > 2) n.firstElementChild!.remove(); n.hidden = false; newsUntil = performance.now() + 7000; setTimeout(() => { if (performance.now() >= newsUntil - 50) n.hidden = true; }, 7100); }
function tell(record: Entry[], theirs = false) {
  let heard = false, source: { from?: Pos; dir?: number; what: Trace['what'] } | null = null;
  for (const e of record) {
    const seen = !e.seenBy || e.seenBy.includes('team');
    // Somebody nobody can see has shot at us. The bolt says where it came from.
    if (e.t === 'shot' && !seen && !heard && e.from && e.at && sideSeesPlace(world, 'team', e.at)) { heard = true; log(`${e.kind === 'arquebus' || e.kind === 'pistol' ? 'A shot' : 'A bolt'}, from the ${DIRNAME[Math.max(0, dirTo(e.at, e.from))]}.`, 'heard'); }
    // Whatever flew, struck or burst last is what hurts next. Where it came from is only known to those who saw it.
    if (e.t === 'shot' || e.t === 'throw' || e.t === 'melee') source = { ...(seen && e.from ? { from: e.from } : e.from && e.at ? { dir: Math.max(0, dirTo(e.at, e.from)) } : {}), what: e.t }; else if (e.t === 'blast') source = { from: e.at, what: 'blast' };
    if (seen && e.kind === 'quip' && e.text && e.at) pop(e.label ?? e.text, e.at);
    if (seen && e.text) {
      if (NEWS.test(e.kind ?? '')) news(e.text);
      const line = log(esc(e.text), e.t === 'harm' ? 'harm' : e.kind?.startsWith('clock') ? 'big' : ['blast', 'down', 'dead', 'break'].includes(e.t) ? 'big' : '');
      if (e.at && inside(world, e.at)) {
        const hurt = e.t === 'harm', trace: Trace = { to: e.at, n: hurt ? e.n ?? 0 : 0, ours: person(world, e.who ?? '')?.faction === 'team', what: 'other', ...(hurt && source ? source : {}) }; link(line, trace);
        if (hurt && theirs && e.kind !== 'overcharge') scene.traces.push(trace);
      }
    }
    if (e.t === 'noise' && (e.n ?? 0) >= 3 && !heard && !record.some((o) => o !== e && o.text && (!o.seenBy || o.seenBy.includes('team')))) {
      heard = true;
      const me = world.people.find((p) => p.faction === 'team' && able(p));
      sound.play('blast', e.at, .5, true); if (me) log(`You hear a loud noise to the ${DIRNAME[Math.max(0, dirTo(me, e.at!))]}.`, 'heard');
    }
  }
}

// ---- Comments ----

const chatter = () => new Talk(Math.random, (id) => !!scene.head(id)); let talk = chatter(); const balloons = new Balloons($('talk'), (id) => scene.head(id), (s) => { log(`${esc(first(person(world, s.who)))}: “${esc(s.text)}”`, 'say'); });
/** How much people talk: everything, only when it matters, or not at all. */
const chatty = () => settings.talk;
function hear(cues: Cue[]) { if (chatty() === 'off') return; const l = chatty() === 'few' ? cues.filter((c) => !/^(silly|no|near|weather|banter|self|hit|armour|toss|acrobat|honk|letThem|creak)/.test(c.id)) : cues, said = talk.hear(world, l, performance.now()); if (said.length) balloons.say(said); }
/** Nobody has touched anything for a while. */
let touched = performance.now(), mused = 0;
for (const e of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { touched = performance.now(); }, { passive: true });
setInterval(() => { const now = performance.now(); if (chatty() !== 'all' || document.hidden || box.open || busy || world.turn !== 'team' || world.status !== 'playing' || now - touched < 12000 || now - mused < 24000) return; mused = now; const said = talk.idle(world, now); if (said.length) balloons.say(said); }, 1000);

// ---- Playing steps ----

async function show(s: Step, actor: string | null = null, a: Action | null = null) {
  const mine = run, before = world;
  await scene.play(s.world, s.record);
  if (mine !== run) throw new Error('restarted');
  world = s.world; if (alarming(before, s.record)) alarm = world.round; music.play(moodOf(world, alarm));
  // The river had something to say. Back to whoever caused it.
  if (s.label === 'team' || a && s.record.some((e) => e.kind === 'ferry' || e.kind === 'ox')) scene.look(me());
  if (s.label === 'team') sound.play('round');
  if (s.label) heading(s.label === 'team' ? `Round ${world.round}` : s.label === 'world' ? 'End of round' : mission.sides[s.label as FactionId]?.name ?? '');
  tell(s.record, actor === null);
  const cues = notice(before, world, s.record, a);
  // A new round begins, and nobody is in a hurry yet.
  if (s.label === 'team' && !cues.length && chatty() === 'all' && Math.random() < .4) { const l = talk.idle(world, performance.now(), false); if (l.length) balloons.say(l); }
  hear(cues); refresh();
}
/** The player's own people may dive when somebody else's grenade lands beside them. */
async function offerDives(record: Entry[], acting: FactionId) {
  for (const d of divesOffered(world, record, acting)) {
    const p = person(world, d.who)!, g = thing(world, d.from);
    if (p.faction !== 'team' || !g) continue;
    const to = diveSpot(world, p, g);
    if (!to) continue;
    scene.overlay = { ...blank(), tiles: [...around(g, 1).map((q) => ({ at: q, color: '#e0745a' })), { at: to, color: '#a9d06a' }] }; scene.look(p);
    const yes = await ask(`<h2>${esc(p.name)} notices a grenade</h2><p>The fuse is burning.</p><p>Diving away costs 20 stamina and 20 concentration, and ends in a crouch.</p>`, ['Dive away', 'Stay'], true);
    if (yes !== 0) continue;
    const r = resolve(world, dive(p.id, to), dice);
    if (r.ok) await show({ world: r.world, record: r.record });
  }
}
async function guarded(f: () => Promise<void>) {
  if (busy) return;
  busy = true; const mine = run; refresh();
  try { await f(); } catch (e) { if (!(e instanceof Error && e.message === 'restarted')) throw e; } finally { if (mine === run) { busy = false; refresh(); finish(); } }
}
async function commit(a: Action): Promise<boolean> {
  // The first order puts yesterday's lines away.
  scene.traces = [];
  const r = resolve(world, a, dice);
  // A push from afar has a sound of its own, before anything moves.
  if (r.ok && priceOf(world, a).kinetic) sound.play(a.type === 'gust' ? 'gust' : a.type === 'spark' ? 'spark' : a.type === 'tamper' ? 'click' : 'force', person(world, a.who));
  if (!r.ok) { log(`${esc(person(world, a.who)!.name)}: ${esc(r.reason)}.`, 'heard'); return false; }
  acts.push(a);
  const reading = a.type === 'read' && person(world, a.target) ? plan(world, a.target) : '';
  await show({ world: r.world, record: r.record }, a.who, a);
  if (reading) log(esc(reading), 'say');
  for (const s of dives(world, r.record, 'team', dice)) await show(s);
  return true;
}
const doActions = (list: Action[]) => guarded(async () => {
  for (const a of list) {
    const before = person(world, a.who)!.health;
    if (!(await commit(a)) || world.status !== 'playing') break;
    // Stop a long walk if something went wrong on the way.
    if (person(world, a.who)!.health < before) break;
  }
});
const endTurn = () => guarded(async () => { mode = null; await pass(); });
async function pass() {
  scene.traces = [];
  const g = restOfRound(world, dice);
  let acting: FactionId = 'red';
  for (let s = g.next(); !s.done; s = g.next(world)) {
    if (s.value.label === 'red' || s.value.label === 'blue' || s.value.label === 'folk') acting = s.value.label;
    await show(s.value);
    if (s.value.label !== 'world' && s.value.label !== 'team') await offerDives(s.value.record, acting);
  }
}
/** Nobody the team knows about would hurt it, nothing ticks, and nobody bleeds. Then a long walk is only a walk. */
const quiet = () => world.status === 'playing' && !mission.lessons && !world.doom && !world.breakup && !world.things.some((t) => t.fuse) && !world.people.some((q) => q.faction === 'team' ? q.condition === 'down' && !q.stable : (able(q) || rises(q)) && hostile(world, me(), q) && !!world.known.team[q.id]);
/** Walks as far as it takes, and lets the rounds pass. Stops as soon as it is not quiet any more. */
const travel = (to: Pos) => guarded(async () => {
  const who = chosen;
  for (let n = 0; n < 20 && quiet() && able(me()); n++) {
    const before = me().health;
    for (const a of march(to)?.actions ?? []) if (!(await commit(a)) || me().health < before || !quiet()) return;
    if (same(me(), to) || !march(to)) return;
    log(`${esc(first(me()))} walks on, and the round goes by.`, 'heard'); await pass(); if (chosen !== who) return;
  }
});

// ---- Asking ----

function ask(html: string, buttons: string[], beside = false): Promise<number> {
  // A question about the scene must not hide the scene.
  box.className = beside ? 'beside' : '';
  return new Promise((done) => {
    box.innerHTML = `${html}<div class="row">${buttons.map((b, i) => `<button type="button" data-n="${i}">${esc(b)}</button>`).join('')}</div>`;
    const close = (n: number) => { box.oncancel = null; box.close(); done(n); };
    box.querySelectorAll<HTMLButtonElement>('button').forEach((b) => (b.onclick = () => close(Number(b.dataset.n))));
    box.oncancel = (e) => { e.preventDefault(); close(buttons.length - 1); };
    box.showModal(); box.scrollTop = 0;
  });
}
let ended = false;
async function finish() {
  if (world.status === 'playing' || ended) return;
  ended = true; sound.play(world.status === 'won' ? 'won' : 'lost'); music.hush(true); setTimeout(() => music.hush(false), 5000);
  const n = await ask(`${painting()}${mission.ending(world)}`, ['Play again', 'Same luck again', 'Back to camp', 'View the map']);
  if (n === 2) return toCamp();
  if (n < 2) restart(n === 0 ? undefined : seed);
}

// ---- Actions on offer ----

const me = () => person(world, chosen)!;
const post = (id: string): Pos | undefined => { const q = person(world, id) ?? thing(world, id); return q && { x: q.x, y: q.y }; };
const placed = (id: string): Pos | undefined => post(id) ?? (/^\d+,\d+$/.test(id) ? { x: Number(id.split(',')[0]), y: Number(id.split(',')[1]) } : undefined);
const thingsAt = (p: Pos | null): Thing[] => (p ? world.things.filter((t) => !t.holder && !t.hangs && same(t, p)) : []);
const idAt = (h: Hover): string | null => h.person?.id ?? h.thing?.id ?? thingsAt(h.tile).sort((a, b) => Number(b.blocks) - Number(a.blocks))[0]?.id ?? null;
/** Whatever is there, even if it is only a piece of ground. */
const targetAt = (h: Hover): string | null => idAt(h) ?? (h.tile ? `${h.tile.x},${h.tile.y}` : null);
/** For words. They reach a person, even if the pointer is on something at that person's feet. */
const listener = (t: string) => { const at_ = person(world, t) ? null : post(t); return (at_ && world.people.find((q) => able(q) && same(q, at_) && (q.faction === 'team' || sideSeesPerson(world, 'team', q)))?.id) ?? t; };
/** A mode in which one click on anybody, anything or any place is enough. */
function aim(id: string, label: string, hint: string, make: (target: string) => Action | null): Mode {
  return {
    id, label, hint, any: true,
    make: (h) => { const t = targetAt(h); return t ? make(t) : null; },
  };
}
function looseItem(who: string, target: string): string | null {
  const p = person(world, who)!;
  const list = [p.holding, ...world.things.filter((t) => t.mass === 'light' && t.kind !== 'ball' && !t.holder && !t.hangs).sort((a, b) => flat(a, placed(target) ?? p) - flat(b, placed(target) ?? p)).map((t) => t.id)].filter((x): x is string => !!x);
  return list.find((item) => objection(world, { type: 'hurl', who, item, target }) === null) ?? list[0] ?? null;
}
/** `sample` is what the price on the button is worked out from: the plain one, without what distance adds. */
type Offer = { id: string; icon: string; label: string; key?: string; kinetic?: boolean; sample: Action | null; now?: Action | null; mode?: Mode; title: string; /** What a gun is like at the moment, as a small sign on the button. */ sign?: string };
const signOf = (t: Weapon | null) => (t && WEAPONS[t.kind].powder ? `gun-${t.jammed ? 'jammed' : t.unloaded ? 'empty' : 'loaded'}` : undefined);

/** What kind of thing an order is. It gives the button its colour and its place. */
const GROUPS = ['weapon', 'body', 'hands', 'force', 'words'] as const;
const groupOf = (o: Offer): (typeof GROUPS)[number] => (o.kinetic ? 'force' : ['attack', 'reload', 'use', 'switch', 'overwatch', 'called-held', 'called-leg', 'parry', 'sweep', 'slash', 'set-pike'].includes(o.id) ? 'weapon' : ['stance', 'jump', 'vault'].includes(o.id) ? 'body' : ['read', 'point-out', 'goad', 'coordinate', 'rally'].includes(o.id) ? 'words' : 'hands');
function offers(): Offer[] {
  const p = me(), who = p.id, out: Offer[] = [], w = weaponOf(p);
  const ICON: Record<string, string> = { stance: p.low ? 'up' : 'low', attack: { rapier: 'rapier', sabre: 'sabre', greatsword: 'greatsword', dagger: 'knife', cudgel: 'cudgel', fists: 'fist', crossbow: 'bow', pistol: 'pistol', arquebus: 'gun', pike: 'pike' }[p.weapon?.kind ?? 'fists'], reload: p.weapon?.kind === 'crossbow' ? 'reload-crossbow' : 'reload', switch: spare(p) >= 0 && p.tools[spare(p)].weapon?.kind === 'pistol' ? 'draw-pistol' : 'switch', 'set-pike': 'brace', sweep: 'sword-swing', use: 'jam', 'weighted-blow': 'blow', 'point-out': 'point', overwatch: 'watch', 'called-held': 'disarm', 'called-leg': 'leg', 'pick-down': 'drop', stow: 'bag' };
  // Every order has a key. Related ones share a letter if nobody can have both at the same time.
  const KEY: Record<string, string> = { use: 'R', shove: 'V', tend: 'A', jump: 'J', light: 'W', pull: 'L', deflect: 'D', read: 'O', tamper: 'M', stow: 'X', swing: 'S', launch: 'B', vault: 'O', coordinate: 'D', rally: 'B', goad: 'K', 'point-out': 'Y', 'called-held': 'K', 'called-leg': 'Z' };
  const mk = (o: Omit<Offer, 'icon'>) => out.push({ ...o, key: o.key ?? KEY[o.id] ?? (o.id.startsWith('pick-') && !out.some((q) => q.key === 'Q') ? 'Q' : undefined), icon: ICON[o.id] ?? (o.id.startsWith('pick-') ? 'pick' : o.id) });
  mk({ id: 'stance', label: p.low ? 'Stand up' : 'Crouch', key: 'C', sample: { type: 'stance', who }, now: { type: 'stance', who }, title: p.low ? 'Move at full speed again.' : 'Harder to see. Low cover protects you twice as well. Moving is slower.' });
  mk({ id: 'attack', sign: signOf(p.weapon), label: w.shot ? 'Shoot' : 'Strike', key: 'F', sample: { type: 'attack', who, target: who }, title: `${w.label[0].toUpperCase()}${w.label.slice(1)}: ${w.hit} damage${w.tires ? ` and ${w.tires} less stamina` : ''}, range ${w.range}.${w.shot ? '' : ` ${MANNER[p.weapon?.kind ?? 'fists']}`}${w.shot ? ` ${p.weapon!.jammed ? 'Jammed' : p.weapon!.unloaded ? 'Not loaded' : 'Loaded'}. Cover on the way takes something off. ${w.steps > 1 ? `Has to be reloaded ${w.steps} times` : 'Has to be reloaded'} after each shot.` : ''}`,
    mode: w.shot ? { ...aim('attack', 'Shoot', 'Choose a target, or a place.', (t) => ({ type: 'attack', who, target: t })), make: (h) => { const t = idAt(h); return t && !thing(world, t)?.hangs ? { type: 'attack', who, target: t } : h.tile ? { type: 'shoot-at', who, to: h.tile } : null; } }
      : aim('attack', 'Strike', 'Choose a target.', (t) => ({ type: 'attack', who, target: t })) });
  if (w.shot && p.weapon!.unloaded) mk({ id: 'reload', label: 'Reload', key: 'R', sample: { type: 'reload', who }, now: { type: 'reload', who }, title: p.weapon!.unloaded > 1 ? `Has to be done ${p.weapon!.unloaded} times before the next shot.` : 'Then the weapon can shoot again.' });
  // What only this weapon can do. Nobody holds two of them, so they share a key.
  const own = (id: string, label: string, a: Action, title: string) => mk({ id, label, key: 'R', sample: a, now: a, title });
  if (p.weapon?.kind === 'rapier') own('parry', 'Parry', { type: 'parry', who }, `Until your next turn, the next blow in melee is turned aside. If whoever strikes stands beside you, you hit back: ${w.hit} damage, through armour.`);
  if (p.weapon?.kind === 'pike') own('set-pike', 'Brace', { type: 'set-pike', who }, SKILLS['set-pike'].text);
  if (p.weapon?.kind === 'greatsword') own('sweep', p.swinging ? 'Keep sweeping' : 'Sweep', { type: 'sweep', who }, `${SWEEP.hit} damage to everybody beside you, friend or foe, and to whoever comes that close until your next turn. Any other order ends it. Going on in the next turn costs less.`);
  if (p.weapon?.kind === 'sabre') mk({ id: 'slash', label: 'Slash in passing', key: 'R', sample: { type: 'slash', who, path: [] }, title: `Run up to ${RUN} tiles, and strike every enemy you pass: ${w.hit} damage. They have no time to strike back.`, mode: { id: 'slash', label: 'Slash in passing', hint: 'Choose where to run.', make: (h) => (h.tile ? { type: 'slash', who, path: reachable(world, p, 24).get(`${h.tile.x},${h.tile.y}`)?.path ?? [] } : null) } });
  if (p.weapon?.jammed) mk({ id: 'use', label: 'Clear jam', sample: { type: 'use', who, what: 'clear-jam' }, now: { type: 'use', who, what: 'clear-jam' }, title: 'The weapon is jammed, and does not shoot until this is done.' });
  const push = (id: string, label: string, key: string | undefined, title: string, kinetic: boolean, first: (t: string, dir: number) => Action): void => {
    mk({ id, label, key, kinetic, sample: first('cezin', 0), title, mode: {
      id, label, hint: 'Choose a target, then the direction.', any: true,
      make(h) {
        if (!this.picked) { const t = targetAt(h); return t ? first(t, 0) : null; }
        const from = placed(this.picked as string), d = from && h.tile ? dirTo(from, h.tile) : -1;
        return d >= 0 ? first(this.picked as string, d) : null;
      },
    } });
  };
  push('nudge', 'Nudge', 'N', 'Push a person or an object 1 tile, without touching it. First the target, then the direction.', true, (t, dir) => ({ type: 'nudge', who, target: t, dir }));
  mk({ id: 'gust', label: 'Gust', key: 'G', kinetic: true, sample: { type: 'gust', who, at: p, dir: 0 }, title: 'Push the air over 3 tiles. It takes smoke along. First the place, then the direction.', mode: {
    id: 'gust', label: 'Gust', hint: 'Choose where it starts, then the direction.',
    make(h) {
      if (!this.picked) return h.tile ? { type: 'gust', who, at: h.tile, dir: 0 } : null;
      const d = h.tile ? dirTo(this.picked as Pos, h.tile) : -1;
      return d >= 0 ? { type: 'gust', who, at: this.picked as Pos, dir: d } : null;
    },
  } });
  mk({ id: 'shove', label: 'Shove', sample: { type: 'shove', who, target: 'cezin' }, title: 'Push a person or object beside you 2 tiles, with your hands.', mode: aim('shove', 'Shove', 'Choose a target.', (t) => ({ type: 'shove', who, target: t })) });
  const next = spare(p); if (next >= 0 && !p.holding && !p.carries) { const t = p.tools[next].weapon!, a: Action = { type: 'take-out', who, slot: next }; mk({ id: 'switch', sign: signOf(t), label: `Switch to the ${WEAPONS[t.kind].label}`, key: 'X', sample: a, now: a, title: `${WEAPONS[t.kind].hit} damage, range ${WEAPONS[t.kind].range}. ${WEAPONS[t.kind].shot ? t.jammed ? 'Jammed.' : t.unloaded ? 'Not loaded.' : 'Loaded.' : ''}` }); }
  if (p.holding || p.carries || p.tows) mk({ id: 'pick-down', label: p.tows ? 'Let go of the rope' : p.carries ? `Put ${first(person(world, p.carries))} down` : `Put the ${nameOf(thing(world, p.holding!)!)} down`, key: 'P', sample: { type: 'drop', who }, now: { type: 'drop', who }, title: 'Free.' });
  if (p.holding && !p.holding.startsWith('chest')) mk({ id: 'stow', label: 'Put in bag', sample: { type: 'stow', who }, now: { type: 'stow', who }, title: 'Frees your hand.' });
  if (p.holding && !p.holding.startsWith('chest')) mk({ id: 'throw', label: `Throw ${nameOf(thing(world, p.holding)!)}`, key: 'T', sample: { type: 'throw', who, to: p }, title: 'Throw what you hold to a place, in a high arc.', mode: { id: 'throw', label: 'Throw', hint: 'Choose where it should land.', make: (h) => (h.tile ? { type: 'throw', who, to: h.tile } : null) } });
  const near = world.things.filter((t) => objection({ ...world, people: world.people.map((q) => (q.id === who ? { ...q, concentration: 999 } : q)) }, { type: 'pick-up', who, item: t.id }) === null);
  for (const t of near.slice(0, 2)) mk({ id: `pick-${t.id}`, label: `Pick up ${t.fuse ? 'grenade!' : nameOf(t)}`, sample: { type: 'pick-up', who, item: t.id }, now: { type: 'pick-up', who, item: t.id }, title: t.fuse ? 'The fuse is burning. Costs extra concentration.' : 'Goes into your free hand.' });
  mk({ id: 'tend', label: 'Bandage', sample: { type: 'tend', who, target: who }, title: 'Restores 30 health, once per person and mission. Needs a roll of bandages, which is not used up. Bare hands are enough to stop the bleeding of somebody who is down.', mode: aim('tend', 'Bandage', 'Choose a target.', (t) => ({ type: 'tend', who, target: t })) });
  if (!p.holding && p.tools.some((t) => t.kind === 'rope')) mk({ id: 'tie', label: 'Tie up', key: 'W', sample: { type: 'tie', who, target: who }, title: 'Tie up somebody beside you who is knocked out. They stay tied until a friend unties them. Needs a rope, which is not used up.', mode: aim('tie', 'Tie up', 'Choose a target.', (t) => ({ type: 'tie', who, target: t })) });
  mk({ id: 'handle', label: 'Interact', key: 'U', sample: { type: 'handle', who, target: who }, title: 'Use your hands on a person or an object beside you: open, search, carry, load, turn. A right click on the target says which.', mode: aim('handle', 'Interact', 'Choose a target.', (t) => ({ type: 'handle', who, target: t })) });
  if (thing(world, p.holding ?? '')?.kind === 'grenade' && !thing(world, p.holding!)!.fuse) mk({ id: 'light', label: 'Light the grenade', sample: { type: 'use', who, what: 'light-grenade' }, now: { type: 'use', who, what: 'light-grenade' }, title: 'The fuse burns for 2 turns. Then it explodes, wherever it is.' });
  mk({ id: 'jump', label: p.inWater ? 'Climb out' : 'Jump', sample: { type: 'jump', who, to: p }, title: 'Over one tile, or down one level.', mode: { id: 'jump', label: 'Jump', hint: 'Choose where to land.', make: (h) => (h.tile ? { type: 'jump', who, to: h.tile } : null) } });

  const skill = (id: SkillId, m: Mode, sample: Action, label = SKILLS[id].label, key?: string) => mk({ id: m.id, label, key, kinetic: SKILLS[id].kinetic, sample, title: SKILLS[id].text, mode: m });
  for (const s of p.skills) switch (s) {
    case 'hurl': skill(s, { id: 'hurl', label: 'Hurl', hint: 'Choose a target.', any: true, make(h) { const t = targetAt(h), item = t && (this.picked as string | undefined ?? looseItem(who, t)); return t && item && item !== t ? { type: 'hurl', who, item, target: t } : null; } }, { type: 'hurl', who, item: '', target: 'cezin' }, undefined, 'H'); break;
    case 'pull': skill(s, aim('pull', 'Pull', 'Choose a target.', (t) => ({ type: 'pull', who, target: t })), { type: 'pull', who, target: 'cezin' }); break;
    case 'weighted-blow': skill(s, aim('weighted-blow', 'Weighted blow', 'Choose a target.', (t) => ({ type: 'weighted-blow', who, target: t })), { type: 'weighted-blow', who, target: 'cezin' }, undefined, 'B'); break;
    case 'deflect': skill(s, { id: 'deflect', label: 'Deflect', hint: 'Choose a direction. X: bend to the other side.', make: (h) => { const d = h.tile ? dirTo(p, h.tile) : -1; return d >= 0 ? { type: 'deflect', who, from: d, bend } : null; } }, { type: 'deflect', who, from: 0, bend }); break;
    case 'read': skill(s, aim('read', 'Read', 'Choose a target.', (t) => ({ type: 'read', who, target: t })), { type: 'read', who, target: 'cezin' }); break;
    case 'spark': skill(s, aim('spark', 'Spark', 'Choose a target.', (t) => ({ type: 'spark', who, target: t })), { type: 'spark', who, target: 'cezin' }, undefined, 'S'); break;
    case 'tamper': skill(s, aim('tamper', 'Tamper', 'Choose a target.', (t) => ({ type: 'tamper', who, target: t })), { type: 'tamper', who, target: 'cezin' }); break;
    case 'point-out': skill(s, { ...aim('point-out', 'Point out', 'Choose a target.', (t) => ({ type: 'point-out', who, target: t, to: person(world, t)?.faction === 'red' ? 'blue' : 'red' })) }, { type: 'point-out', who, target: 'cezin', to: 'blue' }); break;
    case 'swing': skill(s, { id: 'swing', label: 'Swing', hint: 'Choose where to land.', make: (h) => (h.tile ? { type: 'swing', who, to: h.tile } : null) }, { type: 'swing', who, to: p }); break;
    case 'vault': skill(s, { id: 'vault', label: 'Vault', hint: 'Choose where to land.', make: (h) => (h.tile ? { type: 'vault', who, to: h.tile } : null) }, { type: 'vault', who, to: p }); break;
    case 'launch': push('launch', 'Launch', 'B', SKILLS.launch.text, true, (t, dir) => ({ type: 'launch', who, target: t, dir })); break;
    case 'coordinate': skill(s, aim('coordinate', 'Coordinate', 'Choose a target.', (t) => ({ type: 'coordinate', who, target: listener(t) })), { type: 'coordinate', who, target: who }); break;
    case 'goad': skill(s, aim('goad', 'Goad', 'Choose a target.', (t) => ({ type: 'goad', who, target: listener(t) })), { type: 'goad', who, target: who }); break;
    case 'rally': mk({ id: 'rally', label: 'Rally', sample: { type: 'rally', who }, now: { type: 'rally', who }, title: SKILLS.rally.text }); break;
    case 'overwatch': skill(s, { id: 'overwatch', label: 'Overwatch', hint: 'Choose the area to watch.', make: (h) => (h.tile ? { type: 'overwatch', who, at: h.tile } : null) }, { type: 'overwatch', who, at: p }, undefined, 'O'); break;
    case 'called-shot':
      skill(s, aim('called-held', 'Disarm', 'Choose a target.', (t) => ({ type: 'called-shot', who, target: t, part: thing(world, t)?.kind === 'crane' && world.things.some((n) => n.hangs?.by === t) ? 'rope' : 'held' })), { type: 'called-shot', who, target: who, part: 'held' }, 'Shoot weapon');
      skill(s, aim('called-leg', 'Leg shot', 'Choose a target.', (t) => ({ type: 'called-shot', who, target: t, part: 'leg' })), { type: 'called-shot', who, target: who, part: 'leg' }, 'Shoot leg');
      break;
  }
  // Sorted by kind. Within a kind, the order stays as it was.
  return out.map((o, i) => ({ o, i, g: GROUPS.indexOf(groupOf(o)) })).sort((a, b) => a.g - b.g || a.i - b.i).map((q) => q.o);
}


// ---- Moving ----

type March = { actions: Action[]; path: Pos[]; stops: number[]; stamina: number; concentration: number; reason: string | null };
/** The way there, around fire and friends if possible. */
function march(to: Pos): March | null {
  const p = me();
  if (same(p, to)) return null;
  // Around the fire if there is a way, through it if there is none.
  const risky = (q: Pos) => (tileAt(world, q).fire > 0 || tileAt(world, q).ground === 'ice' && tileAt(world, q).ice < 3 && !tileAt(world, q).snow) && !same(q, to), end = `${to.x},${to.y}`;
  const safe = reachable(world, p, 60, risky).get(end), r = safe ?? reachable(world, p, 60).get(end);
  if (!r) return null;
  const straight = legs(p, r.path), friend = (q: Pos) => world.people.some((o) => able(o) && o.id !== p.id && same(o, q));
  if (!r.path.some(friend)) return straight;
  // Friends let each other pass, but nobody can stop where a friend stands. With many of them in a row, going around is often easier.
  const wide = reachable(world, p, 60, (q) => friend(q) || !!safe && risky(q)).get(end), around_ = wide && legs(p, wide.path);
  return around_ && (straight.reason && !around_.reason || !straight.reason && !around_.reason && around_.stamina <= straight.stamina) ? around_ : straight;
}
/** The way as single orders, with what they cost together. */
function legs(p: Person, path: Pos[]): March {
  const actions: Action[] = [];
  const stops: number[] = [];
  let left = path, w = world, stamina = 0, concentration = 0, reason: string | null = null;
  while (left.length) {
    const type = p.low ? 'crawl' : 'walk';
    let n = Math.min(left.length, stepsOf(p, type));
    // Never end a leg on somebody else.
    while (n > 1 && w.people.some((q) => able(q) && q.id !== p.id && same(q, left[n - 1]))) n--;
    const a: Action = { type, who: p.id, path: left.slice(0, n) };
    const why = objection(w, a), c = priceOf(w, a);
    // The leg ends somewhere on the way, so "there" would be the wrong word.
    if (why) { reason = why === 'someone is standing there' ? 'someone is in the way' : why; break; }
    actions.push(a); stamina += c.stamina; concentration += c.concentration;
    // Only the bars and the place matter for the next leg.
    w = { ...w, people: w.people.map((q) => (q.id === p.id ? { ...q, ...left[n - 1], stamina: q.stamina - c.stamina, spent: q.spent + c.stamina, walked: q.walked + n, concentration: q.concentration - c.concentration } : q)) };
    left = left.slice(n); stops.push(path.length - left.length - 1);
    if (actions.length > 6) { reason = 'too far'; break; }
  }
  return { actions, path, stops, stamina, concentration, reason };
}

// ---- Drawing the interface ----

function state(p: Person): string {
  if (p.condition === 'dead') return 'dead';
  if (isOut(p)) return p.tied ? 'tied up' : p.out > 1 ? 'knocked out' : 'coming round';
  if (p.condition === 'down') return p.stable ? 'down, stable' : `bleeding: ${p.roundsLeft}`;
  const l = [p.low ? 'crouching' : '', p.faction === 'folk' ? '' : p.weapon ? `${WEAPONS[p.weapon.kind].label}${p.weapon.jammed ? ' (jammed)' : p.weapon.unloaded ? ' (not loaded)' : WEAPONS[p.weapon.kind].shot ? ' (loaded)' : ''}` : 'unarmed',
    p.holding ? `holds a ${thing(world, p.holding)?.fuse ? 'burning ' : ''}${nameOf(thing(world, p.holding)!)}` : '', p.breeches ? 'breeches undone' : p.legHurt ? 'limping' : '', p.carries ? `carries ${first(person(world, p.carries))}` : '', p.inWell ? 'in the well' : '', p.inWater ? 'in the river' : '', p.tows ? 'pulls the sledge' : '', p.wet && !p.inWell ? 'soaked' : '', p.frozen ? 'terrified' : '', p.hidden ? 'in the hay' : '', p.prepared?.kind === 'deflect' ? 'deflecting' : p.prepared?.kind === 'overwatch' ? 'waiting to shoot' : ''];
  return l.filter(Boolean).join(', ');
}
/** The same in very few words, for the cards. */
// Whoever has somebody on their shoulders fights with nothing, so the weapon can wait.
const brief = (p: Person): string => { if (p.condition === 'able' && p.inWater) return 'in the river'; if (p.condition === 'able' && p.carries) return `carries ${first(person(world, p.carries))}`; const l = state(p).replace(' (loaded)', '').replace(/\w+ \(not loaded\)/, 'not loaded').replace(/\w+ \(jammed\)/, 'jammed').split(', '); if (l.length > 2 && l[0] === 'crouching') l.shift(); return l.length > 2 ? `${l.slice(0, 2).join(', ')}…` : l.join(', '); };
let preview: { stamina: number; concentration: number } | null = null;
const faces = new Map<string, HTMLCanvasElement>();
function faceOf(p: Person): string { const share = p.health / fullHealth(p); return `face-${p.id}${!able(p) ? '-down' : share > .67 ? '' : share > .34 ? '-hurt' : '-bad'}`; }
function cards() {
  const team = $('team');
  team.classList.toggle('many', world.people.filter((q) => q.faction === 'team').length > 3);
  if (!team.children.length) for (const p of world.people.filter((q) => q.faction === 'team')) {
    const b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; b.className = 'man'; b.dataset.id = p.id;
    faces.set(p.id, c);
    b.innerHTML = '<div class="bars"><i></i><i></i><i></i></div><b></b><span></span>'; b.prepend(c);
    // While an order looks for its target, a portrait is as good as the person. It also finds people who lie under somebody else.
    const aimAt = (e: MouseEvent) => { const q = person(world, p.id)!; if (!mode || busy) return false; hover = { tile: { x: q.x, y: q.y }, person: q, x: e.clientX, y: e.clientY }; return true; };
    b.onmouseenter = (e) => { if (aimAt(e)) look(); }; b.onmouseleave = () => { if (mode) { hover = { tile: null, person: null, x: 0, y: 0 }; look(); } };
    b.onclick = (e) => { if (aimAt(e)) return click(); choose(p.id); scene.look(person(world, p.id)!); }; team.append(b);
  }
  for (const b of team.querySelectorAll<HTMLButtonElement>('.man')) {
    const p = person(world, b.dataset.id!)!, u = p.id === chosen ? preview : null;
    // A face tells how somebody is. It is painted again only when that changes.
    const face = faceOf(p), f = faces.get(p.id)!; if (f.dataset.face !== face) { f.dataset.face = face; paint(f, face, 60, 80); }
    const mark = isOut(p) ? p.tied ? 'tied' : 'out' : '', m = b.querySelector<HTMLCanvasElement>('.mark') ?? b.appendChild(Object.assign(document.createElement('canvas'), { className: 'mark' })); m.hidden = !mark; if (mark && m.dataset.mark !== mark) { m.dataset.mark = mark; paint(m, `icon-${mark}`, 40, 40); }
    b.classList.toggle('fresh', world.turn === 'team' && able(p) && !p.spent && !busy); b.classList.toggle('out', !able(p)); b.classList.toggle('bleeds', p.condition === 'down' && !p.stable); b.setAttribute('aria-pressed', String(p.id === chosen));
    b.querySelector('b')!.textContent = p.name.split(' ')[0]; b.querySelector('span')!.textContent = brief(p);
    b.title = `${p.name}, ${p.role}\nHealth ${p.health} of ${fullHealth(p)}\nStamina ${p.stamina} of ${fullStamina(p)}\nConcentration ${p.concentration} of ${fullConcentration(p)}`;
    ([[p.health, fullHealth(p), '#b04030', 0], [p.stamina, fullStamina(p), '#b89038', u?.stamina ?? 0], [p.concentration, fullConcentration(p), '#5a86b0', u?.concentration ?? 0]] as const).forEach(([v, full, color, use], i) => {
      const e = b.querySelectorAll<HTMLElement>('.bars i')[i]; e.style.setProperty('--v', String(Math.min(100, (100 * v) / full))); e.style.setProperty('--u', String((100 * Math.min(use, v)) / full)); e.style.setProperty('--c', color);
    });
  }
}
/** The small map shows what the side knows, not more. */
const land = document.createElement('canvas');
function smallMap() {
  const c = $<HTMLCanvasElement>('map'), g = c.getContext('2d')!, k = c.width / (world.width + world.height), px = (x: number, y: number) => [(x - y + world.height) * k, (x + y) * k * .5 + 4] as const;
  if (!land.width || land.width === 300) {
    land.width = c.width; land.height = c.height; const l = land.getContext('2d')!;
    const tone = { grass: '#5d6433', dirt: '#8a7048', paved: '#77705f', planks: '#94784e', water: '#34525a', mud: '#5e4c36', field: '#7a6440', garden: '#5b6a3a', boards: '#7a5c3c', flags: '#6e6a60', straw: '#8a744a', snow: '#d8dde0', ice: '#9fb4bd' };
    for (let y = 0; y < world.height; y++) for (let x = 0; x < world.width; x++) { const [a, b] = px(x, y); const h = houseOf(world, { x, y }); l.fillStyle = h ? h.fire ? '#e8912e' : '#8c4a34' : tileAt(world, { x, y }).ash ? '#3a322c' : tileAt(world, { x, y }).ground === 'wall' ? '#b3a88e' : levelAt(world, { x, y }) ? '#a98552' : tone[mission.ground(x, y)]; l.fillRect(a - k, b, k * 2 + .6, k + .6); }
  }
  g.fillStyle = '#0b0805'; g.fillRect(0, 0, c.width, c.height); g.drawImage(land, 0, 0);
  if (world.goal !== 'outside') for (const q of world.gate) { const [a, b] = px(q.x, q.y); g.fillStyle = '#f4e6a0'; g.fillRect(a - k, b, k * 2 + .6, k + .6); }
  for (const p of world.people) { const seen = p.faction === 'team' || sideSeesPerson(world, 'team', p), at = seen ? p : world.known.team[p.id]; if (!at || p.condition === 'dead') continue; const [a, b] = px(at.x, at.y); g.globalAlpha = seen ? 1 : .5; g.fillStyle = '#000'; g.fillRect(a - 2, b - 1, 5, 4); g.fillStyle = COLOR[p.faction]; g.fillRect(a - 1, b, 3, 2); g.globalAlpha = 1; }
  g.strokeStyle = '#f2e2a8a0'; g.beginPath(); scene.view().forEach((q, i) => { const [a, b] = px(q.x, q.y); g[i ? 'lineTo' : 'moveTo'](a, b); }); g.closePath(); g.stroke();
}
setInterval(smallMap, 120);
const jumpTo = (e: MouseEvent) => { const c = $<HTMLCanvasElement>('map'), b = c.getBoundingClientRect(), k = c.width / (world.width + world.height), u = ((e.clientX - b.left) / b.width) * c.width / k - world.height, v = (((e.clientY - b.top) / b.height) * c.height - 4) / (k * .5); scene.look({ x: Math.max(0, Math.min(world.width - 1, Math.round((u + v) / 2))), y: Math.max(0, Math.min(world.height - 1, Math.round((v - u) / 2))) }); };
$('map').addEventListener('mousedown', jumpTo); $('map').addEventListener('mousemove', (e) => { if (e.buttons & 1) jumpTo(e); });

const say = (html: string) => { $('status').innerHTML = html; };
/** Three bars with numbers. What an order would take is hatched. */
function meters(p: Person): string {
  // Nobody can spend more than 100 in one turn, however much is left.
  const most = Math.max(0, 100 - p.spent), one = (label: string, v: number, full: number, use: number, c: string) => `<span class="meter" style="--v:${Math.min(100, (100 * v) / full)};--u:${(100 * Math.min(use, v)) / full};--c:${c}" title="${label} ${v} of ${full}"><b>${v}${use ? ` − ${use}` : ''}${label === 'Stamina' && most < v ? ` (${most} this turn)` : ''}</b></span>`;
  return `<span class="meters">${one('Health', p.health, fullHealth(p), 0, '#a83c2c')}${one('Stamina', p.stamina, fullStamina(p), preview?.stamina ?? 0, '#a07a28')}${one('Concentration', p.concentration, fullConcentration(p), preview?.concentration ?? 0, '#46749c')}</span>`;
}
/** What an order is still waiting for. */
const asks = (m: Mode) => (m.picked && ['nudge', 'gust', 'launch'].includes(m.id) ? 'Choose a direction.' : m.hint);
const status = () => { say(mode ? `<em>${esc(mode.label)}</em> ${esc(asks(mode))}${world.turn === 'team' ? meters(me()) : ''}` : busy || world.turn !== 'team' ? '' : `<em>${esc(me().name)}</em>, ${esc(state(me()))}${meters(me())}`); };
/** The steps of the job, with a tick for each one that is done. */
const tasks = (l: Goal[]) => `<ul class="goals">${l.map((g) => `<li class="${g.done ? 'done' : ''}"><i></i>${esc(g.text)}${g.count ? ` <em>${esc(g.count)}</em>` : ''}</li>`).join('')}</ul>`;
const reached = new Set<string>();
/** The round after which it is too late. */
const last = () => world.doom || (world.clock?.end ?? 0);
function refresh() {
  // After an order, the pointer rests on somebody as they are now, not as they were.
  if (!busy && hover.y && hover.y < innerHeight - 160) hover = { ...hover, ...scene.pick(hover.x, hover.y, aiming()) };
  else if (hover.person) hover = { ...hover, person: person(world, hover.person.id) ?? null };
  if (!able(person(world, chosen))) chosen = world.people.find((p) => p.faction === 'team' && able(p))?.id ?? chosen;
  scene.chosen = busy ? null : chosen;
  const mineNow = world.turn === 'team', goals = mission.goals(world), over = world.status !== 'playing';
  $('turn').innerHTML = `<b>${over ? (world.status === 'won' ? 'Done' : 'Lost') : mineNow ? `Round ${world.round}${last() ? ` of ${last()}` : ''}` : esc(mission.sides[world.turn as FactionId]?.acts ?? 'End of round')}</b>${mineNow || over ? tasks(goals) : '<span>Hold Space to speed up</span>'}`; $('turn').classList.toggle('theirs', !mineNow && !over);
  // A step that is finished is worth a line.
  for (const g of goals) { if (g.done && !reached.has(g.text) && !over && !g.extra) { reached.add(g.text); if (goals.some((q) => !q.done && !q.extra)) log(`Done: ${esc(g.text[0].toLowerCase() + g.text.slice(1))}. ${esc(goals.find((q) => !q.done && !q.extra)!.text)}.`, 'big'); } }
  cards();
  const grid = $('grid'); grid.innerHTML = '';
  const mine = world.turn === 'team' && !busy && world.status === 'playing' && able(me());
  bags.draw();
  if (mine) {
    const b = document.createElement('button'), i = document.createElement('canvas'), u = document.createElement('u'); b.type = 'button'; b.className = 'order'; b.setAttribute('aria-label', 'Inventory'); b.setAttribute('aria-pressed', String(bags.isOpen())); paint(i, 'icon-bag', 40, 40); u.textContent = 'I'; b.append(i, u);
    const tell = () => say(`<em>Inventory</em><br>${me().tools.length + (me().weapon ? 1 : 0)} of ${SLOTS} places are taken.`); b.onmouseenter = tell; b.onmouseleave = status; b.onclick = () => bags.toggle(); grid.append(b);
  }
  if (mine) for (const o of offers()) {
    const b = document.createElement('button'), i = document.createElement('canvas'), c = o.sample ? priceOf(world, o.sample) : null;
    const no = c && (c.concentration > me().concentration || (!c.kinetic && (c.stamina > me().stamina || c.stamina + me().spent > 100)));
    b.type = 'button'; b.className = `order ${groupOf(o)}`; b.disabled = !!no; b.setAttribute('aria-label', o.label); b.setAttribute('aria-pressed', String(mode?.id === o.id));
    paint(i, `icon-${o.icon}`, 40, 40); b.append(i);
    if (o.sign) { const s = document.createElement('canvas'); s.className = 'sign'; paint(s, `icon-${o.sign}`, 40, 40); b.append(s); }
    if (o.key) { const u = document.createElement('u'); u.textContent = o.key; b.append(u); }
    if (c && (c.concentration || c.stamina)) { const q = document.createElement('s'); q.textContent = String(c.concentration || c.stamina); q.className = c.concentration ? 'co' : 'st'; b.append(q); }
    const tell = () => { card(b, o, c); say(`<em>${esc(o.label)}</em>${c && (c.stamina || c.concentration) ? ` ${[c.stamina ? `<b class="st">${c.stamina} stamina</b>` : '', c.concentration ? `<b class="co">${c.concentration} concentration</b>` : ''].filter(Boolean).join(', ')}` : ''}${meters(me())}`); }, off = () => { $('tip').style.display = 'none'; status(); };
    b.onmouseenter = tell; b.onfocus = tell; b.onmouseleave = off; b.onblur = off;
    b.onclick = () => use(o); grid.append(b);
  }
  fitOrders();
  $<HTMLButtonElement>('end').disabled = !mine;
  status(); look(); teach();
}
// ---- The tutorial ----

/** What has been ordered since the lesson began, and when that was. */
let acts: Action[] = [], since = 1, praised = 0;
function teach(skip = false) {
  const box_ = $('lesson'), l = mission.lessons; if (!l) { box_.hidden = true; return; }
  const one = l[world.lesson]; if (!one || world.status !== 'playing') { box_.hidden = true; scene.point = null; return; }
  if (skip) { one.skip?.(world); }
  if (!praised && (skip || !busy && one.done({ w: world, acts, chosen, since }))) {
    if (!skip) sound.play('round');
    praised = window.setTimeout(() => { praised = 0; if (world.lesson < l.length - 1) world.lesson++; acts = []; since = world.round; l[world.lesson].mend?.(world); refresh(); }, skip ? 0 : 1100);
  }
  if (!busy) one.mend?.(world);
  scene.point = praised ? null : one.at?.(world) ?? null;
  const half = one.parts?.map((t) => t.done({ w: world, acts, chosen, since })) ?? [], key = `${world.lesson} ${!!praised} ${half}`; if (box_.dataset.key === key && !box_.hidden) return;
  box_.dataset.key = key; box_.hidden = false; box_.classList.toggle('done', !!praised);
  box_.innerHTML = `<header><b>${esc(one.title)}</b><span>${world.lesson + 1} of ${l.length}</span></header><p>${esc(one.text)}</p>${one.parts ? one.parts.map((t, i) => `<p class="task${praised || half[i] ? ' ok' : ''}"><i></i>${esc(t.text)}</p>`).join('') : `<p class="task${praised ? ' ok' : ''}"><i></i>${esc(one.task)}</p>`}${world.lesson < l.length - 1 ? '<button type="button">Skip this step</button>' : ''}`;
  const pass_ = box_.querySelector('button'); if (pass_) pass_.onclick = () => { if (!busy && !praised) teach(true); };
}

/** What an order does, in full, above its button. */
const REACH = new Set(['nudge', 'gust', 'hurl', 'pull', 'launch']), CLEAR = new Set(['spark', 'tamper']);
function card(b: HTMLElement, o: Offer, c: { stamina: number; concentration: number } | null) {
  const t = $('tip'), p = me(), r = b.getBoundingClientRect(), far = REACH.has(o.id) ? `Works on things up to ${kineticReach(p)} tiles away.` : CLEAR.has(o.id) ? `Works up to ${preciseReach(p)} tiles away, in clear view.` : '';
  const near = o.id === 'hurl' ? thing(world, looseItem(p.id, p.id) ?? '') : undefined;
  t.innerHTML = `<h4>${esc(o.label)}${o.key ? ` <kbd>${o.key}</kbd>` : ''}</h4>${c && (c.stamina || c.concentration) ? `<p>${[c.stamina ? `<b class="st">${c.stamina} stamina</b>` : '', c.concentration ? `<b class="co">${c.concentration} concentration</b>` : ''].filter(Boolean).join(', ')}</p>` : ''}<p class="works">${esc(o.title)}</p>${near ? `<p class="solid">The closest loose thing is the ${esc(nameOf(near))}. Whatever lies closest to the target flies.</p>` : ''}${far ? `<p class="solid">${far}</p>` : ''}`;
  t.style.display = 'block'; t.style.left = `${Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, r.left - 6))}px`; t.style.top = `${innerHeight - 168 - t.offsetHeight}px`;
}
/** Many orders and little room: the buttons get smaller, step by step, until all of them are there. */
function fitOrders() { const grid = $('grid'); for (const size of ['', 'tight', 'tighter', 'tightest']) { grid.className = size; if (grid.scrollHeight <= grid.clientHeight + 1) return; } }
addEventListener('resize', () => fitOrders());

// ---- The bag ----

/** The weapon in the hand comes first, then the bag. */
const inBag = (p: Person): { tool: Tool; slot: number }[] => [...(p.weapon && p.weapon.kind !== 'fists' ? [{ tool: { kind: p.weapon.kind as Tool['kind'], weapon: p.weapon }, slot: -1 }] : []), ...p.tools.map((tool, slot) => ({ tool, slot }))];
const mayOrder = () => world.turn === 'team' && !busy && world.status === 'playing' && able(me());
const bags = inventory({ world: () => world, me, ready: mayOrder, choose, run: (a) => void doActions([a]), useItem: (slot) => useItem(slot), paint, face: faceOf, closed: () => { sound.play('page'); refresh(); } });
/** Then a target has to be chosen, somewhere out there. */
function useItem(slot: number) {
  const p = me(), it = inBag(p).find((q) => q.slot === slot), who = p.id; if (!it || busy) return;
  const { tool } = it, name = tool.weapon ? WEAPONS[tool.weapon.kind].label : toolName(tool);
  if (tool.kind === 'bandage') { mode = aim('tend', 'Bandage', 'Choose a target.', (t) => ({ type: 'tend', who, target: t })); return refresh(); }
  if (tool.kind === 'whistle') { mode = null; void doActions([{ type: 'tool', who, tool: 'whistle', target: who }]); return; }
  mode = { ...aim(`bag-${slot}`, name[0].toUpperCase() + name.slice(1), 'Choose a target.', (t) => ({ type: 'tool', who, tool: tool.kind, target: t, ...(slot >= 0 ? { slot } : {}) })) }; refresh();
}
/** The next weapon in the bag, if there is one. */
const spare = (p: Person) => p.tools.findIndex((t) => t.weapon);
function use(o: Offer) {
  sound.play('tick');
  if (o.now) { mode = null; void doActions([o.now]); return; }
  mode = mode?.id === o.id ? null : o.mode ? { ...o.mode } : null;
  refresh();
}
function choose(id: string) { if (!busy && able(person(world, id)) && person(world, id)!.faction === 'team') { if (id !== chosen) sound.play('tick'); chosen = id; mode = null; refresh(); } }

/** An order that needs somebody on their feet includes getting up. */
function upright(a: Action): { w: World; before: Action[] } {
  if (objection(world, a) !== 'has to stand up first') return { w: world, before: [] };
  const up: Action = { type: 'stance', who: a.who }, r = resolve(world, up, PLAIN, true);
  return r.ok ? { w: r.world, before: [up] } : { w: world, before: [] };
}
const RISE = 'rise';
/** Whether an order is possible, and its price. The result is for the player to find out. */
function foresee(a: Action): Forecast {
  const { w, before } = upright(a), f = forecast(w, a);
  if (before.length) { const c = priceOf(world, before[0]); f.price = { ...f.price, stamina: f.price.stamina + c.stamina, concentration: f.price.concentration + c.concentration }; if (f.ok) f.notes.unshift(RISE); }
  return f;
}
const order = (a: Action) => { const { w, before } = upright(a), no = objection(w, a); if (no) { sound.play('deny'); return hear([{ id: refusal(no), a: a.who }]); } mode = null; void doActions([...before, a]); };
function lines(f: Forecast, title: string, hint = ''): string {
  const h = `<h4>${esc(title)}</h4>`, c = f.price;
  if (!f.ok) return `${h}<p class="no">${esc(f.reason[0].toUpperCase() + f.reason.slice(1))}.</p>`;
  return `${h}<p><b class="st">${c.stamina} stamina</b>, <b class="co">${c.concentration} concentration</b>${f.overcharge ? `, <b class="he">${f.overcharge} health</b>` : ''}</p>${f.notes.includes(RISE) ? '<p class="note">Includes standing up.</p>' : ''}${hint ? `<p class="note">${esc(hint)}</p>` : ''}`;
}
/** What somebody would notice about a thing. It never says what could be done with it. */
const SKIN: Record<string, string> = { fish: 'Herring, on wet linen. This morning they were in the river.', cart: 'Red cabbages, piled too high.', wash: 'Shirts on a line. Somebody\'s good ones.', skiff: 'Upside down on two trestles, with half of its planks.', traps: 'Woven eel traps, still dripping.', stall: 'Red cloth over four posts.' };
const SEEN: Partial<Record<Thing['kind'], string>> = {
  'powder-cask': 'A sealed cask with a red mark.', 'oil-cask': 'Lamp oil. The wood is stained.', 'water-barrel': 'Full of rainwater.',
  ox: 'Reddish brown, white patches. It is chewing.', cannon: 'Bronze, on two wheels. A name is cast into the barrel: Patience.', ball: 'Iron, as large as a head.', lion: 'Wood, brass, and a key in its side. The paint on the nose is new.', pump: 'A tub on wheels, with a brass syringe as long as a man.', flywheel: 'A stone wheel in an oak frame, with a crank.',
  crane: 'A loading crane, held by a worn pin.', stone: 'Stones about the size of a fist.', 'low-wall': 'Dry stone, waist high.', rubble: 'Fallen stone.', grenade: 'An iron shell with a fuse.',
  panel: 'Oak posts and boards. There is a room behind it.', door: 'A plain door.', 'iron-door': 'Oak under iron plates. Opens outwards.', copper: 'As tall as a man, and full. It has a tap.',
  chest: 'Iron bands, two handles, and the seal of a paymaster.', beam: 'What used to be the gallery.', table: 'The cups are still on it.', stall: 'An awning and a board with goods.', brazier: 'Sausages over hot coals.', geese: 'Six geese. They are angry.',
  sledge: 'A sledge with blankets and a rope.', barge: 'Sunk to block the river. Stuck in the ice.', pile: 'An oak pile with a frozen chain.', branch: 'Marks last winter\'s road.',
  ruin: 'A burned wall. Still warm.', gate: 'Oak, barred.',
  cart: 'A loaded handcart.', logs: 'Stacked oak logs.', crate: 'Stamped: Ordel.', hay: 'Dry hay.', rack: 'Hides stretched on a frame.', vat: 'It stinks.', well: 'A deep well.', fence: 'Waist high.', tree: 'A thick old tree.', weapon: 'Lying on the ground.',
};
/** What anybody can see about the state of a machine. */
const gear = (t: Thing): string => { const s = t.kind === 'cannon' ? (t.charged ? t.shot ? 'Loaded.' : 'There is powder in it, but no ball.' : 'Not loaded.') : t.kind === 'lion' ? (t.wound ? t.wound > 2 ? 'Fully wound. It ticks.' : 'Partly wound. It ticks.' : 'It has run down.') : t.kind === 'pump' ? (t.wound ? t.wound > 2 ? 'The tub is full.' : 'There is some water left.' : 'The tub is empty.') : t.kind === 'flywheel' ? (t.wound > 40 ? 'It turns fast.' : t.wound > 0 ? 'It turns slowly.' : 'It stands still.') : t.kind === 'ox' ? (t.pulls ? 'In front of a cart.' : 'On its own.') : ''; return s ? `<p>${s}</p>` : ''; };
const list = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] ?? '');
/** How far somebody can walk in one turn: for the chosen person with what is left, for others with what they will have when it is their turn. */
let walk: { key: string; tiles: Set<string> } | null = null;
function rangeOf(p: Person): Set<string> {
  const own = p.faction === 'team', stamina = Math.min(own ? p.stamina : Math.min(fullStamina(p), p.stamina + staminaRegain(p)), 100 - (own ? p.spent : 0));
  const key = `${p.id} ${p.x},${p.y} ${p.low} ${stamina} ${p.carries} ${p.legHurt} ${world.round} ${world.things.length} ${world.people.map((q) => `${q.x},${q.y}`)}`; if (walk?.key === key) return walk.tiles;
  // Others stand up before they walk. Whoever is chosen crawls, unless told otherwise.
  const low = own && p.low, cost = (n: number): number => wayPrice(p, low ? 'crawl' : 'walk', n)[0];
  const end = FARTHEST - (own ? p.walked : 0); let most = 0; while (most < end && cost(most + 1) <= stamina) most++;
  const tiles = new Set([`${p.x},${p.y}`]); if (!p.frozen && !p.inWater) for (const [k, r] of reachable(world, p, most)) if (cost(r.steps) + 10 * r.climbs <= stamina) tiles.add(k);
  walk = { key, tiles }; return tiles;
}
/** Who would see somebody there. Only where being seen matters, and only as far as the team knows. */
function inView(p: Person): string {
  if (world.goal !== 'gate' || !able(p)) return '';
  const eyes = world.people.filter((q) => hostile(world, p, q) && able(q) && sideSeesPerson(world, 'team', q) && seesPerson(world, q, p)).map((q) => first(q));
  return eyes.length ? `<p class="note">Visible to ${list(eyes)}.</p>` : '';
}
/** Everybody has a face. It is painted once the hint is on the screen. */
const likeness = (p: Person) => (LOOKS[settings.look].faces && p.faction !== 'team' && assets.sprites.has(`look-faces-paint|face-${p.id}`) ? `<canvas class="face" data-face="${faceOf(p)}"></canvas>` : '');
function describe(h: Hover): string {
  if (h.person) {
    const p = h.person, known = p.faction === 'team' || sideSeesPerson(world, 'team', p);
    if (!known) return `<h4>${esc(p.name)}</h4><p>${esc(p.role)}. Last seen here${world.known.team[p.id]?.round ? ` in round ${world.known.team[p.id].round}` : ' before the mission'}.</p>`;
    return `${likeness(p)}<h4>${esc(p.name)}</h4><p>${esc(p.role)}, ${p.faction === 'team' ? 'Pear Tree Company' : mission.sides[p.faction]?.who ?? ''}. Health ${p.health} of ${fullHealth(p)}${p.armour ? `, armour ${p.armour}` : ''}.</p><p>${esc(state(p))}</p>${p.faction === 'team' ? inView(p) : ''}`;
  }
  const t = h.thing ?? thingsAt(h.tile).at(-1);
  if (t) return `<h4>${esc(titled(world, t.id, nameOf(t)))}</h4><p>${esc((t.skin ? SKIN[t.skin] : SEEN[t.kind]) ?? '')}</p>${t.burning ? '<p class="friend">It is burning.</p>' : ''}${t.smoulders ? '<p class="friend">It is smouldering.</p>' : ''}${t.leaks ? '<p>The bung is out.</p>' : ''}${gear(t)}${['cannon', 'lion', 'pump'].includes(t.kind) && t.facing >= 0 ? `<p>It points to the ${TOWARDS[t.facing]}.</p>` : ''}${t.wet ? '<p>Soaking wet.</p>' : ''}${t.fuse ? '<p class="friend">The fuse is lit.</p>' : ''}${WORKS[t.kind] && !t.skin ? `<p class="works">${esc(WORKS[t.kind]!)}</p>` : ''}<p class="solid">${esc(solid(t))}</p>`;
  if (h.tile && tileAt(world, h.tile).ground === 'wall') return houseOf(world, h.tile) ? houseText(houseOf(world, h.tile)!, h.tile) : `<h4>${esc(titled(world, `${h.tile.x},${h.tile.y}`, 'wall'))}</h4><p>${h.tile.y > 13 ? 'Full height. Shown low so you can see the yard.' : 'Too high to reach over.'}</p>`;
  const g = h.tile && tileAt(world, h.tile), id = h.tile ? `${h.tile.x},${h.tile.y}` : '';
  if (world.marks[id] && g) return `<h4>${esc(titled(world, id, g.ground === 'water' ? 'river' : g.ground === 'ice' ? 'ice' : 'patch of ground'))}</h4>`;
  if (g?.ground === 'ice') return g.snow ? '<h4>Snow</h4><p>Covers the ice.</p>' : `<h4>${['Broken ice', 'Black ice', 'Dark ice', 'Grey ice', 'White ice', 'White ice'][g.ice] ?? 'White ice'}</h4><p>${['Broken into pieces.', 'Paper-thin. Water moves below.', 'Weeds show through.', 'It creaks.', 'A hand thick.', 'Very thick.'][g.ice] ?? ''}</p>`;
  if (g?.ground === 'water' && world.breakup) return '<h4>Open water</h4>';
  if (g && g.wet && g.ground !== 'water') return '<h4>Puddle</h4>';
  if (g && g.spill === 'oil') return '<h4>Oil</h4><p>Slippery.</p>';
  if (g && g.spill === 'powder') return '<h4>Powder</h4><p>Loose powder.</p>';
  if (g?.ash) return '<h4>Ash</h4><p>Burned down.</p>';
  return '';
}
const houseText = (h: House, p: Pos) => `<h4>${esc(titled(world, `${p.x},${p.y}`, 'house'))}</h4><p>${{ straw: 'A low house with a straw roof.', timber: 'Timber and plaster, with a tiled roof.', stone: 'Stone up to the roof.' }[h.made]} ${h.fire ? 'The people who live here got out.' : 'The shutters are closed.'}</p>${h.fire ? `<p class="friend">It is burning${h.fire === 1 ? ', and the roof is sagging' : ''}.</p>` : h.smoulders ? '<p class="friend">The roof is smouldering.</p>' : ''}${h.wet ? '<p>Soaking wet.</p>' : ''}`;

/** The way out somebody would be standing in. A ferry that has left is none. */
const open_ = (e: Exit) => !e.tiles.length || e.tiles.some((p) => world.gate.some((g) => same(g, p)));
const wayAt = (p: Pos) => mission.exits.find((e) => e.tiles.some((q) => same(q, p)) && open_(e));
/** Everything that depends on where the mouse is. */
function look() {
  const o: Overlay = blank();
  let html = '';
  preview = null;
  const mine = world.turn === 'team' && !busy && world.status === 'playing' && able(me());
  if (mine && mode) {
    const picking = !mode.picked;
    const a = mode.make(hover);
    const twoStep = mode.id === 'nudge' || mode.id === 'gust' || mode.id === 'launch';
    if (a && twoStep && picking) {
      const why = objection(world, a);
      if ('target' in a && typeof a.target === 'string' && (person(world, a.target) || thing(world, a.target))) o.lit = { id: a.target, ok: !why };
      html = `<h4>${esc(mode.label)}</h4><p${why ? ' class="no"' : ''}>${esc(why ? `${why[0].toUpperCase()}${why.slice(1)}.` : mode.hint)}</p>`;
    } else if (a) {
      const f = foresee(a);
      const target = hover.person?.name ?? (idAt(hover) && thing(world, idAt(hover)!) ? nameOf(thing(world, idAt(hover)!)!) : '');
      html = lines(f, `${a.type === 'handle' ? verb(world, me(), a.target) : a.type === 'hurl' && thing(world, a.item) ? `Hurl the ${nameOf(thing(world, a.item)!)}` : mode.label}${target && !twoStep && a.type !== 'handle' ? `: ${target}` : ''}`, mode.id === 'deflect' ? `Bends shots to the ${bend}. X: other side.` : '');
      preview = { stamina: f.price.stamina, concentration: f.price.concentration };
      // Hands reach one tile. These are the places to stand on.
      if (!f.ok && /\(1 tile\)/.test(f.reason) && hover.tile) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const q = { x: hover.tile.x + dx, y: hover.tile.y + dy }; if ((dx || dy) && inside(world, q) && !isWallAt(q) && !thingsAt(q).some((t) => t.blocks)) o.tiles.push({ at: q, color: '#a9d06a' }); }
      const to = hover.tile, hit = 'target' in a && typeof a.target === 'string' ? a.target : null;
      if (hit && (person(world, hit) || thing(world, hit))) o.lit = { id: hit, ok: f.ok };
      else if (to && !twoStep) o.tiles.push({ at: to, color: f.ok ? '#ffe9a8' : '#ff8a6a' });
      if (to && !twoStep) o.line = { from: a.type === 'hurl' && thing(world, a.item) && !thing(world, a.item)!.holder ? post(a.item)! : me(), to, color: f.ok ? '#ffe9a8' : '#ff8a6a' };
      if (a.type === 'nudge' || a.type === 'launch') o.arrow = { at: placed(a.target)!, dir: a.dir };
      if (a.type === 'gust') o.arrow = { at: a.at, dir: a.dir };
      if (a.type === 'deflect') o.arrow = { at: me(), dir: a.from };
      if (a.type === 'slash' && a.path.length) { o.path = a.path; o.pathOk = f.ok; o.line = undefined; const way = [me() as Pos, ...a.path.slice(0, -1)]; for (const q of world.people) if (able(q) && hostile(world, me(), q) && sideSeesPerson(world, 'team', q) && way.some((s) => flat(s, q) <= 1)) o.tiles.push({ at: q, color: '#e0745a' }); }
      if (a.type === 'overwatch') for (const p of around(a.at, 2)) o.tiles.push({ at: p, color: '#8fb4d8' });
      if (a.type === 'throw' && thing(world, me().holding ?? '')?.kind === 'grenade') for (const p of around(a.to, 1)) o.tiles.push({ at: p, color: '#e0745a' });
    } else html = `<h4>${esc(mode.label)}</h4><p>${esc(asks(mode))}</p>`;
    // What has been chosen already stays marked.
    if (mode.picked) { const p = typeof mode.picked === 'string' ? placed(mode.picked) : mode.picked; if (p) { o.tiles.push({ at: p, color: '#ffe9a8' }); if (asks(mode) === 'Choose a direction.') for (const d of [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]) { const q = { x: p.x + d[0], y: p.y + d[1] }; if (inside(world, q)) o.tiles.push({ at: q, color: '#c9a2f0' }); } } }
  } else if (hover.tile) {
    const foe = hover.person && hostile(world, me(), hover.person) && hover.person.condition === 'able';
    if (mine && foe) {
      o.lit = { id: hover.person!.id, ok: objection(world, { type: 'attack', who: chosen, target: hover.person!.id }) === null };
      o.range = { tiles: rangeOf(hover.person!), color: COLOR[hover.person!.faction] };
      html = describe(hover) + lines(foresee({ type: 'attack', who: chosen, target: hover.person!.id }), `${first(me())}: ${weaponOf(me()).shot ? 'shoot' : 'strike'}`);
      o.line = { from: me(), to: hover.person!, color: '#ffe9a8' };
    } else if (mine && !hover.person && !thingsAt(hover.tile).some((t) => t.blocks)) {
      const m = march(hover.tile);
      if (m) {
        o.path = m.path; o.pathOk = !m.reason; o.stops = m.stops;
        const far = !!m.reason && quiet(); if (far) o.pathOk = true;
        o.label = { at: hover.tile, ...(!far && !m.reason ? { price: [m.stamina, m.concentration] as [number, number] } : {}), text: far ? 'several rounds' : m.reason ? (m.reason === 'someone is in the way' ? 'blocked' : /concentration/.test(m.reason) ? 'too tired to think' : 'too far') : `${m.stamina}/${m.concentration}` };
        preview = { stamina: m.stamina, concentration: m.concentration };
        html = describe(hover);
        if (m.reason && !far) html += `<p class="no">${esc(m.reason)}</p>`;
        if (!m.reason) html += inView({ ...me(), ...hover.tile });
      } else { html = describe(hover); if (!same(me(), hover.tile) && !hover.person && !isWallAt(hover.tile)) o.label = { at: hover.tile, text: 'no way there' }; o.pathOk = false; }
    } else html = describe(hover);
    const way = wayAt(hover.tile); if (way && !hover.person) html = `<h4>Way out: ${esc(way.name)}</h4>${html}`;
    // Somebody else under the pointer shows their own range, as far as the team can see them.
    const other = hover.person && hover.person.id !== chosen && able(hover.person) && (hover.person.faction === 'team' || sideSeesPerson(world, 'team', hover.person)) ? hover.person : null;
    if (!o.range && mine) o.range = { tiles: rangeOf(other ?? me()), color: COLOR[(other ?? me()).faction] };
    o.tiles.push({ at: hover.tile, color: '#fff6da' });
  }
  if (scene.names && hover.person && able(hover.person) && (hover.person.faction === 'team' || sideSeesPerson(world, 'team', hover.person))) for (const p of fieldOf(hover.person)) o.tiles.push({ at: p, color: `${COLOR[hover.person.faction]}66` });
  // Machines that point somewhere show where.
  const gun = hover.tile && thingsAt(hover.tile).find((t) => ['cannon', 'lion', 'pump'].includes(t.kind) && t.facing >= 0); if (gun && !o.arrow) o.arrow = { at: gun, dir: gun.facing };
  scene.overlay = o;
  const tip = $('tip');
  tip.innerHTML = html; tip.style.display = html ? 'block' : 'none'; for (const c of tip.querySelectorAll<HTMLCanvasElement>('canvas.face')) paint(c, c.dataset.face!, 60, 80);
  if (html) {
    const w = tip.offsetWidth, h = tip.offsetHeight;
    // Without a mouse on the map, the hint sits above the actions.
    const away = hover.x === 0 && hover.y === 0;
    tip.style.left = `${away ? innerWidth / 2 - w / 2 : Math.min(innerWidth - w - 8, hover.x + 18)}px`;
    tip.style.top = `${away ? innerHeight - h - 170 : Math.max(8, Math.min(innerHeight - h - 168, hover.y + 14))}px`;
  }
  cards(); if (!document.querySelector('.order:hover')) status();
}
const around = (c: Pos, r: number): Pos[] => { const out: Pos[] = []; for (let y = c.y - r; y <= c.y + r; y++) for (let x = c.x - r; x <= c.x + r; x++) if (x >= 0 && y >= 0 && x < world.width && y < world.height && tileAt(world, { x, y }).ground !== 'wall') out.push({ x, y }); return out; };

// ---- The right button: orders for whatever is there ----

const options_ = new Menu($('orders-here'), paint, () => { scene.overlay = blank(); if (!busy) look(); });
const priceTag = (f: Forecast) => { const c = f.price; return `<b class="st">${c.stamina || ''}</b><b class="co">${c.concentration || ''}${f.ok && f.overcharge ? ` <b class="he">+${f.overcharge} health</b>` : ''}</b>`; };
/** Everything in one place: people first, then things, then the ground. */
function subjectsAt(h: Hover): Subject[] {
  const at_ = h.person ? { x: h.person.x, y: h.person.y } : h.thing ? { x: h.thing.x, y: h.thing.y } : h.tile; if (!at_) return [];
  const known = (p: Person) => p.faction === 'team' || sideSeesPerson(world, 'team', p) || !!world.known.team[p.id];
  const people = [...(h.person ? [h.person] : []), ...world.people.filter((p) => p !== h.person && same(p, at_) && p.condition !== 'dead' && known(p))], things = [...(h.thing ? [h.thing] : []), ...thingsAt(at_).filter((t) => t !== h.thing)];
  const mark = (id?: string) => () => { scene.overlay = { ...blank(), ...(id ? { lit: { id, ok: true } } : { tiles: [{ at: at_, color: '#ffe9a8' }] }) }; }, bare = !things.some((t) => t.blocks) || isWallAt(at_);
  const out: Subject[] = [...people.map((p) => ({ name: p.name, mark: mark(p.id), entries: () => ordersFor({ tile: at_, person: p, thing: null, x: h.x, y: h.y }, p.id) })), ...things.map((t) => { const n = nameOf(t); return { name: titled(world, t.id, n), mark: mark(t.id), entries: () => ordersFor({ tile: at_, person: null, thing: t, x: h.x, y: h.y }, t.id) }; })];
  if (bare && !(people.length && !things.length && people[0].id === chosen)) out.push({ name: titled(world, `${at_.x},${at_.y}`, placeName(at_)), mark: mark(), entries: () => ordersFor({ tile: at_, person: null, thing: null, x: h.x, y: h.y }, null) });
  // Somebody stands in front of something larger. Both can be meant.
  let n = people.length + things.length; for (const b of h.behind ?? []) {
    const who = 'faction' in b ? b : null, it = who ? null : b as Thing; if (who ? people.includes(who) : things.includes(it!)) continue; const t = { x: b.x, y: b.y };
    out.splice(n++, 0, { name: who ? who.name : titled(world, b.id, nameOf(it!)), mark: mark(b.id), entries: () => ordersFor({ tile: t, person: who, thing: it, x: h.x, y: h.y }, b.id) });
  }
  return out;
}
const isWallAt = (p: Pos) => tileAt(world, p).ground === 'wall';
const placeName = (p: Pos) => { const g = tileAt(world, p); return g.ground === 'wall' ? (houseOf(world, p) ? 'house' : 'wall') : g.ground === 'water' ? 'river' : g.ground === 'ice' ? (g.snow ? 'snow' : 'ice') : g.spill === 'oil' ? 'oil' : g.spill === 'powder' ? 'loose powder' : g.wet ? 'puddle' : g.grass ? 'grass' : g.ground === 'wood' ? 'boards' : 'ground'; };
function ordersFor(h: Hover, id: string | null): Line[] {
  const out: Line[] = [], own = id === chosen, spot = `${h.tile!.x},${h.tile!.y}`, who = chosen, place = !id;
  const add = (label: string, icon: string, group: string, a: Action | null, act?: () => void) => { if (!a) return; const f = foresee(a); out.push({ label, icon, group, price: f.ok ? priceTag(f) : '', no: f.ok ? null : f.reason, act: act ?? (() => order(a)) }); };
  if (place && !isWallAt(h.tile!)) { const m = march(h.tile!), far = !!m?.reason && quiet(); if (m) out.push({ label: 'Walk here', icon: 'walk', group: 'body', price: far ? 'several rounds' : `<b class="st">${m.stamina}</b><b class="co">${m.concentration || ''}</b>`, no: m.reason && !far ? m.reason : null, act: () => (far ? void travel(h.tile!) : void doActions(m.actions)) }); }
  const it = id ? thing(world, id) : undefined;
  if (it && it.mass === 'light') add('Pick up', 'pick', 'hands', { type: 'pick-up', who, item: it.id });
  for (const o of offers()) {
    const g = groupOf(o);
    if (o.now) { if (own && !o.id.startsWith('pick-') || own && o.id === 'pick-down') add(o.label, o.icon, g, o.now); continue; }
    if (!o.mode) continue;
    // Some orders are about a place, not about who or what is in it.
    if (['jump', 'swing', 'vault', 'throw', 'overwatch', 'gust', 'deflect', 'slash'].includes(o.id) ? !place && !(o.id === 'throw' || o.id === 'gust') || own : false) continue;
    const mode_: Mode = { ...o.mode, picked: undefined }, a = mode_.make(h) ?? (o.id === 'hurl' && it ? { type: 'hurl', who, item: it.id, target: spot } as Action : null); if (!a) continue;
    if (o.id === 'nudge' || o.id === 'launch' || o.id === 'gust') add(`${o.label}…`, o.icon, g, a, () => { mode = { ...o.mode!, picked: o.id === 'gust' ? h.tile! : (a as { target: string }).target }; refresh(); });
    else if (o.id === 'hurl') {
      // Whatever was clicked is what flies, if it can. Otherwise it is what gets hit, and the list says by what.
      const loose = it && it.mass === 'light' && it.kind !== 'ball' && !it.hangs ? it : undefined, item = thing(world, (a as { item: string }).item);
      if (!loose) { const q = id ? person(world, id) : undefined; add(item ? `Hurl the ${nameOf(item)} ${id === who ? 'at yourself' : q ? `at ${first(q)}` : id ? 'at it' : 'here'}` : o.label, o.icon, g, a); continue; }
      const f = priceOf(world, { type: 'hurl', who, item: loose.id, target: spot }), beside = [0, 1, 2, 3, 4, 5, 6, 7].map((d) => ({ x: loose.x + [1, 1, 0, -1, -1, -1, 0, 1][d], y: loose.y + [0, 1, 1, 1, 0, -1, -1, -1][d] })).filter((p) => inside(world, p)), no = beside.map((p) => objection(world, { type: 'hurl', who, item: loose.id, target: `${p.x},${p.y}` })), why = no.includes(null) ? null : no[0] ?? 'too far away';
      out.push({ label: `Hurl the ${nameOf(loose)}…`, icon: o.icon, group: g, price: why ? '' : priceTag({ ok: true, price: f } as Forecast), no: why, act: () => { mode = { ...o.mode!, label: `Hurl the ${nameOf(loose)}.`, picked: loose.id }; refresh(); } });
    } else if (o.id === 'handle') { const does = verb(world, me(), id ?? spot); add(does, /^Untie/.test(does) ? 'free' : o.icon, g, a); }
    else if (o.id === 'point-out' && id && person(world, id)?.faction === 'folk') add(`Call ${first(person(world, id))}`, o.icon, g, a);
    else add(o.label, o.icon, g, a);
  }
  const seen = new Set<string>();
  for (const { tool, slot } of inBag(me())) {
    if (slot < 0 || tool.weapon || tool.kind === 'quiver' || tool.kind === 'bandage') continue; const name = toolName(tool); if (seen.has(name)) continue; seen.add(name);
    if (tool.kind === 'whistle' && !own) continue;
    add(`Use ${name}`, iconOf(tool), 'item', { type: 'tool', who, tool: tool.kind, target: tool.kind === 'whistle' ? who : id ?? spot, slot });
  }
  return out;
}

// ---- Input ----

/** Every click gets an answer, also when the answer is no. */
function nope(why: string) { sound.play('deny'); if (hover.tile) pop(/[.!?]$/.test(why) ? why : `${why[0].toUpperCase()}${why.slice(1)}.`, hover.tile); }
function blockedBy(p: Pos): string {
  const t = thingsAt(p).find((q) => q.blocks); if (t) return `the ${nameOf(t)} is in the way`;
  return isWallAt(p) ? `that is a ${placeName(p)}` : tileAt(world, p).ground === 'water' ? 'that is the river' : 'there is no way to get there';
}
/** The list of orders for whatever is at this point of the screen. */
function offer(x: number, y: number) {
  hover = { ...scene.pick(x, y, true), x, y }; const l = mayOrder() ? subjectsAt(hover) : []; if (!l.length) return;
  sound.play('tick'); $('tip').style.display = 'none'; options_.show(x, y, l);
}
function click() {
  if (busy || world.turn !== 'team' || world.status !== 'playing') return;
  if (mode) {
    const a = mode.make(hover);
    if (!a) return nope(asks(mode));
    const twoStep = mode.id === 'nudge' || mode.id === 'gust' || mode.id === 'launch';
    if (twoStep && !mode.picked) {
      const why = objection(world, a); if (why) return nope(why);
      mode.picked = a.type === 'nudge' || a.type === 'launch' ? a.target : (a as { at: Pos }).at;
      look(); return;
    }
    order(a);
    return;
  }
  const h = hover;
  if (h.person?.faction === 'team') return choose(h.person.id);
  // Nobody is attacked by a careless click. For people who are no enemies, that takes an order.
  if (h.person && h.person.condition === 'able' && !hostile(world, me(), h.person)) return offer(h.x, h.y);
  if (h.person && h.person.condition === 'able') { order({ type: 'attack', who: chosen, target: h.person.id }); return; }
  if (h.tile) { const m = march(h.tile); if (m && !m.reason && m.actions.length) void doActions(m.actions); else if (m && quiet()) void travel(h.tile); else if (m) nope(m.reason ?? 'no way there'); else if (!same(me(), h.tile)) nope(blockedBy(h.tile)); }
}
const canvas = $<HTMLCanvasElement>('scene');
const aiming = () => { const m = mode as Mode | null; return !!m?.any && !m.picked; };
const point = (e: MouseEvent) => { hover = { ...scene.pick(e.clientX, e.clientY, aiming()), x: e.clientX, y: e.clientY }; };
let queued = false;
canvas.addEventListener('mousemove', (e) => { if (options_.open) return; point(e); if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; look(); }); } });
canvas.addEventListener('mouseleave', () => { if (options_.open) return; hover = { tile: null, person: null, x: 0, y: 0 }; look(); });
canvas.addEventListener('click', (e) => { if (options_.spent) { options_.spent = false; return; } point(e); click(); });
// The right button puts an order away, or drags the view if it moves.
let pulled = false;
canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); if (pulled) { pulled = false; return; } if (mode) { mode = null; return refresh(); } offer(e.clientX, e.clientY); });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); options_.close(); scene.zoom(e.deltaY < 0 ? 1 : -1, e.clientX, e.clientY); point(e); if (!busy) look(); }, { passive: false });
/** While Shift is held, everything has a name, and whoever is under the pointer shows what they can see. */
const peek = (on: boolean) => { if (scene.names === on) return; scene.names = on; if (!busy) look(); };
addEventListener('keydown', (e) => { if (e.key === 'Shift') peek(true); if (e.key === ' ' && !box.open) { e.preventDefault(); if (world.turn === 'team' && !busy) scene.look(me()); else pace.hurry = true; } if ((e.key === '+' || e.key === '-') && !box.open) scene.zoom(e.key === '+' ? 1 : -1, innerWidth / 2, (innerHeight - 150) / 2); });
addEventListener('keyup', (e) => { if (e.key === 'Shift') peek(false); if (e.key === ' ') pace.hurry = false; }); addEventListener('blur', () => { peek(false); pace.hurry = false; });
let seenBy: { key: string; tiles: Pos[] } | null = null;
function fieldOf(p: Person): Pos[] {
  const key = `${p.id} ${p.x} ${p.y} ${p.low} ${world.round} ${world.turn} ${world.things.length}`;
  if (seenBy?.key === key) return seenBy.tiles;
  const tiles: Pos[] = []; for (let y = Math.max(0, p.y - 24); y <= Math.min(world.height - 1, p.y + 24); y++) for (let x = Math.max(0, p.x - 24); x <= Math.min(world.width - 1, p.x + 24); x++) if (tileAt(world, { x, y }).ground !== 'wall' && seesPlace(world, p, { x, y })) tiles.push({ x, y });
  seenBy = { key, tiles }; return tiles;
}
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || box.open || busy) return;
  const k = e.key.toUpperCase();
  if (options_.open && k !== 'SHIFT') { options_.close(); if (k === 'ESCAPE') return; }
  if (k === 'ESCAPE') { if (bags.isOpen()) return bags.back(); mode = null; refresh(); return; }
  if (k === 'E') { void endTurn(); return; }
  if (k === 'X' && mode?.id === 'deflect') { bend = bend === 'left' ? 'right' : 'left'; refresh(); return; }
  if (bags.isOpen() && /^[0-9]$/.test(k)) { const it = inBag(me())[k === '0' ? 9 : Number(k) - 1]; if (it) { bags.toggle(false); useItem(it.slot); } return; }
  if (k === 'I') { mode = null; bags.toggle(); return; }
  if (/^[1-5]$/.test(k)) { const p = world.people.filter((q) => q.faction === 'team')[Number(k) - 1]; if (p) choose(p.id); return; }
  if (world.turn !== 'team' || world.status !== 'playing') return;
  const o = offers().find((q) => q.key === k);
  if (o) { const c = o.sample && priceOf(world, o.sample); if (!c || c.concentration <= me().concentration) use(o); else { sound.play('deny'); hear([{ id: 'no.strength', a: chosen }]); } }
});
$('end').onclick = () => void endTurn();
$('menu').onclick = () => void menu();

// Moving the view: arrow keys, the edges of the screen, or the middle button.
const held = new Set<string>(); let mouse = { x: innerWidth / 2, y: innerHeight / 2, in: false }, drag: { x: number; y: number } | null = null;
addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow')) { held.add(e.key); e.preventDefault(); } if (e.key === 'Tab' && !box.open) { e.preventDefault(); const l = world.people.filter((p) => p.faction === 'team' && able(p)); const n = l[(l.findIndex((p) => p.id === chosen) + 1) % l.length]; if (n) { choose(n.id); scene.look(n); } } });
addEventListener('keyup', (e) => held.delete(e.key)); addEventListener('blur', () => { held.clear(); mouse.in = false; });
addEventListener('mousemove', (e) => { mouse = { x: e.clientX, y: e.clientY, in: true }; if (drag) { if (Math.abs(drag.x - e.clientX) + Math.abs(drag.y - e.clientY) > 2) pulled = true; scene.pan((drag.x - e.clientX) / scene.scale, (drag.y - e.clientY) / scene.scale); drag = { x: e.clientX, y: e.clientY }; } });
document.addEventListener('mouseleave', () => { mouse.in = false; });
canvas.addEventListener('mousedown', (e) => { pulled = false; if (e.button === 1 || e.button === 2) { drag = { x: e.clientX, y: e.clientY }; e.preventDefault(); } }); addEventListener('mouseup', () => { drag = null; });
let seenFrom = { x: 0, y: 0 };
const posts = new Map<string, HTMLButtonElement>();
(function scroll() {
  const v = 11, m = mouse.in && !box.open && !drag, dx = Number(held.has('ArrowRight') || m && mouse.x >= innerWidth - 3) - Number(held.has('ArrowLeft') || m && mouse.x <= 2), dy = Number(held.has('ArrowDown') || m && mouse.y >= innerHeight - 3) - Number(held.has('ArrowUp') || m && mouse.y <= 2);
  if (dx || dy) { if (options_.open) return void requestAnimationFrame(scroll); scene.pan(dx * v, dy * v); }
  // The view can move under a resting mouse. What it points at changes then.
  if (seenFrom.x !== scene.cam.x || seenFrom.y !== scene.cam.y) { seenFrom = { ...scene.cam }; pin(); if (hover.x || hover.y) { hover = { ...hover, ...scene.pick(hover.x, hover.y, aiming()) }; if (!busy) look(); } }
  signs(); requestAnimationFrame(scroll);
})();
/** A small sign at each way out. One that is out of view waits at the edge of the screen, with an arrow, and a click goes there. */
function signs() {
  const root = $('ways'); const head = $('turn').getBoundingClientRect(), put: { x: number; y: number; w: number }[] = [];
  scene.exits = mission.exits.filter(open_).flatMap((e) => e.tiles);
  for (const e of mission.exits) {
    let b = posts.get(e.name); if (!b) { b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<i></i><span>${esc(e.name)}</span>`; b.title = 'Way out'; b.onclick = () => scene.look(e.at); posts.set(e.name, b); root.append(b); }
    b.hidden = !open_(e); if (b.hidden) continue;
    const c = scene.screen(e.at, 0), w = b.offsetWidth, h = b.offsetHeight, floor = innerHeight - 160 - h - 6;
    const x = c.x - w / 2, y = c.y - h / 2, x1 = Math.max(6, Math.min(innerWidth - w - 6, x)); let y1 = Math.max(6, Math.min(floor, y)); const off = Math.abs(x1 - x) > w / 2 || Math.abs(y1 - y) > h;
    if (off) { if (x1 + w > head.left - 6 && x1 < head.right + 6) y1 = Math.max(y1, head.bottom + 6); for (const q of put) if (x1 < q.x + q.w && x1 + w > q.x && Math.abs(q.y - y1) < h + 3) y1 = q.y + (q.y > innerHeight / 2 ? -h - 3 : h + 3); }
    put.push({ x: x1, y: y1, w }); b.classList.toggle('off', off); b.style.left = `${Math.round(x1)}px`; b.style.top = `${Math.round(y1)}px`; b.style.setProperty('--turn', `${Math.round(Math.atan2(c.y - y1 - h / 2, c.x - x1 - w / 2) * 180 / Math.PI)}deg`);
  }
}
/** An arrow of the time: small, golden, with a hard edge. */
document.documentElement.style.cursor = (() => { const c = document.createElement('canvas'); c.width = 22; c.height = 26; const g = c.getContext('2d')!; const p = new Path2D('M2 2 L2 19 L7 15 L10 23 L14 21 L11 13.5 L17 13 Z'); g.fillStyle = '#d8b868'; g.fill(p); g.strokeStyle = '#1a120a'; g.lineWidth = 2; g.stroke(p); g.strokeStyle = '#fff0b8'; g.lineWidth = 1; g.beginPath(); g.moveTo(4, 6); g.lineTo(4, 15); g.stroke(); return `url(${c.toDataURL()}) 2 2, default`; })();

/** Each place has a painting above its text. */
const painting = () => `<img class="place" src="${packed(`place-${mission.id}.png`)}" width="600" height="150" alt="">`;
const briefing = () => ask(`${painting()}<h2>${mission.title}</h2><p class="when">${esc(mission.when)}</p><div class="tale">${mission.briefing}</div><h3>What you have to do</h3>${tasks(mission.goals(world))}<p class="ways">${[...mission.facts, mission.exits.length > 1 ? `Ways out: ${list(mission.exits.map((e) => e.name.toLowerCase()))}. They are marked on the map.` : mission.exits.length ? 'The place is marked on the map.' : ''].filter(Boolean).map(esc).join('<br>')}</p>`, ['Start']);
const controls = () => ask(`<h2>Controls</h2><table>
<tr><td>Left click</td><td>select, walk, attack</td></tr><tr><td>Right click</td><td>all orders for whatever is there. Cancels an order that waits for a target, as Esc does</td></tr>
<tr><td>Letter keys</td><td>orders, as shown on the buttons</td></tr><tr><td>1 to 5, Tab</td><td>select a companion</td></tr><tr><td>Space</td><td>centre the view. Hold it to speed up the turns of others</td></tr>
<tr><td>I</td><td>inventory. With it open, 1 to 0 use an item</td></tr><tr><td>X</td><td>switch weapon</td></tr><tr><td>Hold Shift</td><td>show names, and the field of view of the person you point at</td></tr>
<tr><td>Arrow keys, screen edge</td><td>move the view. Dragging with the right button works too</td></tr><tr><td>Mouse wheel, + and −</td><td>zoom</td></tr><tr><td>E</td><td>end turn</td></tr></table>
<p>Red is health, yellow is stamina, blue is concentration. Costs use the same colours, with stamina first. Unspent points carry over.</p>
<p>The outline on the ground shows how far someone can walk this turn. You can try any order on anything.</p>`, ['Close']);
async function menu() { if (box.open) return; const n = await ask(`<h2>${mission.title}</h2>`, ['Continue', 'Briefing', 'Controls', 'Settings', 'Restart', 'Back to camp']); if (n === 1) await briefing(); if (n === 2) await controls(); if (n === 3) await options(ask, sound, () => { wear(); faces.forEach((f) => { delete f.dataset.face; }); refresh(); }, () => balloons.clear()); if (n === 4) restart(); if (n === 5) toCamp(); }
/** Every place is painted once, so going somewhere else starts the page again. */
function toCamp() { const u = new URL(location.href); u.searchParams.set('map', 'camp'); u.searchParams.set('for', mission.id); if (wanted) u.searchParams.set('team', write(wanted)); u.searchParams.delete('seed'); location.href = u.href; }

function restart(same_?: number) {
  run++; clearTimeout(praised); praised = 0; acts = []; since = 1; $('news').hidden = true; reached.clear(); busy = false; ended = false; alarm = null; mode = null; if (bags.isOpen()) bags.toggle(false);
  seed = same_ ?? (Number(params.get('seed')) || Math.floor(Math.random() * 1e6)); dice = chance(seed);
  const start = beginTurn(mission.make(party), 'team', dice);
  world = start.world; chosen = (person(world, mission.first) ?? world.people.find((p) => p.faction === 'team'))!.id; scene.reset(world); music.play(moodOf(world, null)); scene.traces = []; hover = { tile: null, person: null, x: 0, y: 0 }; $('log').innerHTML = '';
  balloons.clear(); talk = chatter(); heading('Round 1');
  log(mission.opening, 'heard'); scene.look(me(), true);
  refresh();
}
restart();
// The tutorial can begin at a later step.
if (mission.lessons && params.has('step')) { const n = Math.min(mission.lessons.length, Number(params.get('step')) || 1) - 1; for (const l of mission.lessons.slice(0, n)) l.skip?.(world); world.lesson = n; refresh(); }
/** The first word belongs to them. */
const greet = () => setTimeout(() => hear([{ id: `start.${mission.id}` }]), 700);
if (!params.has('fast') && !params.has('nohelp')) void briefing().then(greet); else greet();
performance.mark('ready');
// For trying things out from the browser console.
Object.assign(window, { yard: { get world() { return world; }, set world(w: World) { world = w; scene.reset(w); refresh(); }, get busy() { return busy; }, commit: (a: Action) => doActions([a]), endTurn, scene, sound, balloons, hear, forecast: (a: Action) => forecast(world, a), objection: (a: Action) => objection(world, a), seed: () => seed } });
