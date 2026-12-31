# 3D sources

Blender 4.0 with Cycles, Python with Pillow, NumPy and SciPy.

1. Card pictures as PNG: convert `../img/*.webp` into `art/tex/*.png`.
2. Stills: `blender -b -P scenes.py -- duo 1 28` (scene, scale, samples). Scene names are in `scenes.py`.
3. Film: `blender -b -P film.py -- a 0 23 .85 16` and `-- b 0 35 .85 16`.
4. `python3 pack.py` writes the WebP files into `../ui` and `../film`.
