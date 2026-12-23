# Mais vendidos: tecnologia, casa e cozinha
from pecas2 import *

@cena(ocupa=.9)
def caixa_de_som():
    livro(3.3,2.3,.36,'#1E2F52',(-.35,.15,0),.12); livro(2.95,2.1,.32,'#D9A441',(-.3,.1,.36),-.06)
    caixasom((-.35,.1,.68)); planta((2.0,.75,0),.5,.95,'#F8FAFC',18,1.25); caneca(liso('#F8FAFC',.25,coat=.4),(1.75,-.95,0),-.6,.42,.9)
CENAS['echo-dot'] = CENAS.pop('caixa_de_som')

@cena(ocupa=.9)
def pulseira_():
    pulseira((-.55,.1,0),-.42,1.05); halter((1.35,.55,0),.5,1.1); rolinho(.42,2.1,'#EDF1F5',(1.35,-.75,.44),(0,PI/2,.25))
CENAS['galaxy-fit3'] = CENAS.pop('pulseira_')

@cena('pedra', ocupa=.88)
def fone_():
    fone((-.2,.45,0),-.5); celular((-.35,-1.75,.07),-.28,-PI/2)
    caneca(liso('#1B2B4D',.3,coat=.4),(1.95,.95,0),.6,.42,.9)
CENAS['jbl-tune-530bt'] = CENAS.pop('fone_')

@cena('pedra', dire=(0,-1,.68), ocupa=.93)
def mouse_():
    teclado((-.4,2.35,0),.0,11,5); mouse((.15,-.25,0),-.62,1.35)
    with grupo((-1.95,-.75,0),.5): caixa(.42,.36,.17,liso('#2B3342',.5),(0,0,0),.05); parede_fina(caixa(.34,.36,.13,aco(.2),(0,-.33,.02),.015),.02)
    with grupo((2.2,-.6,0),-.25): caixa(1.05,1.05,.18,liso('#F6D56A',.85),(0,0,0),.012)
CENAS['mouse-logitech-m170'] = CENAS.pop('mouse_')

@cena(ocupa=.9)
def camera_():
    camera_wifi((-.35,-.1,0),-.22,1.12,.06); quadrinho(1.7,2.2,(1.35,1.5,0),-.12,-.12); livro(1.5,1.1,.24,'#1E2F52',(1.7,.05,0),.2); planta((1.65,.05,.24),.34,.62,'#D9A441',14,.8)
CENAS['camera-tapo-c210'] = CENAS.pop('camera_')

@cena(ocupa=.93)
def potes12():
    T, V = '#7D8898', '#AEB8C5'; q = lambda x,y,w,h,rot,c,z=0: potinho(x,y,w,w,h,rot,c,T,V,z)
    q(-2.05,.85,1.18,2.35,-.1,massa); q(-.68,.95,1.18,1.7,-.04,arroz); q(-.68,.95,1.02,.72,.02,lentilha,1.92); q(.68,.95,1.18,1.7,.04,feijao); q(.68,.95,1.02,.72,-.03,milho,1.92); q(2.05,.85,1.18,2.35,.1,aveia)
    q(-1.75,-.75,1.0,.85,-.14,ervilha); q(-.58,-.85,1.0,.85,-.05,cafezinho); q(.58,-.85,1.0,.85,.05,milho); q(1.75,-.75,1.0,.85,.14,lentilha); q(-1.2,-.78,.86,.6,-.08,aveia,1.06); q(1.2,-.78,.86,.6,.08,feijao,1.06)
CENAS['potes-electrolux'] = CENAS.pop('potes12')

@cena(ocupa=.9)
def bowls():
    bacia((-.95,.75,0),1.5,1.15,'#5B6B82'); bacia((-.95,.75,1.24),1.22,.95,'#1B2B4D'); bacia((-.95,.75,2.28),.95,.72,'#9DB2C9'); bacia((1.35,-.35,0),1.25,.95)
    for x,y,z,f in [(.9,-.6,.5,'l'),(1.75,-.55,.5,'m'),(1.3,.05,.5,'l'),(1.35,-.75,.85,'m'),(1.05,-.1,.95,'l'),(1.75,-.1,.9,'l')]: laranja((x,y,z),.34) if f=='l' else maca((x,y,z),.33)
    for x,y,r in [(-.7,-1.15,.4),(-.25,-1.35,1.5),(-1.15,-1.3,2.4)]: morango((x,y,0),.23,(1.85,0,r))
CENAS['bowls-electrolux'] = CENAS.pop('bowls')

@cena(ocupa=.92)
def garrafa_():
    garrafa_esporte((-.5,.15,0),-.25,1.05); dobrada(2.2,1.7,.75,'#EDF1F5',(1.35,.75,0),-.15,3); dobrada(2.0,1.55,.3,'#0B7A5B',(1.35,.72,.75),-.05,1)
    gelo((.45,-1.0,0),.42,.4); gelo((.98,-1.12,0),.4,1.1); gelo((.72,-.98,.4),.36,.2,.12); limao((1.75,-.75,0),.3,'#8DB83A',(PI/2,0,.9))
CENAS['garrafa-stanley'] = CENAS.pop('garrafa_')

@cena(ocupa=.93)
def mixer_():
    with grupo((-.75,.25,0)):
        pote(.68,1.95,.04,vidro('#FAFDFF'),b=.12,r2=.76); torno([(0,.07),(.62,.07),(.69,1.25),(0,1.25)],liso('#E8A33C',.35,sss=.2)); torno([(0,1.25),(.69,1.255),(.6,1.29),(.3,1.27),(0,1.3)],liso('#F0B95A',.5,bump=.4,esc=18))
        mixer((.02,.0,.16),(.03,.14,0),.95)
    with grupo((1.45,.45,0)):   # triturador
        p = liso('#1B2334',.4,coat=.2); torno([(0,0),(.78,0),(.82,.05),(.8,.14),(0,.14)],p); parede_fina(torno([(.74,.14),(.76,.2),(.86,1.15),(.86,1.2)],vidro('#FAFDFF')),.035); enche(.74,0,.62,ico(1),(.075,.06,.045),graos_mat(('#5B8F3A','#8DBB5C','#E8F0D2','#D2321F','#F6F1E0'),.4,.2),520,(0,0,.16),liso('#6C9544',.8),redondo=True); torno([(0,1.18),(.88,1.18),(.92,1.22),(.92,1.36),(.8,1.44),(.4,1.48),(.36,1.72),(.3,1.78),(0,1.78)],p)
    batedor((.55,-1.15,.3),(PI/2-.0,0,1.15),1.0); tomate((-1.75,-.7,0),.3); tomate((-1.35,-1.15,0),.26)
CENAS['mixer-elgin'] = CENAS.pop('mixer_')

@cena(dire=(0,-1,.52), ocupa=.92)
def fritadeira():
    p = liso('#15181F',.36,coat=.25); f = liso('#07090E',.55); a = aco(.22)
    with grupo((-.15,1.0,0),.46):
        caixa(3.0,3.0,3.1,p,(0,0,.06),.85,14); caixa(2.3,2.3,.1,f)
        placa(1.5,.72,.05,.3,liso('#0B0E15',.12,coat=1),(0,-1.475,2.42),b=.015)   # painel: um seletor e a escala ao lado
        with grupo((-.36,-1.5,2.42), rx=PI/2): torno([(0,0),(.3,0),(.32,.02),(.3,.04),(0,.04)],a); torno([(0,.03),(.23,.03),(.25,.06),(.22,.24),(0,.25)],liso('#CBD5E1',.3,metal=.7)); caixa(.03,.16,.02,liso('#0B0E15',.5),(0,.11,.25),.006)
        for k in range(5): caixa(.36-.05*k,.012,.035,brilho('#F59E0B' if k<3 else '#475569',1.4 if k<3 else .5),(.36-.025*k,-1.508,2.2+k*.1),.005)
        caixa(2.35,.1,1.45,f,(0,-1.47,.3),.12)
        with grupo((0,-2.45,0)):   # cesto puxado, com coxas de frango e batata rústica
            c = abre(caixa(2.3,2.3,1.05,liso('#10131A',.45),(0,0,.34),.45,10),1.0); parede_fina(c,.07,0); caixa(2.5,.18,1.45,p,(0,-1.2,.26),.09,5); caixa(.52,1.0,.3,p,(0,-1.7,1.02),.13,6); caixa(.3,.06,.12,a,(0,-2.2,1.11),.03)
            caixa(1.9,1.9,.55,liso('#3A2413',.9),(0,0,.4))
            for x,y,r,t in [(-.62,.45,.4,1.25),(.1,.6,-.5,1.3),(.72,.3,2.2,1.2),(-.55,-.35,2.7,1.25),(.25,-.25,.9,1.3),(.7,-.55,-.9,1.2)]: coxa((x,y,1.16),(t,0,r),.92)
            g = liso('#E2A33B',.6,bump=.4,esc=20)
            for k in range(26):
                with grupo((random.uniform(-.85,.85),random.uniform(-.9,.9),1.0+random.uniform(0,.18)),random.random()*6,rx=random.uniform(-.4,.4),ry=random.uniform(-.4,.4)): extruda([(-.32,0),(.32,0),(.2,.16),(-.2,.16)],.2,g,b=.03)
            for k in range(7): folha(liso('#4C7A2C',.6),(random.uniform(-.7,.7),random.uniform(-.7,.7),1.5),(random.uniform(-.2,.4),0,random.random()*6),.3,.1)
CENAS['airfryer-philips-walita'] = CENAS.pop('fritadeira')

@cena(ocupa=.93)
def ventilador30():
    ventilador_mesa((.35,.35,0),-.36,1.0); livro(1.6,1.15,.22,'#1E2F52',(-1.75,-.5,0),.25); livro(1.45,1.05,.18,'#F3F0EA',(-1.72,-.48,.22),.05)
    with grupo((-1.7,-.5,.4)): pote(.34,.95,.03,vidro('#FAFDFF'),b=.08,r2=.38); torno([(0,.05),(.31,.05),(.345,.74),(0,.74)],vidro('#F0F8FC',0,1.33)); gelo((-.05,.04,.52),.24,.4,.2); gelo((.1,-.06,.6),.22,1.2,.1); limao_ = torno([(0,0),(.22,0),(.24,.03),(.22,.06),(0,.06)],liso('#F4D028',.4),(.3,-.12,.9),rot=(PI/2-.3,0,.4))
CENAS['ventilador-mondial'] = CENAS.pop('ventilador30')
