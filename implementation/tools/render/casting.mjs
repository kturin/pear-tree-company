// A sheet to compare people with their portraits: node tools/render/casting.mjs out-folder [ids...]
import { writeFileSync } from 'node:fs';
import { Worker } from 'node:worker_threads';
import { png } from './engine.mjs';
import { CAST } from './people.mjs';
const [out, ...ids] = process.argv.slice(2), who = ids.length ? ids : Object.keys(CAST), jobs = who.flatMap((id) => [['stand', 0, 1], ['stand', 0, 0], ['stand', 0, 5], ['low', 0, 2], ['walk', 1, 1]].map(([pose, frame, dir], i) => ({ kind: 'person', id, pose, frame, dir, key: `${id}-${i}` }))), n = jobs.length; let done = 0;
for (let i = 0; i < 8; i++) { const w = new Worker(new URL('./work.mjs', import.meta.url)), next = () => { const j = jobs.shift(); if (j) w.postMessage(j); else w.terminate(); }; w.on('message', (m) => { writeFileSync(`${out}/${m.key}.png`, png(m.p)); writeFileSync(`${out}/${m.key}.txt`, `${m.p.ax} ${m.p.ay}`); done++; next(); }); next(); }
process.on('exit', () => console.log(done, 'of', n));
