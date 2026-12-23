# Mais vendidos: utilidades, infantil e acessórios automotivos
from pecas2 import *

@cena(dire=(0,-1,.72), quadro=(-.05,.0,.4,7.3))
def filtro():
    with grupo((-.05,.05,0),.5,1.0):
        filtro_linha((0,0,0),0,5); W = 6.2; plugue((-W/2+.66,0,.64),-.4,'#1B2B4D',1.1); x = -W/2+.66+2.0; caixa(.72,.7,.7,liso('#F8FAFC',.35,coat=.2),(x,0,.64),.14,6); caixa(.24,.012,.08,liso('#0F172A',.5),(x,-.352,1.0),.01)
    celular((1.55,-1.35,.07),.75,-PI/2,.86)
CENAS['clamper-energia-5'] = CENAS.pop('filtro')

@cena('pedra', ocupa=.92)
def alvejante():
    sache((-1.0,.35,0),-.14,1.05); dobrada(2.1,1.6,1.35,'#FFFFFF',(1.45,.75,0),-.1,4); dobrada(1.95,1.45,.34,'#9DC3E6',(1.42,.72,1.35),.05,1)
    with grupo((.75,-1.0,0),.0): po(.75,.34); medidor((.0,.02,.12),.95,.9)
CENAS['percarbonato-de-sodio'] = CENAS.pop('alvejante')

@cena(ocupa=.94)
def extratora_():
    s = tecido('#C9D3DF',38,.7,.4); q = caixa(9,3.4,1.5,s,(2.6,2.2,.35),.45,9); q['fixo'] = 1; e = caixa(9,1.2,4.2,s,(2.6,4.1,.6),.5,9); e['fixo'] = 1; b = caixa(1.3,3.6,2.5,s,(-2.3,2.2,.2),.5,9); b['fixo'] = 1
    extratora((-.75,-.6,0),-.24,1.0); m = liso('#334155',.45); tubo([(.55,-.35,.55),(1.4,-.55,.3),(2.3,-.5,.25),(2.95,.0,1.0),(3.05,.75,2.1),(2.85,1.6,2.85),(2.3,2.02,2.8)],.13,m,suave=True); [aro(.135,.012,liso('#1E293B',.5),(0,0,0)) for _ in ()]
    bocal((1.05,1.3,1.98),(-1.05,.0,-1.05),.82)
CENAS['extratora-wap-spot-cleaner'] = CENAS.pop('extratora_')

@cena('pedra', ocupa=.92)
def rodo():
    a = aco(.2); cuba = abre(caixa(4.4,2.2,1.4,a,(.2,1.65,-1.32),.4,8),.05) if 0 else None
    azulejos(24,12,1.25,'#E3EBF3',2.7); torneira((1.35,1.7,0),.1,1.0); rodinho((-.75,-1.15,0),-.42,1.2); 
    with grupo((1.35,-.55,0),.25): macio(caixa(1.15,.8,.36,liso('#F2C53D',.95,bump=1,esc=9),(0,0,0),.08),.02,.2,1); caixa(1.16,.81,.09,liso('#0B7A5B',1,bump=1,esc=30),(0,0,.34),.03)
    gotas(70,(-2.4,2.2,-1.9,.9),0,(.02,.075),((1.35,-.55,.8),))
CENAS['rodo-de-pia-sanremo'] = CENAS.pop('rodo')

@cena(ocupa=.92)
def algodao_():
    z = 0
    for i in range(9): algodao((-1.0+random.uniform(-.03,.03),.25+random.uniform(-.03,.03),z),random.uniform(-.06,.06)); z += .145
    z = 0
    for i in range(5): algodao((.3+random.uniform(-.03,.03),.35+random.uniform(-.03,.03),z),.12+random.uniform(-.06,.06)); z += .145
    algodao((-.35,-.95,.02),.35); algodao((.28,-.75,.1),-.2,(.12,.0)); dobrada(1.9,1.5,.75,'#BFE0F2',(1.65,1.15,0),-.08,3); patinho((1.55,-.35,0),-.35,.95)
CENAS['algodao-bellacotton-baby'] = CENAS.pop('algodao_')

@cena(ocupa=.9)
def argolas():
    piramide((-.55,.3,0),0,1.08); aro(.52,.2,liso('#1E63B0',.28,coat=.4),(1.35,-.75,.2),n=64,res=8) if 0 else None
    c = [('#F2B632','A'),('#1E63B0','B'),('#0B9A6D','C')]
    for (cor,l),(x,y,z,r) in zip(c,[(1.35,.1,0,.2),(2.05,.5,0,-.25),(1.68,.32,.72,.05)]):
        with grupo((x,y,z),r): caixa(.72,.72,.72,liso(cor,.4,coat=.3),(0,0,0),.07,4); texto(l,.46,liso('#FFFFFF',.5),(0,-.363,.36))
    esfera(.36,liso('#EE7B4A',.3,coat=.4),(.95,-1.0,.36))
CENAS['piramide-de-argolas'] = CENAS.pop('argolas')

@cena(dire=(0,-1,.62), ocupa=.93)
def massinha():
    pote_massa((-1.25,.75,0),0,'#EE5A6A'); pote_massa((-.05,.95,0),0,'#F2B632'); pote_massa((1.15,.75,0),0,'#1E9BD7',aberto=True); pote_massa((-.65,.85,1.24),0,'#0B9A6D') if 0 else None
    with grupo((.15,-1.85,.24),.12): w = madeira('#E2BC8A','#C4935C',1.2,'x'); cil(.24,2.2,w,(-1.1,0,0),.04,rot=(0,PI/2,0)); [cil(.1,.42,liso('#C94C6E',.35,coat=.3),(x,0,0),.04,rot=(0,PI/2,0)) for x in (-1.5,1.08)]
    estrela('#EE5A6A',(-1.6,-.55,0),.2,.52); estrela('#F2B632',(1.75,-.55,0),.1,.46,pontas=8,dentro=.78)
    P=[(.42*(16*math.sin(t)**3)/16,.42*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16) for t in np.linspace(0,2*PI,48)[:-1]]
    with grupo((-.45,-.55,0),-.1): extruda(P,.18,liso('#1E9BD7',.75,bump=.25,esc=12),(0,0,.09),(-PI/2,0,0),b=.05)
    tubo([((.1+.055*t)*math.cos(t)+.72,(.1+.055*t)*math.sin(t)-.55,.13) for t in np.linspace(0,2*PI*1.35,70)],.13,liso('#0B9A6D',.75,bump=.25,esc=12),res=8)
CENAS['play-doh-fabrica-divertida'] = CENAS.pop('massinha')

@cena('pedra', ocupa=.93)
def compressor_():
    pneu((1.0,1.7,1.72),(PI/2-.1,0,-.35),1.15); compressor((-1.0,-.1,0),-.16,1.0); bola((1.55,-.55,.62),.62)
CENAS['compressor-de-ar-mibee'] = CENAS.pop('compressor_')

@cena(None, '#C7D6E6', dire=(0,-1,.5), ocupa=.9)
def aspirador():
    banco_carro(); aspirador_mao((.1,.25,0),.32,1.0); bico((-1.55,-1.35,.27),.25,.95,'canto'); bico((.55,-1.4,.27),.1,.95,'escova')
CENAS['aspirador-wap-car'] = CENAS.pop('aspirador')

@cena('pedra', '#B9CCDF', ocupa=.9)
def vidro_():
    with grupo((.55,.95,0),-.06,rx=-.32):
        g = placa(5.4,3.6,.1,.35,liso('#35587F',.06,coat=.6),(0,0,1.85),b=.03); m = vidro('#F4FBFF',0,1.33)
        for k in range(330):
            x,z = random.uniform(-2.55,2.55),random.uniform(.25,3.5); r = random.uniform(.035,.135)
            if (x-.35)**2/2.1+(z-2.0)**2/.55 > 1 or r < .05: esfera(r,m,(x,-.05,z),(1,.55,1.08),seg=18)
        o = aro(2.68,.02,liso('#0F172A',.6),(0,0,0)) if 0 else None
    frasco_aplicador((-1.0,-.75,0),-.12,1.15)
    with grupo((1.25,-1.0,0),.3): dobrada(1.6,1.15,.4,'#F2B632',(0,0,0),0,2)
CENAS['glaco-repelente-de-chuva'] = CENAS.pop('vidro_')
