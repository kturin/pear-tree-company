// One worker of the sprite workshop.
import { parentPort } from 'node:worker_threads';
import { render } from './engine.mjs';
import { figure, heads } from './people.mjs';
import { objects } from './objects.mjs';
import { machines } from './machines.mjs';
import { ICONS } from './extras.mjs';
import { glyph } from './glyphs.mjs';
import { paint } from './ground.mjs';

/** A dark line around a picture, so that it stands out from the wood of a button. */
function outlined(p) {
  const w = p.w + 2, h = p.h + 2, data = new Uint8Array(w * h), at = (x, y) => (x < 0 || y < 0 || x >= p.w || y >= p.h ? 0 : p.data[y * p.w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data[y * w + x] = at(x - 1, y - 1) || (at(x - 2, y - 1) || at(x, y - 1) || at(x - 1, y - 2) || at(x - 1, y) ? 3 : 0);
  return { w, h, ax: p.ax + 1, ay: p.ay + 1, data };
}
/** The same line for a person on the map, whose shadow stays without one. */
function traced(p) {
  const w = p.w + 2, h = p.h + 2, data = new Uint8Array(w * h), at = (x, y) => (x < 0 || y < 0 || x >= p.w || y >= p.h ? 0 : p.data[y * p.w + x]), solid = (x, y) => at(x, y) > 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data[y * w + x] = solid(x - 1, y - 1) ? at(x - 1, y - 1) : solid(x - 2, y - 1) || solid(x, y - 1) || solid(x - 1, y - 2) || solid(x - 1, y) ? 3 : at(x - 1, y - 1);
  return { w, h, ax: p.ax + 1, ay: p.ay + 1, data };
}
const all = objects(), engines = machines();
parentPort.on('message', (job) => {
  let p;
  // Other ways to draw the same people: natural heads, larger people, or stronger light.
  if (job.kind === 'person') { const v = { natural: { k: 1.06 }, large: { k: 1.34, scale: 1.16 }, lined: { k: 1.34, line: true } }[job.variant] ?? {}; if (v.k) heads(v.k); const f = figure(job.id, job.pose, job.frame), long = f.some((s) => s.c[2] + s.r > 1.9 || Math.hypot(s.c[0], s.c[1]) + s.r > 1.25); p = render(f, { turn: (job.dir * Math.PI) / 4, ...(long ? { w: 230, h: 200, ax: 110, ay: 160 } : { w: 140, h: 104, ax: 56, ay: 78 }), ambient: v.ambient ?? .47, scale: v.scale ?? 1 }); if (v.line) p = traced(p); }
  else if (job.kind === 'machine') { const o = engines[job.name]; p = render(o.list, { turn: o.turn, w: 300, h: 210, ax: 130, ay: 150 }); }
  else if (job.kind === 'ground') p = paint(job);
  else if (job.kind === 'glyph') p = glyph(job.name);
  else if (job.kind === 'icon') {
    // Rendered twice: once to see how large it is, and then so that it fills the button.
    const shot = (scale, w, ax, ay, ss) => render(ICONS[job.name](), { turn: .35, w, h: w, ax, ay, scale, shadow: false, tilt: .42, ss, ambient: .56 });
    const a = shot(.56, 72, 36, 50, 1), k = Math.min(1.75, 35 / Math.max(a.w, a.h)), cx = a.w / 2 - a.ax, cy = a.h / 2 - a.ay;
    p = outlined(shot(.56 * k, 40, 20 - cx * k, 20 - cy * k, 3)); p.ax += cx * k; p.ay += 13 + cy * k;
  }
  else { const o = all[job.name], w = o.wide ?? 110, t = o.tall ?? 90; p = render(o.list, { w: w + 110, h: t + 60 + (o.fp ? (o.fp[0] + o.fp[1]) * 9 : 0), ax: w / 2, ay: t, shadow: o.shadow !== false }); }
  parentPort.postMessage({ key: job.key, p });
});
