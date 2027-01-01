// What people carry. No item changes what somebody is. It lets them do something, to whatever they point at.
// Everything can move between the bag, the hand and the world, so every other order works on it as well.
import type { Person, Pos, Thing, Tool, ToolKind, Weapon, World } from './types.ts';
import { EARSHOT, fullConcentration, fullStamina, LAST, WEAPONS } from './data.ts';
import { able, add, at, canStand, dirTo, DIRS, distance, flat, hostile, houseOf, inside, isWall, isWater, levelAt, looseAt, makeThing, onIce, outside, removeThing, tileAt } from './world.ts';
import { type Ctx, breakIce, breakThing, dropLoad, geese, haulOut, heatAll, heatThing, heatTile, nameOf, noise, pushPerson, pushThing, recoil, ring, say, shatter, smoke, soak, toolName, tread } from './react.ts';
import { callForHelp, mark, openGate, rollLogs } from './tinker.ts';

const first = (p: Person) => p.name.replace(/^(Brother \w+|\S+).*$/, '$1');
export const SLOTS = 10;
export const laden = (p: Person) => p.tools.length + (p.weapon && p.weapon.kind !== 'fists' ? 1 : 0) >= SLOTS;
export const isWeapon = (k: ToolKind) => ['rapier', 'sabre', 'dagger', 'cudgel', 'crossbow', 'pistol'].includes(k);
/** The weapon in the hand is an item like the others. */
/** `slot` says which one, for people with two bottles. */
export const toolOf = (p: Person, kind: ToolKind, slot?: number): Tool | undefined => (slot !== undefined && p.tools[slot]?.kind === kind ? p.tools[slot] : undefined) ?? p.tools.find((t) => t.kind === kind) ?? (p.weapon?.kind === kind ? { kind, weapon: p.weapon } : undefined);
type Aim = { person?: Person; thing?: Thing; place: Pos };
/** How far each of them reaches. */
export const reachOf = (k: ToolKind) => (k === 'rope' ? 5 : k === 'whistle' || k === 'spikes' || k === 'quiver' ? 99 : 1);

/** What somebody has in a place of the bag. -1 is the weapon in the hand, which may also be one that fits into no bag. */
type Item = { kind: string; weapon?: Weapon };
export const itemAt = (p: Person, slot: number): Item | null => (slot === -1 ? p.weapon && p.weapon.kind !== 'fists' ? { kind: p.weapon.kind, weapon: p.weapon } : null : p.tools[slot] ?? null);
const long = (t: Item) => !!t.weapon && !isWeapon(t.kind as ToolKind);
const armed = (p: Person) => !!p.weapon && p.weapon.kind !== 'fists';
/** Whether there is room for a thing, once another one has gone. A pike needs a hand, everything else needs a place. */
export function takes(p: Person, t: Item, gone?: Item | null): boolean {
  const free = !armed(p) || gone?.weapon === p.weapon;
  return long(t) ? free && p.condition === 'able' : p.tools.length + (armed(p) ? 1 : 0) - (gone ? 1 : 0) < SLOTS;
}
/** The weapon that was in the hand goes into the bag. If it is too long, or the bag is full, it lies on the ground. */
export function putAside(x: Ctx, p: Person, old: Weapon | null, slot = p.tools.length) {
  if (!old || old.kind === 'fists') return;
  if (isWeapon(old.kind as ToolKind) && !laden(p)) p.tools.splice(slot, 0, { kind: old.kind as ToolKind, weapon: old });
  else makeThing(x.w, 'weapon', at(p), { weapon: old });
}
/** Out of the bag and into the free hand, from where it can be thrown, hurled, dropped or handed over. A weapon changes places with the other one. */
export function takeOut(x: Ctx, p: Person, slot: number) {
  const [t] = p.tools.splice(slot, 1), note = (text: string) => say(x, { t: 'note', who: p.id, at: at(p), text }, p);
  if (t.weapon) { const old = p.weapon; p.weapon = null; putAside(x, p, old, slot); p.weapon = t.weapon; p.prepared = null; return note(`${first(p)} takes the ${WEAPONS[t.weapon.kind].label} in hand.${old && long({ kind: old.kind, weapon: old }) ? ` The ${WEAPONS[old.kind].label} stays on the ground.` : ''}`); }
  const g = t.kind === 'stone' ? makeThing(x.w, 'stone', p, { holder: p.id }) : makeThing(x.w, 'tool', p, { holder: p.id, loot: t });
  p.holding = g.id;
  note(`${first(p)} takes out ${toolName(t, true)}.`);
}
/** Whatever is in the hands goes into the bag. */
export function stow(x: Ctx, p: Person, weapon = false) {
  const t = p.holding && !weapon ? x.w.things.find((o) => o.id === p.holding) : undefined, note = (text: string) => say(x, { t: 'note', who: p.id, at: at(p), text }, p);
  if (t) {
    const item: Tool | null = t.kind === 'stone' ? { kind: 'stone' } : t.kind === 'tool' ? t.loot : null;
    if (!item) return note(`${first(p)} cannot fit the ${nameOf(t)} into the bag.`);
    removeThing(x.w, t.id); p.holding = null; p.tools.push(item);
    return note(`${first(p)} puts ${toolName(item, true)} into the bag.`);
  }
  const old = p.weapon; p.weapon = null; p.prepared = null; putAside(x, p, old);
  note(`${first(p)} puts the weapon away.`);
}
/** Takes a thing from its place. */
function remove(p: Person, slot: number): Item { if (slot < 0) { const t = itemAt(p, -1)!; p.weapon = null; p.prepared = null; return t; } return p.tools.splice(slot, 1)[0]; }
/** A weapon goes into an empty hand, and everything else into the bag, at the place that has just become free. */
function receive(p: Person, t: Item, slot: number | null) {
  if (t.weapon && !armed(p) && p.condition === 'able' && (long(t) || slot === null || slot < 0)) { p.weapon = t.weapon; return; }
  p.tools.splice(slot !== null && slot >= 0 ? slot : p.tools.length, 0, t as Tool);
}
const called = (t: Item) => (t.weapon ? `the ${WEAPONS[t.weapon.kind].label}` : toolName(t as Tool, true));
/** Two people pass each other something, by hand or through the air. */
export function exchange(x: Ctx, p: Person, slot: number | null, q: Person, theirs: number | null) {
  const mine = slot === null ? null : remove(p, slot), other = theirs === null ? null : remove(q, theirs), far = flat(p, q) > 1, note = (text: string) => say(x, { t: 'note', who: p.id, at: at(q), text }, p);
  if (mine) receive(q, mine, theirs); if (other) receive(p, other, slot);
  const goose = mine?.kind === 'goose' || other?.kind === 'goose';
  if (goose && far) { noise(x, q, 2); return note(`The goose flies from ${first(mine?.kind === 'goose' ? p : q)} to ${first(mine?.kind === 'goose' ? q : p)}. It screams the whole way.`); }
  if (goose && mine && !other) return note(`${first(p)} hands ${first(q)} the goose. It bites both of them.`);
  if (mine && other) return note(`${first(p)} and ${first(q)} ${far ? 'toss each other' : 'exchange'} ${called(mine)} and ${called(other)}.`);
  if (mine) return note(`${first(p)} ${far ? 'throws' : 'hands'} ${first(q)} ${called(mine)}.`);
  note(able(q) ? `${first(q)} ${far ? 'throws' : 'hands'} ${first(p)} ${called(other!)}.` : `${first(p)} takes ${called(other!)} out of ${first(q)}'s bag.`);
}
/** Lays something on the ground, without any ceremony. */
export function leave(x: Ctx, p: Person, slot: number) {
  const t = remove(p, slot), what = called(t);
  if (t.weapon) makeThing(x.w, 'weapon', at(p), { weapon: t.weapon }); else if (t.kind === 'stone') makeThing(x.w, 'stone', at(p)); else makeThing(x.w, 'tool', at(p), { loot: t as Tool });
  say(x, { t: 'note', who: p.id, at: at(p), text: `${first(p)} puts ${what} on the ground.` }, p);
}
/** Something useful turns up. */
export function find(x: Ctx, p: Person, t: Thing) {
  const item = t.loot; if (!item) return;
  t.loot = null;
  if (laden(p)) makeThing(x.w, 'tool', at(p), { loot: item }); else p.tools.push(item);
}
const spend = (p: Person, tool: Tool) => { const i = p.tools.indexOf(tool); if (i >= 0) p.tools.splice(i, 1); };

/** Where somebody lands who climbs over this wall, if there is a way. */
export function overWall(w: World, p: Pos, wall: Pos): Pos | null {
  const d = DIRS[Math.max(0, dirTo(p, wall))];
  if (houseOf(w, wall) || !outside(w, p)) return null;
  for (let n = 1; n <= 3; n++) {
    const q = add(p, d, n); if (!inside(w, q) || houseOf(w, q)) return null; if (isWall(w, q)) continue;
    // Whoever came first may still be standing there. Then a little to the side.
    const fits = (c: Pos) => inside(w, c) && outside(w, c) && canStand(w, c) && levelAt(w, c) <= levelAt(w, p) + 1;
    return [q, ...DIRS.map((e) => add(q, e)).filter((c) => flat(c, p) >= n)].find(fits) ?? null;
  }
  return null;
}
export function climb(x: Ctx, p: Person, wall: Pos): boolean {
  const to = overWall(x.w, p, wall);
  if (!to) return false;
  const from = at(p); p.x = to.x; p.y = to.y; p.low = false;
  const load = p.carries ? x.w.people.find((q) => q.id === p.carries) : undefined; if (load) { load.x = p.x; load.y = p.y; }
  say(x, { t: 'step', who: p.id, from, at: to, kind: 'jump', text: `${p.name} goes over the wall.` }, to);
  return true;
}

export function useTool(x: Ctx, p: Person, kind: ToolKind, a: Aim, slot?: number) {
  const w = x.w, { person: q, thing: t, place } = a, tool = toolOf(p, kind, slot)!, note = (text: string, label?: string) => say(x, { t: 'note', kind: 'quip', who: p.id, at: at(place), text, label }, p);
  /** Somebody who might take what is offered: anyone who is not fighting us. */
  const kind_ = q && q !== p && able(q) && !hostile(w, p, q), soldier = kind_ && q.faction !== p.faction && q.faction !== 'folk';
  const calm = (o: Person) => { o.frozen = false; };
  const shake = (o: Person, n: number) => { o.concentration = Math.max(0, o.concentration - n); o.prepared = null; };
  switch (kind) {
    case 'rope': return rope(x, p, a, tool, note);
    case 'crowbar': return crowbar(x, p, a, note);
    case 'bottle': return bottle(x, p, a, tool, note);
    case 'whistle':
      note(`${p.name} blows the whistle. Dogs bark.`); noise(x, p, 4);
      // It calls whoever can hear it and still move. Somebody frozen with fear needs a hand, not a noise.
      for (const o of w.people) if (o.faction === 'folk' && able(o) && !o.frozen && flat(o, p) <= EARSHOT) { o.bound = { to: p.id, until: w.round + 2 }; x.done.add(`called:${o.id}`); }
      return callForHelp(x, w.things.find((o) => o.kind === 'iron-door' && flat(o, p) <= 4));
    case 'spikes': return note(`${first(p)} stamps. The spikes hold.`);
    case 'quiver': return note(p.weapon?.kind === 'crossbow' ? `${first(p)} counts the bolts.` : `${first(p)} counts the bolts, but has no crossbow.`);
    case 'skin': {
      const wet = isWater(w, place) || t?.kind === 'well' || t?.kind === 'water-barrel' || t?.kind === 'copper' && t.count > 0;
      if (!tool.full) { if (!wet) return note('The skin is empty.'); tool.full = true; return note(`${first(p)} fills the skin.`); }
      if (wet) return note('It is full.');
      tool.full = false;
      note(q ? q === p ? `${first(p)} empties the skin over their own head.` : `${first(p)} empties the skin over ${first(q)}.` : `${first(p)} empties the skin${t ? ` over the ${nameOf(t)}` : ''}.`);
      soak(x, place); if (q && q !== p && q.faction !== p.faction) shake(q, 20);
      return;
    }
    case 'sausage':
      if (q && q !== p && !kind_) return note(`${q.name} does not eat with people like you.`);
      if (q) {
        spend(p, tool); calm(q); q.stamina = Math.min(fullStamina(q), q.stamina + 30);
        return note(q === p ? `${first(p)} eats a sausage.` : soldier ? `${q.name} takes the sausage with both hands.` : `${first(q)} eats the sausage and calms down.`), soldier ? shake(q, 30) : undefined;
      }
      return note(t?.kind === 'geese' ? 'The geese are not interested in meat.' : t?.kind === 'brazier' ? `${first(p)} warms the sausage.` : 'It would be a waste.');
    case 'goose':
      spend(p, tool);
      if (q && q !== p) { note(`${first(p)} lets the goose go, in the direction of ${first(q)}.`); shake(q, 30); calm(q); } else note(`${first(p)} opens the sack.`);
      return geese(x, place, true);
    case 'flour': spend(p, tool); note(`${first(p)} shakes out the sack.`); return dust(x, place);
    case 'blanket': {
      const tile = isWall(w, place) ? undefined : tileAt(w, place), burning = looseAt(w, place).filter((o) => o.burning || o.smoulders);
      if (tile && (tile.fire || tile.smoulders || burning.length)) {
        tile.fire = 0; tile.slick = false; tile.smoulders = false; for (const o of burning) { o.burning = false; o.smoulders = false; } smoke(x, place);
        spend(p, tool); return note('The blanket smothers the fire.');
      }
      if (q && q.condition === 'down') { q.stable = true; spend(p, tool); return note(`${first(p)} wraps ${first(q)} in the blanket.`); }
      if (q && q !== p) { if (kind_) { calm(q); return note(`${first(p)} puts the blanket around ${first(q)}'s shoulders for a moment.`); } spend(p, tool); makeThing(w, 'tool', place, { loot: { kind: 'blanket' } }); shake(q, 40); return note(`${q.name} swears under the blanket.`); }
      if (!q && !t && onIce(w, place)) { tile!.ice = Math.min(5, tile!.ice + 1); tile!.snow = false; spend(p, tool); return note('The blanket lies on the ice.'); }
      return note(q ? `Under the blanket, ${first(p)} is still clearly visible.` : t ? `${first(p)} covers the ${nameOf(t)} for a moment.` : 'This is no time for a picnic.');
    }
    case 'tinderbox':
      if (q) return note(q === p ? `${first(p)} singes an eyebrow.` : `${first(q)} asks ${first(p)} to stop that.`), q !== p && q.tools.some((o) => o.kind === 'bottle' && burns(o)) ? heatAll(x, q, 1, true) : undefined;
      if (isWater(w, place) || onIce(w, place)) return note('It goes out.');
      note(`${first(p)} strikes a light.`);
      if (t) return heatThing(x, t, 1, true);
      return heatTile(x, place, 1, true);
    case 'cards':
      if (q && soldier) { shake(q, 999); q.low = true; shake(p, 20); return note(`${first(p)} fans out the cards. ${q.name} looks over one shoulder, sits down, and cuts the deck.`); }
      if (q && q !== p && !hostile(w, p, q)) { calm(q); return note(q.faction === 'folk' ? `${first(q)} draws a card and laughs.` : `${first(q)} draws a card. ${first(p)} guesses it.`); }
      return note(q === p ? `${first(p)} plays alone, and loses.` : q ? `${q.name} does not feel like cards.` : t ? `${first(p)} beats the ${nameOf(t)} at cards.` : 'Too windy for a card house.', t && !q ? `${mark(w, a, 'defeated')}.` : undefined);
    case 'stone':
      if (onIce(w, place) && !q && !t) { note(`${first(p)} drops a stone on the ice.`); spend(p, tool); makeThing(w, 'stone', place); return ring(x, place); }
      noise(x, place, 2); return note(q ? q === p ? 'A good stone.' : `${first(q)} is given a stone to look at.` : `${first(p)} knocks on it with a stone.`);
    case 'bandage': return note(q && q !== p ? `${first(p)} measures ${first(q)}'s head.` : 'Good linen. It used to be a tablecloth.');
    case 'cudgel': noise(x, place, 2); return note(q ? q === p ? `${first(p)} taps the cudgel into the other hand.` : `${first(q)} watches the cudgel.` : `${first(p)} knocks on it with the cudgel.`);
    case 'rapier': return note(q ? q === p ? `${first(p)} tries the point on a thumb. It is sharp.` : `${first(p)} lifts ${first(q)}'s collar with the point.` : `${first(p)} pokes it. A rapier has no edge to speak of.`);
    case 'pistol': return note(q === p ? `${first(p)} looks into the barrel, and thinks better of it.` : q ? `${first(q)} would like it to point somewhere else.` : `${first(p)} knocks on it with the pistol.`);
    case 'sabre': case 'dagger': case 'crossbow': return cut(x, p, a, kind, note);
  }
}
/** An edge is a tool, too. */
function cut(x: Ctx, p: Person, a: Aim, kind: ToolKind, note: (s: string, label?: string) => void) {
  const w = x.w, { person: q, thing: t, place } = a;
  if (kind === 'crossbow') return note(q === p ? `${first(p)} checks the string.` : 'Too close.');
  if (q) {
    if (q === p) return note(`${first(p)} trims a fingernail.`);
    if (kind === 'dagger' && q.tools.length && !(w.known[q.faction]?.[p.id] && hostile(w, p, q)) && q.faction !== p.faction && !laden(p)) { const [it] = q.tools.splice(0, 1); p.tools.push(it); return note(`${first(p)} cuts a strap and steals ${toolName(it, true)} from ${first(q)}.`); }
    return note(q.faction === p.faction ? `${first(q)} gets a loose thread cut off.` : `${first(p)} cuts off one of ${first(q)}'s buttons.`);
  }
  if (!t) return note(onIce(w, place) ? `${first(p)} cuts a small heart into the ice.` : isWall(w, place) ? `${first(p)} scratches a pear into the wall.` : `${first(p)} cuts some grass.`);
  switch (t.kind) {
    case 'crane': case 'net': note('The rope is cut.'); return dropLoad(x, t.hangs?.by ?? t.id);
    case 'line': removeThing(w, t.id); return note('The rope falls down on the other side.');
    case 'stall': note('The strings of the awning give way, one after the other.'); smoke(x, place); return breakThing(x, t);
    case 'geese': note('A leather hinge gives way.'); removeThing(w, t.id); return geese(x, t);
    case 'hay': note('The band around the stack snaps.'); return breakThing(x, t);
    case 'rack': return note('A good piece of leather. Somebody will miss it.');
    case 'sledge': return note(`${first(p)} shortens the rope.`);
    case 'grenade': if (t.fuse) { t.fuse = null; return note('The fuse is cut.'); } return note('It has no fuse.');
    default: return note(`${first(p)} carves a pear into the ${nameOf(t)}.`, `${mark(w, a, 'carved')}.`);
  }
}
const burns = (t: Tool) => t.holds === 'brandy' || t.holds === 'oil' || t.holds === 'powder';
function bottle(x: Ctx, p: Person, a: Aim, tool: Tool, note: (s: string) => void) {
  const w = x.w, { person: q, thing: t, place } = a;
  if (!tool.holds) {
    const from = isWater(w, place) || t?.kind === 'well' || t?.kind === 'water-barrel' ? 'water' : t?.kind === 'copper' && t.count ? 'beer' : t?.kind === 'oil-cask' ? 'oil' : t?.kind === 'powder-cask' && !t.wet ? 'powder' : t?.kind === 'vat' ? 'brew' : !t && !q && !isWall(w, place) && tileAt(w, place).spill === 'oil' ? 'oil' : null;
    if (!from) return note(q === p ? `${first(p)} blows across the bottle. It hums.` : 'The bottle is empty.');
    tool.holds = from; return note({ water: `${first(p)} fills the bottle with water.`, oil: `${first(p)} fills the bottle with oil, and wipes both hands on their trousers.`, powder: `${first(p)} fills the bottle with powder, very slowly.`, brew: `${first(p)} holds the bottle at arm's length, and fills it.`, beer: `${first(p)} fills the bottle with half-brewed beer.`, brandy: '' }[from]);
  }
  const drink = tool.holds === 'brandy' || tool.holds === 'beer';
  if (q && (q === p || !hostile(w, p, q) && able(q)) && (drink || tool.holds === 'water')) {
    if (drink) { q.stamina = Math.min(fullStamina(q), q.stamina + 20); q.concentration = Math.max(0, q.concentration - (q.faction === p.faction || q.faction === 'folk' ? 20 : 60)); q.frozen = false; q.prepared = null; }
    else q.concentration = Math.min(fullConcentration(q), q.concentration + 10);
    const what = tool.holds; tool.holds = undefined;
    return note(q === p ? { brandy: `${first(p)} drinks the brandy and hiccups.`, beer: `${first(p)} drinks the warm beer.`, water: `${first(p)} drinks some water.` }[what as 'water'] : q.faction === p.faction || q.faction === 'folk' ? `${first(q)} takes a long drink and coughs.` : `${q.name} empties the bottle and starts to sing.`);
  }
  if (tool.holds === 'brandy' && q?.condition === 'down') { q.stable = true; tool.holds = undefined; return note(`${first(p)} pours brandy on the wound. ${first(q)} screams.`); }
  const what = tool.holds; tool.holds = undefined;
  note(`${first(p)} empties the bottle${q ? ` over ${first(q)}` : t ? ` over the ${nameOf(t)}` : ''}.`);
  if (q && q.faction !== p.faction) { q.concentration = Math.max(0, q.concentration - 20); q.prepared = null; }
  shatter(x, place, { kind: 'bottle', holds: what }, true);
}
/** Flour hangs in the air, hides everything, and waits for a spark. */
export function dust(x: Ctx, c: Pos) {
  for (const q of [c, ...DIRS.map((d) => add(c, d))]) if (!isWall(x.w, q)) { smoke(x, q); tileAt(x.w, q).flour = LAST.smoke; if (tileAt(x.w, q).fire) x.queue.push(() => heatTile(x, q, 2)); }
}
function rope(x: Ctx, p: Person, a: Aim, tool: Tool, note: (s: string) => void) {
  const w = x.w, { person: q, thing: t, place } = a, dir = dirTo(place, p);
  const haul = Math.max(1, flat(p, place) - 1);
  if (q === p) return note(`${first(p)} ties a knot and unties it.`);
  if (q) {
    if (q.condition === 'dead') return note('Too late.');
    if (hostile(w, p, q) && able(q) && !q.inWater) return note(`${q.name} ignores the rope.`);
    note(`${first(p)} throws ${first(q)} the rope.`);
    if (flat(p, q) <= 1 && !q.inWater) return note(`${first(q)} holds the other end.`);
    if (q.inWater && flat(p, q) <= 1) { const side = DIRS.map((d) => add(p, d)).find((s) => canStand(w, s) && distance(w, s, q) >= 1); return side ? haulOut(x, q, side) : note('There is no room to pull anybody out.'); }
    q.frozen = false; q.low = true;
    pushPerson(x, q, dir, 5, haul);
    return recoil(x, p, dirTo(p, place), 2);
  }
  if (t?.kind === 'line') return void climb(x, p, t);
  if (t?.kind === 'well') { spend(p, tool); t.roped = true; return note(`${first(p)} ties the rope to the well.`); }
  if (t && t.mass === 'medium' && !t.hangs) { note(`${first(p)} gets the rope around the ${nameOf(t)}.`); if (flat(p, t) > 1) { pushThing(x, t, dir, 5, { gentle: true, max: haul }); recoil(x, p, dirTo(p, place), 2); } return; }
  if (t && (t.mass === 'fixed' || t.mass === 'heavy') && !t.hangs && flat(p, t) > 1) {
    note(`${first(p)} hooks the ${nameOf(t)}, and pulls.`);
    if (!onIce(w, p)) return note(`The ${nameOf(t)} does not move.`);
    pushPerson(x, p, dirTo(p, place), 5, haul); return;
  }
  if (isWall(w, place)) {
    if (flat(p, place) > 1) return note('The anchor slides off. Stand closer to the wall.');
    const to = overWall(w, p, place);
    if (!to) return note(houseOf(w, place) ? 'The anchor finds a gutter, and the gutter comes down.' : 'The anchor holds. There is nowhere to go on the other side.');
    spend(p, tool); makeThing(w, 'line', place); note('The anchor holds.');
    return void climb(x, p, place);
  }
  return note(t ? `${first(p)} ties the rope to the ${nameOf(t)}.` : 'Nothing to tie it to.');
}
function crowbar(x: Ctx, p: Person, a: Aim, note: (s: string) => void) {
  const w = x.w, { person: q, thing: t, place } = a;
  if (q) return note(q === p ? `${first(p)} scratches a place that is hard to reach.` : `${first(q)} looks at the crowbar, and then at ${first(p)}.`);
  if (!t) {
    if (onIce(w, place)) { const ice = tileAt(w, place); ice.snow = false; ice.ice -= 2; note('Splinters of ice.'); return ice.ice <= 0 ? breakIce(x, place) : undefined; }
    if (isWall(w, place)) return note(houseOf(w, place) ? 'A shutter comes off. Someone inside swears.' : 'One stone moves.');
    return note(isWater(w, place) ? 'The river does not mind.' : `${first(p)} digs a small, deep hole.`);
  }
  switch (t.kind) {
    case 'gate': {
      const left = t.barred - 4;
      for (const o of w.things) if (o.kind === 'gate' && Math.abs(o.x - t.x) + Math.abs(o.y - t.y) <= 3) o.barred = left;
      noise(x, t, 2);
      return left > 0 ? note('Something on the other side splits.') : openGate(x, p, t);
    }
    case 'panel': case 'door': case 'fence': case 'crate': case 'stall': case 'table': note(`The ${nameOf(t)} comes apart, one nail after the other.`); return breakThing(x, t);
    case 'geese': note('The crate opens on all sides.'); return breakThing(x, t);
    case 'powder-cask': case 'oil-cask': case 'water-barrel': note(`${first(p)} takes the lid off, and then the hoops.`); return breakThing(x, t);
    case 'logs': return rollLogs(x, p, t);
    case 'iron-door': noise(x, t, 3); note('One plate comes off. Something heavy blocks the door outside.'); return callForHelp(x, t);
    case 'chest': return note('The chest does not open.');
    case 'sledge': return note('Better leave the sledge alone.');
    default: noise(x, t, 1); return note(`The ${nameOf(t)} rings. Nothing breaks.`);
  }
}
export { tread };
