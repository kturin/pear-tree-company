// GENERATED STUB: the sentences about people and places in this file were written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
// What happens when somebody tries something on something. The big reactions live in react.ts. Here are the
// small answers, for every idea a player might have. If nothing sensible can happen, nothing does, and
// somebody may remark on it.
import type { Person, Pos, Thing, World } from './types.ts';
import { fullConcentration, fullStamina, WEAPONS } from './data.ts';
import { onIce, able, ableAt, add, at, canStand, dirTo, DIRS, distance, hostile, houseOf, isWall, isWater, levelAt, makeThing, removeThing, tileAt } from './world.ts';
import { operate, slip } from './machines.ts';
import { type Ctx, scorch, haulOut, ring, tread, flood, geese, getUp, breakThing, dropLoad, harm, heatThing, heatTile, leak, nameOf, noise, pushPerson, say, smoke, soak } from './react.ts';

const first = (p: Person) => p.name.replace(/^(Brother \w+|\S+).*$/, '$1');
const isCask = (t: Thing) => t.kind === 'powder-cask' || t.kind === 'oil-cask' || t.kind === 'water-barrel';
type Aim = { person?: Person; thing?: Thing; place: Pos };

/** Heat, no larger than a pinhead. */
export function spark(x: Ctx, p: Person, a: Aim) {
  const w = x.w, { person: q, thing: t, place } = a, note = (text: string, where: Pos = place) => say(x, { t: 'note', kind: 'quip', who: p.id, at: at(where), text }, p);
  if (q) {
    if (q === p) return note(`${first(p)} warms both hands.`);
    if (!able(q)) return note(`${first(q)} does not notice.`);
    if (q.weapon && WEAPONS[q.weapon.kind].powder && !q.weapon.unloaded && !q.weapon.jammed) {
      q.weapon.unloaded = WEAPONS[q.weapon.kind].steps; q.prepared = null;
      say(x, { t: 'flash', at: at(q), text: `${q.name}'s gun goes off in their hands.` }, q);
      noise(x, q, 4); smoke(x, q); harm(x, q, 30, 'burst gun');
      return;
    }
    // A pinhead of heat, in a bag with a bottle in it.
    if (!q.wet && q.tools.some((o) => o.kind === 'bottle' && (o.holds === 'brandy' || o.holds === 'oil' || o.holds === 'powder'))) { note(`${first(p)} looks at ${first(q)}'s bag.`); return scorch(x, q, 'burning bag'); }
    q.concentration = Math.max(0, q.concentration - 20); q.prepared = null;
    return note(q.faction === p.faction ? `${first(q)}'s sleeve smokes. ${first(q)} glares at ${first(p)}.` : `${q.name}'s sleeve begins to smoke. They slap at it and lose their aim.`);
  }
  if (t?.hangs) {
    const crane = x.w.things.find((n) => n.id === t.hangs!.by);
    if (crane) heatThing(x, crane, 1, true);
    return note('The rope begins to smoke, one strand at a time.');
  }
  if (t) {
    if (t.wet || t.wood && !isCask(t) && w.weather === 'damp' && !tileAt(w, t).roof) return note(`The ${nameOf(t)} hisses. ${t.wet ? 'That is all.' : 'It rained on it all night.'}`);
    if (t.kind === 'vat') { smoke(x, t); return note('The vat gives off thick, stinking fumes.'); }
    if (t.kind === 'powder-cask' || t.kind === 'grenade') { note(`${p.name} finds a grain of powder and heats it.`); return heatThing(x, t, 1, true); }
    if (t.kind === 'cannon' && t.charged && !t.wet) { note(`${p.name} finds the powder at the touch hole.`); return heatThing(x, t, 1, true); }
    if (t.kind === 'ox') { note('The ox smells something burning. Itself.'); return heatThing(x, t, 2); }
    if (t.wood) { heatThing(x, t, 1, true); return note(t.burning ? 'It is burning already.' : t.kind === 'oil-cask' ? 'One stave of the oil cask begins to glow at the edge.' : `A thread of smoke rises from the ${nameOf(t)}.`); }
    if (t.kind === 'water-barrel') return note('The water is now very slightly warmer.');
    if (t.kind === 'well') return note('Something hisses, a long way down.');
    if (t.kind === 'weapon') return note('The steel ticks as it cools.');
    return note(`The ${nameOf(t)} ${/(spikes|planks|geese)$/.test(nameOf(t)) ? 'are' : 'is'} a little warmer than before.`);
  }
  if (isWater(w, place)) return note('The river does not react.');
  if (isWall(w, place)) {
    const h = houseOf(w, place);
    if (h?.wet || h && w.weather === 'damp') return note('The wet thatch hisses.'.replace('thatch', h.made === 'straw' ? 'thatch' : 'wall'));
    if (h?.made !== 'straw') return note('The wall does not react.');
    note(h.fire ? 'It is burning already.' : 'A few straws at the edge of the roof begin to glow.');
    return heatTile(x, place, 1, true);
  }
  const tile = tileAt(w, place), powder = tile.spill === 'powder' && !tile.wet;
  if (tile.wet) return note('The ground hisses.');
  if (tile.ground === 'ice') return note('A drop of water, which freezes again.');
  if (!powder && tile.spill !== 'oil' && tile.spill !== 'brandy' && !tile.flour && tile.ground !== 'wood' && !tile.grass) return note('A pebble is warmer now.');
  if (tile.flour || tile.spill === 'brandy') { note('One very small spark.'); return heatTile(x, place, 1, true); }
  if (!powder) note(tile.spill === 'oil' ? 'The oil begins to smoke.' : tile.grass ? 'A few blades of dry grass begin to glow.' : 'The planks begin to smoke.');
  heatTile(x, place, 1, true);
}

/** The slip of a small part, from afar. */
export function tamper(x: Ctx, p: Person, a: Aim) {
  const { person: q, thing: t, place } = a, note = (text: string) => say(x, { t: 'note', kind: 'quip', who: p.id, at: at(place), text }, p);
  if (q) {
    if (q === p) return note(`${first(p)} tightens a buckle.`);
    if (q.condition !== 'able') return note(`${first(q)} has other worries.`);
    if (q.weapon && WEAPONS[q.weapon.kind].shot && !q.weapon.jammed) {
      q.weapon.jammed = true; if (q.prepared?.kind !== 'deflect') q.prepared = null;
      return note(`${p.name} jams ${q.name}'s ${WEAPONS[q.weapon.kind].label}.`);
    }
    if (q.armour) { q.armour = 0; return note(`A strap gives way. ${q.name}'s breastplate hangs from one shoulder.`); }
    if (!q.breeches) { q.breeches = true; q.legHurt = true; return note(`A buckle opens. ${q.name} needs a hand to hold up their breeches.`); }
    return note(`There is nothing left to undo on ${q.name}.`);
  }
  if (!t) return note(isWall(x.w, place) ? 'Somewhere inside, a latch clicks. Nobody opens.' : 'There is nothing to loosen here.');
  loosen(x, p, t, note);
}
function loosen(x: Ctx, p: Person, t: Thing, note: (s: string) => void) {
  if (t.hangs) { note(`${p.name} works a knot loose.`); return dropLoad(x, t.hangs.by); }
  if (slip(x, p, t, note)) return;
  if (isCask(t)) {
    if (t.leaks) return note('The bung is out already.');
    t.leaks = true; note(`The bung pops out of the ${nameOf(t)}.`);
    return leak(x, t, t);
  }
  switch (t.kind) {
    case 'grenade': if (!t.fuse) return note('The fuse is not lit.'); t.fuse = null; return note('The fuse goes out between two fingers of nothing.');
    case 'crane': if (!x.w.things.some((n) => n.hangs?.by === t.id)) return note('The crane is empty.'); note(`${p.name} slips the pin.`); return dropLoad(x, t.id);
    // A small part has to be seen, and this one is on the other side of the boards.
    case 'gate': return t.barred > 2 ? note('The bar is on the other side.') : openGate(x, p, t);
    case 'door': return swing(x, p, t);
    case 'iron-door': return note('The bolt slides back. The door is still nailed shut from outside.');
    case 'copper': return tap(x, p, t);
    case 'chest': return note('The lock springs open. Silver, wages for three hundred men. The lid closes itself again.');
    case 'geese': note('A little wooden peg falls out of the crate.'); removeThing(x.w, t.id); return geese(x, t);
    case 'brazier': note('One leg folds.'); return breakThing(x, t);
    case 'stall': note(t.skin === 'fish' ? 'One leg folds. The fish leave the table, all of them.' : 'The awning comes down over everything.'); return breakThing(x, t);
    case 'panel': return note('One nail comes out.');
    case 'cart': if (!t.rolls) return note('It has one wheel less than it needs already.'); t.rolls = false; noise(x, t, 2); return note('A wheel comes off the cart and rolls a little way on its own.');
    case 'well': noise(x, t, 4); return note('The bucket falls into the well with a loud splash.');
    case 'rack': case 'fence': note(`The ${nameOf(t)} comes apart.`); return breakThing(x, t);
    case 'logs': if (t.skin) return note('A plank comes off. There were not many to begin with.'); return rollLogs(x, p, t);
    case 'tree': noise(x, t, 1); return note('Something small falls out of the tree.');
    case 'hay': return note('There is nothing to loosen in hay.');
    default: return note(`The ${nameOf(t)} has no small parts.`);
  }
}
/** The wedge is gone, and the stack goes where it was held back from. */
export function rollLogs(x: Ctx, p: Person, t: Thing) {
  const dir = Math.max(0, dirTo(p, t)), from = at(t);
  removeThing(x.w, t.id);
  say(x, { t: 'break', at: from, kind: 'logs', text: 'The logs begin to roll!' }, from);
  noise(x, from, 4);
  for (let i = 1; i <= 3; i++) {
    const q = add(from, DIRS[dir], i);
    if (isWall(x.w, q) || isWater(x.w, q) || levelAt(x.w, q) > levelAt(x.w, from)) break;
    const hit = ableAt(x.w, q);
    if (hit) { harm(x, hit, 40, 'rolling logs'); pushPerson(x, hit, dir, 1); }
    const o = x.w.things.find((n) => n.blocks && n.x === q.x && n.y === q.y);
    if (o) { if (o.toughness !== null) { o.toughness -= 60; if (o.toughness <= 0) breakThing(x, o); } break; }
  }
}
/** The leaves of one gate. A place can have more than one gate. */
export function leavesOf(w: World, t: Thing): Thing[] {
  const out = [t];
  for (const a of out) for (const b of w.things) if (b.kind === 'gate' && !out.includes(b) && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1) out.push(b);
  return out;
}
export function openGate(x: Ctx, p: Person, one: Thing) {
  const leaves = leavesOf(x.w, one);
  if (!leaves.length) return;
  say(x, { t: 'break', who: p.id, at: at(leaves[0]), kind: 'gate', text: 'The bar falls, and the gate swings open.' }, leaves[0]);
  noise(x, leaves[0], 3);
  for (const t of leaves) removeThing(x.w, t.id);
}

function swing(x: Ctx, p: Person, t: Thing) {
  if (t.open && (x.w.people.some((q) => q.condition !== 'dead' && q.x === t.x && q.y === t.y) || x.w.things.some((o) => o !== t && !o.holder && o.x === t.x && o.y === t.y))) return say(x, { t: 'note', who: p.id, at: at(t), text: 'Something is in the way of the door.' }, p);
  rip(x, p, t);
  t.open = !t.open; t.blocks = !t.open; t.cover = t.open ? 'none' : 'high';
  say(x, { t: 'note', who: p.id, at: at(t), kind: 'door', text: t.open ? `${first(p)} opens the door.` : `${first(p)} shuts the door.` }, p);
}
function tap(x: Ctx, p: Person, t: Thing) {
  if (!t.count) return say(x, { t: 'note', who: p.id, at: at(t), text: 'The copper is empty.' }, p);
  t.count = 0;
  say(x, { t: 'soak', at: at(t), kind: 'splash', text: 'The tap comes off in one piece. Everything the copper holds runs out over the floor.' }, t);
  noise(x, t, 2);
  flood(x, add(t, { x: 1, y: 0 }), 64);
}
/** Somebody outside may hear this. It takes them a while, because of what stands in front of the door. */
export function callForHelp(x: Ctx, t: Thing | undefined) {
  if (t?.kind !== 'iron-door') return;
  // Whoever of the company is not inside is outside. If all are inside, there is still the carter.
  const inside = x.w.people.filter((p) => p.faction === 'team'), out = [['marin', 'Marin'], ['iva', 'Iva'], ['bela', 'Bela'], ['orel', 'Orel'], ['nela', 'Nela']].find(([id]) => !inside.some((p) => p.id === id))?.[1] ?? 'The carter';
  const known = inside.find((p) => p.id === 'bela') ?? inside.find((p) => able(p)) ?? inside[0];
  if (x.w.help) { x.rec.push({ t: 'note', text: `${out}, through the door: “Yes! The mules are coming! Mules do not run!”` }); return; }
  x.w.help = { door: t.id, round: x.w.round + 6 };
  x.rec.push({ t: 'note', text: `${out}, through the door: “${known ? first(known) : 'Hello'}? Is that you? There is a pay wagon in front of this door! We are going for the mules!”` });
}
/** Plain hands, on whatever is beside somebody. */
export function handle(x: Ctx, p: Person, a: Aim) {
  const w = x.w, { person: q, thing: t, place } = a, note = (text: string) => say(x, { t: 'note', kind: 'quip', who: p.id, at: at(place), text }, p);
  if (q) {
    if (q === p) return note(`${first(p)} checks every pocket. Still there.`);
    if (q.inWater) {
      const side = [at(p), ...DIRS.map((d) => add(p, d))].filter((s) => s.x !== p.x || s.y !== p.y).filter((s) => canStand(w, s) && distance(w, s, q) >= 1).sort((a, b) => distance(w, b, q) - distance(w, a, q))[0];
      if (!side) return note('There is no room to pull anybody out.');
      note(`${first(p)} gets hold of ${first(q)}'s collar.`);
      // Both of them hang on the edge for a moment.
      tread(x, p, 1);
      if (p.inWater) return;
      return haulOut(x, q, side);
    }
    // A friend unties them. Everybody else can only carry them away.
    if (q.tied && !hostile(w, p, q)) { getUp(x, q, 0); return say(x, { t: 'note', kind: 'freed', who: p.id, at: at(q), text: `${p.name} unties ${q.name}.` }, q); }
    if (q.condition === 'down' && p.carries === null) {
      for (const t of w.things) if (t.rider === q.id) t.rider = null;
      if (p.holding) return note(`${first(p)} needs both hands for that.`);
      for (const o of w.people) if (o.carries === q.id) o.carries = null;
      p.carries = q.id; p.low = false; q.x = p.x; q.y = p.y;
      return note(`${first(p)} takes ${first(q)} on their shoulders.`);
    }
    if (q.faction === 'folk' && able(q)) {
      const cold = q.frozen; q.frozen = false; q.low = false; q.bound = { to: p.id, until: w.round + 1 };
      return note(cold ? `${first(p)} takes ${first(q)} by both hands. ${first(q)} looks up, and nods.` : `${first(p)} takes ${first(q)} by the hand. “With me.”`);
    }
    if (q.faction === p.faction) return note(able(q) ? `${first(p)} puts a hand on ${first(q)}'s shoulder.` : `${first(p)} holds ${first(q)}'s hand.`);
    if (!able(q)) return note(`${first(p)} finds a letter on ${first(q)}, and puts it back.`);
    if (w.known[q.faction][p.id]) return note(`${q.name} is watching those hands.`);
    if (q.grenades && !p.holding) {
      q.grenades--; const g = makeThing(w, 'grenade', p, { holder: p.id }); p.holding = g.id;
      return note(`${first(p)} takes a grenade from ${q.name}'s satchel. Nobody notices.`);
    }
    if (q.armour) { q.armour = 0; return note(`${first(p)} undoes a strap on ${q.name}'s back.`); }
    return note(`${first(p)} finds nothing worth taking.`);
  }
  if (!t) {
    if (isWall(w, place)) { noise(x, place, 2); return note(`${first(p)} knocks on the wall.`); }
    if (isWater(w, place)) { p.concentration = Math.min(fullConcentration(p), p.concentration + 10); return note(`${first(p)} splashes some water on their face.`); }
    if (onIce(w, place)) { note(`${first(p)} knocks on the ice, and listens.`); return ring(x, place, 0); }
    return note(tileAt(w, place).grass ? `${first(p)} now has a small yellow flower.` : `${first(p)} picks up some dirt.`);
  }
  if (operate(x, p, t, note)) return;
  if (isCask(t) && t.leaks) { t.leaks = false; return note(`${first(p)} pushes the bung back in.`); }
  if (isCask(t) || t.kind === 'crane' || t.kind === 'copper' || t.kind === 'door' || t.kind === 'geese') return loosen(x, p, t, note);
  switch (t.kind) {
    case 'gate': {
      const all = leavesOf(w, t), left = Math.max(...all.map((n) => n.barred)) - 1;
      for (const n of all) n.barred = left;
      return left > 0 ? note(`${first(p)} heaves at the bar. It moves${left > 1 ? ' a little' : ' half of the way'}.`) : openGate(x, p, t);
    }
    case 'crate': case 'cart': {
      if (t.skin === 'dummy') return note('Straw, under a good coat. Somebody has given it a moustache.');
      if (t.skin === 'traps') { rip(x, p, t); return note(t.count ? (t.count = 0, `An eel. It was hoping for somebody else than ${first(p)}.`) : 'Only the smell of eel.'); }
      if (!t.count) return note('Nothing else in there.');
      t.count = 0; rip(x, p, t);
      const find = (t.x + t.y) % 4;
      if (t.kind === 'crate' && find === 0) { p.stamina = Math.min(fullStamina(p), p.stamina + 30); return note(`A smoked sausage. ${first(p)} feels better.`); }
      if (t.kind === 'crate' && find === 1 && !p.holding) { const g = makeThing(w, 'grenade', p, { holder: p.id }); p.holding = g.id; return note('A grenade under the straw.'); }
      if (t.kind === 'cart') { makeThing(w, 'stone', p, { count: 3 }); return note(`Three stones under the ${t.skin ? 'cabbages. Somebody has been selling by weight' : 'sacking'}.`); }
      return note('Four hundred brass buttons with the arms of a duke who has died.');
    }
    case 'iron-door': noise(x, t, 3); note(`${first(p)} hammers on the back door with both fists.`); return callForHelp(x, t);
    case 'sledge': {
      if (p.tows === t.id) { p.tows = null; return note(`${first(p)} lets go of the rope.`); }
      if (p.holding || p.carries) return note(`${first(p)} has no hands left.`);
      p.tows = t.id; p.low = false;
      return note(`${first(p)} takes the rope of the sledge.`);
    }
    case 'pile': noise(x, t, 1); return note(`${first(p)} holds on to the pile.`);
    case 'barge': return note(`${first(p)} touches the barge.`);
    case 'branch': return note('A fir branch. It marks the winter road.');
    case 'chest':
      if (p.holding || p.carries) return note(`${first(p)} has no hands left.`);
      t.holder = p.id; p.holding = t.id; p.low = false;
      return note(`${first(p)} lifts the chest. It is heavy.`);
    case 'brazier': return note(`${first(p)} steals a sausage.`);
    case 'stall': return note(t.skin === 'fish' ? `${first(p)} picks up a herring. The herring looks back.` : `${first(p)} finds buttons, ribbon and a small bell.`);
    case 'table': return note(t.skin === 'coffin' ? 'It is empty. Somebody has put a pillow in it.' : 'Four cups. One is still full.');
    case 'panel': noise(x, t, 1); return note(`${first(p)} puts a hand on the boards. ${w.tiles.some((q, i) => q.fire && Math.max(Math.abs(i % w.width - t.x), Math.abs(Math.floor(i / w.width) - t.y)) <= 2) ? 'They are hot.' : 'They are warm.'}`);
    case 'hay': p.hidden = true; p.low = true; return note(`${first(p)} crawls into the hay until only the hay is left.`);
    case 'well': { soak(x, at(p)); return note(`${first(p)} draws a bucket and empties it over themselves. It is cold.`); }
    case 'vat': return note(`${first(p)} stirs the vat. It stinks more now.`);
    case 'tree': noise(x, t, 1); return note(`${first(p)} shakes the tree. An owl leaves.`);
    case 'fence': case 'low-wall': case 'logs': case 'rubble': case 'ruin': case 'rack': {
      const over = add(t, DIRS[Math.max(0, dirTo(p, t))]);
      if (t.kind === 'rack') { note(t.skin ? `${first(p)} holds up a shirt. Too large, and still wet.` : `${first(p)} tries on a hide.`); return; }
      if (!canStand(w, over, p.id) || distance(w, p, over) > 2 || levelAt(w, over) !== levelAt(w, p)) return note(`${first(p)} looks over the ${nameOf(t)}. There is no room on the other side.`);
      const from = at(p); p.x = over.x; p.y = over.y; p.low = false;
      return say(x, { t: 'step', who: p.id, from, at: at(over), kind: 'jump', text: `${p.name} climbs ${t.skin === 'sill' ? 'through' : 'over'} the ${nameOf(t)}.` }, over);
    }
    case 'stone': return note('It is a good stone.');
    default: return note(`${first(p)} searches the ${nameOf(t)}. Nothing.`);
  }
}

/** What people make of a thing or each other, when there is no plan or fact to read. */
export function musing(p: Person, a: Aim, w: World): string {
  const { person: q, thing: t, place } = a;
  if (q === p) return `${first(p)} is worried.`;
  if (q && q.condition !== 'able') return q.condition === 'dead' ? 'No plans.' : `${first(q)} is unconscious.`;
  if (q) return { bela: 'Bela is counting everyone.', nela: 'Nela is looking at small things.', orel: 'Orel has picked a target.', iva: 'Iva wants to jump over something.', marin: 'Marin is counting the exits.' }[q.id] ?? `${first(q)} is thinking about supper.`;
  if (t) return `${first(p)} learns nothing about the ${nameOf(t)}.`;
  if (isWater(w, place)) return 'Cold and brown.';
  if (isWall(w, place)) { const h = houseOf(w, place); return h?.fire ? 'It will not stand for long.' : h?.made === 'straw' ? 'An old straw roof.' : h ? 'Someone is at home.' : 'A solid wall.'; }
  const tile = tileAt(w, place);
  if (tile.ground === 'ice') return tile.snow ? 'Snow.' : 'Ice.';
  return tile.spill === 'oil' ? 'Oil.' : tile.spill === 'powder' ? 'Black powder.' : tile.fire ? 'Hot.' : tile.wet ? 'A puddle.' : tile.ash ? 'Ash.' : tile.grass ? 'Grass, dry on top.' : 'Ground.';
}
/** Remembers what somebody did to a thing or a place, although it changed nothing. */
export function mark(w: World, a: Aim, word: string): string {
  const id = a.thing?.id ?? `${a.place.x},${a.place.y}`, l = (w.marks[id] ?? []).filter((m) => word !== 'bandaged' || m !== TORN); if (!l.includes(word)) w.marks[id] = [...l, word].slice(-3);
  return titled(w, id, a.thing ? nameOf(a.thing) : isWater(w, a.place) ? 'river' : isWall(w, a.place) ? houseOf(w, a.place) ? 'house' : 'wall' : 'patch of ground');
}
/** A bandage across something that opens. */
function rip(x: Ctx, p: Person, t: Thing) {
  const l = x.w.marks[t.id]; if (!l?.includes('bandaged')) return;
  x.w.marks[t.id] = l.map((m) => (m === 'bandaged' ? TORN : m));
  say(x, { t: 'note', kind: 'rip', who: p.id, at: at(t), text: `The bandage on the ${nameOf(t)} tears.` }, p);
}
const TORN = 'badly bandaged';
/** Bandaged stack of crates. */
export const titled = (w: World, id: string, name: string) => { const t = [...(w.marks[id] ?? []), name].join(', ').replace(/, ([^,]*)$/, ' $1'); return t[0].toUpperCase() + t.slice(1); };
/** An order that cannot do anything. It is carried out all the same. */
export function inVain(x: Ctx, p: Person, what: 'tend' | 'goad' | 'coordinate' | 'rally' | 'tie', a: Aim) {
  const { person: q, thing: t, place } = a, n = first(p), wet = isWater(x.w, place), it = t ? `the ${nameOf(t)}` : wet ? 'the river' : isWall(x.w, place) ? 'the wall' : 'the ground';
  const tell = (text: string, label?: string) => say(x, { t: 'note', kind: 'quip', who: p.id, at: at(q ?? place), text, label }, p);
  if (what === 'goad') noise(x, place, 3); else if (what === 'coordinate') noise(x, place, 1);
  if (what === 'rally') return tell(`${n} gives a speech. Nobody hears it.`);
  if (q) {
    if (what === 'tie') return tell(q === p ? `${n} ties a good knot into their own belt.` : q.tied ? `${n} checks the knots.` : q.condition === 'able' ? `${first(q)} does not hold still for that.` : `${first(q)} is not going anywhere.`);
    if (q === p) return tell(what === 'goad' ? `${n} swears at nobody in particular.` : `${n} mutters something.`);
    if (q.condition !== 'able') return tell('No answer.');
    if (what === 'goad') return tell(q.faction === p.faction ? `${n} provokes ${first(q)}.` : `${first(q)} looks hurt.`);
    return tell(`“What?” says ${first(q)}.`);
  }
  if (what === 'tend' && t?.kind === 'geese') return tell(`${n} tries to bandage a goose. It bites.`);
  if (what === 'tie' && !t) return tell(wet ? 'The rope gets wet.' : `There is nothing to tie up.`);
  if (what === 'tend' && !t && wet) return tell('The bandage floats away.');
  tell({ tend: `${n} bandages ${it}.`, goad: `${n} insults ${it}.`, coordinate: `${n} explains the plan to ${it}.`, tie: `${n} ties a bow around ${it}.` }[what], `${mark(x.w, a, { tend: 'bandaged', goad: 'insulted', coordinate: 'well-informed', tie: 'gift-wrapped' }[what])}.`);
}
/** Pushing against something that is not going to move. */
export const stubborn = (p: Person, what: string) => `${first(p)} pushes against the ${what}. The ${what} wins.`;
