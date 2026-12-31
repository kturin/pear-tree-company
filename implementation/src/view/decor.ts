// The world around the map. Nothing here matters for the rules, it is only there to be seen.
import type { Decor, Mission } from '../maps/index.ts';

const hash = (x: number, y: number, n = 0) => { let h = Math.imul(Math.round(x * 64) + 7919, 374761393) ^ Math.imul(Math.round(y * 64) + 104729, 668265263) ^ Math.imul(n + 11, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function decor(m: Mission, taken: (x: number, y: number) => boolean): Decor[] {
  const { width: WIDTH, height: HEIGHT, ground: groundAt } = m, out: Decor[] = [...m.far];
  const houses = [...m.houses, ...m.far.map((f) => ({ x: f.x, y: f.y, w: f.w!, h: f.h! }))];
  const nearHouse = (x: number, y: number, d: number) => houses.some((h) => x > h.x - d && x < h.x + h.w - 1 + d && y > h.y - d && y < h.y + h.h - 1 + d);
  /** Reeds stand at the water, and nobody lets them grow where people work. */
  const damp = (x: number, y: number) => [-2, 2].some((d) => ['ice', 'water'].includes(groundAt(x + d, y)) || ['ice', 'water'].includes(groundAt(x, y + d)));
  const busy = (x: number, y: number) => [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => taken(x + a, y + b)));
  for (let y = -30; y < HEIGHT + 30; y++) for (let x = -30; x < WIDTH + 24; x++) {
    const inside = x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT, g = groundAt(x, y), r = hash(x, y), jx = x + (hash(x, y, 1) - .5) * .7, jy = y + (hash(x, y, 2) - .5) * .7;
    if (g === 'snow') { if (!nearHouse(x, y, 1.5) && !(inside && taken(x, y)) && r > (inside ? .985 : .93)) out.push({ sprite: `tree-bare-${1 + Math.floor(hash(x, y, 3) * 3)}`, x: jx, y: jy }); else if (r < .3 && damp(x, y)) out.push({ sprite: 'reeds', x: jx, y: jy }); continue; }
    if (g === 'ice') continue;
    if (g === 'boards' || g === 'flags' || g === 'straw') continue;
    if (nearHouse(x, y, inside ? .6 : 1.5) || inside && taken(x, y)) continue;
    if (g === 'grass') {
      // An orchard in rows on the western slope, loose trees elsewhere.
      if (m.orchard && !inside && x < -1 && x > -22 && y > 9 && y < 25 && x % 3 === 0 && y % 3 === 0) { out.push({ sprite: `pear-${1 + Math.floor(r * 2)}`, x: jx, y: jy }); continue; }
      if (!inside && r > .93) { out.push({ sprite: `tree-${1 + Math.floor(hash(x, y, 3) * 4)}`, x: jx, y: jy }); continue; }
      if (r > .9 && !inside || r > .975) { out.push({ sprite: `bush-${1 + Math.floor(hash(x, y, 4) * 2)}`, x: jx, y: jy }); continue; }
      if (r < .3) out.push({ sprite: `grass-${1 + Math.floor(hash(x, y, 5) * 2)}`, x: jx, y: jy });
    }
    if (g === 'field' && !inside && x > 20 && y % 2 === 0) out.push({ sprite: 'vine', x: x + .2, y });
    if (g === 'mud' && r > .5 && !busy(x, y)) out.push({ sprite: 'reeds', x: jx, y: jy });
    if (g === 'water' && groundAt(x - 1, y) === 'mud' && r > .35 && (y < m.stage[0] - 1 || y > m.stage[1] + 1)) out.push({ sprite: 'reeds', x: jx - .3, y: jy });
  }
  out.push(...m.extra);
  return out;
}
