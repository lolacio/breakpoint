"""Generate seamless material swatches and relief maps from mathematical noise."""
import numpy as np
from scipy.ndimage import zoom,gaussian_filter,maximum_filter
from PIL import Image
from pathlib import Path
out=Path(__file__).parent/'art'
rg=np.random.default_rng(3821)
N=1024
y,x=np.indices((N,N))/N
def noise(a,b=None):
 b=b or a
 return zoom(rg.normal(size=(a,b)),(N/a,N/b),mode='grid-wrap',grid_mode=True,order=1 if a>300 else 3)
def field():
 return sum(noise(2**i)*.79**i for i in range(2,11))
def save(n,v,h,tone=0):
 c=np.stack([v+tone,v,v-tone*1.18],-1)
 for suffix,p in [('',c),('H',h)]:
  im=Image.fromarray(np.uint8(np.clip(p,0,255)))
  im.save(out/(n+suffix+'.jpg'),quality=90,subsampling=0)
f=field()
grain=noise(N)
grit=noise(380)
pores=np.maximum(grit-1,0)*47
s=209+f*10+grain*8+noise(111)*5-pores
save('lime',s,135+grain*16+grit*18-pores,4+field()*3)
d=np.minimum.reduce([x,y,1-x,1-y])*N
joint=58*np.exp(-d/6)+37*np.exp(-d/22)
v=187+field()*15+f*6+grain*12+noise(220)*7-pores-joint
for i in range(18):
 a,b=rg.random(2)
 r=rg.uniform(.003,.07)
 dist=np.hypot((x-a+.5)%1-.5,(y-b+.5)%1-.5)
 v-=np.clip((r-dist)*1200+f,0,9)
save('pave',v,140+f*4+grain*14+grit*21-joint-pores,4+f*3)
a=noise(590)
stones=np.clip((a-.58)*29,0,90)
cracks=np.clip(.055-np.abs(field()),0,.055)*400
s=108+f*10+grain*15+noise(323)*12+stones-cracks
save('tar',s,117+grain*19+stones+a*23-cracks,-2+field()*2)
u=y+.004*noise(7,3)+.0016*noise(21,8)
g=np.sin(u*910+noise(70,4)*2)
p=y*12%1
planks=rg.normal(size=12)[(y*12).astype(int)]
line=np.where(p<.022,85,np.where(p<.045,-19,0))
grain2=noise(690,18)*8+noise(85,9)*10+noise(380,33)*6+g*6
v=182+grain2+grain*5+planks*13-line+f*5
save('oak',v,140+grain2*1.3-line+grain*6,15+planks*4)
v=140+field()*15+noise(199)*19+grain*21
save('turf',v,125+grain*24+grit*24,f*10)
# running bond limestone
rows=(y*16).astype(int)
X=x*5+.5*(rows%2)
tiles=rg.normal(size=(16,5))[rows,X.astype(int)%5]
d=np.minimum(np.abs((X+.5)%1-.5)*200,np.abs((y*16+.5)%1-.5)*64)
mortar=72*np.exp(-d/2)
v=183+tiles*19+field()*15+noise(375)*10+grain*9-mortar
save('rock',v,140+tiles*14+f*9+grain*9+grit*15-mortar*1.7,8+f*4)
# tileable drifting cloud density
Image.fromarray(np.uint8(np.clip(127+field()*44,0,255))).save(out/'cloud.jpg',quality=92)
