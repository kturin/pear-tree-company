// GENERATED STUB: all mission texts in this file (tease, first, opening, briefing, facts, ending) were written by Claude, an AI model. Placeholder and inspiration, not a source of truth. See docs/story/README.md.
// Every place that can be played, with everything the view has to know about it. The rules only need `make`.
import type { FactionId, ItemId, MissionId, Pos, World } from '../rules/types.ts';
import { atExit, peace, saved, visitors } from '../rules/actions.ts';
import { able, isOut, outside, rises } from '../rules/world.ts';
import type { Party } from './company.ts';
import * as camp from './camp.ts';
import * as fair from './goose-fair.ts';
import * as ice from './first-ice.ts';
import * as inn from './pear-tree.ts';
import * as lodge from './lodging-house.ts';
import * as weigh from './weigh-house.ts';
import * as yard from './tanners-yard.ts';

export type Decor = { sprite: string; x: number; y: number; w?: number; h?: number; /** It arrives at the end of this round. */ from?: number };
export type Goal = { text: string; count?: string; done: boolean; /** Nice to have. */ extra?: boolean };
export type Exit = { name: string; at: Pos; tiles: Pos[] };
export type Mission = {
  id: MissionId; title: string; tease: string; picture: string;
  width: number; height: number; make(party?: Party): World;
  /** How many people a place is meant for. The camp says so, and lets everybody go anyway while this is being tried out. */
  team: { min: number; max: number };
  /** Whoever speaks in the text of the mission has to come along. The others are chosen in the camp. */
  named?: string[];
  /** Who has to go, and with what. Then nobody is asked in the camp. */
  cast?: Party;
  /** The plain things, explained one at a time. */
  lessons?: weigh.Lesson[];
  /** It is dark, apart from what glows. */
  night?: boolean; lamps?: Pos[];
  /** Things from the shelf that make no sense there. They stay in the camp. */
  lacks?: ItemId[];
  ground(x: number, y: number): yard.Ground; houses: yard.House[];
  /** Walls that are drawn at full height. The others are drawn low, so that they hide nobody. */
  tall(p: Pos): boolean;
  /** Houses, boats and posts beyond the reach of the rules. */
  far: Decor[]; extra: Decor[]; orchard: boolean;
  /** Where the river begins, for everything that glitters. */
  river: number | null; stage: [number, number];
  /** Walls beyond the map, and what ties the boats to their posts. */
  beyond?: Pos[]; ropes?: [Pos, Pos][];
  look: Pos; first: string; opening: string;
  sides: Partial<Record<FactionId, { name: string; acts: string; who: string }>>;
  /** What the job is, step by step, and how far it has come. */
  goals(w: World): Goal[];
  /** Where the map ends for whoever is done here. Each way out has a name. */
  exits: Exit[];
  /** Place and date, and then a page out of the story. */
  when: string; briefing: string;
  /** Plain facts that everybody there would know, such as how much time there is. */
  facts: string[]; ending(w: World): string;
};
const standing = (w: World) => w.people.filter((p) => p.faction === 'team' && able(p));
const there = (w: World) => standing(w).filter((p) => atExit(w, p)).length;
/** Whoever was down at the end, on either side of the kitchen table. */
const hurtHere = (w: World) => { const l = w.people.filter((p) => (p.faction === 'team' || p.faction === 'folk') && p.condition === 'down' && !isOut(p)); return l.length ? `<p>${names(l)} had to be carried to the cart, and will need a surgeon.</p>` : ''; };
/** Whoever has been tied up and lives to complain about it. */
const tiedHere = (w: World) => { const l = w.people.filter((p) => p.faction === 'blue' && p.tied); return l.length ? `<p>${names(l)} spent the rest of the night tied up on the kitchen floor. ${l.length > 1 ? 'They were' : 'It was somebody who was'} not used to waking up.</p>` : ''; };
const names = (l: { name: string }[]) => (l.length < 2 ? l.map((p) => p.name).join('') : `${l.slice(0, -1).map((p) => p.name).join(', ')} and ${l.at(-1)!.name}`);
const down = (w: World) => w.people.filter((p) => p.faction === 'team' && p.condition !== 'able' && !w.gate.some((g) => g.x === p.x && g.y === p.y));

/** In rows, and never on the path. */
const GRAVES = [[22.5, 8.3], [24.3, 8.6], [22.4, 6.2], [24.4, 6], [22.6, 3.9], [24.6, 3.7], [22.3, 1.6], [24.2, 1.4], [25.9, 1.7], [34.2, 9], [36, 9.1], [33, 8.9]];
const row = (x0: number, x1: number, y: number): Pos[] => Array.from({ length: x1 - x0 + 1 }, (_, i) => ({ x: x0 + i, y })), column = (x: number, y0: number, y1: number): Pos[] => Array.from({ length: y1 - y0 + 1 }, (_, i) => ({ x, y: y0 + i }));
export const MISSIONS: Record<MissionId, Mission> = {
  camp: {
    id: 'camp', team: { min: 0, max: 5 }, title: 'The camp', tease: '', picture: 'ground-camp', width: camp.WIDTH, height: camp.HEIGHT, make: camp.camp, ground: camp.groundAt, houses: [], tall: () => false,
    far: [{ sprite: 'house-2', x: -12, y: -3, w: 5, h: 4 }, { sprite: 'house-1', x: 36, y: -6, w: 6, h: 4 }, { sprite: 'house-3', x: 38, y: 17, w: 4, h: 5 }],
    extra: [{ sprite: 'tent', x: 8, y: 8 }, { sprite: 'tent', x: 13.5, y: 5.5 }, { sprite: 'tent', x: 19.5, y: 7.5 }, { sprite: 'campfire', x: 14, y: 11 }, { sprite: 'wagon', x: 20.4, y: 15.2 }, { sprite: 'mule', x: 25, y: 15 }, { sprite: 'sign', x: 9, y: 15.6 }, { sprite: 'skin-wing', x: 24.4, y: 8.6 }, { sprite: 'skin-wash', x: 5.4, y: 12.4 }],
    orchard: true, river: null, stage: [0, 0], look: { x: 15, y: 13 }, first: 'bela', opening: '', sides: {}, goals: () => [], exits: [], when: '', briefing: '', facts: [], ending: () => '',
  },
  weigh: {
    id: 'weigh', team: { min: 3, max: 3 }, cast: weigh.CAST, lessons: weigh.LESSONS, title: 'Chalk and Straw', tease: 'The tutorial. A yard, a list, three straw men and a cannon. Nobody shoots back.', picture: 'ground-weigh',
    width: weigh.WIDTH, height: weigh.HEIGHT, make: weigh.weighHouse, ground: weigh.groundAt, houses: weigh.HOUSES, tall: (p) => p.y <= weigh.YARD.y0 || p.x <= weigh.YARD.x0 && p.y < weigh.YARD.y1,
    far: [{ sprite: 'house-1', x: 4, y: -4, w: 6, h: 4 }, { sprite: 'house-4', x: 12, y: -5, w: 7, h: 4 }, { sprite: 'house-3', x: 22, y: -5, w: 4, h: 5 }, { sprite: 'house-1', x: 35, y: 9, w: 6, h: 4 }, { sprite: 'house-2', x: 35, y: 16, w: 5, h: 4 }, { sprite: 'house-4', x: 6, y: 26, w: 7, h: 4 }, { sprite: 'house-1', x: 17, y: 26, w: 6, h: 4 }, { sprite: 'house-3', x: -6, y: 17, w: 4, h: 5 }],
    extra: [], orchard: false, river: null, stage: [0, 0], look: { x: 7, y: 13 }, first: 'nela', opening: 'Orel holds the list at arm\'s length and reads it aloud.',
    sides: { folk: { name: 'The weigh house', acts: 'The others', who: 'the weigh house' } },
    goals: (w) => [{ text: 'Do what the list says', count: `${Math.min(w.lesson, weigh.LESSONS.length - 1)} of ${weigh.LESSONS.length - 1}`, done: w.lesson >= weigh.LESSONS.length - 1 }, { text: 'Then leave by the gate', count: `${there(w)} of ${standing(w).length} outside`, done: standing(w).length > 0 && there(w) === standing(w).length }],
    exits: [{ name: 'The street', at: { x: 30, y: 12 }, tiles: weigh.OUT }],
    when: 'The weigh house at Lisse. A Thursday in September, in the third year of the war.',
    briefing: `<p>Nobody in Lisse lets a room to a kinetic without a paper, and nobody signs the paper without a look. So once a year the company stands in the yard of the weigh house, between the chalk lines, and shows that it can be trusted with a barrel.</p>
<p>The examiner had gone to lunch. He had left a list. He had also left three straw men, a porter who was afraid of kinetics, a boy who was paid by the hour to be wounded, and the cannon that the school keeps for demonstrations.</p>
<p>Orel took the list, because somebody had to read it aloud, and held it at arm's length.</p>
<p>“It says that we are to leave by the gate when we have finished,” he said. “It does not say who has the key.”</p>
<p>Nela looked at the cannon.</p>
<p>“No,” said Bela.</p>`,
    facts: ['There are no enemies here. Every step of the list can be skipped, apart from leaving.'],
    ending: (w) => (w.status === 'won' ? `<h2>Fit to be trusted</h2><p>The examiner came back at two. He looked at the place where his gate had been, and then at the list${w.lesson < weigh.LESSONS.length - 1 ? '. Some of it had not been ticked. He ticked it himself, and signed' : ', on which everything had been ticked. He signed'}.</p><p>The list covers what any soldier or kinetic learns in the first week. The rest is not on it.</p>` : '<h2>The examiner is back</h2><p>He does not sign.</p>'),
  },
  yard: {
    id: 'yard', named: ['bela', 'nela', 'orel'], team: { min: 3, max: 5 }, title: 'Tanner\'s Yard', tease: 'A boat behind a gate, a garrison, raiders, and one last keg.', picture: 'ground',
    width: yard.WIDTH, height: yard.HEIGHT, make: yard.tannersYard, ground: yard.groundAt, houses: yard.HOUSES, tall: (p) => p.y <= 13,
    far: [
      { sprite: 'house-1', x: -9, y: 6, w: 6, h: 4 }, { sprite: 'house-2', x: -13, y: 15, w: 5, h: 4 }, { sprite: 'house-4', x: 15, y: -6, w: 7, h: 4 }, { sprite: 'house-3', x: 27, y: -8, w: 4, h: 5 },
      { sprite: 'house-1', x: 32, y: -5, w: 6, h: 4 }, { sprite: 'house-2', x: 5, y: -5, w: 5, h: 4 }, { sprite: 'house-1', x: 13, y: 41, w: 6, h: 4 }, { sprite: 'house-3', x: 26, y: 40, w: 4, h: 5 },
      { sprite: 'house-2', x: -2, y: 40, w: 5, h: 4 }, { sprite: 'house-4', x: -14, y: 27, w: 7, h: 4 }, { sprite: 'house-2', x: 30, y: 47, w: 5, h: 4 }, { sprite: 'house-1', x: 10, y: -14, w: 6, h: 4 },
    ],
    extra: [{ sprite: 'ferry', x: 45.6, y: 17 }, { sprite: 'boat', x: 41.7, y: 19.7 }, { sprite: 'boat', x: 49.4, y: 18.6, from: yard.TOW.oars }, { sprite: 'skin-derrick', x: 41.6, y: 15.9 }, { sprite: 'skin-traps', x: 39, y: 22.4 },
      ...[[33.55, 15.55], [33.55, 18.45]].map(([x, y]) => ({ sprite: 'post-small', x, y })), ...[[37, 18.4], [40.3, 18.4], [43.3, 15.6], [43.3, 18.4]].map(([x, y]) => ({ sprite: 'mooring', x, y }))],
    ropes: [[{ x: 43.3, y: 15.6 }, { x: 44, y: 16.2 }], [{ x: 43.3, y: 18.4 }, { x: 44, y: 17.8 }], [{ x: 40.3, y: 18.4 }, { x: 40, y: 19.6 }]], beyond: [{ x: 33, y: -1 }],
    orchard: true, river: 41, stage: [15, 19.2], look: { x: 14, y: 17 }, first: 'nela', opening: 'A crossbowman on the scaffold is watching the meadow. The others look bored.',
    sides: { red: { name: 'The garrison', acts: 'Garrison turn', who: 'the garrison' }, blue: { name: 'The raiders', acts: 'Raider turn', who: 'the raiders' } },
    goals: (w) => [{ text: 'Get past the garrison and the raiders, and through the east gate', done: standing(w).some((p) => atExit(w, p)) }, { text: 'Leave by the boat: everybody who can walk stands on the landing', count: `${there(w)} of ${standing(w).length} there`, done: standing(w).length > 0 && there(w) === standing(w).length }],
    exits: [{ name: 'The landing', at: { x: 38, y: 17 }, tiles: yard.LANDING }],
    when: 'Tanner\'s Yard, across the water from Lisse. A Tuesday in October, in the third year of the war.',
    briefing: `<p>The ferryboat had belonged to somebody once. Now it had a duke's seal on the bow, and the boatmen of Lisse said that the company could have it for nothing, if the company could get to it before Ordel's tow did.</p>
<p>“And where is it?” Bela had asked.</p>
<p>It was at the landing. The landing was behind a gate, the gate was at the far end of a yard, and in the yard stood three soldiers of the garrison with one last keg of powder to load and all morning to do it in. Only three, the boatmen had said. They had not mentioned the two men from Roven who were lying behind the south wall and wanted the keg as well, because they did not know about them.</p>
<p>Nela lay in the wet meadow and looked at the bell tower up in the village. “If this gets loud,” she said, “we shall have the rest of them down here in their shirts.”</p>
<p>“Then we'll be quiet,” said Bela.</p>
<p>Orel looked at the matches glowing behind the south wall, and did not think so.</p>`,
    facts: [`The tow comes in sight after round ${yard.TOW.oars}. After round ${yard.TOW.gone} the boat is gone.`],
    ending: (w) => (w.status === 'won'
      ? `<h2>Through the gate</h2><p>The boat is where the boatmen said it would be. It took you ${w.round} round${w.round > 1 ? 's' : ''}.</p><p>${down(w).length ? `${names(down(w))} did not come with you.` : 'Everybody came with you.'}</p>${w.scars.includes('tow') ? '<p>Six people in a rowing boat watched you go. They will know your faces again.</p>' : ''}`
      : w.clock?.over && standing(w).length ? '<h2>The boat has gone</h2><p>The tow takes it up the river, very slowly, in plain sight of everybody who wanted it. The boatmen of Lisse will ask what you did all morning.</p>'
        : '<h2>Nobody is left standing</h2><p>The yard goes quiet. Somebody will want to know who sent you.</p>'),
  },
  fair: {
    id: 'fair', named: ['bela', 'nela', 'marin'], team: { min: 3, max: 4 }, title: 'Goose Fair', tease: 'Market day on the Hem. Two bands of soldiers, one toll box, and fourteen people who only came to sell something.', picture: 'ground-fair',
    width: fair.WIDTH, height: fair.HEIGHT, make: fair.gooseFair, ground: fair.groundAt, houses: fair.HOUSES, tall: (p) => p.y <= fair.CHURCH.wall,
    far: [{ sprite: 'house-1', x: -9, y: 13, w: 6, h: 4 }, { sprite: 'house-2', x: -10, y: 28, w: 5, h: 4 }, { sprite: 'house-4', x: 43, y: -7, w: 7, h: 4 }, { sprite: 'house-2', x: 9, y: -5, w: 5, h: 4 }, { sprite: 'house-4', x: 17, y: 50, w: 7, h: 4 }, { sprite: 'house-1', x: 36, y: 49, w: 6, h: 4 }, { sprite: 'house-2', x: 2, y: 48, w: 5, h: 4 }, { sprite: 'house-1', x: 21, y: -9, w: 6, h: 4 }],
    extra: [{ sprite: 'ferry', x: 63.7, y: 19 }, { sprite: 'boat', x: 59.6, y: 21.7 }, { sprite: 'boat', x: 56.6, y: 36.3 }, ...GRAVES.map(([x, y], i) => ({ sprite: `grave-${1 + i * 7 % 3 % 2}`, x, y })), ...[[52, 17.55], [52, 20.45], [55.4, 20.45], [61.4, 17.6], [61.4, 20.4], [58.4, 37.6], [58.4, 40.4]].map(([x, y]) => ({ sprite: 'mooring', x, y }))],
    ropes: [[{ x: 61.4, y: 17.6 }, { x: 62.1, y: 18.2 }], [{ x: 61.4, y: 20.4 }, { x: 62.1, y: 19.8 }], [{ x: 58.2, y: 20.4 }, { x: 57.9, y: 21.6 }], [{ x: 58.4, y: 37.6 }, { x: 58.3, y: 36.4 }]],
    beyond: [...column(20, -11, -1), ...column(38, -11, -1), ...row(21, 27, -11), ...row(30, 37, -11)],
    orchard: false, river: 55.8, stage: [17, 21.4], look: { x: 29, y: 21 }, first: 'bela', opening: 'The shouting at the toll house has stopped. That is not a good sign.',
    sides: { folk: { name: 'The market', acts: 'Market people', who: 'the market' }, red: { name: 'The toll guards', acts: 'Toll guard turn', who: 'the toll guards of Ordel' }, blue: { name: 'The Roven company', acts: 'Roven turn', who: 'the Roven company' } },
    goals: (w) => [{ text: 'Save at least nine people caught in the fight between two companies', count: `${saved(w)} of ${visitors(w)} safe`, done: saved(w) >= w.need }, { text: 'Then escape yourselves by any of the marked ways out, or defeat both companies', count: `${there(w)} of ${standing(w).length} at a way out`, done: saved(w) >= w.need && (peace(w) || standing(w).length > 0 && there(w) === standing(w).length) }],
    exits: fair.EXITS,
    when: 'The Hem, the island in the river. Goose Fair, the eleventh of November.',
    briefing: `<p>It had rained all night, and the geese were the only ones who had enjoyed it. The company had come for bed linen. Bela had a list.</p>
<p>He had got as far as pillowcases when the west end of the market went quiet. Six soldiers of the Roven company were coming up the road. Nobody had paid them since the spring, and now they wanted the toll box. Around the toll box stood five guards of Ordel, who had just locked the ferry and did not look like people who meant to open it again.</p>
<p>“Eleven,” said Nela.</p>
<p>“Fourteen,” said Bela, who had been counting the others: the woman with the lace, the friar with his box, the old man who had stopped turning his grindstone. They only came to sell something. Both sides were about to shoot straight through them.</p>
<p>Marin had been listening to a carter. “There are three hundred more on the west road,” he said. “Once they are here, nobody goes home. Not those people, and not us.”</p>
<p>Bela folded his list and put it away.</p>`,
    facts: [`The rest of the Roven company arrives after round ${fair.LAST} and shuts the market.`, 'Neither company is your enemy, unless you hurt one of its people.'],
    ending: (w) => {
      const n = saved(w), of = `${n} of ${visitors(w)} got away`, dead = w.people.filter((p) => p.faction === 'folk' && p.condition === 'dead'), team = w.people.filter((p) => p.faction === 'team'), fallen = team.filter((p) => p.condition === 'dead');
      const hurt = down(w).filter((p) => p.condition === 'down'), stuck = peace(w) ? [] : standing(w).filter((p) => !atExit(w, p)), late = w.round > w.doom, march = 'the rest of the Roven company marches into the market, and shuts it';
      const lost = `${dead.length ? `<p>${names(dead)} did not. The others will tell that part as well.</p>` : ''}${fallen.length ? `<p>${names(fallen)} died at the fair.</p>` : ''}`;
      if (w.status === 'won') return `<h2>${n === visitors(w) ? 'Every voice' : 'Enough voices'}</h2><p>${of}. ${peace(w) ? 'Nobody is left who would want to stop the rest.' : stuck.length ? 'So did some of you.' : 'So did you.'} It took ${late ? w.doom : w.round} round${w.round > 1 ? 's' : ''}.</p>${lost}${hurt.length ? `<p>${names(hurt)} had to be carried out on a stall door.</p>` : ''}${stuck.length ? `<p>${names(stuck)} stayed behind when the Roven company shut the market.</p>` : ''}${!dead.length && !fallen.length && !stuck.length ? '<p>The fair will be talked about for years, and you will be in it.</p>' : ''}`;
      if (!standing(w).length) return `<h2>None of you is left standing</h2><p>${of}.</p>${lost}${hurt.length ? `<p>${names(hurt)} ${hurt.length > 1 ? 'are' : 'is'} still breathing.</p>` : ''}`;
      if (n >= w.need) return `<h2>You stayed too long</h2><p>${of}. You did not: ${march}, with ${names(stuck)} still in it.</p>${lost}`;
      return `<h2>Too few</h2><p>${of}, and it should have been ${['', '', '', '', '', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][w.need] || w.need}. ${late ? `${march[0].toUpperCase()}${march.slice(1)}.` : 'There are not enough people left to save.'}</p>${lost}`;
    },
  },
  lodge: {
    id: 'lodge', named: ['bela', 'marin'], team: { min: 4, max: 5 }, night: true, lamps: [{ x: 18, y: 12 }, { x: 25, y: 12 }], title: 'A Quiet House', tease: 'One night in a lodging house in the reeds, two boys in hiding, and visitors who cannot be talked out of it. This one has to be fought.', picture: 'ground-lodge',
    width: lodge.WIDTH, height: lodge.HEIGHT, make: lodge.lodgingHouse, ground: lodge.groundAt, houses: lodge.HOUSES, tall: (p) => p.y <= lodge.LODGE.y0 || p.x <= lodge.LODGE.x0 && p.y < lodge.LODGE.y1,
    far: [], extra: [{ sprite: 'boat', x: -1.2, y: 15.6, from: lodge.BOAT.lands }, ...[[1, 12.6], [1, 15.4], [5, 12.6]].map(([x, y]) => ({ sprite: 'mooring', x, y }))], orchard: false, river: null, stage: [0, 0], look: { x: 23, y: 16 }, first: 'bela', opening: 'The dog has stopped barking.',
    sides: { folk: { name: 'The boys', acts: 'The boys', who: 'the Burial Club' }, blue: { name: 'The hired men', acts: 'Their turn', who: 'the hired men' } },
    goals: (w) => { const boys = w.people.filter((p) => p.faction === 'folk' && p.condition !== 'dead').length, all = w.people.filter((p) => p.faction === 'blue'), up = all.filter((p) => able(p) || rises(p)).length; return [{ text: 'Keep at least one of the two boys alive', count: `${boys} of 2 alive`, done: w.status === 'won' }, { text: 'Leave none of the hired men standing. They have come to kill everybody in this house', count: `${up} standing, ${all.length - up} down`, done: up === 0 }]; },
    exits: [],
    when: 'A lodging house of the Burial Club, on the reed road below Lisse. The twenty-fourth of November, after midnight.',
    briefing: `<p>Brother Odo had asked for one night. Two boys who had run away from the army were to sleep here, sixteen and seventeen years old. In the morning a funeral would take them home, one of them walking behind the coffin and the other one in it. All that the company had to do was sit in the kitchen.</p>
<p>A little after midnight the dog stopped barking, in the middle of a bark.</p>
<p>There were lanterns on the reed road. Five people were coming, and they did not hurry. Marin did what he always does. He went out to them, in the best of his voices, and offered them money, and then a great deal of money.</p>
<p>The captain heard him out. Somebody had sold him the name of this house, he said, and somebody else had paid him to see that nobody was left in it who could describe him. He had already taken the silver. He seemed honestly sorry about it. Then he looked up at the windows and counted them.</p>
<p>Marin came back in and shut the door behind him.</p>
<p>“I am out of words,” he said. None of them had ever heard him say that.</p>
<p>Bela got up. “Boys,” he said, “into the corner, and heads down.”</p>`,
    facts: ['The hired men do not talk, and they do not run away.', `A second boat lands after round ${lodge.BOAT.lands}, if anybody is left to answer its light.`],
    ending: (w) => {
      const boys = w.people.filter((p) => p.faction === 'folk'), gone = boys.filter((p) => p.condition === 'dead'), fallen = w.people.filter((p) => p.faction === 'team' && p.condition === 'dead');
      const early = !!w.relief?.people.length, lost = fallen.length ? `<p>${names(fallen)} did not live to see the morning.</p>` : '';
      return w.status === 'won'
        ? `<h2>Morning on the reed road</h2><p>${early ? 'The second boat put about when nobody answered its light. ' : ''}It took ${w.round} round${w.round > 1 ? 's' : ''}. Nobody in the kitchen said much afterwards.</p><p>${gone.length ? `The funeral left at eight, and it was a real one. ${names(gone)} went home in the coffin.` : 'The funeral left at eight, with one boy walking behind it and the other one snoring inside.'}</p>${tiedHere(w)}${hurtHere(w)}${lost}`
        : `<h2>${standing(w).length ? 'Nobody left to take home' : 'The house is quiet'}</h2><p>${standing(w).length ? `${names(gone)} ${gone.length > 1 ? 'are' : 'is'} dead. The hired men have what they were paid for, and walk back up the reed road.` : 'Before it is light, the hired men wash their hands at the well. Nobody is left who could describe them.'}</p>${lost}`;
    },
  },
  inn: {
    id: 'inn', team: { min: 1, max: 5 }, lacks: inn.LACKS, title: 'The Pear Tree', tease: 'Your very first job. Six pay chests, one burning inn, and nobody in command.', picture: 'ground-inn',
    width: inn.WIDTH, height: inn.HEIGHT, make: inn.pearTree, ground: inn.groundAt, houses: inn.HOUSES, tall: (p) => p.y <= inn.INN.y0 || p.x <= inn.INN.x0 && p.y < inn.INN.y1,
    far: [{ sprite: 'house-4', x: -8, y: 1, w: 7, h: 4 }, { sprite: 'house-2', x: 36, y: 8, w: 5, h: 4 }, { sprite: 'house-1', x: 10, y: -8, w: 6, h: 4 }, { sprite: 'house-2', x: 24, y: 27, w: 5, h: 4 }, { sprite: 'house-1', x: 4, y: 29, w: 6, h: 4 }, { sprite: 'house-3', x: 31, y: -6, w: 4, h: 5 }],
    extra: [], orchard: true, river: null, stage: [0, 0], look: { x: 13, y: 12 }, first: 'nela', opening: 'Somebody has set fire to both ends of the house.',
    sides: {},
    goals: (w) => { const all = w.people.filter((p) => p.faction === 'team' && p.condition !== 'dead'), out = all.filter((p) => outside(w, p)); return [{ text: 'Get everybody out of the burning inn before the roof comes down', count: `${out.length} of ${all.length} outside`, done: all.length > 0 && out.length === all.length }, { text: 'Bring the pay chests, if you can', count: `${inn.chestsOut(w)} of 6 outside`, done: inn.chestsOut(w) === 6, extra: true }]; },
    exits: [{ name: 'Outside', at: { x: 15, y: 19 }, tiles: [] }],
    when: 'The Pear Tree, an inn on the gorge road. A night in February, in the first winter of the war.',
    briefing: `<p>It was good pay for three nights of sitting on boxes. There were six of the boxes, with the wages of three hundred men in them, and nobody had asked why a paymaster should want strangers to sit on them.</p>
<p>On the third night somebody said that they smelled smoke. A little later they said it again, louder.</p>
<p>By then the stable was roaring like a mill race. The gallery had come down in front of the main door and lay there burning. The back door had been nailed shut by the paymaster himself, so that nobody could get at his silver. He was outside. They could hear him through the wall, asking who was in command.</p>
<p>They looked at one another. It did not seem to be anybody.</p>
<p>Then something cracked overhead, along the whole length of the roof.</p>`,
    facts: [`The roof comes down after round ${inn.ROOF}.`],
    ending: (w) => {
      const n = inn.chestsOut(w), team = w.people.filter((p) => p.faction === 'team'), lost = team.filter((p) => p.condition === 'dead'), well = team.some((p) => p.inWell);
      return w.status === 'won'
        ? `<h2>${lost.length ? 'Out, but not all of you' : 'Out'}</h2><p>${well ? 'They pull people out of the well until noon.' : `It took ${w.round} rounds.`} ${lost.length ? `${names(lost)} stayed in there.` : 'The paymaster keeps asking who is in command, and everybody points at somebody else.'}</p><p>${n ? `${n} of 6 chests stand in the grass. He writes a name into his book, after the inn.` : 'All of the silver is still inside. He writes a name into his book anyway, after the inn, in case somebody has to be blamed.'}</p>`
        : '<h2>The Pear Tree</h2><p>In the morning there is a chimney, a copper, and a sign that somebody will buy one day.</p>';
    },
  },
  ice: {
    id: 'ice', named: ['bela', 'marin'], team: { min: 3, max: 5 }, title: 'First Ice', tease: 'The first call across the water, two weeks too early. A sledge, a surgeon on the wrong bank, and a river that has begun to groan.', picture: 'ground-ice',
    width: ice.WIDTH, height: ice.HEIGHT, make: ice.firstIce, ground: ice.groundAt, houses: ice.HOUSES, tall: () => false,
    far: [{ sprite: 'house-4-snow', x: 97, y: 13, w: 7, h: 4 }, { sprite: 'house-1-snow', x: 98, y: 3, w: 6, h: 4 }, { sprite: 'house-2-snow', x: 97, y: 24, w: 5, h: 4 }, { sprite: 'house-3-snow', x: 98, y: 34, w: 4, h: 5 }, { sprite: 'house-1-snow', x: -8, y: 9, w: 6, h: 4 }, { sprite: 'house-3-snow', x: -7, y: 17, w: 4, h: 5 }, { sprite: 'house-2-snow', x: -8, y: 28, w: 5, h: 4 }, { sprite: 'house-4-snow', x: -10, y: 38, w: 7, h: 4 }, { sprite: 'house-1-snow', x: 97, y: 43, w: 6, h: 4 }],
    extra: [{ sprite: 'skin-skiff', x: 88.4, y: 24.6 }, { sprite: 'skin-traps', x: 87.6, y: 27.4 }], orchard: true, river: null, stage: [0, 0], look: { x: 82, y: 17 }, first: 'nela', opening: 'It is so quiet that you can hear the ice.',
    sides: { folk: { name: 'On the ice', acts: 'People on the ice', who: 'the people of the river' } },
    goals: (w) => { const ill = w.people.find((p) => p.id === w.patient); return [{ text: 'Bring Ysa on her sledge over the ice to the surgeon on the west bank', count: ill?.condition === 'dead' ? 'dead' : w.round > ice.ILL.harm ? 'failing' : w.round > ice.ILL.fever ? 'has a fever' : 'in pain', done: !!ill && atExit(w, ill) }, { text: 'Get across yourselves', count: `${there(w)} of ${standing(w).length} on the west bank`, done: standing(w).length > 0 && there(w) === standing(w).length }]; },
    exits: [{ name: 'West bank', at: { x: 5, y: 21 }, tiles: Array.from({ length: ice.HEIGHT }, (_, y) => Array.from({ length: ice.WIDTH }, (_, x) => ({ x, y })).filter((p) => p.x < ice.westBank(p.y))).flat() }],
    when: 'The ferry house, on the east bank. The second of December, an hour before light.',
    briefing: `<p>The bell rang, and stopped, and rang again, as if whoever had the rope needed to sit down in between.</p>
<p>It was Ysa Carde, who writes everybody's letters. She lay on the kitchen floor with her knees drawn up and apologised for the trouble. The pain had been in her side for weeks, she said, and in the night it had moved. She had once written a letter about a man who had that. It had been to his widow.</p>
<p>Only one surgeon on the river operates for that. Her name is Auberi Lanz, she lives on the west bank, and she does not cross water.</p>
<p>“How long?” asked Bela.</p>
<p>Marin had spent a winter in a military hospital. “Now it only hurts,” he said. “Then comes the fever. Then something bursts, and those who live through that are never quite well again. And then it is too late.”</p>
<p>Outside, the river was white from bank to bank, and two weeks old. Nobody should have been on it for another fortnight. Somewhere in the middle, somebody was shouting.</p>`,
    facts: [`Ysa has a fever after round ${ice.ILL.fever}. After round ${ice.ILL.harm} she will never quite recover. After round ${ice.ILL.dies} she dies.`, 'The darker the ice, the less it carries.'],
    ending: (w) => {
      const saved = [...w.away, ...w.people.filter((p) => p.faction === 'folk' && p.id !== w.patient && p.condition !== 'dead' && w.gate.some((g) => g.x === p.x && g.y === p.y))], gone = w.people.filter((p) => p.condition === 'dead');
      return w.status === 'won'
        ? `<h2>Across</h2><p>The surgeon has had the water boiling since the bell. It took you ${w.round} rounds.</p><p>${w.scars.includes('ysa') ? 'Ysa will live. She will not carry anything again, or walk to a market, and she will write shorter letters. People on both banks will ask what took you so long.' : 'Ysa wakes up in the afternoon and asks for paper.'}</p><p>${saved.length ? `${names(saved)} walked up the bank as well, and will say so.` : 'Nobody else came up the bank.'}</p>${gone.length ? `<p>The river kept ${names(gone)}.</p>` : ''}`
        : `<h2>The river</h2><p>${w.people.find((p) => p.id === w.patient)?.condition === 'dead' ? w.clock?.over ? 'Ysa Carde died on the way to the surgeon. There are eleven letters in her bag, all of them for other people.' : 'The sledge came up in spring, under a raft of siege timber.' : 'In the afternoon there is only water, and pieces of white going past.'}</p>`;
    },
  },
};
