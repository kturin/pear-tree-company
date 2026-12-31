// The plain use of things, in words. What a pair of hands does with something, how a thing works, and how solid it is.
// Everybody in this world knows that much. What happens when two of these things meet is left to the player.
import type { Person, Thing, ThingKind, World } from './types.ts';
import { dirTo, distance, person, thing } from './world.ts';
import { THING_NAMES } from './data.ts';
import { LION, WHEEL } from './machines.ts';
import { isWall, isWater, onIce } from './world.ts';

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

/** How solid it is, and whether it can be moved. */
export function solid(t: Thing): string {
  const l: string[] = [];
  if (t.cover !== 'none') l.push(`${t.cover === 'high' ? 'High' : 'Low'} cover, stops up to ${t.guard} damage`);
  l.push(t.kind === 'gate' || t.mass === 'fixed' ? 'Cannot be moved' : t.mass === 'light' ? 'Can be picked up' : t.mass === 'medium' ? `Can be pushed${t.rolls ? ', and rolls' : ''}` : t.rolls ? 'Heavy, but it rolls' : 'Too heavy to push');
  if (t.toughness !== null) l.push(`Breaks after ${Math.max(1, Math.ceil(t.toughness))} damage`);
  return `${l.join('. ')}.`;
}
