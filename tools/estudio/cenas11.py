# Mais vendidos, segunda leva: praia, ferramentas, brinquedos e carro
from pecas3 import *

@cena(None, '#BFE0F2', dire=(0,-1,.4), ocupa=.88)
def termica():
    chao_areia(); caixa_termica((-.2,.35,-.05),-.28,1.0); lata((2.35,-.85,-.03),.5,'#0B9A6D',0,1.2); 
    with grupo((-2.35,-1.15,.0),.4,rx=.2): estrela('#E8785A',(0,0,.04),0,.42,.14)
CENAS['caixa-termica-mor-34l'] = CENAS.pop('termica')

@cena(None, dire=(.5,-1,.5), quadro=(.1,-.3,.75,8.2))
def inflavel():
    f = caixa(40,30,.4,madeira('#D8B083','#BE9263',.45,'x'),(0,-9,-.4),0); f['fixo'] = 1; w = caixa(40,.3,20,liso(PAREDE,.85),(0,4.6,0),0); w['fixo'] = 1; r = caixa(40,.16,.8,PL(),(0,4.4,0),.04); r['fixo'] = 1
    colchao((-.35,.35,0),.0,1.0); fole((2.4,-2.1,0),.3,.95); 
    with grupo((-.35,2.7,1.05),.0): q = caixa(2.2,1.2,.5,liso('#F8FAFC',.9,sheen=.4,bump=.3,esc=9),(0,0,0),.24,9); macio(q,.05,.6,1)
CENAS['colchao-inflavel-mor'] = CENAS.pop('inflavel')

@cena(None, '#BFE0F2', dire=(-.35,-1,.24), quadro=(.35,.5,2.35,7.4))
def cadeira():
    chao_areia(); cadeira_praia((.0,.2,-.05),-.45,1.0); guardasol((2.15,2.6,-.2),6.0,3.0); 
    with grupo((-1.95,-1.55,.02),.3): macio(esfera(.55,liso('#F8FAFC',.4,coat=.2),(0,0,.5)),.0,.2,1) if 0 else [sup(lambda u,v,k=k: (.6*math.sin(PI*v)*math.cos((k+u)*PI/3),.6*math.sin(PI*v)*math.sin((k+u)*PI/3),.58+.6*math.cos(PI*v)),10,20,liso(('#DC2626','#F8FAFC','#1E63B0','#F8FAFC','#D9A441','#F8FAFC')[k],.35,coat=.4)) for k in range(6)]
CENAS['cadeira-de-praia-mor'] = CENAS.pop('cadeira')

@cena(ocupa=.9)
def lubri():
    aerossol((-.65,.2,0),-.35,1.12); engrenagem((1.25,-.45,.0),.8,16); engrenagem((1.85,.75,.62),.62,12,rot=(PI/2-.2,0,-.3)); [parafuso((x,y,.1),(PI/2,0,r),1.0) for x,y,r in ((.35,-1.35,.7),(-1.85,-.95,2.2))]
    with grupo((2.05,-1.25,0),.4): P = [(.2*math.sin(a),.2*math.cos(a)) for a in np.linspace(0,2*PI,7)[:-1]]; extruda(P,.18,aco(.2),(0,0,.09),(-PI/2,0,0),b=.02); cil(.11,.012,liso('#0B0E15',.7),(0,0,.18))
CENAS['wd-40-300ml'] = CENAS.pop('lubri')

@cena(dire=(0,-1,.6), quadro=(-.1,.05,.5,6.6))
def medida():
    w = madeira('#D9B07C','#B98750',.8,'x'); caixa(6.2,1.7,.32,w,(-.6,.95,0),.03,rot=(0,0,.12)); trena((1.35,-.55,0),.18,1.15,L=3.4)
    with grupo((-1.4,1.0,.33),.35): torno([(0,0),(.07,.0),(.09,.0)],w) if 0 else tubo([(-1.0,0,.09),(.8,0,.09)],.085,liso('#D9A441',.45)); torno([(0,0),(.085,.0),(.03,.24),(0,.3)],liso('#E8CDA6',.7),(.8,0,.09),rot=(0,PI/2,0))
CENAS['trena-vonder-5m'] = CENAS.pop('medida')

@cena(ocupa=.92)
def cartas():
    C = (('#DC2626','7'),('#F2B632','4'),('#0B9A6D','2'),('#2563EB','9'),('#DC2626','5'),('#0B9A6D','8'),('#F2B632','1'))
    for i,(c,n) in enumerate(C): a = (i-3)*.235; carta(c,n,(-.25+1.0*math.sin(a)*1.0,.55-i*.03,.0+.95*(math.cos(a)-1)+.12),(-.22,a,0),1.2)
    with grupo((-.25,.72,0)): caixa(1.6,.5,.2,madeira('#E2BC8A','#C4935C',1.2,'x'),(0,-.35,0),.04)
    for i in range(9): carta('#0F172A','',(1.75+.01*i,-1.35,.012+.018*i),(-PI/2,0,.25+random.uniform(-.03,.03)),.98,True)
    carta('#2563EB','3',(-1.75,-1.55,.012),(-PI/2,0,-.3),.98); carta('#0B9A6D','6',(-.55,-1.75,.012),(-PI/2,0,.12),.98)
CENAS['uno-classico'] = CENAS.pop('cartas')

@cena(ocupa=.92)
def blocos():
    V,A,Y,R,B = '#0B9A6D','#2563EB','#F2B632','#DC2626','#F8FAFC'; u=.5; h=.6; ox,oy = -.55,.65
    bloco(8,6,V,(ox,oy,0),0,.22); z = .21
    for k,cs in enumerate(((R,Y,R),(Y,R,Y),(R,Y,R))):
        zz = z+k*(h-.01); 
        for s,c in ((-1,cs[0]),(1,cs[2])): bloco(2,4,c,(ox+s*1.25,oy,zz))
        bloco(3 if k<2 else 3,1,cs[1],(ox,oy+.75,zz))
        if k==2: bloco(3,1,B,(ox,oy-.75,zz))
    for k,(n,c) in enumerate(((8,A),(6,A),(4,A),(2,A))): bloco(n,4,c,(ox,oy,z+3*(h-.01)+k*.42),0,.43)
    for nx,ny,c,x,y,r in ((2,2,Y,1.75,-.35,.4),(4,2,A,1.35,-1.35,-.35),(2,2,R,.1,-1.45,.25),(3,2,V,2.05,.75,.15),(2,1,B,-1.05,-1.35,.7),(2,2,V,-1.95,-1.05,-.2)): bloco(nx,ny,c,(x,y,0),r)
    bloco(2,2,R,(2.05,.75,h-.01),.15)
CENAS['lego-classic-caixa-media'] = CENAS.pop('blocos')

@cena(None, '#AEB9C7', dire=(0,-1,.52), quadro=(.0,.1,1.25,7.2))
def portamalas():
    c = tecido('#A9B3C1',36,.9,.5); f = caixa(16,9,.4,c,(0,1.0,-.4),.05); f['fixo'] = 1; b = caixa(16,.6,7,c,(0,3.1,-.3),.2); b['fixo'] = 1; [caixa(.8,8,3.2,c,(s*5.2,.6,-.2),.35,7).__setitem__('fixo',1) for s in (-1,1)]; e = caixa(14,.5,.35,liso('#1F2937',.45),(0,-3.55,-.25),.1); e['fixo'] = 1
    k = tecido('#27457F',44,.8,.3); z = liso('#F2B632',.5); W,D,H = 5.0,2.6,1.9
    with grupo((0,.35,0),-.12):
        o = parede_fina(abre(caixa(W,D,H+.3,k,(0,0,0),.1,5),H),.12); caixa(W-.2,D-.2,.08,k,(0,0,.03),.02); [caixa(.09,D-.18,H-.12,k,(x,0,.05),.03) for x in (-.85,.85)]; tubo([(-W/2+.04,-D/2+.04,H),(W/2-.04,-D/2+.04,H),(W/2-.04,D/2-.04,H),(-W/2+.04,D/2-.04,H)],.05,z,canto=.1,fecha=True)
        [caixa(1.35,.1,1.05,k,(x,-D/2-.05,.35),.05) for x in (-1.65,0,1.65)]; [tubo([(x-.62,-D/2-.11,1.38),(x+.62,-D/2-.11,1.38)],.028,z) for x in (-1.65,0,1.65)]; [tubo([(s*W/2,-.45,1.2),(s*(W/2+.35),-.42,1.45),(s*(W/2+.35),.42,1.45),(s*W/2,.45,1.2)],.07,liso('#0B0E15',.6),canto=.18) for s in (-1,1)]
        borrifador((-1.95,.15,.1),.2,1.0); lata((-1.3,-.35,.12),.2,'#0B9A6D',0,1.55); lata((-1.35,.55,.12),.2,'#D97706',0,1.55)
        for i,cc in enumerate(('#DC2626','#111827','#DC2626')): aro(.52,.085,liso(cc,.45),(-.02,-.1,1.5+i*.17),n=48)
        with grupo((1.65,.05,.75),.1): caixa(1.25,1.5,1.35,liso('#F8FAFC',.4,coat=.2),(0,0,0),.12,6); [caixa(a_,.03,b_,liso('#0B9A6D',.4),(0,-.76,.68-b_/2),.01) for a_,b_ in ((.62,.2),(.2,.62))]; tubo([(-.3,0,1.35),(-.3,0,1.6),(.3,0,1.6),(.3,0,1.35)],.06,liso('#0B9A6D',.4),canto=.1)
CENAS['organizador-porta-malas'] = CENAS.pop('portamalas')
