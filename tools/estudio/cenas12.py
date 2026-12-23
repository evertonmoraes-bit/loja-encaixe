# Banners das vitrines (16:9). O assunto fica à direita: à esquerda entra o texto, e o recorte quadrado da direita vira o cartão do celular.
from pecas3 import *
B = dict(dof=(9,0))

@cena(None, '#1D2E57', dire=(0,-1,.2), quadro=(.28,.4,2.2,7.2), **B)
def mais_vendidos():
    f = 3.0
    for x,h,c,n in ((f-2.05,1.55,'#33508F','2'),(f,2.35,'#F4F6F9','1'),(f+2.05,1.05,'#33508F','3')): caixa(2.0,2.0,h,liso(c,.4,coat=.2),(x,.4,0),.07,5); texto(n,1.0,liso('#1D2E57' if n=='1' else '#F8FAFC',.5),(x,-.62,h*.5),ext=.02)
    fone((f-2.05,.4,1.55),-.3,.86,'#F1F5F9','#CBD5E1'); caixasom((f,.4,2.35),-.2,1.25,'#E8EDF3'); 
    with grupo((f+2.05,.4,1.05),-.2,.82): garrafa_esporte((0,0,0),0,1,'#0B9A6D','#F2B632')
    bisnaga((f-3.55,-.3,0),.1,.82,'#F8FAFC','#F59E0B',('PROTETOR','FPS 70'),'#1B2B4D','#F59E0B')
CENAS['b-mais-vendidos'] = CENAS.pop('mais_vendidos')

@cena(None, '#D7E4F1', dire=(0,-1,.3), quadro=(.6,.2,2.2,7.6), **B)
def achadinhos():
    f = 3.0; cubo(f-1.75,.9,1.9,1.8,2.1,'#F8FAFC'); cubo(f+.25,1.2,1.9,1.8,3.0,'#1E63B0'); cubo(f+2.25,.9,1.9,1.8,1.5,'#F8FAFC'); cubo(f-.75,-1.0,2.2,1.6,.75,'#0B9A6D'); cubo(f+1.7,-1.0,2.2,1.5,.5,'#1B2B4D')
    with grupo((f-1.75,.85,2.1),-.25,.92): rolo_fita((0,0,.95),(PI/2,0,0),.92,'#C2282E')
    trena((f+.35,1.0,3.0),.15,.86,L=.75); compressor((f+2.25,.85,1.5),-.25,.85); [pilha((f-1.4+i*.62,-1.0,.75),(0,0,0),.82,'#1B2B4D','#D9A441') for i in range(3)]
    with grupo((f+1.7,-1.0,.5),0): [sabonete((0,0,i*.44),.15-.2*i,('#FAF7F2','#FBE9E4')[i%2]) for i in range(2)]
    aerossol((f-3.35,-.2,0),-.2,.92,'#1E63B0')
CENAS['b-achadinhos'] = CENAS.pop('achadinhos')

@cena(None, '#A9D6EF', dire=(0,-1,.3), quadro=(.46,.3,1.9,7.7), **B)
def tendencias():
    chao_areia(); f = 3.0; caixa_termica((f-.75,.7,-.05),-.18,.86); ventilador_mesa((f+2.45,1.25,-.02),-.25,1.08); garrafa_esporte((f+1.6,-1.25,-.02),.2,.92,'#1B2B4D','#0B9A6D'); bisnaga((f-2.15,-1.55,-.02),.15,.85,'#F8FAFC','#F59E0B',('PROTETOR','FPS 70'),'#1B2B4D','#F59E0B'); oculos((f-.15,-1.95,.0),.15,.75,'#8A3B4C')
    with grupo((f-3.1,.35,.0),.3): [sup(lambda u,v,k=k: (.62*math.sin(PI*v)*math.cos((k+u)*PI/3),.62*math.sin(PI*v)*math.sin((k+u)*PI/3),.6+.62*math.cos(PI*v)),10,20,liso(('#DC2626','#F8FAFC','#1E63B0','#F8FAFC','#D9A441','#F8FAFC')[k],.35,coat=.4)) for k in range(6)]
CENAS['b-tendencias'] = CENAS.pop('tendencias')

@cena(None, '#F2B632', dire=(0,-1,.24), quadro=(.65,.2,2.0,6.7), **B)
def ofertas():
    f = 3.0; sacola((f-1.35,.7,0),.18,2.1,1.0,2.75,'#1B2B4D'); sacola((f+1.05,1.15,0),-.14,2.2,1.05,3.2,'#F8FAFC','#1B2B4D'); presente((f+2.45,-.45,0),.35,1.35,1.05,'#FFF7E0','#1B2B4D'); etiqueta((f+.35,-1.0,0),(-.14,0,-.12),.82,'#0F172A'); presente((f-1.75,-1.2,0),-.3,1.0,.72,'#0B9A6D','#F8FAFC')
CENAS['b-ofertas'] = CENAS.pop('ofertas')

@cena(None, '#DCE7F2', dire=(0,-1,.22), quadro=(.75,.2,2.05,7.0), **B)
def comparar():
    f = 3.0; pedestal(f-2.05,.4,1.3,1.0,'#1B2B4D'); pedestal(f+2.05,.4,1.3,1.0,'#0B9A6D'); [fone((f+s*2.05,.4,1.0),-.25,.98,'#F4F6F9','#CBD5E1') for s in (-1,1)]; [caixa(.95,.28,.24,liso('#0F172A',.4,coat=.2),(f,-.35,z),.06) for z in (1.75,2.25)]; lupa((f+.1,-1.75,.95),(-.12,.5,0),.62)
CENAS['b-comparar'] = CENAS.pop('comparar')

# imagem padrão: produto cadastrado no painel sem foto
@cena(ocupa=.86)
def padrao():
    sacola((-.35,.35,0),.2,2.3,1.1,2.9,'#1B2B4D'); presente((1.45,-.55,0),-.25,1.25,.95,'#FFFFFF','#0B9A6D')
