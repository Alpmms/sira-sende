"""Finishing for the group scene: bloom, colour grading and a soft vignette on the 16-bit render. post_world.py <png> <webp> <size> <quality>"""
import sys, numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
def finish(src, dst, w, q):
    a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255; lin = a ** 2.2; H, W = a.shape[:2]
    lum = lin.mean(2, keepdims=True); br = lin * np.clip((lum - .42) / .35, 0, 1); k = W / 700                       # bloom: only what is bright spreads
    glow = sum(gaussian_filter(br, (r * k, r * k, 0)) * g for r, g in ((3, .30), (10, .26), (30, .30))); lin = 1 - (1 - np.clip(lin, 0, 1)) * (1 - np.clip(glow, 0, 1))
    x = lin ** (1 / 2.2); l = x.mean(2, keepdims=True); x = l + (x - l) * 1.12                                       # grading: warm light, cool shadow
    x += (1 - l) ** 2 * np.array([-.012, .006, .030]) + l ** 2 * np.array([.030, .012, -.022]); x = np.clip(x, 0, 1); x = x + .10 * (x * x * (3 - 2 * x) - x)
    yy, xx = np.mgrid[0:H, 0:W]; d = np.hypot((xx / W - .5), (yy / H - .52)); x *= (1 - .32 * np.clip(d - .38, 0, 1) ** 1.3 * 2)[..., None]
    Image.fromarray((np.clip(x, 0, 1) * 255).astype('uint8')).resize((w, w), Image.LANCZOS).save(dst, quality=q, method=6)
if __name__ == '__main__': finish(sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
