// What people say: it has to fit, and it must never touch the game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Action, World } from '../src/rules/types.ts';
import { makeThing } from '../src/rules/world.ts';
import { resolve } from '../src/rules/actions.ts';
import { titled } from '../src/rules/tinker.ts';
import { LINES } from '../src/talk/lines.ts';
import { moods, notice, refusal, Talk } from '../src/talk/talk.ts';
import { soundOf } from '../src/sound/events.ts';
import { build, SOUNDS } from '../src/sound/synth.ts';
import { field, fixed, put, ready } from './helpers.ts';

const ALL = Object.entries(LINES).flatMap(([id, e]) => Object.entries(e).flatMap(([role, by]) => Object.entries(by).flatMap(([who, l]) => l.map((text) => ({ id, role, who, text })))));
const rich = { stamina: 500, concentration: 500 };
function yard() { const w = field(); put(w, 'nela', 5, 4, { name: 'Nela Venn', physical: 3, mental: 4, kinetic: 4, set: rich, skills: ['goad', 'coordinate', 'spark', 'tamper'] }).tools.push({ kind: 'bandage' }); put(w, 'orel', 6, 4, { name: 'Orel Kast' }); return w; }
/** Always willing to talk. */
const eager = () => new Talk(() => .0001);
function after(w: World, a: Action) { ready(w); const r = resolve(w, a, fixed()); assert.ok(r.ok, r.ok ? '' : r.reason); return { cues: notice(w, r.world, r.record, a), world: r.world }; }

test('every line is short, complete and spoken by somebody who exists', () => {
  assert.ok(ALL.length > 500, String(ALL.length));
  for (const { id, text } of ALL) {
    for (const [i, part] of text.split(' | ').entries()) {
      if (i) assert.match(part, /^(bela|nela|orel|iva|marin|\{A\}): ./, `${id}: ${text}`);
      assert.ok(part.length <= 75, `${id}: ${part}`);
    }
    for (const [, k] of text.matchAll(/\{(\w+)\}/g)) assert.ok(['A', 'V', 'thing', 'n', 'role', 'full', 'he', 'He', 'him', 'his', 'His', 'sir', 'lad'].includes(k), `${id}: ${k}`);
    assert.doesNotMatch(text, /\*|\bshould have\b.*\byou\b|\byou should\b|\btry (using|to)\b|\buse the\b/i, `${id}: ${text}`);
  }
});
test('every topic has a trigger, and every trigger has lines', () => {
  const code = readFileSync(new URL('../src/talk/talk.ts', import.meta.url), 'utf8') + readFileSync(new URL('../src/view/main.ts', import.meta.url), 'utf8'), chances = code.indexOf('const CHANCE'), body = code.slice(0, chances) + code.slice(code.indexOf('const EARS'));
  for (const id of Object.keys(LINES)) assert.ok(body.includes(`'${id}'`) || id.startsWith('start.'), `${id} never happens`);
  for (const [, id] of code.matchAll(/(?:id: |cue\(\d+, |add\(\d+, \{ id: |return )'((?:silly|no|item|self|near|weather|foe|folk)\.?\w*)'/g)) assert.ok(LINES[id], `${id} has no lines`);
});
test('a provoked friend answers in kind', () => {
  const w = yard(), r = after(w, { type: 'goad', who: 'nela', target: 'orel' }), said = eager().hear(r.world, r.cues, 0);
  assert.equal(said[0].who, 'orel'); assert.match(said[0].text, /uck off/);
});
test('whoever insults the friend who has just bandaged them hears about it', () => {
  const w = yard(), t = eager(); w.people[1].health = 40; w.people[1].skills = ['goad']; const b = after(w, { type: 'tend', who: 'nela', target: 'orel' }); t.hear(b.world, b.cues, 0);
  const r = after(b.world, { type: 'goad', who: 'orel', target: 'nela' }); assert.equal(t.hear(r.world, r.cues, 1000)[0].text, 'Fuck off. I can take it off again.');
  const late = after(b.world, { type: 'goad', who: 'orel', target: 'nela' }); assert.equal(t.hear(late.world, late.cues, 999000)[0].text, 'Fuck off.');
});
test('a bandage across a crate does not survive the crate being opened', () => {
  const w = yard(), box = makeThing(w, 'crate', { x: 5, y: 5 }, { count: 1 }).id, r = after(w, { type: 'tend', who: 'nela', target: box }), o = after(r.world, { type: 'handle', who: 'orel', target: box });
  assert.equal(o.cues[0].id, 'ripped'); assert.equal(titled(o.world, box, 'stack of crates'), 'Badly bandaged stack of crates');
  assert.equal(titled(after(o.world, { type: 'tend', who: 'nela', target: box }).world, box, 'stack of crates'), 'Bandaged stack of crates');
});
test('hitting a friend is noticed, and it is not praised', () => {
  const w = yard(), r = after(w, { type: 'attack', who: 'nela', target: 'orel' }); assert.equal(r.cues[0].id, 'oops');
});
test('hitting an enemy is another topic', () => {
  const w = yard(); put(w, 'foe', 4, 4, { name: 'Lev Arno', faction: 'blue' }); const r = after(w, { type: 'attack', who: 'nela', target: 'foe' });
  assert.ok(['hit', 'bigHit'].includes(r.cues[0].id), r.cues[0].id); assert.ok(!r.cues.some((c) => c.id.startsWith('silly')));
});
test('bandaging crates is silly, bandaging a friend is not', () => {
  const w = yard(), box = makeThing(w, 'crate', { x: 5, y: 5 }), r = after(w, { type: 'tend', who: 'nela', target: box.id }); assert.equal(r.cues[0]?.id, 'silly.tend'); assert.match(r.cues[0].thing!, /crate/);
  const v = yard(); v.people[1].health = 40; assert.equal(after(v, { type: 'tend', who: 'nela', target: 'orel' }).cues[0].id, 'tended');
});
test('the third pointless order in a row is a topic of its own', () => {
  let w = yard(); const box = makeThing(w, 'crate', { x: 5, y: 5 }), t = eager(), ids: string[] = [];
  for (let i = 0; i < 3; i++) { const r = after(w, { type: 'goad', who: 'nela', target: box.id }); t.hear(r.world, r.cues, i * 1e5); ids.push(r.cues[0].id); w = r.world; }
  assert.deepEqual(ids, ['silly.goad', 'silly.goad', 'sillyAgain']);
});
test('walking is nothing to talk about', () => {
  const w = yard(); assert.deepEqual(after(w, { type: 'walk', who: 'nela', path: [{ x: 5, y: 3 }] }).cues, []);
});
test('nobody speaks who is down, and nobody answers from the other end of the map', () => {
  const w = yard(); w.people[1].condition = 'down'; const t = eager();
  for (let i = 0; i < 200; i++) for (const s of t.hear(w, [{ id: 'banter' }], i * 1e5)) assert.equal(s.who, 'nela');
  const far = yard(); far.people[1].x = 25; for (let i = 0; i < 100; i++) for (const [k, s] of eager().hear(far, [{ id: 'banter' }], i * 1e5).entries()) if (k) assert.equal(s.who, 'nela');
});
test('a line only comes back when all the others have been heard', () => {
  const w = yard(); w.people.pop(); let s = 1; const t = new Talk(() => (s = s * 16807 % 2147483647) / 2147483647), heard: string[] = [], n = LINES.banter.o!.nela!.length;
  for (let i = 0; heard.length < n; i++) { const l = t.hear(w, [{ id: 'banter' }], i * 1e5); if (l.length) heard.push(l[0].text); }
  assert.equal(new Set(heard).size, n);
});
test('looking does not change anything', () => {
  const w = yard(); const a: Action = { type: 'attack', who: 'nela', target: 'orel' }, r = resolve(ready(w), a, fixed()); assert.ok(r.ok);
  const one = JSON.stringify([w, r]); const c = notice(w, r.world, r.record, a); eager().hear(r.world, c, 0); moods(r.world); assert.equal(JSON.stringify([w, r]), one);
});
test('every refusal has a topic', () => { for (const s of ['too far away', 'cannot see it', 'needs 40 concentration, has 5', 'hands are full', 'something is in the way', 'whatever']) assert.ok(LINES[refusal(s)], s); });
test('sounds fit what has happened, not the names of things', () => {
  const w = field(), of = (text: string, more = {}) => soundOf({ t: 'note', text, ...more }, w)?.name ?? null;
  assert.equal(of("Something in Bela Serrat's bag breaks."), 'glass'); assert.equal(of("Marin Sova's bag honks twice."), 'honk'); assert.equal(of('Nela insults the gate.'), null); assert.equal(of('Iva explains the plan to the crowbar.'), null);
  assert.equal(of('Nela bandages the gate.'), 'tear'); assert.equal(soundOf({ t: 'shot', kind: 'arquebus' }, w)?.name, 'gun'); assert.equal(soundOf({ t: 'harm', n: 0, text: 'armour stops it' }, w)?.name, 'clang');
});
test('every sound can be made: not silent, not too loud, and without a click at the end', () => {
  for (const [name, s] of Object.entries(SOUNDS)) for (let v = 0; v < (s.versions ?? 1); v++) { const x = build(name, v); let peak = 0; for (const y of x) { assert.ok(Number.isFinite(y), name); peak = Math.max(peak, Math.abs(y)); } assert.ok(peak > .1 && peak <= 1, `${name} ${peak}`); if (!s.loop) assert.ok(Math.abs(x.at(-1)!) < .02, name); }
});
test('nobody chats about soup while a friend is dying', () => {
  const w = yard(), t = eager(); t.hear(w, [{ id: 'dead', v: 'orel' }], 0); assert.deepEqual(t.idle(w, 5000), []); assert.ok(t.idle(w, 200000).length > 0);
});
