// GENERATED STUB: the people, and the words about them, were written by Codex and Claude, two AI models. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
// The people of the Pear Tree Company, and what is on the shelves of their camp.
import type { ItemId, Person, Pos, Tool, ToolKind, WeaponKind } from '../rules/types.ts';
/** Places in a bag. The weapon in the hand takes one of them. */
export const SLOTS = 10;
import { WEAPONS } from '../rules/data.ts';
import { makePerson, type Sheet } from './person.ts';

const s = (id: string, name: string, role: string, pmk: [number, number, number], armour: number, skills: Sheet['skills']): Omit<Sheet, 'x' | 'y' | 'weapon'> => ({ id, name, role, faction: 'team', physical: pmk[0], mental: pmk[1], kinetic: pmk[2], armour, skills });
/** The five of the story primer. */
export const COMPANY = [
  s('bela', 'Bela Serrat', 'Bulwark', [4, 1, 2], 10, ['hurl', 'pull', 'weighted-blow', 'deflect']),
  s('nela', 'Nela Venn', 'Saboteur', [2, 3, 2], 0, ['hurl', 'read', 'spark', 'tamper']),
  s('orel', 'Orel Kast', 'Marksman', [3, 3, 1], 0, ['hurl', 'point-out', 'overwatch', 'called-shot']),
  s('iva', 'Iva Rell', 'Mover', [2, 1, 4], 0, ['hurl', 'pull', 'vault', 'swing', 'launch']),
  s('marin', 'Marin Sova', 'Strategist', [1, 5, 1], 0, ['read', 'point-out', 'goad', 'coordinate', 'rally']),
];
/** What the game says about them in the camp. It describes, and does not advise. */
export const ABOUT: Record<string, string> = {
  bela: 'Worries about everybody at the edges. Has worked out how many sheets.', nela: 'Can make a very small movement in a very great hurry.', orel: 'Will wait all morning, and interrupt a story three words in.',
  iva: 'Loves a crowd. Lands with a little skip, and both arms out.', marin: 'A beautiful voice, eight toes, and everybody\'s full title when he is frightened.',
};
export type Member = { id: string; kit: ItemId[] };
export type Party = Member[];
export const WEAPON_ITEMS: ItemId[] = ['sabre', 'rapier', 'greatsword', 'dagger', 'cudgel', 'crossbow', 'pistol'];
/** Which thing in a bag is the weapon in the hand. What is too long for a bag has to be, or else the first one. */
export const handOf = (kit: ItemId[]) => { const long = kit.findIndex((k) => WEAPON_ITEMS.includes(k) && WEAPONS[k as WeaponKind].long); return long >= 0 ? long : kit.findIndex((k) => WEAPON_ITEMS.includes(k)); };
/** How it looks on the shelf, and how much of it there is. What it does is in verbs.ts. */
export const ITEMS: Record<ItemId, { label: string; look: string; stock: number }> = {
  crossbow: { label: 'Crossbow', look: 'It belonged to a duke\'s gamekeeper.', stock: 2 },
  quiver: { label: 'Quiver', look: 'Twenty bolts.', stock: 2 },
  sabre: { label: 'Sabre', look: 'Nine notches on the guard.', stock: 3 },
  rapier: { label: 'Rapier', look: 'Won at cards from a man who did not need it any more.', stock: 1 },
  greatsword: { label: 'Two-handed sword', look: 'As tall as Bela. It came with a mercenary, who left without it.', stock: 1 },
  pistol: { label: 'Pistol', look: 'A wheellock with a bone inlay. The key hangs on a string.', stock: 1 },
  dagger: { label: 'Dagger', look: 'Good steel, sharpened too often.', stock: 5 },
  cudgel: { label: 'Cudgel', look: 'Ash wood with a leather loop. Bela calls it the polite one.', stock: 2 },
  bandage: { label: 'Bandages', look: 'Clean linen, rolled by Bela. It used to be a tablecloth.', stock: 3 },
  rope: { label: 'Rope with an anchor', look: 'Twenty paces of rope with a small boat anchor.', stock: 2 },
  crowbar: { label: 'Crowbar', look: 'Kept from the first contract.', stock: 1 },
  skin: { label: 'Water skin', look: 'Goat leather. Holds water for a day.', stock: 3 },
  spikes: { label: 'Boot spikes', look: 'Iron claws on leather straps.', stock: 2 },
  whistle: { label: 'Whistle', look: 'A brass boatman\'s whistle with a tooth mark.', stock: 1 },
  brandy: { label: 'Bottle of plum brandy', look: 'From the west bank. The label says medicine.', stock: 3 },
  oil: { label: 'Bottle of lamp oil', look: 'Bought from Miro Zel. Slightly watered.', stock: 2 },
  bottle: { label: 'Empty bottle', look: 'Green glass. Smells of plums.', stock: 4 },
  stone: { label: 'Stone', look: 'A round river stone. Orel picked it.', stock: 9 },
  tinderbox: { label: 'Tinderbox', look: 'Flint, steel and a charred rag.', stock: 1 },
  blanket: { label: 'Blanket', look: 'Wool. It belongs to the mule.', stock: 2 },
  sausage: { label: 'Sausage', look: 'From Greet Holm, a week ago.', stock: 4 },
  flour: { label: 'Sack of flour', look: 'A small sack. Nobody admits buying it.', stock: 2 },
  cards: { label: 'Pack of cards', look: 'Fifty-one cards and a hand-drawn queen.', stock: 1 },
  goose: { label: 'Goose in a sack', look: 'Sunday dinner.', stock: 1 },
};
export const USUAL: Party = [{ id: 'bela', kit: ['sabre'] }, { id: 'nela', kit: ['sabre'] }, { id: 'orel', kit: ['crossbow', 'quiver'] }];
/** What people pack if nobody tells them what to pack. */
export const HABIT: Record<string, ItemId[]> = { bela: ['sabre', 'cudgel', 'bandage', 'blanket', 'sausage'], nela: ['dagger', 'crowbar', 'bottle'], orel: ['crossbow', 'quiver', 'dagger', 'stone', 'stone', 'brandy'], iva: ['dagger', 'rope', 'spikes'], marin: ['rapier', 'bandage', 'whistle', 'cards'] };
/** This team, and whoever has to come along with it, in the usual order. */
export const withNamed = (going: string[], named: string[] = []) => COMPANY.map((c) => c.id).filter((id) => going.includes(id) || named.includes(id));
/** The smallest team for a place that nobody has chosen a team for, with what they usually pack. */
export const usualFor = (min: number, named: string[]): Party => withNamed(COMPANY.map((c) => c.id).filter((id) => !named.includes(id)).slice(0, Math.max(0, min - named.length)), named).map((id) => ({ id, kit: HABIT[id] }));
export const itemOf = (id: ItemId): Tool => (id === 'brandy' || id === 'oil' ? { kind: 'bottle', holds: id } : id === 'skin' ? { kind: 'skin', full: true } : WEAPON_ITEMS.includes(id) ? { kind: id as ToolKind, weapon: { kind: id as WeaponKind, unloaded: 0, jammed: false } } : { kind: id as ToolKind });

/** Puts the chosen people on their places. Whoever comes first gets the first place. */
export function muster(party: Party | undefined, spots: Pos[], more: Partial<Sheet> = {}): Person[] {
  return (party ?? USUAL).map((m, i) => {
    const sheet = COMPANY.find((c) => c.id === m.id)!, hand = handOf(m.kit), weapon = (m.kit[hand] ?? 'fists') as WeaponKind;
    const p = makePerson({ ...sheet, ...more, ...spots[i], weapon });
    // One weapon goes into the hand, and everything else into the bag.
    p.tools = m.kit.filter((_, n) => n !== hand).map(itemOf);
    return p;
  });
}
/** Parties travel in the address of the page: bela.sabre.rope,iva */
export const write = (p: Party) => p.map((m) => [m.id, ...m.kit].join('.')).join(',');
export function parse(text: string | null): Party | undefined {
  const left = new Map(Object.entries(ITEMS).map(([k, v]) => [k, v.stock])), out: Party = [];
  for (const part of (text ?? '').split(',').filter(Boolean)) {
    const [id, ...kit] = part.split('.');
    if (!COMPANY.some((c) => c.id === id) || out.some((m) => m.id === id) || out.length >= 5) continue;
    const mine: ItemId[] = [];
    // Before there were several swords, there was a blade.
    for (const k of kit.map((o) => (o === 'blade' ? 'sabre' : o)) as ItemId[]) if ((left.get(k) ?? 0) > 0 && mine.length < SLOTS) { mine.push(k); left.set(k, left.get(k)! - 1); }
    out.push({ id, kit: mine });
  }
  return out.length ? out : undefined;
}
