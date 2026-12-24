CENA={}
def cena(f): CENA[f.__name__.replace('_','-')]=f; return f
@cena
def macbook_neo(): notebook(0,0,29.75,20.64,1.27,'#F0EDCB','#ECEAD6','#5d5b3a',('#1d5b52','#3f9c86','#9fd3a4','#e9efb0','#fbfbe6'),3,giro=math.radians(-16),borda=.95,TW=12.0); estudio((0,1,6.6),134,20,k=2.4)
PRE=('#0f2a6b','#1f5fc4','#4aa3ec','#a9d8f7','#eef8ff')
@cena
def macbook_air_13_m5(): notebook(0,0,30.41,21.5,1.13,'#D0DEE9','#141518','#e8eaee',PRE,7,giro=math.radians(-16),notch=.125,borda=.62,TW=12.8); estudio((0,1,6.8),137,20,k=2.4)
@cena
def macbook_air_15_m5(): notebook(0,0,34.04,23.76,1.15,'#EFEAE1','#141518','#e8eaee',('#3a2417','#a8663a','#e6ae78','#f6dfc2','#fffaf2'),5,giro=math.radians(17),notch=.112,borda=.62,TW=14.6); estudio((0,1,7.4),152,20,k=2.6)
def teclado(pai,W,D,cor,loc,num=False):
    raiz=vazio(pai,loc,(math.radians(2.2),0,0)); al=mat('ktal',cor,.8,.33); laje(W,D,.42,.95,al,raiz,(0,0,.05),b=.12,seg=5); mk=mat('kt','#fbfbfc',0,.42); mt=mat('kti','#6c7078',0,.5); z=.47; u=(W-.56)/14.5; p=(D-.56)/6; y=D/2-.28-p/2
    for ls in([('esc',1.5)]+[('F%d'%i,1) for i in range(1,13)]+[('',1)],[(c,1) for c in "'1234567890-="]+[('delete',1.5)],[('tab',1.5)]+[(c,1) for c in 'QWERTYUIOP´[']+[('',1)],[('caps',1.75)]+[(c,1) for c in 'ASDFGHJKLÇ~']+[('return',1.75)],[('shift',2.25)]+[(c,1) for c in 'ZXCVBNM,.;']+[('shift',2.25)],[('fn',1),('control',1),('option',1),('command',1.25),('',5),('command',1.25),('option',1)]):
        x=-W/2+.28
        for t,l in ls:
            w=u*l; laje(w-.2,p-.2,.12,.2,mk,raiz,(x+w/2,y,z-.02),b=.04,seg=3); t and letra(t,.5 if len(t)==1 else .27,mt,raiz,x+w/2,y,z+.103); x+=w
        y-=p
    x=-W/2+.28+u*11.5; y+=p
    for dx,dy,h in((0,-1,.5),(1,-1,.5),(1,1,.5),(2,-1,.5)): laje(u-.2,p/2-.13,.12,.14,mk,raiz,(x+u*(dx+.5),y+dy*p/4,z-.02),b=.03,seg=3)
def painel(w,h,cores,seed,pai,z,forca=.85,r=.02,cy=0):
    img=papel(cores,seed,1600,int(1600*h/w)); me=bpy.data.meshes.new('t'); P=cantos(w,h,r); me.from_pydata([(a,b,0) for a,b in P],[],[list(range(len(P)))]); uv=me.uv_layers.new()
    for l in me.loops: a,b=P[l.vertex_index]; uv.data[l.index].uv=(a/w+.5,b/h+.5)
    me.materials.append(mat('t','#000000',0,.06,img=img,forca=forca)); obj('t',me,pai,Matrix.Translation((0,cy,z)))
@cena
def imac_24_m6():
    W,H=54.7,37.4; base=2.0+1.1; raiz=vazio(None,(0,0,0),(0,0,math.radians(-9))); claro='#BBD3E8'; al=mat('im',claro,.55,.36)
    q=vazio(raiz,(0,0,46.1-H/2),(PI/2-math.radians(3),0,0)); laje(W,H,1.15,1.35,mat('imv','#6E9CC6',.6,.35),q,(0,0,-1.15),b=.12,seg=5)
    qx=5.3; laje(W-.1,H-.1,.05,1.3,mat('chin',claro,.1,.38),q,(0,0,-.02),b=.02,seg=3)
    # vidro da tela: moldura branca e o painel 4,5K (24 pol. = 52,1 x 29,3 cm)
    laje(W-.12,H-qx,.03,1.28,mat('mold','#fafafa',0,.12,coat=.6),q,(0,qx/2,.012),b=.008,seg=2); painel(51.9,29.25,('#12306e','#2f74c8','#8cc3ee','#dbeefa','#fbfdff'),7,q,.046,cy=qx/2); disco(.34,.004,mat('cam','#111318',0,.2),q,0,H/2-.68,.045,b=.001,seg=1)
    # pé: chapa dobrada e base de 14,7 x 13 cm
    laje(13,14.7,.45,.5,al,raiz,(0,2.2,0),b=.08); n=vazio(raiz,(0,7.0,.2),(PI/2+math.radians(14),0,0)); laje(13,16,.45,.4,al,n,(0,8,-.2),b=.08)
    teclado(raiz,27.9,11.49,claro,(-3.5,-17,0)); m=vazio(raiz,(17.2,-17,0)); laje(5.6,11.2,.5,2.3,mat('mb',claro,.7,.35),m,(0,0,.1),b=.2)
    o=laje(5.71,11.35,1.5,2.6,mat('mt','#fdfdfd',0,.12,coat=.8),m,(0,0,.5),b=.72,seg=12)
    estudio((.5,-4,20.5),236,11,k=4.6)
@cena
def mac_mini_m6():
    raiz=vazio(None,(0,0,0),(0,0,math.radians(24))); al=mat('mm','#dfe0e2',.85,.34,graos=.12); disco(9.6,.55,mat('mp','#0c0d0f',0,.6),raiz,0,0,0,b=.05); laje(12.7,12.7,4.55,2.9,al,raiz,(0,0,.45),b=.28,seg=8)
    f=vazio(raiz,(0,-6.35,2.55),(PI/2,0,0)); pr=mat('pt','#0a0a0c',0,.6); inx=mat('in','#8f9196',.9,.3)
    for x in(-3.0,-1.55): laje(.96,.34,.02,.165,inx,f,(x,0,-.008),b=.006,seg=2); laje(.86,.26,.012,.125,pr,f,(x,0,.004),b=.002,seg=1); laje(.6,.06,.006,.028,inx,f,(x,0,.015),b=.002,seg=1)
    disco(.46,.02,inx,f,3.15,0,-.008,b=.006,seg=2); disco(.36,.012,pr,f,3.15,0,.004,b=.002,seg=1)
    l=mat('led','#ffffff',0,.4); p=next(n for n in l.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value=(1,1,1,1); p.inputs['Emission Strength'].default_value=1; disco(.1,.01,l,f,2.45,0,.0,b=.002,seg=1)
    estudio((0,0,2.3),64,24,k=1)
def tablet(W,H,T,cor,cores,seed,pai,bz=.95,flash_=False):
    r=1.85 if H>20 else 1.55; al=mat('ip',cor,.72,.36); laje(W,H,T,r,al,pai,b=.09,seg=6); face=vazio(pai,(0,0,0),(0,PI,0)); laje(W-.12,H-.12,.05,r-.06,M['borda'],face,(0,0,-.03),b=.02,seg=4); painel(W-2*bz,H-2*bz,cores,seed,face,.0225,r=.85); disco(.24,.003,M['anel2'],face,W/2-bz/2,0,.021,b=.001,seg=1)
    lente(pai,-W/2+1.35,H/2-1.35,T-.01,1.12,al,.1)
    if flash_: flash(pai,-W/2+2.55,H/2-1.35,T+.004,.4)
    else: mic(pai,-W/2+2.35,H/2-1.35,T)
    for x in(-.2,0,.2): disco(.14,.004,mat('sc','#b9bbc0',1,.3),pai,x,-H/2+1.0,T-.001,b=.001,seg=1)
    o=vazio(pai,(-W/2+2.6,H/2-.01,T/2),(-PI/2,0,0)); laje(1.9,.26,.05,.12,al,o,b=.02,seg=3)
def par(A,B,alvo,dist,k):
    for (x,y,g,costas),arg in(A,B): o=vazio(None,(x,y,arg[1]/2),(PI/2,0,math.radians(g)+(0 if costas else PI))); tablet(*arg[:6],o,**(arg[6] if len(arg)>6 else {}))
    estudio(alvo,dist,7,lente_=135,k=k)
AZ=('#0b2a63','#2c6fc9','#7db8ef','#cfe6fa','#fbfdff')
@cena
def ipad_11_a16(): t=(17.95,24.86,.7,'#B3C6DE',AZ,4); par(((-6.6,-2,12,1),t),((7.6,4,-8,0),t),(.4,0,12.1),148,1.65)
@cena
def ipad_air_m4(): c=('#2b2350','#6e63b8','#b0a6e0','#e0dbf5','#fcfbff'); par(((-8.2,-2.5,12,1),(17.85,24.76,.61,'#D2CCE4',c,2)),((7.8,5,-7,0),(21.49,28.06,.61,'#D2CCE4',c,2)),(.2,0,13.6),172,1.85)
@cena
def ipad_mini_a20_pro(): t=(13.26,19.53,.54,'#E8DFD2',('#3a2030','#9a4f5e','#e3a184','#f7dcbd','#fffaf0'),8,dict(bz=.62,flash_=True)); par(((-5.0,-2,12,1),t),((5.7,3,-8,0),t),(.3,0,9.5),114,1.3)
def cabo(pts,d,m,pai=None,tranca=True):
    cu=bpy.data.curves.new('cabo','CURVE'); cu.dimensions='3D'; cu.bevel_depth=d/2; cu.bevel_resolution=8; cu.resolution_u=24; s=cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.order_u=4; s.use_endpoint_u=True
    for q,p in zip(s.points,pts): q.co=(*p,1)
    cu.materials.append(m); o=bpy.data.objects.new('cabo',cu); COL.objects.link(o); o.parent=pai; return o
def malha():
    m=mat('malha','#e9e9eb',0,.7); nt=m.node_tree; p=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); c=nt.nodes.new('ShaderNodeTexCoord'); v=nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=17; b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.55; b.inputs['Distance'].default_value=.02; nt.links.new(c.outputs['Object'],v.inputs['Vector']); nt.links.new(v.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Normal']); return m
def usbc(x,y,ang,pai=None):
    """plugue USB-C apontado para o ângulo dado; o cabo entra por trás"""
    o=vazio(pai,(x,y,.24),(0,0,ang)); e=vazio(o,(0,0,0),(0,PI/2,0)); br=mat('plug','#fbfbfc',0,.28,coat=.3); me_=mat('usb','#c9cbd0',1,.24)
    laje(.44,.92,1.55,.215,br,e,(0,0,0),b=.05,seg=5); laje(.25,.83,.68,.122,me_,e,(0,0,1.53),b=.015,seg=3); laje(.14,.7,.01,.066,M['preto'],e,(0,0,2.206),b=.002,seg=1)
@cena
def cabo_usb_c_apple():
    pts=[]; n=3.35
    for i in range(int(n*28)+1):
        a=2*PI*i/28; r=4.6+.17*math.sin(a*.37); k=i/28; pts.append((r*math.cos(a)+.12*k,r*math.sin(a)+.05*k,.17+.3*(k%4)*.98 if k<4 else .2))
    e0=(4.62,-1.2,.17); ini=[(2.2,-8.2,.24),(3.2,-8.0,.24),(4.4,-7.0,.22),(5.0,-4.0,.2)]; a=2*PI*n; ux,uy=pts[-1][:2]; tx,ty=-math.sin(a),math.cos(a)
    zf=pts[-1][2]; fim=[(ux+tx*3,uy+ty*3,zf*.8),(-8.2,-5.6,.3),(-7.6,-8.0,.24),(-6.0,-8.6,.24),(-5.0,-8.6,.24)]
    cabo(ini+pts+fim,.31,malha()); usbc(2.25,-8.2,PI); usbc(-5.05,-8.6,0)
    estudio((-.8,-1.9,.3),52,46,k=1)
@cena
def carregador_magsafe():
    al=mat('ca','#e4e5e7',.9,.3); q=vazio(None,(-1.2,1.8,0),(0,0,0)); disco(5.59,.53,al,q,0,0,0,b=.1,seg=6); disco(5.15,.06,mat('cb','#fcfcfd',0,.34),q,0,0,.5,b=.03,seg=4)
    g=vazio(None,(-1.2,1.8,.27),(0,PI/2,math.radians(-70))); laje(.36,.5,.9,.17,al,g,(0,0,2.72),b=.04)
    d=math.radians(-70); p=lambda r:(-1.2+r*math.cos(d),1.8+r*math.sin(d),.24); cabo([p(3.4),p(4.4),(1.3,-4.4,.18),(4.2,-5.6,.17),(6.6,-3.2,.17),(6.6,1.2,.17),(5.2,3.9,.17),(5.6,5.6,.17),(7.0,6.2,.2),(8.0,6.0,.24)],.3,malha()); usbc(7.9,6.02,math.radians(-8))
    estudio((2.0,.5,.3),43,42,k=1)
def capa(W,H,T,cor,pai):
    """capinha de silicone: corpo com abertura das câmeras e botões cobertos"""
    m=mat('sil',cor,0,.62); e=.17; o=laje(W+2*e,H+2*e,T+e+.02,1.2+e,m,pai,(0,0,-.03),b=.16,seg=8); c=laje(W+.01,H+.01,T+.02,1.2,m,pai,(0,0,-.05),b=.05,seg=3); fura(o,c)
    x0,y0=-W/2+.42+1.01,H/2-.42-1.96; c2=laje(4.05,4.45,1.2,1.12,m,pai,(x0+.62,y0,T-.3),b=.05,seg=3); fura(o,c2)
    for l,y,L in((-1,H/2-4.7,1.85),(1,H/2-4.55,1.25),(1,H/2-6.0,1.25)): b=vazio(pai,(l*(W/2+e-.02),y,T/2),(0,l*PI/2,0)); laje(.34,L,.07,.15,m,b,b=.05,seg=4)
@cena
def capinha_magsafe_iphone():
    W,H,T=7.15,14.96,.795
    for x,y,g,c in((3.7,2.6,-10,'#d8cfc3'),(-3.1,-1.2,12,'#2f4a6e')): o=vazio(None,(x,y,H/2+.17),(PI/2,0,math.radians(g))); fone('std',W,H,T,'#26282c','#34363b','c',o); capa(W,H,T,c,o)
    estudio((.2,0,7.5),86,7,lente_=135)
@cena
def pelicula_iphone():
    W,H,T=7.15,14.96,.795; o=vazio(None,(1.9,2.0,H/2),(PI/2,0,PI-math.radians(14))); fone('std',W,H,T,'#26282c','#34363b','a',o,seed=6)
    v=mat('pel','#eef6fa',0,.0); p=next(n for n in v.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); p.inputs['Transmission Weight'].default_value=1; p.inputs['IOR'].default_value=1.35
    f=vazio(None,(-2.3,-2.4,H/2-.1),(PI/2,0,PI-math.radians(14))); laje(W-.35,H-.35,.05,1.05,v,f,b=.02,seg=3)
    b=laje(W-.33,H-.33,.052,1.06,mat('fio','#9fb9c6',.2,.2),f,(0,0,-.001),b=.004,seg=2); c=laje(W-.41,H-.41,.3,1.02,v,f,(0,0,-.1),b=.003,seg=1); fura(b,c)
    estudio((-.3,0,7.4),86,7,lente_=135)
