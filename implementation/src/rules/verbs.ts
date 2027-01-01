// The plain use of things, in words. What a pair of hands does with something, how a thing works, and how solid it is.
// Everybody in this world knows that much. What happens when two of these things meet is left to the player.
import type { Person, Thing, ThingKind, ToolKind, WeaponKind, World } from './types.ts';
import { dirTo, distance, person, thing } from './world.ts';
import { THING_NAMES } from './data.ts';
import { LION, WHEEL } from './machines.ts';
import { hostile, isWall, isWater, onIce } from './world.ts';

export const TOWARDS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
const first = (p: Person) => p.name.replace(/^(Brother \w+|\S+).*$/, '$1');
const beside = (w: World, p: Person, t: Thing, kind: ThingKind) => w.things.some((o) => o.kind === kind && !o.holder && !o.wet && (distance(w, o, t) <= 1 || distance(w, o, p) <= 1));

/** What "Interact" means for this pair of hands and this target, right now. */
export function verb(w: World, p: Person, target: string): string {
  const q = person(w, target), t = thing(w, target);
  if (q) {
    const n = first(q);
    if (q === p || q.id === p.id) return 'Check your pockets';
    if (q.inWater) return `Pull ${n} out of the water`;
    if (q.condition === 'dead') return `Search ${n}`;
    if (q.tied && !hostile(w, p, q)) return `Untie ${n}`;
    if (q.condition === 'down') return p.carries ? `Hold ${n}'s hand` : `Carry ${n}`;
    if (q.faction === 'folk') return `Take ${n} by the hand`;
    return q.faction === p.faction ? `Pat ${n} on the shoulder` : `Pick ${n}'s pockets`;
  }
  if (!t) {
    const [x, y] = target.split(',').map(Number), at = { x, y }; if (Number.isNaN(y)) return 'Interact';
    return isWall(w, at) ? 'Knock on the wall' : isWater(w, at) ? 'Splash your face' : onIce(w, at) ? 'Knock on the ice' : 'Look at the ground';
  }
  const held = p.holding ? thing(w, p.holding) : undefined, away = dirTo(p, t), near = distance(w, p, t) <= 1, turn = near && away >= 0 && t.facing !== away;
  if (!near && (t.kind === 'cannon' && held?.kind !== 'ball' || t.kind === 'lion' || t.kind === 'pump')) return `Use the ${THING_NAMES[t.kind]}`;
  switch (t.kind) {
    case 'cannon': return held?.kind === 'ball' ? 'Load the cannonball' : turn ? `Turn the cannon to the ${TOWARDS[away]}` : !t.charged && beside(w, p, t, 'powder-cask') ? 'Fill in powder' : 'Look into the barrel';
    case 'lion': return turn ? `Turn the lion to the ${TOWARDS[away]}` : t.wound >= LION.turns ? 'Let the lion go' : 'Wind up the lion';
    case 'pump': return turn ? `Turn the fire engine to the ${TOWARDS[away]}` : !t.wound && beside(w, p, t, 'water-barrel') ? 'Fill in water' : 'Work the lever';
    case 'flywheel': return t.wound >= WHEEL.full ? 'Touch the wheel' : 'Turn the crank';
    case 'ox': return 'Calm the ox';
    case 'powder-cask': case 'oil-cask': case 'water-barrel': return t.leaks ? 'Push the bung back in' : 'Pull the bung out';
    case 'crane': return 'Pull the pin'; case 'copper': return 'Open the tap'; case 'geese': return 'Open the crate';
    case 'door': return t.open ? 'Shut the door' : 'Open the door'; case 'iron-door': return 'Knock on the door'; case 'gate': return 'Lift the bar';
    case 'crate': case 'cart': return t.skin === 'dummy' ? 'Straighten the dummy' : 'Search'; case 'chest': return 'Lift the chest';
    case 'sledge': return p.tows === t.id ? 'Let go of the rope' : 'Take the rope';
    case 'hay': return 'Hide in the hay'; case 'well': return 'Draw water'; case 'tree': return 'Shake the tree';
    case 'fence': case 'low-wall': case 'logs': case 'rubble': case 'ruin': return t.skin === 'sill' ? 'Climb through' : 'Climb over'; case 'rack': return 'Look through the rack';
    case 'brazier': return 'Take a sausage'; case 'stall': case 'table': return t.skin === 'coffin' ? 'Look into the coffin' : 'Look through it'; case 'vat': return 'Stir the vat';
    default: return 'Take a closer look';
  }
}

/** How a thing works. One plain fact or two, as anybody would tell a child. */
export const WORKS: Partial<Record<ThingKind, string>> = {
  cannon: 'It takes three things to fire: powder, a ball, and a flame at the touch hole. Pick up a cannonball and interact with the cannon to load it. An empty barrel can be filled from a powder cask beside it. Interacting with empty hands turns the muzzle away from you, so stand on the opposite side.',
  ball: 'Pick it up, then interact with a cannon to load it.',
  lion: 'Interact to wind it up. Once fully wound, it walks where it looks. It turns away from whoever pushes.',
  pump: 'Interact to work the lever. It shoots water in the direction it faces, and is filled from a water barrel beside it.',
  flywheel: 'Interact to turn the crank. While it turns, kinetics close to it need less stamina.',
  crane: 'The pin holds the load. Interact to pull it.', ox: 'Runs from loud noise and fire, and pulls its cart along. Interact to calm it.',
  'powder-cask': 'Explodes if it catches fire.', 'oil-cask': 'Oil makes the ground slippery, and it burns.', 'water-barrel': 'Water puts out fire.',
  gate: 'The bar has to be lifted several times before it falls. Interact to lift it. A crowbar does it faster.', door: 'Interact to open or shut it.', 'iron-door': 'Interact to knock.',
  hay: 'Interact to hide in it. Dry hay burns.', chest: 'Interact to lift it. It needs both hands.', sledge: 'Interact to take the rope. It follows whoever holds it.', well: 'Interact to draw water.',
  grenade: 'Light it, then throw it. The fuse burns for two turns.', stone: 'Can be thrown.', brazier: 'Hot coals. They burn whatever they fall on.', geese: 'Loud, if they get out.', copper: 'Interact to open the tap.',
};

/** What is special about a weapon, and what it lets somebody do. */
export const MANNER: Record<WeaponKind, string> = {
  fists: 'Hits cost less, hurt little, and wear the other one out. Whoever has no stamina left after a blow is knocked out.',
  dagger: 'Quick: a strike costs less than with other weapons. Strikes at an enemy who leaves your side. Use it from the inventory to cut ropes and fuses, or to steal from the bag of somebody who has not noticed you.',
  cudgel: 'Hurts little, but wears the other one out, through armour as well. Whoever has no stamina left after a blow is knocked out. Strikes at an enemy who leaves your side.',
  rapier: 'Finds the gaps: armour does not help against it. Order Parry: turn the next blow aside and strike back. Strikes at an enemy who leaves your side.',
  sabre: 'Order Slash in passing: run up to 5 tiles and strike everybody you pass. Strikes at an enemy who leaves your side. Use it from the inventory to cut ropes and fuses.',
  greatsword: 'Order Sweep: hit everybody beside you, friend or foe, and whoever comes close until your next turn. Strikes at an enemy who leaves your side. Needs both hands, and is too long for a bag.',
  pike: 'Reaches over one tile. Order Brace: hit and stop the first enemy who comes within reach. Strikes at an enemy who leaves your side. Too long for a bag.',
  crossbow: 'Quiet. Shoots up to twice its range for more concentration. Has to be reloaded after each shot, which is quick and needs a quiver.',
  pistol: 'Drawn and put away in a moment. Loud, and leaves smoke. Shoots up to twice its range for more concentration. Reloading takes two steps and a lot of concentration. Does not fire when it is wet.',
  arquebus: 'Hits hardest. Loud, and leaves smoke. Shoots up to twice its range for more concentration. Reloading takes two steps and a lot of concentration. Does not fire when it is wet. Too long for a bag.',
};
/** What an item lets somebody do. As everywhere, how it works by itself, and not what it might be combined with. */
export const USES: Partial<Record<ToolKind, string>> = {
  quiver: 'Needed to reload a crossbow. The bolts do not run out.',
  rope: 'Gets you over a wall, pulls things and people closer from up to 5 tiles away, and ties up somebody who is knocked out. Not used up.',
  crowbar: 'Opens what is barred, nailed or stuck, faster than bare hands.',
  skin: 'Pour the water out beside you, and fill the skin again at a well, a river or a barrel.',
  spikes: 'You do not slide on ice.',
  whistle: 'Bystanders in earshot who can move come to you. As loud as a gun.',
  bottle: 'Can be filled, emptied, drunk from or thrown. It breaks where it lands. Brandy and oil burn.',
  stone: 'Can be thrown, or hurled by a kinetic. Makes a noise where it lands.',
  tinderbox: 'Strikes a spark on what is beside you.',
  blanket: 'Puts out a small fire beside you, or keeps somebody who is down from dying. Then it is used up.',
  sausage: 'Gives back 30 stamina to whoever eats it.',
  flour: 'Makes a white cloud where it bursts.',
  cards: 'Can be played with anybody beside you who is not your enemy.',
  goose: 'Loud, and not on your side.',
  bandage: 'Needed to tend a wound, which gives back 30 health once per person and mission. Not used up.',
};
/** How solid it is, and whether it can be moved. */
export function solid(t: Thing): string {
  const l: string[] = [];
  if (t.cover !== 'none') l.push(`${t.cover === 'high' ? 'High' : 'Low'} cover, stops up to ${t.guard} damage`);
  l.push(t.kind === 'gate' || t.mass === 'fixed' ? 'Cannot be moved' : t.mass === 'light' ? 'Can be picked up' : t.mass === 'medium' ? `Can be pushed${t.rolls ? ', and rolls' : ''}` : t.rolls ? 'Heavy, but it rolls' : 'Too heavy to push');
  if (t.toughness !== null) l.push(`Breaks after ${Math.max(1, Math.ceil(t.toughness))} damage`);
  return `${l.join('. ')}.`;
}
