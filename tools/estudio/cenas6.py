# Mais vendidos: beleza e ferramentas
from pecas2 import *

@cena('pedra', ocupa=.9)
def oleo():
    frasco_oleo((-.55,.25,0),-.12,1.2); escova((1.35,-.35,0),.55,.95); torno([(0,0),(.5,0),(.62,.05),(.6,.16),(.45,.12),(0,.09)],liso('#F8FAFC',.25,coat=.4),(-1.75,-.9,0)); torno([(0,.1),(.46,.11),(.5,.13),(0,.135)],liso('#E5A02B',.06,coat=1),(-1.75,-.9,0)); planta((1.7,1.35,0),.45,.8,'#F8FAFC',14,1.05)
CENAS['elseve-oleo-extraordinario'] = CENAS.pop('oleo')

@cena('pedra', ocupa=.9)
def banho():
    azulejos(24,12,1.25,'#CFE0EE',2.6); frasco_banho((-.65,.1,0),-.16,1.18); dobrada(2.0,1.5,.95,'#F8FAFC',(1.35,.75,0),-.1,3); dobrada(1.9,1.4,.34,'#9DB2C9',(1.33,.72,.95),.04,1)
    with grupo((.95,-.75,0),.3): macio(esfera(.5,liso('#F2C9B8',.9,bump=1,esc=7),(0,0,.36),(1.25,.85,.72)),.06,.25,1)
    for k in range(26): x,y = random.uniform(-2.2,2.4),random.uniform(-1.75,-.95); r = random.uniform(.03,.085); esfera(r,vidro('#F4FBFF',0,1.33),(x,y,.002),(1,1,.55),seg=20)
CENAS['dove-oleo-de-banho'] = CENAS.pop('banho')

@cena('pedra', ocupa=.9)
def balsamo():
    bisnaga((-.6,.3,0),-.1,1.15); creme((.95,-.75,.0),.3,1.0); planta((1.65,1.1,0),.48,.85,'#CFE0D8',16,1.15)
    for x,y,r in [(-1.7,-.75,.4),(-1.45,-.95,1.7)]: folha(liso('#4E8A57',.45),(x,y,.05),(.12,0,r),1.1,.24,.25)
CENAS['cicaplast-baume-b5'] = CENAS.pop('balsamo')

@cena(None, '#BFE0F2', dire=(0,-1,.34), ocupa=.84)
def protetor():
    g = sup(lambda u,v: ((u-.5)*46,(v-.42)*30,.07*math.sin(u*70+3*math.sin(v*9))*math.sin(v*34)-.03),240,150,areia()); g['fixo'] = 1
    bisnaga((-.65,.25,-.04),-.14,1.22,'#F9A826','#F8FAFC',('PROTETOR','FPS 70'),'#1B2B4D','#FFFFFF'); oculos((1.0,-.95,-.03),.32,.98); rolinho(.52,2.3,'#F8FAFC',(1.35,.95,.48),(0,PI/2,.2)); rolinho(.4,2.0,'#3E8FC4',(1.25,.35,.36),(0,PI/2,.28)) if 0 else None
    with grupo((-1.75,-.95,.02),.5,rx=.25): P=[]; [P.extend([(.42*math.cos(a),.42*math.sin(a)),(.17*math.cos(a+PI/5),.17*math.sin(a+PI/5))]) for a in [PI/2+k*2*PI/5 for k in range(5)]]; o=extruda(P,.14,liso('#E8785A',.8,bump=.6,esc=22),(0,0,.06),(-PI/2,0,0),b=.05)
CENAS['nivea-sun-fps70'] = CENAS.pop('protetor')

@cena('pedra', ocupa=.9)
def locao():
    frasco_locao((-.6,.2,0),-.12,1.05); dobrada(2.1,1.6,1.25,'#CFE0D8',(1.5,.85,0),-.12,4); creme((1.0,-.9,0),1.2,.85); planta((1.5,.85,1.25),.36,.6,'#F8FAFC',14,.85)
CENAS['cerave-locao'] = CENAS.pop('locao')

@cena(ocupa=.9)
def fita():
    rolo_fita((-1.0,.15,1.02),(PI/2,0,-.42),1.0); rolo_fita((1.15,-.65,.29),(0,0,.3),.98,'#1B2B4D')
    quadrinho(1.75,2.15,(1.0,1.35,0),-.1,-.13)
    m = liso('#C2282E',.35,coat=.4); sup(lambda u,v: (-1.55-.0*v+1.9*(v-.15) if 0 else -.62+1.5*v*math.cos(-.42),-.62-.12*v+1.5*v*math.sin(-.42),.03+(.0 if v>.12 else .0)),2,2,m) if 0 else None
    for k,(x,y,r) in enumerate([(-1.75,-1.05,.35),(-.75,-1.4,.1)]): caixa(.75,.5,.03,liso('#C2282E',.35,coat=.4),(x,y,0),.01,rot=(0,0,r))
CENAS['fita-scotch-fixa-forte'] = CENAS.pop('fita')

@cena(dire=(0,-1,.72), ocupa=.94)
def maleta():
    c = liso('#1B2B4D',.45,coat=.1); f = liso('#10182B',.85); W,D = 5.2,3.3
    with grupo((0,-.3,0),-.16):
        caixa(W,D,.62,c,(0,0,0),.16,6); caixa(W-.3,D-.3,.1,f,(0,0,.54),.05); [placa(.6,.32,.1,.06,liso('#D97706',.4),(x,-D/2-.04,.42),b=.02) for x in (-1.5,1.5)]; tubo([(-.7,-D/2-.02,.36),(-.7,-D/2-.42,.36),(.7,-D/2-.42,.36),(.7,-D/2-.02,.36)],.1,liso('#0F172A',.5),canto=.18)
        # soquetes, em duas fileiras, e a catraca
        for i in range(9): r = .13+.014*i; soquete((-2.2+i*.42,1.15,.62),r,.3); soquete((-2.2+i*.42,.62,.62),r*.82,.24)
        with grupo((1.98,.45,.78),0): tubo([(0,-1.0,0),(0,.6,0)],.075,aco(.18)); cil(.24,.2,aco(.18),(0,.75,-.1),.04); tubo([(0,-1.25,0),(0,-.55,0)],.13,liso('#0B7A5B',.4,coat=.3))
        alicate((-1.95,-.35,.64),.12,.86); alicate((-1.05,-.3,.64),-.06,.86,'#0B7A5B')
        for i in range(4): chave_boca((-.35+i*.36,-1.25,.7),0,1.3+.09*i,.92)
        caixa(1.1,.45,.16,liso('#24324F',.6),(.35,.0,.62),.03) if 0 else None
        with grupo((0,D/2+.02,.56),0,rx=1.18):   # tampa aberta, com as chaves de fenda presas
            caixa(W,D,.5,c,(0,D/2,-.44),.16,6); caixa(W-.3,D-.3,.08,f,(0,D/2,.02),.04)
            for i in range(7): chave_fenda((-2.05+i*.54,.75,.24),PI,1.9+.07*(i%3),['#0B7A5B','#D97706','#0B7A5B','#D97706','#0B7A5B','#D97706','#0B7A5B'][i])
            for z in (1.12,2.05): caixa(3.9,.16,.12,liso('#24324F',.6),(-.45,z,.1),.03)
            for i in range(3):
                for j in range(6): cil(.05,.24,aco(.2),(1.75+i*.24,.55+j*.38,.1),.01,seg=6)
CENAS['maleta-sparta-129'] = CENAS.pop('maleta')

@cena(dire=(0,-1,.7), quadro=(.25,.1,.35,5.7))
def extensao():
    b = PL('#F9FBFD',.35)
    with grupo((-.1,-.35,0),.42,1.12):
        caixa(4.0,.95,.46,b,(0,0,0),.13,6)
        for k in range(3): tomada(b,(-1.25+k*1.08,0,.461),1.25)
        caixa(.36,.34,.06,liso('#0B9A6D',.4,coat=.3),(1.6,0,.45),.02); tubo([(1.95,0,.22),(2.35,.0,.18),(2.75,.45,.09),(2.2,1.25,.09),(1.2,1.2,.09)],.09,b,suave=True)
    P = [((.8+.03*math.sin(t*2.3))*math.cos(t)+.75,(.62+.03*math.cos(t*1.7))*math.sin(t)+1.75,.09+.085*(t/6.28)) for t in np.linspace(0,2*PI*4.6,240)]; tubo(P,.09,b)
    with grupo((1.7,-1.0,0),-.5,1.1): caixa(.84,.6,.26,b,(0,0,0),.1); [cil(.055,.4,aco(.18),(x,-.28,z),rot=(PI/2,0,0)) for x,z in ((-.2,.14),(.2,.14),(0,.08))]
CENAS['extensao-force-line'] = CENAS.pop('extensao')

@cena(ocupa=.93)
def parafusadeira():
    w = madeira('#D9B07C','#B98750',.8); caixa(3.4,1.35,.36,w,(-.55,-.85,0),.03,rot=(0,0,.12)); furadeira((.75,.45,0),.32,1.0)
    for x,y,rx,rz in [(-1.35,-1.0,0,0),(-.75,-.75,0,0)]: parafuso((x,y,.32),(0,0,rz),.95)
    for x,y,r in [(1.15,-1.15,.5),(1.5,-1.0,2.0),(1.35,-1.45,3.6)]: parafuso((x,y,.1),(PI/2,0,r),.9)
    with grupo((-1.75,1.2,0),.25): caixa(1.9,1.2,1.15,liso('#1B2B4D',.5),(0,0,0),.12,5); caixa(1.94,1.24,.06,liso('#0F172A',.5),(0,0,.68),.02); tubo([(-.4,0,1.12),(-.4,0,1.42),(.4,0,1.42),(.4,0,1.12)],.08,liso('#0F172A',.5),canto=.12); [caixa(.24,.08,.3,liso('#D97706',.4),(x,-.62,.56),.03) for x in (-.55,.55)]
CENAS['parafusadeira-wap-12v'] = CENAS.pop('parafusadeira')
