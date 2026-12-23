# Mais vendidos, segunda leva: beleza e parte de utilidades
from pecas3 import *

@cena(ocupa=.9)
def argan_():
    with grupo((-.55,.25,0),-.12,1.25):
        torno([(0,0),(.46,0),(.5,.05),(.5,1.35),(.46,1.45),(.24,1.55),(.22,1.68),(0,1.68)],vidro('#D98A3A',.02)); torno([(0,.06),(.44,.06),(.45,1.2),(0,1.2)],liso('#C4701F',.12,coat=.6,sss=.25)); rotulo(.505,.3,.72,'ÓLEO DE',.15,'#FBF6EA','#3B2A12',1.8,'ARGAN','#0B7A5B'); bomba(.25,1.66,'#0B5F49')
    [argan((x,y,0),r,1.1) for x,y,r in ((1.0,-.75,.3),(1.6,-.45,1.4),(1.45,-1.15,-.5),(.6,-1.3,2.1))]; [folha(liso('#6E9A55',.5),(x,y,.04),(.05,0,r),.95,.2,.15) for x,y,r in ((-1.75,-.95,.6),(-1.4,-1.15,1.9),(2.0,-.95,-.6))]; dobrada(1.9,1.5,.6,'#F8FAFC',(1.6,1.15,0),-.12,2)
CENAS['lola-argan-oil'] = CENAS.pop('argan_')

@cena('pedra', ocupa=.9)
def cetaphil():
    pote_creme((-.55,.35,0),-.12,1.25,1.05,1.15,aberto=True); tampa_pote((1.95,.25,.98),(PI/2-.25,0,-.35),1.05,'#1E63B0'); creme((1.35,-1.05,0),.6,.75); planta((1.95,1.5,0),.42,.75,'#F8FAFC',15,.95)
CENAS['cetaphil-creme-hidratante'] = CENAS.pop('cetaphil')

@cena('pedra', ocupa=.9)
def sunfresh():
    bisnaga((-.65,.25,0),-.12,1.18,'#F8FAFC','#F59E0B',('PROTETOR','FPS 70'),'#1B2B4D','#F59E0B'); rodela((1.05,-.85,0),.55,rot=(0,0,.3)); rodela((1.55,.35,.62),.6,rot=(PI/2-.22,0,-.25)); laranja((1.95,-.25,0),.42); gotas(34,(-1.9,2.2,-1.7,-.5),0,(.02,.06),((1.05,-.85,.7),(1.95,-.25,.5))); dobrada(1.9,1.4,.75,'#3E8FC4',(1.35,1.45,0),-.1,3)
CENAS['neutrogena-sun-fresh'] = CENAS.pop('sunfresh')

@cena('pedra', ocupa=.9)
def mascara():
    pote_creme((-.55,.35,0),-.12,1.3,1.1,1.05,'#5B2A6E','#3B1B49',('MÁSCARA','CAPILAR'),'#F3E3F7','#3B1B49',aberto=True,creme_='#F6E8F2'); tampa_pote((2.1,.5,1.05),(PI/2-.25,0,-.4),1.12,'#3B1B49')
    with grupo((1.25,-1.05,.04),.35): w = madeira('#D6A978','#B07E4C',1.5,'x'); caixa(2.1,.3,.12,w,(0,.3,0),.05); espalha(canudo(8),[Matrix.Translation((x,-.05,.06)) @ Matrix.Rotation(PI/2,4,'X') @ Matrix.Diagonal((.032,.05,.8,1)) for x in np.linspace(-.98,.98,26)],w); caixa(.14,.95,.12,w,(-1.02,.0,0),.05); caixa(.14,.95,.12,w,(1.02,.0,0),.05)
CENAS['lola-morte-subita'] = CENAS.pop('mascara')

@cena(ocupa=.9)
def saboes():
    azulejos(24,12,1.25,'#B8D3E6',2.6)
    for i,(x,z,r) in enumerate(((-1.05,0,.1),(-.95,.45,-.12),(-1.05,.9,.06),(-.98,1.35,-.05))): sabonete((x,.55,z),r)
    sabonete((.95,.75,0),.2); torno([(0,0),(.85,0),(1.15,.1),(1.2,.2),(1.12,.2),(.8,.1),(0,.09)],liso('#1B2B4D',.25,coat=.4),(1.0,-.65,0)); sabonete((1.0,-.65,.12),.35,'#FBE9E4'); espuma((1.5,-1.05,.0),46,.55); espuma((.35,-.95,.1),26,.35); [folha(liso('#4E8A57',.45),(x,y,.05),(.1,0,r),.85,.2,.2) for x,y,r in ((-1.75,-.85,.5),(-1.4,-1.05,1.8))]
CENAS['sabonete-dove-6-unidades'] = CENAS.pop('saboes')

@cena('pedra', ocupa=.88)
def labial():
    balsamo((-.45,.25,0),-.1,1.55); 
    with grupo((.95,.55,0),.1,1.55): torno([(0,0),(.39,0),(.41,.03),(.41,1.0),(.37,1.05),(0,1.06)],liso('#7C1D4E',.28,coat=.5))
    [amora((x,y,0),r) for x,y,r in ((.75,-.95,.3),(1.4,-.75,.28),(1.15,-1.35,.29),(-1.65,-.85,.27))]; [folha(liso('#4E8A57',.45),(x,y,.03),(.12,0,r),.7,.24,.2) for x,y,r in ((1.75,-1.2,-.7),(-2.0,-1.0,.7))]
CENAS['nivea-labial-amora'] = CENAS.pop('labial')

@cena('pedra', ocupa=.9)
def antic():
    azulejos(24,12,1.25,'#B8D3E6',2.6); frasco_quadrado((-.6,.2,0),-.14,1.2); gelo((.75,-.75,0),.52,.4); gelo((1.4,-.95,0),.5,1.1); gelo((1.05,-.8,.5),.44,.2,.1); hortela((1.95,-.35,0),.3,1.0); hortela((-1.75,-.85,0),1.0,.8); dobrada(1.9,1.4,.7,'#1B2B4D',(1.5,1.05,0),-.12,2)
CENAS['clear-men-anticaspa'] = CENAS.pop('antic')

@cena(ocupa=.9)
def pilhas():
    for i in range(5):
        for j in range(3): pilha((-1.75+i*.64+(j%2)*.0,.35+j*.64,0))
    pilha((.75,-1.35,.3),(-PI/2,0,1.35)); pilha((-1.55,-.95,.3),(-PI/2,0,-1.35)); controle((2.05,.25,0),-.25,1.0,'#334155')
CENAS['pilhas-duracell-aa-24'] = CENAS.pop('pilhas')

@cena(ocupa=.92)
def recarrega():
    carregador((-.2,.45,0),-.25,1.12); pilha((2.15,.55,0),(0,0,.2),1.05,'#0B9A6D','#E2E8F0'); pilha((.35,-1.55,.32),(-PI/2,0,-1.4),1.05,'#0B9A6D','#E2E8F0')
CENAS['pilhas-recarregaveis-elgin'] = CENAS.pop('recarrega')

@cena('pedra', ocupa=.9)
def cif():
    azulejos(24,12,1.25,'#E3EBF3',2.7); frasco_limpeza((-.75,.1,0),-.14,1.15)
    with grupo((1.35,.75,0),-.3): a = aco(.1); torno([(0,0),(1.05,0),(1.12,.08),(1.12,1.2),(1.16,1.24),(1.1,1.24),(1.06,.12),(0,.08)],a); [tubo([(k*1.1,-.28,.9),(k*1.45,-.26,.94),(k*1.45,.26,.94),(k*1.1,.28,.9)],.07,a,canto=.12) for k in (-1,1)]
    with grupo((1.05,-1.05,0),.25): macio(caixa(1.15,.8,.36,liso('#F2C53D',.95,bump=1,esc=9),(0,0,0),.08),.02,.2,1); caixa(1.16,.81,.09,liso('#0B7A5B',1,bump=1,esc=30),(0,0,.34),.03); espuma((.0,.0,.42),30,.4,(.04,.12))
CENAS['cif-cremoso'] = CENAS.pop('cif')

@cena('pedra', ocupa=.92)
def tabletes():
    with grupo((-1.05,.45,0)):
        pote(1.0,1.9,.05,vidro('#F7FCFE'),b=.14); random.seed(8); [tablete((random.uniform(-.42,.42),random.uniform(-.42,.42),.14+i*.115),random.random()*6,(random.uniform(-.5,.5),random.uniform(-.5,.5),0),.95) for i in range(14)]; torno([(0,1.92),(1.04,1.92),(1.06,1.96),(1.06,2.16),(1.0,2.22),(0,2.22)],liso('#1B2B4D',.4,coat=.2))
    a = aco(.2); 
    with grupo((1.45,.85,.0),-.12):
        [tubo([(-1.1,y,.12),(1.1,y,.12)],.045,a) for y in (-.7,0,.7)]; [tubo([(x,-.75,.12),(x,.75,.12)],.045,a) for x in (-1.1,1.1)]
        for i in range(5): x = -.85+i*.42; prato(liso(('#F8FAFC','#CFE0EE')[i%2],.18,coat=.6),(x,0,1.12),(0,PI/2-.16,0),1.0); tubo([(x+.12,-.5,.12),(x+.16,-.5,.85)],.035,a); tubo([(x+.12,.5,.12),(x+.16,.5,.85)],.035,a)
    tablete((.35,-1.1,0),.4,esc=1.15); tablete((1.25,-1.25,0),-.3,esc=1.15)
CENAS['finish-tabletes'] = CENAS.pop('tabletes')

@cena('pedra', ocupa=.9)
def galao_():
    galao((-.65,.35,0),-.2,1.05)
    with grupo((1.55,-.15,0)): parede_fina(torno([(0,0),(.78,0),(.82,.04),(1.02,1.35),(1.08,1.38),(1.08,1.44)],liso('#0B9A6D',.4,coat=.2)),.05); torno([(0,1.08),(.97,1.08)],liso('#CDE9F7',.1,coat=.6)); espuma((0,0,1.05),60,.8,(.07,.19)); tubo([(-1.06,0,1.36),(-1.0,-.55,1.15),(0,-1.12,.85),(1.0,-.55,1.15),(1.06,0,1.36)],.035,aco(.25),suave=True)
    dobrada(1.2,.8,.24,'#F2C53D',(.35,-1.35,0),.25,2)
CENAS['lysoform-5-litros'] = CENAS.pop('galao_')

@cena('pedra', ocupa=.9)
def panos():
    rolo_pano((-1.35,.65,0)); rolo_pano((.05,.85,0)); rolo_pano((.0,-.85,.66),.35,(0,PI/2,0),.66,2.2) if 0 else rolo_pano((-1.2,-.85,.66),0,(0,PI/2,0)); 
    m = liso('#FBFCFE',.95,bump=.9,esc=16,sheen=.3); sup(lambda u,v: (-1.17+2.14*u,-.85-.05-1.0*v,.03+.03*math.sin(v*5)+.0*u),12,20,m,esp=.02); borrifador((1.65,.25,0),-.2,1.1)
CENAS['pano-scott-duramax'] = CENAS.pop('panos')

@cena(None, dire=(.32,-1,.62), quadro=(.0,.35,1.55,6.4))
def gel():
    f = caixa(40,30,.4,liso('#E6ECF2',.3,coat=.2),(0,0,-.4),0); f['fixo'] = 1; azulejos(24,12,1.4,'#CFE0EE',2.75); vaso((0,.2,0),.0,1.0)
    for a in (-2.2,-.9): flor_gel((.72*math.cos(a),.2+.95*math.sin(a),1.62),.2,rot=(0,0,0))
    with grupo((1.95,-1.0,0),.3): caixa(.95,.55,1.5,liso('#1E63B0',.4,coat=.2),(0,0,0),.05); placa(.7,.6,.02,.06,liso('#F8FAFC',.5),(0,-.285,.85)); [flor_gel((x,-.31,.85),.12,rot=(PI/2,0,0)) for x in (-.16,.18)]
CENAS['pato-gel-adesivo'] = CENAS.pop('gel')
