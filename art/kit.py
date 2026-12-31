"""Sira Sende 3D kit: felt puppets, cards and small objects, modelled and rendered with Blender 4 (Cycles).
   blender -b -P kit.py -- <scene> [scale] [samples]"""
import bpy, sys, math, os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
A = sys.argv[sys.argv.index('--') + 1:]; HERE = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(HERE, '..', 'img')
COL = dict(plum='#a8467c', pine='#3f9d84', honey='#e2a02f', sky='#4c8fc4', coral='#dd6a55', lilac='#8f79c4', cream='#fbf5e9', wood='#c99260', ink='#17120f', pink='#ef9aa0', dark='#3a1424', white='#fffdf8', mat='#8fb3a6')
def rgb(h):
    h = COL.get(h, h).lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; return s
def mat(name, col, rough=.9, sheen=0, bump=0, spec=.2, coat=0):
    k = f'{name}{col}'; m = bpy.data.materials.get(k)
    if m: return m
    m = bpy.data.materials.new(k); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; c = rgb(col)
    b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Roughness'].default_value = .4; b.inputs['Coat Weight'].default_value = coat
    b.inputs['Sheen Tint'].default_value = [min(1, x * 1.5 + .12) for x in c[:3]] + [1]
    if bump:
        co = n.nodes.new('ShaderNodeTexCoord'); no = n.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 34; no.inputs['Detail'].default_value = 9; no.inputs['Roughness'].default_value = .75
        bu = n.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .03; n.links.new(co.outputs['Object'], no.inputs['Vector']); n.links.new(no.outputs['Fac'], bu.inputs['Height']); n.links.new(bu.outputs['Normal'], b.inputs['Normal'])
        mx = n.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .35; mx.inputs[1].default_value = c; n.links.new(no.outputs['Fac'], mx.inputs[2]); br = n.nodes.new('ShaderNodeBrightContrast'); br.inputs['Bright'].default_value = .03; n.links.new(mx.outputs[0], br.inputs[0]); n.links.new(br.outputs[0], b.inputs['Base Color'])
    return m
felt = lambda c: mat('felt', c, .95, .55, .55, .1)
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def ball(loc, r, m=None, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=loc, rotation=rot); o = bpy.context.object; o.scale = scale; smooth(o)
    if m: o.data.materials.append(m)
    return o
def tube(pts, r, m, res=10):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_endpoint_u = True; s.order_u = 3; s.resolution_u = res; o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def bez(a, b, c, n=14): return [(1 - t) ** 2 * Vector(a) + 2 * t * (1 - t) * Vector(b) + t * t * Vector(c) for t in [i / (n - 1) for i in range(n)]]
def puppet(col, x=0, y=0, h=2.2, w=.78, turn=0, arms=None, mouth='smile', look=(0, 0), tuft='one', fuzz=True, lean=0, brow=None, scarf=None):
    """Felt finger puppet. h height, w half width, turn in degrees (+ = to its left), arms = [(side, elbow, hand)] in local space."""
    parts = []; bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, radius=w); b = bpy.context.object
    for v in b.data.vertices:
        z = v.co.z
        if z >= 0: v.co.z = z * .98 + h - w
        else:
            t = -z / w; v.co.z = (h - w) * (1 - t ** .8); f = 1 + .10 * math.sin(min(1, t) * math.pi / 2); r = math.hypot(v.co.x, v.co.y); k = w * f * (min(1, (1 - t) * 9 + .82) if t < 1 else 0) / r if r > 1e-5 else 0; v.co.x *= k; v.co.y *= k
        v.co.y *= .86
    parts.append(b)
    for side, elbow, hand in (arms or []):
        s = (side * w * .8, -.12, h * .43); ps = bez(s, elbow, hand, 12)
        for i, p in enumerate(ps): parts.append(ball(p, w * (.235 + (.05 if i > 9 else 0) + .02 * (i < 3))))
    if tuft == 'one':
        for i, p in enumerate(bez((0, 0, h - .05), (.02, 0, h + .28), (.26, -.04, h + .27), 8)): parts.append(ball(p, .115 - .008 * i))
    if tuft == 'two':
        for s in (-1, 1):
            for i, p in enumerate(bez((s * .34 * w / .78, 0, h - .16), (s * .52, 0, h + .10), (s * .5, 0, h + .13), 6)): parts.append(ball(p, .17 - .006 * i))
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = b; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); b = bpy.context.object
    r = b.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .035; r.use_smooth_shade = True; s = b.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 9
    bpy.ops.object.modifier_apply(modifier='r'); bpy.ops.object.modifier_apply(modifier='s'); smooth(b); b.data.materials.clear(); b.data.materials.append(felt(col))
    dg = bpy.context.evaluated_depsgraph_get(); bv = BVHTree.FromObject(b, dg)
    def hit(px, pz, out=0):
        p, n, *_ = bv.ray_cast(Vector((px, -4, pz)), Vector((0, 1, 0))); return p + n * out, n
    kids = []; ez = h - w * .78; ex = w * .34; lx, lz = look; bead = mat('bead', 'ink', .16, 0, 0, .35, .25); er = w * .15
    for s in (-1, 1):
        p, n = hit(s * ex + lx, ez + lz, -.01); e = ball(p, er, bead, (1, .7, 1.12)); kids.append(e)
        g, _ = hit(s * ex + lx - er * .35, ez + lz + er * .45, .012 + er * .62); kids.append(ball(g, er * .24, mat('spark', 'white', .3)))
        p, n = hit(s * w * .57 + lx * .8, ez - w * .3 + lz * .6, -.012); q = n.to_track_quat('Z', 'Y').to_euler(); kids.append(ball(p, w * .135, felt('pink'), (1.15, .85, .3), q))
        if brow is not None: kids.append(tube([hit(s * (ex + d) + lx, ez + lz + w * .27 + (brow * (1 if d * 1 < 0 else -1) * .03) + (.02 if d == 0 else 0), .012)[0] for d in (-.1, 0, .1)], .021, mat('thread', 'dark', .7)))
    th = mat('thread', 'dark', .7); mz = ez - w * .27 + lz; mw = w * .2
    if mouth == 'open':
        p, n = hit(lx, mz - .035, .012); q = n.to_track_quat('Z', 'Y').to_euler(); kids.append(ball(p, w * .17, mat('mouth', 'dark', .8), (1.05, 1.1, .35), q)); p, n = hit(lx, mz - .10, .05); kids.append(ball(p, w * .085, felt('coral'), (1.1, .6, .55)))
    else:
        d = {'smile': -.085, 'big': -.12, 'flat': 0, 'sad': .075}[mouth]; mw *= 1.25 if mouth == 'big' else 1; pts = [hit(lx + mw * t, mz + d * (1 - t * t) - (.06 if mouth == 'sad' else 0), .03)[0] for t in [i / 6 - 1 for i in range(13)]]; kids.append(tube(pts, .034, th))
    if scarf:
        z = h - w * 1.6; ring = [Vector((math.cos(a) * w * 1.07, math.sin(a) * w * .93, z + .03 * math.cos(a * 2))) for a in [2 * math.pi * i / 40 for i in range(41)]]; kids.append(tube(ring, .1, felt(scarf), 4)); p = Vector((w * .28, -w * .95, z)); kids.append(ball(p, .13, felt(scarf), (1, .8, 1))); kids.append(tube([p + Vector((0, -.02, 0)), p + Vector((.05, -.07, -.2)), p + Vector((.10, -.07, -.46))], .1, felt(scarf)))
    if fuzz:
        b.modifiers.new('hair', 'PARTICLE_SYSTEM'); ps = b.particle_systems[-1].settings; ps.type = 'HAIR'; ps.count = 30000; ps.hair_length = .02; ps.hair_step = 3; ps.brownian_factor = .012; ps.root_radius = .22; ps.tip_radius = .1; ps.radius_scale = .012; ps.normal_factor = .008; ps.material = 1; ps.child_type = 'SIMPLE'; ps.rendered_child_count = 3; ps.child_radius = .05; ps.roughness_1 = .01
    e = bpy.data.objects.new('puppet', None); bpy.context.collection.objects.link(e)
    for k in [b, *kids]: k.parent = e
    e.location = (x, y, 0); e.rotation_euler = (0, math.radians(lean), math.radians(turn)); return e
def hit_r(bv, a, z):
    d = Vector((math.cos(a), math.sin(a), 0)); p, n, *_ = bv.ray_cast(Vector((0, 0, z)) + d * 5, -d); return p + n * .03
def rbox(size, r, m, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = 8; b.limit_method = 'NONE'; o.data.materials.append(m); smooth(o); o.data.use_auto_smooth = True; return o
def picture(id, size, name=None):
    m = bpy.data.materials.new('p' + id); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(HERE, 'tex', id + '.png'), check_existing=True); n.links.new(t.outputs['Color'], b.inputs['Base Color']); n.links.new(t.outputs['Alpha'], b.inputs['Alpha']); b.inputs['Roughness'].default_value = .5
    bpy.ops.mesh.primitive_plane_add(size=size); o = bpy.context.object; o.data.materials.append(m); return o
def card(id, s=.8, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Thick wooden picture tile standing up, picture facing -y."""
    e = bpy.data.objects.new('card', None); bpy.context.collection.objects.link(e); k = [rbox((s, .1, s), .045, mat('wood', 'wood', .55, 0, 0, .3)), rbox((s * .95, .06, s * .95), .028, mat('paper', 'white', .5, 0, 0, .4), (0, -.045, 0))]
    if id: p = picture(id, s * .74); p.rotation_euler = (math.radians(90), 0, 0); p.location = (0, -.0772, 0); k.append(p)
    for q in k: q.parent = e
    e.location = loc; e.rotation_euler = [math.radians(a) for a in rot]; return e
def bubble(id, loc, s=1.0, tail=1):
    e = bpy.data.objects.new('bub', None); bpy.context.collection.objects.link(e); m = mat('bub', 'white', .35, 0, 0, .4, .3); k = [rbox((1.25 * s, .3 * s, 1.0 * s), .145 * s, m)]
    k += [ball((tail * -.36 * s, 0, -.56 * s), .11 * s, m), ball((tail * -.52 * s, 0, -.76 * s), .065 * s, m)]
    p = picture(id, .72 * s); p.rotation_euler = (math.radians(90), 0, 0); p.location = (0, -.153 * s, 0); k.append(p)
    for q in k: q.parent = e
    e.location = loc; return e
def table(w=5.6, z=0): return rbox((w, 1.5, .24), .1, mat('wood', 'wood', .5, 0, 0, .35), (0, -1.05, z))
def light(loc, size, power, col='#ffffff', to=(0, 0, 1)):
    d = bpy.data.lights.new('l', 'AREA'); d.size = size; d.energy = power; d.color = rgb(col)[:3]; o = bpy.data.objects.new('l', d); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
def stage(at, dist, width, W, H, up=.16, floor=True, samples=64, scale=1, floorz=0, name='x'):
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'PERSP'; c.lens = 85; c.sensor_width = 36; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); s.camera = o
    d = width * 85 / 36; at = Vector(at); o.location = at + Vector((0, -d * math.cos(up), d * math.sin(up))); o.rotation_euler = (at - o.location).to_track_quat('-Z', 'Y').to_euler()
    light((-3.5, -5, 6), 4, 640, '#fff3e2', at); light((5, -4, 3), 5, 330, '#e4efff', at); light((1, 4, 5), 3, 420, '#ffffff', at)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .98, .95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
    if floor: bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, floorz)); bpy.context.object.is_shadow_catcher = True
    s.render.film_transparent = True; s.render.resolution_x = int(W * scale); s.render.resolution_y = int(H * scale); s.cycles.samples = samples; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    s.cycles.use_denoising = False; s.cycles.max_bounces = 5; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    try: s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception as e: s.cycles.use_denoising = False; print('NO DENOISER', e)
    s.cycles.seed = 3; s.render.filepath = os.path.join(HERE, 'out', name + '.png'); bpy.ops.render.render(write_still=True)
