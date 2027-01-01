"""The desk of the research portal: python prof.py [size] [samples]. HDRI light, PBR surfaces, a warm lamp, transparent ground."""
import sys, os
ARG = sys.argv[1:]; sys.argv = ['x', '--'] + ARG; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from kit import *
import kit
def rbox2(size, r, m, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = 6; b.limit_method = 'NONE'; o.data.materials.append(m); smooth(o); return o
rbox = kit.rbox = rbox2; W = int(A[0]) if A else 940; SM = int(A[1]) if len(A) > 1 else 64; s = reset(); C = lambda c: mat('toy', c, .38, 0, 0, .45, .4)
hug = lambda sd, w, h: (sd, (sd * (w + .24), -.28, h * .34), (sd * (w - .02), -.72, h * .46))
puppet('lilac', -.75, .55, 2.45, .8, 8, [hug(1, .8, 2.45), hug(-1, .8, 2.45)], 'big', (.02, -.03), 'two', scarf='coral')
gl = mat('frame', '#2a1c33', .3, 0, 0, .5, .5)                       # round glasses, sitting in front of the eyes
for x in (-1.07, -.50): bpy.ops.mesh.primitive_torus_add(major_radius=.215, minor_radius=.026, location=(x + .06, -.215 - .02 * (x > -.8), 1.83), rotation=(math.radians(84), 0, math.radians(8 if x > -.8 else -4))); o = bpy.context.object; o.data.materials.append(gl); smooth(o)
tube([(-.80, -.25, 1.86), (-.725, -.27, 1.90), (-.65, -.25, 1.86)], .024, gl)
rbox((4.9, 1.7, .2), .08, mat('wood', 'wood', .42, 0, .12, .4, .15), (.1, -.75, .62))
for i, (h, c) in enumerate(((.34, 'sky'), (.62, 'honey'), (.92, 'pine'), (1.22, 'coral'))): rbox((.3, .3, h), .06, C(c), (.92 + .38 * i, -.45, .72 + h / 2), (0, 0, .1))
for i, (a, c) in enumerate(((.10, 'cream'), (-.06, 'white'), (.02, 'cream'))): rbox((1.0, .72, .03), .012, mat('paper', c, .6), (-.78, -1.08, .74 + .032 * i), (0, 0, a))
pts = [(-1.12, -1.25), (-.98, -1.22), (-.85, -1.1), (-.72, -1.13), (-.58, -.97), (-.44, -.9)]; tube([(x, y, .84) for x, y in pts], .016, C('plum'))
for x, y in pts: ball((x, y, .85), .032, C('plum'))
card('k2', .62, (-2.0, -.95, 1.03), (-9, 0, 12))
tube([(2.35, -.2, .72), (2.42, .1, 1.7), (1.7, .1, 2.55)], .045, C('plum')); ball((2.35, -.2, .74), .28, C('plum'), (1, 1, .22))
bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=.42, radius2=.16, depth=.42, location=(1.62, .02, 2.45), rotation=(0, math.radians(28), 0), end_fill_type='NOTHING'); o = bpy.context.object; o.data.materials.append(C('honey')); smooth(o)
bulb = mat('bulb', '#ffe9b0', .3); q = bulb.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = rgb('#ffdf95'); q.inputs['Emission Strength'].default_value = 5; ball((1.57, .02, 2.33), .13, bulb); light((1.5, 0, 2.2), .3, 60, '#ffcf7a', (.9, -.6, .7))
at = Vector((.1, 0, 1.28)); s.world = w = bpy.data.worlds.new('w'); w.use_nodes = True; t = w.node_tree; e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load('/usr/share/blender/datafiles/studiolights/world/interior.exr'); t.links.new(e.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = .5
light((-3.5, -5, 6), 4, 330, '#fff3e2', at); light((5, -4, 3), 5, 130, '#e4efff', at); light((1, 4, 5), 3, 240, '#ffffff', at)
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); bpy.context.object.is_shadow_catcher = True
c = bpy.data.cameras.new('c'); c.lens = 85; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); s.camera = o; d = 5.7 * 85 / 36; o.location = at + Vector((0, -d * math.cos(.18), d * math.sin(.18))); o.rotation_euler = (at - o.location).to_track_quat('-Z', 'Y').to_euler()
s.render.film_transparent = True; s.render.resolution_x = W; s.render.resolution_y = int(W * .62); s.cycles.samples = SM; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.max_bounces = 6; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = os.path.join(HERE, 'out', 'prof.png'); bpy.ops.render.render(write_still=True)
