"""Puppet movements for the session screens. blender -b -P moves.py -- <name|all> [scale] [samples]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import math
only = A[0]; sc = float(A[1]) if len(A) > 1 else 1; sm = int(A[2]) if len(A) > 2 else 20
mix = lambda a, b, k: tuple(p + (q - p) * k for p, q in zip(a, b)); wave = lambda n, N: .5 - .5 * math.cos(2 * math.pi * n / N)
def arm(s, w, h, k): return (s, mix((s * (w + .24), -.28, h * .30), (s * (w + .42), -.12, h * .52), k), mix((s * (w + .02), -.55, h * .24), (s * (w + .4), -.2, h * .84), k))
def clap(s, w, h, k): return (s, mix((s * (w + .3), -.5, h * .30), (s * (w + .1), -.8, h * .28), k), mix((s * .62, -1.0, h * .31), (s * .2, -1.12, h * .30), k))
AD = dict(h=2.45, w=.8, tuft='two', scarf='honey'); CH = dict(h=1.7, w=.66, tuft='one')
def shot(name, n, at, w, W, H): stage(at, 0, w, W, H, name=f'm_{name}{n:02d}', scale=sc, samples=sm)
def talk(n):   # six pictures: the hand bobs, the mouth opens and closes
    k = wave(n, 6); reset(); p = puppet('plum', 0, 0, turn=12, arms=[(1, (1.25, -.5, .95 + .08 * k), (1.5, -.75, 1.3 + .22 * k)), arm(-1, .8, 2.45, 0)], mouth='open' if n % 2 else 'big', look=(0, .015 * k), lean=2.5 * k, **AD); shot('talk', n, (.32, 0, 1.33), 3.75, 560, 480)
def listen(n):   # the child looks up and raises a hand once, then holds still
    k = min(1, n / 4); reset(); puppet('pine', 0, 0, turn=-10, arms=[arm(-1, .66, 1.7, k), arm(1, .66, 1.7, 0)], mouth='big' if n < 3 else 'open', look=(0, .05 * k), lean=-3 * k, **CH); shot('listen', n, (-.1, 0, .98), 2.9, 560, 464)
def cheer(n):   # twelve pictures: jump with arms up, land, clap
    a = n / 12; j = abs(math.sin(math.pi * 2 * a)) * (.34 if n < 7 else .1); up = 1 if n < 7 else 0; c = wave(n, 2.5); reset()
    p = puppet('plum', -.98, .1, turn=12, arms=[arm(1, .8, 2.45, 1), arm(-1, .8, 2.45, 1)] if up else [clap(1, .8, 2.45, c), clap(-1, .8, 2.45, c)], mouth='open' if n % 4 else 'big', **AD); p.location.z = j * .7
    p = puppet('pine', 1.02, 0, turn=-12, arms=[arm(1, .66, 1.7, 1), arm(-1, .66, 1.7, 1)] if n < 9 else [clap(1, .66, 1.7, c), clap(-1, .66, 1.7, c)], mouth='open' if n % 3 else 'big', **CH); p.location.z = abs(math.sin(math.pi * 2 * a + .5)) * .42 if n < 11 else 0
    shot('cheer', n, (0, 0, 1.48), 5.4, 680, 460)
def hello(n):   # waving
    k = wave(n, 6); reset(); puppet('plum', -.98, .1, turn=10, arms=[arm(1, .8, 2.45, 0), (-1, (-1.2, -.12, 1.3), (-1.15 - .22 * k, -.2, 2.02 + .05 * k))], mouth='big', lean=-2 * k, **AD); puppet('pine', 1.02, 0, turn=-10, arms=[arm(-1, .66, 1.7, 0), (1, (1.02, -.12, .9), (1.0 + .2 * (1 - k), -.2, 1.42))], mouth='big', lean=2.5 * (1 - k), **CH); shot('hello', n, (0, 0, 1.36), 5.3, 680, 440)
for f, N in ((talk, 6), (listen, 5), (cheer, 12), (hello, 6)):
    if only in ('all', f.__name__):
        for n in range(int(A[3]) if len(A) > 3 else 0, N): f(n)
