"""Denoise-free finishing: fades the soft floor shadow before the picture edge, writes WebP. post.py <png> <webp> <width> <quality>"""
import sys, numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
def finish(src, dst, w, q):
    a = np.asarray(Image.open(src).convert('RGBA')).astype(float); H, W = a.shape[:2]; y, x = np.mgrid[0:H, 0:W]; d = np.minimum(np.minimum(x, W - 1 - x) / (W * .16), (H - 1 - y) / (H * .11)).clip(0, 1); d = d * d * (3 - 2 * d)
    dark = a[..., :3].max(2) < 34; sh = dark & (a[..., 3] < 235); solid = np.where(sh, 0, a[..., 3]); fl = np.where(sh, a[..., 3], 0); m = gaussian_filter(sh.astype(float), 5) + 1e-3; soft = gaussian_filter(fl, 5) / m * d * .8; a[..., 3] = np.where(sh, soft.clip(0, 255), solid); a[sh, :3] = (22, 40, 36)
    Image.fromarray(a.astype('uint8')).resize((w, round(H * w / W)), Image.LANCZOS).save(dst, **({} if dst.endswith('png') else dict(quality=q, method=6, alpha_quality=85)))
if __name__ == '__main__': finish(sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
