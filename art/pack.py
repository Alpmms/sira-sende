import os,sys
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
from post import finish
O=H+'/out/';U=H+'/../ui/';F=H+'/../film/'
W=dict(tools=940,avadult=240,duo=1000,cheer=1000,warm=1000,speak=640,calm=640,answer=580,step1=900,step2=900,icon=160)
for n in os.listdir(O):
    k=n[:-4]
    if not n.endswith('.png') or k[0]=='_': continue
    if k[0] in 'ab' and k[1:].isdigit(): d=F+k+'.webp';w=700;q=66
    else: d=U+k+'.webp';w=W.get(k,240 if k[:2]=='av' else 120);q=80
    if not os.path.exists(d) or os.path.getmtime(d)<os.path.getmtime(O+n): finish(O+n,d,w,q)
