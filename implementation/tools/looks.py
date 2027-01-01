# Packs the pictures that Codex and Hermes made into sheets for this game: python3 tools/looks.py
# They come from local/art/codex and local/art/hermes. The results are in assets/, so the game does not need them.
# What only the other looks need goes to local/archive/looks/, which git ignores.
import glob, json, os, re, sys
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../assets/'; C = HERE + '/../../local/art/codex/'; H = HERE + '/../../local/art/hermes/'
def tone(im, dark, light, gamma=1.0, contrast=1.0):
    """The same picture in one ink."""
    a = im.convert('RGBA').split()[3]; g = ImageOps.autocontrast(im.convert('L'), cutoff=1)
    if contrast != 1: g = ImageEnhance.Contrast(g).enhance(contrast)
    lut = [round(d + (l - d) * (i / 255) ** gamma) for d, l in zip(dark, light) for i in range(256)]
    r = Image.merge('RGB', [g, g, g]).point(lut).convert('RGBA'); r.putalpha(a); return r
def pack(name, pics, width, colours=0):
    x = y = row = 0; at = {}
    for k, p in pics.items():
        if x + p.width + 1 > width: x, y, row = 0, y + row + 1, 0
        at[k] = (x, y); x += p.width + 1; row = max(row, p.height)
    s = Image.new('RGBA', (width, y + row))
    for k, p in pics.items(): s.paste(p, at[k])
    if colours: s = s.convert('RGB').quantize(colours, dither=Image.Dither.FLOYDSTEINBERG)
    s.save(OUT + name + '.png', optimize=True); json.dump({k: [*at[k], p.width, p.height, p.width // 2, p.height] for k, p in pics.items()}, open(OUT + name + '.json', 'w'), separators=(',', ':'))
    print(name, len(pics), 'pictures', os.path.getsize(OUT + name + '.png') // 1024, 'KB')
key = lambda p: os.path.basename(p)[:-4]

# ---- faces ----
painted = {key(p): Image.open(p).convert('RGBA') for p in sorted(glob.glob(C + 'faces/face-*.png'))}
pack('look-faces-paint', painted, 1220, 256)
# Only the company was engraved. Everybody else is turned into ink here.
etched = {k: tone(p.filter(ImageFilter.UnsharpMask(1.2, 170, 2)), (26, 18, 12), (236, 222, 186), .8, 1.35) for k, p in painted.items()}
etched.update({key(p): tone(Image.open(p), (26, 18, 12), (240, 227, 192), 1) for p in glob.glob(C + 'etch/face-*.png')}); pack('look-faces-etch', etched, 1220, 32)
STATE = {'well': '', 'scratched': '-hurt', 'bloodied': '-bad', 'pale': '-down'}
for style in ('tapestry', 'banner'):
    pics = {}
    for who in ('bela', 'nela', 'orel', 'iva', 'marin'):
        for s, t in STATE.items(): im = Image.open(H + f'faces/{style}/{who}-{s}.png').convert('RGBA').crop((12, 10, 138, 178)); pics[f'face-{who}{t}'] = im.resize((60, 80), Image.LANCZOS)
    pack('look-faces-' + style, pics, 305, 256)

# ---- icons ----
ui = Image.open(OUT + 'ui.png').convert('RGBA'); index = json.load(open(OUT + 'ui.json')); SAME = {'crossbow': 'bow', 'arquebus': 'gun', 'blade': 'sword'}
def mine(k):
    x, y, w, h = index[k][:4]; im = ui.crop((x, y, x + w, y + h)); r = Image.new('RGBA', (40, 40)); r.paste(im, ((40 - w) // 2, (40 - h) // 2)); return r
for style in ('paint', 'ink', 'relief'):
    pics = {}
    for k in index: m = mine(k); pics[k] = m if style == 'paint' else tone(m, (30, 18, 10), (176, 134, 82), 1.1, 1.1) if style == 'ink' else tone(m, (30, 36, 34), (238, 232, 212), .85)
    theirs = {key(p): Image.open(p).convert('RGBA') for p in glob.glob(C + f'ui/{style}/icon-*.png')}; pics.update(theirs)
    for a, b in SAME.items():
        if 'icon-' + a not in theirs: pics['icon-' + a] = theirs['icon-' + b]
    # Loading a crossbow takes no powder, and drawing a pistol is not like changing swords.
    if style == 'paint': pics.update({f'icon-{k}': Image.open(C + f'alternatives/weapon-orders/icon-{k}.png').convert('RGBA') for k in ('reload-crossbow', 'draw-pistol')})
    # Small signs on the button of a gun. The name icon-empty belongs to an empty place in a bag.
    if style == 'paint': pics.update({f'icon-gun-{k}': Image.open(C + f'alternatives/weapon-orders/icon-{k}.png').convert('RGBA') for k in ('loaded', 'empty', 'jammed')})
    pack('look-icons-' + style, pics, 410)
    print('  not painted yet:', ' '.join(k[5:] for k in index if k not in theirs and k[5:] not in SAME and k != 'icon-empty'))
# Gold on blue, for the heraldic look.
gold = {k: tone(p, (52, 34, 10), (255, 226, 140), .9) for k, p in {**{k: mine(k) for k in index}, **{key(p): Image.open(p).convert('RGBA') for p in glob.glob(C + 'ui/relief/icon-*.png')}}.items()}
for a, b in SAME.items(): gold['icon-' + a] = gold['icon-' + b]
pack('look-icons-gold', gold, 410)

# ---- paintings for the mission texts ----
for p in glob.glob(C + 'places/*.png'): Image.open(p).convert('RGB').quantize(200, dither=Image.Dither.FLOYDSTEINBERG).save(OUT + f'place-{key(p)}.png', optimize=True); print('place', key(p))

# ---- surfaces and frames ----
for p in glob.glob(C + 'ui/tiles/*.png'): Image.open(p).convert('RGB').quantize(96, dither=Image.Dither.FLOYDSTEINBERG).save(OUT + f'look-tile-{key(p)}.png', optimize=True)
def edge(im, n):
    """Only the frame. The middle is left to a tile."""
    im = im.convert('RGBA').copy(); im.paste((0, 0, 0, 0), (n, n, im.width - n, im.height - n)); return im
for s in ('ferry', 'ledger', 'foundry'):
    edge(Image.open(C + f'ui/{s}/panel.png'), 7).save(OUT + f'look-{s}-edge.png', optimize=True); edge(Image.open(C + f'ui/{s}/well.png'), 5).save(OUT + f'look-{s}-well.png', optimize=True)
    for k in ('slot-idle', 'slot-pressed', 'button-idle', 'button-pressed', 'portrait'): Image.open(C + f'ui/{s}/{k}.png').convert('RGBA').save(OUT + f'look-{s}-{k}.png', optimize=True)
for s in ('banner', 'tapestry', 'woodcut'):
    Image.open(H + f'ui/{s}/slot-empty.png').convert('RGBA').save(OUT + f'look-{s}-slot-idle.png', optimize=True)
    Image.open(H + f'ui/{s}/panel-parchment.png').convert('RGB').save(OUT + f'look-{s}-paper.png', optimize=True); Image.open(H + f'ui/{s}/panel-wood.png').convert('RGB').save(OUT + f'look-{s}-wood.png', optimize=True)

# ---- what the chosen look does not need ----
chosen = set(re.findall(r"'(look-[\w-]+)'", re.search(r'const CHOSEN = \[(.*?)\]', open(HERE + '/../src/view/looks.ts').read(), re.S)[1])); os.makedirs(HERE + '/../../local/archive/looks', exist_ok=True)
for p in glob.glob(OUT + 'look-*'):
    if os.path.splitext(os.path.basename(p))[0] not in chosen: os.replace(p, HERE + '/../../local/archive/looks/' + os.path.basename(p))
