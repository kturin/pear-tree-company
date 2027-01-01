import type { SkillId, Thing, ThingKind, WeaponKind } from './types.ts';

export const SIGHT = 24;
export const EARSHOT = 15;
export const SAFE_STAMINA = 100;
export const FUSE_TURNS = 2;
/** How far apart two people may stand to pass each other something. */
export const TOSS = 3;
export const RESCUE_ROUNDS = 3;
export const LAST = { smoke: 2, fire: 3, wet: 3 } as const;
/** Turns of the world that a house burns, and what fire takes from everything else in each of them. */
export const BURN = { house: 3, thing: 30, ember: 2, person: 30, wet: 5 } as const;
/** What smoke under a roof does to somebody who stands in it, or keeps low. Wet cloth takes 10 off. */
export const CHOKE = { standing: 20, low: 10, wet: 10 } as const;
export const HEAT = { spark: 1, flame: 2, blast: 3 } as const;

/** A bottle that bursts in the bag of somebody who is on fire. Each one hurts. */
export const BOTTLE = 30;
/** Cold water, for each turn in it: health, then stamina. And how many turns somebody can hold on. */
export const COLD = { health: 20, stamina: 40, turns: 3 } as const;
/** What a crowd does to everybody in it, once it has nowhere to go. */
export const CROWD = 15;
/** Stamina, then concentration. */
export type Cost = readonly [number, number];

// The rules say 25 for a strike in melee. With 35, somebody who crosses the yard can strike once instead of twice.
/** Tiles that somebody can walk in one turn, however fresh they are. */
export const FARTHEST = 18;
export const BASIC = {
  // Walking costs this for every three tiles, or part of them. With a load or a bad leg, for every tile.
  walk: [10, 1], crawl: [20, 2], jump: [20, 5], stance: [5, 1],
  'pick-up': [0, 5], drop: [0, 0],
  // Another weapon in the hand is a matter of attention: where is it, which way round, and who is looking? The same goes for passing things on.
  switch: [5, 20], draw: [0, 5], swap: [5, 10], throw: [10, 20], melee: [20, 35], shot: [0, 30],
  shove: [20, 10], use: [5, 20], tend: [5, 40], tie: [20, 50], nudge: [10, 10], dive: [20, 20], parry: [5, 20], slash: [25, 45],
} as const satisfies Record<string, Cost>;

export const SKILLS: Record<SkillId, { cost: Cost; kinetic: boolean; label: string; text: string }> = {
  hurl: { cost: [10, 40], kinetic: true, label: 'Hurl', text: 'Fling a small loose object at a target, without touching it. Up to 10 tiles, 30 damage.' },
  pull: { cost: [10, 15], kinetic: true, label: 'Pull', text: 'Drag a person or object 2 tiles closer, or yourself towards something heavier.' },
  'weighted-blow': { cost: [40, 35], kinetic: true, label: 'Weighted blow', text: 'Melee attack with 30 extra damage. Knocks the target back 2 tiles.' },
  deflect: { cost: [20, 35], kinetic: true, label: 'Deflect', text: 'Until your next turn, shots from the chosen side bend away from you and from companions beside you.' },
  read: { cost: [0, 15], kinetic: false, label: 'Read', text: 'Look closely. Tells what a person is about to do, or a fact about an object.' },
  spark: { cost: [5, 55], kinetic: true, label: 'Spark', text: 'A tiny flame on one spot in clear view. It lights fuses, powder, oil, straw and touch holes.' },
  tamper: { cost: [5, 35], kinetic: true, label: 'Tamper', text: 'Move one small part of something in clear view, such as a gunlock, a pin, a bung or a buckle.' },
  'point-out': { cost: [0, 15], kinetic: false, label: 'Point out', text: 'Shout and point. Soldiers in earshot learn where the target is. Market people who are called come to you, even if they were terrified.' },
  overwatch: { cost: [0, 35], kinetic: false, label: 'Overwatch', text: 'Watch an area until your next turn, and shoot the first enemy who moves in it. Needs a loaded weapon.' },
  'called-shot': { cost: [0, 55], kinetic: false, label: 'Called shot', text: 'Aim at the weapon or at a leg. No weapon, no attack. A bad leg halves the speed.' },
  swing: { cost: [25, 20], kinetic: true, label: 'Swing', text: 'Grab something overhead and swing up to 6 tiles.' },
  launch: { cost: [40, 35], kinetic: true, label: 'Launch', text: 'Push somebody or something 4 tiles, from a distance. You need something solid beside you to brace against.' },
  coordinate: { cost: [0, 30], kinetic: false, label: 'Coordinate', text: 'Give a companion 30 concentration.' },
  rally: { cost: [0, 35], kinetic: false, label: 'Rally', text: 'Companions in earshot get 20 stamina and 20 concentration. Once per mission.' },
  charge: { cost: [40, 10], kinetic: false, label: 'Charge', text: 'Run straight and push the first thing you meet.' },
  vault: { cost: [20, 5], kinetic: false, label: 'Vault', text: 'Cross low cover without stopping.' },
  heave: { cost: [40, 25], kinetic: false, label: 'Heave', text: 'Throw a medium object 3 tiles. 45 damage.' },
  goad: { cost: [0, 20], kinetic: false, label: 'Goad', text: 'Insult an enemy, who then comes closer to settle it by hand.' },
  'set-pike': { cost: [10, 35], kinetic: false, label: 'Brace', text: 'Until your next turn, the first enemy who comes within 2 tiles is hit and stopped. They cannot walk any farther in that turn.' },
  'close-ranks': { cost: [5, 20], kinetic: false, label: 'Close ranks', text: 'Adjacent allies share the best armour.' },
  volley: { cost: [0, 35], kinetic: false, label: 'Volley', text: 'Fire when a chosen ally fires.' },
};

/** What is only true for some weapons. `gaps`: armour does not help against it. `powder`: loud, smoky, and useless when wet. `quick`: in the hand at once. `both`: takes both hands. `long`: fits into no bag. */
type Manner = { gaps?: boolean; powder?: boolean; quick?: boolean; both?: boolean; long?: boolean };
/** `strike` is what a blow costs, `tires` what it takes from the stamina of whoever is hit. */
export const WEAPONS: Record<WeaponKind, { label: string; hit: number; tires: number; range: number; shot: boolean; steps: number; reload: Cost; strike: Cost } & Manner> = {
  fists: { label: 'fists', hit: 5, tires: 5, range: 1, shot: false, steps: 0, reload: [0, 0], strike: [10, 25] },
  dagger: { label: 'dagger', hit: 20, tires: 0, range: 1, shot: false, steps: 0, reload: [0, 0], strike: [10, 25] },
  cudgel: { label: 'cudgel', hit: 10, tires: 20, range: 1, shot: false, steps: 0, reload: [0, 0], strike: BASIC.melee },
  rapier: { label: 'rapier', hit: 25, tires: 0, range: 1, shot: false, steps: 0, reload: [0, 0], strike: BASIC.melee, gaps: true },
  sabre: { label: 'sabre', hit: 30, tires: 0, range: 1, shot: false, steps: 0, reload: [0, 0], strike: BASIC.melee },
  greatsword: { label: 'two-handed sword', hit: 40, tires: 0, range: 1, shot: false, steps: 0, reload: [0, 0], strike: [25, 40], both: true, long: true },
  pike: { label: 'pike', hit: 35, tires: 0, range: 2, shot: false, steps: 0, reload: [0, 0], strike: BASIC.melee, long: true },
  crossbow: { label: 'crossbow', hit: 25, tires: 0, range: 10, shot: true, steps: 1, reload: [10, 5], strike: BASIC.melee },
  pistol: { label: 'pistol', hit: 35, tires: 0, range: 4, shot: true, steps: 2, reload: [5, 30], strike: BASIC.melee, powder: true, quick: true },
  arquebus: { label: 'arquebus', hit: 55, tires: 0, range: 8, shot: true, steps: 2, reload: [10, 30], strike: BASIC.melee, powder: true, long: true },
};
/** Going round with the big sword: what everybody in reach takes, and what it costs to begin and to go on. */
export const SWEEP = { hit: 30, begin: [35, 45], on: [25, 5] } as const;
/** Tiles of a run with the sabre. */
export const RUN = 5;
/** Turns that somebody misses who is knocked out, counted with the one in which they get up. */
export const OUT = 2;

export const BLAST = { cask: { hit: 130, radius: 2 }, grenade: { hit: 80, radius: 1 } } as const;

const base: Omit<Thing, 'id' | 'kind' | 'x' | 'y'> = {
  holder: null, mass: 'light', rolls: false, cover: 'none', guard: 0, toughness: null, blocks: false,
  wood: false, burning: false, smoulders: false, fuel: 4, leaks: false, barred: 0, wet: false, dries: 0, loot: null, roped: false, rider: null, open: false, plated: 0, burnt: false, count: 1, fuse: null, hangs: null, weapon: null, skin: null, facing: -1, wound: 0, charged: false, shot: false, pulls: null, calm: 0,
};
const cask = { ...base, mass: 'medium', rolls: true, cover: 'low', guard: 30, toughness: 45, blocks: true, wood: true } as const;

export const THINGS: Record<ThingKind, Omit<Thing, 'id' | 'kind' | 'x' | 'y'>> = {
  'powder-cask': cask, 'oil-cask': cask, 'water-barrel': cask,
  'low-wall': { ...base, mass: 'fixed', cover: 'low', guard: 60, blocks: true },
  crate: { ...base, mass: 'heavy', cover: 'high', guard: 45, toughness: 90, blocks: true, wood: true },
  crane: { ...base, mass: 'fixed', blocks: true, wood: true },
  gate: { ...base, mass: 'fixed', cover: 'high', guard: 45, toughness: 90, blocks: true, wood: true, barred: 2 },
  ruin: { ...base, mass: 'fixed', cover: 'low', guard: 45, blocks: true },
  panel: { ...base, mass: 'fixed', cover: 'high', guard: 45, toughness: 90, blocks: true, wood: true },
  door: { ...base, mass: 'fixed', cover: 'high', guard: 45, toughness: 90, blocks: true, wood: true },
  'iron-door': { ...base, mass: 'fixed', cover: 'high', guard: 60, toughness: 100, blocks: true, plated: 80 },
  copper: { ...base, mass: 'fixed', cover: 'high', guard: 60, blocks: true },
  chest: { ...base, mass: 'medium', cover: 'low', guard: 45, blocks: true },
  beam: { ...base, mass: 'heavy', cover: 'low', guard: 45, toughness: 90, blocks: true, wood: true },
  table: { ...base, mass: 'medium', cover: 'low', guard: 25, toughness: 45, blocks: true, wood: true },
  stall: { ...base, mass: 'heavy', cover: 'low', guard: 25, toughness: 60, blocks: true, wood: true },
  brazier: { ...base, mass: 'medium', toughness: 30, blocks: true, guard: 0 },
  geese: { ...base, mass: 'medium', cover: 'low', guard: 10, toughness: 30, blocks: true, wood: true },
  line: { ...base },
  tool: { ...base },
  sledge: { ...base, mass: 'medium', rolls: true, cover: 'low', guard: 10, toughness: 60, blocks: true, wood: true },
  barge: { ...base, mass: 'fixed', cover: 'high', guard: 60, blocks: true },
  pile: { ...base, mass: 'fixed', blocks: true },
  branch: { ...base, mass: 'light' },
  cart: { ...base, mass: 'heavy', rolls: true, cover: 'low', guard: 30, toughness: 45, blocks: true, wood: true },
  logs: { ...base, mass: 'heavy', cover: 'low', guard: 45, toughness: 90, blocks: true, wood: true },
  vat: { ...base, mass: 'heavy', cover: 'low', guard: 45, toughness: 90, blocks: true, wood: false },
  rack: { ...base, mass: 'medium', cover: 'low', guard: 25, toughness: 30, blocks: true, wood: true },
  hay: { ...base, mass: 'heavy', cover: 'high', guard: 25, toughness: 60, blocks: true, wood: true },
  tree: { ...base, mass: 'fixed', cover: 'high', guard: 45, blocks: true, wood: true },
  well: { ...base, mass: 'fixed', cover: 'low', guard: 60, blocks: true },
  fence: { ...base, mass: 'fixed', cover: 'low', guard: 25, toughness: 45, blocks: true, wood: true },
  net: { ...base, mass: 'heavy' },
  rubble: { ...base, mass: 'heavy', cover: 'low', guard: 60, blocks: true },
  ox: { ...base, mass: 'heavy', cover: 'low', guard: 30, blocks: true, facing: 0 },
  cannon: { ...base, mass: 'heavy', rolls: true, cover: 'low', guard: 45, blocks: true, facing: 0 },
  ball: { ...base },
  lion: { ...base, mass: 'heavy', rolls: true, cover: 'low', guard: 45, toughness: 90, blocks: true, wood: true, facing: 0 },
  pump: { ...base, mass: 'heavy', rolls: true, cover: 'low', guard: 30, toughness: 90, blocks: true, wood: true, facing: 0, wound: 3 },
  flywheel: { ...base, mass: 'fixed', cover: 'low', guard: 45, blocks: true },
  stone: { ...base, rolls: true },
  grenade: { ...base, rolls: true },
  weapon: { ...base },
};

/** Names of things that only look different. */
export const SKINS: Record<string, string> = { fish: 'fish stall', cart: 'cabbage cart', wash: 'washing line', skiff: 'boat under repair', traps: 'stack of eel traps', stall: 'cloth stall', dummy: 'straw man', sill: 'window', coffin: 'coffin' };
export const THING_NAMES: Record<ThingKind, string> = {
  'powder-cask': 'powder cask', 'oil-cask': 'oil cask', 'water-barrel': 'water barrel', 'low-wall': 'stone wall',
  crate: 'stack of crates', crane: 'crane post', net: 'net of stone', rubble: 'pile of stone', stone: 'stone',
  grenade: 'grenade', weapon: 'weapon', gate: 'gate', ruin: 'burned wall', panel: 'timber wall', door: 'door', 'iron-door': 'back door', copper: 'brewing copper', chest: 'pay chest', beam: 'burning gallery', table: 'table', stall: 'market stall', brazier: 'sausage brazier', geese: 'crate of geese', line: 'rope on the wall', tool: 'bundle', sledge: 'sledge', barge: 'sunken barge', pile: 'boom pile', branch: 'fir branch', cart: 'cart', logs: 'stack of logs', vat: 'tanning vat', rack: 'rack of hides', hay: 'hay stack',
  ox: 'ox', cannon: 'cannon', ball: 'cannonball', lion: 'clockwork lion', pump: 'fire engine', flywheel: 'flywheel',
  tree: 'tree', well: 'well', fence: 'fence',
};

export const fullHealth = (p: { physical: number }) => 100 + 10 * (p.physical - 1);
export const fullStamina = fullHealth;
export const fullConcentration = (p: { mental: number }) => 100 + 10 * (p.mental - 1);
export const staminaRegain = (p: { physical: number }) => 20 + 2 * (p.physical - 1);
export const concentrationRegain = (p: { mental: number }) => 65 + 5 * (p.mental - 1);
export const kineticReach = (p: { kinetic: number }) => 4 + 2 * p.kinetic;
export const preciseReach = (p: { kinetic: number; mental: number }) => Math.min(kineticReach(p), 2 + 2 * p.mental);
