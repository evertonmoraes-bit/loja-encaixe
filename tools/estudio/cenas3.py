# Quarto, sala e escritório, banheiro e lavanderia
from pecas import *
from cenas2 import abre, parede_fina, ROUPA

@cena('pedra')
def maquiagem():
    v = acrilico(); o = liso('#D9A441',.22,metal=1); n = liso('#0F172A',.3,coat=.4); q = liso('#C3D9EC',.18,coat=.5)
    def quinas(w,d,z0,z1):   # as bordas da chapa, que são o que se vê do acrílico
        for z in (z0,z1): tubo([(-w/2,-d/2,z),(w/2,-d/2,z),(w/2,d/2,z),(-w/2,d/2,z)],.02,q,canto=.03,fecha=True)
        for x in (-w/2,w/2):
            for y in (-d/2,d/2): tubo([(x,y,z0),(x,y,z1)],.02,q)
    with grupo((0,.2,0),-.34):
        for i in range(2):   # gavetas
            z=i*.78; quinas(3.68,2.18,z+.03,z+.71); parede_fina(caixa(3.7,2.2,.74,v,(0,0,z),.05,4),.05); esfera(.09,o,(-.9,-1.18,z+.37)); esfera(.09,o,(.9,-1.18,z+.37)); caixa(.03,2.1,.62,v,(0,0,z+.05),.01)
            for k in range(6): 
                c=['#E9B8A8','#C98A78','#8F4A4A','#D9A441','#F3DAD0','#1E2F52'][k]; cil(.24,.12,n if k%2 else o,(-1.45+k*.58,-.35+.4*(k%2),z+.06)); torno([(0,.185),(.19,.185)],liso(c,.6),(-1.45+k*.58,-.35+.4*(k%2),z))
        quinas(3.68,2.18,1.59,2.58); [tubo([(x,-1.05,1.62),(x,-1.05,2.55),(x,1.05,2.55)],.016,q,canto=.03) for x in (-.62,.62)]
        parede_fina(abre(caixa(3.7,2.2,1.05,v,(0,0,1.56),.05,4),2.58),.05); [caixa(.04,2.1,.95,v,(x,0,1.6),.01) for x in (-.62,.62)]; caixa(1.2,.04,.8,v,(-1.23,.0,1.6),.01); caixa(1.2,.04,.8,v,(1.23,.0,1.6),.01)
        for i in range(3):   # batons
            for j in range(2):
                x,y=-1.6+i*.38,-.75+j*.42 if j<2 else 0; c=['#B3202C','#D4596B','#8E2F3C','#E08A7A','#C2334A','#A34E4E'][i*2+j]; cil(.13,.55,n,(x,y,1.62)); cil(.115,.22,o,(x,y,2.16)); torno([(0,0),(.09,0),(.09,.2),(.07,.32),(0,.38)],liso(c,.35),(x,y,2.38))
        for k in range(8):   # pincéis
            a=k*.8; x,y=.25*math.cos(a)*(.4+.6*(k%2)),.55+.4*math.sin(a)*(.4+.6*(k%2)); h=2.0+.25*(k%3); L=(random.uniform(-.1,.1),random.uniform(-.1,.1),0)
            with grupo((x,y,1.64),rx=L[0],ry=L[1]): cil(.055,h,n if k%3 else liso('#F8FAFC',.3),r2=.075); cil(.085,.3,o,(0,0,h)); r=.17 if k%2 else .11; torno([(0,h+.28),(.08,h+.3),(r,h+.55),(r*.92,h+.75),(r*.5,h+.88),(0,h+.92)],tecido(['#F1D4CE','#2B2118','#D9B8AE'][k%3],70,.3,.8))
        for x,y,c in [(1.0,-.7,'#C2334A'),(1.45,-.7,'#E9B8A8'),(1.0,-.28,'#1E2F52'),(1.45,-.28,'#D9A441')]: torno([(0,0),(.15,0),(.18,.05),(.18,.3),(.1,.38),(0,.38)],liso(c,.15,coat=1),(x,y,1.62)); cil(.085,.42,n,(x,y,1.99))
        cil(.36,.32,liso('#F6E3DC',.35),(1.23,.55,1.62),.06); cil(.38,.16,o,(1.23,.55,1.92),.04)

@cena('pedra', dire=(0,-1,.55))
def cabos():
    s = liso('#1B2B4D',.6); co=[('#F8FAFC',-1.2),('#0F172A',-.4),('#059669',.4),('#94A3B8',1.2)]
    with grupo((-.1,0,0),-.3):
        caixa(3.7,1.05,.24,s,(0,0,0),.12,6)
        for c,x in co:
            for k in (-.2,.2): caixa(.16,.98,.36,s,(x+k,0,.18),.075,5)
            m = liso(c,.45); tubo([(x*2.1,3.4,.09),(x*1.7,2.3,.09),(x*1.15,1.3,.12),(x,.5,.36),(x,-.5,.36),(x*1.03,-.95,.2)],.085,m,suave=True)
            with grupo((x*1.03,-1.0,.2),0,rx=.18): caixa(.34,.55,.2,liso(c,.35),(0,-.3,-.1),.075,5); parede_fina(caixa(.24,.3,.1,aco(.2),(0,-.68,-.05),.045,5),.02)
    with grupo((2.3,-1.25,0),.4):   # cabo enrolado com tira
        m=liso('#F8FAFC',.45); R=.72; P=[((R+.05*math.sin(t*1.7)+.015*(t/6.28))*math.cos(t),(R*.72+.05*math.cos(t*1.3))*math.sin(t),.09+.07*(t/6.28)%0.3+.0) for t in np.linspace(0,2*PI*4,200)]; tubo(P,.075,m); caixa(.42,.36,.52,liso('#059669',.85,sheen=.5),(R,0,-.0),.06,4)

@cena('pedra')
def mesa():
    w = madeira('#DDB988','#C49A64',1.2,'x'); az = liso('#1B2B4D',.5); o=liso('#D9A441',.25,metal=1)
    with grupo((-.1,.35,0),-.34):
        caixa(4.2,2.2,.14,w,(0,0,0),.04); [caixa(4.2,.13,h,w,(0,y,0),.04) for y,h in ((1.04,1.5),(-1.04,.7))]; [caixa(.13,2.2,h,w,(x,0,0),.04) for x,h in ((-2.04,1.1),(2.04,1.1),(-.55,1.0),(.75,1.0))]; caixa(1.2,.11,1.0,w,(.1,.05,0),.03)
        for k in range(9):   # canetas e lápis
            x,y=-1.75+(k%3)*.42,-.3+(k//3)*.42; c=['#0F172A','#059669','#D97706','#F8FAFC','#1E2F52','#C24D3E','#94A3B8','#E3B341','#0F172A'][k]; h=2.0+.12*(k%4)
            with grupo((x,y,.14),rx=random.uniform(-.09,.12),ry=random.uniform(-.1,.1)):
                if k%2: cil(.085,h,liso(c,.35),b=.02,seg=6); torno([(.085,h),(.03,h+.22),(0,h+.26)],liso('#E8CFA6',.7)); 
                else: cil(.09,h,liso(c,.3,coat=.3)); cil(.095,.55,liso(c,.3,coat=.3),(0,0,h-.02),.03); caixa(.05,.05,.5,o,(0,-.11,h+.0),.02)
        caixa(.12,1.05,2.1,aco(.25),(.1,.6,.15),.03) if 0 else None
        with grupo((.12,.62,.2),rx=-.12): caixa(1.05,.11,2.1,liso('#0F172A',.2,coat=.6),(0,0,0),.05,5); caixa(.95,.02,1.95,liso('#1E3A5F',.1,coat=1),(0,-.06,.08),.008)
        for i,c in enumerate(['#F6D56A','#8FD3B6','#F4A9A0']): caixa(.95,.95,.16,liso(c,.8),(1.38,-.38,.14+i*.165),.012,rot=(0,0,.05*(i-1)))
        for i in range(5): tubo([(-.3+i*.2,-.75,.18),(-.3+i*.2,-.4,.18),(-.2+i*.2,-.4,.18),(-.2+i*.2,-.68,.18),(-.26+i*.2,-.68,.18),(-.26+i*.2,-.46,.18)],.014,aco(.15),canto=.04)
        for i,(c,h) in enumerate([('#1E2F52',1.7),('#D97706',1.55),('#E2E8F0',1.65)]): caixa(.2,1.1,h,liso(c,.65),(1.05+i*.24,.42,.14),.03)
    caneca(liso('#F8FAFC',.25,coat=.4),(2.55,-1.05,0),-.5,.45,1.0)

@cena()
def cestoorg():
    def cesto(x,y,R,H,n,rz,c1,c2,corte):
        a,b=tecido(c1,34,.6,.2),tecido(c2,34,.6,.2); r=H/n/1.72
        with grupo((x,y,0),rz):
            for k in range(n): z=r+k*H/n; q=R*(.9+.13*math.sin(min(1,k/n*1.25)*PI/2)); tubo([((q+.018*math.sin(t*26+k))*math.cos(t),(q+.018*math.sin(t*26+k))*math.sin(t),z+.012*math.sin(t*3+k)) for t in np.linspace(0,2*PI,181)[:-1]],r*1.05,b if k<corte else a,fecha=True)
            torno([(0,.08),(R*.93,.08)],a)
            for s in (-1,1): tubo([(s*R*1.0,-.42,H*.84),(s*R*1.14,-.38,H*1.1),(s*R*1.16,.0,H*1.2),(s*R*1.14,.38,H*1.1),(s*R*1.0,.42,H*.84)],r*.95,a,suave=True)
    cesto(-1.05,.55,1.65,2.5,15,.4,'#EFE7D9','#1E2F52',6); cesto(1.6,-.6,1.08,1.45,9,-.3,'#EFE7D9','#EFE7D9',0)
    # manta saindo do cesto grande
    m=tecido('#9DB2C9',18,.7,.4); macio(sup(lambda u,v: (-1.05+(u-.5)*2.2*(1-.25*v),(.55-1.0+.15*math.sin(u*7))-(1.02+.05*math.sin(u*9))*_sm(.42,.6,v)-.14*_sm(.6,1,v),2.45+.5*math.sin(min(1,v/.5)*PI)*(1-.3*abs(2*u-1))-_sm(.5,1,v)*1.55+.05*math.sin(u*11)),60,60,m,esp=.09),.12,.7,1)
    macio(esfera(1.25,tecido('#F3F0EA',18,.7,.4),(-1.05,.75,2.2),(1.05,.9,.55)),.2,.8,2)
    for x,y,z,c in [(1.3,-.75,1.1,'#D97706'),(1.95,-.7,1.12,'#059669'),(1.6,-.15,1.15,'#1E2F52'),(1.62,-.85,1.45,'#F3F0EA')]: caixa(.62,.62,.62,liso(c,.6),(x,y,z),.07,4,(random.uniform(-.3,.3),random.uniform(-.3,.3),random.random()))
from pecas import _sm

@cena(None, dire=(0,-1,.22), quadro=(.1,0,2.75,8.2))
def mop():
    f=caixa(60,34,1,liso('#DDE4EB',.18,coat=.4),(0,-13,-1),.05); f['fixo']=1
    for x in range(-14,15): caixa(.05,34,.012,liso('#C3CED9',.6),(x*2.2+.6,-13,-.004),.004)['fixo']=1
    for y in range(-10,3): caixa(60,.05,.012,liso('#C3CED9',.6),(0,y*2.2+.4,-.004),.004)['fixo']=1
    w=caixa(60,.3,30,liso(PAREDE,.85),(0,4.2,-.5),.02); w['fixo']=1; r=caixa(60,.2,1.0,PL(),(0,4.0,0),.04); r['fixo']=1
    b = liso('#F4F7FA',.35); az = liso('#1B2B4D',.42); a = aco(.2)
    with grupo((.95,.6,0),-.32):
        o=parede_fina(abre(caixa(4.0,2.4,2.3,b,(0,0,0),.5,8),2.24),.09); tubo([(-1.9,-1.05,2.28),(1.9,-1.05,2.28),(1.9,1.05,2.28),(-1.9,1.05,2.28)],.09,az,canto=.45,fecha=True); caixa(3.7,2.1,.05,vidro('#CFE6F5',.02,1.33),(0,0,1.5),.4) if 0 else None
        torno([(0,1.75),(1.75,1.75)],liso('#BFDDF0',.05,coat=1),(-.0,0,0)) if 0 else None
        with grupo((.95,0,1.75)): pote(.92,.85,.05,a,b=.15); [caixa(.09,.05,.62,liso('#0F172A',.7),(.9*math.cos(t),.9*math.sin(t),.14),.02,rot=(0,0,t+PI/2)) for t in np.linspace(0,2*PI,19)[:-1]]
        tubo([(-1.95,0,2.0),(-2.1,0,3.1),(-1.6,0,3.85),(1.6,0,3.85),(2.1,0,3.1),(1.95,0,2.0)],.07,az,canto=.5) if 0 else None
        texto('spin',.4,az,(-1.0,-1.22,1.2)) if 0 else None
    with grupo((-2.1,-.75,0),0,rx=-.13,ry=.12):
        T=[]; bm=canudo(6); 
        for k in range(900): t=random.random()*2*PI; q=1.25*random.random()**.55; T.append(Matrix.Translation((q*math.cos(t),q*math.sin(t),.13+.1*(1-q/1.25)))@Euler((random.gauss(PI/2,.25),0,t+PI/2+random.gauss(0,.4))).to_matrix().to_4x4()@Matrix.Diagonal((.04,.04,.3,1)))
        espalha(bm,T,tecido('#F6F8FA',30,.6,.5)); torno([(0,.2),(.75,.2),(.72,.36),(.3,.46),(.2,.6),(0,.6)],az); cil(.14,.5,az,(0,0,.5)); cil(.09,9.5,a,(0,0,.9)); cil(.13,.6,az,(0,0,3.6),.04)

def parede_azulejo(cor, w=14, h=14, t=1.55): return azulejos(w,h,t,cor,y=.0,z0=-3)
@cena(None, quadro=(.05,0,2.55,6.6), dire=(.28,-1,.2), larga=dict(quadro=(.05,-.6,1.95,5.1)))
def prateleira():
    parede_azulejo('#D5E1EC'); p=liso('#141B2B',.42,metal=.45); W,F,A=2.15,1.5,.55
    with grupo((0,-.04,1.75)):
        caixa(W*2,.07,.62,p,(0,-.05,.05),.03)
        for i in range(8): tubo([(-W+.04,-.2-i*.18,0),(W-.04,-.2-i*.18,0)],.034,p)
        for x in (-W,W): tubo([(x,-.05,0),(x,-F,0)],.05,p)
        tubo([(-W,-F,0),(W,-F,0)],.05,p); tubo([(-W,-.05,A),(-W,-F,A),(W,-F,A),(W,-.05,A)],.05,p,canto=.25)
        for x in (-W,-W*.36,W*.36,W): tubo([(x,-F,0),(x,-F,A)],.034,p)
        frasco(.52,1.75,'#1B2B4D',(-1.35,-.78,.04),'XAMPU',.12,rcor='#FFFFFF'); frasco(.48,1.5,'#EDEFF2',(-.12,-.82,.04),'CONDICIONADOR',.1,'rosca',tcor='#1B2B4D',rcor='#1B2B4D',txt='#FFFFFF')
        cil(.44,.55,PL('#F6F3EC',.35),(1.12,-.78,.04),.05); cil(.46,.12,madeira(),(1.12,-.78,.58),.04); caixa(.66,.42,.22,liso('#E9C2B4',.5,sss=.2),(1.12,-.78,.7),.1,6,(0,0,.3))
        for x in (-1.5,-.5,.5,1.5): tubo([(x,-F,-.03),(x,-F,-.24),(x,-F-.08,-.36),(x,-F-.2,-.3),(x,-F-.22,-.2)],.032,p,suave=True)
        m=tecido('#F7F9FB',16,.8,.5); sup(lambda u,v: (-1.0+(u-.5)*(1.15+.15*v),-F-.12+.09*math.sin(u*PI*5)*(.35+.65*v),-.22-v*2.3+.03*math.sin(u*6)),60,50,m,esp=.07)
        b=esfera(.52,tecido('#9DB2C9',20,1,.6),(1.5,-F-.15,-1.15)); s=b.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2; t=bpy.data.textures.new('v','VORONOI'); t.noise_scale=.16; d=b.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=.22; tubo([(1.5,-F-.15,-.7),(1.42,-F-.2,-.45),(1.5,-F-.21,-.3),(1.58,-F-.2,-.45),(1.5,-F-.15,-.7)],.022,liso('#F8FAFC',.9),suave=True)

@cena(None, quadro=(.05,0,2.6,6.6), dire=(.28,-1,.2))
def dispenser():
    parede_azulejo('#E3E8EE'); b=PL('#F9FAFC',.28); a=aco(.16)
    with grupo((0,-.04,1.15)):
        caixa(4.7,.16,3.45,b,(0,-.08,0),.07,5); caixa(4.7,1.15,1.05,b,(0,-.65,.1),.3,8); caixa(4.5,1.17,.05,a,(0,-.65,1.17),.02)
        for t,c,x in [('XAMPU','#D9A441',-1.52),('CONDICIONADOR','#7FB59A',0),('SABONETE','#8FAED6',1.52)]:
            parede_fina(caixa(1.38,.98,2.05,vidro('#F8FCFD'),(x,-.66,1.22),.22,7),.05); caixa(1.24,.84,1.4,liso(c,.12,coat=.6,sss=.1),(x,-.66,1.29),.17,6); caixa(1.45,1.05,.18,b,(x,-.66,3.25),.08,5)
            caixa(.98,.02,.4,liso('#FFFFFF',.6),(x,-1.165,1.75),.008); texto(t,.19,liso(AZUL,.6),(x,-1.182,1.95),ext=.003,larg=.82)
            cil(.35,.08,a,(x,-1.2,.66),.03,rot=(PI/2,0,0)); cil(.26,.13,b,(x,-1.22,.66),.05,rot=(PI/2,0,0)); sup(lambda u,v: (x+.105*math.sin(PI*v)*math.sin(PI*v/2)**1.5*math.cos(2*PI*u),-1.352-.012*math.sin(2*PI*u),.66+.12*math.cos(PI*v)),24,24,liso(c,.3),fu=True)
            cil(.15,.2,liso('#0F172A',.45),(x,-.95,-.06),.03); cil(.08,.16,liso('#0F172A',.45),(x,-.95,-.2),.02)
        with grupo((0,0,-1.1)): pass

@cena(None, quadro=(.05,0,2.65,7.0), dire=(.22,-1,.12))
def ganchos():
    w=caixa(30,.3,30,liso('#D9E3EE',.85,bump=.05,esc=12),(0,.15,-10),.02); w['fixo']=1; [caixa(30,.1,.1,liso('#EEF3F8',.5),(0,-.05,z),.03) if 0 else None for z in (5,)]
    b=PL('#F9FAFC',.3); a=aco(.17); o=liso('#D9A441',.25,metal=1)
    def gancho(x,z,m):
        with grupo((x,-.02,z)): caixa(.72,.09,.72,m,(0,-.04,-.36),.04,5); tubo([(0,-.08,.12),(0,-.42,.02),(0,-.52,-.22),(0,-.42,-.42),(0,-.24,-.4)],.075,m,suave=True); esfera(.1,m,(0,-.24,-.4)); esfera(.11,m,(0,-.12,.12))
    for x,m in [(-2.2,a),(-.72,a),(.76,a),(2.24,a)]: gancho(x,4.75,m)
    # toalha
    t=tecido('#F7F9FB',14,.9,.6); 
    def tl(u,v): k=.16+.84*_sm(0,.32,v); return (-2.2+(u-.5)*1.75*k,-.5+.16*math.sin(u*PI*6+.4)*(.4+.6*v)*k-.05*(1-v),4.42-v*3.9+.25*abs(2*u-1)*(1-_sm(0,.3,v))*-1)
    for a0,a1,m0 in [(0,.83,t),(.83,.89,tecido('#1E2F52',14,.9,.4)),(.89,1,t)]: sup(lambda u,v: tl(u,a0+(a1-a0)*v),90,max(3,int(80*(a1-a0))),m0,esp=.09)
    # bolsa de pano, chaves e escova
    m=tecido('#1E2F52',22,.6,.3); macio(sup(lambda u,v: (-.72+(u-.5)*(1.25+.1*v),-.36-.3*math.sin(PI*u)*math.sin(PI*min(1,v*.9+.12))**.7*(1),3.35-v*1.9),30,30,m,esp=.05),.05,.6,1); macio(sup(lambda u,v: (-.72+(u-.5)*(1.25+.1*v),-.22+.08*math.sin(PI*u),3.35-v*1.9),30,30,m,esp=.05),.03,.6,1); [tubo([(-.72+s*.38,y,3.3),(-.72+s*.3,y,3.95),(-.72,-.42,4.33)],.05,m,suave=True) for s in (-1,1) for y in (-.58,-.25)]
    tubo([(.76+.17*math.cos(t),-.4,4.18+.17*math.sin(t)) for t in np.linspace(0,2*PI,25)[:-1]],.025,o,fecha=True)
    for k,(r,c) in enumerate([(.2,o),(-.1,a),(-.36,o)]):
        with grupo((.76,-.36-.075*k,4.02),ry=r): torno([(0,-.03),(.2,-.03),(.2,.03),(0,.03)],c,(0,0,-.22),rot=(PI/2,0,0)); caixa(.1,.05,.75,c,(0,0,-1.1),.02); [caixa(.12,.05,.08,c,(.09,0,-1.05+k*.17),.01) for k in range(2)]
    cil(.13,.5,liso('#059669',.45),(.76,-.45,2.45),.06); tubo([(.76,-.42,4.02),(.8,-.44,3.4),(.76,-.45,2.95)],.02,liso('#0F172A',.7),suave=True)
    w=madeira('#D6B081','#BC9160',1.4,'z'); caixa(.26,.16,2.4,w,(2.24,-.42,1.95),.08,5); tubo([(2.24,-.42,4.2),(2.24,-.42,4.34)],.03,o); caixa(.85,.28,1.25,w,(2.24,-.42,.85),.13,6)
    bm=canudo(6); espalha(bm,[Matrix.Translation((2.24+(i-6)*.058,-.62,.95+j*.075))@Matrix.Rotation(PI/2,4,'X')@Matrix.Diagonal((.012,.012,.14,1)) for i in range(13) for j in range(15)],liso('#F3EAD8',.8))

@cena()
def lixeira():
    a=aco(.24,escov=.05,eixo='r'); p=liso('#0F172A',.45); 
    with grupo((-.35,.3,0),.35):
        cil(1.24,.16,p,b=.05); torno([(1.2,.14),(1.22,.18),(1.22,3.5),(1.2,3.56)],a,seg=128); torno([(1.24,3.5),(1.27,3.53),(1.27,3.66),(1.22,3.7),(1.12,3.7),(1.12,3.4)],p); torno([(1.14,3.62),(1.18,3.72),(1.2,3.72),(1.16,3.55),(1.12,3.0)],liso('#F8FAFC',.5))
        with grupo((0,1.24,3.7),0,rx=.62): torno([(0,.36),(.5,.33),(.95,.2),(1.2,.05),(1.27,0),(1.24,-.04),(1.1,.03),(0,.26)],a,(0,-1.24,0),128); caixa(.5,.2,.14,p,(0,.05,-.05),.04)
        caixa(.9,.5,.09,p,(0,-1.42,.12),.04,5); caixa(.75,.34,.02,liso('#334155',.8),(0,-1.45,.21),.008)
    planta((1.85,.15,0),.55,1.05,'#F8FAFC',20,1.45); caixa(1.4,.9,.32,tecido('#F7F9FB',16,.7,.4),(1.5,-1.35,0),.14,6,(0,0,-.2)); caixa(1.35,.86,.3,tecido('#9DB2C9',16,.7,.4),(1.5,-1.35,.32),.13,6,(0,0,-.14))

@cena()
def cesto():
    t=tecido('#ECE7DD',18,.7,.3); az=tecido('#1E2F52',18,.6,.3); W,D,H=3.3,2.5,3.7
    with grupo((-.1,.35,0),-.36):
        def cp(u,v,g=0): a=2*PI*u; c,s=math.cos(a),math.sin(a); k=1+.06*v+.02*math.sin(3*a+v*5); return ((W/2+g)*math.copysign(abs(c)**.55,c)*k,(D/2+g)*math.copysign(abs(s)**.55,s)*k,v*H)
        macio(sup(lambda u,v: cp(u,v),120,40,t,esp=.08,fu=True),.05,1.0,1); sup(lambda u,v: cp(u,v*.28,.045),120,14,az,esp=.05,fu=True); tubo([cp(u,1,.02) for u in np.linspace(0,1,121)[:-1]],.085,az,fecha=True); torno([(0,.05),(1.2,.05)],t)
        for s in (-1,1): tubo([(s*(W/2*1.07),-.45,H*.86),(s*(W/2*1.07+.32),-.4,H*.72),(s*(W/2*1.07+.32),.4,H*.72),(s*(W/2*1.07),.45,H*.86)],.085,az,canto=.2)
        def pano(c,x,y,z,rx,rz,esc): macio(esfera(1.0,tecido(c,18,.7,.4),(x,y,z),esc,(rx,0,rz)),.42,.55,2)
        pano('#F3F6F9',-.65,.15,H-.05,.2,.3,(1.0,.95,.5)); pano('#9DB2C9',.7,.1,H+.02,-.1,1.1,(1.0,.9,.48)); pano('#D9A441',.05,-.45,H+.05,.3,.2,(.85,.6,.4)); pano('#5C7F74',-.1,.6,H+.12,0,.5,(.8,.6,.42))
        # manga caindo para fora
        macio(sup(lambda u,v: (.75+(u-.5)*.75,-D/2*1.06-.12-.12*math.sin(PI*u)-.03*math.sin(v*9),H+.12-v*1.5-.1*math.sin(u*5)),24,30,tecido('#9DB2C9',18,.7,.4),esp=.07),.09,.5,1)
