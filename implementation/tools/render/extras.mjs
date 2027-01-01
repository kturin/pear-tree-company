// Icons of things, and moving effects. The signs for orders are in glyphs.mjs, the faces in portraits.py.
import { ball, box, cut, drum, egg, fbm, limb, moved, noise, quantise, rough, trim } from './engine.mjs';
import { cloth, figure, iron, leather, shade, steel, wood } from './people.mjs';

const VIOLET = { color: [150, 110, 190], shine: .4, gloss: 12, tex: () => [176, 134, 220] }, PALE = { color: [226, 220, 200], tex: () => [240, 234, 214] }, GOLD = { color: [214, 170, 80], shine: .6, gloss: 18 }, RED = cloth([168, 48, 38], .1), LINEN = cloth([214, 204, 176], .15), SKIN = { color: [206, 160, 126], shine: .08, gloss: 8 }, ROCK = { color: [134, 128, 116], tex: (x, y, z) => shade([140, 134, 120], .6 + .7 * fbm(x * 6, y * 6, z * 6)) };
const arrow = (a, b, m = VIOLET, r = .05) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), u = d.map((v) => v / l), n = b.map((v, i) => v - u[i] * .22); return [limb(a, n, r, r, m), limb(n, b, r * 2.7, .005, m)]; };
const swordAt = (a, b, m = steel) => { const d = b.map((v, i) => v - a[i]), at = (t) => a.map((v, i) => v + d[i] * t); return [limb(at(.24), b, .045, .012, m), limb(at(0), at(.22), .035, .032, wood), limb([at(.23)[0], at(.23)[1] - .16, at(.23)[2]], [at(.23)[0], at(.23)[1] + .16, at(.23)[2]], .03, .03, iron), ball(at(-.02), .05, GOLD)]; };
const crossbow = (z = .4) => [limb([-.55, 0, z - .1], [.45, 0, z + .08], .05, .04, wood), ...[-1, 1].flatMap((s) => [limb([.4, 0, z + .08], [.3, s * .26, z + .07], .035, .028, steel), limb([.3, s * .26, z + .07], [.12, s * .42, z + .04], .028, .015, steel), limb([.12, s * .42, z + .04], [-.12, 0, z + .02], .008, .008, LINEN)]), limb([-.1, 0, z + .07], [.62, 0, z + .16], .016, .016, wood), limb([.58, 0, z + .155], [.7, 0, z + .175], .035, .004, iron)];
const boot = (x = 0) => { const m = leather([98, 66, 42]); return [limb([x, 0, .72], [x, 0, .2], .14, .1, m), limb([x, 0, .14], [x + .3, 0, .1], .11, .08, m, .06), limb([x, 0, .74], [x, 0, .68], .16, .16, leather([70, 46, 30])), box([x + .12, 0, .02], [.25, .1, .025], iron, .02)]; };
const cask = () => { const m = wood; return [drum([0, 0, .4], .26, .36, m, .07), ...[.12, .28, .54, .68].map((z) => drum([0, 0, z], .29 + (z > .2 && z < .6 ? .03 : 0), .02, iron))]; };
const grenade = (c = [0, 0, .32]) => [ball(c, .26, iron), limb([c[0], c[1], c[2] + .24], [c[0] + .1, c[1] + .04, c[2] + .44], .035, .03, LINEN), ball([c[0] + .12, c[1] + .05, c[2] + .5], .07, { color: [255, 180, 60], tex: () => [340, 220, 90] })];
const sling = (pts, r, m) => pts.slice(1).map((p, i) => limb(pts[i], p, r, r, m)), HEMP = { color: [176, 150, 98], tex: (x, y, z) => shade([184, 158, 104], .62 + .6 * noise(x * 34 + z * 30, y * 34, z * 20)) }, BRASS = { color: [206, 164, 72], shine: .7, gloss: 20 }, HIDE = leather([126, 84, 50]);
const person = (id, pose = 'stand', f = 0) => moved(figure(id, pose, f), [0, 0, 0]);
export const ICONS = {
  rope: () => [...[0, 1, 2, 3].map((i) => ({ ...drum([0, 0, .16 + i * .1], .34 - i * .012, .05, HEMP), d: (x, y, z) => { const a = Math.hypot(x, y) - .32 + i * .012, b = z - .16 - i * .1; return Math.hypot(a, b) - .065; } })), limb([.3, .1, .5], [.5, .16, .16], .04, .04, HEMP), limb([.5, .16, .16], [.6, .1, .3], .035, .03, steel), limb([.6, .1, .3], [.52, .02, .42], .03, .01, steel)],
  bandage: () => [limb([-.3, 0, .24], [.22, 0, .24], .22, .22, LINEN), limb([-.31, 0, .24], [-.34, 0, .24], .1, .1, cloth([190, 178, 150])), box([.2, -.2, .05], [.34, .16, .02], LINEN, .01)],
  crowbar: () => [limb([-.55, .1, .1], [.4, -.06, .66], .055, .05, iron), limb([.4, -.06, .66], [.56, -.06, .56], .05, .03, iron), limb([-.55, .1, .1], [-.66, .12, .08], .05, .02, iron)],
  skin: () => [egg([0, 0, .32], [.3, .2, .3], HIDE), limb([.1, 0, .56], [.26, 0, .82], .1, .06, HIDE), limb([.26, 0, .82], [.31, 0, .92], .045, .04, wood), limb([-.2, 0, .55], [.2, 0, .7], .02, .02, HEMP)],
  spikes: () => [limb([-.3, 0, .34], [.34, 0, .34], .1, .09, iron), ...[-.28, -.08, .12, .32].flatMap((x) => [-.09, .09].map((y) => limb([x, y, .3], [x, y, .04], .045, .008, steel))), limb([-.24, -.12, .42], [-.1, .1, .66], .035, .035, HIDE), limb([-.1, .1, .66], [.18, -.1, .42], .035, .035, HIDE)],
  whistle: () => [ball([-.12, 0, .32], .22, BRASS), limb([-.1, 0, .46], [.44, 0, .5], .09, .06, BRASS), cut(ball([-.12, 0, .32], .225, iron), box([-.12, -.2, .32], [.3, .22, .3], iron)), limb([-.28, 0, .44], [-.44, 0, .7], .02, .02, HEMP)],
  quiver: () => [limb([-.18, 0, .1], [.14, 0, .72], .15, .18, HIDE), ...[[0, 0], [.09, .06], [-.07, .07], [.03, -.09], [.13, -.04]].map(([x, y]) => limb([.1 + x, y, .66], [.22 + x, y, .98], .022, .022, wood)), ...[[0, 0], [.09, .06], [-.07, .07]].map(([x, y]) => limb([.2 + x, y, .9], [.23 + x, y, 1], .05, .03, LINEN))],
  stone: () => [rough(egg([0, 0, .28], [.32, .26, .22], ROCK), .05, 4)],
  sausage: () => [...sling([[-.46, 0, .5], [-.24, 0, .28], [.1, 0, .22], [.4, 0, .4]], .13, { color: [152, 70, 44], shine: .35, gloss: 12 }), limb([.42, 0, .42], [.52, 0, .54], .03, .02, LINEN), limb([-.48, 0, .52], [-.58, 0, .62], .03, .02, LINEN)],
  goose: () => { const G = { color: [228, 224, 212], tex: (a, b, c) => shade([232, 228, 216], .8 + .3 * noise(a * 40, b * 40, c * 40)) }; return [rough(egg([0, 0, .24], [.32, .26, .25], cloth([150, 126, 84])), .03, 7), limb([0, 0, .44], [.06, 0, .8], .075, .06, G), egg([.08, 0, .86], [.1, .075, .075], G), limb([.14, 0, .86], [.34, 0, .82], .05, .02, { color: [226, 132, 40] }), ball([.12, -.06, .9], .016, { color: [20, 16, 14] }), limb([-.12, .1, .46], [.12, -.1, .46], .035, .035, HEMP)]; },
  blanket: () => [...[0, 1, 2].map((i) => rough(box([0, 0, .12 + i * .15], [.4 - i * .02, .3, .07], cloth(i % 2 ? [150, 66, 54] : [178, 158, 116]), .05), .02, 6))],
  tinderbox: () => [box([-.08, 0, .16], [.28, .2, .13], BRASS, .03), box([-.08, 0, .32], [.29, .21, .03], BRASS, .015), rough(egg([.38, -.08, .12], [.12, .1, .09], { color: [70, 66, 66] }), .03, 6), ...[0, 1, 2, 3].map((i) => limb([.34, 0, .3], [.34 + Math.cos(i * 1.4) * .24, 0, .52 + Math.sin(i * 1.4) * .22], .025, .005, { color: [255, 190, 80], tex: () => [340, 210, 80] }))],
  bag: () => [rough(box([0, 0, .3], [.36, .18, .26], HIDE, .08), .015, 7), rough(box([0, -.02, .46], [.38, .2, .13], leather([98, 64, 38]), .06), .015, 7), box([0, -.22, .36], [.05, .02, .06], BRASS, .01), limb([-.34, 0, .5], [-.1, 0, .92], .03, .03, HIDE), limb([-.1, 0, .92], [.34, 0, .5], .03, .03, HIDE)],
  ...Object.fromEntries([['bottle', [62, 104, 70], null], ['brandy', [150, 92, 30], 1], ['oil', [116, 108, 40], 1], ['water', [84, 134, 158], 1], ['powder', [38, 36, 38], 1], ['brew', [104, 74, 46], 1], ['beer', [176, 132, 58], 1]].map(([n, c, f]) => [n, () => { const g = { color: c, shine: .85, gloss: 26, tex: (x, y, z) => shade(f && z < .44 ? c : [62, 104, 70], .75 + .4 * noise(x * 6, y * 6, z * 6)) }; return [drum([0, 0, .26], .2, .25, g, .03), limb([0, 0, .5], [0, 0, .66], .17, .065, g, .03), limb([0, 0, .62], [0, 0, .84], .065, .06, g), drum([0, 0, .85], .075, .02, g), ...(f ? [drum([0, 0, .9], .05, .05, wood)] : []), ...(n === 'brandy' ? [{ ...drum([0, 0, .26], .215, .1, LINEN), d: ((d) => (x, y, z) => Math.max(d(x, y, z), y + .02))(drum([0, 0, .26], .238, .1, LINEN).d) }] : [])]; }])),
  empty: () => [ball([0, 0, .02], .02, iron)],
  arquebus: () => [limb([-.6, 0, .22], [-.2, 0, .34], .1, .05, wood), limb([-.2, 0, .34], [.35, 0, .46], .045, .04, wood), limb([-.15, 0, .41], [.7, 0, .6], .04, .036, iron), box([-.1, .04, .43], [.07, .04, .05], GOLD, .01)],
  grenade: () => grenade(),
  wait: () => [drum([0, 0, .06], .28, .05, wood), drum([0, 0, .88], .28, .05, wood), limb([0, 0, .14], [0, 0, .44], .22, .03, { color: [214, 190, 130], shine: .5, gloss: 30 }), limb([0, 0, .8], [0, 0, .46], .22, .03, { color: [168, 184, 186], shine: .6, gloss: 30 }), ...[0, 1, 2].map((i) => limb([Math.cos(i * 2.1) * .24, Math.sin(i * 2.1) * .24, .08], [Math.cos(i * 2.1) * .24, Math.sin(i * 2.1) * .24, .86], .025, .025, wood))],
};
// ---- effects made from noise ----
const FIRE = [[34, 24, 20], [70, 34, 22], [126, 36, 16], [186, 62, 18], [232, 108, 28], [252, 160, 52], [255, 206, 104], [255, 240, 190]];
const heat = (t, x, y) => { const f = Math.max(0, Math.min(.999, t)) * (FIRE.length - 1), i = Math.floor(f), a = FIRE[i], b = FIRE[i + 1]; return quantise(...a.map((v, k) => v + (b[k] - v) * (f - i)), x, y, 16); };
const film = (w, h, ax, ay, f) => { const data = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data[y * w + x] = f(x, y); return trim({ w, h, ax, ay, data }); };
const holes = (x, y) => [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) << 2 | x & 3] / 16;
/** Ice, told by its colour: the darker, the thinner. Ragged edges let neighbouring tiles run into each other. */
function ice(out) {
  const W = 88, H = 48, tone = { 3: [[150, 172, 184], .5], 2: [[92, 118, 134], .74], 1: [[40, 58, 72], .95] };
  const at = (x, y) => { const sx = (x - W / 2) / 64, sy = (y - H / 2) / 32; return [sx + sy, sy - sx]; };
  for (let k = 0; k < 4; k++) {
    const mask = (x, y, grow) => { const [u, v] = at(x, y), n = (fbm(u * 3 + k * 9, v * 3 + 4, k, 4) - .5) * .5; return grow + n - Math.max(Math.abs(u), Math.abs(v)); };
    for (const t of [3, 2, 1]) out[`ice-${t}-${k}`] = film(W, H, W / 2, H / 2, (x, y) => {
      const m = mask(x, y, .64), [c, a] = tone[t]; if (m < 0 || Math.min(1, m * 6) * a < holes(x, y)) return 0;
      const [u, v] = at(x, y), f = fbm(u * 5 + k * 3, v * 9, t, 3), line = Math.abs(fbm(u * 2.2 + k * 5, v * 2.2 + 7, 3, 3) - .5);
      if (t < 3 && line < (t === 1 ? .016 : .008)) return quantise(206, 220, 228, x, y, 10);
      const g = .78 + .44 * f; return quantise(c[0] * g, c[1] * g, c[2] * g, x, y, 10); });
    out[`hole-${k}`] = film(W, H, W / 2, H / 2, (x, y) => {
      const m = mask(x, y, .62); if (m < 0) return 0; const [u, v] = at(x, y), f = fbm(u * 3 + k, v * 7, 5, 3);
      if (m < .03) return quantise(214, 226, 232, x, y, 8); const g = .6 + .7 * f; return quantise(26 * g, 42 * g, 52 * g, x, y, 8); });
    // Water with water on every side needs no edge.
    out[`deep-${k}`] = film(W, H, W / 2, H / 2, (x, y) => { if (mask(x, y, .7) < 0) return 0; const [u, v] = at(x, y), f = fbm((u + k * .37) * 2.4, (v + k * .71) * 6, 5, 4), g = .62 + .66 * f; return f > .66 ? quantise(74, 96, 106, x, y, 8) : quantise(26 * g, 42 * g, 52 * g, x, y, 8); });
    out[`drift-${k}`] = film(W, H, W / 2, H / 2, (x, y) => { const m = mask(x, y, .6); if (m < 0 || Math.min(1, m * 5) < holes(x, y)) return 0; const [u, v] = at(x, y), f = fbm(u * 4 + k * 2, v * 6, 8, 4), g = .86 + .2 * f; return quantise(228 * g, 234 * g, 240 * g, x, y, 8); });
  }
}
export function effects() {
  const out = {}; ice(out);
  for (let k = 0; k < 14; k++) { // an explosion that turns into smoke
    const t = k / 13, R = 26 + 62 * Math.sqrt(t);
    out[`blast-${k}`] = film(210, 200, 105, 140, (x, y) => {
      const u = (x - 105) / R, v = (y - 122 + t * 46) / (R * .86), n = fbm(u * 2.6 + 5, v * 2.6 - t * 1.6, t * 2.2, 5), d = Math.hypot(u, v) + (n - .5) * 1.25, edge = 1 - d;
      if (edge < 0) return 0;
      const hot = edge * 1.5 + .55 - t * 1.75 + (n - .5) * 1.1;
      if (hot > .12) return heat(hot, x, y);
      const a = Math.min(1, edge * 3) * (1.15 - t); if (a < holes(x, y)) return 0;
      const g = 52 + 74 * n + 34 * t + (u + v < -.2 ? 16 : 0); return quantise(g, g * .95, g * .88, x, y, 10);
    });
  }
  for (let k = 0; k < 10; k++) { const t = k / 10; out[`flame-${k}`] = film(44, 64, 22, 56, (x, y) => {
    const u = (x - 22) / 15, v = (56 - y) / 50; if (v < -.08) return 0;
    const n = fbm(u * 1.9 + 3, v * 3.2 - t * 3.0, Math.sin(t * 6.283) * .6 + 4, 4), w = (1 - v) * (.62 + .5 * n) * (v < .22 ? Math.sqrt(Math.max(0, (v + .08) / .3)) : 1), d = Math.abs(u + (n - .5) * 1.1 * v) / Math.max(.05, w);
    return d > 1 || v > .55 + n * .6 ? 0 : heat(1.12 - d * .5 - v * .62 + (n - .5) * .4, x, y); }); }
  for (let k = 0; k < 8; k++) for (const thin of [0, 1]) { const t = k / 8 * 6.283; out[`smoke-${thin}-${k}`] = film(104, 84, 52, 58, (x, y) => {
    const u = (x - 52) / 46, v = (y - 42) / 34, n = fbm(u * 2 + Math.cos(t) * .22, v * 2 + Math.sin(t) * .22, 7.3, 5), a = (1.12 - Math.hypot(u, v) * 1.05 + (n - .5) * 1.5) * (thin ? .5 : .92);
    if (a < holes(x, y) + .06) return 0; const g = 112 + 100 * n - v * 22 - u * 10; return quantise(g * 1.02, g, g * .94, x, y, 9); }); }
  for (let k = 0; k < 6; k++) { const t = k / 5; out[`flash-${k}`] = film(70, 60, 35, 42, (x, y) => { const u = (x - 35) / (8 + 22 * Math.sqrt(t)), v = (y - 32) / (7 + 19 * Math.sqrt(t)), n = fbm(u * 3, v * 3, t * 4, 4), e = 1 - Math.hypot(u, v) - (n - .5) * 1.1; return e < 0 || e * (1.3 - t) < holes(x, y) * .5 ? 0 : heat(e + .8 - t * .95, x, y); }); }
  return out;
}
/** Panels and frames for the interface: dark worn wood, iron and brass. */
export function panel(w, h) {
  const data = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x / w * 6.2832, wrap = [Math.cos(X) * 9, Math.sin(X) * 9], board = Math.floor(y / 37.5), fy = y / 37.5 - board, n = fbm(wrap[0] * .5, wrap[1] * .5 + y * .16, board * 9, 5), fine = noise(wrap[0] * 6, y * 1.4, wrap[1] * 6);
    let f = (.52 + .5 * n + .16 * fine) * (fy < .045 ? .35 : fy < .09 ? 1.3 : fy > .95 ? .6 : 1); if (y < 3) f = [1.9, 1.35, .3][y];
    data[y * w + x] = quantise(82 * f, 62 * f, 43 * f, x, y, 9);
  }
  return { w, h, ax: 0, ay: 0, data };
}
/** A surface that repeats without a seam. The edges of buttons and wells come from the style sheet. */
export function slab(w, h, base = [92, 84, 70]) {
  const data = new Uint8Array(w * h), T = 6.2832;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = x / w * T, b = y / h * T, n = fbm(Math.cos(a) * 1.4 + base[0], Math.sin(a) * 1.4 + Math.cos(b) * 1.4, Math.sin(b) * 1.4, 4), s = noise(x * .8, y * .8, 3);
    const f = .72 + .46 * n + .12 * s;
    data[y * w + x] = quantise(base[0] * f, base[1] * f, base[2] * f, x, y, 9);
  }
  return { w, h, ax: 0, ay: 0, data };
}
