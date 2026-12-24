import sys,os,numpy as np
from PIL import Image
for a in sys.argv[2:]:
    im=Image.open(a).convert('RGBA'); n=im.width; y,x=np.mgrid[0:n,0:n]/n; g=1-np.clip(np.hypot(x-.5,(y-.46)*1.0)/.8,0,1)**1.7; c=np.array([232,235,239])+(np.array([252,252,253])-np.array([232,235,239]))*g[...,None]
    if any(q in a for q in('cabo','magsafe.')): c=c*.93
    f=np.asarray(im).astype(float); al=f[...,3:]/255; o=f[...,:3]*al+c*(1-al); Image.fromarray(np.clip(o+np.random.default_rng(1).normal(0,.5,o.shape),0,255).astype('uint8')).save(os.path.join(sys.argv[1],os.path.basename(a)))
