// The inventory: one row for each of the company, the hands first and then the bag, and below them whatever lies within reach.
// Things are dragged from place to place, or chosen with a click and then moved with a second one. It says how things look, and what an order costs.
import { MANNER, USES } from '../rules/verbs.ts';
import type { Action, Person, Thing, Tool, World } from '../rules/types.ts';
import { TOSS, WEAPONS } from '../rules/data.ts';
import { objection, priceOf } from '../rules/actions.ts';
import { able, flat, person, thing } from '../rules/world.ts';
import { nameOf, toolName } from '../rules/react.ts';
import { ITEMS, SLOTS } from '../maps/company.ts';

type Paint = (c: HTMLCanvasElement, name: string, w: number, h: number) => void;
export type Host = { world(): World; me(): Person; /** Whether the player may give orders now. */ ready(): boolean; choose(id: string): void; run(a: Action): void; useItem(slot: number): void; paint: Paint; face(p: Person): string; closed(): void };
/** Where something is: in somebody's bag, in the hand that fights (-1), in the other one (-2), or on the ground. */
type Place = { who: string; slot: number } | { ground: string };
const HAND = -1, OTHER = -2;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const big = (s: string) => s[0].toUpperCase() + s.slice(1), first = (p: Person) => p.name.split(' ')[0];
const CONTENTS: Record<string, string> = { water: 'Mostly clear.', powder: 'Black powder.', brew: 'Brown sludge from a tanning vat.', beer: 'Half-brewed beer.' };
const LONG: Record<string, string> = { pike: 'Three times as long as a sword.', arquebus: 'A heavy gun with a glowing match.' };
export const iconOf = (t: { kind: string; holds?: string }) => (t.kind === 'bottle' ? t.holds ?? 'bottle' : t.kind === 'pike' ? 'pike' : t.kind);

/** How a thing looks, and how it works by itself. Never what it might be combined with. */
function look(t: Tool): string {
  const id = t.kind === 'bottle' ? t.holds ?? 'bottle' : t.kind, w = t.weapon, k = w && WEAPONS[w.kind];
  const text = (ITEMS as Record<string, { look: string }>)[id]?.look ?? CONTENTS[id] ?? LONG[id] ?? '';
  return `${text}${k ? ` ${k.hit} damage${k.tires ? ` and ${k.tires} less stamina` : ''}, range ${k.range}${k.shot ? w.jammed ? ', jammed' : w.unloaded ? ', not loaded' : ', loaded' : ''}. ${MANNER[w.kind]}` : ` ${USES[t.kind] ?? ''}`}`;
}

export function inventory(host: Host) {
  const root = document.getElementById('bag')!; let open = false, held: Place | null = null, over: Place | { who: string } | null = null, note = '';
  let drag: { from: Place; x: number; y: number; ghost: HTMLCanvasElement | null } | null = null;
  const w = () => host.world(), team = () => w().people.filter((p) => p.faction === 'team' && p.condition !== 'dead');
  const same = (a: Place | null, b: Place | null) => JSON.stringify(a) === JSON.stringify(b);
  /** The thing in a place, as something that could be in a bag. */
  function at(p: Place | null): Tool | null {
    if (!p) return null;
    if ('ground' in p) { const t = thing(w(), p.ground); return t ? asTool(t) : null; }
    const q = person(w(), p.who); if (!q) return null;
    if (p.slot === HAND) return q.weapon && q.weapon.kind !== 'fists' ? { kind: q.weapon.kind as Tool['kind'], weapon: q.weapon } : null;
    if (p.slot === OTHER) { const t = q.holding ? thing(w(), q.holding) : undefined; return t ? asTool(t) : null; }
    return q.tools[p.slot] ?? null;
  }
  const asTool = (t: Thing): Tool => (t.kind === 'tool' && t.loot ? t.loot : t.kind === 'weapon' && t.weapon ? { kind: t.weapon.kind as Tool['kind'], weapon: t.weapon } : t.kind === 'line' ? { kind: 'rope' } : { kind: t.kind as Tool['kind'] });
  const called = (p: Place, t: Tool) => { const o = 'ground' in p ? thing(w(), p.ground) : p.slot === OTHER ? thing(w(), person(w(), p.who)!.holding ?? '') : undefined; return o ? `${o.fuse ? 'burning ' : ''}${nameOf(o)}` : t.weapon ? WEAPONS[t.weapon.kind].label : toolName(t); };
  /** What the chosen person could pick up without taking a step. */
  const near = (): Thing[] => { const p = host.me(); return w().things.filter((t) => t.mass === 'light' && !t.holder && !t.hangs && flat(t, p) <= 1 && Math.abs(t.x - p.x) <= 1); };

  /** The order that brings a thing from one place to another. A text says why there is none. */
  function move(from: Place, to: Place | { who: string } | 'ground'): Action | string {
    if ('ground' in from) return to === 'ground' || 'ground' in to ? 'already on the ground' : { type: 'pick-up', who: to.who, item: from.ground };
    const { who, slot } = from;
    if (to === 'ground' || 'ground' in to) return slot === OTHER ? { type: 'drop', who } : { type: 'leave', who, slot };
    const aim = 'slot' in to ? to.slot : null, theirs = aim !== null && at(to as Place) ? aim : null;
    if (to.who === who) {
      if (slot >= 0) return aim === HAND || aim === OTHER ? { type: 'take-out', who, slot } : '';
      return aim === null || aim >= 0 ? theirs !== null && slot === HAND && person(w(), who)!.tools[theirs]?.weapon ? { type: 'take-out', who, slot: theirs } : { type: 'stow', who, ...(slot === HAND ? { weapon: true } : {}) } : '';
    }
    if (slot === OTHER) return 'put it in the bag first';
    if (theirs === OTHER) return `${first(person(w(), to.who)!)} is holding something`;
    // Whoever is down cannot act. Then the other one does it.
    if (!able(person(w(), who))) return { type: 'swap', who: to.who, slot: theirs, target: who, theirs: slot };
    return theirs === null ? { type: 'give', who, slot, target: to.who } : { type: 'swap', who, slot, target: to.who, theirs };
  }
  function why(a: Action | string): string | null {
    if (typeof a === 'string') return a;
    const no = objection(w(), a); return no && `${first(person(w(), a.who)!)}: ${no}`;
  }
  const cost = (a: Action, short = false) => { const c = priceOf(w(), a), one = (n: number, cls: string, word: string) => (n ? `<b class="${cls}">${n}${short ? '' : ` ${word}`}</b>` : ''); return [one(c.concentration, 'co', 'concentration'), one(c.stamina, 'st', 'stamina')].filter(Boolean).join(short ? ' ' : ', ') || 'nothing'; };
  function go(from: Place, to: Place | { who: string } | 'ground') {
    const a = move(from, to), no = why(a); held = null;
    if (no !== null || typeof a === 'string') { note = no ? `<p class="no">${esc(big(no))}.</p>` : ''; draw(); return; }
    note = ''; host.run(a);
  }

  // ---- Drawing ----
  function cell(place: Place, extra = ''): HTMLButtonElement {
    const t = at(place), b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; b.className = `order item ${extra}`; b.dataset.place = JSON.stringify(place);
    host.paint(c, `icon-${t ? iconOf(t) : 'empty'}`, 40, 40); b.append(c); b.setAttribute('aria-label', t ? big(called(place, t)) : 'Empty slot'); b.setAttribute('aria-pressed', String(!!t && same(held, place)));
    if (t?.weapon && (t.weapon.unloaded || t.weapon.jammed)) { const u = document.createElement('u'); u.textContent = t.weapon.jammed ? '×' : '○'; u.className = 'flaw'; b.append(u); }
    if (t) b.classList.add('full');
    return b;
  }
  function draw() {
    root.hidden = !open || !host.ready(); if (root.hidden) return;
    if (held && !at(held)) held = null;
    const me = host.me(), anchor = held && 'who' in held ? person(w(), held.who)! : me;
    root.innerHTML = '<header><h3>Inventory</h3><button type="button" class="shut" aria-label="Close">×</button></header>'; root.querySelector<HTMLButtonElement>('.shut')!.onclick = () => toggle(false);
    const head = document.createElement('div'); head.className = 'row titles'; head.innerHTML = '<span></span><span>Hands</span><span>Bag</span>'; root.append(head);
    for (const p of team()) {
      const row = document.createElement('div'), far = flat(p, anchor), out = p !== anchor && far > (able(p) && able(anchor) ? TOSS : 1); row.className = `row${p === me ? ' me' : ''}${out ? ' far' : ''}`; row.dataset.who = p.id;
      const who = document.createElement('button'), f = document.createElement('canvas'), used = p.tools.length + (p.weapon && p.weapon.kind !== 'fists' ? 1 : 0); who.type = 'button'; who.className = 'who'; host.paint(f, host.face(p), 60, 80);
      who.innerHTML = `<b>${esc(first(p))}</b><span>${p === anchor ? `${used} of ${SLOTS}` : out ? `${far} tiles away` : `${used} of ${SLOTS}`}</span><i><b class="st">${p.stamina}</b> <b class="co">${p.concentration}</b></i>`; who.prepend(f); who.title = `Stamina ${p.stamina}, concentration ${p.concentration}`; who.disabled = !able(p); who.onclick = () => { held = null; note = ''; host.choose(p.id); };
      const hands = document.createElement('div'), bag = document.createElement('div'); hands.className = 'cells'; bag.className = 'cells';
      hands.append(cell({ who: p.id, slot: HAND }, 'inhand'), cell({ who: p.id, slot: OTHER }));
      for (let n = 0; n < Math.max(p.tools.length, SLOTS - (used - p.tools.length)); n++) { const b = cell({ who: p.id, slot: n }); if (p === me) { const k = document.createElement('u'), i = n + (used - p.tools.length); k.textContent = i === 9 ? '0' : String(i + 1); if (at({ who: p.id, slot: n })) b.append(k); } bag.append(b); }
      row.append(who, hands, bag); root.append(row);
    }
    const ground = document.createElement('div'), things = document.createElement('div'); ground.className = 'row ground'; ground.dataset.ground = '1'; things.className = 'cells'; ground.innerHTML = `<span class="who">On the ground</span>`;
    const l = near(); for (const t of l.slice(0, 12)) things.append(cell({ ground: t.id })); if (!l.length) things.innerHTML = '<em>Nothing here</em>'; ground.append(things); root.append(ground);
    const foot = document.createElement('footer'); foot.innerHTML = '<div class="about"></div><div class="ways"></div>'; root.append(foot); tell(held); ways();
  }
  /** What the line at the bottom says. */
  function tell(p: Place | null) {
    const box = root.querySelector('.about'); if (!box) return; const t = at(p);
    box.innerHTML = t && p ? `<em>${esc(big(called(p, t)))}</em><p>${esc(look(t))}</p>` : note || '<p class="quiet">Drag to move. Right click: take in hand or put away. Double click: use.</p>';
  }
  function ways() {
    const box = root.querySelector('.ways'); if (!box) return; box.innerHTML = ''; const p = held, t = at(p); if (!p || !t) return;
    const put = (label: string, a: Action | null, f: () => void) => { const b = document.createElement('button'), no = a && objection(w(), a); b.type = 'button'; b.innerHTML = `${label}${a ? ` <small>${cost(a, true)}</small>` : ''}`; b.disabled = !!no; if (no) b.title = big(no); b.onclick = f; box.append(b); };
    if ('ground' in p) return put('Pick up', { type: 'pick-up', who: host.me().id, item: p.ground }, () => go(p, { who: host.me().id }));
    if (!able(person(w(), p.who))) return;
    if (p.slot !== OTHER && !(t.weapon && !(t.kind in ITEMS))) put('Use', { type: 'tool', who: p.who, tool: t.kind, target: p.who }, () => { host.choose(p.who); toggle(false); host.useItem(p.slot); });
    const inHand = p.slot >= 0 ? move(p, { who: p.who, slot: HAND }) : move(p, { who: p.who }); if (typeof inHand !== 'string') put(p.slot >= 0 ? t.weapon ? 'Equip' : 'Hold' : 'Put in bag', inHand, () => { held = null; host.run(inHand); });
    const down = move(p, 'ground') as Action; put('Drop', down, () => go(p, 'ground'));
  }

  // ---- The mouse ----
  const placeOf = (e: Element | null): Place | { who: string } | 'ground' | null => { const c = e?.closest<HTMLElement>('[data-place]'); if (c) return JSON.parse(c.dataset.place!) as Place; const r = e?.closest<HTMLElement>('.row'); return !r || !root.contains(r) ? null : r.dataset.ground ? 'ground' : r.dataset.who ? { who: r.dataset.who } : null; };
  /** While something is on its way, every place shows whether it could go there. */
  function light(from: Place | null) {
    for (const c of root.querySelectorAll<HTMLElement>('[data-place], .ground')) { const to = c.dataset.place ? JSON.parse(c.dataset.place) as Place : 'ground' as const, a = from && !(to !== 'ground' && same(from, to)) ? move(from, to) : ''; c.classList.toggle('fits', !!from && a !== '' && why(a) === null); }
    root.classList.toggle('moving', !!from);
  }
  root.addEventListener('pointerdown', (e) => { if (e.button) return; const p = placeOf(e.target as Element); if (p && p !== 'ground' && ('ground' in p || 'slot' in p) && at(p)) drag = { from: p, x: e.clientX, y: e.clientY, ghost: null }; });
  addEventListener('pointermove', (e) => {
    if (!drag) { if (open && root.contains(e.target as Node)) { const p = placeOf(e.target as Element), q = p && p !== 'ground' && ('ground' in p || 'slot' in p) ? p : null; if (!same(over as Place, q)) { over = q; if (held && q && !same(held, q)) { const a = move(held, q), no = why(a); const box = root.querySelector('.about'); if (box && a !== '') box.innerHTML = no !== null || typeof a === 'string' ? `<p class="no">${esc(big(no ?? ''))}.</p>` : `<em>${{ swap: 'Swap', give: 'Give', 'take-out': 'Take in hand', stow: 'Put in bag', 'pick-up': 'Pick up', leave: 'Drop', drop: 'Drop' }[a.type as string] ?? ''}</em><p>Costs ${esc(first(person(w(), a.who)!))} ${cost(a)}.</p>`; } else tell(q ?? held); } } return; }
    if (!drag.ghost) { if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 5) return; const g = document.createElement('canvas'); g.className = 'ghost'; host.paint(g, `icon-${iconOf(at(drag.from)!)}`, 40, 40); document.body.append(g); drag.ghost = g; light(drag.from); tell(drag.from); }
    drag.ghost.style.left = `${e.clientX - 20}px`; drag.ghost.style.top = `${e.clientY - 20}px`;
    const to = placeOf(document.elementFromPoint(e.clientX, e.clientY)), a = to ? move(drag.from, to) : '', no = a === '' ? null : why(a), box = root.querySelector('.about');
    if (box) { if (a && typeof a !== 'string' && no === null) box.innerHTML = `<em>${esc(big(called(drag.from, at(drag.from)!)))}</em><p>Costs ${esc(first(person(w(), a.who)!))} ${cost(a)}.</p>`; else if (no) box.innerHTML = `<p class="no">${esc(big(no))}.</p>`; else tell(drag.from); }
  });
  addEventListener('pointerup', (e) => {
    if (!drag) return; const d = drag; drag = null;
    if (d.ghost) { d.ghost.remove(); light(null); const to = placeOf(document.elementFromPoint(e.clientX, e.clientY)); if (to && !(typeof to === 'object' && same(to as Place, d.from))) go(d.from, to); else draw(); return; }
    // A click: the first one chooses, the second one moves.
    if (held && !same(held, d.from)) return go(held, d.from);
    held = same(held, d.from) ? null : d.from; note = ''; draw(); light(held);
  });
  root.addEventListener('click', (e) => { const p = placeOf(e.target as Element); if (held && p && (e.target as Element).closest('.who') === null && (p === 'ground' || !('ground' in p) && !('slot' in p && at(p as Place)))) go(held, p); });
  root.addEventListener('dblclick', (e) => { const p = placeOf(e.target as Element); if (p && p !== 'ground' && 'slot' in p && p.slot !== OTHER && at(p) && able(person(w(), p.who))) { host.choose(p.who); toggle(false); host.useItem(p.slot); } });
  root.addEventListener('contextmenu', (e) => { e.preventDefault(); const p = placeOf(e.target as Element); if (!p || p === 'ground' || !('ground' in p || 'slot' in p) || !at(p)) { held = null; note = ''; return draw(); } if ('ground' in p) return go(p, { who: host.me().id }); go(p, p.slot >= 0 ? { who: p.who, slot: HAND } : { who: p.who }); });

  function toggle(on = !open) { open = on; held = null; note = ''; if (drag?.ghost) drag.ghost.remove(); drag = null; draw(); host.closed(); }
  return { draw, toggle, isOpen: () => open, /** Steps back: first out of a choice, then out of the screen. */ back: () => { if (held) { held = null; draw(); light(null); } else toggle(false); } };
}
