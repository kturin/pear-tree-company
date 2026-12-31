// The ox and the machines. All of them look along x, and are drawn in eight directions.
import { ball, box, cut, drum, egg, fbm, hash, limb, noise } from './engine.mjs';
import { cloth, iron, shade, steel, wood } from './people.mjs';

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const planks = (base, w = .13) => ({ color: base, tex: (x, y, z, nx, ny, nz) => { const [u, v] = Math.abs(nz) > .7 ? [y, x] : Math.abs(nx) > Math.abs(ny) ? [y, z] : [z, x], i = Math.floor(u / w), f = u / w - i; return shade(base, f < .09 ? .42 : (.72 + .36 * hash(i + 40, 3)) * (.8 + .36 * noise(u * 30, v * 6, i))); } });
const oak = planks([126, 92, 56]), dark = { color: [24, 19, 17] }, rope = { color: [168, 146, 98], tex: (x, y, z) => shade([172, 150, 100], .7 + .5 * noise(x * 60, y * 60, z * 60)) };
const bronze = { color: [156, 112, 52], shine: .7, gloss: 22, tex: (x, y, z) => shade([158, 114, 54], .74 + .4 * fbm(x * 11, y * 11, z * 11, 3)) };
const brass = { color: [196, 154, 66], shine: .6, gloss: 26, tex: (x, y, z) => shade([198, 156, 68], .76 + .36 * fbm(x * 14, y * 14, z * 14, 3)) };
/** A wheel that stands upright and rolls along x. */
const wheel = (x, y, r, turn = 0, spokes = 8, w = .035) => {
  const rim = { m: oak, k: 0, c: [x, y, r], r: r + w, d: (a, b, c) => { const q = Math.hypot(a - x, c - r) - r + .03, e = Math.abs(b - y) - w; return Math.max(Math.abs(q) - .03, e); } };
  const tyre = { m: iron, k: 0, c: [x, y, r], r: r + w, d: (a, b, c) => { const q = Math.hypot(a - x, c - r) - r + .006, e = Math.abs(b - y) - w - .004; return Math.max(Math.abs(q) - .009, e); } };
  return [rim, tyre, limb([x, y - w - .03, r], [x, y + w + .03, r], .05, .05, wood), ...Array.from({ length: spokes }, (_, i) => { const a = turn + i * Math.PI * 2 / spokes; return limb([x, y, r], [x + Math.cos(a) * (r - .04), y, r + Math.sin(a) * (r - .04)], .016, .013, wood); })];
};
const hide = { color: [122, 78, 46], tex: (x, y, z) => shade(mix([128, 80, 46], [206, 190, 160], fbm(x * 2.6 + 3, y * 2.6, z * 2.6 + 1, 2) > .56 ? .85 : 0), .74 + .4 * noise(x * 38, y * 38, z * 38)) }, muzzle = { color: [186, 158, 130] }, horn = { color: [214, 202, 170], shine: .3, gloss: 20 };
/** `step`: 0 stands, 1 to 4 run. */
export function ox(step = 0) {
  const s = step ? (step - 1) * Math.PI / 2 : 0, up = step ? .03 + .03 * Math.abs(Math.sin(s)) : 0, leg = (x, y, k) => { const a = step ? Math.sin(s + k) * .24 : 0, l = step ? Math.max(0, Math.cos(s + k)) * .1 : 0; return [limb([x, y, .52 + up], [x + a * .4, y, .27 + up * .5], .095, .062, hide, .05), limb([x + a * .4, y, .27 + up * .5], [x + a, y, .05 + l], .06, .045, hide, .03), ball([x + a + .01, y, .04 + l], .05, dark)]; };
  const nod = step ? -.1 : 0, z = .8 + up;
  return [egg([-.12, 0, .66 + up], [.52, .255, .27], hide, .08), egg([.22, 0, .74 + up], [.3, .24, .27], hide, .1), ...leg(-.42, -.14, 0), ...leg(-.42, .14, Math.PI), ...leg(.26, -.14, Math.PI * .8), ...leg(.26, .14, Math.PI * 1.8),
    limb([.42, 0, z], [.62, 0, z + .06 + nod], .17, .12, hide, .08), egg([.74, 0, z + .02 + nod], [.17, .115, .12], hide, .06), egg([.88, 0, z - .05 + nod], [.075, .09, .07], muzzle, .03), ball([.8, .1, z + .06 + nod], .02, dark), ball([.8, -.1, z + .06 + nod], .02, dark),
    ...[-1, 1].flatMap((q) => [limb([.66, q * .09, z + .1 + nod], [.7, q * .25, z + .15 + nod], .03, .022, horn), limb([.7, q * .25, z + .15 + nod], [.76, q * .27, z + .3 + nod], .022, .007, horn), limb([.63, q * .11, z + .04 + nod], [.58, q * .24, z + .02 + nod], .035, .022, hide)]),
    limb([-.62, 0, .78 + up], [-.7, 0, .34], .022, .014, hide), ball([-.7, 0, .3], .035, dark),
    // the yoke
    limb([.36, -.32, .98 + up], [.36, .32, .98 + up], .045, .045, wood), limb([.36, -.3, .97 + up], [-.62, -.36, .55], .018, .018, wood), limb([.36, .3, .97 + up], [-.62, .36, .55], .018, .018, wood)];
}
/** A two-wheeled cart that belongs to the ox. */
export function wain(load = true) {
  const bolt = (c) => ({ color: c, tex: (x, y, z) => shade(c, .72 + .5 * fbm(x * 7, y * 7, z * 7, 3)) });
  return [box([-.05, 0, .48], [.48, .3, .03], planks([128, 94, 58], .11), .005), ...[-1, 1].map((q) => box([-.05, q * .3, .6], [.48, .018, .1], oak, .005)), box([-.53, 0, .6], [.018, .3, .1], oak, .005), ...wheel(-.05, -.38, .33), ...wheel(-.05, .38, .33), limb([.42, -.24, .48], [.72, -.28, .52], .022, .02, wood), limb([.42, .24, .48], [.72, .28, .52], .022, .02, wood),
    ...(load ? [limb([-.4, -.14, .62], [.3, -.14, .62], .11, .11, bolt([150, 52, 42])), limb([-.4, .12, .62], [.3, .12, .62], .11, .11, bolt([64, 88, 116])), limb([-.38, 0, .8], [.28, 0, .8], .11, .11, bolt([196, 176, 128]))] : [])];
}
export function cannon() {
  return [...wheel(-.02, -.27, .3, .2), ...wheel(-.02, .27, .3, .2), limb([-.02, -.27, .3], [-.02, .27, .3], .035, .035, iron), ...[-1, 1].map((q) => limb([.08, q * .12, .38], [-.72, q * .07, .07], .06, .05, wood)), box([-.5, 0, .18], [.05, .11, .03], oak, .01),
    cut(limb([-.3, 0, .44], [.62, 0, .5], .125, .088, bronze), limb([.4, 0, .487], [.8, 0, .511], .045, .045, dark)), limb([.4, 0, .487], [.7, 0, .506], .043, .043, dark), ...[[-.28, .135], [.02, .12], [.32, .108], [.6, .108]].map(([x, r]) => limb([x, 0, .44 + (x + .3) * .065], [x + .035, 0, .442 + (x + .3) * .065], r, r, bronze)), ball([-.44, 0, .43], .045, bronze), limb([-.36, 0, .435], [-.44, 0, .43], .05, .03, bronze)];
}
/** Tin and wood, with a mane of brass leaves and a key in its side. `step` 0 sits, 1 and 2 walk, 3 has opened its chest. */
export function lion(step = 0) {
  const tan = { color: [192, 146, 74], shine: .25, gloss: 18, tex: (x, y, z) => { const a = Math.abs((x * 7) % 1), s = a < .06 ? .55 : 1; return shade([194, 148, 76], s * (.78 + .3 * fbm(x * 8, y * 8, z * 8, 3))); } }, a = step === 1 ? .16 : step === 2 ? -.16 : 0;
  const leg = (x, y, k) => [limb([x, y, .42], [x + a * k, y, .06], .062, .05, tan), box([x + a * k + .04, y, .035], [.075, .05, .035], brass, .015), ball([x, y, .42], .07, brass)];
  return [limb([-.36, 0, .52], [.24, 0, .56], .17, .2, tan, .04), ...leg(-.36, -.14, 1), ...leg(-.36, .14, -1), ...leg(.22, -.15, -1), ...leg(.22, .15, 1),
    ...Array.from({ length: 14 }, (_, i) => { const t = i * Math.PI * 2 / 14; return limb([.38, Math.sin(t) * .14, .76 + Math.cos(t) * .14], [.32, Math.sin(t) * .29, .76 + Math.cos(t) * .29], .05, .022, i & 1 ? brass : bronze); }),
    egg([.46, 0, .77], [.14, .145, .155], tan, .03), box([.6, 0, .72], [.055, .065, .05], tan, .02), ball([.65, 0, .75], .025, dark), ball([.565, .07, .82], .024, dark), ball([.565, -.07, .82], .024, dark), ...[-1, 1].map((q) => ball([.4, q * .13, .92], .042, tan)),
    limb([-.52, 0, .56], [-.72, .04, .74], .025, .02, tan), ball([-.74, .05, .78], .055, brass),
    // the key
    limb([-.1, .17, .56], [-.1, .32, .56], .018, .018, steel), ...[-1, 1].map((q) => ({ m: steel, k: 0, c: [-.1 + q * .06, .33, .56], r: .08, d: (x, y, z) => Math.hypot(Math.hypot(x + .1 - q * .06, z - .56) - .045, y - .33) - .014 })),
    ...(step === 3 ? [box([.4, 0, .5], [.05, .13, .1], dark, .01), ...Array.from({ length: 9 }, (_, i) => { const y = (hash(i, 2) - .5) * .3, x = .5 + hash(i, 3) * .3; return ball([x, y, .05 + .45 * hash(i, 5) * (1 - (x - .5) * 2)], .045, { color: i % 3 ? [240, 236, 224] : [226, 200, 90] }); }), ...[-1, 1].map((q) => limb([.44, q * .06, .46], [.62, q * .12, .3], .012, .012, { color: [84, 112, 54] }))] : [])];
}
/** A brass syringe as long as a man, on a tub on wheels. */
export function pump() {
  return [cut(box([-.08, 0, .42], [.36, .24, .16], planks([116, 84, 52], .09), .02), box([-.08, 0, .6], [.31, .19, .1], dark, .01)), box([-.08, 0, .5], [.31, .19, .012], { color: [62, 92, 98], shine: .5, gloss: 40 }, .005), ...[.3, .5].map((z) => box([-.08, 0, z], [.372, .252, .014], iron, .005)), ...wheel(-.08, -.3, .22, .3, 6), ...wheel(-.08, .3, .22, .3, 6),
    limb([-.28, 0, .72], [.34, 0, .8], .085, .085, brass), ...[-.26, 0, .32].map((x) => limb([x, 0, .722 + (x + .28) * .129], [x + .03, 0, .726 + (x + .28) * .129], .1, .1, bronze)), limb([.34, 0, .8], [.72, 0, .87], .045, .018, brass), limb([-.36, 0, .71], [-.66, 0, .67], .022, .022, steel), limb([-.66, -.13, .67], [-.66, .13, .67], .026, .026, wood),
    ...[-1, 1].map((q) => limb([.02, q * .16, .55], [.02, 0, .74], .022, .022, iron)), limb([.02, 0, .8], [-.3, 0, 1.08], .02, .022, wood)];
}
/** An oak frame with a stone wheel taller than a child. `at` turns the wheel. */
export function flywheel(at = 0) {
  const r = .52, z = .66, stone = { color: [150, 142, 124], tex: (x, y, Z) => { const a = Math.atan2(Z - z, x) - at, k = Math.floor(a / (Math.PI / 4)), f = a / (Math.PI / 4) - k; return shade(k & 1 ? [170, 104, 80] : [152, 144, 126], (f < .05 ? .45 : 1) * (.72 + .4 * fbm(x * 9, y * 9, Z * 9, 3))); } };
  const ring = { m: stone, k: 0, c: [0, 0, z], r: r + .1, d: (x, y, Z) => Math.max(Math.abs(Math.hypot(x, Z - z) - r + .08) - .08, Math.abs(y) - .085) };
  return [ring, ...Array.from({ length: 4 }, (_, i) => { const a = at + i * Math.PI / 2 + .39; return limb([0, 0, z], [Math.cos(a) * (r - .12), 0, z + Math.sin(a) * (r - .12)], .035, .028, oak); }), limb([0, -.36, z], [0, .42, z], .04, .04, iron), ball([0, 0, z], .09, oak),
    ...[-1, 1].flatMap((q) => [limb([-.36, q * .27, 0], [0, q * .27, z + .05], .045, .04, wood), limb([.36, q * .27, 0], [0, q * .27, z + .05], .045, .04, wood), box([0, q * .27, .06], [.44, .05, .05], oak, .01)]), limb([0, .42, z], [Math.cos(at) * .16, .42, z + Math.sin(at) * .16], .024, .024, iron), limb([Math.cos(at) * .16, .42, z + Math.sin(at) * .16], [Math.cos(at) * .16, .56, z + Math.sin(at) * .16], .024, .024, wood)];
}
// ---- Things that are only a little different from others. The ideas for some of them came from a set by Codex. ----
const pole = (x, y, z, r = .022) => limb([x, y, 0], [x, y, z], r, r * .9, wood);
const awning = (a, b) => { const flat = box([0, 0, 1.02], [.5, .32, .018], null, .005).d; return { ...box([0, 0, 1.02], [.5, .32, .018], { color: a, tex: (x) => shade(Math.floor((x + 9) / .16) % 2 ? a : b, .85 + .2 * noise(x * 30, 1, 1)) }, .005), d: (x, y, z) => flat(x, y, z + y * .36) * .85 }; };
const board = () => [box([0, 0, .38], [.46, .24, .03], planks([134, 100, 62], .12), .005), ...[[-.42, -.2], [.42, -.2], [-.42, .22], [.42, .22]].map(([x, y]) => pole(x, y, .38, .026))];
const linen = [214, 204, 178], fishy = { color: [150, 164, 172], shine: .6, gloss: 26, tex: (x, y, z) => shade([152, 166, 174], .7 + .5 * noise(x * 30, y * 30, z * 30)) };
export function fishStall() {
  return [...board(), box([0, .02, .417], [.44, .22, .008], cloth(linen, .15), .004), box([0, .245, .33], [.44, .012, .09], cloth(linen, .3), .004), ...Array.from({ length: 9 }, (_, i) => { const x = -.36 + i * .09, a = .25 + hash(i, 4) * .2; return [limb([x - a * .1, -.13, .45], [x + a * .1, .1, .45], .034, .016, fishy), limb([x + a * .1, .1, .45], [x + a * .14, .16, .455], .008, .026, fishy)]; }).flat(),
    drum([.28, .4, .13], .12, .13, planks([118, 88, 56], .06), .02), drum([.28, .4, .25], .105, .012, fishy), ...[.05, .21].map((z) => drum([.28, .4, z], .134, .011, iron)), limb([-.4, -.2, .38], [-.4, -.2, .86], .018, .016, wood), limb([.4, -.2, .38], [.4, -.2, .86], .018, .016, wood), limb([-.42, -.2, .84], [.42, -.2, .84], .014, .014, wood), ...[-.26, -.1, .08, .24].map((x) => limb([x, -.2, .82], [x + .01, -.19, .62], .026, .014, fishy))];
}
export function clothStall() { const bolts = [[156, 44, 40], [58, 84, 116], [196, 150, 62], [84, 108, 66], [120, 64, 96]]; return [...board(), ...[[-.42, -.2], [.42, -.2], [-.42, .22], [.42, .22]].map(([x, y]) => pole(x, y, y < 0 ? 1.08 : .92, .02)), awning([150, 42, 36], [176, 62, 48]), ...bolts.map((c, i) => limb([-.34 + i * .17, -.16, .47], [-.34 + i * .17, .16, .47], .06, .06, cloth(c, .4))), limb([-.12, .17, .44], [-.1, .25, .2], .05, .06, cloth(bolts[0], .5), .02)]; }
export function cabbages() { const green = { color: [96, 120, 74] }; return [box([-.05, 0, .46], [.46, .27, .03], planks([124, 90, 56], .11), .005), ...[-1, 1].map((q) => box([-.05, q * .27, .56], [.46, .018, .09], oak, .005)), box([-.5, 0, .56], [.018, .27, .09], oak, .005), ...wheel(.0, -.33, .3), ...wheel(.0, .33, .3), limb([.4, .17, .44], [.92, .17, .05], .024, .02, wood), limb([.4, -.17, .44], [.92, -.17, .05], .024, .02, wood),
  ...Array.from({ length: 13 }, (_, i) => { const x = -.4 + (i % 5) * .16 + (i > 9 ? .16 : 0) + (i % 10 > 4 ? .06 : 0), y = i > 9 ? .02 : i % 10 > 4 ? .11 : -.11, z = i > 9 ? .74 : .6, c = i % 4 === 1 ? green : { color: [126, 60, 96], tex: (a, b, d) => shade([130, 62, 100], .6 + .7 * noise(a * 26, b * 26, d * 26)) }; return ball([x, y, z], .088, c); })]; }
export function washing() { const sheet = (x, w, top, h, c, k) => { const m = cloth(c, .35); return { m, k: 0, c: [x, 0, top - h / 2], r: w + h, slack: .6, d: (X, Y, Z) => Math.max(Math.abs(Y - .03 * Math.sin(X * 16 + k) * (top - Z) * 2) - .012, Math.abs(X - x) - w, Math.abs(Z - top + h / 2) - h / 2) * .75 }; };
  return [pole(-.62, 0, 1.12, .04), pole(.62, 0, 1.12, .04), ...[0, 1, 2, 3].map((i) => { const f = (u) => 1.06 - .05 * Math.sin(u * Math.PI); return limb([-.62 + i * .31, 0, f(i / 4)], [-.31 + i * .31, 0, f((i + 1) / 4)], .008, .008, rope); }), sheet(-.34, .16, 1.02, .5, linen, 1), sheet(.02, .13, 1, .4, [224, 216, 196], 3), limb([-.12, 0, .96], [-.2, .02, .74], .035, .03, cloth([224, 216, 196])), limb([.16, 0, .96], [.24, .02, .74], .035, .03, cloth([224, 216, 196])), sheet(.4, .12, 1.02, .34, [120, 138, 160], 5), drum([-.1, .3, .1], .15, .1, planks([150, 118, 74], .04), .02)]; }
export function skiff() { const hull = { ...egg([0, 0, .5], [.86, .34, .3], planks([120, 88, 56], .085)), slack: .55 }, flat = hull.d; hull.d = (x, y, z) => Math.max(flat(x, y, z), .5 - z); hull.m = { color: [120, 88, 56], tex: (x, y, z) => { const row = Math.floor((z - .5) / .07), gone = hash(row + 3, Math.floor((x + 2) / .34)) > .78; return shade(gone ? [44, 34, 26] : [124, 92, 58], ((z - .5) / .07 - row < .14 ? .5 : .8 + .3 * hash(row, 5)) * (.8 + .4 * noise(x * 9, y * 30, z * 30))); } };
  return [hull, limb([-.8, 0, .78], [.8, 0, .78], .024, .024, oak), ...[-.5, .5].flatMap((x) => [limb([x, -.34, .5], [x, .34, .5], .035, .035, wood), ...[-1, 1].flatMap((q) => [limb([x, q * .28, .5], [x - .1, q * .34, 0], .026, .022, wood), limb([x, q * .28, .5], [x + .1, q * .34, 0], .026, .022, wood)])]), ...Array.from({ length: 12 }, (_, i) => box([-.3 + hash(i, 1) * .7, .3 + hash(i, 2) * .3, .012], [.05, .02, .01], { color: [186, 152, 100] }, 0, hash(i, 3) * 3)), limb([.1, .5, .02], [.62, .56, .03], .025, .025, planks([150, 116, 74]))]; }
export function traps() { const wicker = { color: [150, 116, 70], tex: (x, y, z) => { const a = Math.abs((x * 17) % 1), b = Math.abs((Math.atan2(y, z) * 3.2) % 1); return shade([156, 120, 72], (a < .3 ? .55 : 1) * (b < .25 ? .7 : 1)); } }; const one = (y, z, k) => [limb([-.32, y, z], [.2, y + k, z], .125, .1, wicker), limb([.2, y + k, z], [.36, y + k, z], .1, .04, wicker), limb([-.34, y, z], [-.31, y, z], .075, .075, dark)]; return [...one(-.14, .125, .02), ...one(.15, .125, -.02), ...one(0, .34, .01), ball([.44, .2, .05], .05, { color: [196, 170, 110] }), ball([.5, .1, .045], .045, { color: [186, 158, 100] }), limb([.36, .1, .1], [.48, .14, .04], .01, .01, rope)]; }
/** The wing of the Rells. It is too large for the camp, and nobody minds. */
export function wing() {
  // Two bat's wings that rise towards the tips. Ribs run back from the spar, and the cloth hangs between them in arcs.
  const top = (x) => .98 + .2 * Math.abs(x) - .03 * x * x, front = (x) => -.3 + .1 * Math.abs(x), ribs = [.02, .42, .82, 1.2, 1.56], end = (x) => { const a = Math.abs(x), k = Math.max(0, Math.min(3, ribs.findIndex((r) => r > a) - 1)), u = Math.max(0, Math.min(1, (a - ribs[k]) / (ribs[k + 1] - ribs[k]))); return .74 - .3 * a - .17 * Math.sin(u * Math.PI); };
  const c = [214, 200, 162], sail = { m: { color: c, tex: (x, y, z) => shade(c, .8 + .22 * noise(x * 7, y * 9, 1) + .1 * noise(x * 40, y * 40, 2)) }, k: 0, c: [0, .15, 1.1], r: 1.85, slack: .55, d: (x, y, z) => Math.max(Math.abs(z - top(x) + (y + .3) * .12) - .012, Math.abs(x) - 1.56, front(x) - y, y - end(x)) * .55 };
  const at = (x, y, up = .02) => [x, y, top(x) - (y + .3) * .12 + up];
  return [sail, ...[-1, 1].flatMap((q) => [...[0, 1, 2, 3].map((i) => limb(at(q * i * .39, front(i * .39)), at(q * (i + 1) * .39, front((i + 1) * .39)), .032 - i * .004, .028 - i * .004, oak)), ...ribs.map((x) => limb(at(q * x, front(x)), at(q * x, .74 - .3 * x), .02, .011, wood)),
    limb([q * .16, -.2, 1], [q * .22, .1, .1], .022, .022, wood), limb([q * .16, .3, .94], [q * .22, .1, .1], .02, .02, wood), limb([q * .22, -.38, .1], [q * .22, .52, .06], .03, .026, wood), limb([q * .22, 0, .5], at(q * 1.1, 0, 0), .009, .009, rope)]), box([0, .08, .48], [.18, .14, .022], { color: [122, 52, 42] }, .01), limb([-.22, .1, .46], [.22, .1, .46], .018, .018, wood)];
}
export function derrick() { return [box([0, 0, .07], [.34, .34, .06], oak, .01), box([0, 0, .8], [.07, .07, .78], oak, .01), limb([0, 0, 1.5], [1.02, 0, 1.68], .055, .045, oak), limb([.02, 0, .95], [.6, 0, 1.58], .04, .036, wood), ...[-1, 1].flatMap((q) => [limb([q * .3, 0, .1], [0, 0, .62], .034, .03, wood), limb([0, q * .3, .1], [0, 0, .62], .034, .03, wood)]), limb([-.1, -.14, .62], [-.1, .14, .62], .085, .085, rope), limb([-.1, .14, .62], [-.1, .24, .62], .018, .018, iron), limb([-.1, .24, .62], [-.1, .24, .8], .016, .016, iron), limb([-.1, 0, .7], [0, 0, 1.55], .01, .01, rope), limb([0, 0, 1.56], [.98, 0, 1.73], .01, .01, rope), limb([1, 0, 1.68], [1, 0, .86], .01, .01, rope), limb([1, 0, .86], [1, 0, .78], .035, .03, iron), limb([1, 0, .76], [1.05, 0, .7], .016, .014, iron), limb([1.05, 0, .7], [.98, 0, .67], .014, .01, iron)]; }
/** A post, a crossbar, a sack of straw in an old coat, and somebody's hat. */
export function dummy() {
  const hay = { color: [190, 158, 92], tex: (x, y, z) => shade([196, 164, 96], .62 + .5 * noise(x * 60, y * 60, z * 14)) }, coat = cloth([112, 74, 52], .4), sack = { color: [176, 152, 112], tex: (x, y, z) => shade([180, 156, 116], .72 + .4 * noise(x * 40, y * 40, z * 40)) }, red = { color: [176, 46, 34] }, hatfelt = cloth([92, 84, 60], .3);
  return [box([0, 0, .05], [.26, .26, .05], oak, .01), limb([0, 0, .08], [0, 0, 1.2], .045, .04, wood), limb([0, -.5, 1.02], [0, .5, 1.02], .035, .035, wood), egg([0, 0, .8], [.2, .27, .34], coat, .1), limb([0, -.24, 1.02], [0, -.44, 1.0], .085, .07, coat), limb([0, .24, 1.02], [0, .44, 1.0], .085, .07, coat), limb([0, -.44, 1], [.02, -.56, .96], .05, .02, hay), limb([0, .44, 1], [.02, .56, .96], .05, .02, hay), egg([0, 0, .46], [.14, .18, .1], hay, .04),
    egg([.01, 0, 1.3], [.13, .13, .15], sack, .04), limb([.12, -.05, 1.27], [.13, .05, 1.27], .012, .012, dark), ball([.12, -.05, 1.34], .016, dark), ball([.12, .05, 1.34], .016, dark), limb([-.05, 0, 1.43], [-.05, 0, 1.45], .17, .16, hatfelt), limb([-.05, 0, 1.44], [-.06, 0, 1.56], .1, .08, hatfelt), limb([.19, -.05, .84], [.2, .05, .94], .014, .014, red), limb([.19, .05, .84], [.2, -.05, .94], .014, .014, red)];
}
/** A window in a stone wall: the part below it, and a board to lean on. */
export function sill() { const stone = { color: [128, 122, 112], tex: (x, y, z) => { const r = Math.floor(z / .16), u = (x + y) * 2.6 + (r & 1) * .5, f = u - Math.floor(u), g = z / .16 - r; return shade([134, 128, 118], f < .07 || g < .1 ? .45 : .7 + .4 * hash(Math.floor(u), r)); } }; return [box([0, 0, .3], [.49, .49, .3], stone, .01), box([0, 0, .63], [.53, .53, .03], planks([122, 88, 54]), .008)]; }
/** Six boards, and a pillow inside that nobody can see. */
export function coffin() { const pine = planks([176, 134, 84], .1); return [...[-.5, .5].map((x) => box([x * 1.0, 0, .16], [.05, .26, .16], oak, .01)), box([-.02, 0, .46], [.72, .24, .15], pine, .02), box([-.02, 0, .63], [.76, .27, .025], pine, .01), box([.28, 0, .66], [.02, .13, .008], dark, .004), box([.2, 0, .66], [.16, .016, .008], dark, .004)]; }
const shot = (l) => l.map(([x, y, z]) => ball([x, y, z], .075, { color: [58, 58, 62], shine: .35, gloss: 16 }));
/** name: [model, whether it has eight sides] */
export function machines() {
  const o = {}; const all = (name, list) => { for (let d = 0; d < 8; d++) o[`${name}-${d}`] = { list, turn: d * Math.PI / 4 }; };
  for (let i = 0; i < 5; i++) all(i ? `ox-run${i - 1}` : 'ox', ox(i));
  all('wain', wain()); all('cannon', cannon()); all('lion', lion(0)); all('lion-run0', lion(1)); all('lion-run1', lion(2)); all('lion-open', lion(3)); all('pump', pump());
  for (let i = 0; i < 6; i++) o[`flywheel-${i}`] = { list: flywheel(i * Math.PI / 12), turn: 0 };
  for (const [k, list, turn = 0] of [['fish', fishStall()], ['stall', clothStall()], ['cart', cabbages()], ['wash', washing()], ['skiff', skiff(), -.3], ['traps', traps(), .4], ['wing', wing(), 2.05], ['derrick', derrick(), .5], ['dummy', dummy(), .9], ['sill', sill()], ['coffin', coffin(), Math.PI / 2]]) o[`skin-${k}`] = { list, turn };
  o['ball-1'] = { list: shot([[0, 0, .075]]), turn: 0 }; o['ball-2'] = { list: shot([[-.08, 0, .075], [.08, 0, .075]]), turn: 0 }; o['ball-3'] = { list: shot([[-.08, -.05, .075], [.08, -.05, .075], [0, .09, .075], [0, 0, .2]]), turn: 0 };
  return o;
}
export { rope };
