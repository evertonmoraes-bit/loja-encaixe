# Mais vendidos, segunda leva: tecnologia
from pecas3 import *

@cena('pedra', ocupa=.9)
def tws_():
    estojo_fone((-.55,.55,0),-.3,1.3); tws((.9,-.75,.1),(0,.05,PI-.75),1.35); tws((1.75,-.45,.1),(0,-.05,.35),1.35)
    livro(1.7,1.15,.2,'#D9A441',(1.75,1.35,0),.2); planta((1.75,1.35,.2),.36,.62,'#F8FAFC',15,.8)
CENAS['fone-soundcore-p20i'] = CENAS.pop('tws_')

@cena(dire=(0,-1,.42), quadro=(0,.2,1.55,7.4))
def streaming():
    tv((0,1.6,0),0,6.6,3.7); controle((-1.15,-1.15,0),-.55,1.05)
    with grupo((1.35,-1.0,0),.4,1.15): caixa(1.75,.55,.24,liso('#1B2334',.4,coat=.2),(0,0,0),.09,6); caixa(.42,.36,.15,aco(.2),(1.02,0,.045),.02); cil(.04,.02,brilho('#F8FAFC',3),(-.62,0,.235),.005)
CENAS['roku-streaming-stick'] = CENAS.pop('streaming')

@cena('pedra', dire=(0,-1,.58), ocupa=.93)
def impressora_():
    impressora((-.1,.8,0),-.26,1.0); planta((2.55,1.9,0),.45,.85,'#F8FAFC',16,1.1)
CENAS['epson-ecotank-l3250'] = CENAS.pop('impressora_')

@cena('pedra', ocupa=.92)
def gamer():
    fone((-.35,.55,0),-.5,1.05,'#171C28','#0B9A6D')
    with grupo((-.35,.55,0),-.5,1.05): tubo([(-1.35,-.1,.62),(-1.4,-.6,.45),(-1.15,-1.25,.36),(-.62,-1.5,.42)],.035,liso('#0B0E15',.5),suave=True); macio(esfera(.17,liso('#0B0E15',.95,bump=.6,esc=20),(-.52,-1.54,.43),(1.3,1,1)),.01,.2,1)
    teclado((.5,2.35,0),.0,10,4,'#334155','#0F172A'); caneca(liso('#0B9A6D',.3,coat=.4),(1.55,-.35,0),-.5,.42,.9)
CENAS['headset-jbl-quantum-100'] = CENAS.pop('gamer')

@cena(None, '#DDE6F0', dire=(0,-1,.85), quadro=(.1,.05,.3,6.6))
def ssd_():
    g = grupo((.3,1.4,-.12),-.1)
    with g: pass
    placa_mae((.3,1.1,-.12),-.12); ssd((-.15,-.75,.16),.16,1.15)
    with grupo((2.35,-.45,.13),.5): chave_fenda((0,0,0),0,2.1,'#D97706')
    p = caixa(40,40,.2,liso('#E7EDF4',.6),(0,0,-.34),0); p['fixo'] = 1
CENAS['ssd-kingston-nv3-1tb'] = CENAS.pop('ssd_')

@cena('madeira', dire=(.42,-1,.3), quadro=(.35,.2,2.1,8.0))
def braco():
    a = liso('#171B24',.4,metal=.3); e = aco(.25); monitor((-1.05,.35,2.85),-.12,5.2,3.0); P = (3.0,1.5)
    with grupo((P[0],P[1],0)): caixa(1.05,1.15,.2,a,(0,0,0),.06); cil(.18,1.9,e,(0,0,.2)); cil(.3,.5,a,(0,0,1.35),.06); cil(.21,.12,a,(0,0,2.1),.04)
    E = (2.35,-.15); tubo([(P[0],P[1],1.6),(E[0],E[1],1.6)],.2,a); cil(.29,.62,a,(E[0],E[1],1.36),.07)
    tubo([(E[0],E[1],1.98),(.1,.75,2.95)],.22,a); tubo([(E[0]-.2,E[1]+.1,1.72),(.3,.7,2.5)],.075,e); tubo([(.1,.75,2.95),(-.95,.6,2.85)],.15,a)
    teclado((-1.35,-1.75,0),.0,10,3)
CENAS['suporte-monitor-elg-f80n'] = CENAS.pop('braco')

@cena(ocupa=.92)
def suporte():
    a = aco(.24)
    with grupo((-.2,.35,0),-.32):
        caixa(3.0,2.3,.09,a,(0,.1,0),.04,5); [tubo([(k*1.05,.95,.08),(k*1.05,-.35,1.0),(k*1.05,.35,1.72)],.09,a,canto=.1) for k in (-1,1)]; tubo([(-1.05,-.35,1.0),(1.05,-.35,1.0)],.09,a)
        with grupo((0,.15,1.55),0,rx=.2): caixa(3.0,2.4,.08,a,(0,0,0),.04,5); [caixa(.3,.1,.24,a,(k*1.0,-1.2,0),.03) for k in (-1,1)]; notebook((0,.02,.09),0,0,1.0)
    caneca(liso('#1B2B4D',.3,coat=.4),(2.05,-.85,0),-.5,.42,.9); planta((2.35,.95,0),.42,.75,'#F8FAFC',15,.95)
CENAS['suporte-notebook-aluminio'] = CENAS.pop('suporte')

@cena('pedra', ocupa=.88)
def celulares():
    celular_costas((.75,.55,.0),.28,-.1); celular_frente((-.6,-.05,.0),-.14,-.08); livro(1.8,1.2,.22,'#1E2F52',(1.55,-.95,0),.35); 
    with grupo((1.5,-.95,.22),.6): caixa(.62,.62,.6,liso('#F8FAFC',.35,coat=.2),(0,0,0),.12,6); cil(.05,.2,aco(.2),(-.12,0,.6)); cil(.05,.2,aco(.2),(.12,0,.6))
CENAS['galaxy-a17'] = CENAS.pop('celulares')
