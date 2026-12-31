// Paints the ground, pixel by pixel, for the map and for everything that is visible beyond it.
import { fbm, hash, noise, quantise } from './engine.mjs';
import { MISSIONS } from '../../src/maps/index.ts';

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mul = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
/** Cobbles: the nearest of many jittered stones. */
function cobble(x, y, s) {
  const X = x / s, Y = y / s, cx = Math.floor(X), cy = Math.floor(Y); let a = 9, b = 9, id = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const px = cx + i + .15 + .7 * hash(cx + i, cy + j, 1), py = cy + j + .15 + .7 * hash(cx + i, cy + j, 2), d = Math.hypot(X - px, Y - py); if (d < a) { b = a; a = d; id = hash(cx + i, cy + j, 3); } else if (d < b) b = d; }
  return { gap: b - a, id, a };
}
let bank = 41;
const P = {
  grass(x, y) { const big = fbm(x * .16, y * .16, 1), mid = fbm(x * .9, y * .9, 2), blade = noise(x * 21 + y * 8, y * 21 - x * 8, 3), tuft = fbm(x * 3.4, y * 3.4, 4); let c = mix(mix([104, 104, 50], [128, 118, 62], big * 1.5 - .3), [78, 86, 42], Math.max(0, mid * 1.8 - .8)); c = mul(c, .62 + .5 * blade + .34 * tuft); if (hash(x * 9, y * 9, 5) > .986 && mid > .5) c = hash(x * 9, y * 9, 6) > .5 ? [206, 190, 130] : [186, 120, 92]; return tuft > .66 ? mix(c, [146, 124, 76], (tuft - .66) * 2.4) : c; },
  dirt(x, y) { const n = fbm(x * 1.3, y * 1.3, 11), f = fbm(x * 9, y * 9, 12, 3), p = cobble(x, y, .13); let c = mul(mix([126, 102, 72], [146, 122, 88], n), .62 + .66 * f); if (p.id > .9 && p.a < .3) c = mul([150, 140, 122], .8 + .5 * (.3 - p.a)); return c; },
  mud(x, y) { const n = fbm(x * 1.6, y * 1.6, 21), f = fbm(x * 8, y * 8, 22, 3); const c = mul(mix([88, 72, 54], [108, 90, 66], n), .56 + .7 * f); return n < .4 ? mix(c, [96, 104, 104], (.4 - n) * 3.4 * (.6 + f * .6)) : c; },
  paved(x, y) { const w = [x + (fbm(x * 1.7, y * 1.7, 31, 2) - .5) * .12, y + (fbm(x * 1.7, y * 1.7, 32, 2) - .5) * .12], c = cobble(w[0], w[1], .235), worn = fbm(x * .5, y * .5, 33), g = fbm(x * 12, y * 12, 34, 3); if (c.gap < .13) return mul(worn > .52 ? [84, 82, 48] : [82, 72, 56], .55 + .5 * g); const lit = 1.06 - c.a * .36, base = c.id > .72 ? [140, 126, 104] : c.id > .4 ? [126, 120, 108] : [116, 106, 90]; return mul(mix(base, [122, 102, 74], Math.max(0, worn - .55) * 2), (.6 + .56 * g) * lit * (.88 + .24 * c.id)); },
  planks(x, y) { const i = Math.floor(x / .3), f = x / .3 - i, l = Math.floor(y / 3 + hash(i, 40)), g = noise(x * 5, y * 40, i), tone = .72 + .42 * hash(i, l, 41); if (f < .07) return [30, 26, 22]; return mul(mix([128, 108, 80], [116, 110, 98], hash(i, 42)), tone * (.62 + .5 * g) * (f < .15 ? 1.2 : 1) ); },
  boards(x, y) { const i = Math.floor(y / .26), f = y / .26 - i, u = x + hash(i, 44) * 3, l = Math.floor(u / 3), g = noise(x * 34, y * 6, i), tone = .74 + .34 * hash(i, l, 45); if (f < .06 || u / 3 - l < .008) return [34, 24, 18]; return mul(mix([128, 90, 54], [104, 74, 48], hash(i, l, 46)), tone * (.66 + .46 * g)); },
  flags(x, y) { const j = Math.floor(y / .5), u = x / .62 + (j & 1) * .5, i = Math.floor(u), fx = u - i, fy = y / .5 - j, f = fbm(x * 9, y * 9, 47, 3); if (Math.min(fx, 1 - fx) < .035 || Math.min(fy, 1 - fy) < .045) return mul([58, 52, 46], .7 + .5 * f); return mul(mix([122, 116, 104], [104, 98, 90], hash(i, j, 48)), (.7 + .42 * f) * (.88 + .22 * hash(i, j, 49))); },
  straw(x, y) { const s = noise(x * 30 + y * 12, y * 30 - x * 12, 50), n = fbm(x * 2, y * 2, 51); return mul(mix([112, 88, 56], [168, 142, 84], Math.min(1, s * n * 2.4)), .6 + .6 * fbm(x * 9, y * 9, 52, 3)); },
  snow(x, y) { const n = fbm(x * .5, y * .5, 91), f = fbm(x * 5, y * 5, 92, 4), r = noise(x * 2.2 + y * .7, y * 5, 93); let c = mul(mix([222, 228, 234], [196, 206, 220], n), .82 + .2 * f + .06 * r); if (hash(x * 8, y * 8, 94) > .965 && f > .52) c = mix(c, [120, 110, 78], .7); return c; },
  ice(x, y) { const n = fbm(x * .7, y * .4, 95), f = fbm(x * 7, y * 3, 96, 3), l = Math.abs(fbm(x * .9, y * .9, 97, 4) - .5); const c = mul(mix([188, 204, 212], [206, 218, 224], n), .84 + .24 * f); return l < .006 ? mix(c, [232, 240, 244], .8) : c; },
  water(x, y) { const flow = fbm(x * 1.1, y * .42 + 3, 51, 4), r = noise(x * 6.5 + flow * 5, y * 2.4, 52), deep = Math.min(1, Math.max(0, (x - bank + 1) * .16)); let c = mix([74, 90, 80], [44, 64, 70], deep); c = mul(c, .7 + .55 * flow); if (r > .8 && flow > .5) c = mix(c, [122, 140, 138], (r - .8) * 1.8); return c; },
  field(x, y) { const row = Math.sin((y + (fbm(x * .5, y * .5, 61, 2) - .5) * .5) * 11), f = fbm(x * 8, y * 8, 62, 3); const c = mul(row > 0 ? [138, 112, 72] : [98, 78, 52], .56 + .66 * f + row * .1); return row > .4 && hash(x * 7, y * 7, 63) > .72 ? mix(c, [168, 150, 86], .7) : c; },
  garden(x, y) { const row = y * 2.2, i = Math.floor(row), fy = row - i, u = x * 2.6 + hash(i, 70), j = Math.floor(u), fx = u - j, d = Math.hypot(fx - .5, (fy - .5) * 1.2), f = fbm(x * 9, y * 9, 71, 3); if (d < .36 && hash(i, j, 72) > .18) { const leaf = .5 + .5 * Math.sin(Math.atan2(fy - .5, fx - .5) * 7 + d * 16); return mul(hash(i, 73) > .5 ? [104, 126, 74] : [126, 132, 82], (.62 + .5 * leaf) * (1.2 - d)); } return mul([96, 74, 52], .56 + .64 * f); },
};
export function paint({ left, top, w, y0, y1, map }) {
  const { ground: groundAt, houses: HOUSES, river } = MISSIONS[map], indoor = new Set(['boards', 'flags', 'straw']); bank = river ?? 41;
  const data = new Uint8Array(w * (y1 - y0));
  for (let py = y0; py < y1; py++) for (let px = 0; px < w; px++) {
    const sx = px + left, sy = py + top, x = sx / 64 + sy / 32, y = sy / 32 - sx / 64;
    // ragged edges between one kind of ground and the next
    const e1 = (fbm(x * 1.5, y * 1.5, 81, 3) - .5) * 1.0, e2 = (noise(x * 15, y * 15, 82) - .5) * .32, kind = groundAt(x, y), hard = kind === 'planks' || indoor.has(kind);
    const k = hard ? kind : groundAt(x + e1 + e2, y + (fbm(x * 1.5, y * 1.5, 83, 3) - .5) + e2), use = (k === 'planks' || indoor.has(k)) && !hard ? kind : k;
    let c = P[use](x, y);
    if (use === 'planks' && map === 'yard' && (Math.abs(y - 15.62) < .05 || Math.abs(y - 18.38) < .05)) c = mul(c, .6);
    if (use === 'water') { // the bank throws a shadow, the stage too
      for (const d of [.25, .6]) if (groundAt(x - d, y) !== 'water') c = mul(c, .72); if (groundAt(x, y + .5) === 'planks' || groundAt(x - .2, y + .9) === 'planks') c = mul(c, .55);
      if (!['water', 'planks'].includes(groundAt(x - .32 - e1 * .4, y)) && noise(x * 9, y * 9, 84) > .5) c = mix(c, [176, 178, 158], .45);
    }
    // people walk close to houses, grass does not grow there
    for (const h of HOUSES) { const d = Math.max(h.x - .5 - x, x - h.x - h.w + .5, h.y - .5 - y, y - h.y - h.h + .5); if (d > 0 && d < .75 && use === 'grass') c = mix(P.dirt(x, y), c, Math.max(0, Math.min(1, d * 1.8 - .25 + e2 * 2))); if (d > -.2 && d < .3) c = mul(c, .68 + d); }
    const cloud = .86 + .28 * fbm(x * .07 + 9, y * .07, 85, 3); c = mul(c, cloud);
    data[(py - y0) * w + px] = quantise(c[0], c[1], c[2], px, py, 11);
  }
  return data;
}
