# Prepares the painting behind the main menu, two maps of what moves in it, and what is behind that: python3 tools/title.py
# The painting and its layers by Codex come from local/art/codex. The results are in assets/, so the game does not need them.
# title-moves: red is water, green is the crate, blue is the boat. title-sways: red is the cloak, green are the leaves.
# title-behind has the scenery behind those things, and is transparent where they never were. All places are in pixels of the painting.
import os
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../assets/'
C = HERE + '/../../local/art/codex/'
art = Image.open(C + 'sources/lisse/crossing.png').convert('RGB'); assert art.size == (1672, 941), 'The painting has changed. The places below have to be found again.'
def shape(*polygons, value=255):
    m = Image.new('L', art.size); d = ImageDraw.Draw(m)
    for p in polygons: d.polygon(p, fill=value)
    return m
def grow(m, n): return m.filter(ImageFilter.MaxFilter(2 * n + 1))
def layer(k): return Image.open(C + f'menu/layers/{k}.png').convert('RGBA')
def cut(k): return layer(k).split()[3].point(lambda v: 255 if v > 110 else 0)
def soft(m, n): return m.filter(ImageFilter.GaussianBlur(n))

TRUNK = [(0, 0), (295, 370), (312, 440), (270, 500), (285, 580), (310, 650), (345, 690), (355, 735), (400, 765), (450, 850), (470, 941), (0, 941)]
REEDS = [(330, 690), (400, 690), (470, 750), (560, 765), (650, 765), (700, 790), (790, 850), (790, 941), (400, 941), (345, 735)]
POSTS = [
    [(796, 890), (820, 875), (860, 873), (900, 890), (900, 941), (796, 941)], [(893, 941), (912, 830), (930, 715), (950, 700), (1015, 700), (1027, 715), (1030, 755), (1054, 755), (1054, 820), (1032, 822), (1034, 895), (1000, 941)],
    [(1070, 860), (1070, 782), (1118, 780), (1122, 730), (1140, 665), (1150, 650), (1150, 560), (1175, 553), (1208, 562), (1218, 598), (1218, 640), (1215, 690), (1220, 650), (1228, 640), (1228, 530), (1245, 522), (1280, 530), (1278, 620), (1300, 620), (1672, 620), (1672, 941), (980, 941)],
]
CRATE, BOAT, CLOAK = cut('crate'), cut('boat'), cut('cloak')
# The branch is pinned to the tree at its left end.
LEAVES = ImageChops.multiply(cut('leaves'), shape([(590, 0), (1672, 0), (1672, 300), (590, 300)]))

blocked = ImageChops.lighter(ImageChops.lighter(shape(TRUNK, *POSTS), BOAT), CRATE)
water = ImageChops.subtract(shape([(0, 410), (1292, 410), (1292, 941), (0, 941)]), grow(blocked, 5))
# Reeds and leaves in front of the water only sway a little.
water = soft(ImageChops.subtract(water, shape(REEDS, value=170)), 4)
# Boat, cloak and leaves take a narrow rim of their surroundings along, so that no edge of them stays behind.
# The crate moves too far for that. It has its exact outline, and is taken out of the painting with the pale edge around it.
rim = lambda m, n: soft(grow(m, n), 1.5)
boat = ImageChops.subtract(rim(BOAT, 3), soft(grow(shape(TRUNK), 3), 3))
crate, cloak, leaves = soft(CRATE, .8), rim(CLOAK, 3), rim(LEAVES, 2)
for name, maps in (('title-moves', (water, crate, boat)), ('title-sways', (cloak, leaves, Image.new('L', art.size)))): Image.merge('RGB', maps).resize((836, 470), Image.LANCZOS).save(OUT + name + '.png', optimize=True)

behind = layer('back')
for k in ('jetty-shadow', 'reflection', 'shadow', 'woman'): behind = Image.alpha_composite(behind, layer(k))
# Only a narrow strip behind the crate is ever seen. It has to go on from the mist and the water beside it, so it is spread inwards from there.
# The ripples of the layer lie on top, but not its wall, which does not fit to the one in the painting.
hole = grow(CRATE, 6); near = art.copy(); known = ImageChops.invert(hole); left = hole; inside = soft(hole, 1.5)
for reach in (3, 6, 12, 24, 48):
    part = soft(Image.composite(art, Image.new('RGB', art.size), known), reach); share = soft(known, reach)
    use = ImageChops.multiply(share.point(lambda v: 255 if v > 24 else 0), left); box = use.getbbox()
    if not box: continue
    p, q, u, n = part.load(), share.load(), use.load(), near.load()
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            if u[x, y]: n[x, y] = tuple(min(255, c * 255 // q[x, y]) for c in p[x, y])
    left = ImageChops.subtract(left, use)
near = Image.composite(soft(near, 2.5), near, inside)
back = behind.convert('RGB'); ripples = ImageChops.subtract(back, soft(back, 7), 1, 128); wet = soft(shape([(0, 418), (1672, 418), (1672, 941), (0, 941)]), 5)
near = Image.composite(ImageChops.add(near, ripples, 1, -128), near, wet); behind.paste(near, (0, 0), inside)
gone = ImageChops.lighter(ImageChops.lighter(rim(CRATE, 6), boat), ImageChops.lighter(cloak, leaves)); behind.putalpha(gone)
Image.composite(behind, Image.new('RGBA', art.size), grow(gone.point(lambda v: 255 if v else 0), 8)).save(OUT + 'title-behind.webp', quality=88, method=6, exact=True)
art.save(OUT + 'title.webp', quality=88, method=6)
for n in ('title.webp', 'title-behind.webp', 'title-moves.png', 'title-sways.png'): print(n, os.path.getsize(OUT + n) // 1024, 'KB')
