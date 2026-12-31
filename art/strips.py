"""Puts the pictures of each movement into one grid file for the app."""
import os
from PIL import Image
from post import finish
H=os.path.dirname(os.path.abspath(__file__)); U=os.environ.get('UI') or os.path.join(H,'..','ui')
for n,(N,w,h) in dict(talk=(6,560,480),listen=(5,560,464),cheer=(12,680,460),hello=(6,680,440)).items():
    g=Image.new('RGBA',(w*3,h*-(-N//3)))
    if not os.path.exists(f'{H}/out/m_{n}{N-1:02d}.png'): print('missing',n); continue
    for i in range(N): finish(f'{H}/out/m_{n}{i:02d}.png','/tmp/_c.png',w,0); g.paste(Image.open('/tmp/_c.png'),((i%3)*w,i//3*h))
    g.save(f'{U}/m_{n}.webp',quality=52,method=6,alpha_quality=92); print(n,os.path.getsize(f'{U}/m_{n}.webp'))
