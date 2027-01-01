"""Group scene: one phone, four children, the light of the turn moves round the table. Needs the bpy module 5.x (pip install bpy).
   python world.py <from> <to> [size] [samples] [mode]
   Techniques: HDRI sky light, PBR felt and wood, displaced ground, instanced trees, flowers and pebbles, hair-particle grass and
   floating dust, soft shadow maps from a moving spot, volumetric air. post_world.py adds ambient occlusion depth, bloom and grading."""
import sys, os, math, random
ARG = sys.argv[1:]; sys.argv = ['x', '--'] + ARG; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from kit import *
import kit
f0, f1 = int(A[0]), int(A[1]); SZ = int(A[2]) if len(A) > 2 else 960; SM = int(A[3]) if len(A) > 3 else 48; N = 28; random.seed(4)
HDR = os.environ.get('HDR', '/usr/share/blender/datafiles/studiolights/world/sunrise.exr')
def rbox2(size, r, m, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = 6; b.limit_method = 'NONE'; o.data.materials.append(m); smooth(o); return o
kit.rbox = rbox = rbox2
s = reset(); s.render.use_persistent_data = True
cl = lambda x: max(0, min(1, x)); ss = lambda x: cl(x) ** 2 * (3 - 2 * cl(x))
# ---------- ground: displacement plus normal-mapped felt ----------
bpy.ops.mesh.primitive_grid_add(x_subdivisions=220, y_subdivisions=220, size=44, location=(0, 10, 0)); G = bpy.context.object; smooth(G); G.data.materials.append(felt('#7fae72'))
tx = bpy.data.textures.new('hills', 'CLOUDS'); tx.noise_scale = 4.5; vg = G.vertex_groups.new(name='far'); near = G.vertex_groups.new(name='grass')
for v in G.data.vertices:
    p = G.matrix_world @ v.co; d = math.hypot(p.x, (p.y + .3)); vg.add([v.index], ss((d - 3.8) / 7), 'REPLACE'); near.add([v.index], ss((d - 2.7) / 1.2) * (1 - .6 * ss((d - 9) / 8)), 'REPLACE')
dm = G.modifiers.new('d', 'DISPLACE'); dm.texture = tx; dm.strength = 3.4; dm.mid_level = .38; dm.vertex_group = 'far'
bpy.context.view_layer.objects.active = G; bpy.ops.object.modifier_apply(modifier='d')
bpy.context.view_layer.update(); GB = BVHTree.FromObject(G, bpy.context.evaluated_depsgraph_get()); IM = G.matrix_world.inverted()
def gz(x, y): h = GB.ray_cast(IM @ Vector((x, y, 30)), Vector((0, 0, -1)))[0]; return (G.matrix_world @ h).z if h else 0
G.modifiers.new('grass', 'PARTICLE_SYSTEM'); g = G.particle_systems[-1]; g.vertex_group_density = 'grass'; g = g.settings; g.type = 'HAIR'; g.count = 26000; g.hair_length = .2; g.brownian_factor = .05; g.root_radius = 1; g.tip_radius = .2; g.radius_scale = .014; g.child_type = 'SIMPLE'; g.rendered_child_count = 5; g.child_radius = .16; g.material = 1; g.use_advanced_hair = True
# ---------- instances: one mesh, many places ----------
def proto(build):
    for o in list(bpy.context.selected_objects): o.select_set(False)
    before = set(bpy.data.objects); build(); return [o for o in bpy.data.objects if o not in before]
def scatter(parts, x, y, k=1, r=0, dz=0):
    e = bpy.data.objects.new('i', None); bpy.context.collection.objects.link(e); e.location = (x, y, gz(x, y) + dz); e.rotation_euler = (0, 0, r); e.scale = (k,) * 3
    for o in parts: c = o.copy(); c.parent = e; c.hide_render = False; bpy.context.collection.objects.link(c)
def tree(col, col2):
    def f():
        tube([(0, 0, -.2), (.05, 0, .8), (0, 0, 1.7)], .15, mat('wood', 'wood', .6, 0, .3, .3)); rr = random.Random(col)
        for i in range(7): a = i * 2.4; ball((math.cos(a) * .5 * (i > 0), math.sin(a) * .5 * (i > 0), 1.9 + .17 * i), .78 - .06 * i, felt(col if i % 2 else col2), (1, 1, .92))
    return f
T = [proto(tree('#5e9b6b', '#78b07a')), proto(tree('#e2a02f', '#eab85a')), proto(tree('#dd6a55', '#e58a74'))]
def flower(c):
    def f():
        tube([(0, 0, 0), (.02, 0, .16), (0, 0, .3)], .016, felt('#4f8a57'))
        for i in range(6): a = i * math.pi / 3; ball((math.cos(a) * .085, math.sin(a) * .085, .31), .062, felt(c), (1, 1, .5))
        ball((0, 0, .33), .05, felt('honey'))
    return f
F = [proto(flower(c)) for c in ('white', 'lilac', 'coral', 'sky')]; PB = [proto(lambda c=c: ball((0, 0, .03), .11, mat('stone', c, .55, 0, .25, .3), (1.2, 1, .6))) for c in ('#c9c2b4', '#a9a79f')]
for q in T + F + PB:
    for o in q: o.hide_render = True
for x, y, k, i in ((-4.6, 5.2, 1.7, 0), (4.9, 4.6, 1.5, 1), (-7.6, 8, 2.1, 1), (8.2, 8.5, 2.2, 0), (-2.4, 10.5, 1.9, 2), (3, 12, 2.1, 0), (-11, 13, 2.4, 0), (12, 14, 2.6, 2), (0, 17, 2.3, 1), (6.4, 17, 2.4, 1), (-6, 17, 2.4, 0)): scatter(T[i], x, y, k, random.random() * 6)
n = 0
while n < 170:
    x, y = random.uniform(-8, 8), random.uniform(-3.4, 9); d = math.hypot(x, y + .3)
    if d < 3.2 or (abs(x) < 2.6 and y < 1): continue
    scatter(random.choice(F if random.random() < .8 else PB), x, y, random.uniform(.8, 1.5), random.random() * 6); n += 1
# ---------- table and phone ----------
W1 = mat('wood', 'wood', .42, 0, .12, .4, .15)
bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=1.42, depth=.16, location=(0, -.35, .56)); o = bpy.context.object; b = o.modifiers.new('b', 'BEVEL'); b.width = .06; b.segments = 6; o.data.materials.append(W1); smooth(o)
bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.42, depth=.5, location=(0, -.35, .25)); bpy.context.object.data.materials.append(W1); smooth(bpy.context.object)
PH = bpy.data.objects.new('phone', None); bpy.context.collection.objects.link(PH); ph = [rbox((.86, 1.5, .07), .034, mat('case', '#33203a', .35, 0, 0, .5, .4))]
def glow(name, col, e):
    m = mat(name, col, .3); q = m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = rgb(col); q.inputs['Emission Strength'].default_value = e; return m
ph.append(rbox((.78, 1.4, .01), .005, glow('screen', '#8fbcab', .12), (0, 0, .036)))
for i, c in enumerate(('k1', 'k2', 'k15')):
    ph.append(rbox((.245, .33, .012), .005, glow('cardp', '#fffdf8', .1), (-.255 + .255 * i, .3, .045))); p = picture(c, .235); p.location = (-.255 + .255 * i, .3, .0535); q = p.data.materials[0].node_tree.nodes['Principled BSDF']; q.inputs['Emission Strength'].default_value = .15; p.data.materials[0].node_tree.links.new(q.inputs['Base Color'].links[0].from_socket, q.inputs['Emission Color']); ph.append(p)
for q in ph: q.parent = PH
PH.location = (0, -.35, .68)
# ---------- who sits where. Each child has three poses: resting, half, hand up ----------
hug = lambda s, w, h: (s, (s * (w + .24), -.28, h * .30), (s * (w + .02), -.55, h * .24)); up = lambda s, w, h: (s, (s * (w + .42), -.12, h * .52), (s * (w + .4), -.2, h * .84)); mid = lambda s, w, h: (s, (s * (w + .34), -.2, h * .42), (s * (w + .26), -.4, h * .54))
puppet('plum', 0, 1.75, 2.3, .78, 0, [hug(1, .78, 2.3), hug(-1, .78, 2.3)], 'big', (0, -.05), 'two', scarf='honey')
SEAT = [('pine', -2.12, -.75, 48, 1.55, 1), ('coral', -1.62, .95, 26, 1.6, 1), ('sky', 1.62, .95, -26, 1.6, -1), ('honey', 2.12, -.75, -48, 1.55, -1)]; POSE = []
for c, x, y, a, h, sd in SEAT:
    ps = []
    for k, arm in enumerate((hug, mid, up)):
        e = puppet(c, x, y, h, .6, a, [arm(sd, .6, h), hug(-sd, .6, h)], ('smile', 'big', 'open')[k], (0, (-.02, .02, .05)[k]), 'one'); ps.append([e, *e.children])
    POSE.append(ps)
# ---------- light: HDRI, sun, and the spot that is the turn ----------
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; t = w.node_tree; en = t.nodes.new('ShaderNodeTexEnvironment'); en.image = bpy.data.images.load(HDR); mp = t.nodes.new('ShaderNodeMapping'); co = t.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(float(os.environ.get('ROT', 200)))); t.links.new(co.outputs['Generated'], mp.inputs[0]); t.links.new(mp.outputs[0], en.inputs[0]); bg = t.nodes['Background']; t.links.new(en.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = float(os.environ.get('SKY', 1.2))
bg2 = t.nodes.new('ShaderNodeBackground'); bg2.inputs[0].default_value = rgb('#f3d9b4'); bg2.inputs[1].default_value = 1; lp = t.nodes.new('ShaderNodeLightPath'); mx = t.nodes.new('ShaderNodeMixShader'); t.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); t.links.new(bg.outputs[0], mx.inputs[1]); t.links.new(bg2.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], t.nodes['World Output'].inputs[0])
sn = bpy.data.lights.new('sun', 'SUN'); sn.energy = 3.6; sn.color = rgb('#ffd9a0')[:3]; sn.angle = .06; so = bpy.data.objects.new('sun', sn); so.rotation_euler = (math.radians(56), 0, math.radians(-46)); bpy.context.collection.objects.link(so)
fl = bpy.data.lights.new('fill', 'AREA'); fl.size = 5; fl.energy = 420; fl.color = rgb('#ffeedd')[:3]; fo = bpy.data.objects.new('fill', fl); fo.location = (0, -7, 4); fo.rotation_euler = (Vector((0, 0, 1)) - fo.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(fo)
sp = bpy.data.lights.new('turn', 'SPOT'); sp.energy = 900; sp.color = rgb('#ffc65c')[:3]; sp.spot_size = math.radians(34); sp.spot_blend = .6; sp.shadow_soft_size = .25; SP = bpy.data.objects.new('turn', sp); bpy.context.collection.objects.link(SP)
# ---------- air you can see: a thin volume, and dust drifting in it ----------
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 9, 4)); V = bpy.context.object; V.scale = (40, 30, 11); vm = bpy.data.materials.new('air'); vm.use_nodes = True; vt = vm.node_tree; vt.nodes.clear(); vo = vt.nodes.new('ShaderNodeOutputMaterial'); vs = vt.nodes.new('ShaderNodeVolumePrincipled'); vs.inputs['Color'].default_value = rgb('#ffe9c8'); vs.inputs['Density'].default_value = float(os.environ.get('AIR', .016)); vs.inputs['Anisotropy'].default_value = .35; vt.links.new(vs.outputs[0], vo.inputs['Volume']); V.data.materials.append(vm)
D0 = proto(lambda: ball((0, 0, 0), .017, glow('dust', '#ffe2a0', 2.2)))[0]; D0.hide_render = True; DU = []
for i in range(90): c = D0.copy(); c.hide_render = False; bpy.context.collection.objects.link(c); DU.append((c, random.uniform(-4, 4), random.uniform(-2.2, 4.5), random.uniform(.5, 4), random.random() * 6.28, random.uniform(.5, 1.5)))
cam = bpy.data.cameras.new('c'); cam.lens = 62; cam.dof.use_dof = True; cam.dof.aperture_fstop = .9; CO = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(CO); s.camera = CO
s.render.resolution_x = s.render.resolution_y = SZ; s.render.film_transparent = False; s.cycles.samples = SM; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .04; s.cycles.max_bounces = 5; s.cycles.volume_bounces = 0; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.seed = 3
s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_depth = '16'; s.render.threads_mode = 'AUTO'
for n in range(f0, f1 + 1):
    t = n / (N - 1); q = cl((t - .08) / .84) * 4; i = min(3, int(q)); u = q - i  # four turns, one after another
    pos = [Vector((x, y, 1.0)) for _, x, y, *_ in SEAT]; a = pos[i]; bb = pos[min(3, i + 1)]; k = ss((u - .72) / .28) if i < 3 else 0; at = a.lerp(bb, k)
    SP.location = at * .55 + Vector((0, -1.6, 5.4)); SP.rotation_euler = (at - SP.location).to_track_quat('-Z', 'Y').to_euler(); sp.energy = 4200 * ss(t / .1)
    for j, ps in enumerate(POSE):
        v = u if j == i and t > .06 else -1; w_ = 0 if v < .12 else 1 if v < .24 else 2 if v < .66 else 1 if v < .78 else 0
        for z, os_ in enumerate(ps):
            for o in os_: o.hide_render = z != w_
    PH.rotation_euler = (0, 0, 0)
    for c, x, y, z, p, r in DU: c.location = (x + .25 * math.sin(p + t * 5 * r), y, z + .35 * math.sin(p * 2 + t * 4 * r))
    d = 13.2 - 1.5 * ss(t); el = math.radians(24 - 5 * ss(t)); az = math.radians(-7 + 14 * ss(t)); aim = Vector((0, .1, 1.12)); CO.location = aim + Vector((math.sin(az) * math.cos(el) * d, -math.cos(az) * math.cos(el) * d, math.sin(el) * d)); CO.rotation_euler = (aim - CO.location).to_track_quat('-Z', 'Y').to_euler(); cam.dof.focus_distance = d - .4
    s.render.filepath = os.path.join(HERE, 'out', f'g{n:02d}.png'); bpy.ops.render.render(write_still=True)
