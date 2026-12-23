# Organizadores e utilidades: segunda leva da linha por cômodo.
from pecas4 import *
f_ = lambda: aco(.22,'#D3D9E1')
@c4('tampas-de-panela', ocupa=.9)
def _():
    caixa(4.2,1.3,.08,pl('#1F2937'),(0,.4,0),.03); [tubo([(x,-.15,.08),(x,-.05,1.35),(x,.85,1.35),(x,.95,.08)],.045,liso('#1F2937',.4),canto=.25) for x in np.linspace(-1.95,1.95,6)]
    for i,(r,c) in enumerate(((1.25,'#1B2B4D'),(1.12,None),(1.0,'#C8324B'),(.9,None),(.78,'#0B7A5B'))):
        with grupo((-1.55+i*.78,.4,r+.1),0,ry=PI/2-.16):
            m=f_() if not c else pl(c); torno([(0,.26),(r*.5,.2),(r*.9,.05),(r,.0),(r,-.04),(r*.9,.0),(r*.5,.15),(0,.21)],m); aro(r,.045,f_()); cil(.07,.22,f_(),(0,0,.24)); disco(.2,.12,'#111827',(0,0,.42),b=.05)
@c4('organizador-embaixo-da-pia', ocupa=.9)
def _():
    m=pl('#F8FAFC'); [cil(.075,2.7,f_(),(x,y,0)) for x in (-2.0,2.0) for y in (-.2,1.4)]
    for z in (.45,1.9): [caixa(4.15 ,.36,.09,m,(0,-.1+j*.42,z),.03) for j in range(4)]; [caixa(.16,1.75,.14,pl('#94A3B8'),(x,.6,z-.03),.04) for x in (-2.0,2.0)]
    borrifador((-1.35,.45,.54),.2,.62); frasco_limpeza((-.3,.55,.54),-.1,.42); frasco_limpeza((.45,.55,.54),.1,.42,tampa='#1E63B0',rcor='#1E63B0'); rolo_pano((1.35,.6,.54),r=.38,h=1.1); [caixa(.7,.45,.22,liso(c,.9,bump=.6,esc=30),(-1.3,.3,2.0+i*.23),.05) for i,c in enumerate((Y,'#7CC252'))]; pote(.55,.75,.05,pl('#7CC4EA'),(0,.5,1.99),r2=.62); balde=pote(.5,.8,.05,pl(R),(1.25,.5,1.99),r2=.6)
@c4('prato-giratorio-organizador', dire=(0,-1,.45), ocupa=.88)
def _():
    w=madeira('#D8B083','#BE9263',.8); cil(.9,.16,pl('#1F2937'),(0,.3,0)); cil(2.1,.16,w,(0,.3,.16),.05); aro(2.05,.07,w,(0,.3,.4),n=90)
    frasco(.36,1.7,'#5C6B2A',(-.9,.8,.32),'AZEITE',tampa='x',mt=vidro('#A9B65A',.0,1.2)); frasco(.33,1.5,'#5A2316',(.0,1.15,.32),'MOLHO',tampa='x'); [cil(.3,.75,vidro('#F4FBFF',0,1.15),(x,y,.32)) and cil(.27,.55,liso(c,.8,bump=.6,esc=30),(x,y,.34)) and cil(.31,.16,pl('#1B2B4D'),(x,y,1.07)) for x,y,c in ((.95,.75,'#C2611F'),(1.2,-.1,'#3F7A3B'),(.55,-.75,'#7A2A1E'),(-.3,-.9,'#E3B341'),(-1.15,-.35,'#EDE8DF'))]; cil(.3,.85,liso('#F8FAFC',.3,coat=.4),(.1,.15,.32)); cil(.29,.1,f_(),(.1,.15,1.17))
@c4('varal-de-chao', 'pedra', ocupa=.92, dire=(-.3,-1,.3))
def _():
    m=pl('#F8FAFC'); a=f_()
    for y in (-1.5,1.5): tubo([(-1.6,y,0),(1.5,y,3.2)],.075,m); tubo([(1.6,y,0),(-1.5,y,3.2)],.075,m)
    [tubo([(x,-1.5,z),(x,1.5,z)],.075,m) for x,z in ((-1.6,.05),(1.6,.05),(0,1.62))]; [tubo([(-1.5,y,3.2),(1.5,y,3.2)],.07,m) for y in (-1.5,1.5)]
    for s in (-1,1): [tubo([(s*1.5,y,3.2),(s*3.0,y,3.75)],.07,m) for y in (-1.5,1.5)]; tubo([(s*3.0,-1.5,3.75),(s*3.0,1.5,3.75)],.07,m); [tubo([(s*(1.5+k*.375),-1.5,3.2+k*.137),(s*(1.5+k*.375),1.5,3.2+k*.137)],.03,a) for k in (1,2,3)]
    [tubo([(x,-1.5,3.2),(x,1.5,3.2)],.03,a) for x in np.linspace(-1.5,1.5,9)]
    def pano(x,z,c,y,L,w):
        t=tecido(c); sup(lambda u,v:(x+.09*math.cos(PI*v)+.05*math.sin(u*9)*abs(2*v-1),y+(u-.5)*w,z+.05-L*abs(2*v-1)**1.0+.05*math.sin(PI*v)),30,40,t,esp=.035)
    pano(-1.12,3.2,'#7CC4EA',-.5,1.5,1.5); pano(-.37,3.2,'#F8FAFC',.2,1.8,2.0); pano(.37,3.2,'#F2B8A0',-.4,1.4,1.7); pano(1.12,3.2,'#CFE8D8',.1,1.7,1.9); pano(2.62,3.61,'#F6D56A',-.3,1.0,1.2); pano(-2.62,3.61,'#1B2B4D',.0,1.1,1.5)
@c4('bolsas-organizadoras-de-mala', dire=(0,-1,.62), ocupa=.9)
def _():
    def bol(w,d,h,c,loc,rz=0):
        t=tecido(c,40,.5,.3)
        with grupo(loc,rz): macio(caixa(w,d,h,t,(0,0,0),.16,7),.05,.7,1); macio(caixa(w*.78,d*.72,.03,liso('#E9EEF4',.9,bump=.8,esc=60),(0,.03,h),.01),.02,.6,1); tubo([(x,y,h*.8) for x,y in redondo(w+.02,d+.02,.2)],.03,liso('#0F172A',.5),fecha=True); tubo([(-.3,-d/2,h*.45),(-.28,-d/2-.28,h*.5),(.28,-d/2-.28,h*.5),(.3,-d/2,h*.45)],.06,t,canto=.12)
    bol(3.0,2.2,.7,'#1F3A63',(-.8,.6,0)); bol(2.6,1.9,.6,'#3F6E9A',(-.75,.65,.72)); bol(2.0,1.5,.5,'#7CA6C9',(-.7,.7,1.34)); bol(1.7,1.3,.5,'#D08A5E',(1.75,-.1,0),-.15); bol(1.4,.9,.4,'#E3B98F',(1.7,-.05,.52),-.05); rolinho(.24,1.2,'#F8FAFC',(-.6,-1.35,.24),(0,PI/2,.15)) 
@c4('porta-detergente', 'pedra', ocupa=.88)
def _():
    a=f_(); caixa(3.0,1.3,.12,pl('#1F2937'),(-.1,.4,0),.05); 
    for z in (.35,1.0): tubo([(x-.1,y+.4,z) for x,y in redondo(2.9,1.2,.25)],.05,a,fecha=True)
    [tubo([(x-.1,y+.4,.08),(x-.1,y+.4,1.0)],.04,a) for x in (-1.4,-.5,.5,1.4) for y in (-.6,.6)]
    frasco(.42,1.9,'#0B9A6D',(-1.0,.4,.13),'DETERGENTE',tampa='bomba'); caixa(.85,.35,1.15,liso(Y,.95,bump=.7,esc=26),(.05,.35,.13),.07); caixa(.85,.1,1.15,liso('#2F7D4F',.98,bump=1,esc=50),(.05,.57,.13),.04)
    with grupo((.95,.4,.13),.2,rx=.0): cil(.09,1.7,pl('#F8FAFC'),(0,0,.1)); cil(.3,.3,pl('#1E9BD7'),(0,0,1.75),.08); cil(.27,.28,liso('#F8FAFC',.95,bump=1,esc=50),(0,0,2.03),.03)
    prato(liso('#F8FAFC',.25,coat=.5),(1.75,-.8,0),r=.8); [esfera(r,vidro('#FBFEFF',0,1.12),(x,y,r),seg=24) for x,y,r in ((-.6,-1.0,.16),(-.25,-1.15,.1),(-1.0,-.95,.09))]
