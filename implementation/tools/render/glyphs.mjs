// Icons for orders: flat shapes with a struck edge and a dark outline, large enough to be told apart at a glance.
// Items in the bag are small models (extras.mjs). An order is an idea, so it gets a sign instead.
// Everything is measured in the 40 x 40 pixels of a button. Later shapes lie on top of earlier ones.
import { quantise, trim } from './engine.mjs';

const N = 40, len = Math.hypot;
const dot = (x, y, r) => (px, py) => len(px - x, py - y) - r;
const seg = (x0, y0, x1, y1, a, b = a) => (px, py) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1))); return len(px - x0 - dx * t, py - y0 - dy * t) - (a + (b - a) * t); };
const poly = (...p) => (px, py) => { let d = 1e9, s = 1; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[i], [bx, by] = p[j], ex = bx - ax, ey = by - ay, wx = px - ax, wy = py - ay, t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey))); d = Math.min(d, len(wx - ex * t, wy - ey * t)); const c = [py >= ay, py < by, ex * wy > ey * wx]; if (c.every(Boolean) || c.every((q) => !q)) s = -s; } return s * d; };
const path = (w, ...p) => { const l = p.slice(1).map((q, i) => seg(...p[i], ...q, w)); return (x, y) => Math.min(...l.map((f) => f(x, y))); };
const minus = (a, ...b) => (x, y) => Math.max(a(x, y), ...b.map((f) => -f(x, y))), both = (a, b) => (x, y) => Math.max(a(x, y), b(x, y));
const ring = (x, y, r, w) => (px, py) => Math.abs(len(px - x, py - y) - r) - w;
/** Part of a circle, from one angle to another, in degrees. 0 is to the right, 90 is up. */
const arc = (x, y, r, from, to, w, w2 = w) => { const n = 18, at = (i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [x + Math.cos(a) * r, y - Math.sin(a) * r]; }; const l = Array.from({ length: n }, (_, i) => seg(...at(i), ...at(i + 1), w + (w2 - w) * i / n, w + (w2 - w) * (i + 1) / n)); return (px, py) => Math.min(...l.map((f) => f(px, py))); };
const curve = (w, a, b, c, w2 = w) => { const n = 14, at = (t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k]); const l = Array.from({ length: n }, (_, i) => seg(...at(i / n), ...at((i + 1) / n), w + (w2 - w) * i / n, w + (w2 - w) * (i + 1) / n)); return (x, y) => Math.min(...l.map((f) => f(x, y))); };
/** An arrow head at a point, looking along an angle. */
const head = (x, y, deg, s = 6.5) => { const a = deg * Math.PI / 180, c = Math.cos(a), n = -Math.sin(a), p = (u, v) => [x + u * c - v * n, y + u * n + v * c]; return poly(p(s * .8, 0), p(-s * .55, s * .85), p(-s * .55, -s * .85)); };
const star = (x, y, n, R, r, turn = 0) => poly(...Array.from({ length: n * 2 }, (_, i) => { const a = (i / n * 180 + turn) * Math.PI / 180, q = i & 1 ? r : R; return [x + Math.sin(a) * q, y - Math.cos(a) * q]; }));
const turn = (f, deg, cx = 20, cy = 20) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return (x, y) => f(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c); };
const shift = (f, dx, dy) => (x, y) => f(x - dx, y - dy);

const STEEL = [196, 202, 208], DARK = [96, 98, 104], WOOD = [156, 106, 60], GOLD = [232, 184, 84], BONE = [236, 226, 200], SKIN = [226, 172, 132], ROCK = [158, 152, 138], RED = [204, 66, 50], FORCE = [206, 170, 246], PALE = [240, 230, 255], LEATHER = [150, 100, 60], FIRE = [255, 206, 92], EARTH = [140, 112, 74];
/** Hands, by their outline. */
const palm = [seg(13, 28, 13, 17, 5.2), seg(20, 29, 20, 19, 6.4), seg(12.5, 18, 11, 9, 2.5), seg(17.6, 17, 17.2, 5.5, 2.6), seg(22.8, 17, 23.4, 6.5, 2.6), seg(27, 20, 28.8, 10.5, 2.3), seg(12, 27, 5, 20, 2.7), seg(18, 28, 18, 35, 6.6)];
const hand = (x, y) => Math.min(...palm.map((f) => f(x, y)));
const fist = (x, y) => Math.min(seg(14, 17, 27, 17, 5)(x, y), seg(14, 24, 26, 24, 5.4)(x, y), seg(19, 28, 16, 36, 5.4)(x, y), seg(28, 13, 28, 24, 3)(x, y));
const sword = (grip, tip, w = 2.7) => { const dx = tip[0] - grip[0], dy = tip[1] - grip[1], l = len(dx, dy), u = dx / l, v = dy / l, at = (a, b = 0) => [grip[0] + u * a - v * b, grip[1] + v * a + u * b];
  return [[seg(...at(0), ...at(7), 1.7), WOOD], [poly(at(8, -w), at(l - 5, -w * .8), at(l, 0), at(l - 5, w * .8), at(8, w)), STEEL], [seg(...at(8.4, -6), ...at(8.4, 6), 1.8), GOLD], [dot(...at(-.5), 2.5), GOLD]]; };
const bolt = (a, b) => { const l = len(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l, at = (t, s = 0) => [a[0] + u * t - v * s, a[1] + v * t + u * s]; return [[seg(...a, ...at(l - 4), 1.3), WOOD], [poly(at(l + 1), at(l - 6, 3.6), at(l - 6, -3.6)), STEEL], [poly(at(-1, 3.4), at(6, 1), at(6, -1), at(-1, -3.4), at(2)), BONE]]; };
const man = (x, y, k = 1, c = BONE) => [[dot(x, y - 13 * k, 3.8 * k), c], [seg(x, y - 6 * k, x, y - 1 * k, 4 * k, 3.2 * k), c], [seg(x - 1.4 * k, y, x - 3 * k, y + 9 * k, 2 * k), c], [seg(x + 1.4 * k, y, x + 3 * k, y + 9 * k, 2 * k), c]];
const bubble = (c = BONE) => [[(x, y) => Math.min(both((px, py) => ((px - 20) / 16.5) ** 2 + ((py - 16) / 12.5) ** 2 < 1 ? -Math.min(16.5 - Math.abs(px - 20), 12.5 - Math.abs(py - 16), 12 * (1 - len((px - 20) / 16.5, (py - 16) / 12.5))) : 12 * (len((px - 20) / 16.5, (py - 16) / 12.5) - 1), () => -99)(x, y), poly([10, 24], [20, 27], [8, 37])(x, y)), c]];
const eye = (y = 20, k = 1, c = BONE, iris = [92, 140, 196]) => [[both(dot(20, y + 12 * k, 20 * k), dot(20, y - 12 * k, 20 * k)), c], [dot(20, y, 6.6 * k), iris], [dot(20, y, 3 * k), [24, 22, 26]], [dot(18, y - 2.4 * k, 1.5 * k), [255, 255, 255]]];
const ground = (x0, x1, y) => poly([x0, y], [x1, y], [x1, y + 5], [x0, y + 5]);
const cog = (x, y, r) => (px, py) => { const a = Math.atan2(py - y, px - x), t = Math.cos(a * 8) * .5 + .5; return Math.max(len(px - x, py - y) - r + 3.2 * (1 - Math.min(1, t * 2.2)), r * .36 - len(px - x, py - y)); };

/** Every order, and what kind of thing it is. The colours come from the style sheet. */
export const GLYPHS = {
  // the body
  up: () => [...man(15, 25, 1.18), [seg(31, 32, 31, 15, 2.6), GOLD], [head(31, 11, 90, 8), GOLD]],
  low: () => [[dot(17, 11, 4.6), BONE], [seg(15, 19, 12, 26, 4.8, 4.2), BONE], [path(2.5, [12, 27], [21, 24], [21, 34]), BONE], [path(2.5, [11, 28], [7, 34], [14, 35]), BONE], [seg(18, 19, 24, 22, 2), BONE], [seg(32, 7, 32, 22, 2.6), GOLD], [head(32, 27, -90, 8), GOLD]],
  jump: () => [[ground(2, 12, 30), EARTH], [ground(28, 38, 30), EARTH], [arc(20, 27, 13, 176, 28, 2.4), GOLD], [head(32, 23.5, -70, 8), GOLD]],
  vault: () => [[poly([14, 21], [26, 21], [26, 36], [14, 36]), ROCK], [seg(14, 28, 26, 28, .5), DARK], [seg(20, 21, 20, 28, .5), DARK], [arc(20, 25, 14.5, 190, 18, 2.4), GOLD], [head(34, 24, -76, 8), GOLD]],
  // hands
  handle: () => [[shift(hand, 2, 1), SKIN]],
  shove: () => [[turn((x, y) => Math.min(seg(8, 20, 17, 20, 5.4)(x, y), seg(18, 12, 18, 28, 4)(x, y), seg(18, 12, 19, 6.5, 2.4)(x, y), seg(14, 28, 11, 32, 2.6)(x, y)), 0), SKIN], [seg(3, 20, 7, 20, 6.4), [120, 128, 84]], [seg(24, 20, 30, 20, 3), GOLD], [head(33, 20, 0, 9.5), GOLD]],
  pick: () => [[seg(20, 25, 20, 13, 3), GOLD], [head(20, 9, 90, 10), GOLD], [both(dot(20, 34, 9.5), (x, y) => y - 36), ROCK]],
  drop: () => [[seg(20, 5, 20, 17, 3), GOLD], [head(20, 21, -90, 10), GOLD], [ground(6, 34, 31), EARTH]],
  throw: () => [[dot(10, 28, 6.6), ROCK], [arc(23, 30, 15, 152, 52, 2.2), GOLD], [head(34, 20, -45, 8.5), GOLD], [seg(4, 36, 12, 36, 1.4), BONE]],
  tend: () => [[(x, y) => Math.min(dot(13.5, 15, 8)(x, y), dot(26.5, 15, 8)(x, y), poly([6.6, 19], [33.4, 19], [20, 35])(x, y), poly([12, 12], [28, 12], [28, 22], [12, 22])(x, y)), RED], [turn(poly([2, 17], [38, 17], [38, 23], [2, 23]), 28, 20, 20), BONE], [seg(17, 19, 23, 21, .6), LEATHER]].map(([f, c], i) => (i === 1 ? [both(f, (x, y) => Math.min(dot(13.5, 15, 9.4)(x, y), dot(26.5, 15, 9.4)(x, y), poly([5, 19], [35, 19], [20, 37])(x, y))), c] : [f, c])),
  light: () => [[seg(8, 34, 21, 21, 2.2), WOOD], [poly([25, 3], [33, 15], [31, 24], [23, 26], [17, 20], [20, 12], [23, 14]), [244, 128, 44]], [poly([25, 12], [29, 18], [26, 23], [21, 20]), FIRE]],
  // weapons
  sword: () => sword([7, 33], [35, 5], 3.1), knife: () => [...sword([10, 30], [31, 9], 3.4)], fist: () => [[shift(fist, 0, -1), SKIN], [seg(17, 13, 17, 19, .5), LEATHER], [seg(22, 13, 22, 19, .5), LEATHER], [seg(12, 20, 28, 20.4, .5), LEATHER]],
  bow: () => [[seg(20, 36, 20, 9, 2.4, 2), WOOD], [arc(20, 28, 17.5, 158, 22, 1.7), STEEL], [path(.7, [4.2, 21.5], [20, 28], [35.8, 21.5]), BONE], [seg(20, 28, 20, 6, 1), LEATHER], [poly([20, 1], [24, 9], [16, 9]), STEEL]],
  gun: () => [[poly([2, 30], [10, 21], [16, 21], [14, 27], [6, 36]), WOOD], [seg(12, 22, 30, 12, 2.6), WOOD], [seg(13, 18.6, 36, 6, 1.9), DARK], [path(1.3, [18, 23], [20, 28], [24, 24]), GOLD], [star(36, 6, 6, 5, 2), FIRE]],
  reload: () => [...bolt([9, 30], [27, 12]), [arc(20, 21, 16, 60, -100, 2), GOLD], [head(16.5, 36.5, 186, 7.5), GOLD]],
  switch: () => [...sword([13, 31], [30, 11], 2.6), [arc(20, 20, 17, 200, 118, 2), GOLD], [head(12.5, 4.6, 28, 7), GOLD], [arc(20, 20, 17, 20, -62, 2), GOLD], [head(27.5, 35.4, 208, 7), GOLD]],
  cudgel: () => [[seg(9, 32, 30, 10, 2.6, 5.6), WOOD], [arc(8, 33, 3.6, 0, 359, .9), LEATHER], [dot(28, 9, .9), DARK], [dot(31.5, 13, .9), DARK]],
  tie: () => [[seg(5, 30, 17, 18, 5), SKIN], [seg(35, 30, 23, 18, 5), SKIN], [seg(10, 21, 30, 21, 1.7), GOLD], [seg(11, 25.5, 29, 25.5, 1.7), GOLD], [seg(20, 26, 15, 35, 1.4), GOLD], [seg(20, 26, 26, 35, 1.4), GOLD]],
  free: () => [[seg(3, 24, 16, 22, 2.4), GOLD], [seg(24, 26, 37, 28, 2.4), GOLD], ...sword([10, 6], [28, 36], 2.8)],
  out: () => [[dot(20, 24, 10), SKIN], [star(8, 9, 5, 6, 2.6), FIRE], [star(20, 5, 5, 5, 2.2), FIRE], [star(32, 9, 5, 6, 2.6), FIRE], [seg(14, 24, 18, 24, .9), DARK], [seg(22, 24, 26, 24, .9), DARK]],
  tied: () => [[ring(14, 17, 6.5, 2), GOLD], [ring(26, 17, 6.5, 2), GOLD], [dot(20, 21, 4.4), GOLD], [seg(19, 23, 12, 35, 1.9), GOLD], [seg(21, 23, 28, 35, 1.9), GOLD]],
  pike: () => [[seg(5, 36, 29, 11, 1.7), WOOD], [poly([26, 14], [28, 6], [37, 2], [34, 11]), STEEL], [seg(25.5, 11, 32, 17, 1.5), DARK]],
  jam: () => [[cog(20, 20, 15), DARK], [seg(9, 9, 31, 31, 2.7), RED], [seg(31, 9, 9, 31, 2.7), RED]],
  watch: () => [[ring(20, 20, 13.4, 1.7), GOLD], ...[[20, 2, 20, 9], [20, 31, 20, 38], [2, 20, 9, 20], [31, 20, 38, 20]].map((q) => [seg(...q, 1.7), GOLD]), ...eye(20, .52)],
  disarm: () => [[seg(5, 35, 10, 30, 2), WOOD], [poly([10, 25], [15, 30], [21, 25], [17, 21]), STEEL], [seg(7.6, 26, 14, 32.4, 1.9), GOLD], [poly([25, 17], [36, 3], [30, 20]), STEEL], [star(21, 19, 7, 9, 3.4), FIRE]],
  leg: () => [[poly([13, 3], [23, 3], [22, 22], [33, 28], [33, 35], [12, 35]), LEATHER], [poly([12, 33], [34, 33], [34, 37], [12, 37]), DARK], [seg(13, 7, 23, 7, 1.6), GOLD], ...bolt([38, 8], [20, 17])],
  // force
  nudge: () => [[dot(13, 21, 8.5), ROCK], [path(2.5, [26, 13], [33, 21], [26, 29]), FORCE]],
  hurl: () => [[dot(28, 14, 8.5), ROCK], ...[[18, 14, 4, 22], [21, 21, 7, 31], [26, 26, 16, 36]].map((q) => [seg(...q, 2.3, .8), FORCE])],
  pull: () => [[dot(30, 20, 7.5), ROCK], [path(2.5, [20, 11], [12, 20], [20, 29]), FORCE], [path(2.5, [11, 11], [3.5, 20], [11, 29]), FORCE]],
  launch: () => [[poly([2, 4], [8, 4], [8, 36], [2, 36]), ROCK], [seg(2, 15, 8, 15, .5), DARK], [seg(2, 26, 8, 26, .5), DARK], [seg(13, 20, 25, 20, 4.4), FORCE], [head(29, 20, 0, 13), FORCE]],
  gust: () => [[path(2, [3, 15], [24, 15]), PALE], [arc(24, 10, 5, -90, 170, 2, 1.2), PALE], [path(2, [3, 22], [31, 22]), FORCE], [arc(31, 17, 5, -90, 130, 2, 1.2), FORCE], [path(2, [7, 29], [22, 29]), PALE], [arc(22, 33.4, 4.4, 90, -150, 2, 1.2), PALE]],
  spark: () => [[star(20, 20, 4, 18, 4.4), FORCE], [star(20, 20, 4, 11, 4.2, 45), [250, 150, 60]], [dot(20, 20, 4.6), FIRE], [dot(20, 20, 2), [255, 252, 236]]],
  tamper: () => [[cog(16, 23, 13.5), DARK], [seg(35, 5, 23, 17, 2.4, 1.2), FORCE], [star(21.5, 18.5, 4, 6.5, 1.6), PALE]],
  deflect: () => [[arc(8, 20, 17, 62, -62, 3, 3), FORCE], ...[[38, 9, 27, 15]].map((q) => [seg(...q, 1.7), BONE]), [curve(1.7, [27, 15], [24, 20], [32, 31]), BONE], [head(33.4, 33, -58, 7), BONE], ...man(9, 22, .72)],
  swing: () => [[seg(3, 5, 37, 5, 2.6), WOOD], [seg(21, 6, 11, 23, 1.4), FORCE], [dot(9, 26, 4), BONE], [arc(20, 14, 19, 236, 316, 2), GOLD], [head(35, 25.5, 52, 7.5), GOLD]],
  blow: () => [[star(27, 13, 8, 14, 6.5), FORCE], [star(27, 13, 8, 8, 4, 22), PALE], ...sword([4, 36], [28, 12], 2.8)],
  // a few things from the shelf that are easier to know as a sign
  blade: () => sword([7, 33], [35, 5], 3.1), dagger: () => sword([10, 30], [31, 9], 3.4), crossbow: () => GLYPHS.bow(),
  cards: () => [-24, 0, 24].flatMap((a, i) => { const t = (f) => turn(f, a, 20, 38); return [[t(poly([12, 7], [28, 7], [28, 31], [12, 31])), i === 1 ? [240, 232, 212] : BONE], [t(i === 1 ? poly([20, 12], [25, 19], [20, 26], [15, 19]) : dot(20, 13, 2.6)), i === 1 ? RED : [52, 46, 50]]]; }),
  flour: () => [[poly([10, 14], [30, 14], [35, 24], [33, 35], [7, 35], [5, 24]), [214, 198, 160]], [poly([12, 3], [28, 3], [23, 11], [17, 11]), [214, 198, 160]], [seg(14, 12.6, 26, 12.6, 1.7), WOOD], [seg(20, 32, 20, 20, 1), WOOD], ...[[14, 17], [14, 22], [14, 27]].flatMap(([a, y]) => [[seg(20, y + 4.6, a + 1, y, 1.3), [178, 130, 60]], [seg(20, y + 4.6, 39 - a, y, 1.3), [178, 130, 60]]])],
  // words and eyes
  read: () => eye(20, 1.1),
  point: () => [[seg(5, 23, 9, 23, 7.4), [110, 128, 168]], [seg(14, 23, 20, 23, 7), SKIN], [seg(18, 17.5, 35, 17.5, 2.9), SKIN], [seg(15, 16, 20, 8.5, 2.5), SKIN], ...[22, 26.4, 30].map((y, i) => [seg(17, y - .6, 25 - i, y - .6, 2.1), SKIN])],
  goad: () => [...bubble(), [seg(20, 8, 20, 17, 2.6, 1.9), RED], [dot(20, 22.6, 2.3), RED]],
  coordinate: () => [...bubble(), [ring(20, 16, 7, 1.4), [70, 104, 168]], [dot(20, 16, 2.8), RED]],
  rally: () => [[seg(9, 37, 9, 4, 1.7), WOOD], [poly([10, 5], [36, 7], [30, 14], [36, 22], [10, 23]), RED], [star(19, 14, 5, 5.6, 2.4), GOLD], [dot(9, 3.4, 2.4), GOLD]],
};
const LIGHT = [-.52, -.68];
export function glyph(name) {
  const list = GLYPHS[name](), data = new Uint8Array(N * N), S = 4;
  const all = (x, y) => { let d = 1e9; for (const [f] of list) d = Math.min(d, f(x, y)); return d; };
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let k = 0; k < S * S; k++) {
      const x = px + (k % S + .5) / S, y = py + (Math.floor(k / S) + .5) / S;
      let hit = null; for (const l of list) if (l[0](x, y) <= 0) hit = l;
      if (!hit) { if (all(x, y) < 1.5) { r += 14; g += 10; b += 8; n++; } continue; }
      const [f, c] = hit, d = -f(x, y), gx = f(x + .3, y) - f(x - .3, y), gy = f(x, y + .3) - f(x, y - .3), l = len(gx, gy) || 1;
      // The edge is struck: bright towards the lamp, dark away from it. Where two shapes meet, a dark line keeps them apart.
      const edge = Math.max(0, 1 - d / 2.4), lit = (gx * LIGHT[0] + gy * LIGHT[1]) / l, line = d < .45 && list.some((o) => o !== hit && o[0](x, y) <= .4) ? .5 : 1, t = (.92 - (y - 20) * .008 + lit * edge * .52) * line;
      r += Math.min(255, c[0] * t); g += Math.min(255, c[1] * t); b += Math.min(255, c[2] * t); n++;
    }
    if (n * 2 >= S * S) data[py * N + px] = quantise(r / n, g / n, b / n, px, py, 6);
  }
  return trim({ w: N, h: N, ax: 20, ay: 33, data });
}
