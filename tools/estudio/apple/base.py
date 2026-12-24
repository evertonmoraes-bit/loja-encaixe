import bpy, math, sys, os, time, numpy as np
from mathutils import Vector, Matrix
ID,PX,AM,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),os.path.abspath(sys.argv[4]); PI=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; COL=S.collection
def lin(h): h=h.lstrip('#'); return tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(nome,cor,metal=0,rough=.4,coat=0,emis=None,forca=1,img=None,graos=0):
    m=bpy.data.materials.new(nome); m.use_nodes=True; nt=m.node_tree; p=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value=lin(cor); p.inputs['Metallic'].default_value=metal; p.inputs['Roughness'].default_value=rough; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.03
    if img is not None:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=img; nt.links.new(t.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=forca
    if graos:   # jateado fino do alumínio
        c=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=90; n.inputs['Detail'].default_value=2; b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=graos; b.inputs['Distance'].default_value=.004
        nt.links.new(c.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Normal'])
    return m
def cantos(w,d,r,n=20):
    P=[]
    for cx,cy,a in((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        for i in range(n+1): t=math.radians(a+90*i/n); P.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return P
def obj(nome,me,pai,M=None):
    o=bpy.data.objects.new(nome,me); COL.objects.link(o); o.parent=pai
    if M is not None: o.matrix_local=M
    return o
def laje(w,d,h,r,m,pai,loc=(0,0,0),b=.05,seg=5,extra=None,suave=True):
    """placa de cantos redondos, base em z=0, com quinas chanfradas"""
    b=min(b,h/2-.0005); cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=h/2-b; cu.bevel_depth=b; cu.bevel_resolution=seg; cu.offset=-b
    s=cu.splines.new('POLY'); P=cantos(w,d,r); s.points.add(len(P)-1); s.use_cyclic_u=True
    for q,(x,y) in zip(s.points,P): q.co=(x,y,0,1)
    t=bpy.data.objects.new('t',cu); COL.objects.link(t); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t)
    me.materials.clear(); me.materials.append(m)
    for p in me.polygons: p.use_smooth=abs(p.normal.z)<.999
    return obj('laje',me,pai,Matrix.Translation(Vector(loc)+Vector((0,0,h/2))))
def fura(o,cort):
    m=o.modifiers.new('f','BOOLEAN'); m.object=cort; m.operation='DIFFERENCE'; m.solver='EXACT'; cort.hide_render=True; cort.hide_viewport=False; cort.display_type='WIRE'
F=bpy.data.fonts.load('/usr/share/fonts/opentype/inter/Inter-Regular.otf')
def letra(t,tam,m,pai,x,y,z):
    c=bpy.data.curves.new('l','FONT'); c.body=t; c.font=F; c.size=tam; c.align_x='CENTER'; c.align_y='CENTER'; c.materials.append(m); o=bpy.data.objects.new('l',c); COL.objects.link(o); o.parent=pai; o.location=(x,y,z)
def papel(cores,seed,w=1600,h=1000,notch=0):
    """papel de parede próprio: camadas de seda em degradê"""
    y,x=np.mgrid[0:h,0:w]; u=x/w*1.6; v=1-y/h; C=np.array([lin(c)[:3] for c in cores]); p=seed*1.37
    a=u*1.1+.55*np.sin(1.9*v+p)+.22*np.sin(3.1*u+2.2*v+p*2); b=v*1.3+.42*np.sin(2.3*a+p)+.12*np.sin(5.2*a-2.6*v+p)
    f=b+.16*np.sin(6.5*b+2.1*a+p); f=(f-f.min())/(f.max()-f.min()); q=f*(len(C)-1); k=np.clip(q.astype(int),0,len(C)-2); e=q-k; e=e*e*(3-2*e); im=C[k]*(1-e[...,None])+C[k+1]*e[...,None]
    gy,gx=np.gradient(f+.05*np.sin(22*f+2*a)); l=(gx*.7-gy*.7)*w*.22; im=im*np.clip(1+.55*np.tanh(l),.3,1.6)[...,None]+.05*np.clip(np.tanh(l*1.5),0,1)[...,None]**3
    im=np.clip(im,0,1); im=np.where(im<=.0031308,im*12.92,1.055*np.power(im,1/2.4)-.055)
    if notch:
        nw,nh,r=int(w*notch),int(h*.036),12; mk=(abs(x-w/2)<nw/2)&(y<nh)&~((abs(x-w/2)>nw/2-r)&(y>nh-r)&(((abs(x-w/2)-(nw/2-r))**2+(y-(nh-r))**2)>r*r)); im[mk]=.004
    I=bpy.data.images.new('p%d'%seed,w,h); a=np.ones((h,w,4),np.float32); a[...,:3]=im[::-1]; I.pixels.foreach_set(a.ravel()); I.pack(); return I
ABRE=109
def notebook(x0,y0,W,Dp,H,cor,tecla,tinta,cores,seed,giro=0,poco=None,notch=0,grade=False,rgh=.33,borda=.55,TW=None):
    raiz=bpy.data.objects.new('nb',None); COL.objects.link(raiz); raiz.location=(x0,y0,0); raiz.rotation_euler=(0,0,giro)
    al=mat('al',cor,.82,rgh,graos=.25); hb=H*.66; ht=H*.34; r=1.15
    base=laje(W,Dp,hb,r,al,raiz,(0,0,.12),b=min(.18,hb*.3),seg=8); top=.12+hb
    # poço do teclado, com as teclas afundadas
    kw,kd=27.7,10.9; ky=Dp/2-1.55-kd/2; cort=laje(kw,kd,.5,.42,al,raiz,(0,ky,top-.13),b=.01,seg=1); fura(base,cort)
    laje(kw-.02,kd-.02,.03,.42,mat('poco',poco or cor,0 if poco else 1,.55),raiz,(0,ky,top-.13),b=.005,seg=1)
    mk=mat('tecla',tecla,0,.46); mt=mat('tinta',tinta,0,.5); u=(kw-.3)/14.5; z=top-.095; passo=(kd-.3)/6; y=ky+kd/2-.15-passo/2
    def fila(ls,y,ph=passo):
        x=-kw/2+.15
        for t,lg in ls:
            w=u*lg; laje(w-.26,ph-.26,.1,.17,mk,raiz,(x+w/2,y,z),b=.035,seg=3)
            if t: letra(t,.52 if len(t)==1 else .29,mt,raiz,x+w/2 if len(t)<3 or lg<1.2 else x+w/2,y,z+.1012)
            x+=w
    fila([('esc',1.5)]+[('F%d'%i,1) for i in range(1,13)]+[('',1)],y); y-=passo
    fila([(c,1) for c in "'1234567890-="]+[('delete',1.5)],y); y-=passo
    fila([('tab',1.5)]+[(c,1) for c in 'QWERTYUIOP´[']+[('',1)],y); y-=passo
    fila([('caps lock',1.75)]+[(c,1) for c in 'ASDFGHJKLÇ~']+[('return',1.75)],y); y-=passo
    fila([('shift',2.25)]+[(c,1) for c in 'ZXCVBNM,.;']+[('shift',2.25)],y); y-=passo
    fila([('fn',1),('control',1),('option',1),('command',1.25),('',5),('command',1.25),('option',1)],y)
    x=-kw/2+.15+u*11.5
    for k,(dx,dy,h2) in enumerate(((0,-1,.5),(1,-1,.5),(1,1,.5),(2,-1,.5))): laje(u-.26,passo/2-.17,.1,.13,mk,raiz,(x+u*(dx+.5),y+dy*passo/4,z),b=.03,seg=3)
    # trackpad com fresta fina
    tw=TW or 13; td=Dp-1.55-kd-1.75; ty=-Dp/2+.75+td/2; laje(tw+.07,td+.07,.02,.55,mat('fresta','#0b0c0e',0,.7),raiz,(0,ty,top-.0165),b=.002,seg=1); laje(tw,td,.02,.52,mat('tp',cor,.82,rgh+.04),raiz,(0,ty,top-.0125),b=.004,seg=2)
    # recorte para abrir a tampa
    c2=laje(7.4,.7,.3,.3,al,raiz,(0,-Dp/2-.12,top-.09),b=.02,seg=2); fura(base,c2)
    if grade:   # alto-falantes: furinhos ao lado do teclado
        me=bpy.data.meshes.new('g'); V=[];Q=[]; gx=(W/2+kw/2)/2
        for s in(-1,1):
            for i in range(-4,5):
                for j in range(62):
                    a=len(V); cx=s*gx+i*.125; cy=ky-kd/2+.25+j*(kd-.5)/61; V+=[(cx+.036*math.cos(t*PI/4),cy+.036*math.sin(t*PI/4),top+.0012) for t in range(8)]; Q.append(range(a,a+8))
        me.from_pydata(V,[],[list(q) for q in Q]); me.materials.append(mat('furo','#050506',0,.8)); obj('g',me,raiz)
    for sx in(-1,1):
        for sy in(-1,1): laje(1.4,1.4,.12,.69,mat('pe','#141518',0,.8),raiz,(sx*(W/2-2.4),sy*(Dp/2-2.2),0),b=.04)
    # dobradiça e tampa
    hc=bpy.data.meshes.new('h'); 
    cil=laje(W-5.5,.62,.5,.3,mat('dob','#17181b',.3,.5),raiz,(0,Dp/2-.22,top-.3),b=.2,seg=6)
    tampa=bpy.data.objects.new('tampa',None); COL.objects.link(tampa); tampa.parent=raiz; tampa.location=(0,Dp/2-.2,top+.06); tampa.rotation_euler=(-math.radians(ABRE),0,0)   # gira em torno da borda de trás
    LD=Dp-.25; T=lambda y,z:(0,-LD/2+y,z)
    laje(W,LD,ht,r,al,tampa,(0,-LD/2,0),b=min(.14,ht*.38),seg=6)
    laje(W-.16,LD-.16,.03,r-.08,mat('vidro','#020203',0,.06,coat=1),tampa,(0,-LD/2,-.012),b=.006,seg=2)
    sw=W-2*borda; sh=sw/1.6 if not notch else sw/1.547; sh=min(sh,LD-borda-1.0)
    img=papel(cores,seed,1600,int(1600*sh/sw),notch); me=bpy.data.meshes.new('tela'); P=cantos(sw,sh,.42); me.from_pydata([(a,b,0) for a,b in P],[],[list(range(len(P)))[::-1]]); uv=me.uv_layers.new(); 
    for l in me.loops: a,b=P[l.vertex_index]; uv.data[l.index].uv=(a/sw+.5,.5-(b/sh))
    me.materials.append(mat('tela','#000000',0,.05,img=img,forca=.8)); obj('tela',me,tampa,Matrix.Translation((0,-LD+borda+sh/2,-.0135)))
    return raiz
