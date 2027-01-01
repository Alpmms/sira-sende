# 3D sources

Blender 4.0 with Cycles, Python with Pillow, NumPy and SciPy.

1. Card pictures as PNG: convert `../img/*.webp` into `art/tex/*.png`.
2. Stills: `blender -b -P scenes.py -- duo 1 28` (scene, scale, samples). Scene names are in `scenes.py`.
3. Film: `blender -b -P film.py -- a 0 23 .85 16` and `-- b 0 35 .85 16`.
4. `python3 pack.py` writes the WebP files into `../ui` and `../film`.

## Group film and portal desk

These need Blender as a Python module (`pip install bpy`, 5.x) for its denoiser.

5. `python world.py 0 27 700 18`, then `python post_world.py out/gNN.png ../film/gNN.webp 700 74` for each frame. HDRI sky, displaced ground, instanced trees and flowers, hair-particle grass, drifting dust, volumetric air; bloom and grading are added in `post_world.py`.
6. `python prof.py 940 40`, then `finish()` from `post.py`.
