import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name = A[0]; sc = float(A[1]) if len(A) > 1 else 1; sm = int(A[2]) if len(A) > 2 else 64; reset()
UP = lambda s, w: (s, (s * (w + .42), -.1, 1.0), (s * (w + .34), -.12, 1.75))

# Adult = plum with two tufts and a scarf, child = pine with one tuft. Shadows fall on a transparent floor.
AD = dict(h=2.45, w=.8, tuft='two', scarf='honey'); CH = dict(h=1.7, w=.66, tuft='one')
hug = lambda s, w, h: (s, (s * (w + .24), -.28, h * .30), (s * (w + .02), -.55, h * .24))
rest = lambda s, w, h: (s, (s * (w + .26), -.12, h * .3), (s * (w + .1), -.3, h * .16))
up = lambda s, w, h: (s, (s * (w + .42), -.12, h * .52), (s * (w + .4), -.2, h * .82))
def adult(x=0, y=0, turn=0, arms=None, **k): return puppet('plum', x, y, turn=turn, arms=arms or [rest(1, .8, 2.45), rest(-1, .8, 2.45)], **{**AD, **k})
def child(x=0, y=0, turn=0, arms=None, col='pine', **k): return puppet(col, x, y, turn=turn, arms=arms or [rest(1, .66, 1.7), rest(-1, .66, 1.7)], **{**CH, **k})
def go(at, width, W, H, **k): stage(at, 0, width, W, H, name=name, scale=sc, samples=sm, **k)
point = lambda s, w, h: (s, (s * (w + .2), -.62, h * .42), (s * (w + .42), -1.02, h * .30))
if name == 'duo':      # home: side by side behind their cards
    adult(-1.0, .1, 14, [(1, (.98, -.62, 1.16), (.80, -1.12, 1.06)), hug(-1, .8, 2.45)], mouth='big'); child(1.0, .0, -14, [point(-1, .5, 1.7), hug(1, .66, 1.7)], mouth='big')
    for i, (c, x, a) in enumerate((('k1', -1.0, 5), ('k2', .06, 0), ('k15', 1.12, -5))): card(c, .86, (x, -1.12 - (.12 if i == 1 else 0), .43), (-9, 0, a))
    go((0, 0, 1.28), 5.2, 1040, 640)
if name == 'speak':    # the adult speaks and points
    adult(0, 0, 12, [(1, (1.25, -.5, .95), (1.5, -.75, 1.38)), hug(-1, .8, 2.45)], mouth='open'); go((.32, 0, 1.33), 3.75, 700, 600)
if name == 'answer':   # the child has the turn
    child(0, 0, -10, [up(-1, .66, 1.7), hug(1, .66, 1.7)], mouth='open', look=(0, .04)); go((-.1, 0, .98), 2.9, 580, 480)
if name == 'cheer':    # praise
    adult(-.98, .1, 12, [up(1, .8, 2.45), up(-1, .8, 2.45)], mouth='open'); child(1.02, 0, -12, [up(1, .66, 1.7), up(-1, .66, 1.7)], mouth='big'); go((0, 0, 1.33), 5.2, 1040, 640)
if name == 'calm':     # neutral next step
    adult(0, 0, 8, [hug(1, .8, 2.45), hug(-1, .8, 2.45)], mouth='smile'); go((0, 0, 1.33), 3.3, 660, 620)
if name == 'warm':     # easy tasks: clap together
    adult(-.95, .1, 18, [(1, (1.0, -.5, 1.2), (1.02, -.5, 1.62)), hug(-1, .8, 2.45)], mouth='big'); child(.98, 0, -20, [(-1, (-.9, -.35, 1.05), (-.78, -.4, 1.5)), hug(1, .66, 1.7)], mouth='open'); go((0, 0, 1.33), 5.2, 1040, 640)
if name in ('step1', 'step2'):
    a = name == 'step1'; adult(-1.45, .1, 16, [point(1, .74, 2.45), hug(-1, .8, 2.45)] if a else None, mouth='open' if a else 'smile'); child(1.5, 0, -16, None if a else [point(-1, .5, 1.7), hug(1, .66, 1.7)], mouth='smile' if a else 'open')
    card('k2', .8, (-.42, -1.1, .4), (-9, 0, 4)); card('k1', .8, (.5, -1.1, .4), (-9, 0, -4)); bubble('k2' if a else 'k1', (.12, -.1, 2.35) if a else (.28, -.1, 2.12), .92, 1 if a else -1); go((0, 0, 1.45), 5.6, 1040, 700)
if name.startswith('av') and name != 'avadult':   # learner avatars and faces
    k = name[2:]; f = {'good': ('pine', 'big'), 'soso': ('pine', 'flat'), 'bad': ('pine', 'sad')}; c, m = f.get(k, (k, 'smile')); child(0, 0, 0, col=c, mouth=m); go((0, 0, 1.12), 1.72, 300, 300)

C = lambda c: mat('toy', c, .38, 0, 0, .45, .4)
def icon(w=1.9, z=.62, **k): go((0, 0, z), w, 160, 160, up=.3, **k)
if name == 'i_home': card('k2', 1.15, (0, 0, .6), (-6, 0, 16)); icon()
if name == 'i_protocols':
    for i, c in enumerate(('pine', 'cream', 'cream')): rbox((.95, .09, 1.2), .04, C(c), (.05 * i - .05, -.1 * i, .62), (-.1, 0, .3))
    for i in range(3): rbox((.52 - .14 * (i == 2), .03, .075), .012, C('plum'), (.02, -.28 - .0, .9 - .24 * i), (-.1, 0, .3))
    icon()
if name == 'i_practice':
    for x, y, z, c, s, tl in ((-.18, 0, .8, 'honey', .82, 1), (.26, -.35, .48, 'plum', .74, -1)): rbox((1.1 * s, .3, .78 * s), .13, C(c), (x, y, z), (0, 0, .1)); ball((x - tl * .3 * s, y - .03, z - .45 * s), .12 * s, C(c))
    icon()
if name == 'i_results':
    for i, (h, c) in enumerate(((.42, 'sky'), (.78, 'honey'), (1.2, 'pine'))): rbox((.34, .34, h), .07, C(c), (-.46 + .46 * i, 0, h / 2), (0, 0, .2))
    icon()
if name == 'i_study':
    def lathe(pr, m):
        import bmesh; me = bpy.data.meshes.new('l'); o = bpy.data.objects.new('l', me); bpy.context.collection.objects.link(o); n = 48; vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in pr for i in range(n)]; fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pr) - 1) for i in range(n)]; me.from_pydata(vs, [], fs); me.materials.append(m); smooth(o)
    lathe([(.001, .02), (.46, .02), (.54, .07), (.55, .16), (.34, .56), (.001, .56)], C('coral')); lathe([(.35, .55), (.2, .84), (.17, .9), (.17, 1.18), (.23, 1.22), (.23, 1.28), (.001, 1.28)], C('sky')); icon()
if name == 'icon':
    adult(-.62, .3, 12, mouth='big'); child(.68, -.2, -12, mouth='big'); go((0, 0, 1.5), 3.3, 512, 512, floor=False)
if name == 'avadult': adult(0, 0, 0, mouth='smile'); go((0, 0, 1.72), 2.15, 300, 300)
if name == 'tools':    # for specialists: protocol sheet, bars and a flask beside the child's card
    rbox((1.25, .1, 1.6), .05, C('plum'), (-1.35, .1, .82), (-.12, 0, .22)); rbox((1.12, .1, 1.45), .04, C('cream'), (-1.33, -.02, .82), (-.12, 0, .22))
    for i in range(4): rbox((.62 - .18 * (i % 2), .04, .09), .015, C(('pine', 'plum', 'pine', 'honey')[i]), (-1.24 - .06 * (i % 2), -.13 + .035 * i, 1.28 - .28 * i), (-.12, 0, .22)); ball((-1.72, -.24 + .035 * i, 1.28 - .28 * i), .065, C('coral'))
    for i, (h, c) in enumerate(((.5, 'sky'), (.95, 'honey'), (1.4, 'pine'), (1.85, 'coral'))): rbox((.36, .36, h), .07, C(c), (.05 + .48 * i, .1, h / 2), (0, 0, .12))
    card('k15', .8, (.62, -1.0, .4), (-9, 0, -6)); go((.1, 0, 1.0), 4.4, 940, 560)
