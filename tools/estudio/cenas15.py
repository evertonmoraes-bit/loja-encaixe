# Departamento bebê e higiene: fraldas, lenços, banho, alimentação, passeio e segurança. Sem logotipo nem personagem.
from pecas4 import *
QUARTO = '#E6EEF5'
@c4('fralda-pampers-rn', ocupa=.9)
def _(): pacote((-.5,.8,0),-.06,'RN','#1E9BD7',2.9,1.3,2.2); pilha_fraldas((1.85,.3,0),4,.12,w=1.35); patinho((-.9,-1.0,0),-.3,.7)
@c4('fralda-huggies-p', ocupa=.9)
def _(): pacote((.5,.8,0),.06,'P','#C8324B',2.9,1.3,2.3,claro='#FDEFF1'); pilha_fraldas((-1.85,.3,0),5,-.12,'#E58A99',1.4); [cubo_letra((.35+i*.85,-1.0,0),t,c,r) for i,(t,c,r) in enumerate((('B',Y,.2),('B',V,-.15)))]
@c4('fralda-pampers-confort-sec-m', ocupa=.9)
def _(): pacote((-.35,1.1,0),0,'M','#0E8F86',3.6,1.6,2.7,claro='#E6F7F5'); pilha_fraldas((1.35,-.8,0),4,.15,'#5BC0B6'); fralda((-1.0,-1.0,0),-.2,cor='#5BC0B6')
@c4('fralda-huggies-g', ocupa=.9)
def _(): pacote((.6,1.0,0),.05,'G','#C8324B',3.4,1.5,2.7,claro='#FDEFF1'); urso((-1.75,-.1,0),.25,.72); fralda((.85,-1.0,0),.2,cor='#E58A99')
@c4('fralda-mamypoko-calca', ocupa=.9)
def _(): pacote((-.8,1.0,0),-.05,'CALÇA','#E0A21B',3.1,1.4,2.5,claro='#FFF6E0'); fralda_calca((1.45,-.35,0),.2,.98,'#E0A21B')
@c4('fralda-turma-da-monica', ocupa=.9)
def _(): pacote((.35,1.0,0),0,'M','#5B9E3C',3.2,1.4,2.5,claro='#F0F8EA'); bola((-1.75,-.2,.55),.55); pilha_fraldas((1.45,-.8,0),3,.15,'#8CC46F'); aro(.5,.16,pl(Y),(-.55,-1.05,.16)); 
@c4('fralda-pampers-pants-xg', ocupa=.9)
def _(): pacote((.8,1.0,0),.05,'XG','#1E9BD7',3.1,1.4,2.5); fralda_calca((-1.4,-.3,0),-.2,.95); carrinho((1.3,-1.1,0),-.15,R,.75)
@c4('fralda-xxg-noturna', None, '#8FA6C8', ocupa=.88)
def _(): pacote((-.2,.7,0),0,'XXG','#2B3E73',3.6,1.6,2.8,claro='#E7ECF8'); lua((1.95,1.6,2.9),.75); pilha_fraldas((1.55,-1.1,0),3,.12,'#6F86BE'); [estrela('#F6D56A',(x,1.6,z),0,.2,.1,pl('#F6D56A'),0) for x,z in ((-2.3,2.7),(-1.95,3.35))]
@c4('lenco-umedecido-combo', dire=(0,-1,.5), ocupa=.9)
def _(): [lencos((-.95,.7,i*.68),random.uniform(-.05,.05),'#0B9A6D') for i in range(3)]; [lencos((1.55,.75,i*.68),random.uniform(-.05,.05),'#0B9A6D') for i in range(2)]; lencos((.35,-1.1,0),.08,'#0B9A6D',True)
@c4('lenco-umedecido-pampers', dire=(0,-1,.5), ocupa=.86)
def _(): lencos((-.55,.2,0),-.12,'#1E9BD7',True,'#EAF6FD'); lencos((1.55,.9,0),.25,'#1E9BD7',False,'#EAF6FD',w=1.7,d=1.1); fralda((1.55,-.75,0),.25,1.35,1.5)
@c4('lenco-umedecido-sem-perfume', 'pedra', dire=(0,-1,.5), ocupa=.86)
def _(): lencos((-.35,.2,0),-.1,'#DCE7EF',True,'#FFFFFF'); copo_vidro((1.6,.55,0),.42,1.15); nuvem((1.5,-.75,0),.85); nuvem((-1.75,-.95,0),.6)
@c4('lenco-umedecido-caixa', ocupa=.9)
def _():
    k=liso('#C79A66',.85,bump=.15,esc=30); W,D,H=3.4,1.9,1.5
    with grupo((-.2,.7,0),-.05): parede_fina(abre(caixa(W,D,H+.2,k,(0,0,0),.02,2),H),.06); [caixa(W-.1,.05,.85,k,(0,s*(D/2+.28),H-.1),.01,rot=(s*-.75,0,0)) for s in (-1,1)]; [lencos((x,0,.95),PI/2,'#0B9A6D',w=1.6,d=.72,h=.75) for x in (-1.1,-.28,.54,1.25) if x<1.2]; caixa(1.1,.02,.5,liso('#F8FAFC',.7),(-.0,-D/2-.01,.45),.005); texto('LENÇOS',.24,liso(AZUL,.6),(0,-D/2-.025,.7),larg=.95)
    lencos((1.45,-1.15,0),.2,'#0B9A6D',True)
@c4('sabonete-liquido-infantil', None, '#CFE6F2', ocupa=.86)
def _():
    with grupo((-.4,.2,0),-.05): torno([(0,0),(.72,0),(.8,.08),(.8,1.75),(.7,2.0),(.3,2.12),(.3,2.2),(0,2.2)],pl('#F9FBFD')); rotulo(.8,.4,1.05,'SABONETE',.2,'#7CC4EA','#FFFFFF',linha2='INFANTIL'); bomba(.3,2.18,'#1E9BD7')
    patinho((1.35,-.2,0),-.4,.85); espuma((1.2,-1.2,0),35,.5); espuma((-1.6,-.4,0),40,.6)
@c4('shampoo-infantil', None, '#D9ECE4', ocupa=.86)
def _():
    frasco_quadrado((-.55,.3,0),-.1,1.0,'#F2B632',('SHAMPOO','INFANTIL'),'#FFFFFF','#F8FAFC','#0B9A6D','#0B9A6D'); 
    with grupo((1.0,.1,0),.35): macio(caixa(1.9,1.3,.3,tecido('#7CC4EA'),(0,0,0),.12,6),.04,.6,2); macio(caixa(1.8,1.25,.28,tecido('#F8FAFC'),(0,0,.28),.12,6),.04,.6,2)
    with grupo((1.0,-.05,.62),.5): placa(1.3,.3,.09,.14,pl(L),(0,0,.05),deita,b=.02); [caixa(.035,.3,.06,pl(L),(-.55+i*.075,-.26,.02),.012) for i in range(16)]
    espuma((-1.3,-.9,0),45,.55); espuma((.35,-1.2,0),30,.45)
@c4('pomada-assaduras', ocupa=.86)
def _(): bisnaga((-.9,.4,0),-.12,1.05,'#F9FBFD','#1E9BD7',('POMADA','ASSADURAS'),AZUL,'#1E9BD7'); fralda((1.0,.6,0),.15); fralda((1.0,.6,.25),.1); creme_pote((.75,-1.05,0),.0,.5)
@c4('haste-flexivel-infantil', 'pedra', ocupa=.84, dire=(0,-1,.42))
def _():
    pote(.85,1.15,.04,acrilico(),(-.45,.35,0)); w=liso('#7CC4EA',.5); b=liso('#FFFFFF',.95,sheen=.5,bump=.4,esc=30)
    def haste(l,r):
        with grupo(l,r[2],rx=r[0],ry=r[1]): cil(.032,1.45,w,(0,0,.05)); [torno([(0,0),(.1,.06),(.13,.16),(.06,.3),(0,.32)],b,(0,0,z),rot=(q,0,0),seg=24) for z,q in ((1.3,0),(.25,PI))]
    for i in range(34): a=i*2.4; q=.68*(i/34)**.5; haste((-.45+q*math.cos(a),.35+q*math.sin(a),.05),(random.uniform(-.06,.06),random.uniform(-.06,.06),0))
    haste((.75,-.65,.1),(PI/2,0,1.1)); haste((1.0,-.95,.1),(PI/2,0,1.75)); disco(.88,.1,'#7CC4EA',(1.35,.75,0))
@c4('termometro-digital-bebe', dire=(0,-1,.7), ocupa=.84)
def _():
    with grupo((-.45,-.35,.0),.35):
        extruda([(x*1.0,z) for x,z in redondo(2.0,.62,.28)],.3,pl('#F8FAFC'),(.2,0,.16),deita,b=.08); torno([(0,0),(.26,0),(.2,.35),(.13,.7),(.11,1.15),(0,1.15)],pl('#7CC4EA'),(-.75,0,.17),rot=(0,-PI/2,0)); torno([(0,0),(.09,0),(.08,.16),(0,.2)],aco(.2),(-1.88,0,.17),rot=(0,-PI/2,0)); placa(.95,.36,.02,.06,liso('#B9CDBB',.3),(.1,0,.315),deita); texto('36,5',.3,liso('#111827',.5),(.1,0,.33),(0,0,0)); disco(.13,.04,'#1E9BD7',(.88,0,.3))
    urso((1.35,1.35,0),-.25,.6); dobrada(1.7,1.3,.5,'#BFE0F2',(-1.35,1.45,0),.1,2)
@c4('kit-unhas-bebe', 'pedra', dire=(0,-1,.85), ocupa=.86)
def _():
    with grupo((0,.3,0),.05): macio(caixa(4.0,2.7,.16,tecido('#BFE0F2'),(0,0,0),.07,5),.02,.6,1)
    c=pl('#1E9BD7'); a=aco(.2)
    with grupo((-1.2,.35,.24),.12):
        for s in (-1,1): aro(.27,.075,c,(s*.3,-.75,0)); tubo([(s*.2,-.52,0),(s*.04,-.05,.0)],.075,c); extruda([(-.09,0),(.09,0),(.075,.75),(0,.9),(-.075,.75)],.05,a,(s*-.02,-.1,.02*s),(-PI/2,s*.0,s*-.1),b=.01)
    with grupo((.15,.3,.22),-.05): placa(.42,1.35,.09,.12,a,(0,0,0),deita,b=.02); placa(.4,1.2,.12,.14,c,(0,-.12,.13),(-PI/2-.09,0,0),b=.03)
    with grupo((1.2,.35,.2),-.12): placa(.4,1.9,.06,.19,liso('#F2A6B0',.95,bump=.6,esc=70),(0,0,0),deita); placa(.4,.6,.075,.19,pl('#F8FAFC'),(0,-.65,0),deita)
    patinho((1.55,-1.75,0),-.4,.6)
@c4('banheira-bebe', None, '#CFE6F2', dire=(0,-1,.5), ocupa=.9)
def _():
    c=pl('#7CC4EA'); f=lambda k:(lambda u,v:((1.95+.3*v)*k*_cap2(math.cos(2*PI*u)),(1.05+.25*v)*k*_cap2(math.sin(2*PI*u)),.5+1.15*v)); _cap2=lambda x: math.copysign(abs(x)**.75,x)
    sup(f(1),96,16,c,fu=True,esp=.09); P=[f(.98)(i/96,0) for i in range(96)]; malha([(x,y,.5) for x,y,_ in P],[tuple(range(96))],c); P=[f(.97)(i/96,.72) for i in range(96)]; malha(P,[tuple(range(96))],liso('#D5F0FB',.05,coat=1)); tubo([f(1.02)(i/96,1) for i in range(96)],.1,pl('#F8FAFC'),fecha=True)
    [tubo([(s*1.5,-.75,.55),(s*1.75,-.95,0)],.1,pl('#F8FAFC')) for s in (-1,1)]; [tubo([(s*1.5,.75,.55),(s*1.75,.95,0)],.1,pl('#F8FAFC')) for s in (-1,1)]; espuma((-.7,0,1.3),70,.75,(.08,.2)); patinho((.85,-.15,1.22),-.4,.65)
@c4('copo-360-infantil', ocupa=.84)
def _():
    def copo(loc,c1,c2,rz):
        with grupo(loc,rz): torno([(0,0),(.6,0),(.66,.06),(.74,1.35),(0,1.35)],liso(c2,.25,coat=.5)); torno([(.0,1.3),(.8,1.3),(.82,1.36),(.82,1.6),(.76,1.68),(.7,1.66),(.68,1.52),(0,1.52)],pl(c1)); torno([(0,1.5),(.6,1.5),(.62,1.56),(.5,1.6),(0,1.62)],liso('#F8FAFC',.5)); [tubo([(s*.74,0,1.42),(s*1.2,0,1.35),(s*1.22,0,.75),(s*.95,0,.45),(s*.66,0,.42)],.1,pl(c1),suave=True) for s in (-1,1)]
    copo((-1.15,.3,0),V,'#CDEFE2',-.1); copo((1.35,.55,0),L,'#FCE3D6',.15); morango((.2,-.75,.22),.24); laranja((.75,-.9,0),.3)
@c4('babador-silicone', dire=(0,-1,.5), ocupa=.86)
def _():
    def bab(loc,rz,c):
        m=liso(c,.55,sss=.1)
        with grupo(loc,rz,rx=-.2):
            P=[(-1.0,.35),(-.75,.05),(.75,.05),(1.0,.35),(1.05,1.6),(.75,2.1),(.72,2.65),(.45,2.95),(.3,2.85),(.45,2.55),(.42,2.2),(0,1.95),(-.42,2.2),(-.45,2.55),(-.3,2.85),(-.45,2.95),(-.72,2.65),(-.75,2.1),(-1.05,1.6)]; extruda([(x,z) for x,_,z in spline([(x,0,z) for x,z in P]+[(-1.0,0,.35)],150)[:-1]],.1,m,b=.03)
            sup(lambda u,v:((2*u-1)*(.98+.04*v),-.05-.55*math.sin(PI*u)**.5*(.35+.65*v),.12+.75*v),40,10,m,esp=.07); [esfera(.07,pl(B),(x,-.06,z),(1,.5,1)) for x,z in ((-.5,1.45),(0,1.3),(.5,1.45),(-.25,1.75),(.25,1.75))]
    bab((-1.0,.45,0),-.12,'#5FA8A0'); bab((1.2,.7,0),.14,'#E8A07A')
@c4('prato-ventosa-infantil', dire=(0,-1,.75), ocupa=.88)
def _():
    m=liso('#7FB8D8',.55,sss=.1); pote(1.6,.42,.12,m,(-.35,.3,.12),b=.15,r2=1.7); cil(1.2,.16,m,(-.35,.3,0),.05); [caixa(1.45,.12,.3,m,(-.35+.72*math.cos(a),.3+.72*math.sin(a),.28),.05,rot=(0,0,a)) for a in (PI/2,PI*7/6,PI*11/6)]
    [esfera(.17,liso(R,.3,coat=.4),(-.95+.3*(i%3),.75+.28*(i//3),.42)) for i in range(5)]; [esfera(.14,liso('#5C9E3A',.5),(.1+.24*(i%4),.62+.26*(i//4),.4)) for i in range(8)]; [cil(.17,.12,liso(L,.5),(-.75+.27*i,-.45-.1*(i%2),.3+.05*(i%2)),.03,rot=(.3*(i%2),0,0)) for i in range(4)]
    pote(.62,.62,.08,liso('#F2B8A0',.55,sss=.1),(1.95,.85,0),b=.15,r2=.75)
    with grupo((1.85,-.85,.1),.35): capsula(.12,1.3,liso('#F2B8A0',.55),(0,.0,0),(PI/2,0,0)); esfera(.3,liso('#F2B8A0',.55),(0,.25,0),(.8,1.15,.35))
@c4('colheres-silicone-bebe', dire=(0,-1,.75), ocupa=.84)
def _():
    for i,c in enumerate(('#5FA8A0','#F2B632','#E8A07A','#8FA9DB')):
        m=liso(c,.55,sss=.1)
        with grupo((-1.65+i*.95,.1+.12*math.sin(i*2),.14),.12-.08*i): capsula(.13,2.0,m,(0,.45,0),(PI/2,0,0)); sup(lambda u,v:((2*u-1)*.36*max(0,1-(2*v-1)**2)**.5*(1.05-.1*v),.35+.98*v,.03-.17*(1-(2*u-1)**2)*math.sin(PI*v)),18,24,m,esp=.06)
    pote(.6,.6,.07,liso('#F8FAFC',.4,coat=.3),(2.0,.95,0),b=.14,r2=.72); macio(torno([(0,.3),(.58,.3),(.62,.42),(.3,.52),(0,.55)],liso('#F0A24A',.6),(2.0,.95,0)),.05,.4,1)
@c4('paninhos-de-boca', ocupa=.88)
def _():
    for i,c in enumerate(('#BFE0F2','#F8FAFC','#F7D9C4','#F8FAFC','#CFE8D8')): dobrada(2.3,1.7,.3,c,(-.65,.5,i*.3),random.uniform(-.05,.05),2)
    [rolinho(.3,1.5,c,(1.45,.75-.0*i,.3+.0*i) if i==0 else (1.45,.1,.3) if i==1 else (1.45,.42,.82),(0,0,0)) for i,c in enumerate(('#CFE8D8','#BFE0F2','#F7D9C4'))]; patinho((.35,-1.05,0),-.3,.65)
@c4('bolsa-maternidade-mochila', ocupa=.86)
def _():
    t=tecido('#6E7F96',34,.6,.3); c=liso('#A8703F',.5,bump=.2); z=aco(.25,'#D9B36A')
    with grupo((-.3,.5,0),-.14):
        macio(caixa(2.7,1.35,3.2,t,(0,0,0),.42,9),.05,.8,1); macio(caixa(2.1,.5,1.45,t,(0,-.78,.25),.2,7),.04,.7,1); tubo([(-1.15,-.66,2.35),(-.9,-.69,2.75),(0,-.7,2.85),(.9,-.69,2.75),(1.15,-.66,2.35)],.035,z,suave=True); tubo([(-.85,-1.05,1.45),(.85,-1.05,1.45)],.03,z); caixa(.6,.05,.26,c,(0,-1.06,.75),.03); tubo([(-.45,0,3.1),(-.42,0,3.65),(.42,0,3.65),(.45,0,3.1)],.09,c,canto=.3); [macio(caixa(.35,.75,1.1,t,(s*1.4,-.05,.3),.14,6),.03,.6,1) for s in (-1,1)]
        cil(.24,1.0,pl('#7CC4EA'),(1.48,-.05,.75),.06); cil(.2,.3,pl('#F8FAFC'),(1.48,-.05,1.74),.05)
    urso((1.75,-.75,0),-.3,.52); fralda((-1.35,-1.25,0),.2,1.1,1.0,.2)
@c4('baba-eletronica-camera', ocupa=.88)
def _():
    camera_wifi((1.3,.75,0),.22,.95,.04)
    with grupo((-.9,.0,0),-.15,rx=-.14):
        placa(2.7,2.0,.28,.3,pl('#F8FAFC'),(0,0,1.1),b=.08); placa(2.05,1.5,.02,.06,liso('#05080F',.1,coat=1),(-.18,-.145,1.12)); placa(1.95,1.4,.01,.05,brilho('#33507A',.9),(-.18,-.158,1.12)); extruda([(-1.1,.47),(.74,.47),(.74,.78),(-1.1,.72)],.006,brilho('#DCE8F6',.9),(0,-.167,0)); [extruda([(x-.02,.47),(x+.02,.47),(x+.02,1.35),(x-.02,1.35)],.006,brilho('#9DB8D8',.8),(0,-.17,0)) for x in (-1.0,-.75,.4,.62)]
        esfera(.22,brilho('#F3CBB0',.9),(-.5,-.17,.95),(1,.03,.95)); extruda(redondo(.95,.36,.17),.006,brilho('#7CC4EA',.9),(.05,-.172,.87)); lua((.3,-.17,1.5),.14,'#F6D56A'); [disco(.09,.03,c,(1.12,-.145,z),(PI/2,0,0),.01) for c,z in (('#1E9BD7',1.5),('#94A3B8',1.15),('#94A3B8',.8))]; cil(.06,.8,pl('#CBD5E1'),(1.05,.03,2.0),.03); esfera(.045,brilho('#34D399',4),(1.12,-.15,.5))
@c4('protetor-de-tomada', None, dire=(-.12,-1,.12), ocupa=.86)
def _():
    p=caixa(40,.3,20,liso('#DCE6EF',.85),(0,.3,-6),0); p['fixo']=1; 
    def esp(x,z,m): 
        placa(1.9,2.7,.12,.14,pl('#F8FAFC'),(x,.08,z),b=.03)
        with grupo((x,-.0,z),rx=PI/2): tomada(liso('#EEF2F6',.4),(0,0,.02),2.0)
        if m: extruda([(-.56,0),(-.33,.29),(.33,.29),(.56,0),(.33,-.29),(-.33,-.29)],.1,pl('#7CC4EA'),(x,-.09,z),b=.03); esfera(.15,pl('#1E9BD7'),(x,-.16,z),(1.5,.5,.6))
    esp(-1.2,2.2,True); esp(1.2,2.2,False)
    with grupo((.0,-.9,-.0)): [(extruda([(-.56,0),(-.33,.29),(.33,.29),(.56,0),(.33,-.29),(-.33,-.29)],.1,pl(c),(x,-.2,.35),(-.2,0,r),b=.03),[cil(.09,.3,pl(c),(x+q,.0,.35),rot=(-PI/2,0,0)) for q in (-.33,.33)]) for x,c,r in ((-.9,'#0B9A6D',.2),(.35,'#F2B632',-.2),(1.5,'#7CC4EA',.15))]; q=caixa(20,3,.3,madeira(),(0,0,-.3),.02); q['fixo']=1
@c4('trava-gaveta-armario', None, dire=(-.3,-1,.3), quadro=(.1,0,1.75,5.6))
def _():
    m=liso('#F1F4F8',.4,coat=.2); g=caixa(8,2.5,7,liso('#D5DEE8',.6),(0,1.5,-1.6),.03); g['fixo']=1; [caixa(3.9,.18,3.0,m,(s*1.98,.2,-1.5),.05) for s in (-1,1)]; [caixa(7.85,.18,1.5,m,(0,.2,z),.05) for z in (1.56,3.12)]; [tubo([(s*.35,.1,-.2),(s*.35,-.15,-.2),(s*.35,-.15,1.0),(s*.35,.1,1.0)],.05,aco(.25),canto=.1) for s in (-1,1)]; [tubo([(-.9,.1,z),(-.9,-.15,z),(.9,-.15,z),(.9,.1,z)],.05,aco(.25),canto=.1) for z in (2.7,4.2)]
    c=pl('#F8FAFC'); d=pl('#1E9BD7')
    [caixa(.62,.14,.62,c,(x,.05,1.75),.1,6) for x in (1.35,)]; caixa(.62,.14,.62,c,(1.35,.05,.45),.1,6); caixa(.3,.07,1.25,liso('#7CC4EA',.5),(1.35,-.06,.75),.03); caixa(.46,.16,.4,d,(1.35,-.1,1.86),.07,5); disco(.1,.04,B,(1.35,-.18,2.06),(PI/2,0,0))
    [caixa(.62,.14,.62,c,(s*.72,.05,-.35),.1,6) for s in (-1,1)]; caixa(1.6,.07,.3,liso('#7CC4EA',.5),(0,-.24,-.19),.03); caixa(.4,.2,.46,d,(-.72,-.12,-.27),.07,5)
@c4('protetor-de-quina', None, dire=(-.55,-1,.6), quadro=(-.55,-.7,1.45,4.6))
def _():
    w=madeira('#D8B083','#BE9263',.6); f=caixa(40,40,.2,liso('#DCE3EA',.8),(0,6,-3.2),0); f['fixo']=1; caixa(7,5,.35,w,(3.0,2.1,1.2),.03); caixa(.5,.5,4.2,w,(0,.1,-3.0),.03); s=liso('#7CC4EA',.55,sss=.1)
    [caixa(a,b,.62,s,p,.13,7) for a,b,p in ((1.2,.32,(.0,-.52,1.07)),(.32,1.2,(-.62,.05,1.07)))]; esfera(.3,s,(-.56,-.47,1.38),(1,1,1.05)); caixa(1.05,1.05,.13,s,(.0,.12,1.53),.05,5)
    [caixa(.72,.72,.2,liso(c,.55,sss=.1),(x,y,1.56),.09,6,rot=(0,0,r)) for x,y,c,r in ((1.55,.35,'#F2B8A0',.3),(2.35,.75,'#F6D56A',-.2))]
@c4('trocador-portatil', dire=(0,-1,.8), ocupa=.9)
def _():
    t=tecido('#6E8FB0',34,.5,.3); i=liso('#EAF3FA',.45,coat=.15); macio(caixa(3.0,4.2,.14,t,(-.4,.4,0),.06,5),.03,.8,2); macio(caixa(2.8,4.0,.08,i,(-.4,.4,.11),.03,4),.03,.8,2); macio(cil(.32,1.7,liso('#FFFFFF',.8,sheen=.3),(-1.25,1.85,.42),rot=(0,PI/2,0),b=.15),.03,.5,1)
    [estrela(c,(x,y,.2),r,.24,.02,liso(c,.7)) for x,y,c,r in ((-1.3,-.6,'#BFE0F2',.2),(-.2,.3,'#F7D9C4',.5),(.5,-.9,'#CFE8D8',.1),(-1.1,.7,'#F7E6B0',.7))]; pilha_fraldas((1.95,1.0,0),3,.1,w=1.25); lencos((1.95,-1.0,0),.25,'#0B9A6D',w=1.6,d=1.05)
