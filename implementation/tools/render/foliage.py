# Trees, bushes and reeds, modelled leaf by leaf and rendered with Blender.
# Run by tools/assets.mjs:  blender -b --factory-startup -P tools/render/foliage.py -- <output folder>
# Same camera and lamp as the other sprites. The result is raw RGBA, reduced to the palette later.
import bpy, math, random, sys, json, os
import numpy as np
from mathutils import Vector

out = sys.argv[sys.argv.index('--') + 1]
PX = 64 / math.sqrt(2)   # pixels per tile length
SS = 3                   # rendered larger, then averaged
os.makedirs(out, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils
addon_utils.enable('cycles')
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = kind
        prefs.get_devices()
        gpus = [d for d in prefs.devices if d.type == kind]
        if gpus:
            for d in prefs.devices: d.use = d.type == kind
            sc.cycles.device = 'GPU'
            break
    except TypeError: pass
sc.cycles.samples = 48
sc.cycles.use_denoising = False
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
world = bpy.data.worlds.new('sky'); sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (.62, .72, .95, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = .55

# The game's y axis points the other way, so it is mirrored here.
lamp = bpy.data.lights.new('sun', 'SUN'); lamp.energy = 4.2; lamp.angle = .06; lamp.color = (1, .95, .84)
sun = bpy.data.objects.new('sun', lamp); sc.collection.objects.link(sun)
sun.rotation_euler = Vector((-.28, -.72, .95)).to_track_quat('Z', 'Y').to_euler()
cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'
eye = bpy.data.objects.new('cam', cam); sc.collection.objects.link(eye); sc.camera = eye
view = Vector((math.cos(math.radians(30)) * math.sqrt(.5), -math.cos(math.radians(30)) * math.sqrt(.5), .5))
eye.rotation_euler = view.to_track_quat('Z', 'Y').to_euler()

def material(name, color, rough=.8, var=.0, glow=.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if var:
        info = n.nodes.new('ShaderNodeAttribute'); info.attribute_name = 'tone'; info.attribute_type = 'GEOMETRY'
        ramp = n.nodes.new('ShaderNodeValToRGB'); n.links.new(info.outputs['Fac'], ramp.inputs[0]); n.links.new(ramp.outputs[0], b.inputs['Base Color'])
        ramp.color_ramp.elements[0].color = (*[c * (1 - var) for c in color[0]], 1); ramp.color_ramp.elements[1].color = (*color[1], 1)
    else: b.inputs['Base Color'].default_value = (*color, 1)
    if glow and 'Transmission Weight' in b.inputs: b.inputs['Subsurface Weight'].default_value = glow
    return m
lin = lambda r, g, b: tuple((c / 255) ** 2.2 for c in (r, g, b))
BARK = material('bark', lin(96, 78, 58), .95)

def mesh(name, verts, faces, mat, tone=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.materials.append(mat)
    if tone is not None:
        a = me.attributes.new('tone', 'FLOAT', 'FACE'); a.data.foreach_set('value', tone)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o

def tube(verts, faces, a, b, ra, rb, n=8):
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); s = d.orthogonal().normalized(); t = d.cross(s); base = len(verts)
    for p, r in ((a, ra), (b, rb)):
        for i in range(n):
            w = i / n * math.tau; verts.append(p + (s * math.cos(w) + t * math.sin(w)) * r)
    for i in range(n): faces.append((base + i, base + (i + 1) % n, base + n + (i + 1) % n, base + n + i))

def branch(rng, V, F, tips, p, d, length, r, depth):
    steps = 4; q = Vector(p); d = Vector(d).normalized()
    for i in range(steps):
        d = (d + Vector((rng.gauss(0, .16), rng.gauss(0, .16), rng.gauss(.05, .1)))).normalized(); e = q + d * (length / steps); r2 = r * (1 - .13 * (i + 1) / steps * 1.6)
        tube(V, F, q, e, r, r2); q, r = e, r2
        if depth > 0 and i >= 1:
            for _ in range(2 if depth > 1 else 1):
                a = rng.uniform(0, math.tau); side = d.orthogonal().normalized(); side.rotate(__import__('mathutils').Quaternion(d, a))
                branch(rng, V, F, tips, q, d * .55 + side * .9, length * rng.uniform(.52, .72), r * .58, depth - 1)
        if depth <= 1: tips.append(q.copy())
    tips.append(q.copy())

def leaves(rng, tips, n, size, spread, mat, squash=.8, low=0):
    V, F, T = [], [], []
    for _ in range(n):
        c = rng.choice(tips) + Vector((rng.gauss(0, spread), rng.gauss(0, spread), rng.gauss(0, spread * squash)))
        if c.z < low: continue
        u = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, .7))).normalized(); w = u.cross(Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(.8, .6)))).normalized(); s = size * rng.uniform(.65, 1.3); k = len(V)
        V += [c - u * s, c + w * s * .5, c + u * s, c - w * s * .5]; F.append((k, k + 1, k + 2, k + 3)); T.append(min(1, max(0, rng.gauss(.45, .28))))
    return mesh('leaves', V, F, mat, T)

def tree(seed, height, lean, dark, light, count, size=.055, spread=.13, trunk=.075, first=.36, fruit=None):
    rng = random.Random(seed); V, F, tips = [], [], []
    top = Vector((lean, 0, height * first)); tube(V, F, (0, 0, -.05), (0, 0, .1), trunk * 1.7, trunk * 1.1, 10); tube(V, F, (0, 0, .1), top, trunk * 1.1, trunk * .85, 10)
    arms = 5
    for i in range(arms):
        a = i / arms * math.tau + rng.uniform(-.3, .3); branch(rng, V, F, tips, top, (math.cos(a) * .8, math.sin(a) * .8, .8), height * .37, trunk * .6, 2)
    branch(rng, V, F, tips, top, (0, 0, 1), height * .46, trunk * .7, 2)
    mesh('wood', V, F, BARK); leaves(rng, tips, count, size, spread, material('leaf', (dark, light), .6, .45), low=height * .24)
    if fruit:
        for _ in range(26):
            c = rng.choice(tips) + Vector((rng.gauss(0, .1), rng.gauss(0, .1), -.05)); bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=.033, location=c); bpy.context.object.data.materials.append(fruit)

def bush(seed, w, h, dark, light, count, size=.045):
    rng = random.Random(seed); tips = []
    for _ in range(46):
        a = rng.uniform(0, math.tau); r = math.sqrt(rng.random()) * w; tips.append(Vector((math.cos(a) * r, math.sin(a) * r, h * (.25 + .7 * rng.random()) * (1 - .5 * (r / w) ** 2))))
    leaves(rng, tips, count, size, .07, material('leaf', (dark, light), .6, .45), low=.02)

def blades(seed, n, spread, h0, h1, dark, light, wide=.016, bend=.2, heads=False):
    rng = random.Random(seed); V, F, T = [], [], []
    for _ in range(n):
        a = rng.uniform(0, math.tau); r = math.sqrt(rng.random()) * spread; p = Vector((math.cos(a) * r, math.sin(a) * r, 0)); h = rng.uniform(h0, h1); b = Vector((rng.gauss(0, bend), rng.gauss(0, bend), 0)); s = Vector((rng.gauss(0, 1), rng.gauss(0, 1), 0)).normalized() * wide; k = len(V); t = rng.random()
        for i in range(4):
            f = i / 3; q = p + b * h * f * f + Vector((0, 0, h * f)); V += [q - s * (1 - f * .85), q + s * (1 - f * .85)]
        for i in range(3): F.append((k + i * 2, k + i * 2 + 1, k + i * 2 + 3, k + i * 2 + 2)); T.append(t)
        if heads and rng.random() < .4: tube(V, F, q - Vector((0, 0, .16)), q - Vector((0, 0, .02)), .022, .018, 5); T += [0] * 5
    mesh('blades', V, F, material('blade', (dark, light), .8, .4), T)

G = lin
JOBS = {
  'tree-1': (lambda: tree(11, 2.9, .05, G(58, 72, 30), G(122, 130, 56), 9000), 230, 210),
  'tree-2': (lambda: tree(23, 3.4, -.06, G(112, 78, 26), G(188, 142, 52), 10500, size=.06, spread=.15), 260, 240),
  'tree-3': (lambda: tree(31, 2.5, .1, G(48, 66, 34), G(98, 116, 58), 7500), 210, 190),
  'tree-4': (lambda: tree(47, 3.1, 0, G(84, 84, 30), G(156, 144, 60), 8500, spread=.12), 230, 220),
  'pear-1': (lambda: tree(5, 1.9, .06, G(66, 78, 34), G(134, 138, 66), 4600, size=.048, spread=.1, trunk=.06, first=.38, fruit=material('pear', G(214, 176, 70), .5)), 170, 150),
  'pear-2': (lambda: tree(8, 1.75, -.1, G(74, 80, 32), G(148, 142, 62), 4000, size=.048, spread=.1, trunk=.055, first=.4, fruit=material('pear', G(214, 176, 70), .5)), 170, 140),
  'bush-1': (lambda: bush(3, .36, .5, G(56, 68, 32), G(116, 122, 58), 2600), 90, 60),
  'bush-2': (lambda: bush(4, .3, .38, G(84, 74, 34), G(148, 128, 58), 1900), 90, 60),
  'vine': (lambda: bush(9, .24, .62, G(70, 74, 32), G(158, 122, 48), 1500, .05), 80, 70),
  'reeds': (lambda: blades(1, 90, .42, .5, 1.05, G(98, 92, 44), G(178, 160, 92), heads=True), 110, 90),
  'grass-1': (lambda: blades(2, 70, .3, .12, .3, G(78, 82, 36), G(142, 138, 70), .012, .4), 70, 40),
  'grass-2': (lambda: blades(6, 46, .22, .1, .24, G(92, 86, 40), G(158, 146, 78), .012, .4), 70, 40),
}
index = {}
for name, (make, w, h) in JOBS.items():
    for o in list(sc.collection.objects):
        if o.name not in ('sun', 'cam'): bpy.data.objects.remove(o, do_unlink=True)
    make()
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0)); floor = bpy.context.object; floor.is_shadow_catcher = True
    # Room on the right for the shadow. The anchor is the foot of the plant.
    W, H, ax, ay = w + 70, h + 40, w / 2, h
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W * SS, H * SS, 100
    cam.ortho_scale = max(W, H) / PX
    right = eye.matrix_basis.to_3x3() @ Vector((1, 0, 0)) if False else eye.rotation_euler.to_matrix() @ Vector((1, 0, 0)); up = eye.rotation_euler.to_matrix() @ Vector((0, 1, 0))
    eye.location = view * 30 + right * ((W / 2 - ax) / PX) + up * ((ay - H / 2) / PX)
    path = os.path.join(out, name + '.png'); sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(path); img.colorspace_settings.name = 'Non-Color'; img.alpha_mode = 'STRAIGHT' if hasattr(img, 'alpha_mode') else img.alpha_mode
    a = np.empty(W * SS * H * SS * 4, np.float32); img.pixels.foreach_get(a)
    a = (a.reshape(H * SS, W * SS, 4)[::-1] * 255 + .5).clip(0, 255).astype(np.uint8); a.tofile(os.path.join(out, name + '.rgba')); bpy.data.images.remove(img)
    index[name] = dict(w=W, h=H, ss=SS, ax=ax, ay=ay)
json.dump(index, open(os.path.join(out, 'index.json'), 'w'))
print('FOLIAGE DONE', len(index), sc.cycles.device)
