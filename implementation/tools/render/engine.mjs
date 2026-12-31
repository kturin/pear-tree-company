// A small renderer for pre-rendered sprites, the way games around 2000 made theirs: simple 3D models,
// one fixed camera, one lamp, reduced to 256 colours with dithering. Models are distance functions.
import { deflateSync } from 'node:zlib';

export const PX = 64 / Math.SQRT2;              // pixels per tile length, so that a tile is 64 x 32
export const C30 = Math.cos(Math.PI / 6), S2 = Math.SQRT1_2;
const RIGHT = [S2, -S2, 0];
const norm = (v) => { const l = Math.hypot(...v); return v.map((a) => a / l); };
const LAMP = norm([-.28, .72, .95]);

// ---- noise ----
const hash3 = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (t) => t * t * (3 - 2 * t);
export function noise(x, y, z = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = smooth(x - X), v = smooth(y - Y), w = smooth(z - Z);
  const l = (a, b, t) => a + (b - a) * t, h = (i, j, k) => hash3(X + i, Y + j, Z + k);
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
export const fbm = (x, y, z = 0, n = 4) => { let s = 0, a = .5, f = 1; for (let i = 0; i < n; i++) { s += a * noise(x * f, y * f, z * f + i * 7.1); a *= .5; f *= 2.03; } return s / (1 - 2 ** -n); };
export const hash = (x, y = 0, z = 0) => hash3(Math.floor(x), Math.floor(y), Math.floor(z));

// ---- shapes: [distance function, material, smoothness, centre, radius] ----
const len = Math.hypot;
export const ball = (c, r, m, k = 0) => ({ m, k, c, r, d: (x, y, z) => len(x - c[0], y - c[1], z - c[2]) - r });
export const egg = (c, r, m, k = 0) => ({ m, k, c, r: Math.max(...r), d: (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], e = (z - c[2]) / r[2], q = len(a, b, e); return q < 1e-6 ? -Math.min(...r) : (q * (q - 1)) / len(a / r[0], b / r[1], e / r[2]); } });
/** A limb: a cone with round ends from a to b. */
export const limb = (a, b, ra, rb, m, k = 0) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], bb = bx * bx + by * by + bz * bz || 1e-9;
  return { m, k, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.sqrt(bb) / 2 + Math.max(ra, rb), d: (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / bb));
    return len(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
  } };
};
/** A box, optionally turned around the vertical axis, with rounded edges. */
export const box = (c, h, m, round = .01, turn = 0, k = 0) => {
  const co = Math.cos(turn), si = Math.sin(turn);
  return { m, k, c, r: len(...h), d: (x, y, z) => {
    const X = x - c[0], Y = y - c[1], a = Math.abs(X * co + Y * si) - h[0] + round, b = Math.abs(-X * si + Y * co) - h[1] + round, e = Math.abs(z - c[2]) - h[2] + round;
    return len(Math.max(a, 0), Math.max(b, 0), Math.max(e, 0)) + Math.min(Math.max(a, b, e), 0) - round;
  } };
};
/** An upright drum with its own bulge. */
export const drum = (c, r, h, m, bulge = 0, k = 0) => ({ m, k, c, r: len(r + bulge, h), d: (x, y, z) => {
  const q = (z - c[2]) / h, R = r + bulge * Math.max(0, 1 - q * q), a = len(x - c[0], y - c[1]) - R, b = Math.abs(z - c[2]) - h;
  return Math.min(Math.max(a, b), 0) + len(Math.max(a, 0), Math.max(b, 0));
} });
/** A roof: a prism along x (or y) with a ridge. */
export const gable = (c, h, m, alongX = true, k = 0) => ({ m, k, c, r: len(...h), d: (x, y, z) => {
  const X = Math.abs(x - c[0]), Y = Math.abs(y - c[1]), side = alongX ? Y : X, along = alongX ? X : Y, hs = alongX ? h[1] : h[0], ha = alongX ? h[0] : h[1];
  const Z = z - c[2], n = len(h[2], hs), slope = (side * h[2] + Z * hs - h[2] * hs) / n;
  return Math.max(slope, -Z, along - ha);
} });
export const cut = (a, b) => ({ m: a.m, k: a.k, c: a.c, r: a.r, d: (x, y, z) => Math.max(a.d(x, y, z), -b.d(x, y, z)) });
export const rough = (a, amount, scale) => ({ ...a, r: a.r + amount, slack: .6, d: (x, y, z) => { const d = a.d(x, y, z); return d > amount * 3 ? d - amount : d - (fbm(x * scale, y * scale, z * scale, 3) - .5) * 2 * amount; } });
const here = (x, y, z) => [x, y, z];
/** Turn a group and put it somewhere. Textures move along. */
export const moved = (list, [dx, dy, dz = 0], turn = 0) => {
  const co = Math.cos(turn), si = Math.sin(turn);
  return list.map((s) => ({ ...s, c: [s.c[0] * co - s.c[1] * si + dx, s.c[0] * si + s.c[1] * co + dy, s.c[2] + dz], facing: (s.facing ?? 0) + turn,
    d: (x, y, z) => { const X = x - dx, Y = y - dy; return s.d(X * co + Y * si, -X * si + Y * co, z - dz); },
    local: (x, y, z) => { const X = x - dx, Y = y - dy; return (s.local ?? here)(X * co + Y * si, -X * si + Y * co, z - dz); } }));
};
/** Tip a whole model over, for people who lie on the ground. */
export const lying = (list, z = .1) => list.map((s) => ({ ...s, c: [s.c[2] - .55, s.c[1], z - s.c[0]], d: (x, y, Z) => s.d(z - Z, y, x + .55), local: (x, y, Z) => (s.local ?? here)(z - Z, y, x + .55) }));

// ---- palette: ramps of natural colours, 1 is transparent, 2 and 3 are shadow ----
const RAMPS = [[122, 104, 78], [96, 74, 48], [146, 118, 78], [178, 152, 108], [88, 94, 48], [112, 118, 62], [70, 82, 52], [134, 130, 72], [118, 112, 100], [142, 136, 124], [100, 98, 96], [150, 56, 42], [118, 40, 32], [172, 92, 56], [70, 98, 132], [54, 74, 104], [104, 136, 156], [66, 96, 100], [206, 168, 132], [168, 120, 88], [96, 62, 84], [206, 162, 66], [58, 50, 44], [150, 158, 164]];
export const PALETTE = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [8, 7, 6]];
for (const [r, g, b] of RAMPS) for (let i = 0; i < 9; i++) { const f = [.16, .3, .45, .61, .78, .96, 1.15, 1.36, 1.6][i], w = Math.max(0, f - 1) * 26; PALETTE.push([r, g, b].map((c, j) => Math.min(255, Math.round(c * f + w * (j === 2 ? .7 : 1))))); }
for (const f of [[255, 246, 200], [255, 226, 130], [255, 190, 70], [250, 142, 40], [226, 92, 24], [178, 52, 18], [112, 30, 14], [235, 232, 224], [206, 202, 194], [176, 172, 164], [146, 142, 136], [255, 255, 255], [242, 222, 160], [184, 146, 220], [128, 92, 168], [52, 34, 24]]) PALETTE.push(f);
while (PALETTE.length < 256) PALETTE.push([20, 16, 12]);
const LUT = new Uint8Array(32 * 32 * 32);
for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) {
  let best = 3, bd = 1e9;
  for (let i = 3; i < 256; i++) { const p = PALETTE[i], dr = p[0] - r * 8.2, dg = p[1] - g * 8.2, db = p[2] - b * 8.2, d = dr * dr * .9 + dg * dg * 1.4 + db * db * .7; if (d < bd) { bd = d; best = i; } }
  LUT[r << 10 | g << 5 | b] = best;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function quantise(r, g, b, x, y, strength = 13) {
  const d = (BAYER[(y & 3) << 2 | x & 3] / 15 - .5) * strength, q = (v) => Math.max(0, Math.min(31, Math.round((v + d) / 8.2)));
  return LUT[q(r) << 10 | q(g) << 5 | q(b)];
}

// ---- rendering ----
/** Draws a model. Returns palette indices with the anchor (the model's origin) in the picture. */
export function render(list, { turn = 0, w, h, ax, ay, ss = 2, shadow = true, scale = 1, lamp = LAMP, dither = 13, ambient = .34, tilt } = {}) {
  // Portraits and icons look at things from another angle than the game does.
  const e = tilt ?? Math.PI / 6, VIEW = [-Math.cos(e) * S2, -Math.cos(e) * S2, -Math.sin(e)], UP = [-Math.sin(e) * S2, -Math.sin(e) * S2, Math.cos(e)];
  const shapes = list.map((s) => ({ ...s, r: s.r + (s.k || 0) }));
  const co = Math.cos(turn), si = Math.sin(turn);
  let hit = null;
  const dist = (x, y, z) => { // in the frame of the model
    let d = 1e9; hit = null;
    for (const s of shapes) {
      const far = len(x - s.c[0], y - s.c[1], z - s.c[2]) - s.r;
      if (far > d + .02 && far > 0) continue;
      const e = far > .7 ? far : s.d(x, y, z);
      if (s.k && d < 1e8) { const q = Math.max(s.k - Math.abs(d - e), 0) / s.k, m = Math.min(d, e) - q * q * s.k * .25; if (e < d) hit = s; d = m; } else if (e < d) { d = e; hit = s; }
    }
    return d;
  };
  const world = (x, y, z) => dist(x * co + y * si, -x * si + y * co, z);
  const slack = shapes.some((s) => s.slack) ? .62 : .92, K = PX * scale;
  const out = new Uint8Array(w * h);
  const E = .004;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    let R = 0, G = 0, B = 0, n = 0, dark = 0;
    for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
      const u = (px + (sx + .5) / ss - ax) / K, v = (ay - py - (sy + .5) / ss) / K;
      let x = RIGHT[0] * u + UP[0] * v - VIEW[0] * 12, y = RIGHT[1] * u + UP[1] * v - VIEW[1] * 12, z = UP[2] * v - VIEW[2] * 12, t = 0, d = 1;
      for (let i = 0; i < 130 && t < 24; i++) { d = world(x, y, z); if (d < .0025) break; const s = Math.max(.002, d * slack); x += VIEW[0] * s; y += VIEW[1] * s; z += VIEW[2] * s; t += s; if (z < -.02) break; }
      if (d < .006 && z > -.02 && hit) {
        const s = hit;
        let nx = world(x + E, y, z) - world(x - E, y, z), ny = world(x, y + E, z) - world(x, y - E, z), nz = world(x, y, z + E) - world(x, y, z - E);
        const l = len(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        let ao = 0; for (const e of [.03, .08, .16, .3]) ao += Math.max(0, e - world(x + nx * e, y + ny * e, Math.max(z + nz * e, 0))) / e; ao = Math.max(0, 1 - ao * .3);
        if (z < .12) ao *= .72 + z * 2.3;
        const sh = lit(world, x + nx * .012, y + ny * .012, z + nz * .012, lamp), dif = Math.max(0, nx * lamp[0] + ny * lamp[1] + nz * lamp[2]) * sh;
        // texture in the model's own frame, so that it turns with the model
        const mx = x * co + y * si, my = -x * si + y * co, a = (s.facing ?? 0), ca = Math.cos(a), sa = Math.sin(a), n1 = nx * co + ny * si, n2 = -nx * si + ny * co;
        const [X, Y, Z] = (s.local ?? here)(mx, my, z), NX = n1 * ca + n2 * sa, NY = -n1 * sa + n2 * ca;
        const m = s.m, [cr, cg, cb] = m.tex ? m.tex(X, Y, Z, NX, NY, nz) : m.color;
        const half = norm([lamp[0] - VIEW[0], lamp[1] - VIEW[1], lamp[2] - VIEW[2]]), sp = (m.shine ?? 0) * Math.max(0, nx * half[0] + ny * half[1] + nz * half[2]) ** (m.gloss ?? 24) * sh * 255;
        const sky = ambient * ao * (.75 + .25 * nz), f = sky + dif * (.86 * (.6 + .4 * ao));
        R += cr * f * 1.03 + sp; G += cg * f + sp; B += cb * (f * .93 + sky * .16) + sp; n++;
      } else if (shadow) {
        // where the ray would meet the ground
        const o = [RIGHT[0] * u + UP[0] * v, RIGHT[1] * u + UP[1] * v, UP[2] * v], q = -o[2] / VIEW[2], gx = o[0] + VIEW[0] * q, gy = o[1] + VIEW[1] * q;
        if (world(gx, gy, .03) < 3.2) { const near = Math.min(1, Math.max(0, world(gx, gy, .02)) / .12); dark += Math.max(1 - lit(world, gx, gy, .012, lamp), (1 - near) * .75); }
      }
    }
    const i = py * w + px, all = ss * ss;
    if (n * 2 >= all) out[i] = quantise(R / n, G / n, B / n, px, py, dither);
    else if (dark / all > .16) out[i] = dark / all > .56 ? 2 : (px + py) & 1 || dark / all > .36 ? 1 : 0;
  }
  return trim({ w, h, ax, ay, data: out });
}
function lit(world, x, y, z, L) {
  let t = .02, s = 1;
  for (let i = 0; i < 26 && t < 5; i++) { const d = world(x + L[0] * t, y + L[1] * t, z + L[2] * t); if (d < .003) return 0; s = Math.min(s, 9 * d / t); t += Math.max(.018, d * .85); }
  return smooth(Math.max(0, Math.min(1, s)));
}
export function trim(p) {
  let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.data[y * p.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { w: 1, h: 1, ax: 0, ay: 0, data: new Uint8Array(1) };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, data = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) data.set(p.data.subarray((y + y0) * p.w + x0, (y + y0) * p.w + x0 + w), y * w);
  return { w, h, ax: p.ax - x0, ay: p.ay - y0, data };
}

// ---- files ----
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(data.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); };
/** An 8-bit PNG with the shared palette. */
export function png({ w, h, data }) {
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 3, 0, 0, 0], 8);
  const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) Buffer.from(data.buffer, data.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', Buffer.from(PALETTE.flat())), chunk('tRNS', Buffer.from([0, 88, 120])), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
/** Packs many small pictures into one sheet. */
export function pack(named, width = 2048) {
  const list = Object.entries(named).sort((a, b) => b[1].h - a[1].h), at = {};
  let x = 0, y = 0, row = 0;
  for (const [k, p] of list) { if (x + p.w + 1 > width) { x = 0; y += row + 1; row = 0; } at[k] = [x, y]; x += p.w + 1; row = Math.max(row, p.h); }
  const h = y + row, data = new Uint8Array(width * h), index = {};
  for (const [k, p] of list) { const [X, Y] = at[k]; for (let j = 0; j < p.h; j++) data.set(p.data.subarray(j * p.w, (j + 1) * p.w), (Y + j) * width + X); index[k] = [X, Y, p.w, p.h, Math.round(p.ax), Math.round(p.ay)]; }
  return { sheet: { w: width, h, data }, index };
}
