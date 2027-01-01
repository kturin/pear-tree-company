// The camp: who comes along, and what is in their bags. It looks like the rest of the game, because it is a place in it.
import type { ItemId, MissionId, WeaponKind } from '../rules/types.ts';
import { WEAPONS } from '../rules/data.ts';
import { MANNER, USES } from '../rules/verbs.ts';
import { ABOUT, COMPANY, HABIT, itemOf, handOf, ITEMS, type Party, SLOTS, WEAPON_ITEMS, withNamed, write } from '../maps/company.ts';
import { camp } from '../maps/camp.ts';
import { MISSIONS } from '../maps/index.ts';
import type { Assets } from './assets.ts';
import type { Scene } from './scene.ts';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
type Paint = (c: HTMLCanvasElement, name: string, w: number, h: number) => void;
const MEMORY = 'pear-tree-company';
type Memory = { place: MissionId; going: string[]; kits: Record<string, ItemId[]> };

/** How something works by itself, beside the thing: what it does to somebody, what is special about it, and what it lets one do. */
function card(b: HTMLElement, k: ItemId) {
  const t = $('tip'), r = b.getBoundingClientRect(), w = WEAPON_ITEMS.includes(k) ? WEAPONS[k as WeaponKind] : undefined;
  t.innerHTML = `<h4>${esc(ITEMS[k].label)}</h4>${w ? `<p>${w.hit} damage${w.tires ? ` and ${w.tires} less stamina` : ''}, range ${w.range}</p>` : ''}<p class="works">${esc(w ? MANNER[k as WeaponKind] : USES[itemOf(k).kind] ?? '')}</p>`;
  // Beside the whole shelf, or above the bag, so that it hides none of the other things.
  t.style.display = 'block'; const shelf = b.closest('#shelf')?.getBoundingClientRect(), left = shelf ? shelf.left - t.offsetWidth - 8 : r.left;
  t.style.left = `${Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, left))}px`; t.style.top = `${Math.max(8, Math.min(innerHeight - t.offsetHeight - 8, shelf ? r.top - 4 : r.top - t.offsetHeight - 14))}px`;
}

export function runCamp(scene: Scene, _assets: Assets, paint: Paint, first: { party?: Party; place?: string }) {
  const places = Object.values(MISSIONS).filter((m) => m.id !== 'camp');
  const state: Memory = { place: 'weigh', going: ['bela', 'nela', 'orel'], kits: structuredClone(HABIT) };
  try { const old = JSON.parse(localStorage.getItem(MEMORY) ?? 'null') as Memory | null; if (old?.kits && Array.isArray(old.going)) { for (const c of COMPANY) if (Array.isArray(old.kits[c.id])) state.kits[c.id] = old.kits[c.id].map((k) => ((k as string) === 'blade' ? 'sabre' : k)).filter((k) => k in ITEMS).slice(0, SLOTS); state.going = old.going.filter((g) => COMPANY.some((c) => c.id === g)); state.place = old.place in MISSIONS ? old.place : 'yard'; } } catch { /* A camp without a memory is still a camp. */ }
  if (first.party) { state.going = first.party.map((m) => m.id); for (const m of first.party) state.kits[m.id] = [...m.kit]; }
  if (first.place && first.place in MISSIONS && first.place !== 'camp') state.place = first.place as MissionId;
  let who = state.going[0] ?? 'bela';
  const place = () => MISSIONS[state.place], cast = () => place().cast, named = () => place().named ?? [], goers = () => withNamed(state.going, named()), party = (): Party => goers().map((id) => ({ id, kit: state.kits[id] }));
  const left = (k: ItemId) => ITEMS[k].stock - COMPANY.reduce((n, c) => n + state.kits[c.id].filter((o) => o === k).length, 0);
  const wrong = () => { if (cast()) return ''; const { min, max } = place().team, n = goers().length; return n < min ? `Recommended: at least ${min} people.` : n > max ? `Recommended: ${max} people at most.` : ''; };
  /** Some things came later than some jobs. */
  const later = () => { const l = (place().lacks ?? []).filter((k) => goers().some((id) => state.kits[id].includes(k))); return l.length ? `The ${l.map((k) => ITEMS[k].label.toLowerCase()).join(' and the ')} is not available: the company found it on this mission.` : ''; };
  const size = ({ min, max }: { min: number; max: number }) => (min === max ? `exactly ${min}` : `${min} to ${max}`);
  const say = (title: string, text: string) => { $('status').innerHTML = `<em>${esc(title)}</em><br>${esc(text)}`; };

  document.body.classList.add('camp');
  const shelf = document.createElement('section'); shelf.id = 'shelf'; shelf.setAttribute('aria-label', 'Storage'); document.body.append(shelf);
  const where = document.createElement('section'); where.id = 'where'; where.setAttribute('aria-label', 'Missions'); document.body.append(where);
  $('end').textContent = 'Set out'; $('end').title = 'Set out (Enter)';
  $('map').style.display = 'none';

  const nameOf = (id: string) => COMPANY.find((c) => c.id === id)!.name;
  /** Somebody comes along, or stays by the fire. */
  const toggle = (id: string) => { who = id; if (named().includes(id)) { draw(); return say(`${nameOf(id)} has to come along`, 'They have a part in this story.'); } if (state.going.includes(id)) state.going = state.going.filter((g) => g !== id); else state.going = COMPANY.map((c) => c.id).filter((c) => c === id || state.going.includes(c)); draw(); };
  const add = (k: ItemId) => { const bag = state.kits[who]; if (left(k) <= 0) return say(ITEMS[k].label, 'None left.'); if (bag.length >= SLOTS) return say(ITEMS[k].label, `${COMPANY.find((c) => c.id === who)!.name}'s bag is full.`); bag.push(k); draw(); say(ITEMS[k].label, ITEMS[k].look); };
  const remove = (n: number) => { state.kits[who].splice(n, 1); draw(); };
  /** One weapon in a bag is the one in the hand. */
  const inHand = () => handOf(state.kits[who]);
  const wield = (n: number) => { const bag = state.kits[who], h = inHand(); if (!WEAPON_ITEMS.includes(bag[n]) || h === n) return; if (WEAPONS[bag[h] as WeaponKind]?.long) return say(ITEMS[bag[h]].label, 'Too long for a bag. It stays in the hand, or in the camp.'); [bag[h], bag[n]] = [bag[n], bag[h]]; draw(); };
  /** Something is dropped on somebody: from the shelf, or out of another bag. */
  const drop = (text: string, to: string) => { const [k, n] = text.split(':') as [ItemId, string | undefined], from = who; if (!(k in ITEMS)) return; if (n === undefined) { who = to; return add(k); } if (to === from) return; if (state.kits[to].length >= SLOTS) return say(ITEMS[k].label, `${COMPANY.find((c) => c.id === to)!.name}'s bag is full.`); state.kits[from].splice(Number(n), 1); state.kits[to].push(k); draw(); };
  const slot = (k: ItemId | null, n: string) => { const b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; b.className = 'order item'; paint(c, `icon-${k ?? 'empty'}`, 40, 40); b.append(c); if (n) { const u = document.createElement('u'); u.textContent = n; b.append(u); } if (k) { b.setAttribute('aria-label', ITEMS[k].label); const tell = () => { say(ITEMS[k].label, ITEMS[k].look); card(b, k); }; b.onmouseenter = tell; b.onfocus = tell; b.onmouseleave = b.onblur = () => { $('tip').style.display = 'none'; }; } else { b.setAttribute('aria-label', 'Empty slot'); b.onmouseenter = () => status(); } return b; };
  const status = () => { const c = COMPANY.find((o) => o.id === who)!; say(`${c.name}, ${c.role}`, ABOUT[who]); };
  function draw() {
    const w = camp(party()); scene.w = w; scene.chosen = who;
    for (const p of w.people) if (!p.low) scene.turn(p.id, 1); else scene.face(p.id, { x: 14, y: 11 });
    // people
    const team = $('team'); team.innerHTML = '';
    COMPANY.forEach((c, i) => {
      const b = document.createElement('button'), f = document.createElement('canvas'), goes = goers().includes(c.id), must = named().includes(c.id); b.type = 'button'; b.className = `man${goes ? ' goes' : ''}`; b.dataset.id = c.id;
      paint(f, `face-${c.id}`, 60, 80); b.setAttribute('aria-pressed', String(c.id === who)); b.title = `${c.name}, ${c.role}\n${i + 1}: select. ${must ? 'Has to come along.' : `Again: ${goes ? 'stays in camp' : 'joins the mission'}.`}`;
      b.innerHTML = `<b>${esc(c.name.split(' ')[0])}</b><span>${must ? 'must go' : goes ? 'going' : 'staying'}</span>`; b.prepend(f);
      b.onclick = () => (who === c.id ? toggle(c.id) : (who = c.id, draw())); b.oncontextmenu = (e) => { e.preventDefault(); toggle(c.id); };
      b.ondragover = (e) => e.preventDefault(); b.ondrop = (e) => { e.preventDefault(); drop(e.dataTransfer?.getData('text/plain') ?? '', c.id); };
      team.append(b);
    });
    // the bag of whoever is chosen
    const grid = $('grid'); grid.innerHTML = '';
    for (let n = 0; n < SLOTS; n++) { const k = state.kits[who][n] ?? null, b = slot(k, ''); b.classList.add('slot'); if (k) { b.onclick = () => remove(n); b.oncontextmenu = (e) => { e.preventDefault(); wield(n); }; b.draggable = true; b.ondragstart = (e) => e.dataTransfer?.setData('text/plain', `${k}:${n}`); if (n === inHand()) { b.classList.add('inhand'); b.title += ', equipped'; } else if (WEAPON_ITEMS.includes(k)) b.title += '\nRight click: equip'; } grid.append(b); }
    grid.ondragover = (e) => e.preventDefault(); grid.ondrop = (e) => { e.preventDefault(); drop(e.dataTransfer?.getData('text/plain') ?? '', who); };
    // the shelf
    shelf.innerHTML = '<h3>Storage</h3>'; const g = document.createElement('div'); shelf.append(g); shelf.ondragover = (e) => e.preventDefault(); shelf.ondrop = (e) => { e.preventDefault(); const n = (e.dataTransfer?.getData('text/plain') ?? '').split(':')[1]; if (n !== undefined) remove(Number(n)); };
    for (const k of Object.keys(ITEMS) as ItemId[]) { const n = left(k), b = slot(k, String(n)); b.disabled = n <= 0; b.draggable = n > 0; b.ondragstart = (e) => e.dataTransfer?.setData('text/plain', k); b.onclick = () => add(k); g.append(b); }
    // the places
    where.innerHTML = '<h3>Missions</h3>';
    for (const m of places) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(m.id === state.place)); b.innerHTML = `<b>${esc(m.title)}</b><i>${size(m.team)}</i><span>${esc(m.tease)}</span>`; b.onclick = () => { state.place = m.id; draw(); }; where.append(b); }
    const no = wrong(); $<HTMLButtonElement>('end').disabled = !cast() && !goers().length; $('end').textContent = no && goers().length ? 'Set out anyway' : 'Set out';
    $('turn').innerHTML = '<b>The camp</b>';
    $('log').innerHTML = `<h4>${esc(place().title)}</h4><p>${esc(place().tease)}</p><p class="${no ? 'harm' : 'say'}">${cast() ? `${cast()!.map((m) => COMPANY.find((c) => c.id === m.id)!.name.split(' ')[0]).join(', ')} go, and everything they need is there.` : !goers().length ? 'Select at least one companion.' : no ? esc(no) : `${goers().length} ${goers().length > 1 ? 'people' : 'person'}: ${goers().map((id) => COMPANY.find((c) => c.id === id)!.name.split(' ')[0]).join(', ')}.`}</p>${cast() ? '' : '<p class="heard">Click a portrait twice to add or remove a companion.</p>'}`;
    if (later()) $('log').insertAdjacentHTML('beforeend', `<p class="harm">${esc(later())}</p>`);
    status();
    try { localStorage.setItem(MEMORY, JSON.stringify(state)); } catch { /* fine */ }
  }
  const go = () => { if (!cast() && !goers().length) return; const u = new URL(location.href); u.searchParams.set('map', state.place); u.searchParams.set('team', write(party())); u.searchParams.delete('seed'); location.href = u.href; };
  $('end').onclick = go; $('menu').textContent = 'Main menu'; $('menu').onclick = () => { location.href = location.pathname; };
  const canvas = $<HTMLCanvasElement>('scene');
  canvas.addEventListener('click', (e) => { const p = scene.pick(e.clientX, e.clientY, true).person; if (p) { if (who === p.id) toggle(p.id); else { who = p.id; draw(); } } });
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-5]$/.test(e.key)) { const id = COMPANY[Number(e.key) - 1].id; if (who === id) toggle(id); else { who = id; draw(); } }
    else if (e.key === 'Tab') { e.preventDefault(); who = COMPANY[(COMPANY.findIndex((c) => c.id === who) + (e.shiftKey ? 4 : 1)) % 5].id; draw(); }
    else if (e.key === ' ') { e.preventDefault(); toggle(who); } else if (e.key === 'Enter') { e.preventDefault(); go(); }
  });
  draw();
  Object.assign(window, { camp: { state, draw, party, left, wrong } });
}
