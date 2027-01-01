// The state of the world is plain data. Only `resolve` produces a new one.
export type Pos = { x: number; y: number };
/** `folk` are people who want nothing but to get away. */
export type FactionId = 'team' | 'red' | 'blue' | 'folk';
export type WeaponKind = 'fists' | 'dagger' | 'cudgel' | 'rapier' | 'sabre' | 'greatsword' | 'pike' | 'crossbow' | 'pistol' | 'arquebus';

export type Weapon = {
  kind: WeaponKind;
  /** Reload steps still missing. 0 means loaded, or that it needs no loading. */
  unloaded: number;
  jammed: boolean;
};

export type SkillId =
  | 'hurl' | 'pull' | 'weighted-blow' | 'deflect' | 'read' | 'spark' | 'tamper'
  | 'point-out' | 'overwatch' | 'called-shot'
  | 'swing' | 'launch' | 'coordinate' | 'rally'
  | 'charge' | 'vault' | 'heave' | 'goad' | 'set-pike' | 'close-ranks' | 'volley';

/** Tools enable something. They never change what somebody is. */
export type ToolKind = 'rapier' | 'sabre' | 'dagger' | 'cudgel' | 'crossbow' | 'pistol' | 'quiver' | 'rope' | 'crowbar' | 'skin' | 'spikes' | 'whistle' | 'bottle' | 'stone'
  | 'sausage' | 'goose' | 'flour' | 'blanket' | 'tinderbox' | 'cards' | 'bandage';
/** What is in a bottle. Without anything, it is empty. */
export type Liquid = 'brandy' | 'oil' | 'water' | 'powder' | 'brew' | 'beer';
/** What lies on the shelves of the camp. A bottle is listed by what it holds. */
export type ItemId = Exclude<ToolKind, 'bottle'> | 'greatsword' | 'brandy' | 'oil' | 'bottle';
export type Tool = { kind: ToolKind; full?: boolean; holds?: Liquid; weapon?: Weapon };

export type Prepared =
  | { kind: 'overwatch'; at: Pos; radius: number }
  | { kind: 'deflect'; from: number; bend: 'left' | 'right' }
  | { kind: 'set-pike' }
  | { kind: 'parry' }
  /** `hit` are the people who have been struck already, until the next turn. */
  | { kind: 'sweep'; hit: string[] }
  | { kind: 'volley'; ally: string }
  | null;

export type Known = { x: number; y: number; round: number };

export type Person = {
  id: string; name: string; role: string; faction: FactionId;
  x: number; y: number; low: boolean;
  physical: number; mental: number; kinetic: number;
  health: number; stamina: number; concentration: number;
  /** Stamina spent since the start of this person's turn. */
  spent: number;
  /** Tiles walked since then. */
  walked: number;
  armour: number;
  weapon: Weapon | null;
  grenades: number;
  /** Id of a light thing in the free hand. */
  holding: string | null;
  skills: SkillId[];
  prepared: Prepared;
  /** The big sword is still in motion from the last turn, so going on is only a matter of breath. */
  swinging: boolean;
  condition: 'able' | 'down' | 'dead';
  roundsLeft: number; stable: boolean;
  /** Knocked out: down without a wound. How often their side begins a turn before they get up again. */
  out: number;
  /** Hands and feet are tied. Lasts until a friend unties them. */
  tied: boolean;
  tended: boolean; legHurt: boolean;
  /** Slow because of an open buckle, not because of a wound. */
  breeches: boolean;
  hat: boolean;
  /** In the hay. Nobody farther than a tile away can tell, until this person does something. */
  hidden: boolean;
  /** From the camp, or found. Together with the weapon in the hand, there is room for ten. */
  tools: Tool[];
  /** The last round in which somebody helped this person to think. */
  roused: number;
  rallied: boolean;
  /** Which figure to draw. Without it, the one with the same id. */
  look?: string;
  /** Somebody who is down, on this person's shoulders. */
  carries: string | null;
  /** The sledge whose rope this person holds. */
  tows: string | null;
  /** Turns of the world until the clothes are dry. */
  wet: number;
  /** Too frightened to move, until somebody takes them by the hand or shouts at them. */
  frozen: boolean;
  /** Running from a loud noise, whatever anybody says. */
  panic: { from: Pos; until: number } | null;
  /** Where somebody was told to go: a place, or after a person. */
  bound: { to: Pos | string; until: number } | null;
  /** Down in the well, holding on to the rope. */
  inWell: boolean;
  /** Turns left in the river before the current wins. 0 means dry land, or ice that holds. */
  inWater: number;
  /** Armour borrowed through Close ranks. */
  sharedArmour: number;
  goadedBy: string | null;
  /** Answer someone who walks away with a melee attack. */
  answers: boolean;
  caution: number;
  /** Fuses this person already paid the extra concentration for, this turn. */
  handled: string[];
  /** Where this person started. The computer uses it as a post to hold. */
  post: Pos;
};

export type ThingKind =
  | 'powder-cask' | 'oil-cask' | 'water-barrel' | 'low-wall' | 'crate' | 'crane' | 'net' | 'rubble'
  | 'gate' | 'ruin' | 'panel' | 'door' | 'iron-door' | 'copper' | 'chest' | 'beam' | 'table' | 'stall' | 'brazier' | 'geese' | 'line' | 'tool' | 'sledge' | 'barge' | 'pile' | 'branch' | 'cart' | 'logs' | 'vat' | 'rack' | 'hay' | 'tree' | 'well' | 'fence'
  | 'ox' | 'cannon' | 'ball' | 'lion' | 'pump' | 'flywheel'
  | 'stone' | 'grenade' | 'weapon';
export type Mass = 'light' | 'medium' | 'heavy' | 'fixed';

export type Thing = {
  id: string; kind: ThingKind; x: number; y: number;
  holder: string | null;
  mass: Mass; rolls: boolean;
  cover: 'none' | 'low' | 'high';
  guard: number;
  /** null: cannot break. */
  toughness: number | null;
  /** Nobody can walk onto its tile. */
  blocks: boolean;
  wood: boolean;
  burning: boolean;
  /** It is smouldering. In the next world turn it burns. */
  smoulders: boolean;
  /** Rounds that something burns which fire cannot destroy. */
  fuel: number;
  /** The bung is out. It loses its contents wherever it goes. */
  leaks: boolean;
  /** Handgrips until it opens. Only for the gate. */
  barred: number;
  wet: boolean;
  /** Turns of the world until it is dry again. */
  dries: number;
  /** Something useful inside, for whoever looks. A tool on the ground is only that. */
  loot: Tool | null;
  /** A rope hangs down into it. Only for the well. */
  roped: boolean;
  /** Who lies on it. Only for the sledge. */
  rider: string | null;
  /** Only for doors. */
  open: boolean;
  /** A hit weaker than this does nothing at all. */
  plated: number;
  /** A tree after the fire. */
  burnt: boolean;
  /** Stones in a pile. */
  count: number;
  fuse: { left: number; owner: FactionId; litBy: string; litRound: number } | null;
  /** Levels above the ground while hanging, and what holds it. */
  hangs: { level: number; by: string } | null;
  weapon: Weapon | null;
  /** The same kind of thing, but one that looks like something else and has its own name. */
  skin: string | null;
  /** Where the front of it points, as a direction. -1: it has no front. */
  facing: number;
  /** How far a spring is wound, how fast a wheel turns, or how much water is left. */
  wound: number;
  /** A cannon: powder in it, and a ball in front of the powder. */
  charged: boolean; shot: boolean;
  /** The cart behind an ox, and the last round in which nothing can frighten it. */
  pulls: string | null; calm: number;
};

export type Tile = {
  height: number;
  /** Deep water cannot be entered, but does not block sight. */
  ground: 'dirt' | 'wood' | 'wall' | 'water' | 'ice';
  /** How much the ice carries. A person who stands weighs 2, one who lies down 1. */
  ice: number;
  /** Nobody can see how thick the ice is below snow. */
  snow: boolean;
  fire: number; smoke: number; wet: number;
  spill: 'none' | 'oil' | 'powder' | 'water' | 'straw' | 'brandy';
  /** Turns during which flour hangs in the air here. */
  flour: number;
  toughness: number;
  /** Dry grass. It burns only if somebody lights it, or fans a fire into it. */
  grass: boolean;
  smoulders: boolean;
  /** What burns here is oil, and oil floats. */
  slick: boolean;
  ash: boolean;
  /** Under a roof. Smoke does not leave by itself. */
  roof: boolean;
};

/** A house fills its tiles with wall until its roof falls in. */
export type House = {
  sprite: string; x: number; y: number; w: number; h: number;
  /** Straw catches from a spark, timber needs a flame, stone does not care. */
  made: 'straw' | 'timber' | 'stone';
  smoulders: boolean; wet: number;
  /** Turns until the roof falls in. 0 while it does not burn. */
  fire: number;
  fallen: boolean;
};

export type MissionId = 'camp' | 'weigh' | 'yard' | 'fair' | 'lodge' | 'inn' | 'ice';
export type World = {
  mission: MissionId;
  /** How this ends: everybody on the gate tiles, everybody out from under the roof, the market people out of the way, or the sledge across. */
  goal: 'gate' | 'outside' | 'folk' | 'across' | 'stand';
  /** The river throws off its ice, row by row from the north: from which round, how far it has come, and how fast it goes. */
  breakup: { from: number; row: number; step: number } | null;
  /** Help that comes some rounds after the first loud noise. `heard` is the round of that noise. */
  /** What has been done to things and places without any effect, by id or place: a crate can be bandaged. */
  marks: Record<string, string[]>;
  relief: { heard: number | null; wait: number; people: Person[]; bell: string; text: string } | null;
  /** A ferry that leaves some rounds after the first loud noise it hears. `landing` is the way out that goes with it. */
  ferry: { at: Pos; hears: number; wait: number; casts: number | null; gone: boolean; landing: Pos[] } | null;
  /** Pairs of sides that fight each other, such as "red-team". Everybody else is neutral. */
  feuds: string[];
  /** After rain, wood, hay and thatch under the open sky do not catch from an ordinary flame. The mission decides. */
  weather: 'dry' | 'damp';
  /** The world does not wait. Each step happens at the end of its round, and at the end it is too late. `patient`: somebody dies then. `leave`: whatever the company came for is gone. */
  clock: { kind: 'patient' | 'leave'; steps: { round: number; text: string; cue: string; scar?: string }[]; end: number; last: string; over: boolean } | null;
  /** How many steps of a tutorial are done. */
  lesson: number;
  /** What the story will remember of this job. Nothing in a mission depends on it. */
  scars: string[];
  /** How many market people have to get away. */
  need: number;
  /** Who has to be brought across. */
  patient: string | null;
  /** Market people who got away. */
  away: { id: string; name: string }[];
  /** The round after which the roof comes down. 0 means never. */
  doom: number;
  /** What comes down from above, and when. */
  falls: { round: number; places: Pos[]; warning: string; text: string; fire: number }[];
  /** Friends outside work on this door, and will have it open at the end of that round. */
  help: { door: string; round: number } | null;
  houses: House[];
  width: number; height: number;
  tiles: Tile[];
  people: Person[];
  things: Thing[];
  round: number;
  /** Turn order and whose turn it is. */
  order: FactionId[];
  turn: FactionId | 'world';
  /** Everyone who can walk has to get here. */
  gate: Pos[];
  /** Where the garrison stands to keep people from getting there. */
  hold: Pos[];
  /** Where a side wants to be when it knows of no enemy. Without it, people keep their post. */
  goals: Partial<Record<FactionId, Pos>>;
  /** Places that people look into when they are searching for somebody. */
  watch: Pos[];
  /** What each side remembers about people it cannot see at the moment. */
  known: Record<FactionId, Record<string, Known>>;
  kineticSeen: Record<FactionId, boolean>;
  /** The last strange noise a side heard while it knew of no enemy. People go and look. */
  heard: Partial<Record<FactionId, Known>>;
  factsRead: number;
  factsThisRound: string[];
  factsOf: Record<string, number>;
  status: 'playing' | 'won' | 'lost';
  nextId: number;
};

export type Action =
  | { type: 'walk' | 'crawl'; who: string; path: Pos[] }
  | { type: 'jump'; who: string; to: Pos }
  | { type: 'stance'; who: string }
  | { type: 'pick-up'; who: string; item: string }
  | { type: 'drop'; who: string }
  | { type: 'throw'; who: string; to: Pos }
  | { type: 'attack'; who: string; target: string }
  | { type: 'shoot-at'; who: string; to: Pos }
  | { type: 'shove'; who: string; target: string }
  | { type: 'use'; who: string; what: 'clear-jam' | 'light-grenade' }
  | { type: 'handle'; who: string; target: string }
  | { type: 'tend'; who: string; target: string }
  | { type: 'tie'; who: string; target: string }
  | { type: 'reload'; who: string }
  | { type: 'nudge'; who: string; target: string; dir: number }
  | { type: 'gust'; who: string; at: Pos; dir: number }
  | { type: 'hurl'; who: string; item: string; target: string }
  | { type: 'pull'; who: string; target: string }
  | { type: 'weighted-blow'; who: string; target: string }
  | { type: 'deflect'; who: string; from: number; bend: 'left' | 'right' }
  | { type: 'read'; who: string; target: string }
  | { type: 'spark'; who: string; target: string }
  | { type: 'tamper'; who: string; target: string }
  | { type: 'point-out'; who: string; target: string; to: FactionId }
  | { type: 'overwatch'; who: string; at: Pos }
  | { type: 'called-shot'; who: string; target: string; part: 'held' | 'leg' | 'rope' }
  | { type: 'charge'; who: string; dir: number }
  | { type: 'vault'; who: string; to: Pos }
  | { type: 'heave'; who: string; item: string; to: Pos }
  | { type: 'goad'; who: string; target: string }
  | { type: 'swing'; who: string; to: Pos }
  | { type: 'launch'; who: string; target: string; dir: number }
  | { type: 'coordinate'; who: string; target: string }
  | { type: 'rally'; who: string }
  | { type: 'tool'; who: string; tool: ToolKind; target: string; slot?: number }
  | { type: 'take-out'; who: string; slot: number }
  /** What is in the free hand goes into the bag first. `weapon` means the weapon, whatever else the hands hold. */
  | { type: 'stow'; who: string; weapon?: boolean }
  /** A slot is a place in the bag. -1 is the weapon in the hand. */
  | { type: 'give'; who: string; slot: number; target: string }
  /** One thing goes there, another one comes back. Without a `slot` of one's own, it is only taken. */
  | { type: 'swap'; who: string; slot: number | null; target: string; theirs: number }
  | { type: 'leave'; who: string; slot: number }
  | { type: 'set-pike'; who: string }
  | { type: 'parry'; who: string }
  | { type: 'sweep'; who: string }
  | { type: 'slash'; who: string; path: Pos[] }
  | { type: 'close-ranks'; who: string }
  | { type: 'volley'; who: string; ally: string }
  | { type: 'dive'; who: string; to: Pos };

/** One thing that happened. The view animates these, the log prints `text`. */
export type Entry = {
  t: 'step' | 'shot' | 'throw' | 'harm' | 'push' | 'fall' | 'blast' | 'flash' | 'smoke' | 'fire' | 'down' | 'dead'
   | 'break' | 'melee' | 'noise' | 'note' | 'pay' | 'gust' | 'soak' | 'miss';
  text?: string;
  who?: string; thing?: string;
  from?: Pos; at?: Pos;
  n?: number; radius?: number; kind?: string;
  /** What pops up where it happened, if that is not the text itself. */
  label?: string;
  /** Sides that could see it happen. Without it, everybody may know. */
  seenBy?: FactionId[];
};

/** Chance, passed in from outside so that resolving stays predictable. */
export type Variation = {
  /** Whole percentage from -20 to 20. */
  harm(): number;
  /** -1, 0 or 1 tiles. */
  tiles(): number;
};

export type Resolved =
  | { ok: true; world: World; record: Entry[] }
  | { ok: false; reason: string };
