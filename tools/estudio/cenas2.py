# Verão, guarda-roupa e quarto
from pecas import *
def abre(o, z):
    """tira a tampa de uma caixa (faces acima de z)"""
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().z>z],context='FACES'); bm.to_mesh(o.data); bm.free(); return o
def parede_fina(o, e, off=-1): m=o.modifiers.new('e','SOLIDIFY'); m.thickness=e; m.offset=off; return o
def gelo(loc, t=.42, rz=0, rx=0):
    m = vidro('#F3FAFF',.04,1.31); return caixa(t,t,t,m,loc,.07,4,(rx,0,rz))
ROUPA = ['#1E2F52','#EDEFF2','#9DB2C9','#D8C7AE','#5C7F74','#C9826B','#6B7A90','#F3F0EA']

@cena()
def ventilador():
    b = PL('#F8FAFC',.3); az = liso('#1B2B4D',.4)
    with grupo((-.25,.2,0),.38):
        torno([(0,0),(1.05,0),(1.1,.05),(1.08,.13),(.7,.24),(.22,.32),(.16,.45),(0,.45)],b); cil(.15,1.5,b,(0,.12,.3)); cil(.2,.07,az,(0,-.55,.17),.02)
        with grupo((0,0,2.75),0,rx=.1):
            with grupo((0,.25,0),rx=PI/2): torno([(0,-.75),(.3,-.72),(.46,-.5),(.5,-.1),(.5,.05),(0,.05)],b)
            for k in range(5):
                a0 = k*2*PI/5
                def f(u,v,a0=a0): r=.2+v*1.12; a=a0+(u-.5)*(.95-.25*v)+.35*v; return (r*math.cos(a), -.1+(u-.5)*.42*(1-.35*v), r*math.sin(a))
                sup(f,14,20,liso('#8FB4DE',.2,coat=.5),esp=.03)
            with grupo((0,-.14,0),rx=PI/2): torno([(0,.2),(.14,.19),(.24,.08),(.24,-.08),(0,-.08)],az)
            R=1.52; w=.017
            for lado,k in ((-1,.52),(1,.36)):
                for i in range(44): a=2*PI*i/44; tubo([(r*math.cos(a+.12*(1-r/R)),lado*k*math.cos(r/R*PI/2)**.8 if r<R else 0,r*math.sin(a+.12*(1-r/R))) for r in np.linspace(.3,R,12)],w,az)
                for r in (.72,1.12): tubo([(r*math.cos(a),lado*k*math.cos(r/R*PI/2)**.8,r*math.sin(a)) for a in np.linspace(0,2*PI,73)[:-1]],w,az,fecha=True)
            tubo([(R*math.cos(a),0,R*math.sin(a)) for a in np.linspace(0,2*PI,97)[:-1]],.05,b,fecha=True)
            with grupo((0,-.5,0),rx=PI/2): torno([(0,.06),(.27,.04),(.32,-.02),(0,-.02)],b)
    planta((1.95,.5,0),.42,.8,'#F1F5F9',18,1.05)
    caixa(1.5,1.05,.16,liso('#1B2B4D',.6),(1.55,-1.05,0),.03,rot=(0,0,-.25)); caixa(1.35,.95,.14,liso('#D97706',.6),(1.5,-1.02,.17),.03,rot=(0,0,-.1))

@cena()
def copo():
    a = aco(.2)
    def cp(x,y,c,rz=0,esc=1,canudo_c='#FFFFFF',alca=True):
        m = liso(c,.42,metal=.05,coat=.12)
        with grupo((x,y,0),rz,esc):
            torno([(0,0),(.4,0),(.43,.03),(.44,.16)],a); torno([(.44,.16),(.445,.18),(.56,1.95),(.56,2.0)],m); torno([(.555,1.99),(.57,2.01),(.57,2.08),(.5,2.1)],a)
            torno([(0,2.1),(.5,2.1),(.585,2.12),(.59,2.2),(.54,2.25),(0,2.25)],vidro('#F1F6FB')); cil(.09,.05,liso(c,.5),(.12,.05,2.24)); tubo([(.12,.05,.5),(.12,.05,2.6),(.2,.02,3.05)],.055,liso(canudo_c,.3),canto=.1)
            if alca: tubo([(.5,0,1.72),(.94,0,1.7),(.97,0,1.15),(.9,0,.62),(.47,0,.6)],.085,m,suave=True)
    cp(-1.2,.35,'#1B2B4D',-.35,1.05,'#D9E2EC'); cp(.45,.75,'#F2EFE8',-.2,.95,'#1B2B4D'); cp(1.75,.25,'#2F7D66',-.4,.82,'#F8FAFC')
    limao((.35,-1.0,0),.33,'#8DB83A',(PI/2,0,.9))
    with grupo((1.05,-1.15,0),.2,rx=0): torno([(0,0),(.3,0),(.33,.05),(.33,.12),(.3,.17),(0,.17)],liso('#7FAE35',.4)); torno([(0,.171),(.285,.171)],liso('#D8EBA3',.3)); [caixa(.02,.26,.01,liso('#F5FBE4',.4),(0,0,.17),.001,rot=(0,0,k*PI/4)) if 0 else None for k in range(4)]
    gelo((-.55,-1.0,0),.42,.4); gelo((-1.05,-1.2,0),.38,1.1); gelo((-.72,-1.42,0),.36,.1)

@cena(dire=(0,-1,.46), ocupa=.88)
def gelo_():
    s = liso('#7FA3CC',.55); 
    with grupo((-.55,.35,0),-.38):
        parede_fina(abre(caixa(3.9,1.95,.62,s,(0,0,0),.14,5),.6),.09)
        for x in (-.96,0,.96): caixa(.1,1.8,.55,s,(x,0,.03),.02)
        caixa(3.75,.1,.55,s,(0,0,.03),.02); caixa(4.15,2.2,.07,s,(0,0,.6),.03) if 0 else None
        for i in range(4):
            for j in range(2): gelo((-1.42+i*.95,-.46+j*.92,.12),.76,random.uniform(-.04,.04))
        with grupo((0,1.02,.64),0,rx=1.02):   # tampa aberta, com aro e pegador
            caixa(3.8,1.9,.05,vidro('#EAF3FC'),(0,1.0,0),.02,3); caixa(.8,.2,.12,s,(0,2.06,-.02),.05)
            tubo([(-1.95,.02,.02),(1.95,.02,.02),(1.95,1.98,.02),(-1.95,1.98,.02)],.055,s,canto=.16,fecha=True)
        for x in (-1.2,1.2): cil(.07,.5,s,(x-.25,1.01,.64),.02,rot=(0,PI/2,0))
    with grupo((1.75,-.75,0)):
        pote(.5,1.55,.035,vidro('#FAFDFF'),b=.1,r2=.56); torno([(0,.06),(.46,.06),(.505,1.2),(0,1.2)],vidro('#F6FBEF',0,1.33))
        for x,y,z,r in [(-.12,.1,.9,.3),(.15,-.1,1.0,1.0),(.02,.12,.55,.6),(-.1,-.12,.4,.2),(.1,.05,1.3,.9)]: gelo((x,y,z),.36,r,.3)
        with grupo((.36,-.3,1.42),.4,rx=PI/2-.2): torno([(0,0),(.3,0),(.32,.04),(.3,.08),(0,.08)],liso('#F4D028',.4)); torno([(0,-.004),(.27,-.004)],liso('#FBF2B0',.3),rot=(0,0,0))
        folha(liso('#3F8A4B',.5),(-.1,.1,1.5),(.5,0,.6),.5,.16); folha(liso('#3F8A4B',.5),(-.05,.1,1.5),(.7,0,-.9),.45,.15)
    gelo((-.35,-1.3,0),.62,.5); gelo((.35,-1.5,0),.6,1.2); limao((2.45,.35,0),.3)
CENAS['gelo']=CENAS.pop('gelo_')

@cena()
def bolsa():
    az = tecido('#1D3057',30,.5,.2); cl = liso('#DCE4EC',.35,metal=.3); f = liso('#C98A3A',.6); z = liso('#94A3B8',.35,metal=.6)
    with grupo((0,.3,0),-.36):
        c = parede_fina(abre(caixa(3.7,2.3,2.5,az,(0,0,0),.3,8),2.44),.16); macio(c,.05,1.4,1); caixa(3.35,1.95,2.0,cl,(0,0,.1),.2) if 0 else None
        torno([(0,0)],cl) if 0 else None
        caixa(3.3,1.9,.05,cl,(0,0,1.45),.02)
        tubo([(-1.75,-1.07,2.46),(1.75,-1.07,2.46),(1.75,1.07,2.46),(-1.75,1.07,2.46)],.045,z,canto=.3,fecha=True)
        with grupo((0,1.12,2.46),0,rx=1.12): macio(caixa(3.7,2.2,.26,az,(0,1.08,-.05),.12,6),.04,1.4,1); caixa(3.3,1.85,.04,cl,(0,1.08,-.08),.018)
        macio(caixa(2.7,.2,1.35,az,(0,-1.19,.35),.09,5),.04,1.2,1); tubo([(-1.25,-1.31,1.55),(1.25,-1.31,1.55)],.035,z); caixa(.07,.04,.2,z,(1.17,-1.34,1.34),.02)
        for y in (-1.21,1.2): tubo([(-.95,y,.7),(-.95,y,2.35),(-.62,y-.12,3.0),(.62,y-.12,3.0),(.95,y,2.35),(.95,y,.7)],.07,f,canto=.35) if y<0 else None
        for x,y,c1,c2 in [(-1.2,.35,'#E8F3EA','#059669'),(-.55,.5,'#F7E3C1','#D97706'),(1.25,.45,'#E8F3EA','#0F172A')]:
            with grupo((x,y,.75),0,1,rx=random.uniform(-.1,.1)): torno([(0,0),(.32,0),(.33,1.35),(.24,1.75),(.13,2.0),(.13,2.25),(0,2.25)],vidro(c1)); torno([(0,.04),(.3,.04),(.305,1.3),(.2,1.7),(0,1.7)],liso(c2 if c2!='#0F172A' else '#7C2D12',.3)); cil(.16,.14,liso(c2,.4),(0,0,2.2))
        for k in range(46): gelo((random.uniform(-1.4,1.4),random.uniform(-.75,.75),1.5+random.uniform(0,.5)),.36,random.random()*3,random.random()*2)
        laranja((.35,-.35,1.85),.36); laranja((.95,-.45,1.8),.35)

@cena(None, quadro=(.1,0,3.62,8.0), dire=(0,-1,.05), larga=dict(quadro=(.1,0,4.35,6.5)))
def cabides():
    g = aco(.16); tubo([(-12,0,6.4),(12,0,6.4)],.09,g); v = '#16203A'
    for i,(x,c) in enumerate([(-5.15,'#D8C7AE'),(-4.25,'#5C7F74'),(-3.35,'#1E2F52'),(-2.45,'#EEF0F3'),(-1.55,'#9DB2C9'),(-.65,'#D8C7AE'),(.2,'#5C7F74')]):
        with grupo((x,0,5.72),.95+random.uniform(-.05,.05)): cabide(v,larg=3.2); camisa(c,(0,0,-.17),L=5.6)
    for x,c in [(1.75,v),(2.6,'#8B95A5'),(3.45,v),(4.3,'#8B95A5'),(5.15,v)]:
        with grupo((x,0,5.72),.98+random.uniform(-.04,.04)): cabide(c)

@cena(None, dire=(0,-1,1.15), ocupa=.97, dof=(8,0))
def colmeia():
    b = liso('#F4F7FA',.4); t = tecido('#8D99AA',30,.45); caixa(6.6,5.4,.2,b,(0,0,-.22)); [caixa(.24,5.6,1.5,b,(x,0,-.22),.03) for x in (-3.4,3.4)]; caixa(7.0,.24,1.46,b,(0,2.75,-.22),.03); caixa(7.6,.26,1.9,liso('#1B2B4D',.4),(0,-2.85,-.4),.04); tubo([(-.9,-3.0,.7),(-.9,-3.28,.7),(.9,-3.28,.7),(.9,-3.0,.7)],.07,liso('#D9A441',.25,metal=1),canto=.12)
    nx,ny=6,4; W,D=6.2,4.9; cw,cd=W/nx,D/ny
    for i in range(nx+1): caixa(.07,D,1.0,t,(-W/2+i*cw,0,0),.03)
    for j in range(ny+1): caixa(W,.07,.985,t,(0,-D/2+j*cd,0),.03)
    caixa(W,D,.05,t); C=['#1E2F52','#EDEFF2','#9DB2C9','#D8C7AE','#5C7F74','#C9826B','#F3F0EA','#6B7A90','#E3B341','#2B3547']
    for i in range(nx):
        for j in range(ny):
            if (i,j)==(5,1): continue
            x,y=-W/2+(i+.5)*cw,-D/2+(j+.5)*cd; c=C[(i*3+j*7)%len(C)]
            if (i+j)%3: rolinho(.4,.95,c,(x,y,.55),(0,0,random.random()*6))
            else:
                for k in (-1,1): rolinho(.24,.95,c,(x+k*.23,y+random.uniform(-.05,.05),.5),(0,0,random.random()*6))

@cena()
def vacuo():
    az = liso('#2A6FB5',.35); L,H,N = 4.3,4.1,5; CO=['#1E2F52','#EDE7DB','#D9A441','#9DB2C9','#F3F0EA']; e=lambda t: max(0,1-abs(2*t-1)**7)**.5
    def z(u,v): f=(v*N)%1; return e(u)*e(v)*(.5+.17*math.sin(PI*f)**.5+.3*(noise_r(u*3.2,v*4.4)))
    from mathutils import noise as nz
    def noise_r(x,y): return sum((1-abs(nz.noise(Vector((x*1.9**k+3,y*1.9**k+7,k*3.1)))*2))*.5**k for k in range(5))/1.94-.72
    m,nt,p,_ = __import__('estudio')._nos('plast'); at=nt.nodes.new('ShaderNodeVertexColor'); at.layer_name='cor'; nt.links.new(at.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.55; p.inputs['Coat Weight'].default_value=1; p.inputs['Coat Roughness'].default_value=.05; p.inputs['Coat IOR'].default_value=1.55
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=3.2; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=1.6; b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.75; b.inputs['Distance'].default_value=.12; nt.links.new(n.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Coat Normal'])
    with grupo((-.45,.4,0),-.36,rx=-.1):
        for k in (-1,.5):
            o=sup(lambda u,v,k=k: ((u-.5)*L,k*z(u,v),.12+v*H),170,170,m); me=o.data; at=me.color_attributes.new('cor','FLOAT_COLOR','POINT'); d=[]
            for w in me.vertices: v=(w.co.z-.12)/H; d+=lin(CO[min(N-1,max(0,int(v*N)))])
            at.data.foreach_set('color',d)
        f=vidro('#EEF5FB',.08); 
        for x in (-L/2-.08,L/2+.08): caixa(.24,.03,H+.55,f,(x,0,0),.01)
        caixa(L+.4,.03,.5,f,(0,0,H+.08),.01); caixa(L+.42,.1,.09,az,(0,0,H+.42),.04); caixa(L+.42,.08,.05,PL(),(0,0,H+.3),.02); caixa(.5,.26,.3,az,(-1.2,0,H+.33),.07)
        y=-z(.76,.7)-.06
        with grupo((L*.26,y,.12+.7*H),rx=PI/2): cil(.4,.09,vidro('#F4F9FD'),(0,0,-.04),.03); cil(.3,.18,az,(0,0,.02),.04); cil(.13,.1,PL(),(0,0,.18),.03)
    with grupo((2.35,-.75,0),.5): cil(.36,.18,az,r2=.3); cil(.24,1.75,PL('#F4F7FA',.25),(0,0,.14)); cil(.245,.24,az,(0,0,.9),.02); cil(.27,.16,az,(0,0,1.85),.03); cil(.055,.7,aco(.15),(0,0,1.95)); tubo([(-.42,0,2.66),(.42,0,2.66)],.1,az)

@cena(quadro=(.15,0,1.42,6.7))
def caixa_():
    t = tecido('#E9E4DA',24,.45); v = tecido('#CFC6B6',24,.45); az = liso('#1B2B4D',.6)
    def cx(x,y,z,w,d,h,rz,aberta):
        with grupo((x,y,z),rz):
            macio(parede_fina(abre(caixa(w,d,h,t,(0,0,0),.1,5),h-.02),.09),.03,1.3,2)
            jw,jh=w*.66,h*.56; caixa(jw+.16,.05,jh+.16,v,(0,-d/2-.0,h*.2-.08),.02); caixa(jw,.04,jh,vidro('#F5FAFD'),(0,-d/2-.03,h*.2),.015); caixa(jw-.02,.02,jh-.02,liso('#C9BFAF',.9),(0,-d/2-.012,h*.2),.005) if 0 else None
            # roupas aparecendo no visor
            zz=h*.21; k=0
            while zz<h*.2+jh-.1: hh=min(random.uniform(.24,.34),h*.2+jh-zz); macio(caixa(jw-.05,.1,hh,tecido(ROUPA[(k*3+int(x*2))%8]),(0,-d/2-.0,zz),hh*.42,5),.02,.6,1); zz+=hh; k+=1
            tubo([(-.3,-d/2-.02,h*.9),(-.3,-d/2-.16,h*.86),(.3,-d/2-.16,h*.86),(.3,-d/2-.02,h*.9)],.045,az,canto=.08) if 0 else None
            for s in (-1,1): tubo([(s*(w/2+.02),-.4,h*.72),(s*(w/2+.18),-.38,h*.6),(s*(w/2+.18),.38,h*.6),(s*(w/2+.02),.4,h*.72)],.05,az,canto=.14)
            if aberta:
                for i in range(3): dobrada(w*.86,d*.82,.36,['#F3F0EA','#9DB2C9','#1E2F52'][i],(random.uniform(-.05,.05),0,h-.42+i*.34),random.uniform(-.03,.03),2)
            else: macio(caixa(w+.1,d+.1,.34,t,(0,0,h-.1),.1,5),.03,1.3,2); tubo([(-w/2-.06,-d/2-.06,h-.08),(w/2+.06,-d/2-.06,h-.08),(w/2+.06,d/2+.06,h-.08),(-w/2-.06,d/2+.06,h-.08)],.03,az,canto=.1,fecha=True)
    cx(-.75,.5,0,3.5,2.5,2.1,-.32,False); cx(-.75,.5,2.36,3.5,2.5,2.1,-.32,False) if 0 else None
    cx(1.75,-.85,0,2.4,1.9,1.55,-.12,True); 
    with grupo((-.75,.5,2.34),-.3): dobrada(2.4,1.7,.42,'#D8C7AE',n=2); dobrada(2.3,1.65,.42,'#5C7F74',(0,0,.42),.04,2)
CENAS['caixa']=CENAS.pop('caixa_')

@cena(ocupa=.9)
def sapateira():
    a = liso('#1B2540',.4,metal=.4); t = tecido('#DDE3EA',30,.4,.2); W,D=5.7,2.5
    with grupo((0,.3,0),-.3):
        for x in (-W/2,W/2):
            for y in (-D/2,D/2): cil(.075,6.4,a,(x,y,0)); cil(.1,.14,PL('#0B1120',.6),(x,y,0))
            for z in (.55,2.45,4.35,6.2): tubo([(x,-D/2,z),(x,D/2,z)],.055,a)
        for i,z in enumerate((.55,2.45,4.35,6.2)):
            for y in (-D/2,D/2): tubo([(-W/2,y,z),(W/2,y,z)],.055,a)
            caixa(W-.1,D-.05,.05,t,(0,0,z+.03),.02)
        P=[[('tenis','#F4F6F8'),('sapatilha','#C24D3E')],[('tenis','#1E2F52'),('tenis','#D9A441')],[('sapatilha','#22262E'),('tenis','#5C7F74')]]
        for i,z in enumerate((.6,2.5,4.4)):
            for j,(tp,c) in enumerate(P[i]):
                for k in (-1,1): calcado(c,(-1.42+j*2.75+k*.56,-.05+random.uniform(-.04,.04),z),random.uniform(-.05,.05),k<0,tp,L=2.45)
        dobrada(2.0,1.5,.5,'#9DB2C9',(-1.4,0,6.27),.05,2); planta((1.55,0,6.25),.4,.7,'#F8FAFC',14,.85)

@cena(None, dire=(0,-1,1.05), ocupa=.97, dof=(8,0))
def divisorias():
    b = liso('#F4F7FA',.4); m = madeira('#DDB988','#C49A64',1.2,'y'); caixa(6.6,5.4,.2,b,(0,0,-.22)); [caixa(.24,5.6,1.7,b,(x,0,-.22),.03) for x in (-3.4,3.4)]; caixa(7.0,.24,1.66,b,(0,2.75,-.22),.03); caixa(7.6,.26,2.0,liso('#1B2B4D',.4),(0,-2.85,-.4),.04); tubo([(-.9,-3.0,.8),(-.9,-3.28,.8),(.9,-3.28,.8),(.9,-3.0,.8)],.07,liso('#D9A441',.25,metal=1),canto=.12)
    for x in (-1.15,1.3):
        caixa(.12,5.2,1.1,m,(x,0,0),.03)
        for y in (-2.62,2.62): caixa(.2,.12,.9,liso('#0F172A',.7),(x,y,.1),.04)
    caixa(2.0,.12,1.05,madeira('#DDB988','#C49A64',1.2,'x'),(2.32,.15,0),.03)
    def fila(x0,x1,y0,y1,cores,esp):
        y=y0; k=0
        while y<y1-esp*.5: dobrada(esp,(x1-x0)*.93,1.15,cores[k%len(cores)],((x0+x1)/2,y+esp/2,0),PI/2,2,macia=.05) if 0 else macio(caixa((x1-x0)*.93,esp*.94,1.18+random.uniform(-.06,.06),tecido(cores[k%len(cores)]),((x0+x1)/2+random.uniform(-.02,.02),y+esp/2,0),esp*.44,6),.05,.7,2); y+=esp; k+=1
    fila(-3.25,-1.25,-2.6,2.6,['#1E2F52','#EDEFF2','#9DB2C9','#1E2F52','#D8C7AE','#F3F0EA'],.42); fila(-1.05,1.2,-2.6,2.6,['#F3F0EA','#5C7F74','#EDEFF2','#C9826B','#D8C7AE','#6B7A90'],.47); fila(1.42,3.25,.3,2.6,['#EDEFF2','#1E2F52','#9DB2C9'],.4)
    for i in range(2):
        for j in range(3): rolinho(.42,1.0,['#E3B341','#EDEFF2','#1E2F52','#C9826B','#9DB2C9','#5C7F74'][i*3+j],(1.85+i*.95,-2.15+j*.86,.55),(0,0,random.random()*6))

@cena()
def empilhaveis():
    p = PL('#F8FAFC',.35); az = liso('#1B2B4D',.45)
    with grupo((0,.3,0),-.38):
        for i in range(3):
            z=i*1.92; w,d,h=4.2,2.7,1.72; o=parede_fina(caixa(w,d,h,vidro('#F7FBFD'),(0,0,z),.16,6),.05); caixa(w+.2,d+.2,.18,p,(0,0,z+h-.03),.08,5); caixa(w-.5,d-.5,.06,p,(0,0,z+h+.13),.03)
            for s in (-1,1): caixa(.12,.85,.46,az,(s*(w/2+.09),0,z+h-.34),.05)
            for k in range(3):
                zz=z+.08; q=0
                while zz<z+1.4: hh=random.uniform(.24,.32); macio(caixa(1.22,2.25,hh,tecido(ROUPA[(i*5+k*3+q*2)%8]),(-1.32+k*1.32,0,zz),hh*.45,5),.025,.7,1); zz+=hh; q+=1
        texto('INVERNO',.24,liso('#0F172A',.6),(0,-1.40,3.84+.42),ext=.004) if 0 else None
        for i,t in enumerate(['CAMA','MALHAS','INVERNO']): caixa(1.15,.03,.42,liso('#FFFFFF',.6),(0,-1.37,i*1.92+.22),.01); texto(t,.2,liso('#0F172A',.6),(0,-1.392,i*1.92+.43),ext=.003,larg=.95)

@cena(None, '#EEF2F6', quadro=(.1,0,4.35,7.9), dire=(0,-1,.1))
def portasapatos():
    p = liso('#C8D3DE',.45); [caixa(6.6,.4,15,p,(0,.42,-3),.03)]; 
    for w,h,z in [(5.4,8.2,.6),(5.4,3.0,9.4)]:
        for a,b,x,zz in [(w,.09,0,z),(w,.09,0,z+h),(.09,h,-w/2,z),(.09,h,w/2,z)]: caixa(a,.1,b,p,(x,.22,zz),.03)
    k=liso('#D9A441',.25,metal=1); cil(.24,.08,k,(2.9,.2,4.2),.02,rot=(PI/2,0,0)); cil(.07,.35,k,(2.9,.15,4.2),rot=(PI/2,0,0)); tubo([(2.9,-.2,4.2),(2.05,-.2,4.2)],.075,k)
    t=tecido('#F1EDE5',26,.4,.2); v=tecido('#1E2F52',26,.4,.2); PW,PH,FU,DY,CO,LI=1.52,1.05,.62,2.42,3,3; OW=PW*CO+.1; x0=-.45
    macio(caixa(OW,.05,LI*DY+.55,t,(x0,.14,.75),.02),.02,1,1); caixa(OW+.06,.12,.2,v,(x0,.12,.75+LI*DY+.42),.05)
    for q in (-1,1): caixa(.07,.09,LI*DY+.55,v,(x0+q*OW/2,.12,.75),.03); caixa(.16,.05,2.6,aco(.25),(x0+q*OW*.34,.16,.75+LI*DY+.5),.02)
    C=[('tenis','#F4F6F8'),('sapatilha','#C24D3E'),('tenis','#1E2F52'),('tenis','#D9A441'),('sapatilha','#22262E'),('tenis','#5C7F74'),('sapatilha','#D8C7AE'),('tenis','#9DB2C9'),('tenis','#C9826B')]
    for l in range(LI):
        for c in range(CO):
            px=x0+(c-1)*PW; pz=.9+(LI-1-l)*DY; tp,cor=C[l*CO+c]
            for q in (-1,1): calcado(cor,(px+q*.36,.06,pz+1.06),0,q<0,tp,rx=PI/2,L=1.78)
            sup(lambda u,vv: ((u-.5)*(PW-.06),.1-FU*math.sin(PI*u)**.42*min(1,(vv+.04)/.3)**.7*(.86+.14*vv),vv*PH),44,16,t,(px,0,pz),esp=.035); tubo([((u-.5)*(PW-.06),.1-FU*math.sin(PI*u)**.42,PH) for u in np.linspace(.004,.996,30)],.05,v,loc=(px,0,pz)); caixa(PW-.02,.16,.08,v,(px,.06,pz-.05),.03)

@cena(None, '#E3EAF2', ocupa=.9)
def lencois():
    b=tecido('#F6F8FB',40,.3,.3); q=macio(caixa(40,16,4,b,(0,1,-4),.8,8),.12,3,3); q['fixo']=1
    def trav(x,y,z,w,h,c,rx,rz=0,e=1.15):
        f=lambda u,v,s: ((u-.5)*w*(1+.05*abs(2*v-1)**3),s*e/2*(max(0,1-abs(2*u-1)**3.2)*max(0,1-abs(2*v-1)**3.2))**.42,(v-.5)*h*(1+.05*abs(2*u-1)**3))
        with grupo((x,y,z),rz,rx=rx): 
            for s in (-1,1): macio(sup(lambda u,v,s=s: f(u,v,s),40,30,tecido(c,40,.25,.3)),.16,1.1,1)
            tubo([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],.045,tecido(c,40,.25,.3),fecha=True,canto=.12)
    trav(-1.45,1.9,1.7,4.9,3.4,'#9DB2C9',-.42,.08,1.9); trav(1.7,1.35,1.55,4.6,3.1,'#F7F9FB',-.5,-.12,1.8)
    with grupo((.1,-.75,.02),-.2):
        dobrada(3.5,2.5,.62,'#1E2F52',n=3,macia=.05); dobrada(3.45,2.45,.62,'#9DB2C9',(0,0,.62),.02,3,macia=.05); dobrada(3.4,2.4,.6,'#F3F0EA',(0,0,1.24),-.02,3,macia=.05); c=liso('#D9A441',.45,sheen=.3)
        tubo([(0,-1.3,-.02),(0,-1.3,1.9),(0,1.3,1.9),(0,1.3,-.02)],.055,c,canto=.12); tubo([(-1.8,0,-.02),(-1.8,0,1.9),(1.8,0,1.9),(1.8,0,-.02)],.055,c,canto=.12)
        for s in (-1,1): tubo([(0,0,1.95),(s*.4,.2,2.25),(s*.62,.05,2.1),(s*.3,-.12,1.97),(0,0,1.95)],.05,c,suave=True); tubo([(0,0,1.95),(s*.3,-.4,1.96),(s*.45,-.75,1.95)],.05,c,suave=True)
