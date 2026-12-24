# fundo.py <saida> <renders...>: centraliza o produto e aplica o fundo branco a cinza-claro
import sys,os,numpy as np
from PIL import Image
for a in sys.argv[2:]:
    im=np.asarray(Image.open(a).convert('RGBA')).astype(float); n=im.shape[0]; y,x=np.mgrid[0:n,0:n]/n; al=im[...,3]/255; ob=al>.97
    borda=np.clip(np.minimum(np.minimum(x,1-x),np.minimum(y,1-y))/.12,0,1); borda=borda*borda*(3-2*borda); al=np.where(ob,al,al*borda)
    ys,xs=np.where(ob); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); e=min(.8*n/(x1-x0),.74*n/(y1-y0),1.12)
    pm=np.dstack([im[...,:3]*al[...,None]/255,al]); cx,cy=(x0+x1)/2,(y0+y1)/2; t=(1/e,0,cx-.5*n/e,0,1/e,cy-.5*n/e)
    pm=np.dstack([np.asarray(Image.fromarray(pm[...,k].astype('float32')).transform((n,n),Image.AFFINE,t,Image.BICUBIC)) for k in range(4)])
    g=1-np.clip(np.hypot(x-.5,y-.46)/.8,0,1)**1.7; c=np.array([232,235,239])+(np.array([252,252,253])-np.array([232,235,239]))*g[...,None]
    if any(q in a for q in('cabo','magsafe.','airpods')): c=c*(.88 if 'airpods' in a else .93)
    o=pm[...,:3]*255+c*(1-np.clip(pm[...,3:],0,1)); Image.fromarray(np.clip(o+np.random.default_rng(1).normal(0,.5,o.shape),0,255).astype('uint8')).save(os.path.join(sys.argv[1],os.path.basename(a)))
