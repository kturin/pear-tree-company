// Every sound of the game, computed from noise and vibration. No recordings.
// 22 kHz and one channel, as in games of the time. Nothing here needs a browser.
export const RATE = 22050;
type Wave = Float32Array;
const TAU = Math.PI * 2, n_ = (s: number) => Math.max(1, Math.round(s * RATE));
const rng = (seed: number) => { let s = seed * 7919 + 17; return () => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5 | 0; const t = Math.imul(s ^ (s >>> 13), 3266489917); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }; };
const make = (s: number, f: (t: number, i: number) => number): Wave => { const w = new Float32Array(n_(s)); for (let i = 0; i < w.length; i++) w[i] = f(i / RATE, i); return w; };
const noise = (s: number, seed: number): Wave => { const r = rng(seed); return make(s, () => r() * 2 - 1); };
/** A resonant filter. `f` may move over time. */
function filter(w: Wave, kind: 'low' | 'high' | 'band', f: number | ((t: number) => number), q = .7): Wave {
  const out = new Float32Array(w.length); let low = 0, band = 0; const at = typeof f === 'number' ? () => f : f;
  for (let i = 0; i < w.length; i++) for (let k = 0; k < 2; k++) { const g = 2 * Math.sin(Math.PI * Math.min(.24, at(i / RATE) / (RATE * 2))); low += g * band; const high = w[i] - low - band / q; band += g * high; out[i] = kind === 'low' ? low : kind === 'high' ? high : band; }
  return out;
}
/** Fast in, slowly out. */
const env = (w: Wave, attack: number, decay: number, hold = 0): Wave => w.map((v, i) => { const t = i / RATE; return v * Math.min(1, t / Math.max(attack, 1e-4)) * (t < attack + hold ? 1 : Math.exp(-(t - attack - hold) / decay)); });
const gain = (w: Wave, k: number): Wave => w.map((v) => v * k);
/** Lays sounds over each other, each with its own start. */
function mix(...l: [Wave, number?][]): Wave { const out = new Float32Array(Math.max(...l.map(([w, at = 0]) => w.length + n_(at)))); for (const [w, at = 0] of l) { const o = at ? n_(at) : 0; for (let i = 0; i < w.length; i++) out[o + i] += w[i]; } return out; }
/** The right loudness, a soft limit and a clean end. */
function finish(w: Wave, peak = .9, loop = false): Wave { let m = 1e-6; for (const v of w) m = Math.max(m, Math.abs(v)); const e = loop ? 0 : Math.min(w.length, n_(.012)); return w.map((v, i) => Math.tanh(v / m * 1.15) / Math.tanh(1.15) * peak * (e && i > w.length - e ? (w.length - i) / e : 1)); }
const sine = (s: number, f: number | ((t: number) => number), decay: number, phase = 0): Wave => { let p = phase; const at = typeof f === 'number' ? () => f : f; return make(s, (t) => { p += TAU * at(t) / RATE; return Math.sin(p) * Math.exp(-t / decay); }); };
/** Something solid that is struck: a few tones that do not belong together. */
const struck = (s: number, tones: [number, number, number][]): Wave => mix(...tones.map(([f, a, d], i): [Wave] => [gain(sine(s, f, d, i), a)]));
/** A plucked string. */
function pluck(s: number, f: number, seed: number, dull = .5, keep = .996): Wave { const n = Math.max(2, Math.round(RATE / f)), r = rng(seed), b = new Float32Array(n); let last = 0; for (let i = 0; i < n; i++) { last = last * dull + (r() * 2 - 1) * (1 - dull); b[i] = last; } const mean = b.reduce((m, x) => m + x, 0) / n; for (let k = 0; k < n; k++) b[k] -= mean; let i = 0; return make(s, () => { const v = b[i], k = (i + 1) % n; b[i] = (v + b[k]) * .5 * keep; i = k; return v; }); }
/** The end runs into the beginning. */
function seamless(w: Wave, over: number): Wave { const k = n_(over), out = w.slice(0, w.length - k); for (let i = 0; i < k; i++) { const u = i / k; out[i] = out[i] * Math.sqrt(u) + w[w.length - k + i] * Math.sqrt(1 - u); } return out; }
const crackle = (s: number, seed: number, rate: number, bright: number): Wave => { const r = rng(seed), out = new Float32Array(n_(s)); for (let k = 0; k < s * rate; k++) { const at = Math.floor(r() * out.length), a = r() ** 3, len = n_(.002 + r() * .012), f = bright * (.4 + r()); for (let i = 0; i < len && at + i < out.length; i++) out[at + i] += a * Math.sin(TAU * f * i / RATE + r() * .6) * Math.exp(-i / len * 4); } return out; };

const thump = (f: number, d: number, s = .4) => sine(s, (t) => f * (1 + 1.6 * Math.exp(-t * 38)), d);
const puff = (s: number, seed: number, f: number, d: number, a = .002) => env(filter(noise(s, seed), 'low', f), a, d);
const step = (seed: number, f: number, d: number, crunch = 0): Wave => mix([puff(.13, seed, f, d, .004)], [gain(thump(85, .025, .1), .5)], ...(crunch ? [[gain(filter(crackle(.13, seed + 3, 260, 2600), 'high', 900), crunch), .01] as [Wave, number]] : []));
const cracks = (seed: number, n: number, over: number, f: number): Wave => { const r = rng(seed); return mix(...Array.from({ length: n }, (): [Wave, number] => { const k = .7 + r() * .7; return [gain(mix([struck(.16, [[f * k, .7, .03], [f * 2.3 * k, .5, .018], [f * 3.9 * k, .35, .01]])], [env(filter(noise(.05, seed + Math.floor(r() * 99)), 'band', f * 4 * k, 2), .0005, .012)]), .4 + r() * .6), r() * over]; })); };
const honk = (s: number, f0: number, seed: number): Wave => { let p = 0; const r = rng(seed), raw = make(s, (t) => { const u = t / s, f = f0 * (1 + .1 * Math.sin(u * 3.1) - .16 * u + .025 * Math.sin(t * 170)); p = (p + f / RATE) % 1; return (p < .32 ? 1 : -.45) + (r() - .5) * .35; }); return env(mix([filter(raw, 'band', 900, 5)], [gain(filter(raw, 'band', 1750, 6), .8)], [gain(filter(raw, 'band', 2900, 6), .35)]), .012, .06, s * .62); };
const splash = (s: number, seed: number, big = 1): Wave => { const r = rng(seed); return mix([env(filter(noise(s, seed), 'band', (t) => 1900 - 1300 * Math.min(1, t * 3), .9), .008, .16 * big)], ...Array.from({ length: 14 }, (): [Wave, number] => { const f = 420 + r() * 900; return [gain(sine(.07, (t) => f * (1 + t * 9), .018), .22), .08 + r() * .5 * big]; })); };
const lute = (notes: [number, number][], seed: number): Wave => mix(...notes.map(([f, at], i): [Wave, number] => [env(mix([pluck(2.2, f, seed + i, .55, .9965)], [gain(pluck(2.2, f * 2.003, seed + i + 40, .6, .994), .28)]), .002, .55, .1), at]));
const bellTone = (f: number, s: number, d: number): Wave => mix([struck(s, [[f * .5, .55, d], [f, 1, d * .62], [f * 1.19, .72, d * .5], [f * 1.5, .4, d * .38], [f * 2, .8, d * .32], [f * 2.52, .3, d * .2], [f * 3.01, .24, d * .14], [f * 4.1, .16, d * .08]])], [gain(puff(.05, 8, 5200, .008), .5)]);

/** name: how it is made. Several versions keep it from sounding like a machine. */
export const SOUNDS: Record<string, { make(v: number): Wave; versions?: number; loop?: boolean; peak?: number }> = {
  // weapons
  gun: { versions: 2, make: (v) => mix([gain(puff(.06, 60 + v, 3800, .012), .5)], [env(filter(noise(.9, 5 + v), 'low', (t) => 5200 * Math.exp(-t * 9) + 260), .001, .13), .05], [gain(thump(58, .11, .5), 1.5), .05], [gain(env(filter(noise(1.1, 9 + v), 'band', 420, .8), .05, .3), .35), .09]) },
  bow: { versions: 2, make: (v) => mix([env(gain(pluck(.3, 96 + v * 9, 3 + v, .3, .97), 1.2), .001, .045)], [gain(struck(.12, [[310, .7, .02], [720, .4, .012]]), .7)], [env(filter(noise(.22, 21 + v), 'band', (t) => 2600 - 5200 * t, 1.4), .03, .05), .02]), peak: .7 },
  swing: { versions: 3, make: (v) => env(filter(noise(.26, 30 + v), 'band', (t) => 700 + 2100 * Math.sin(Math.min(1, t / .2) * Math.PI) * (1 + v * .1), 1.8), .06, .05, .03), peak: .45 },
  cut: { versions: 3, make: (v) => mix([puff(.16, 40 + v, 1700 + v * 200, .03)], [gain(thump(120 - v * 8, .04, .16), 1.2)], [gain(env(filter(noise(.1, 47 + v), 'band', 3300, 2), .001, .02), .5)]), peak: .8 },
  clang: { versions: 3, make: (v) => mix([struck(.8, [[870 + v * 60, .7, .12], [1430 + v * 90, .6, .1], [2310 + v * 40, .5, .07], [3720, .35, .05], [5210, .2, .03]])], [gain(puff(.04, 52 + v, 6000, .006), .8)]), peak: .6 },
  thud: { versions: 2, make: (v) => mix([thump(78 - v * 9, .07, .3)], [gain(puff(.18, 55 + v, 700, .04), .8)]) },
  fall: { versions: 2, make: (v) => mix([thump(66, .08, .3)], [gain(puff(.3, 58 + v, 900, .06), .7)], [gain(thump(82, .05, .2), .5), .13], [gain(env(filter(noise(.25, 63 + v), 'band', 2400, 1), .02, .06), .25), .1]) },
  reload: { make: () => mix([struck(.09, [[1250, .7, .014], [2700, .4, .008]])], [struck(.09, [[980, .7, .016], [2200, .5, .01]]), .11], [struck(.12, [[640, .8, .02], [1700, .5, .012]]), .24], [gain(puff(.12, 71, 2500, .03), .25), .05]), peak: .45 },
  // blasts and fire
  blast: { versions: 2, make: (v) => mix([env(filter(noise(1.5, 80 + v), 'low', (t) => 4200 * Math.exp(-t * 6) + 150), .001, .28)], [gain(thump(44, .22, .9), 1.7)], [gain(crackle(1.3, 84 + v, 60, 1500), .5), .15]) },
  bigblast: { make: () => mix([env(filter(noise(2.8, 90), 'low', (t) => 5000 * Math.exp(-t * 4) + 110), .001, .55)], [gain(thump(34, .45, 1.6), 2)], [gain(env(filter(noise(2.6, 91), 'low', 160), .1, .8), 1.6), .1], [gain(crackle(2.4, 92, 90, 1300), .6), .25]) },
  fuse: { make: () => env(mix([gain(filter(noise(.7, 95), 'high', 3600), .5)], [crackle(.7, 96, 170, 4600)]), .02, .2, .3), peak: .4 },
  ignite: { make: () => env(filter(noise(.7, 98), 'band', (t) => 260 + 900 * Math.min(1, t * 3), .8), .12, .16, .05), peak: .6 },
  hiss: { make: () => env(filter(noise(1, 99), 'high', 2800), .02, .24, .1), peak: .4 },
  // things
  wood: { versions: 2, make: (v) => struck(.18, [[215 + v * 24, .9, .035], [388 + v * 30, .6, .025], [702, .4, .014], [1300, .2, .008]]), peak: .6 },
  crash: { versions: 2, make: (v) => mix([cracks(110 + v, 16, .4, 330)], [gain(thump(70, .09, .3), .9)], [gain(puff(.4, 115 + v, 1300, .1), .6)]) },
  collapse: { make: () => mix([cracks(120, 46, 1.5, 240)], [gain(env(filter(noise(2.4, 121), 'low', 420), .15, .6, .4), 1.6)], [gain(thump(40, .3, 1), 1.4), .3], [gain(thump(48, .3, 1), 1.2), .9]) },
  glass: { make: () => mix([struck(.5, [[2650, .7, .07], [3890, .6, .05], [5230, .5, .04], [6900, .3, .03]])], [gain(struck(.3, [[3300, .7, .04], [4700, .5, .03]]), .6), .07], [gain(struck(.3, [[2900, .6, .04], [6100, .5, .02]]), .4), .15], [gain(puff(.12, 125, 7000, .02), .6)]), peak: .45 },
  gate: { make: () => mix([gain(env(filter(make(.9, (t) => (t * (34 + 26 * Math.sin(t * 5)) % 1 < .12 ? 1 : 0)), 'band', (t) => 560 + 220 * Math.sin(t * 7), 7), .05, .3, .4), .9)], [thump(60, .12, .4), .95], [struck(.25, [[180, .8, .05], [330, .5, .03]]), .95]), peak: .75 },
  stones: { make: () => mix(...Array.from({ length: 22 }, (_, i): [Wave, number] => [gain(mix([puff(.12, 130 + i, 1500, .02)], [thump(95 + (i * 37) % 70, .04, .14)]), .4 + (i * 13 % 10) / 14), (i * i * 7 % 97) / 97 * .8])) },
  splash: { versions: 2, make: (v) => splash(.9, 140 + v), peak: .8 },
  ice: { versions: 2, make: (v) => mix([sine(.5, (t) => 3400 * Math.exp(-t * (16 + v * 5)) + 240, .1)], [gain(sine(.5, (t) => 2300 * Math.exp(-t * 11) + 180, .13), .5), .03], [gain(cracks(150 + v, 9, .18, 900), .7)]), peak: .8 },
  creak: { versions: 2, make: (v) => env(filter(make(.9, (t) => (t * (26 + v * 9 + 30 * t) % 1 < .1 ? 1 : 0)), 'band', (t) => 420 + 260 * t + v * 90, 8), .08, .15, .5), peak: .4 },
  cloth: { versions: 2, make: (v) => env(filter(noise(.26, 160 + v), 'band', (t) => 1500 + 900 * Math.sin(t * 30), 1), .03, .05, .05), peak: .28 },
  tear: { make: () => env(mix([filter(noise(.3, 165), 'high', 1500)], [gain(crackle(.3, 166, 420, 2800), 1.4)]), .02, .05, .16), peak: .38 },
  drink: { make: () => mix(...[0, .2, .4].map((at): [Wave, number] => [mix([sine(.12, (t) => 210 + 900 * t, .035)], [gain(sine(.1, (t) => 390 + 1500 * t, .02), .4), .03]), at])), peak: .5 },
  // people without weapons
  gust: { make: () => env(filter(noise(.8, 170), 'band', (t) => 380 + 900 * Math.sin(Math.min(1, t / .7) * Math.PI), 1.2), .18, .16, .12), peak: .5 },
  force: { versions: 2, make: (v) => mix([make(.5, (t) => Math.sin(TAU * (72 + v * 8) * t + 2.6 * Math.sin(TAU * 11 * t)) * Math.sin(Math.min(1, t / .5) * Math.PI) ** 1.4)], [gain(env(filter(noise(.5, 175 + v), 'band', (t) => 240 + 1500 * t, 2.2), .14, .09, .06), .7)]), peak: .55 },
  spark: { make: () => mix([crackle(.2, 180, 90, 4200)], [gain(env(filter(noise(.16, 181), 'high', 4200), .001, .03), .4)]), peak: .5 },
  click: { make: () => mix([struck(.05, [[2100, .8, .006], [4300, .4, .004]])], [struck(.06, [[1500, .8, .008], [3300, .4, .005]]), .07]), peak: .4 },
  whistle: { make: () => env(make(.75, (t) => { const pea = .5 + .5 * Math.sin(TAU * 26 * t); return Math.sin(TAU * 2350 * t + 1.5 * Math.sin(TAU * 26 * t)) * (.55 + .45 * pea); }), .015, .05, .6), peak: .5 },
  honk: { versions: 3, make: (v) => mix([honk(.17, 470 + v * 25, 190 + v)], [gain(honk(.25, 415 + v * 25, 195 + v), 1.1), .22]), peak: .6 },
  moo: { versions: 2, make: (v) => { let p = 0; const raw = make(1.15, (t) => { const u = t / 1.15, f = (92 + v * 9) * (1 + .28 * Math.sin(Math.min(1, u * 1.5) * Math.PI) + .015 * Math.sin(t * 31)); p = (p + f / RATE) % 1; return p < .5 ? p * 2 - .2 : (1 - p) * 2 - .8; }); return env(mix([filter(raw, 'band', (t) => 330 + 420 * Math.sin(Math.min(1, t / .9) * Math.PI), 2.4)], [gain(filter(raw, 'low', 260), .6)]), .09, .16, .75); }, peak: .7 },
  bell: { make: () => mix(...[0, .8, 1.6, 2.4, 3.2].map((at, i): [Wave, number] => [gain(bellTone(i & 1 ? 402 : 398, 3.4, 1.5), i ? .85 : 1), at])), peak: .7 },
  // steps
  grass: { versions: 4, make: (v) => step(200 + v, 620 + v * 40, .03, .1), peak: .2 }, stone: { versions: 4, make: (v) => step(210 + v, 1500 + v * 90, .014), peak: .24 }, plank: { versions: 4, make: (v) => mix([step(220 + v, 900, .016)], [gain(struck(.14, [[165 + v * 9, .8, .03], [290, .4, .02]]), .6)]), peak: .28 }, snow: { versions: 4, make: (v) => step(230 + v, 480, .035, .55), peak: .26 },
  // the interface
  tick: { make: () => struck(.05, [[520, .8, .009], [1130, .3, .005]]), peak: .22 }, deny: { make: () => mix([struck(.1, [[170, .9, .022], [255, .4, .014]])], [struck(.1, [[150, .9, .022], [225, .4, .014]]), .09]), peak: .32 }, page: { make: () => env(filter(noise(.2, 240), 'band', (t) => 1700 + 4200 * t, .9), .05, .04), peak: .22 },
  round: { make: () => mix([gain(mix([thump(92, .12, .4)], [gain(puff(.12, 243, 900, .02), .5)]), .8)], [mix([thump(74, .16, .5)], [gain(puff(.12, 244, 800, .025), .5)]), .24]), peak: .5 },
  start: { make: () => lute([[146.8, 0], [220, .16], [293.7, .32], [349.2, .48], [440, .8]], 250), peak: .6 }, won: { make: () => lute([[146.8, 0], [220, 0], [293.7, .22], [370, .44], [440, .66], [587.3, .98], [293.7, .98]], 260), peak: .65 }, lost: { make: () => lute([[146.8, 0], [174.6, .3], [138.6, .7], [110, 1.2]], 270), peak: .6 },
  // what is always there
  'air-field': { loop: true, peak: .5, make: () => { const s = 14, r = rng(300), birds = mix([new Float32Array(n_(s))], ...Array.from({ length: 11 }, (): [Wave, number] => { const f = 2500 + r() * 2300, n = 2 + Math.floor(r() * 4), far = .05 + r() * .13; return [gain(mix(...Array.from({ length: n }, (_, i): [Wave, number] => [env(make(.09, (t) => Math.sin(TAU * (f * t + 900 * Math.sin(t * 38 + i) / 38))), .012, .02, .03), i * (.11 + r() * .05)])), far), r() * (s - 2)]; })); return seamless(mix([gain(filter(filter(noise(s, 301), 'low', (t) => 330 + 150 * Math.sin(t * .9)), 'high', 90), .55)], [birds]), 1.5); } },
  'air-crowd': { loop: true, peak: .45, make: () => { const s = 12, r = rng(310), voices = Array.from({ length: 26 }, (): [Wave] => { const f = 105 + r() * 150, a = .3 + r() * .5, w1 = 1.6 + r() * 3, ph = r() * 6, form = 420 + r() * 600; let p = 0; return [gain(filter(make(s, (t) => { p = (p + f * (1 + .09 * Math.sin(t * w1 * 1.7 + ph)) / RATE) % 1; return (p < .2 ? 1 : -.2) * Math.max(0, Math.sin(t * w1 + ph) * Math.sin(t * w1 * 2.63 + ph * 2)); }), 'band', form, 3), a)]; }); return seamless(mix([gain(filter(noise(s, 311), 'low', 260), .5)], [gain(filter(mix(...voices), 'low', 900), .5)]), 1.5); } },
  'air-fire': { loop: true, peak: .5, make: () => seamless(mix([gain(filter(noise(9, 320), 'low', (t) => 240 + 90 * Math.sin(t * 2.3)), 1.2)], [gain(crackle(9, 321, 34, 1500), .55)], [gain(crackle(9, 322, 9, 700), .8)]), 1.2) },
  'air-frost': { loop: true, peak: .45, make: () => seamless(mix([filter(noise(16, 330), 'band', (t) => 420 + 190 * Math.sin(t * .7) + 90 * Math.sin(t * 1.9), 3.2)], [gain(filter(noise(16, 331), 'low', 200), .6)], [gain(sine(1.2, (t) => 900 * Math.exp(-t * 5) + 90, .3), .1), 5.4], [gain(sine(1.2, (t) => 700 * Math.exp(-t * 4) + 80, .35), .08), 11.2]), 1.6) },
  'air-river': { loop: true, peak: .4, make: () => { const s = 9, r = rng(340); return seamless(mix([gain(filter(noise(s, 341), 'band', (t) => 620 + 160 * Math.sin(t * 1.3), .8), .7)], [mix([new Float32Array(n_(s))], ...Array.from({ length: 90 }, (): [Wave, number] => { const f = 300 + r() * 700; return [gain(sine(.09, (t) => f * (1 + t * 5), .022), .1 + r() * .16), r() * (s - .2)]; }))]), 1.2); } },
};
export function build(name: string, v = 0): Wave { const s = SOUNDS[name]; return finish(s.make(v), s.peak ?? .9, s.loop); }
