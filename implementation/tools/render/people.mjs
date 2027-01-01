// The people of the yard as posed models. Forward is +x, one unit is a tile of 1.5 metres.
import { ball, box, drum, egg, fbm, limb, lying, noise } from './engine.mjs';

const shade = (c, f) => c.map((v) => v * f);
/** Woven cloth with soft folds. */
const cloth = (c, fold = .3) => ({ color: c, tex: (x, y, z) => shade(c, .84 + fold * noise(x * 13 + z * 3, y * 13, z * 4.5) + .1 * noise(x * 60, y * 60, z * 60)) });
const leather = (c) => ({ color: c, shine: .1, gloss: 14, tex: (x, y, z) => shade(c, .8 + .4 * fbm(x * 18, y * 18, z * 18, 2)) });
const steel = { color: [150, 154, 158], shine: .75, gloss: 22, tex: (x, y, z) => shade([146, 150, 156], .72 + .42 * fbm(x * 9, y * 9, z * 9, 2)) };
const iron = { color: [70, 72, 78], shine: .4, gloss: 18 };
const wood = { color: [120, 84, 50], tex: (x, y, z) => shade([122, 86, 52], .75 + .5 * noise(x * 30, y * 30, z * 8)) };
const skin = (c = [206, 160, 126]) => ({ color: c, shine: .06, gloss: 8 });
const hair = (c) => ({ color: c, tex: (x, y, z) => shade(c, .7 + .6 * noise(x * 40, y * 40, z * 14)) });
const DARK = [40, 33, 30], BROWN = [96, 62, 38], CHESTNUT = [112, 66, 36], BLOND = [196, 150, 78], GINGER = [168, 82, 34], GREY = [150, 146, 138], WHITE = [214, 210, 200], SILVER = [178, 174, 170], LINEN = [208, 196, 164], CREAM = [226, 214, 182];
const OX = [122, 38, 36], RUST = [158, 66, 42], OCHRE = [206, 148, 44], MOSS = [96, 104, 50], GREEN = [52, 88, 58], NAVY = [50, 62, 100], SKY = [78, 112, 160], WINE = [92, 40, 48], BUFF = [178, 142, 90], BLACK = [44, 40, 42], UMBER = [92, 66, 44], TEAL = [54, 104, 104], PLUM = [92, 56, 88], RED = [160, 50, 38], BLUE = [66, 94, 140];

/** Everybody on the maps, after their painted portraits. The cues come from casting.json by Codex: a head that can be told from behind, and one large patch of cloth.
 * f: a woman's figure. hat: [kind, colour, second colour]. neck: [kind, colour]. fuzz: [moustache or beard, colour]. tab: the colour of the side somebody serves. */
export const CAST = {
  // the company
  bela: { broad: 1.24, tall: 1.03, belly: .05, coat: OX, legs: UMBER, skirt: .2, hair: ['curls', CHESTNUT, .75], neck: ['gorget', OX], quilted: true, tone: [214, 152, 114], gear: 'sabre' },
  nela: { f: true, broad: .9, tall: .96, coat: GREEN, legs: UMBER, long: true, open: UMBER, hair: ['loose', [142, 62, 34]], hat: ['kerchief', OCHRE], pouch: true, gear: 'dagger' },
  orel: { broad: .97, tall: 1.09, coat: [104, 70, 46], legs: [92, 82, 58], skirt: .22, hair: ['short', GREY], hat: ['floppy', MOSS], neck: ['scarf', RED], fuzz: ['moustache', [120, 116, 110]], tone: [186, 128, 92], gear: 'crossbow' },
  iva: { f: true, broad: .92, tall: .98, coat: OCHRE, legs: [64, 62, 96], vest: true, puff: true, sash: RED, hair: ['cloud', DARK], hat: ['band', RED], tone: [206, 146, 106], gear: 'dagger' },
  marin: { broad: .95, tall: 1.05, coat: NAVY, legs: NAVY, hose: LINEN, long: true, gold: true, hair: ['swept', BROWN], neck: ['ruff'], fuzz: ['goatee', BROWN], idle: 'behind', gear: 'none' },
  // the garrison and the toll guards: red
  cezin: { broad: 1.02, tall: 1, coat: [150, 58, 44], legs: UMBER, skirt: .13, tab: RED, hair: ['short', BLOND], hat: ['helm'], neck: ['scarf', RED], fuzz: ['moustache', BLOND], bandolier: true, gear: 'arquebus' },
  amel: { broad: 1.3, tall: 1.06, coat: RED, legs: [74, 58, 50], skirt: .13, tab: RED, hair: ['cropped', [176, 130, 100]], neck: ['collar'], tone: [218, 156, 118], gear: 'pike' },
  feri: { broad: .86, tall: .98, coat: [116, 72, 42], legs: [96, 60, 44], skirt: .14, tab: RED, hair: ['curls', GINGER, .95], hat: ['soft', RED], quiver: true, tone: [226, 172, 136], gear: 'crossbow' },
  dace: { broad: 1.1, tall: 1.02, coat: WINE, legs: DARK, skirt: .13, tab: RED, armour: true, hair: ['short', GREY], hat: ['helm', null, RED], neck: ['scarf', RED], fuzz: ['stubble', GREY], tone: [180, 122, 88], gear: 'crossbow' },
  petr: { f: true, broad: .98, tall: 1.08, coat: [150, 74, 40], legs: DARK, tab: RED, hair: ['braid', [206, 84, 38]], hat: ['skullcap', UMBER], tone: [222, 168, 132], gear: 'pike' },
  ruben: { broad: 1.06, tall: 1, coat: RED, legs: BUFF, skirt: .14, tab: RED, hair: ['curls', BLOND, 1], neck: ['collar'], fuzz: ['goatee', BLOND], bandolier: true, gear: 'arquebus' },
  amar: { f: true, broad: 1.04, tall: 1.03, coat: OX, legs: DARK, tab: RED, hair: ['bun', DARK, SILVER], neck: ['gorget'], tone: [206, 148, 110], gear: 'pike' },
  remy: { broad: .84, tall: .95, coat: [98, 82, 66], vestc: [122, 52, 44], legs: UMBER, skirt: .13, tab: RED, hair: ['curls', DARK, .85], hat: ['skullcap', RED], neck: ['collar'], bandolier: true, gear: 'arquebus' },
  colin: { broad: .92, tall: 1, coat: RED, legs: [110, 86, 60], skirt: .16, tab: RED, hair: ['curls', BLOND, 1.1], neck: ['high', RED], quiver: true, gear: 'crossbow' },
  sella: { f: true, broad: 1.08, tall: .97, coat: UMBER, legs: [84, 60, 46], tab: RED, vestc: BUFF, hair: ['braid', BLOND], hat: ['kerchief', [172, 70, 44]], neck: ['collar'], gear: 'pike' },
  tibo: { broad: 1.08, tall: 1.03, coat: [136, 54, 42], legs: DARK, skirt: .13, tab: RED, armour: true, hair: ['short', DARK], hat: ['helm', null, [196, 44, 34]], fuzz: ['short', DARK], gear: 'crossbow' },
  // Roven: blue
  lev: { broad: 1.06, tall: 1.06, coat: NAVY, legs: [70, 62, 56], skirt: .2, tab: SKY, armour: true, hair: ['long', DARK], hat: ['feather', UMBER, CREAM], fuzz: ['full', DARK], gear: 'sabre' },
  toma: { broad: 1.2, tall: .92, belly: .05, coat: SKY, legs: UMBER, skirt: .16, tab: SKY, hair: ['cropped', BROWN], hat: ['knit', NAVY], fuzz: ['stubble', BROWN], satchel: true, tone: [214, 156, 122], gear: 'dagger' },
  milo: { broad: 1, tall: 1, coat: [84, 100, 124], legs: DARK, skirt: .15, tab: SKY, hair: ['long', DARK], hat: ['beret', [96, 98, 106], SKY], fuzz: ['short', DARK], neck: ['collar'], bandolier: true, gear: 'pistol' },
  brod: { broad: 1.16, tall: 1.03, belly: .03, coat: NAVY, legs: BLACK, skirt: .24, tab: SKY, hair: ['short', GREY], hat: ['wide', BLACK, SKY], fuzz: ['full', SILVER], neck: ['collar'], sash: SKY, gear: 'greatsword' },
  vanek: { broad: 1.08, tall: 1.01, coat: [96, 72, 54], legs: DARK, skirt: .14, tab: SKY, hair: ['curls', DARK, .7], neck: ['scarf', SKY], fuzz: ['short', DARK], bandolier: true, gear: 'arquebus' },
  osk: { broad: .92, tall: 1.05, coat: [112, 104, 76], legs: UMBER, skirt: .16, tab: SKY, hair: ['long', [204, 172, 98]], hat: ['soft', SKY], hunch: .03, gear: 'pike' },
  hask: { broad: 1.24, tall: 1, coat: NAVY, legs: DARK, skirt: .14, tab: SKY, gold: true, hair: ['cropped', [150, 110, 86]], neck: ['high', SKY], fuzz: ['full', DARK], satchel: true, tone: [196, 138, 102], gear: 'sabre' },
  krel: { broad: .94, tall: 1.02, coat: [82, 92, 112], legs: DARK, skirt: .2, tab: SKY, hair: ['long', DARK], hat: ['beret', [58, 84, 140]], neck: ['collar'], gear: 'sabre' },
  morrow: { broad: 1.04, tall: 1.05, coat: BLACK, legs: BLACK, skirt: .17, tab: SKY, hair: ['short', DARK], fuzz: ['goatee', DARK], neck: ['ruff'], sash: SKY, tone: [218, 164, 130], gear: 'rapier' },
  roth: { broad: 1.24, tall: 1.05, coat: [178, 136, 74], quilted: true, legs: DARK, skirt: .15, tab: SKY, hair: ['short', BROWN], hat: ['helm'], fuzz: ['full', [92, 60, 38]], tone: [212, 152, 116], gear: 'greatsword' },
  dray: { broad: 1.34, tall: .98, belly: .08, coat: WINE, legs: UMBER, skirt: .14, tab: SKY, hair: ['tonsure', GINGER], fuzz: ['moustache', [204, 128, 52]], neck: ['collar'], bandolier: true, tone: [230, 162, 126], gear: 'pistol' },
  lark: { f: true, broad: .96, tall: 1.02, coat: [70, 74, 92], vest: true, legs: DARK, tab: SKY, hair: ['loose', [52, 38, 32]], hat: ['band', [176, 52, 42]], tone: [206, 146, 110], gear: 'sabre' },
  // people with other business
  dorte: { f: true, broad: 1.04, tall: .96, coat: BLACK, gown: BLACK, hat: ['veil', BLACK], hair: ['short', GREY], neck: ['collar'], idle: 'clasp', tone: [226, 180, 150] },
  pavel: { broad: .94, tall: .97, coat: [112, 92, 72], legs: UMBER, skirt: .26, hair: ['long', GREY], hat: ['skullcap', [164, 62, 44]], fuzz: ['long', WHITE], apron: [128, 94, 60], hunch: .05, tone: [204, 144, 112] },
  linne: { f: true, broad: .88, tall: .95, coat: [84, 126, 92], gown: [84, 126, 92], hat: ['coif', CREAM], hair: ['braid', BLOND], apron: CREAM, idle: 'clasp', tone: [230, 180, 146] },
  odo: { broad: 1.26, tall: .97, belly: .08, coat: [98, 70, 48], gown: [98, 70, 48], hair: ['tonsure', BROWN], neck: ['cowl', [82, 58, 40]], idle: 'clasp', rope: true, tone: [220, 160, 122] },
  miro: { broad: .92, tall: 1.03, coat: [140, 78, 44], legs: UMBER, skirt: .3, hair: ['short', DARK], hat: ['turban', OCHRE], fuzz: ['goatee', DARK], neck: ['collar'], sash: OCHRE, tone: [190, 130, 90], satchel: true },
  greet: { f: true, broad: 1.26, tall: .96, belly: .05, coat: [154, 70, 60], gown: [154, 70, 60], hat: ['tallscarf', CREAM], hair: ['curls', BROWN, .7], apron: CREAM, idle: 'hips', tone: [232, 170, 138] },
  tomas: { broad: 1, tall: 1.02, coat: [128, 74, 60], legs: PLUM, skirt: .2, vestc: PLUM, hair: ['curls', DARK, .9], hat: ['beret', PLUM], neck: ['collar'], idle: 'hips' },
  ysa: { f: true, broad: .88, tall: .97, coat: WINE, gown: WINE, hair: ['coils', DARK], neck: ['ruff'], satchel: true, idle: 'clasp', tone: [136, 86, 58] },
  hanne: { f: true, broad: .96, tall: 1, coat: SKY, gown: [84, 104, 138], hair: ['crown', BLOND], apron: LINEN, neck: ['shawl', [96, 116, 156]], tone: [230, 182, 148] },
  jonas: { broad: 1.16, tall: 1.03, coat: [88, 92, 82], vestc: [84, 74, 58], legs: [84, 74, 58], skirt: .15, rolled: true, hair: ['curls', GINGER, .75], fuzz: ['full', GINGER], neck: ['collar'], tone: [214, 144, 106] },
  berte: { f: true, broad: .94, tall: .86, coat: [128, 82, 62], gown: [104, 76, 62], hat: ['coif', CREAM], hair: ['short', WHITE], neck: ['shawl', [134, 66, 52]], hunch: .08, idle: 'clasp', tone: [218, 168, 140] },
  rafe: { broad: .94, tall: 1.04, coat: [172, 124, 70], legs: [86, 104, 72], skirt: .16, vestc: MOSS, hair: ['long', DARK], hat: ['feather', UMBER, [58, 132, 110]], fuzz: ['goatee', DARK], idle: 'hips', tone: [200, 140, 100] },
  agnes: { f: true, broad: .88, tall: .99, coat: [70, 92, 128], gown: BLACK, hat: ['veil', BLACK], hair: ['long', DARK], idle: 'clasp', tone: [226, 178, 150] },
  wim: { broad: 1.36, tall: 1.1, belly: .03, coat: [104, 74, 46], vestc: [104, 74, 46], legs: UMBER, skirt: .14, rolled: true, hair: ['curls', BLOND, .6], fuzz: ['moustache', BLOND], neck: ['collar'], tone: [216, 154, 116] },
  corin: { broad: 1.08, tall: 1.02, coat: WINE, legs: UMBER, skirt: .3, hat: ['furhood', WINE, CREAM], hair: ['short', GINGER], fuzz: ['moustache', GINGER], neck: ['scarf', [150, 60, 50]], satchel: true },
  marthe: { f: true, broad: 1.16, tall: .93, belly: .04, coat: [106, 82, 66], gown: [92, 72, 60], hat: ['kerchief', OCHRE], hair: ['curls', SILVER, .95], neck: ['shawl', [120, 98, 78]], apron: LINEN, idle: 'hips', tone: [212, 160, 128] },
  nils: { broad: 1.08, tall: .95, coat: [86, 78, 72], legs: UMBER, skirt: .3, hat: ['knit', [104, 72, 72]], hair: ['short', WHITE], fuzz: ['long', WHITE], hunch: .05, tone: [216, 160, 128] },
  stepan: { broad: 1.2, tall: 1.05, coat: [84, 66, 50], legs: DARK, skirt: .28, hair: ['short', DARK], neck: ['fur', [152, 122, 88]], fuzz: ['stubble', DARK], tone: [212, 150, 114] },
};
const TEAM = ['bela', 'nela', 'orel', 'iva', 'marin'], ARMS = ['none', 'dagger', 'rapier', 'sabre', 'greatsword', 'cudgel', 'crossbow', 'pistol', 'arquebus', 'pike'];
/** The company, with everything that can be in a hand. */
export const KITS = TEAM.flatMap((id) => ARMS.map((w) => `${id}+${w}`));
export const SOLDIERS = Object.keys(CAST).filter((id) => !TEAM.includes(id) && CAST[id].gear), FOLK = Object.keys(CAST).filter((id) => !CAST[id].gear);

/** Poses are joint positions. `t` runs from 0 to 1 through a walk. */
export const POSES = { stand: 1, walk: 6, strike: 3, aim: 1, low: 1, fallen: 1 };

const LOCKS = (n, f) => Array.from({ length: n }, (_, i) => f(i, i * 2.39996, (i + .5) / n));
/** Heads are a little too large, as in every game of the time. Otherwise nobody would know anybody. */
let K = 1.34;
export const heads = (k) => { K = k; };
function headOf(out, h, o, M, low) {
  const P = (x, y, z) => [h[0] + x * K, y * K, h[2] + z * K], E = (x, y, z, a, b, c, m, k = 0) => out.push(egg(P(x, y, z), [a * K, b * K, c * K], m, k)), B = (x, y, z, r, m, k = 0) => out.push(ball(P(x, y, z), r * K, m, k)), L = (a, b, r, q, m, k = 0) => out.push(limb(P(...a), P(...b), r * K, q * K, m, k)), D = (x, y, z, r, t, m) => out.push(drum(P(x, y, z), r * K, t * K, m));
  const f = o.f, H = o.hair ? hair(o.hair[1]) : null, style = o.hair?.[0], big = typeof o.hair?.[2] === 'number' ? o.hair[2] : 1, dark = { color: [30, 22, 20] };
  E(0, 0, 0, .068, f ? .056 : .061, .08, M.skin, .01); if (!f) E(.018, 0, -.042, .046, .05, .036, M.skin, .02); else E(.02, 0, -.045, .034, .036, .032, M.skin, .02);
  E(.066, 0, -.006, .02, .011, f ? .014 : .019, M.skin, .012); for (const s of [-1, 1]) { B(.061, s * .025, .012, .0105, dark); if (!o.hat || !['veil', 'coif', 'furhood'].includes(o.hat[0])) E(-.002, s * .06, -.004, .014, .012, .02, M.skin, .005); }
  if (f) E(.062, 0, -.041, .008, .015, .006, { color: [158, 74, 62] });
  // hair
  if (H) {
    if (style === 'cropped') E(-.008, 0, .012, .069, .0625, .076, H);
    else if (style === 'tonsure') { LOCKS(15, (i) => { const a = i / 15 * 6.283; if (Math.cos(a) < .86) B(-.006 + Math.cos(a) * .058, Math.sin(a) * .062, .028, .02, H, .012); }); }
    else E(-.018, 0, .016, .07, .066, .077, H, .008);
    const curl = (n, r, s) => LOCKS(n, (i, a, t) => { const z = -.55 + 1.5 * t, q = Math.sqrt(Math.max(0, 1 - Math.min(1, z * z))), x = Math.cos(a) * q, y = Math.sin(a) * q; if (x > .45 && z < .62) return; B(-.018 + x * r, y * r * 1.02, .024 + z * r * .92, s, H, .01); });
    if (style === 'curls') curl(26, .064 * (.9 + .12 * big), .022 * big + .003); if (style === 'cloud') curl(40, .092, .031);
    if (style === 'loose') { for (const s of [-1, 1]) L([.004, s * .06, .02], [-.004, s * .076, -.1], .026, .018, H, .02); L([-.06, 0, -.01], [-.075, 0, -.12], .055, .04, H, .03); }
    if (style === 'long') { L([-.045, 0, 0], [-.062, 0, -.115], .062, .05, H, .03); for (const s of [-1, 1]) L([-.008, s * .062, .02], [-.012, s * .072, -.095], .024, .02, H, .02); }
    if (style === 'swept') { E(-.03, 0, .035, .073, .072, .068, H, .01); L([.036, .02, .078], [-.06, .03, .07], .024, .034, H, .02); L([-.055, 0, 0], [-.07, 0, -.06], .05, .034, H, .02); }
    if (style === 'braid') { const n = 9; for (const s of [-1, 1]) L([.0, s * .058, .04], [-.03, s * .072, -.05], .02, .022, H, .01); for (let i = 0; i < n; i++) { const t = i / (n - 1); B(-.075 + t * .12, .05 + .055 * Math.min(1, t * 2), -.04 - t * .19, .035 - t * .012, H, .006); } }
    if (style === 'bun') { B(-.088, 0, .03, .042, H, .01); if (Array.isArray(o.hair[2])) L([.03, .03, .084], [-.06, .045, .06], .016, .014, hair(o.hair[2])); }
    if (style === 'crown') LOCKS(14, (i) => { const a = i / 14 * 6.283; B(-.014 + Math.cos(a) * .064, Math.sin(a) * .066, .062, .0225, H, .006); });
    if (style === 'coils') { LOCKS(12, (i) => { const a = i / 12 * 6.283; B(-.03 + Math.cos(a) * .052, Math.sin(a) * .056, .078, .025, H, .008); }); B(-.04, 0, .1, .036, H, .01); L([-.03, .05, .1], [-.09, -.06, .1], .006, .005, { color: [214, 170, 80], shine: .5, gloss: 20 }); }
  }
  // moustache and beard
  if (o.fuzz) { const [kind, c] = o.fuzz, F = hair(c);
    if (kind !== 'stubble') for (const s of [-1, 1]) L([.07, s * .006, -.03], [.052, s * (kind === 'moustache' ? .046 : .034), kind === 'moustache' ? -.056 : -.042], kind === 'moustache' ? .0165 : .011, .008, F, .004);
    if (kind === 'goatee') L([.056, 0, -.066], [.062, 0, -.102], .018, .007, F, .005); if (kind === 'stubble') E(.017, 0, -.045, .049, .053, .036, { ...F, color: mixed(c, o.tone ?? [206, 160, 126]), tex: (x, y, z) => shade(mixed(c, o.tone ?? [206, 160, 126]), .8 + .4 * noise(x * 60, y * 60, z * 60)) });
    if (kind === 'short') E(.022, 0, -.052, .049, .053, .037, F, .006); if (kind === 'full') { E(.03, 0, -.058, .056, .06, .05, F, .01); E(.044, 0, -.094, .042, .046, .038, F, .02); } if (kind === 'long') { E(.032, 0, -.056, .056, .06, .048, F, .01); L([.05, 0, -.08], [.082, 0, -.2], .05, .018, F, .02); } }
  if (o.hat) HATS[o.hat[0]]({ P, E, B, L, D, H }, o.hat[1] && cloth(o.hat[1], .22), o.hat[2] && cloth(o.hat[2], .15), o);
}
const mixed = (a, b) => a.map((v, i) => v * .55 + b[i] * .45);
const HATS = {
  helm({ E, D, L }, _, plume) { D(.004, 0, .042, .112, .007, steel); E(.004, 0, .045, .125, .085, .018, steel); E(-.004, 0, .05, .082, .077, .074, steel); E(-.004, 0, .1, .078, .009, .04, steel); if (plume) { L([-.055, 0, .1], [-.12, .012, .125], .02, .034, plume, .02); L([-.12, .012, .125], [-.155, .02, .03], .034, .012, plume, .02); } },
  kerchief({ E, B, L }, m) { E(-.016, 0, .03, .08, .076, .077, m, .01); L([.052, 0, .05], [-.05, 0, .1], .03, .045, m, .03); B(-.09, 0, .0, .027, m, .01); for (const s of [-1, 1]) L([-.09, 0, 0], [-.125, s * .034, -.07], .017, .022, m, .01); },
  tallscarf({ E, L }, m) { E(-.018, 0, .036, .083, .08, .082, m, .01); E(-.03, 0, .1, .066, .064, .055, m, .03); L([-.07, 0, 0], [-.09, 0, -.1], .05, .03, m, .03); },
  floppy({ E, D }, m) { D(.02, 0, .046, .1, .01, m); E(-.012, .022, .076, .108, .112, .038, m, .015); E(-.03, .05, .09, .07, .07, .035, m, .02); },
  soft({ E, B }, m) { E(-.012, 0, .06, .082, .08, .05, m); E(-.04, -.028, .085, .07, .066, .04, m, .03); B(-.095, -.05, .07, .026, m, .02); },
  skullcap({ E, D }, m) { E(-.012, 0, .05, .075, .072, .054, m); D(-.01, 0, .044, .0765, .012, m); },
  knit({ E, D }, m) { E(-.014, 0, .064, .079, .076, .064, m); D(-.01, 0, .044, .083, .02, m); },
  beret({ E, D, B }, m, band) { D(-.004, 0, .046, .077, .013, band ?? m); E(-.022, .03, .076, .108, .112, .034, m, .01); B(.05, .062, .072, .014, { color: [214, 170, 80], shine: .5, gloss: 20 }); },
  wide({ D, E, L }, m, cord) { D(0, 0, .046, .138, .009, m); E(-.006, 0, .075, .08, .078, .045, m, .01); D(-.004, 0, .062, .083, .012, cord); L([-.06, .06, .064], [-.15, .1, .03], .012, .01, cord); },
  feather({ D, E, L }, m, plume) { D(0, 0, .046, .134, .009, m); E(-.006, 0, .082, .073, .07, .052, m, .01); L([.0, .075, .06], [-.09, .1, .13], .014, .03, plume, .01); L([-.09, .1, .13], [-.19, .11, .11], .03, .01, plume, .01); },
  turban({ E, L }, m) { E(-.01, 0, .066, .088, .086, .052, m, .01); for (let i = 0; i < 4; i++) L([.06 - i * .01, -.055 + i * .008, .038 + i * .017], [.05 - i * .02, .06, .05 + i * .018], .02, .02, m, .008); L([-.07, .04, .04], [-.1, .06, -.09], .024, .018, m, .02); },
  coif({ E, B, L }, m) { E(-.022, 0, .016, .083, .078, .088, m, .01); for (let i = 0; i < 13; i++) { const a = -2.3 + i * 4.6 / 12; B(.034 + .012 * Math.cos(a), Math.sin(a) * .07, .008 + Math.cos(a) * .078, .0165, m, .006); } L([-.06, 0, -.03], [-.06, 0, -.075], .05, .034, m, .02); },
  veil({ E, L }, m) { E(-.022, 0, .022, .086, .082, .09, m, .01); L([-.052, 0, -.01], [-.075, 0, -.17], .076, .105, m, .04); for (const s of [-1, 1]) L([.004, s * .066, .03], [.0, s * .088, -.13], .026, .036, m, .03); },
  furhood({ E, B, L }, m, fur) { E(-.026, 0, .022, .092, .088, .092, m, .01); L([-.05, 0, -.04], [-.06, 0, -.11], .075, .09, m, .03); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283; B(.03, Math.sin(a) * .074, .004 + Math.cos(a) * .082, .0245, fur, .01); } },
  band({ D, L, B }, m) { D(-.01, 0, .05, .094, .015, m); B(-.108, .02, .045, .022, m); for (const s of [0, 1]) L([-.108, .02, .04], [-.2, .03 + s * .06, -.05 - s * .05], .013, .021, m, .005); },
};
export function figure(full, pose, frame) {
  const [id, inHand] = full.split('+'), o = CAST[id], b = o.broad, H = o.tall, f = !!o.f, out = [], tone = o.tone ?? [218, 164, 128];
  const M = { coat: cloth(o.coat), dark: cloth(shade(o.coat, .66)), sleeve: cloth(o.vest ? CREAM : o.vestc ? LINEN : o.coat), legs: cloth(o.legs ?? o.gown), boot: leather([74, 48, 32]), belt: leather([88, 56, 34]), skin: skin(tone), linen: cloth(CREAM, .15), brass: { color: [214, 170, 80], shine: .5, gloss: 20 } };
  if (o.quilted) { const c = o.coat; M.coat = { color: c, tex: (x, y, z) => { const u = Math.abs((Math.atan2(y, x) * 2.6) % 1), v = Math.abs((z * 11) % 1); return shade(c, (u < .13 || v < .11 ? .62 : 1) * (.86 + .3 * noise(x * 30, y * 30, z * 30))); } }; }
  const walk = pose === 'walk' ? (frame / 6) * Math.PI * 2 : 0, step = pose === 'walk' ? Math.sin(walk) : 0, low = pose === 'low';
  const strike = pose === 'strike' ? [-.5, .55, 1][frame] : 0, aim = pose === 'aim', sway = f && pose === 'stand' ? .016 : 0;
  const hip = (low ? .27 : .56) * H - (pose === 'walk' ? Math.abs(Math.cos(walk)) * .012 : 0), lean = (low ? .13 : pose === 'strike' ? .05 + strike * .06 : pose === 'walk' ? .035 : aim ? .03 : 0) + (o.hunch ?? 0);
  const wide = f ? b * .86 : b, chest = [lean, 0, hip + (low ? .27 : .31) * H], neck = [lean * 1.4 + (low ? .05 : 0), 0, chest[2] + .105 * H], head = [neck[0] + .015 + (o.hunch ?? 0) * .4, 0, neck[2] + (.05 + .046 * K) * H], cz = chest[2];
  // legs
  for (const side of [-1, 1]) {
    const y = side * (f ? .058 : .068) * b, s = side * step, hipAt = [0, y + sway, hip];
    let knee, foot;
    if (low) { knee = side > 0 ? [.17, y * 1.5, .25] : [.02, y * 1.7, .07]; foot = side > 0 ? [.14, y * 1.5, .035] : [-.2, y * 1.6, .05]; }
    else if (pose === 'walk') { const lift = Math.max(0, Math.cos(walk + (side > 0 ? 0 : Math.PI))); knee = [s * .1 + .03 + lift * .035, y, hip * .52 + lift * .02]; foot = [s * .19 - (lift ? .03 * lift : 0), y, .035 + lift * .07]; }
    else { const w = pose === 'strike' || aim ? .1 : .015, u = f ? .95 : 1.45; knee = [side * w * .6 + .02, y * (f ? .95 : 1.2), hip * .52]; foot = [side * w, y * u, .035]; }
    const shin = o.hose ? cloth(o.hose, .1) : M.boot;
    if (o.puff) out.push(limb(hipAt, [knee[0], knee[1] * 1.15, knee[2] + .05], .078, .09 * b, M.legs, .03), limb([knee[0], knee[1] * 1.1, knee[2] + .02], knee, .06, .045, M.legs, .02)); else out.push(limb(hipAt, knee, (f ? .066 : .068) * b, .05 * Math.max(.95, b * .95), M.legs, .02));
    out.push(limb(knee, foot, (o.hose ? .042 : .05) * Math.max(.95, b * .93), o.hose ? .032 : .041, o.hose ? shin : M.legs, .02));
    if (!o.hose) out.push(limb([knee[0] * .75 + foot[0] * .25, foot[1], knee[2] * .75 + foot[2] * .25], foot, .054 * Math.max(.95, b * .92), .046, M.boot, .01), drum([knee[0] * .72 + foot[0] * .28, foot[1], knee[2] * .72 + foot[2] * .28], .059 * Math.max(.95, b * .92), .016, M.belt));
    out.push(limb(foot, [foot[0] + .09, foot[1] * 1.08, foot[2] - .006], .039, .029, M.boot, .02));
  }
  // the body: a man is a wedge, a woman has a waist
  const waist = [lean * .4, sway * .6, hip + (low ? .1 : .12) * H];
  if (f) out.push(limb([0, sway, hip - .01], waist, .112 * b, .08 * b, M.coat, .03), limb(waist, [chest[0], 0, cz - .01], .08 * b, .102 * b, M.coat, .03), egg([chest[0] + .042 * b, 0, cz - .03], [.062 * b, .094 * b, .05], M.coat, .03), egg([chest[0], 0, cz + .03], [.075 * b, .128 * b, .055], M.coat, .03));
  else out.push(limb([0, 0, hip + .02], chest, (.102 + (o.belly ?? 0)) * b, .132 * b, M.coat, .03), egg([chest[0], 0, cz + .01], [.1 * b, .16 * b, .09], M.coat, .04));
  if (o.belly) out.push(egg([lean * .5 + .035, 0, hip + .1], [.1 * b + o.belly * .7, .115 * b, .1], M.coat, .04));
  const front = (x, z, w, t, m) => box([x, 0, z], [.016, w, t], m, .008);
  if (o.vestc || o.vest) out.push(limb([lean * .5, 0, hip + .1], [chest[0], 0, cz + .015], (f ? .088 : .112) * b, (f ? .112 : .138) * b, cloth(o.vestc ?? o.coat), .02)); if (o.vest) out.push(front(chest[0] + .1 * b, cz - .02, .022, .07, M.linen));
  // what hangs from the belt down
  if (o.gown) { const hem = low ? .09 : .1, G = cloth(o.gown, .42); out.push(limb([0, sway, hip + .02], [-.012, sway - step * .03, hip * .5 + hem * .5], .1 * b, .165 * b, G, .04), limb([-.012, sway - step * .03, hip * .5 + hem * .5], [-.02 + step * .02, sway, hem], .165 * b, (f ? .215 : .2) * Math.min(1.12, b), G, .05)); if (!low) out.push(drum([-.02 + step * .02, sway, .05], .2 * Math.min(1.1, b), .035, G)); }
  else if (o.long) { const z = low ? .12 : .2 * H; for (const [x, y] of [[.05, .062], [.05, -.062], [-.05, .055], [-.05, -.055]]) out.push(limb([x * .75, y * b + sway, hip + .03], [x * 1.75 - step * y * .9, y * 1.95 * b + sway, z], .073 * b, .07 * b, M.coat, .045)); if (o.open) out.push(limb([.075, 0, hip - .03], [.09, 0, z + .08], .035, .05, cloth(o.open), .01)); }
  else { const fall = low ? .05 : o.skirt ?? (o.vest ? .02 : .1); for (const [x, y] of [[.035, .05], [.035, -.05], [-.045, .055], [-.045, -.055]]) out.push(limb([x * .7, y * b + sway, hip + .03], [x * 1.5 - step * y * .5, y * 1.6 * b + sway, hip - fall], .074 * b, .068 * b, o.vest ? M.legs : M.coat, .045)); }
  const bz = f ? waist[2] - .035 : hip + .045, br = f ? .096 * b : (.106 + (o.belly ?? 0) * .9) * b;
  if (o.sash) { out.push(drum([.004, sway * .8, bz], br + .008, .03, cloth(o.sash))); out.push(limb([br * .8, .05, bz], [br * .9 + .02, .075, bz - .17], .024, .034, cloth(o.sash), .02)); } else if (o.rope) out.push(drum([.01, 0, bz], br + .014, .014, M.linen), limb([br * .9, .04, bz], [br + .01, .05, bz - .2], .012, .012, M.linen)); else if (!o.gown || !f) out.push(drum([.004, sway * .8, bz], br + .006, .021, M.belt), box([br + .008, sway * .8, bz], [.012, .022, .022], M.brass)); else out.push(drum([.004, sway * .8, bz], br + .004, .014, M.dark));
  if (o.gold) { for (let i = 0; i < 6; i++) out.push(ball([chest[0] * (1 - i * .12) + (.128 - i * .004) * b, .0, cz + .03 - i * .055], .0125, M.brass)); if (o.long) for (const s of [-1, 1]) out.push(limb([.1 * b, s * .03, hip], [.14 * b, s * .055, .24 * H], .009, .009, M.brass)); }
  if (o.armour) out.push(egg([chest[0] + .014, 0, cz - .02], [.12 * b, .142 * b, .135], steel, .01));
  if (o.apron) out.push(limb([.07 * b, sway, bz - .02], [(o.gown ? .15 : .1) * b, sway, low ? .16 : o.gown ? .2 : hip - .18], .058 * b, .1 * b, cloth(o.apron, .2), .015));
  if (o.bandolier) for (let i = 0; i < 7; i++) { const t = i / 6; out.push(limb([chest[0] + .105 * b, (.11 - .22 * t) * b, cz + .06 - t * .2], [chest[0] + .13 * b, (.11 - .22 * t) * b, cz - t * .2], .014, .017, wood)); }
  if (o.satchel) { out.push(box([-.02, .165 * b, hip - .03], [.08, .045, .065], leather([132, 90, 52]), .02), limb([.05, -.1, cz + .08], [.0, .155 * b, hip + .04], .012, .012, M.belt)); if (id === 'toma' || id === 'hask') for (const x of [-.045, .02]) out.push(ball([x, .175 * b, hip + .045], .032, iron)); }
  if (o.pouch) out.push(box([.05, -.13 * b, hip - .02], [.055, .04, .055], leather([124, 82, 48]), .02), limb([.07, -.15, hip + .04], [.09, -.16, hip + .09], .01, .008, steel)); if (o.quiver) { out.push(limb([-.06, -.14 * b, hip + .06], [-.02, -.17 * b, hip - .13], .042, .034, leather([136, 88, 48]))); for (const q of [-.018, .01]) out.push(limb([-.06 + q, -.14 * b + q, hip + .08], [-.075 + q, -.135 * b + q, hip + .15], .008, .01, M.linen)); }
  // neck, and what is worn there
  out.push(limb([neck[0], 0, neck[2] - .05], [neck[0] + .008, 0, neck[2] + .02], f ? .04 : .056 * Math.sqrt(b), f ? .036 : .05, M.skin, .01));
  const N = o.neck?.[0], Nc = o.neck?.[1] && cloth(o.neck[1], .25), nz = neck[2] - .018;
  if (N === 'ruff') { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; out.push(ball([neck[0] + .01 + Math.cos(a) * .076, Math.sin(a) * .078, nz + .024 + (i & 1) * .006], .0265, M.linen, .006)); } }
  if (N === 'collar') out.push(drum([neck[0], 0, nz + .004], .072 * Math.sqrt(b), .017, M.linen), ...[-1, 1].map((s) => limb([neck[0] + .05, s * .02, nz + .006], [neck[0] + .085, s * .05, nz - .035], .02, .014, M.linen, .01)));
  if (N === 'high') out.push(limb([neck[0], 0, nz - .02], [neck[0] - .004, 0, nz + .035], .08 * Math.sqrt(b), .078 * Math.sqrt(b), Nc, .01), drum([neck[0], 0, nz + .056], .066, .01, M.linen));
  if (N === 'scarf') out.push(egg([neck[0] + .006, 0, nz + .012], [.098 * Math.sqrt(b), .1 * Math.sqrt(b), .042], Nc, .015), limb([neck[0] + .08, .03, nz], [neck[0] + .115, .055, nz - .17], .032, .026, Nc, .02));
  if (N === 'shawl') out.push(limb([neck[0] - .01, 0, nz], [chest[0] - .015, 0, cz - .01], .078, .168 * wide, Nc, .03), limb([chest[0] + .08, 0, cz + .02], [chest[0] + .1, 0, cz - .1], .04, .02, Nc, .03));
  if (N === 'cowl') out.push(egg([neck[0] - .01, 0, nz - .002], [.118, .15, .055], Nc, .03), egg([neck[0] - .09, 0, nz - .02], [.05, .08, .07], Nc, .04));
  if (N === 'fur') for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; out.push(ball([neck[0] + Math.cos(a) * .088, Math.sin(a) * .125, nz - .012], .046, cloth(o.neck[1], .6), .02)); }
  if (N === 'gorget') { const m = o.neck[1] ? leather(o.neck[1]) : steel; out.push(limb([neck[0], 0, nz + .02], [chest[0], 0, cz + .03], .074 * Math.sqrt(b), .135 * wide, m, .01)); for (let i = 0; i < 7; i++) { const a = -1.5 + i * .5; out.push(ball([chest[0] + Math.cos(a) * .118 * wide, Math.sin(a) * .135 * wide, cz + .052], .011, o.neck[1] ? steel : M.brass)); } }
  headOf(out, head, o, M, low);
  // arms and what they hold
  const span = (f ? .134 : .15) * b, sh = (s) => [chest[0], s * span, cz + .052];
  const arm = (s, elbow, hand) => {
    const thick = (f ? .042 : .05) * Math.max(.92, b), lower = o.rolled ? M.skin : o.vest ? M.linen : o.armour ? M.dark : M.sleeve;
    out.push(limb(sh(s), elbow, thick, thick * .85, o.vest || o.vestc ? M.sleeve : M.coat, .02), limb(elbow, hand, thick * .85, .032, lower, .015), ball(hand, f ? .03 : .035, M.skin));
    if (!o.rolled) { const q = .82; out.push(ball([elbow[0] + (hand[0] - elbow[0]) * q, elbow[1] + (hand[1] - elbow[1]) * q, elbow[2] + (hand[2] - elbow[2]) * q], .035, M.linen, .008)); }
    if (o.vest) out.push(ball(sh(s), .068 * b, M.coat, .02), ball([(sh(s)[0] + elbow[0]) / 2, (sh(s)[1] + elbow[1]) / 2, (sh(s)[2] + elbow[2]) / 2 - .02], .054, M.linen, .02));
    if (o.armour) out.push(egg([chest[0], s * span * 1.02, cz + .062], [.066, .06, .052], steel, .01)); else if (!o.vest) out.push(ball(sh(s), thick * 1.18, M.coat, .03));
    if (o.tab) out.push(box([chest[0], s * (span + .036 * b), cz + .088], [.036, .02, .036], cloth(o.tab === RED ? [214, 58, 40] : [70, 130, 214], 0), .008));
  };
  const Z = cz, w = inHand ? { dagger: 'knife' }[inHand] ?? inHand : { dagger: 'knife', undefined: 'none' }[o.gear] ?? o.gear;
  if (w === 'none') {
    // Empty hands: they swing while running, and cover the head when things get bad.
    for (const s of [-1, 1]) { if (pose === 'stand' && o.idle === 'hips') { arm(s, [chest[0] - .06, s * (span + .13), Z - .12], [.035, s * (br + .03), bz + .012]); continue; } if (pose === 'stand' && o.idle === 'clasp') { arm(s, [chest[0] + .015, s * (span + .045), Z - .15], [br + .06, s * .022, bz + .04]); continue; } if (pose === 'stand' && o.idle === 'behind') { arm(s, [chest[0] - .08, s * (span + .05), Z - .14], [-.13, s * .03, bz + .01]); continue; }
      const hand = low ? [head[0] + .05, s * .08, head[2] + .06] : pose === 'walk' ? [.12 + s * step * .16, s * .19, Z - .1] : pose === 'strike' ? [[.06, .24, .33][frame], s * .11, Z + [-.02, .03, .02][frame]] : [.05, s * .2 * b, Z - .27]; arm(s, low ? [chest[0] + .1, s * .2, Z + .02] : [(hand[0] + chest[0]) / 2 - .06, s * .21 * b, (hand[2] + Z) / 2 - .03], hand); }
  } else if (w === 'rapier' || w === 'sabre' || w === 'knife' || w === 'cudgel') {
    const L = w === 'rapier' ? .66 : w === 'sabre' ? .54 : w === 'cudgel' ? .4 : .27;
    let hand, tip;
    if (pose === 'strike') { hand = [[-.06, .2, Z + .26], [.27, .12, Z + .1], [.27, -.03, Z - .14]][frame]; tip = [[-.24, .2, Z + .26 + L * .9], [.27 + L * .82, .1, Z + .28], [.27 + L * .8, -.2, Z - .3]][frame]; }
    else if (low) { hand = [.2, .17, Z - .15]; tip = [.2 + L * .8, .14, Z - .02]; }
    else { hand = [.1 - step * .09, .21, Z - .25]; tip = [.1 + L * .72 - step * .09, .23, Z - .25 - L * .42]; }
    arm(1, [(hand[0] + chest[0]) / 2 - .05, .215 * b, (hand[2] + Z) / 2 - .03], hand);
    const u = [tip[0] - hand[0], tip[1] - hand[1], tip[2] - hand[2]]; if (w === 'cudgel') out.push(limb([hand[0] - u[0] * .16, hand[1] - u[1] * .16, hand[2] - u[2] * .16], tip, .02, .042, wood)); else {
      const on = (t, side = 0, up = 0) => [hand[0] + u[0] * t, hand[1] + u[1] * t + side, hand[2] + u[2] * t + up], n = Math.hypot(u[0], u[2]) || 1, bow = (t, k) => { const q = on(t); return [q[0] - u[2] / n * k, q[1], q[2] + u[0] / n * k]; };
      out.push(limb(on(-.13), on(.05), .016, .016, wood));
      // A sabre is broad and bends back towards its owner. A rapier is hardly there, apart from its basket.
      if (w === 'sabre') out.push(limb(on(.05), bow(.4, -.045), .026, .03, steel), limb(bow(.4, -.045), bow(.75, -.03), .03, .026, steel), limb(bow(.75, -.03), bow(1.02, .05), .026, .006, steel), limb(on(.04, -.05), on(.04, .05), .014, .014, M.brass), limb(on(.04, .045), on(-.14, .04), .011, .011, M.brass));
      else if (w === 'rapier') out.push(limb(on(.05), on(1.06), .0165, .006, steel), egg(on(.05), [.042, .05, .042], M.brass), limb(on(.03, -.085), on(.03, .085), .011, .011, M.brass), ball(on(-.16), .02, M.brass));
      else out.push(limb(on(.05), on(1), .021, .007, steel));
    }
    const off = pose === 'strike' ? [-.02 - strike * .06, -.24, Z - .12] : low ? [.17, -.13, Z - .2] : [.02 + step * .11, -.2, Z - .27];
    arm(-1, [(off[0] + chest[0]) / 2 - .045, -.21 * b, (off[2] + Z) / 2 - .02], off);
  } else if (w === 'greatsword') {
    // Both hands on the grip. At rest, it leans against the shoulder.
    const at = pose === 'strike' ? [{ h: [-.02, .16, Z + .24], d: [-.62, .3, .72] }, { h: [.27, .02, Z + .06], d: [.86, .22, .46] }, { h: [.24, -.1, Z - .1], d: [.8, -.52, -.3] }][frame] : low ? { h: [.2, .1, Z - .1], d: [.78, .1, .62] } : { h: [.15 - step * .03, .12, Z - .16], d: [-.2, .11, .97] };
    const n = Math.hypot(...at.d), d = at.d.map((v) => v / n), on = (t, side = [0, 0, 0]) => [at.h[0] + d[0] * t + side[0], at.h[1] + d[1] * t + side[1], at.h[2] + d[2] * t + side[2]], c = Math.hypot(d[0], d[1]) > .3 ? [-d[1], d[0], 0].map((v) => v / Math.hypot(d[0], d[1])) : [0, 1, 0], cross = (t, k) => on(t, c.map((v) => v * k));
    arm(1, [(at.h[0] + chest[0]) / 2 - .03, .23 * b, (at.h[2] + Z) / 2 - .05], on(0)); arm(-1, [(at.h[0] + chest[0]) / 2 + .02, -.17 * b, (at.h[2] + Z) / 2 - .09], on(-.13));
    out.push(limb(on(-.24), on(.07), .02, .018, M.belt), ball(on(-.26), .028, steel), limb(cross(.08, -.13), cross(.08, .13), .016, .016, steel), limb(cross(.2, -.06), cross(.2, .06), .012, .012, steel), limb(on(.08), on(.72), .034, .031, steel), limb(on(.72), on(1.02), .031, .008, steel));
  } else if (w === 'pistol') {
    const up = aim || pose === 'strike', kick = pose === 'strike' ? [0, .05, .02][frame] : 0, grip = up ? [.31 - kick, .09, Z + .06 + kick] : low ? [.2, .15, Z - .08] : [.1 - step * .09, .2, Z - .22], d = up ? [1, 0, .02 + kick * 3] : low ? [.9, 0, .42] : [.62, .02, -.78], on = (t, dz = 0) => [grip[0] + d[0] * t, grip[1] + d[1] * t, grip[2] + d[2] * t + dz];
    arm(1, up ? [chest[0] + .1, .19 * b, Z + .02] : [(grip[0] + chest[0]) / 2 - .05, .22 * b, (grip[2] + Z) / 2 - .03], grip);
    out.push(limb(on(-.06, -.06), on(.03), .026, .023, wood), ball(on(-.075, -.075), .026, M.brass), limb(on(0), on(.17), .026, .02, wood), limb(on(.02, .018), on(.31, .018), .0175, .0165, iron), box(on(.04, .036), [.028, .02, .02], M.brass));
    const off = low ? [.16, -.13, Z - .2] : [.0 + step * .11, -.21, Z - .26]; arm(-1, [(off[0] + chest[0]) / 2 - .045, -.21 * b, (off[2] + Z) / 2 - .02], off);
  } else if (w === 'pike') {
    const down = pose === 'strike' ? [.05, .2, .5][frame] : low ? .1 : 0, level = pose === 'strike' || low;
    const h1 = level ? [.16 + down, .15, Z - .1] : [.15, .17, Z - .06], h2 = level ? [-.12 + down, .17, Z - .13] : [.1, .19, Z - .3], butt = level ? [-.75 + down, .19, Z - .24] : [.07, .21, .02], tip = level ? [1.45 + down, .1, Z + .06] : [.24, .14, 2.45];
    arm(1, [(h2[0] + chest[0]) / 2 - .06, .22 * b, (h2[2] + Z) / 2], h2); arm(-1, [(h1[0] + chest[0]) / 2, -.12, (h1[2] + Z) / 2 - .07], h1);
    out.push(limb(butt, tip, .017, .014, wood)); const e = [tip[0] - butt[0], tip[1] - butt[1], tip[2] - butt[2]], l = Math.hypot(...e); out.push(limb(tip, [tip[0] + e[0] / l * .17, tip[1] + e[1] / l * .17, tip[2] + e[2] / l * .17], .028, .004, steel));
  } else {
    const gun = w === 'arquebus', up = aim || pose === 'strike', L = gun ? .74 : .42;
    const grip = up ? [.13, .06, Z + .085] : low ? [.14, .1, Z - .06] : [.1, .13, Z - .13], dir = up ? [1, 0, .02] : low ? [.93, -.12, .22] : [.72, -.42, .44], fore = [grip[0] + dir[0] * .2, grip[1] + dir[1] * .2, grip[2] + dir[2] * .2];
    const along = (t, dz = 0) => [grip[0] + dir[0] * t, grip[1] + dir[1] * t, grip[2] + dir[2] * t + dz];
    arm(1, [chest[0] - .03, .25 * b, Z - (up ? .02 : .1)], grip); arm(-1, [chest[0] + .11, -.14, Z - .07], fore);
    out.push(limb(along(-.17, -.035), along(.02), .034, .025, wood), limb(along(0), along(gun ? L * .62 : L), .024, .02, wood));
    if (gun) out.push(limb(along(.03, .022), along(L, .022), .019, .018, iron), box(along(.02, .035), [.03, .022, .02], iron), ball(along(-.01, .062), .013, { color: [255, 140, 50], tex: () => [330, 170, 60] }));
    else { const c = along(L - .03), s = up ? 1 : .8; for (const q of [-1, 1]) out.push(limb(c, [c[0] - .035 - (1 - s) * .1, c[1] + q * .11, c[2]], .019, .016, steel), limb([c[0] - .035, c[1] + q * .11, c[2]], [c[0] - .1, c[1] + q * .2, c[2]], .016, .009, steel), limb([c[0] - .1, c[1] + q * .2, c[2]], along(.12, .025), .004, .004, M.linen)); out.push(limb(along(.14, .028), along(L + .03, .028), .008, .008, wood)); }
  }
  return pose === 'fallen' ? lying(out) : out;
}
export { cloth, iron, leather, shade, steel, wood };
