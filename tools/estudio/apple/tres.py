@cena
def macbook_pro_14_m6():
    notebook(0,0,31.26,22.12,1.55,'#4A4B4F','#0d0d0f','#e8eaee',('#070a14','#14284d','#2c5d8f','#8fb4cf','#1a2f52','#070a14'),12,giro=math.radians(-16),poco='#0a0a0b',notch=.12,grade=True,borda=.48,TW=13.4,rgh=.36); estudio((0,1,6.9),140,20,k=2.4)
def iso(nome,f,lim,m,pai,passo=.035,suav=0):
    """superfície suave a partir de uma função de distância (marching cubes)"""
    from skimage.measure import marching_cubes
    (x0,x1),(y0,y1),(z0,z1)=lim; X,Y,Z=np.meshgrid(np.arange(x0,x1,passo),np.arange(y0,y1,passo),np.arange(z0,z1,passo),indexing='ij'); v,q,_,_=marching_cubes(f(X,Y,Z),0,spacing=(passo,)*3); v+=np.array([x0,y0,z0])
    me=bpy.data.meshes.new(nome); me.from_pydata(v.tolist(),[],q[:,::-1].tolist()); me.update(); [setattr(p,'use_smooth',True) for p in me.polygons]; me.materials.append(m); o=obj(nome,me,pai); s=o.modifiers.new('s','SMOOTH'); s.iterations=6; s.factor=.5; return o
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def elip(X,Y,Z,c,r): k=np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2); return (k-1)*min(r)
def caps(X,Y,Z,a,b,r):
    a,b=np.array(a),np.array(b); d=b-a; t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1); return np.sqrt((X-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-r
def fone_ouvido(pai,s,wh,sil,pt,met):
    """s=-1 esquerdo, 1 direito. z = altura, -y = para a câmera"""
    hx=-s*.12; c=(hx,0,2.28); d=Vector((-s*.86,.28,.18)).normalized()
    n1=Vector(c)+d*.45; n2=Vector(c)+d*.98
    f=lambda X,Y,Z: smin(smin(elip(X,Y,Z,c,(.8,.74,.78)),caps(X,Y,Z,(s*.36,-.1,2.35),(s*.36,-.1,.3),.285),.32),caps(X,Y,Z,n1,n2,.33),.22)
    iso('bud',f,((-1.7,1.7),(-1.2,1.4),(-.1,3.4)),wh,pai,.04)
    # ponteira de silicone, em forma de cogumelo
    q=d.to_track_quat('Z','Y'); P=[(0,.0),(.6,.0),(.655,.1),(.64,.22),(.55,.42),(.42,.56),(.3,.61),(.24,.58),(.2,.45),(0,.44)]; V=[];F_q=[];N=48
    for r_,z_ in P:
        for i in range(N): t=2*PI*i/N; V.append((r_*1.06*math.cos(t),r_*.92*math.sin(t),z_))
    for j in range(len(P)-1):
        for i in range(N): F_q.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
    me=bpy.data.meshes.new('pt'); me.from_pydata(V,[],F_q); me.update(); [setattr(p,'use_smooth',True) for p in me.polygons]; me.materials.append(sil); o=obj('pt',me,pai); o.location=Vector(c)+d*.86; o.rotation_mode='QUATERNION'; o.rotation_quaternion=q; b=o.modifiers.new('s','SUBSURF'); b.levels=b.render_levels=2
    # grade de ventilação, sensor da haste e ponta metálica
    g=vazio(pai,(hx-s*.05,-.715,2.52),(PI/2-.28,0,-s*.12)); laje(.62,.2,.05,.098,pt,g,(0,0,-.02),b=.018,seg=4)
    h=vazio(pai,(s*.36,-.372,1.0),(PI/2,0,0)); laje(.2,.72,.03,.098,mat('sulco','#d9dadd',0,.4),h,(0,0,-.013),b=.012,seg=3)
    e=vazio(pai,(s*.36,-.1,.0),(0,0,0)); disco(.4,.06,met,e,0,0,.02,b=.025)
@cena
def airpods_pro_3():
    wh=mat('wh','#f7f7f8',0,.16,coat=.5); sil=mat('sl','#d3d5d9',0,.45); pt=mat('ptx','#0c0d0f',0,.5); met=mat('mt','#c7c9cd',1,.25)
    # estojo: 62,2 x 47,2 x 21,8 mm, fechado
    W,H,T=6.22,4.72,2.18; e=vazio(None,(0,3.4,H/2),(0,0,math.radians(-10)))
    def corpo(X,Y,Z): 
        r=1.72; qx,qz=np.abs(X)-(W/2-r),np.abs(Z)-(H/2-r); d2=np.sqrt(np.maximum(qx,0)**2+np.maximum(qz,0)**2)+np.minimum(np.maximum(qx,qz),0)-r
        b=.98; wx=d2+b; wy=np.abs(Y)-(T/2-b); return np.sqrt(np.maximum(wx,0)**2+np.maximum(wy,0)**2)+np.minimum(np.maximum(wx,wy),0)-b
    fr=lambda X,Y,Z: np.maximum(corpo(X,Y,Z),-(np.maximum(np.abs(Z-.93)-.028,-(corpo(X,Y,Z)+.09))))
    iso('estojo',fr,((-3.3,3.3),(-1.3,1.3),(-2.5,2.5)),wh,e,.028)
    led=vazio(e,(0,-T/2-.001,.35),(PI/2,0,0)); disco(.1,.004,mat('led','#dfe9df',0,.3),led,0,0,0,b=.001,seg=1)
    for s,x,y,g in((-1,-2.7,-1.6,12),(1,2.1,-2.2,-16)): fone_ouvido(vazio(None,(x,y,0),(0,0,math.radians(g))),s,wh,sil,pt,met)
    estudio((0,.6,2.2),36,17,lente_=120,k=.62,forca=.78)
@cena
def apple_watch_series_12():
    W,H,T=3.9,4.6,.97; al=mat('wa','#dcdde0',.9,.24); raiz=vazio(None,(0,0,0),(0,0,math.radians(28))); zc=3.62
    q=vazio(raiz,(0,-2.72,zc),(PI/2,0,0)); laje(W,H,T,1.2,al,q,(0,0,-T/2),b=.36,seg=12); t=T/2
    laje(W-.28,H-.28,.3,1.08,mat('wv','#020203',0,.04,coat=1),q,(0,0,t-.2),b=.16,seg=10)
    # mostrador próprio: hora grande e degradê
    f=vazio(q,(0,0,0)); painel(W-.74,H-.74,('#050912','#0e2a55','#2f7ac4','#a5d5f2','#0b1730'),6,f,t+.1015,r=.86)
    br=mat('wl','#ffffff',0,.5); p=next(n for n in br.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value=(1,1,1,1); p.inputs['Emission Strength'].default_value=1
    letra('10',1.55,br,f,.0,.78,t+.106); letra('09',1.55,br,f,.0,-.62,t+.106); letra('QUA 9',.3,br,f,0,1.62,t+.106)
    c=vazio(q,(W/2-.02,.92,-.02),(0,PI/2,0)); disco(.74,.2,al,c,0,0,0,b=.05,seg=5); disco(.5,.012,mat('ce','#b9bbc0',1,.2),c,0,0,.198,b=.004)
    for i in range(40): a=2*PI*i/40; o=vazio(c,(.37*math.cos(a),.37*math.sin(a),.05),(0,0,a)); laje(.02,.022,.1,.008,mat('ds','#8c8e93',1,.35) if i==0 else bpy.data.materials['ds'],o,b=.003,seg=1)
    b=vazio(q,(W/2-.03,-.85,-.02),(0,PI/2,0)); laje(.3,1.25,.06,.148,al,b,b=.025,seg=4)
    # pulseira esportiva: laço contínuo de silicone, da borda de cima até a de baixo
    sil=mat('ps','#2c3646',0,.55); N=120; V=[];Q=[]; prof=[(-1,-.5),(-1,.5)]
    a0=math.asin(2.12/3.32); sec=[(math.copysign(abs(math.cos(u))**.35,math.cos(u)),math.copysign(abs(math.sin(u))**.7,math.sin(u))) for u in[2*PI*k/28 for k in range(28)]]
    ry,rz=2.95,3.32; path=[]
    for i in range(N+1):
        a=a0+(2*PI-2*a0)*i/N; k_=math.cos(a); path.append((-math.copysign(abs(k_)**.72,k_)*3.12,math.sin(a)*rz))
    for i,(y,z) in enumerate(path):
        y0,z0=path[max(i-1,0)]; y1,z1=path[min(i+1,len(path)-1)]; ty,tz=y1-y0,z1-z0; l=math.hypot(ty,tz); ny,nz=-tz/l,ty/l; u=min(i,len(path)-1-i)/(len(path)/2); w=1.62-.42*(lambda e:e*e*(3-2*e))(min(1,u*1.7)); th=.13
        for sx,st in sec: V.append((sx*w,y+ny*st*th,zc+z+nz*st*th))
    n=28
    for i in range(len(path)-1):
        for k in range(n): Q.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    me=bpy.data.meshes.new('pul'); me.from_pydata(V,[],Q); me.update(); [setattr(p,'use_smooth',True) for p in me.polygons]; me.materials.append(sil); obj('pul',me,raiz)
    estudio((.2,0,3.65),40,9,lente_=120,k=.65)
