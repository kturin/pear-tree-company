// Makes every picture of the game: node tools/assets.mjs [people|objects|ground|ui|plants ...]
// The results are in assets/, so playing the game needs neither this nor Blender.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, setPriority, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { pack, png } from './render/engine.mjs';
import { CAST, FOLK, KITS, POSES, SOLDIERS } from './render/people.mjs';
import { objects } from './render/objects.mjs';
import { machines } from './render/machines.mjs';
import { effects, ICONS, panel, slab } from './render/extras.mjs';
import { GLYPHS } from './render/glyphs.mjs';
import { importAll } from './render/import.mjs';
import { MISSIONS } from '../src/maps/index.ts';

setPriority(10); // other programs on this machine come first
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '../assets');
const want = new Set(process.argv.slice(2)), all = !want.size, does = (k) => all || want.has(k);
mkdirSync(out, { recursive: true });
/** Surfaces of the plain look, which nobody uses any more, stay out of the way. */
const old = join(here, '../../local/archive/looks'), save = (name, data) => { const spare = /^(panel|slab|well)\./.test(name); if (spare) mkdirSync(old, { recursive: true }); writeFileSync(join(spare ? old : out, name), data); console.log(name, `${Math.round(data.length / 1024)} KB`); };
const sheet = (name, pictures, width) => { const { sheet: s, index } = pack(pictures, width); save(`${name}.png`, png(s)); save(`${name}.json`, JSON.stringify(index)); };

/** Shares the work between half of the processor's threads. */
function workshop(jobs) {
  return new Promise((done, fail) => {
    const got = {}, queue = [...jobs]; let n = 0;
    for (let i = 0; i < Math.min(jobs.length, Math.max(2, Math.floor(availableParallelism() / 2))); i++) {
      const w = new Worker(new URL('./render/work.mjs', import.meta.url));
      const next = () => { const j = queue.shift(); if (j) w.postMessage(j); else w.terminate(); };
      w.on('message', (m) => { got[m.key] = m.p; if (++n === jobs.length) done(got); next(); }); w.on('error', fail); next();
    }
  });
}
const t0 = performance.now();
const SHOOTS = /crossbow|arquebus|pistol/;
/** Everybody in every pose they can be in. People with other business neither strike nor aim. */
const posed = (ids, armed = true) => ids.flatMap((id) => Object.entries(POSES).filter(([pose]) => (armed || pose !== 'strike') && (pose !== 'aim' || armed && shoots(id))).flatMap(([pose, frames]) => Array.from({ length: 8 * frames }, (_, i) => { const dir = i & 7, frame = i >> 3; return { kind: 'person', id, pose, frame, dir, key: `${id}-${pose}${frames > 1 ? frame : ''}-${dir}` }; })));
const shoots = (id) => SHOOTS.test(id.includes('+') ? id : CAST[id].gear ?? '');
for (const [part, ids, armed] of [['people', SOLDIERS.slice(0, 10), true], ['people-b', SOLDIERS.slice(10), true], ['crowd', FOLK, false], ...['bela', 'nela', 'orel', 'iva', 'marin'].map((id) => [`company-${id}`, KITS.filter((k) => k.startsWith(id)), true])])
  if (does(part) || want.has('figures') || part.startsWith('company') && want.has('company')) sheet(part, await workshop(posed(ids, armed)));
if (does('plants')) {
  // Plants are the one thing Blender does better. Without it, the pictures from last time stay.
  const dir = mkdtempSync(join(tmpdir(), 'plants-'));
  try { execFileSync('blender', ['-b', '--factory-startup', '--python-exit-code', '1', '-P', join(here, 'render/foliage.py'), '--', dir], { stdio: 'ignore' }); sheet('plants', importAll(dir), 1024); }
  catch (e) { console.log('Blender is not available, keeping', existsSync(join(out, 'plants.png')) ? 'the old plants' : 'no plants', e.code ?? ''); }
  rmSync(dir, { recursive: true, force: true });
}
if (does('objects')) {
  const names = Object.keys(objects()).sort((a, b) => Number(/house|boat|church|ferry/.test(b)) - Number(/house|boat|church|ferry/.test(a)));
  sheet('objects', { ...(await workshop(names.map((name) => ({ kind: 'thing', name, key: name })))), ...effects() });
}
if (does('machines')) sheet('machines', await workshop(Object.keys(machines()).map((name) => ({ kind: 'machine', name, key: name }))), 1024);
if (does('ui')) {
  const jobs = [...Object.keys(ICONS).filter((name) => !(name in GLYPHS)).map((name) => ({ kind: 'icon', name, key: `icon-${name}` })), ...Object.keys(GLYPHS).map((name) => ({ kind: 'glyph', name, key: `icon-${name}` }))];
  const got = await workshop(jobs);
  sheet('ui', got, 512);
  save('panel.png', png(panel(512, 150))); save('slab.png', png(slab(96, 96, [98, 80, 56]))); save('well.png', png(slab(96, 96, [44, 38, 32])));
}
for (const m of Object.values(MISSIONS)) if (does('ground') || want.has(m.picture)) {
  const { width: WIDTH, height: HEIGHT } = m;
  // Room around the map, so that the screen never shows an end of the world.
  const mx = 700, my = 480, left = -HEIGHT * 32 - mx, top = -16 - my, w = (WIDTH + HEIGHT) * 32 + mx * 2, h = (WIDTH + HEIGHT) * 16 + my * 2, rows = 48, jobs = [];
  for (let y0 = 0; y0 < h; y0 += rows) jobs.push({ kind: 'ground', map: m.id, left, top, w, y0, y1: Math.min(h, y0 + rows), key: String(y0) });
  const got = await workshop(jobs), data = new Uint8Array(w * h);
  for (const j of jobs) data.set(got[j.key], j.y0 * w);
  save(`${m.picture}.png`, png({ w, h, data })); save(`${m.picture}.json`, JSON.stringify({ left, top, w, h }));
}
console.log(`${((performance.now() - t0) / 1000).toFixed(1)} s`);
