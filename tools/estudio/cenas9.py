# Mais vendidos, segunda leva: casa e cozinha
from pecas3 import *

@cena('pedra', ocupa=.92)
def liqui_():
    liqui((-.45,.45,0),-.3); [mirtilo((x,y,0),r) for x,y,r in ((1.1,-.75,.17),(1.42,-.95,.16),(1.25,-1.2,.17),(.85,-1.1,.15),(1.62,-1.3,.16),(1.05,-1.45,.15))]; morango((1.75,-.45,0),.27,(1.85,0,.4)); morango((-1.75,-.85,0),.27,(1.85,0,-.4)); banana((1.95,.75,0),.5); banana((1.9,.98,.05),.62,'#F4D24A')
CENAS['liquidificador-oster-1400'] = CENAS.pop('liqui_')

@cena(None, '#E9EFF6', dire=(0,-1,1.25), ocupa=.95, dof=(8,0))
def faqueiro():
    b = caixa(30,30,.3,madeira('#E3C29A','#CDA679',.5,'x'),(0,0,-.3),0); b['fixo'] = 1; a = aco(.12); caixa(5.4,4.6,.07,tecido('#1B2B4D',34,.5,.3),(0,0,0),.03)
    for l,(tipo,L,x0) in enumerate((('garfo',2.05,-2.0),('faca',2.1,-.68),('colher',2.0,.62),('colher',1.5,1.95))):
        for k in range(6): talher(tipo,a,(x0-.42+(k%3)*.4,1.12-(k//3)*2.25+(-.05*(k%3)),.17 if tipo=='colher' else .07),(0,0,0),L)
CENAS['faqueiro-tramontina-buzios'] = CENAS.pop('faqueiro')

@cena(ocupa=.92)
def pressao():
    panela_pressao((-.55,.45,0),-.38,1.0); bacia((1.75,-.75,0),.72,.5) ; enche(.62,0,.36,ico(2),(.075,.095,.07),graos_mat(('#4A2318','#6B3524','#351811'),.25,.5),300,(1.75,-.75,.1),liso('#2B1511',.8),redondo=True)
    for x,y,r in ((-1.75,-1.05,.3),(-1.15,-1.3,.26)): o = torno([(0,0),(r*.5,.0),(r,r*.7),(r*.9,r*1.25),(r*.35,r*1.7),(r*.16,r*2.3),(0,r*2.35)],liso('#EFE4F0',.45,coat=.2),(x,y,0))
    [folha(liso('#5C7F45',.6),(x,y,.03),(.05,0,r),.8,.24,.12) for x,y,r in ((.35,-1.35,.5),(.75,-1.45,2.3))]
CENAS['panela-pressao-tramontina'] = CENAS.pop('pressao')

@cena('pedra', ocupa=.94)
def vidros():
    T = '#1B2B4D'; W,D,H = 2.05,1.45,.82; pote_vidro(-1.12,.85,W,D,H,-.05,arroz,T); pote_vidro(-1.12,.85,W,D,H,-.02,feijao,T,1.0); pote_vidro(-1.1,.85,W,D,H,-.06,cenoura,T,2.0); pote_vidro(1.15,.9,W,D,H,.06,milho,T); pote_vidro(1.15,.9,W,D,H,.02,ervilha,T,1.0)
    pote_vidro(.15,-1.05,W,D,H,.1,salada,None); 
    with grupo((1.95,-1.05,0),-.35): caixa(W+.1,D+.1,.14,liso(T,.4,coat=.15),(0,0,0),.1,6); caixa(W-.35,D-.35,.05,liso(T,.4),(0,0,.12),.03)
CENAS['potes-de-vidro-640ml'] = CENAS.pop('vidros')

@cena(ocupa=.9)
def quencher_():
    quencher((-.55,.25,0),-.45,1.08); livro(2.2,1.5,.26,'#1E2F52',(1.45,.75,0),-.18); livro(1.95,1.35,.22,'#F3F0EA',(1.45,.75,.26),.06); oculos((1.35,-.85,0),.3,.78,'#8A3B4C'); planta((1.55,.85,.48),.36,.62,'#F8FAFC',15,.85)
CENAS['copo-stanley-quencher'] = CENAS.pop('quencher_')

@cena(ocupa=.92)
def forno_():
    forno((-.2,.6,0),-.3,1.0); 
    with grupo((1.75,-1.15,0),.2): prato(liso('#F8FAFC',.25,coat=.4),(0,0,0),r=.95); [caixa(.62,.14,.14,liso('#E9B44C',.6,bump=.4,esc=16),(random.uniform(-.3,.3),random.uniform(-.3,.3),.12+i*.045),.03,rot=(0,0,random.random()*3)) for i in range(11)]
CENAS['air-fryer-oven-mondial'] = CENAS.pop('forno_')

@cena(ocupa=.9)
def cafe_():
    cafeteira((-.5,.6,0),-.3,1.0); caneca(liso('#F8FAFC',.25,coat=.4),(1.55,-.35,0),-.5,.46,.92); enche(.95,.95,.16,ico(2),(.085,.06,.045),graos_mat(('#3F2415','#5C3520','#2C170D'),.3,.35),120,(1.0,-1.35,0),liso('#23110A',.8),redondo=True) if 0 else [esfera(.1,liso('#3F2415',.35,coat=.2),(x,y,.055),(1.25,.85,.6),(0,0,r)) for x,y,r in [(.7+.9*random.random(),-1.75+.7*random.random(),random.random()*3) for _ in range(26)]]
CENAS['cafeteira-oster-2day'] = CENAS.pop('cafe_')

@cena('pedra', ocupa=.9)
def agua():
    purificador((-.55,.6,0),-.3,1.0); a = -.3; copo_vidro((-.55-1.3*math.sin(.3),.6-1.33*math.cos(.3),.17),.32,.95,.7)
    copo_vidro((1.45,-.45,0),.4,1.2,.75); gelo((1.4,-.42,.72),.26,.4,.2); limao((2.05,-1.05,0),.27,'#8DB83A',(PI/2,0,.9)); limao((1.55,-1.35,0),.27,'#8DB83A',(PI/2,0,-.4))
CENAS['purificador-electrolux'] = CENAS.pop('agua')

@cena(None, dire=(.1,-1,.2), quadro=(.35,0,3.15,7.9))
def aspirar():
    f = caixa(40,30,.4,madeira('#D8B083','#BE9263',.45,'x'),(0,-9,-.4),0); f['fixo'] = 1; w = caixa(40,.3,20,liso(PAREDE,.85),(0,3.4,0),0); w['fixo'] = 1; r = caixa(40,.16,.8,PL(),(0,3.2,0),.04); r['fixo'] = 1
    t = caixa(5.6,3.0,.1,tecido('#C9D3DF',30,.9,.4),(.9,.1,0),.05); aspirador_vertical((-.35,-.05,.1),-.35,1.0)
    planta((2.55,1.7,0),.62,1.25,'#F8FAFC',22,2.4)
CENAS['aspirador-electrolux-stk15'] = CENAS.pop('aspirar')

@cena(None, dire=(0,-1,.72), quadro=(.1,.1,.45,6.9))
def tapete():
    f = caixa(40,30,.4,liso('#E6ECF2',.3,coat=.2),(0,0,-.4),0); f['fixo'] = 1; [caixa(.05,30,.012,liso('#CBD5E1',.6),(x*2.4+.5,0,-.004),.003).__setitem__('fixo',1) for x in range(-6,7)]; [caixa(40,.05,.012,liso('#CBD5E1',.6),(0,y*2.4+1.1,-.004),.003).__setitem__('fixo',1) for y in range(-5,6)]
    with grupo((-.15,-.15,0),-.14): caixa(4.7,3.05,.14,liso('#9AA1AC',.95,bump=.35,esc=60),(0,0,0),.07,5); pegada((-.55,-.05,.141),.12,1.0,True); pegada((.55,.1,.141),-.12,1.0)
    rolinho(.42,1.9,'#F8FAFC',(1.75,1.95,.44),(0,PI/2,.1)); rolinho(.42,1.9,'#0B7A5B',(1.7,1.55,1.05),(0,PI/2,.05)) if 0 else None; planta((-2.2,2.1,0),.5,.95,'#F8FAFC',17,1.25)
CENAS['tapete-diatomita-lyor'] = CENAS.pop('tapete')
