// Which music plays when. It must follow what the team knows, and nothing else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { alarming, CALM, moodOf } from '../src/sound/mood.ts';
import { resolve } from '../src/rules/actions.ts';
import { tannersYard } from '../src/maps/tanners-yard.ts';
import { pearTree } from '../src/maps/pear-tree.ts';
import { camp } from '../src/maps/camp.ts';
import { field, fixed, put, ready, who } from './helpers.ts';

test('every place begins calmly, also where enemies are in sight who have noticed nothing', () => { assert.equal(moodOf(camp(), null), 'camp'); assert.equal(moodOf(tannersYard(), null), 'road'); assert.equal(moodOf(pearTree(), null), 'road'); });
test('a fight sounds like one until it has been quiet for a while', () => {
  const w = field(); w.feuds = ['red-team']; put(w, 'nela', 5, 4, { set: { stamina: 500, concentration: 500 } }); put(w, 'foe', 6, 4, { faction: 'red' }); ready(w);
  const r = resolve(w, { type: 'attack', who: 'nela', target: 'foe' }, fixed()); assert.ok(r.ok && alarming(w, r.record)); assert.equal(moodOf(r.world, r.world.round), 'fight');
  who(r.world, 'foe').condition = 'down'; r.world.round += CALM - 1; assert.equal(moodOf(r.world, 1), 'fight'); r.world.round++; assert.equal(moodOf(r.world, 1), 'road');
});
test('an enemy who knows about the team and is in sight keeps it going, one behind a wall gives nothing away', () => {
  const w = field(); w.feuds = ['red-team']; put(w, 'nela', 5, 4); put(w, 'foe', 12, 4, { faction: 'red' }); ready(w); assert.equal(moodOf(w, null), 'road'); w.round = 2; ready(w); assert.equal(moodOf(w, null), 'fight');
  for (let y = 0; y < 9; y++) w.tiles[y * w.width + 8].ground = 'wall'; assert.equal(moodOf(w, null), 'road');
});
test('a bandage is no reason for drums', () => { const w = field(); put(w, 'nela', 5, 4).tools.push({ kind: 'bandage' }); ready(w); const r = resolve(w, { type: 'tend', who: 'nela', target: 'nela' }, fixed()); assert.ok(r.ok && !alarming(w, r.record)); });
