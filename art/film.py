"""The scroll film. blender -b -P film.py -- <a|b> <from> <to> [scale] [samples]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
which, f0, f1 = A[0], int(A[1]), int(A[2]); sc = float(A[3]) if len(A) > 3 else 1; sm = int(A[4]) if len(A) > 4 else 22; N = dict(a=24, b=36)[which]
cl = lambda x: max(0, min(1, x)); ss = lambda x: cl(x) ** 2 * (3 - 2 * cl(x)); seg = lambda t, a, b: ss((t - a) / (b - a)); mix = lambda a, b, k: tuple(p + (q - p) * k for p, q in zip(a, b))
def back(x): x = cl(x); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2
def arm(s, w, h, k):  # k 0 = rest, 1 = up
    return (s, mix((s * (w + .24), -.28, h * .30), (s * (w + .42), -.12, h * .52), k), mix((s * (w + .02), -.55, h * .24), (s * (w + .4), -.2, h * .84), k))
def show(s, w, h, k):  # k 1 = hand towards the cards
    r = arm(s, w, h, 0); return (s, mix(r[1], (s * (w + .22), -.6, h * .44), k), mix(r[2], (s * (w + .46), -.98, h * .40), k))
def tap(k):  # the adult's hand rests on top of the middle card, well away from the child's face
    r = arm(1, .8, 2.45, 0); return (1, mix(r[1], (.98, -.62, 1.22), k), mix(r[2], (.76, -1.12, 1.16), k))
CARDS = [('k1', -1.0, 5), ('k2', .06, 0), ('k15', 1.12, -5)]; REST = lambda i: (CARDS[i][1], -1.12 - (.12 if i == 1 else 0), .43)
def frame(n):
    t = n / (N - 1); reset(); bpy.data.meshes
    if which == 'a':
        lk = 1 - seg(t, .55, .95); joy = math.sin(math.pi * seg(t, .1, .95)) * .75
        puppet('plum', -1.0, .1, 2.45, .8, 14, [arm(1, .8, 2.45, joy * .55), arm(-1, .8, 2.45, joy * .75)], 'open' if .12 < t < .75 else 'big', (.02, .10 * lk), 'two', scarf='honey')
        puppet('pine', 1.0, 0, 1.7, .66, -14, [arm(1, .66, 1.7, joy), arm(-1, .66, 1.7, joy * .6)], 'open' if .2 < t < .85 else 'big', (-.02, .12 * lk), 'one')
        for i, (c, x, a) in enumerate(CARDS):
            k = cl((t - .04 - .13 * i) / .62); fall = k * k; land = REST(i); q = 1 - fall; hop = math.sin(math.pi * cl((k - .999) * 0 + (t - .66 - .13 * i) / .16)) * .12 if t > .66 + .13 * i else 0
            card(c, .86, (x + (i - 1) * .9 * q, land[1] - .5 * q, land[2] + 3.6 * q + hop), (-9 + (300 + 60 * i) * q, (120 - 110 * i) * q, a + (200 - 160 * i) * q))
        at = mix((0, 0, 1.72), (0, 0, 1.46), ss(t)); wd = 5.0 + .35 * ss(t)
    else:
        ad = seg(t, .06, .2) * (1 - seg(t, .34, .44)); ch = seg(t, .44, .56) * (1 - seg(t, .68, .76)); joy = seg(t, .76, .88); hop = abs(math.sin(math.pi * 2 * cl((t - .78) / .22))) * .22
        p = puppet('plum', -1.0, .1, 2.45, .8, 14, [tap(ad) if joy == 0 else arm(1, .8, 2.45, joy), arm(-1, .8, 2.45, joy)], 'open' if ad > .4 or joy > .4 else 'big' if ch < .3 else 'smile', (.05 * ch, -.03 * ad), 'two', scarf='honey'); p.location.z = hop * .5
        p = puppet('pine', 1.0, 0, 1.7, .66, -14, [show(-1, .5, 1.7, ch) if joy == 0 else arm(-1, .66, 1.7, joy), arm(1, .66, 1.7, max(joy, ch * .0))], 'open' if ch > .4 or joy > .4 else 'big' if ad < .3 else 'smile', (-.05 * ad, .02 * ad), 'one'); p.location.z = hop
        for i, (c, x, a) in enumerate(CARDS):
            l = list(REST(i)); u = ad if i == 1 else ch if i == 0 else 0; l[2] += .16 * u; l[1] -= .12 * u; card(c, .86, l, (-9, 0, a))
        for id, loc, k, tail in (('k2', (.42, -.3, 2.72), back(ad * 1.1) if ad else 0, 1), ('k1', (.98, -.3, 2.78), back(ch * 1.1) if ch else 0, -1)):
            if k > .03: bubble(id, loc, .92, tail).scale = (k,) * 3
        c = [((0, 0, 1.46), 5.35), ((-.16, 0, 1.6), 5.05), ((.2, 0, 1.52), 5.05), ((0, 0, 1.56), 5.6)]
        k1, k2, k3 = seg(t, 0, .2), seg(t, .34, .52), seg(t, .68, .86); at, wd = c[0]
        for (a2, w2), k in zip(c[1:], (k1, k2, k3)): at = mix(at, a2, k); wd += (w2 - wd) * k
    stage(at, 0, wd, 840, 760, samples=sm, scale=sc, name=f'{which}{n:02d}')
for n in range(f0, f1 + 1): frame(n)
