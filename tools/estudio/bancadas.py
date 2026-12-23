# Bancadas dos posts do Instagram: uma cena comprida por assunto, em que cada parada (8 unidades) vira um slide de 1080 px.
# Uso: python bancadas.py <bancada|lista> <pixels por slide> <amostras> <saida.png> [limiar] [parada inicial-final]
#   exemplo: python bancadas.py pia 360 12 teste.png .1 2-3       final: python bancadas.py todas 1080 32 ../../posts/bancadas .04
# A câmera não tem perspectiva: assim um slide continua exatamente no outro. A quina da bancada fica sempre a 1190 px do topo (de 1350).
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas3 import *
import cenas1, cenas2, cenas3, cenas5, cenas9
from cenas2 import ROUPA
from estudio import _area
L, ALTO, QUINA, YF = 8.0, 1350, 1190, -3.2   # largura da parada, altura do slide, altura da quina (px) e frente da bancada

# ---------- peças destes posts ----------
def esponja(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc): macio(caixa(1.15,.8,.36,liso('#F2C53D',.95,bump=1,esc=9),(0,0,0),.08),.02,.2,1); caixa(1.16,.81,.09,liso('#0B7A5B',1,bump=1,esc=30),(0,0,.34),.03)
def escova_louca(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc):   # deitada, com as cerdas para baixo
        w = madeira('#D6B081','#BC9160',1.4,'x'); tubo([(.35,0,.52),(1.2,0,.6),(2.6,0,.36)],.1,w,suave=True); cil(.5,.24,w,(0,0,.42),.08)
        espalha(canudo(6),[Matrix.Translation((.4*random.random()**.5*math.cos(t),.4*random.random()**.5*math.sin(t),.22)) @ Euler((random.gauss(0,.12),random.gauss(0,.12),0)).to_matrix().to_4x4() @ Matrix.Diagonal((.016,.016,.22,1)) for t in [random.random()*2*PI for _ in range(420)]],liso('#F3EAD8',.8))
def meia(cor, loc=(0,0,0), rz=0, esc=1, punho='#F3F0EA', de_pe=False):
    P = spline([(-.36,1.9),(0,1.93),(.36,1.9),(.37,.95),(.46,.6),(.8,.42),(1.4,.3),(1.62,.04),(1.42,-.24),(.7,-.3),(0,-.26),(-.34,.06),(-.4,.8),(-.36,1.9)],70)[:-1]
    with grupo(loc, rz, esc):
        with grupo((0,0,.09), rx=0 if de_pe else -PI/2): extruda(P,.16,tecido(cor,40,.5),b=.07); extruda([(-.4,1.55),(.4,1.55),(.4,1.98),(-.4,1.98)],.19,tecido(punho,40,.5),b=.06)
def gaveta(h=1.5):
    b = liso('#F4F7FA',.4); caixa(6.6,5.4,.2,b,(0,0,-.22)); [caixa(.24,5.6,h,b,(x,0,-.22),.03) for x in (-3.4,3.4)]; caixa(7.0,.24,h-.04,b,(0,2.75,-.22),.03); caixa(7.6,.26,h+.35,liso('#1B2B4D',.4),(0,-2.85,-.4),.04)
    tubo([(-.9,-3.0,.7),(-.9,-3.28,.7),(.9,-3.28,.7),(.9,-3.0,.7)],.07,liso('#D9A441',.25,metal=1),canto=.12)
def papelao(w, d, h, txt=None, loc=(0,0,0), rz=0):
    m = liso('#CDA777',.9,bump=.15,esc=30); a = liso('#D8B78C',.9)
    with grupo(loc, rz):
        o = parede_fina(abre(caixa(w,d,h,m,(0,0,0),.03),h-.02),.06)
        for s in (-1,1):
            with grupo((s*w/2,0,h-.03),ry=s*.62): caixa(.9,d-.06,.05,a,(s*.45,0,0),.01)
        with grupo((0,-d/2,h-.03),rx=.7): caixa(w-.06,.8,.05,a,(0,-.4,0),.01)
        if txt: caixa(w*.5,.02,h*.36,liso('#F8FAFC',.7),(0,-d/2-.012,h*.3),.005); texto(txt,h*.24,liso(AZUL,.6),(0,-d/2-.03,h*.48),ext=.003,larg=w*.4)
def cacho(w, d, z, cores, n=9, semente=5):
    """monte de roupa saindo de uma caixa ou cesto"""
    r = random.Random(semente); [macio(esfera(1.0,tecido(cores[k%len(cores)],18,.7,.4),(r.uniform(-w*.27,w*.27),r.uniform(-d*.22,d*.22),z+r.uniform(-.05,.16)),(w*.3,d*.34,.42),(r.uniform(-.2,.2),r.uniform(-.2,.2),r.random()*3)),.32,.55,2) for k in range(n)]
def bandeja(w, d, loc=(0,0,0), rz=0, m=None, h=.3):
    m = m or madeira('#DDB988','#C49A64',1.2,'x')
    with grupo(loc, rz): caixa(w,d,.1,m,(0,0,0),.04); [caixa(w,.1,h,m,(0,y,0),.04) for y in (-d/2+.05,d/2-.05)]; [caixa(.1,d,h,m,(x,0,0),.04) for x in (-w/2+.05,w/2-.05)]
def lata_comida(loc=(0,0,0), rz=0, cor='#C24D3E', txt='MILHO', esc=1, r=.55, h=1.35):
    with grupo(loc, rz, esc): a = aco(.2); torno([(0,0),(r-.03,0),(r,.03),(r,.08),(r-.02,.1),(r-.02,h-.1),(r,h-.08),(r,h-.03),(r-.03,h),(r-.05,h-.04),(0,h-.04)],a); torno([(r-.012,.14),(r-.005,.15),(r-.005,h-.15),(r-.012,h-.14)],liso(cor,.4,coat=.2)); rotulo(r-.004,h*.32,h*.36,txt,.2,'#FFFFFF',AZUL,1.7)
def caixinha(w, d, h, cor, txt, loc=(0,0,0), rz=0, tinta='#FFFFFF', faixa='#F2B632'):
    with grupo(loc, rz): caixa(w,d,h,liso(cor,.5,coat=.15),(0,0,0),.03); caixa(w*.98,.012,h*.1,liso(faixa,.5),(0,-d/2-.004,h*.22),.003); texto(txt,.36,liso(tinta,.6),(0,-d/2-.012,h*.66),ext=.003,larg=w*.72)
def iogurte(loc=(0,0,0), rz=0, cor='#F8FAFC', txt='IOGURTE', tampa='#C9D1DB', esc=1, tinta=AZUL, rcor='#DCE7F2'):
    with grupo(loc, rz, esc): torno([(0,0),(.4,0),(.44,.04),(.54,1.0),(.57,1.02),(.57,1.06),(0,1.06)],liso(cor,.3,coat=.3)); cil(.58,.05,aco(.22,tampa),(0,0,1.05),.015); rotulo(.5,.28,.5,txt,.2 if len(txt)>2 else .4,rcor,tinta,1.5)
def cestinha(W, D, H, x, y, itens, rz=0):
    """organizador transparente com alça"""
    with grupo((x,y,0),rz):
        o = parede_fina(abre(caixa(W,D,H,vidro('#FAFDFE'),(0,0,0),.12,5),H-.06),.05); tubo([(-.5,-D/2,H*.75),(-.5,-D/2-.22,H*.75),(.5,-D/2-.22,H*.75),(.5,-D/2,H*.75)],.06,vidro('#F4FBFC'),canto=.12); itens()
def ovo(loc, r=.26, cor='#EBD0B4'): esfera(r,liso(cor,.5,sss=.1),(loc[0],loc[1],loc[2]+r*1.22),(1,1,1.26))
def escova_dente(loc, rx=0, ry=0, cor='#0B9A6D'):
    with grupo(loc, rx=rx, ry=ry): m = liso(cor,.35,coat=.3); tubo([(0,0,0),(0,0,1.6),(0,.02,2.1)],.06,m,suave=True); caixa(.17,.1,.55,m,(0,.02,1.95),.05); caixa(.13,.16,.42,liso('#F8FAFC',.8),(0,-.1,2.02),.02)
def movel(w, d, zs, m=None):
    """estantezinha: prateleiras nas alturas zs"""
    m = m or liso('#F8FAFC',.4); [caixa(w-.26,d-.04,.14,m,(0,0,z),.02) for z in zs]; [caixa(.14,d,zs[-1]+.16,m,(x,0,0),.03) for x in (-w/2+.07,w/2-.07)]
def cesto_roupa(cor, faixa, panos, txt, loc=(0,0,0), rz=0, esc=1, W=3.0, D=2.4, H=3.3):
    t, az = tecido(cor,18,.7,.3), tecido(faixa,18,.6,.3)
    with grupo(loc, rz, esc):
        def cp(u,v,g=0): a = 2*PI*u; c,s = math.cos(a),math.sin(a); k = 1+.06*v; return ((W/2+g)*math.copysign(abs(c)**.55,c)*k,(D/2+g)*math.copysign(abs(s)**.55,s)*k,v*H)
        macio(sup(lambda u,v: cp(u,v),100,30,t,esp=.08,fu=True),.05,1.0,1); sup(lambda u,v: cp(u,v*.24,.045),100,10,az,esp=.05,fu=True); tubo([cp(u,1,.02) for u in np.linspace(0,1,101)[:-1]],.085,az,fecha=True); (cacho(W*1.05,D,H-.02,panos,6,len(txt)) if panos else None)
        caixa(W*.66,.03,.62,liso('#FFFFFF',.6),(0,-D/2*1.035-.05,H*.46),.012); texto(txt,.36,liso(AZUL,.6),(0,-D/2*1.035-.07,H*.46+.31),ext=.003,larg=W*.56)
def empilhadas(rot, cores=ROUPA):
    p = PL('#F8FAFC',.35); az = liso('#1B2B4D',.45)
    with grupo((0,.3,0),-.34):
        for i in range(3):
            z = i*1.92; w,d,h = 4.2,2.7,1.72; parede_fina(caixa(w,d,h,vidro('#F7FBFD'),(0,0,z),.16,6),.05); caixa(w+.2,d+.2,.18,p,(0,0,z+h-.03),.08,5); caixa(w-.5,d-.5,.06,p,(0,0,z+h+.13),.03); [caixa(.12,.85,.46,az,(s*(w/2+.09),0,z+h-.34),.05) for s in (-1,1)]
            for k in range(3):
                zz = z+.08; q = 0
                while zz < z+1.4: hh = random.uniform(.24,.32); macio(caixa(1.22,2.25,hh,tecido(cores[(i*5+k*3+q*2)%len(cores)]),(-1.32+k*1.32,0,zz),hh*.45,5),.025,.7,1); zz += hh; q += 1
            caixa(1.35,.03,.46,liso('#FFFFFF',.6),(0,-1.37,z+.22),.01); texto(rot[i],.22,liso(AZUL,.6),(0,-1.392,z+.45),ext=.003,larg=1.12)
def cuba(W=4.7, D=3.0, X=0, Y=-.9):
    b = parede_fina(abre(caixa(W,D,1.7,aco(.32,escov=.04,eixo='x'),(X,Y,-1.72),.32,6),1.66-1.72+1.7),.05,1); torno([(0,-1.66),(.24,-1.66),(.27,-1.63)],aco(.15),(X,Y,0)); bpy.context.scene['furo'] = [X,Y,W,D]; return b
def bica_flexivel():
    """torneira gourmet: a mesma do site, sem a bancada"""
    a = aco(.1); p = liso('#141B2B',.5); cil(.34,.07,a,b=.02); cil(.21,1.35,a,(0,0,.05),.03); cil(.25,.12,a,(0,0,1.36),.03); tubo([(.18,0,.85),(.6,0,.98),(.92,0,1.12)],.05,a); esfera(.075,a,(.94,0,1.13))
    P = [(0,0,1.45),(0,0,2.9),(0,-.12,3.55),(0,-.6,4.15),(0,-1.2,4.2),(0,-1.7,3.8),(0,-1.88,3.2),(0,-1.9,2.75)]; C = spline(P,130); tubo(C,.115,p)
    for k in range(0,len(C)-2,2): q,v = Vector(C[k]),Vector(C[k+1]); t = (v-q).normalized(); torno([(.128,-.018),(.14,0),(.128,.018)],p,tuple(q),28,tuple(t.to_track_quat('Z','Y').to_euler()))
    with grupo((0,-1.9,2.08)): torno([(0,0),(.17,0),(.2,.05),(.19,.3),(.14,.55),(.13,.68),(0,.68)],a); caixa(.1,.05,.2,p,(0,-.17,.24),.02)
    tubo([(0,0,1.62),(0,-.9,2.46),(0,-1.74,2.5)],.045,a,suave=True); g = vidro('#F1F9FF',.02,1.33)
    for k in range(9): r = 0 if k == 0 else .1; cil(.02,3.6,g,(r*math.cos(k*PI/4),-1.9+r*math.sin(k*PI/4),-1.55))
def arara(xs, z, itens):
    """roupas ou cabides pendurados no varão: itens = [(x, cor da camisa ou None)]"""
    for x,c in itens:
        with grupo((x,0,z-.68),.95+random.uniform(-.05,.05)): cabide('#16203A',larg=3.2); (camisa(c,(0,0,-.17),L=5.0) if c else None)

# ---------- paradas ----------
def monte_de_meias(n, cx, cy, semente=3):
    r = random.Random(semente); C = ROUPA+['#E3B341','#2B3547']
    for k in range(n):
        a,d = r.random()*2*PI,r.random()**.6; q = r.uniform(.3,.42); z = q+(1-d)*.75 if k > n*.4 else q; rolinho(q,1.05,C[k%len(C)],(cx+1.55*d*math.cos(a),cy+1.2*d*math.sin(a),z),(PI/2+r.uniform(-.3,.3),0,r.random()*PI))
def g_esvazie():
    with grupo((-1.2,1.1,.4),.0,.8): gaveta()
    monte_de_meias(15,1.9,-2.6); meia('#5C7F74',(-1.6,-2.9,0),.5,.95); meia('#C9826B',(-.2,-3.5,0),-1.9,.9)
def g_separe():
    papelao(3.6,2.7,2.0,'DESCARTE',(-.6,.4,0),-.16)
    with grupo((-.6,.4,0),-.16): [rolinho(.4,1.05,c,(x,y,1.75),(PI/2,0,a)) for x,y,a,c in ((-1.0,.4,.4,'#6B7A90'),(-.1,.55,1.4,'#D8C7AE'),(.9,.4,2.2,'#1E2F52'),(-.6,-.45,2.6,'#C9826B'),(.4,-.4,.2,'#9DB2C9'),(1.15,-.45,1.0,'#5C7F74'))]
    meia('#9DB2C9',(2.7,.2,0),-.35,.95); meia('#D9A441',(2.3,-2.3,0),1.1,.95); meia('#1E2F52',(-1.7,-2.6,0),-1.3,.95)
def g_agrupe():
    C = ['#1E2F52','#EDEFF2','#9DB2C9','#D8C7AE','#5C7F74','#C9826B']; [rolinho(.42,1.0,C[i*2+j],(-2.6+j*.92,-.95+i*.92,.5),(0,0,i+j*2)) for i in range(3) for j in range(2)]
    [dobrada(1.5,1.15,.24,c,(0,-.15,i*.25),.04*(i%2),2) for i,c in enumerate(['#1E2F52','#EDEFF2','#9DB2C9','#F3F0EA','#5C7F74'])]; [dobrada(1.9,1.6,.42,c,(2.55,.05,i*.43),-.03*(i%2),2) for i,c in enumerate(['#D8C7AE','#1E2F52','#C9826B'])]
def g_meca():
    with grupo((0,1.2,.4),0,.86): gaveta()
    trena((2.75,-2.6,0),0,.92,L=5.7)
def g_divida():
    with grupo((0,0,.4)):
        gaveta(); m = madeira('#DDB988','#C49A64',1.2,'y'); [caixa(.12,5.2,1.1,m,(x,0,0),.03) for x in (-.35,1.55)]; caixa(1.78,.12,1.05,madeira('#DDB988','#C49A64',1.2,'x'),(.6,.35,0),.03); caixa(1.6,.12,1.05,madeira('#DDB988','#C49A64',1.2,'x'),(2.4,-.6,0),.03)
        t = tecido('#8D99AA',30,.45); caixa(2.8,5.1,.05,t,(-1.86,0,0)); [caixa(.07,5.1,1.0,t,(-3.24+i*.93,0,0),.03) for i in range(4)]; [caixa(2.8,.07,.985,t,(-1.86,-2.52+j*1.26,0),.03) for j in range(5)]
        [rolinho(.4,.95,c,(-3.24+(i+.5)*.93,-2.52+(j+.5)*1.26,.55),(0,0,i+j)) for i,j,c in ((0,0,'#1E2F52'),(1,0,'#EDEFF2'),(2,0,'#C9826B'),(0,1,'#D9A441'))]
def p_bancada():
    w = madeira('#DDB988','#C49A64',1.2,'x')
    with grupo((-.4,.2,0),-.2):
        bandeja(4.4,2.7,(0,0,0),0,w,1.25); caneca(liso('#1B2B4D',.3,coat=.4),(-1.5,-.5,.1),.5,.46,1.05); caneca(liso('#F8FAFC',.25,coat=.4),(-.55,-.65,.1),-.6,.46,1.05); frasco(.42,2.2,'#D9A441',(-1.45,.65,.1),'AZEITE',.1,'rosca',tcor='#1B2B4D'); frasco(.36,1.8,'#C24D3E',(-.45,.7,.1),'MOLHO',-.1,'rosca')
        with grupo((.75,.45,.1)): pote(.62,1.35,.05,liso('#F8FAFC',.3,coat=.4),b=.1); z = madeira('#B98452','#8F5F37',1.6,'z'); [tubo([(.1*k,.05*k,.2),(.42*k,.16*k,2.6+.2*(k%2))],.055,z) for k in (-1,0,1)]; [esfera(.24,z,(.44*k,.17*k,2.7+.2*(k%2)),(1,.3,1.35)) for k in (-1,0,1)]
        banana((1.62,.05,.5),.5); banana((1.7,.35,.56),.62,'#F4D24A')
    limao((2.9,-1.1,0),.33)
def p_kit():
    frasco(.62,2.7,'#0B9A6D',(-1.75,.35,0),'LOUÇA',.12,tcor='#F8FAFC'); esponja((.2,-.35,0),-.25,1.25); escova_louca((.9,.95,0),-.18,1.15); espuma((.1,-1.35,0),16,.45,(.05,.13))
def p_louca():
    b = liso('#FBFCFE',.12,coat=.5); az = liso('#9DB2C9',.2,coat=.4); [prato(b if i%2 else az,(-1.55,.3,i*.17),r=1.6) for i in range(8)]
    with grupo((1.3,.75,0)): [torno([(0,.02),(.5,.02),(.56,0),(.6,.05),(1.0,.62),(1.06,.66),(1.02,.68),(.94,.62),(.52,.12),(0,.1)],(az,b)[i%2],(0,0,i*.26)) for i in range(4)]
    caneca(liso('#1B2B4D',.25,coat=.4),(1.25,-1.05,0),-.4,.5,1.1); caneca(liso('#F8FAFC',.2,coat=.4),(2.75,-.35,0),-.7,.5,1.1)
def p_cuba():
    cuba(5.0,3.0,.1,-.75); torneira((-.55,1.15,0),.72,1.2); frasco(.34,1.45,'#0B9A6D',(2.95,1.0,0),'LOUÇA',0); planta((-2.9,1.05,0),.42,.75,'#F1F5F9',16,1.0); esponja((3.05,-.45,0),1.2,.8)
def p_enxague():
    cuba(5.0,3.0,.1,-.75)
    with grupo((-.35,1.15,0),.5,.95): bica_flexivel()
    c = liso('#22304D',.38,metal=.25,coat=.35)   # panela dentro da cuba
    with grupo((.5,-.55,-1.6)): pote(1.25,1.2,.07,c,b=.16,r2=1.28); torno([(0,.9),(1.19,.9)],liso('#CDE9F7',.08,coat=.8)); espuma((0,0,.88),30,.9,(.06,.17)); [tubo([(k*1.24,-.34,.95),(k*1.56,-.32,.97),(k*1.56,.32,.97),(k*1.24,.34,.95)],.075,madeira('#C99B66','#9E7143',1.4),canto=.18) for k in (-1,1)]
    tomate((-3.0,-.3,0),.36); tomate((-2.9,.55,0),.32)
def f_limpe():
    borrifador((-1.35,.25,0),-.15,1.3); dobrada(2.0,1.35,.42,'#F2C53D',(1.35,-.2,0),.2,3); dobrada(1.9,1.3,.36,'#9DB2C9',(1.35,-.18,.42),.12,2); gotas(26,(-.3,2.6,-1.7,-.95),0,(.03,.09))
def f_tipos():
    frasco(.52,2.5,'#FBFCFD',(-2.75,.45,0),'LEITE',.1,'rosca',tcor='#1E63B0',rcor='#1E63B0',txt='#FFFFFF'); iogurte((-1.75,-.55,0),.1,'#F8FAFC'); iogurte((-2.9,-.8,0),-.1,'#F3DAD0',rcor='#FFFFFF')
    [maca(p,.42) if c else laranja(p,.44) for p,c in (((-.45,-.35,0),1),((.45,-.45,0),0),((.0,.45,0),0),((.05,-.1,.68),1))]
    frasco(.36,1.9,'#C22A25',(1.95,.35,0),'MOLHO',0,'rosca',tcor='#F8FAFC'); frasco(.36,1.7,'#E9B92F',(2.85,.2,0),'MOSTARDA',-.1,'rosca',tcor='#F8FAFC'); frasco(.34,1.45,'#5C8A3C',(2.4,-.7,0),'PESTO',0,'rosca',tcor='#F8FAFC')
def f_lugares():
    movel(6.4,2.5,(0,2.05)); T = '#1B2B4D'; pote_vidro(-1.95,-.1,1.75,1.3,.8,0,arroz,T,2.19); pote_vidro(-1.95,-.1,1.65,1.2,.7,.05,cenoura,T,3.16); iogurte((-.3,-.35,2.19),0); iogurte((.96,-.3,2.19),0,'#F3DAD0',rcor='#FFFFFF'); frasco(.42,1.75,'#FBFCFD',(2.15,.1,2.19),'LEITE',0,'rosca',tcor='#1E63B0',rcor='#1E63B0',txt='#FFFFFF')
    with grupo((0,0,.14)):
        cestinha(2.7,2.1,1.25,-1.5,-.1,lambda: [tomate((x,y,z),.33) for x,y,z in ((-.85,-.6,.06),(0,-.6,.06),(.85,-.6,.06),(-.45,.2,.06),(.45,.2,.06),(-.4,-.35,.62),(.4,-.3,.62))]); cestinha(2.7,2.1,1.25,1.5,-.1,lambda: ([limao((x,y,z),.36,'#8DB83A',(PI/2,0,x*2)) for x,y,z in ((-.8,-.55,.06),(.1,-.6,.06),(.9,-.5,.06),(-.4,.2,.06),(.5,.25,.06),(-.3,-.3,.62),(.5,-.25,.62))]))
def f_organizador():
    cestinha(3.0,3.0,1.35,-1.55,.1,lambda: [ovo((-1.05+i*.7,-1.0+j*.68,.06),.29,('#EBD0B4','#F4E6D6','#E3BE9A')[(i+j)%3]) for i in range(4) for j in range(4)],-.1)
    cestinha(2.6,3.0,1.35,1.75,-.1,lambda: [iogurte((-.62+i*1.2,-.85+j*1.05,.06),0,('#F8FAFC','#F3DAD0','#DCE7F2')[(i+j)%3],esc=.98) for i in range(2) for j in range(2)],.08)
def f_antigo():
    for i,(x,y,c) in enumerate(((-2.1,-1.2,'#0B9A6D'),(0,0,'#1B2B4D'),(2.05,1.15,'#1B2B4D'))): iogurte((x,y,0),0,'#F8FAFC',str(i+1),esc=1.75,rcor=c,tinta='#FFFFFF')
def d_pacotes():
    sache((-2.3,.5,0),.1,1.0,1.8,2.7,.9,'#F8FAFC',('ARROZ','1 KG'),'#1E63B0'); sache((-.55,.85,0),-.05,.95,1.7,2.6,.9,'#E9E2D4',('FEIJÃO','1 KG'),'#7C2D12'); caixinha(1.5,.65,2.5,'#D9A441','AVEIA',(1.15,.7,0),-.06,AZUL,'#1B2B4D'); lata_comida((2.45,.1,0),0,'#0B7A5B','ERVILHA'); lata_comida((1.65,-1.0,0),.1,'#C24D3E','TOMATE'); lata_comida((-1.45,-1.0,0),0,'#E3A31F','MILHO')
    sache((.2,-.95,0),.05,.62,1.7,2.2,.9,'#1B2334',('CAFÉ','500 G'),'#C98A3A')
def d_grupos():
    bandeja(3.1,2.2,(-1.75,0,0),.0); sache((-2.45,.1,.1),.05,.82,1.6,2.5,.85,'#F8FAFC',('ARROZ','1 KG'),'#1E63B0'); sache((-1.05,.1,.1),-.05,.82,1.6,2.5,.85,'#E9E2D4',('FEIJÃO','1 KG'),'#7C2D12')
    bandeja(3.1,2.2,(1.75,0,0),.0); caixinha(1.2,.55,2.15,'#D9A441','AVEIA',(1.0,.35,.1),.05,AZUL,'#1B2B4D'); sache((2.25,.4,.1),-.05,.7,1.6,2.5,.85,'#1B2334',('CAFÉ','500 G'),'#C98A3A'); caneca(liso('#F8FAFC',.25,coat=.4),(1.7,-.6,.1),-.6,.36,.8)
def d_precisa():
    sache((-1.55,.55,0),.12,1.08,2.0,2.9,1.0,'#E9E2D4',('FEIJÃO','1 KG'),'#7C2D12')
    with grupo((1.35,.2,0),-.25): potinho_(1.9,1.7,2.3,feijao)
    with grupo((3.1,-1.15,0),.3): caixa(2.0,1.8,.2,PL('#F7F8FA'),(0,0,0),.07); caixa(1.8,1.6,.05,PL('#F7F8FA',.5),(0,0,.18),.02)
    g = graos_mat(('#4A2318','#6B3524','#351811'),.25,.5); espalha(ico(2),[Matrix.Translation((random.gauss(-.1,.55),-1.5+random.gauss(0,.2),.06)) @ Matrix.Rotation(random.random()*3,4,'Z') @ Matrix.Diagonal((.085,.06,.055,1)) for _ in range(46)],g)
def potinho_(w, d, h, cheio): o = parede_fina(abre(caixa(w,d,h,vidro('#FBFDFE'),(0,0,0),.12,6),h-.05),.045); cheio(w-.12,d-.12,h)
def d_frequencia():
    movel(7.4,2.1,(0,2.0,3.95),madeira('#DDB988','#C49A64',1.2,'x')); P = lambda x,h,c,z,w=1.25: cenas1.potinho(x,0,w,1.2,h,0,c,'#F7F8FA','#CBD5E1',z)
    P(-2.75,1.3,massa,2.14); P(-1.37,1.3,arroz,2.14); P(0,1.3,feijao,2.14); P(1.37,1.3,cafezinho,2.14); P(2.75,1.3,aveia,2.14); [lata_comida((x,.1,.14),0,c,t,1.02) for x,c,t in ((-2.85,'#0B7A5B','ERVILHA'),(-1.6,'#E3A31F','MILHO'),(-.35,'#C24D3E','TOMATE'))]; sache((1.05,.1,.14),0,.6,2.0,2.6,.9,'#F8FAFC',('AÇÚCAR','5 KG'),'#1E63B0'); sache((2.6,.1,.14),0,.6,2.0,2.6,.9,'#E9E2D4',('FARINHA','5 KG'),'#7C2D12')
    caixinha(2.4,1.2,1.05,'#1B2B4D','FESTAS',(-1.7,0,4.09)); presente((1.5,0,4.09),.1,1.35,.85,'#F8FAFC','#D9A441')
def prateleira_larga():
    p = liso('#141B2B',.42,metal=.45); W,F,A = 3.0,1.4,.5
    with grupo((0,-.04,1.3)):
        caixa(W*2,.07,.6,p,(0,-.05,.05),.03); [tubo([(-W+.04,-.2-i*.17,0),(W-.04,-.2-i*.17,0)],.034,p) for i in range(8)]; [tubo([(x,-.05,0),(x,-F,0)],.05,p) for x in (-W,W)]; tubo([(-W,-F,0),(W,-F,0)],.05,p); tubo([(-W,-.05,A),(-W,-F,A),(W,-F,A),(W,-.05,A)],.05,p,canto=.25); [tubo([(x,-F,0),(x,-F,A)],.034,p) for x in (-W,-W*.33,W*.33,W)]
        frasco(.5,1.7,'#1B2B4D',(-2.3,-.75,.04),'XAMPU',.05); frasco(.5,1.55,'#EDEFF2',(-1.15,-.75,.04),'CREME',.05,'rosca',tcor='#1B2B4D',rcor='#1B2B4D',txt='#FFFFFF'); frasco(.46,1.45,'#0B9A6D',(0,-.75,.04),'SABONETE',0,tcor='#F8FAFC'); planta((1.15,-.7,.04),.4,.62,'#F8FAFC',14,.8); [dobrada(1.1,.95,.28,c,(2.3,-.72,.04+i*.28),0,2) for i,c in enumerate(['#F3F0EA','#9DB2C9','#1E2F52'])]
    with grupo((-1.7,-1.55,0)): [dobrada(2.3,1.5,.42,c,(0,0,i*.42),.03*(i%2),2) for i,c in enumerate(['#1E2F52','#9DB2C9'])]
    with grupo((1.75,-1.5,0)): cil(1.0,.12,madeira(),(0,0,0),.05); sabonete((-.05,0,.12),.3,'#E9C2B4')
def b_descarte():
    frasco_quadrado((-2.3,.3,0),.1,1.0,'#1B2B4D',('XAMPU','VENCIDO')); frasco(.5,1.9,'#C9826B',(-1.1,.55,0),'CREME',.1,'rosca'); frasco_banho((.1,.7,0),-.1,.9); bisnaga((1.25,.5,0),.05,.95,'#F8FAFC','#D97706',('PROTETOR','SOLAR'),'#1B2B4D','#D97706'); pote_creme((2.55,.35,0),-.1,.78); frasco(.36,1.3,'#5C7F74',(-.35,-.65,0),'GEL',0); frasco(.34,1.2,'#EDEFF2',(.75,-.6,0),None,0,'rosca',tcor='#1E63B0')
    with grupo((1.1,-1.55,.4),-1.35,rx=PI/2): frasco(.4,1.6,'#9DB2C9',(0,0,0),None,0,'rosca',tcor='#1B2B4D')
    with grupo((-2.6,-1.4,.36),1.2,rx=PI/2): frasco(.36,1.5,'#D9A441',(0,0,0),None,0,'rosca')
def b_diario():
    o = torno([(0,0),(2.55,0),(2.62,.05),(2.62,.3),(2.5,.3),(2.48,.14),(0,.14)],madeira('#DDB988','#C49A64',1.2,'x')); frasco(.62,1.8,'#1B2B4D',(-1.35,.35,.14),'SABONETE',.1)
    with grupo((.25,.75,.14)): pote(.55,1.3,.06,liso('#F8FAFC',.25,coat=.4),b=.1); escova_dente((-.16,.0,.2),0,-.16,'#0B9A6D'); escova_dente((.16,.05,.2),0,.18,'#1E63B0')
    pote_creme((1.45,-.25,.14),-.15,.62); bisnaga((.05,-1.0,.14),.0,.5,'#F8FAFC','#0B9A6D',('CREME','DENTAL'),'#1B2B4D','#0B9A6D')
def r_doar():
    papelao(4.4,3.0,2.5,'DOAR',(0,.2,0),-.16)
    with grupo((0,.2,0),-.16): cacho(4.2,2.8,2.35,['#5C7F74','#D8C7AE','#9DB2C9','#C9826B','#F3F0EA'],8,4)
def r_pendura():
    with grupo((1.9,-.4,0)): [dobrada(2.7,2.0,.5,c,(0,0,i*.5),.03*(i%2),2) for i,c in enumerate(['#1E2F52','#9DB2C9','#D8C7AE','#5C7F74'])]
def r_cor():
    [dobrada(1.75,1.5,.36,c,(-2.4+k*2.4,-.35,i*.36),.03*(i%2),2) for k,P in enumerate((['#16233F','#1E2F52','#3E5A86','#9DB2C9'],['#2F5B4C','#5C7F74','#8FB09F'],['#C9826B','#D8C7AE','#EDE4D3','#F8F6F1'])) for i,c in enumerate(P)]
def l_descarte():
    cenas3.lixeira(); frasco_limpeza((-2.5,-1.1,0),.3,.72,linhas=('LIMPADOR','VAZIO'))
    with grupo((.1,-1.9,.34),1.45,rx=PI/2): frasco(.34,1.5,'#9DB2C9',(0,0,0),None,0,'rosca',tcor='#1E63B0')
def l_roupa():
    for x,c,f,P,t in ((-2.45,'#F1EDE4','#9DB2C9',['#F8FAFC','#EDEFF2','#F3F0EA'],'CLARA'),(0,'#ECE7DD','#1E2F52',['#1E2F52','#2B3547','#5C7F74'],'ESCURA'),(2.45,'#F1EDE4','#C9826B',['#E9C2B4','#F3DAD0','#D8C7AE'],'DELICADA')): cesto_roupa(c,f,P,t,(x,0,0),0,.72)
def l_limpeza():
    o = parede_fina(abre(caixa(5.2,2.3,1.25,liso('#1B2B4D',.45,coat=.15),(0,0,0),.16,6),1.2),.09); frasco_limpeza((-1.8,.1,.1),.05,1.0); borrifador((-.35,.1,.1),-.1,1.15); frasco_limpeza((1.0,.15,.1),0,1.0,'#F2C53D','#1B2B4D',('MULTIUSO','CASA'),'#1B2B4D'); rolo_pano((2.0,.15,.1),r=.5,h=2.3); esponja((-3.45,-1.0,0),.3,1.0) if 0 else None
def l_pendure():
    a = aco(.2); m = madeira('#D6B081','#BC9160',1.4,'z'); caixa(6.0,.16,.5,PL('#F8FAFC'),(0,-.08,4.55),.06); [(caixa(.5,.3,.34,liso('#1B2B4D',.5),(x,-.28,4.62),.08)) for x in (-2.0,0,2.0)]
    cil(.085,4.5,m,(-2.0,-.42,.95)); caixa(1.7,.42,.36,liso('#1B2B4D',.5),(-2.0,-.42,.86),.12); espalha(canudo(6),[Matrix.Translation((-2.0+random.uniform(-.78,.78)*1.05,-.42+random.uniform(-.18,.18),.5)) @ Euler((random.gauss(0,.05),random.gauss(0,.09),0)).to_matrix().to_4x4() @ Matrix.Diagonal((.018,.018,.42,1)) for _ in range(800)],liso('#0B9A6D',.6))
    cil(.085,4.7,a,(0,-.42,.75)); caixa(2.0,.16,.34,PL('#F8FAFC'),(0,-.42,.5),.05); caixa(2.02,.1,.3,liso('#334155',.7),(0,-.42,.26),.02)
    cil(.085,4.3,a,(2.0,-.42,1.15)); torno([(0,.4),(.6,.4),(.58,.52),(.22,.62),(.16,.8),(0,.8)],liso('#1B2B4D',.45),(2.0,-.42,.45)); espalha(canudo(6),[Matrix.Translation((2.0+.55*math.cos(t)*q,-.42+.34*math.sin(t)*q,.52)) @ Euler((random.gauss(0,.12),random.gauss(0,.12)+.25*math.cos(t),t)).to_matrix().to_4x4() @ Matrix.Diagonal((.034,.034,.46,1)) for t,q in [(random.random()*2*PI,random.random()**.5) for _ in range(420)]],tecido('#F6F8FA',30,.6,.5))
def l_original():
    galao((-1.75,.2,0),-.12,1.0); frasco_limpeza((.45,.35,0),.05,1.12,'#F9FBFD','#1E63B0',('ÁGUA','SANITÁRIA'),'#1E63B0'); sache((2.45,.3,0),-.1,.95,1.9,2.6,.9,'#F8FAFC',('SABÃO','EM PÓ'),'#0B9A6D')
def v_gelo():
    cenas2.gelo_()   # tampa fosca: lisa, ela mostrava o reflexo da luz como uma mancha branca
    next(n for n in vidro('#EAF3FC').node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Roughness'].default_value = .5
def v_capa():
    ventilador_mesa((-1.35,.95,0),.25,1.12)
    with grupo((1.35,-.1,0),0,1.25):
        pote(.5,1.55,.035,vidro('#FAFDFF'),b=.1,r2=.56); torno([(0,.06),(.46,.06),(.505,1.2),(0,1.2)],vidro('#F6FBEF',0,1.33)); [cenas2.gelo((x,y,z),.36,r,.3) for x,y,z,r in [(-.12,.1,.9,.3),(.15,-.1,1.0,1.0),(.02,.12,.55,.6),(-.1,-.12,.4,.2),(.1,.05,1.3,.9)]]
        with grupo((.36,-.3,1.42),.4,rx=PI/2-.2): torno([(0,0),(.3,0),(.32,.04),(.3,.08),(0,.08)],liso('#F4D028',.4)); torno([(0,-.004),(.27,-.004)],liso('#FBF2B0',.3))
        [folha(liso('#3F8A4B',.5),(-.1,.1,1.5),(.5+.2*k,0,.6-1.5*k),.5,.16) for k in (0,1)]
    planta((3.0,.9,0),.45,.85,'#F8FAFC',18,1.15); oculos((-.75,-1.75,0),.15,.72,'#1B2B4D'); limao((2.55,-1.15,0),.36); limao((3.15,-.75,0),.32,'#8DB83A',(PI/2,0,1.4)); cenas2.gelo((.55,-1.5,0),.42,.4); cenas2.gelo((.95,-1.75,0),.36,1.0)
def c_trio():
    with grupo((-2.35,.35,0),0,.8): cenas1.airfryer()
    with grupo((.2,1.0,0),0,.82): cenas1.liquidificador()
    with grupo((2.35,-.3,0),0,.72): cenas1.sanduicheira()

# cenas dos vídeos de erros
gota = lambda x, y, z, r: esfera(r,vidro('#F4FBFF',0,1.33),(x,y,z),(1,.55,1.15),seg=16)
def poca(x, y, w, d, n=5, semente=2):
    """água empoçada: manchas baixas que se juntam"""
    r = random.Random(semente); m = liso('#BCD8EA',.05,coat=1)
    for _ in range(n): q = r.uniform(.4,.62); esfera(1,m,(x+r.uniform(-w,w)*.45,y+r.uniform(-d,d)*.35,.0),(w*q,d*q,.03),seg=48)
def panela(loc=(0,0,0), rz=0, esc=1, caldo='#C8702A'):
    with grupo(loc, rz, esc):
        c = liso('#24407A',.35,coat=.4); pote(1.75,1.75,.08,c,b=.22,r2=1.8); torno([(0,1.3),(1.68,1.3)],liso(caldo,.25,coat=.6)); aro(1.79,.05,aco(.15),(0,0,1.75)); w = madeira('#C99B66','#9E7143',1.4)
        [tubo([(k*1.78,-.42,1.35),(k*2.25,-.4,1.4),(k*2.25,.4,1.4),(k*1.78,.42,1.35)],.1,w,canto=.2) for k in (-1,1)]; r = random.Random(4)
        for k in range(26): a,q = r.random()*6.28,1.45*r.random()**.5; caixa(.2,.2,.14,liso(('#E9772B','#4C8A2E','#F2C53D')[k%3],.45),(q*math.cos(a),q*math.sin(a),1.24),.05,rot=(r.random(),r.random(),a))
def bife(loc, rot=(0,0,0), esc=1, cor='#A93440'):
    P = spline([(-1.0,-.2),(-.7,-.62),(0,-.55),(.65,-.68),(1.05,-.2),(.95,.35),(.45,.6),(-.15,.5),(-.75,.62),(-1.08,.25),(-1.0,-.2)],70)[:-1]; g = liso('#F3DFCF',.4,coat=.3)
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        with grupo((0,0,.13), rx=-PI/2): extruda(P,.26,liso(cor,.25,coat=.5,sss=.12),b=.07)
        tubo([(x*1.0,-y*1.0,.13) for x,y in P[6:44]],.1,g,suave=True)
        for V in (((-.6,.2),(-.25,.05),(.1,.18)),((.15,-.25),(.45,-.1),(.7,-.22)),((-.55,-.28),(-.3,-.2))): tubo([(x,y,.262) for x,y in V],.022,g,suave=True)
def mofo(P, y, semente=3):
    """manchinhas irregulares de mofo"""
    r = random.Random(semente); C = [liso(c,1,bump=1,esc=30) for c in ('#5F7355','#7F9070','#4C5F49')]
    for x,z,q in P: [esfera(q*r.uniform(.25,.62),r.choice(C),(x+r.uniform(-q,q)*.9,y,z+r.uniform(-q,q)*.7),(1,.16,.85),seg=14) for _ in range(9)]
def trico(cor, pontos=9):
    """tricô: canelado vertical com o ponto em V"""
    from estudio import _nos
    m, nt, p, _ = _nos('trico'); p.inputs['Base Color'].default_value = lin(cor); p.inputs['Roughness'].default_value = 1; c = nt.nodes.new('ShaderNodeTexCoord'); L_ = nt.links
    o1, o2 = nt.nodes.new('ShaderNodeTexWave'), nt.nodes.new('ShaderNodeTexWave'); o1.bands_direction = 'X'; o2.bands_direction = 'Z'; o1.inputs['Scale'].default_value = pontos*.32; o2.inputs['Scale'].default_value = pontos*.62; o2.inputs['Distortion'].default_value = 2.2; o2.inputs['Detail Scale'].default_value = 1.2
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[2].default_value = 0; k = nt.nodes.new('ShaderNodeMath'); k.operation = 'ADD'; b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .9; b.inputs['Distance'].default_value = .09
    [L_.new(c.outputs['Object'],o.inputs['Vector']) for o in (o1,o2)]; L_.new(o2.outputs['Color'],mx.inputs[0]); mx.inputs[1].default_value = .35; L_.new(o1.outputs['Color'],k.inputs[0]); L_.new(mx.outputs[0],k.inputs[1]); L_.new(k.outputs[0],b.inputs['Height']); L_.new(b.outputs[0],p.inputs['Normal']); return m
def eg_cheia():
    movel(7.2,2.6,(0,2.25)); r = random.Random(6); T = '#1B2B4D'; C = ['#C22A25','#E9B92F','#5C8A3C','#FBFCFD','#1E63B0']
    with grupo((0,0,.14)):
        for i in range(7): x = -2.95+i*.98; (iogurte((x,.35,0),0,('#F8FAFC','#F3DAD0')[i%2],rcor='#FFFFFF',esc=.95) if i%3 else frasco(.4,1.6,C[i%5],(x,.35,0),None,0,'rosca'))
        [maca((x,-.55,0),.42) if k%2 else laranja((x,-.55,0),.44) for k,x in enumerate((-2.9,-2.0,-1.1,-.2,.7,1.6,2.5))]; [laranja((x,-.5,.72),.4) if k%2 else limao((x,-.5,.72),.36,'#8DB83A') for k,x in enumerate((-2.45,-1.55,-.6,.3,1.2,2.1))]
    pote_vidro(-2.5,.1,1.75,1.4,.85,0,arroz,T,2.39); pote_vidro(-2.45,.1,1.75,1.4,.85,.06,cenoura,T,3.42); pote_vidro(-2.5,.1,1.7,1.35,.8,-.05,milho,T,4.45); pote_vidro(-.55,.1,1.75,1.4,.85,0,salada,T,2.39); pote_vidro(-.5,.1,1.75,1.4,.85,-.08,feijao,T,3.42)
    [frasco(.42,h,c,(x,.2,2.39),None,0,'rosca',tcor='#F8FAFC') for x,h,c in ((.85,2.0,'#C22A25'),(1.75,2.3,'#FBFCFD'),(2.65,1.9,'#E9B92F'),(3.3,2.2,'#5C8A3C'))]; [iogurte((x,-.75,2.39),0,rcor='#F3DAD0',esc=.85) for x in (.75,1.75,2.7)]; laranja((-.5,.0,4.4),.42); maca((.95,.2,4.62),.4)
def eg_quente():
    panela((-.35,.2,0),0,1.15)
    with grupo((2.75,-.9,0),-.3): torno([(0,.0),(1.55,.0),(1.6,.06),(1.45,.22),(.5,.42),(0,.46)],liso('#24407A',.35,coat=.4)); cil(.24,.3,madeira('#C99B66','#9E7143',1.4),(0,0,.44),.08)
def eg_carne():
    movel(5.4,2.3,(0,2.35),liso('#F8FAFC',.35)); b = PL('#F8FAFC')
    with grupo((0,-.1,2.5)):
        caixa(3.7,1.7,.1,b,(0,0,0),.05); [caixa(3.7,.09,.2,b,(0,y,0),.04) for y in (-.8,.8)]; [caixa(.09,1.7,.2,b,(x,0,0),.04) for x in (-1.8,1.8)]
        bife((-.72,.2,.32),(.5,.1,.25),.92); bife((.8,.12,.34),(.52,-.08,-.3),.95,'#B5404A')
    v = liso('#A3202A',.12,coat=.8); [esfera(q,v,(x,-1.17,z),(1,.7,1.35),seg=16) for x,z,q in ((-.55,2.3,.09),(.35,2.22,.1),(.35,1.75,.07),(-.55,1.62,.055))]
    pote_vidro(-.1,-.2,3.0,1.6,.85,0,salada,None,.14)
def ed_umido():
    with grupo((-.7,.3,0),.12):
        potinho_(2.4,2.1,3.0,lambda w,d,h: farinha_(w,d,h)); r = random.Random(3); [gota(r.uniform(-1.05,1.05),-1.07,r.uniform(1.35,2.8),r.uniform(.035,.085)) for _ in range(46)]
    with grupo((1.95,-.7,0),.25): caixa(2.5,2.2,.22,PL('#F7F8FA'),(0,0,0),.08); caixa(2.2,1.9,.06,PL('#F7F8FA',.5),(0,0,.2),.03)
    gotas(34,(-2.6,3.2,-1.95,-.9),0,(.03,.1)); poca(-.4,-1.35,1.5,.5,5)
farinha_ = lambda w,d,h: (caixa(w+.02,d+.02,h*.4,liso('#F2EBDC',1,bump=1,esc=24),(0,0,.05),.03), mofo(((-.62,.5,.2),(.2,.85,.24),(.72,.42,.16)),-d*.5-.015))
def ed_grande():
    with grupo((-1.0,.5,0),-.16): potinho_(3.4,2.6,4.3,lambda w,d,h: arroz(w,d,h*.22)); caixa(3.5,2.7,.3,PL('#F7F8FA'),(0,0,4.27),.1); caixa(2.9,2.1,.08,PL('#F7F8FA',.5),(0,0,4.55),.03)
    cenas1.potinho(2.3,-.4,1.5,1.5,1.5,.12,arroz)
def er_malha():
    with grupo((.1,0,3.69),.16):
        m = trico('#D08A72'); f = trico('#F3EAD9'); cabide('#0F172A',larg=3.9); camisa('#C9826B',(0,0,-.17),L=3.45,larg=4.5,mt=m,manga=2.6); [esfera(.33,m,(k*1.95,0,-.98),(1,.85,.8),(0,k*.5,0)) for k in (-1,1)]
        tubo([(.46*math.cos(a),.34*math.sin(a)-.02,-.12-.06*math.sin(a)) for a in np.linspace(0,2*PI,33)[:-1]],.14,f,fecha=True)
def er_saco():
    cenas2.vacuo(); r = random.Random(8); gotas(30,(-2.9,2.6,-1.9,-1.0),0,(.03,.1)); poca(-.5,-1.25,1.7,.45,5)
    with grupo((-.45,.4,0),-.36,rx=-.1): [gota(r.uniform(-1.7,1.7),-1.02,r.uniform(.6,3.9),r.uniform(.04,.09)) for _ in range(40)]
def er_pilha():
    z = 0
    for i in range(15): h = .36; q = (i/14)**2; dobrada(2.5,1.9,h,ROUPA[(i*3)%len(ROUPA)],(1.35*q-.35,-.1,z),.05*math.sin(i*2),2); z += h*.98
    dobrada(2.3,1.7,.34,'#C9826B',(3.0,-1.2,0),.5,2)
def el_mistura():
    frasco_limpeza((-2.45,.45,0),.05,1.1,'#F9FBFD','#1E63B0',('ÁGUA','SANITÁRIA'),'#1E63B0'); frasco_limpeza((2.55,.45,0),-.05,1.1,'#F2C53D','#1B2B4D',('MULTIUSO','CASA'),'#1B2B4D')
    with grupo((.05,-.1,0),0,1.25): parede_fina(torno([(0,0),(.95,0),(1.0,.05),(1.25,1.75),(1.31,1.78),(1.31,1.85)],liso('#0B9A6D',.4,coat=.2)),.06); torno([(0,1.5),(1.18,1.5)],liso('#CDE9F7',.1,coat=.6)); espuma((0,0,1.5),110,1.05,(.09,.26)); espuma((.15,-.1,1.75),40,.6,(.09,.22))
def balde_mop(agua='#BFDDF0'):
    b = liso('#F4F7FA',.35); az = liso('#1B2B4D',.42); parede_fina(abre(caixa(4.0,2.4,2.3,b,(0,0,0),.5,8),2.24),.09); tubo([(-1.9,-1.05,2.28),(1.9,-1.05,2.28),(1.9,1.05,2.28),(-1.9,1.05,2.28)],.09,az,canto=.45,fecha=True); caixa(3.6,2.0,.06,liso(agua,.08,coat=.8),(0,0,1.6),.4)
    with grupo((.95,0,1.75)): pote(.92,.85,.05,aco(.2),b=.15); [caixa(.09,.05,.62,liso('#0F172A',.7),(.9*math.cos(t),.9*math.sin(t),.14),.02,rot=(0,0,t+PI/2)) for t in np.linspace(0,2*PI,19)[:-1]]
def mop_(loc, rx=0, ry=0, cor='#F6F8FA', L=4.3, r=1.25):
    az = liso('#1B2B4D',.42); a = aco(.2)
    with grupo(loc, 0, 1, rx=rx, ry=ry):
        T = []
        for k in range(900): t = random.random()*2*PI; q = r*random.random()**.55; T.append(Matrix.Translation((q*math.cos(t),q*math.sin(t),.13+.1*(1-q/r)))@Euler((random.gauss(PI/2,.25),0,t+PI/2+random.gauss(0,.4))).to_matrix().to_4x4()@Matrix.Diagonal((.04,.04,.3,1)))
        espalha(canudo(6),T,tecido(cor,30,.6,.5)); torno([(0,.2),(.75,.2),(.72,.36),(.3,.46),(.2,.6),(0,.6)],az); cil(.14,.5,az,(0,0,.5)); cil(.09,L,a,(0,0,.9)); cil(.14,.9,az,(0,0,.9+L-.75),.05)
def l_mop():
    with grupo((1.0,.6,0),-.3): balde_mop()
    mop_((-2.0,-.75,.25),-.12,.12)   # inclinado: sobe um pouco para as cerdas só encostarem na bancada
def el_mop():
    with grupo((-.2,.3,0),-.2,1.15): balde_mop('#A9BDAF'); mop_((-.75,0,1.45),-.04,.13,'#B4BBAE',2.9,.95); mofo(((1.05,1.2,.3),(-.2,.6,.24),(1.5,.7,.2)),-1.21)
    poca(1.2,-1.5,1.4,.4,5)
def el_cesto():
    cesto_roupa('#ECE7DD','#1E2F52',None,'ÚMIDA',(-.1,.25,0),0,1.05,3.6,2.6,3.2)
    with grupo((-.1,.25,3.46),0,1.05): caixa(4.0,3.0,.3,liso('#1B2B4D',.4,coat=.2),(0,0,0),.13,6); caixa(1.0,.3,.16,liso('#D9A441',.3,metal=1),(0,0,.32),.06); dobrada(1.0,.5,.12,'#9DB2C9',(1.1,-1.42,-.1),0,1); m = tecido('#9DB2C9'); macio(sup(lambda u,v: (1.1+(u-.5)*1.0*(1-.1*v),-1.62-.05*math.sin(v*7),.0-1.15*v),14,14,m,esp=.07),.04,.5,1)
    r = random.Random(5); [gota(.95+r.uniform(-.45,.6),-1.55-.05*k%1,r.uniform(.5,2.1),r.uniform(.05,.09)) for k in range(12)]; poca(.9,-1.7,1.5,.42,6); gotas(16,(-2.6,3.2,-2.1,-1.3),0,(.04,.1))

# ---------- pontes: peças pequenas na divisa de dois slides ----------
rolo = lambda c, y=-1.4, a=.6, r=.42: (lambda x: rolinho(r,1.05,c,(x,y,r),(PI/2,0,a)))
sock = lambda c, y=-1.6, a=.8: (lambda x: meia(c,(x-.3,y,0),a,.9))
fruta = lambda f, y=-1.2, **k: (lambda x: f((x,y,0),**k))
pano = lambda c, y=-1.1, a=.1: (lambda x: [dobrada(1.7,1.2,.3,q,(x,y,i*.3),a,2) for i,q in enumerate(c)])
caneca_ = lambda c, y=-1.0: (lambda x: caneca(liso(c,.25,coat=.4),(x,y,0),-.5,.45,1.0))

# ---------- bancadas ----------
# parada: (função, opções). w e h = tamanho máximo em unidades; "parede" pendura na parede; "esc" fixa a escala.
G = dict(w=6.6,h=4.0); MESA = dict(piso='madeira', yb=4)
BANCADAS = {
 'gaveta': dict(parede='#DCE6F1', dire=1.0, base=-1.9, piso='liso', paradas=[(cenas2.colmeia,dict(w=7.2,h=4.15)),(g_esvazie,G),(g_separe,dict(w=6.0,h=3.9)),(g_agrupe,dict(w=6.5,h=3.3)),(g_meca,dict(w=6.6,h=4.1)),(g_divida,dict(w=6.6,h=4.1)),(cenas2.divisorias,dict(w=6.6,h=4.1)),(cenas2.caixa_,dict(w=6.2,h=3.9))],
   pontes=[rolo('#C9826B',-1.2),sock('#1E2F52',-1.9,.5),rolo('#9DB2C9',-1.5,1.2),sock('#D9A441',-1.7,-.4),rolo('#5C7F74',-1.3),rolo('#F3F0EA',-1.6,2.0),None]),
 'pia': dict(parede='#D3E2F0', dire=.45, piso='pedra', yb=2.6, azulejo=('#F4F8FB',1.05,2), paradas=[(p_cuba,dict(esc=1.0,y=-.2)),(p_bancada,dict(w=6.0,h=3.5)),(p_kit,dict(w=6.0,h=3.3)),(cenas1.escorredor,dict(w=6.2,h=3.6)),(p_louca,dict(w=6.2,h=2.9)),(p_enxague,dict(esc=.9,y=-.2)),(cenas1.temperos,dict(w=5.6,h=3.6)),(cenas3.lixeira,dict(w=6.0,h=3.7))],
   pontes=[fruta(limao,-1.5,r=.36),caneca_('#0B9A6D',-1.2),lambda x: esponja((x,-1.5,0),.2,1.0),fruta(tomate,-1.4,r=.4),caneca_('#1B2B4D',-1.2),fruta(limao,-1.5,r=.36),None]),
 'geladeira': dict(parede='#EDF3F9', piso='vidro', yb=3.2, paradas=[(cenas1.geladeira,dict(w=7.4,h=4.4)),(f_limpe,dict(w=5.8,h=3.6)),(f_tipos,dict(w=6.5,h=3.4)),(f_lugares,dict(w=6.2,h=3.75)),(f_organizador,dict(w=6.4,h=3.0)),(f_antigo,dict(w=5.9,h=3.3)),(cenas9.vidros,dict(w=5.8,h=3.6))],
   pontes=[fruta(laranja,-1.4,r=.46),fruta(limao,-1.5,r=.38),fruta(maca,-1.5,r=.44),fruta(tomate,-1.5,r=.42),fruta(laranja,-1.4,r=.46),lambda x: iogurte((x,-1.3,0),0,'#F3DAD0',rcor='#FFFFFF')]),
 'despensa': dict(parede='#E3EAF2', **MESA, paradas=[(cenas1.potes,dict(w=7.0,h=4.35)),(d_pacotes,dict(w=6.3,h=3.6)),(d_grupos,dict(w=6.5,h=3.4)),(d_precisa,dict(w=6.2,h=3.6)),(cenas5.potes12,dict(w=6.4,h=3.75)),(cenas1.etiquetas,dict(w=6.0,h=3.6)),(d_frequencia,dict(w=6.4,h=4.1)),(cenas1.temperos,dict(w=5.6,h=3.7))],
   pontes=[lambda x: lata_comida((x,-1.2,0),0,'#C24D3E','TOMATE',.9),fruta(maca,-1.4,r=.44),lambda x: cenas1.potinho(x,-1.0,1.05,1.05,.85,0,milho),fruta(laranja,-1.4,r=.44),lambda x: cenas1.potinho(x,-1.0,1.05,1.05,.85,0,lentilha),lambda x: lata_comida((x,-1.2,0),0,'#0B7A5B','ERVILHA',.9),None]),
 'banheiro': dict(parede='#DCE8F1', piso='pedra', yb=1.7, azulejo=('#CBDCEA',1.25,2), paradas=[(prateleira_larga,dict(w=6.6,h=4.6,na_parede=1)),(b_descarte,dict(w=6.3,h=3.4)),(b_diario,dict(w=5.6,h=3.4)),(cenas3.prateleira,dict(w=5.4,h=3.7,parede=.2)),(cenas3.dispenser,dict(w=5.2,h=3.1,parede=.3)),(cenas3.cesto,dict(w=5.4,h=3.8)),(cenas3.maquiagem,dict(w=5.6,h=3.8))],
   pontes=[lambda x: sabonete((x,-1.5,0),.4,'#E9C2B4'),lambda x: frasco(.36,1.2,'#0B9A6D',(x,-1.2,0),None,0,tcor='#F8FAFC'),pano(['#F3F0EA','#9DB2C9'],-1.3),lambda x: planta((x,-.9,0),.36,.6,'#F8FAFC',14,.75),pano(['#1E2F52','#EDEFF2'],-1.3),lambda x: sabonete((x,-1.5,0),-.3,'#CFE0EE')]),
 'guarda-roupa': dict(parede='#E1E8F0', piso='madeira', yb=2.6, varao=(3.5,.6), paradas=[(None,dict(roupas=[(-5.0,'#D8C7AE'),(-4.1,'#5C7F74'),(-3.2,'#1E2F52'),(-2.3,'#EEF0F3'),(-1.4,'#9DB2C9'),(-.5,'#D8C7AE'),(.4,'#5C7F74'),(1.3,'#1E2F52'),(2.4,None),(3.3,None),(4.2,None),(5.1,None)])),(r_doar,dict(w=5.4,h=3.2)),(r_pendura,dict(w=2.6,h=2.0,dx=1.7,roupas=[(-2.9,'#9DB2C9')])),(None,dict(roupas=[(-4.4+i*1.25,None) for i in range(8)])),(cenas2.vacuo,dict(w=5.4,h=3.75)),(cenas2.empilhaveis,dict(w=5.2,h=3.8)),(r_cor,dict(w=6.2,h=1.55,roupas=[(-4.2+i*1.2,c) for i,c in enumerate(['#F8F6F1','#EDE4D3','#D8C7AE','#C9826B','#9DB2C9','#5C7F74','#1E2F52','#16233F'])]))],
   pontes=[pano(['#1E2F52','#9DB2C9'],-1.2),None,pano(['#5C7F74','#D8C7AE'],-1.2),pano(['#C9826B','#F3F0EA'],-1.2),None,None]),
 'lavanderia': dict(parede='#D9E6F2', piso='pedra', yb=2.6, azulejo=('#F4F8FB',1.05,2), paradas=[(cenas3.cesto,dict(w=6.4,h=4.3)),(l_descarte,dict(w=6.0,h=3.7)),(l_roupa,dict(w=6.8,h=3.3)),(l_limpeza,dict(w=6.0,h=3.5)),(l_pendure,dict(w=5.4,h=3.7,parede=.1)),(lambda: empilhadas(('PANOS','REFIL','SABÃO'),['#F3F0EA','#9DB2C9','#EDEFF2','#D8C7AE','#F2C53D']),dict(w=5.2,h=3.8)),(l_original,dict(w=6.4,h=3.5)),(l_mop,dict(w=6.2,h=4.1))],
   pontes=[lambda x: esponja((x,-1.4,0),.3,1.0),pano(['#F2C53D','#9DB2C9'],-1.3),lambda x: rolo_pano((x,-1.0,0),r=.5,h=1.5),lambda x: esponja((x,-1.4,0),-.4,1.0),lambda x: frasco(.4,1.5,'#0B9A6D',(x,-1.1,0),'LIMPA',0,'rosca'),pano(['#F3F0EA','#F2C53D'],-1.3),None]),
 'verao': dict(parede='#A9D3EC', **MESA, paradas=[(v_capa,dict(w=7.0,h=4.5)),(v_gelo,dict(w=6.2,h=3.6)),(cenas2.copo,dict(w=6.0,h=3.6)),(cenas2.ventilador,dict(w=5.4,h=3.8)),(cenas2.bolsa,dict(w=5.2,h=3.8)),(cenas2.vacuo,dict(w=5.4,h=3.75))],
   pontes=[fruta(limao,-1.5,r=.38),lambda x: cenas2.gelo((x,-1.3,0),.62,.5),fruta(limao,-1.5,r=.36,cor='#8DB83A'),fruta(laranja,-1.4,r=.46),pano(['#1E2F52','#F3F0EA'],-1.2)]),
 'cozinha': dict(parede='#DBE5F0', **MESA, paradas=[(c_trio,dict(w=7.3,h=4.5)),(cenas1.airfryer,dict(w=5.4,h=3.9)),(cenas1.liquidificador,dict(w=5.6,h=3.9)),(cenas1.sanduicheira,dict(w=5.6,h=3.8))], pontes=[fruta(tomate,-1.4,r=.42),fruta(maca,-1.4,r=.44),fruta(laranja,-1.4,r=.46)]),
}
# vídeos de erros: a abertura e uma cena por erro, com a parede azul-escura
def _noite(nome, erros, **k): BANCADAS[nome+'-noite'] = {**BANCADAS[nome], 'parede': '#2A3A5E', 'azulejo': None, 'dire': .3, 'paradas': BANCADAS[nome]['paradas'][:1]+erros, 'pontes': [], **k}
_noite('geladeira',[(eg_cheia,dict(w=6.2,h=4.3)),(eg_quente,dict(w=5.6,h=2.9)),(eg_carne,dict(w=5.4,h=3.6))])
_noite('despensa',[(d_precisa,dict(w=6.2,h=3.7)),(ed_umido,dict(w=5.4,h=3.5)),(ed_grande,dict(w=5.6,h=4.2))])
_noite('guarda-roupa',[(er_malha,dict(esc=.8,y=.9)),(er_saco,dict(w=5.4,h=3.8)),(er_pilha,dict(w=5.4,h=4.0))])
_noite('lavanderia',[(el_mistura,dict(w=6.2,h=3.4)),(el_mop,dict(w=5.8,h=4.2)),(el_cesto,dict(w=5.2,h=3.9))])

# ---------- montagem ----------
def _limites(objs, UP):
    dg = bpy.context.evaluated_depsgraph_get(); P = []
    for q in objs:
        if q.type not in {'MESH','CURVE','FONT'}: continue
        e = q.evaluated_get(dg); me = e.to_mesh(); n = len(me.vertices)
        if n: a = np.empty(n*3,'f'); me.vertices.foreach_get('co',a); a = a.reshape(-1,3)[::max(1,n//1500)]; W = np.array(q.matrix_world); P.append(a @ W[:3,:3].T+W[:3,3])
        e.to_mesh_clear()
    P = np.concatenate(P); return P, P[:,1]*UP.y+P[:,2]*UP.z
def _parada(f, k, UP, yb, furos, base, w=6.4, h=3.7, dx=0, y=0, esc=None, parede=None, na_parede=0, roupas=None):
    antes = set(bpy.data.objects); s = bpy.context.scene; s['furo'] = [0,0,0,0]
    with grupo() as g: f()
    for o in [o for o in bpy.data.objects if o not in antes and o.get('fixo')]: bpy.data.objects.remove(o)
    novos = [o for o in bpy.data.objects if o not in antes]; bpy.context.view_layer.update()
    if esc: g.scale = (esc,)*3; g.location = (k*L+dx,y,0)
    else:
        P, U = _limites(novos, UP)
        e = min(w/(P[:,0].max()-P[:,0].min()), h/(U.max()-U.min())); g.scale = (e,)*3; x = k*L+dx-e*(P[:,0].min()+P[:,0].max())/2; z0 = -e*P[:,2].min()
        if parede is not None: g.location = (x,yb-.02,z0+parede)
        elif na_parede: g.location = (x,yb-.02,0)
        else: g.location = (x,(base-UP.z*z0-e*U.min())/UP.y,z0)
        print(f'  parada {k}: escala {e:.2f}', flush=True)
    fx,fy,fw,fd = s['furo']
    if fw: e = g.scale[0]; furos.append((g.location.x+e*fx,g.location.y+e*fy,e*fw-.03,e*fd-.03))
def _sol(nome, de, forca, ang, cor=(1,1,1)):
    l = bpy.data.lights.new(nome,'SUN'); l.energy = forca; l.angle = ang; l.color = cor; o = bpy.data.objects.new(nome,l); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (-Vector(de)).to_track_quat('-Z','Y').to_euler()
def monta(nome, px, amostras, saida, limiar=.04, faixa=None):
    b = BANCADAS[nome]; limpa(); inc = b.get('dire',.3); D = Vector((0,-1,inc)).normalized(); UP = Vector((0,inc,1)).normalized(); yb = b.get('yb',14); N = len(b['paradas']); furos = []; a,z = faixa or (0,N-1)
    for k,(f,op) in enumerate(b['paradas']):
        if k < a-1 or k > z+1: continue
        random.seed(7+k); np.random.seed(7+k)
        if f: _parada(f,k,UP,yb,furos,b.get('base',UP.y*YF+.3),**{q:v for q,v in op.items() if q != 'roupas'})
        if op.get('roupas'):
            zr,e = b['varao']
            with grupo((k*L,.9,0),0,e): arara(None,zr/e,op['roupas'])
    for k,f in enumerate(b['pontes']):
        if f and a-1 <= k <= z: random.seed(40+k); f((k+.5)*L)
    W = N*L+70; cx = (N-1)*L/2; piso = {'madeira': madeira, 'pedra': pedra, 'liso': lambda: liso(b['parede'],.8), 'vidro': lambda: liso('#E6EFF6',.12,coat=.6)}[b['piso']](); t = caixa(W,yb-YF,.5,piso,(cx,(yb+YF)/2,-.5),.07) if not furos else caixa(W,yb-YF-.2,.5,piso,(cx,(yb+YF+.2)/2,-.5),0)
    if furos: caixa(W,.5,.5,piso,(cx,YF+.25,-.5008),.07)
    for i,(x,y,w,d) in enumerate(furos):   # vão da cuba na bancada
        v = caixa(w,d,3,None,(x,y,-1.5),.28,6); [setattr(q,'use_smooth',False) for o in (t,v) for q in o.data.polygons]; v.hide_render = True; v.display_type = 'WIRE'; m = t.modifiers.new(f'furo{i}','BOOLEAN'); m.object = v; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'
    caixa(W,.4,14,liso(AZUL,.55),(cx,YF+.45,-14.5),0)
    if yb < 10:
        caixa(W,.4,34,liso(b['parede'],.85),(cx,yb+.2+.1*bool(b.get('azulejo')),-5),0)
        if b.get('azulejo'): c,q,n = b['azulejo']; azulejos(int(W/q)*q,q*n,q,c,yb); caixa(W,.22,.12,PL('#F8FAFC'),(cx,yb+.02,q*n),.03)
    if b.get('varao'): zr,e = b['varao']; tubo([(-20,.9,zr),(N*L+20,.9,zr)],.065,aco(.18))
    w = bpy.data.worlds.new('mundo'); bpy.context.scene.world = w; w.use_nodes = True; q = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); q.inputs[0].default_value = lin('#EAF0F7'); q.inputs[1].default_value = .5
    _sol('principal',(-8,-7,10),2.9,.4,(1,.97,.93)); _sol('enchimento',(10,-8,6),.7,.8,(.93,.96,1)); _area('faixa',(cx,-9,9),(cx,0,1),W,34*N,(1,1,1),2.2)
    s = bpy.context.scene; c = bpy.data.cameras.new('cam'); c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; n = z-a+1; c.ortho_scale = n*L; c.clip_end = 500; o = bpy.data.objects.new('cam',c); s.collection.objects.link(o); s.camera = o
    o.location = Vector(((a+z)*L/2,0,0))+UP*(UP.y*YF+(QUINA-ALTO/2)*L/1080)+D*90; o.rotation_euler = (-D).to_track_quat('-Z','Y').to_euler()
    os.makedirs(os.path.dirname(os.path.abspath(saida)),exist_ok=True); rende(os.path.abspath(saida),amostras,px*n,round(px*ALTO/1080),limiar=limiar)
ORDEM = ['verao','cozinha','guarda-roupa-noite','gaveta','pia','geladeira','despensa','banheiro','guarda-roupa','lavanderia','geladeira-noite','despensa-noite','lavanderia-noite']
if __name__ == '__main__':
    A = sys.argv[1:]
    if A[0] == 'lista': print('\n'.join(ORDEM))
    elif A[0] == 'todas':   # python bancadas.py todas 1080 32 ../../posts/bancadas .04   (pula as que já existem)
        import subprocess
        for n in ORDEM:
            f = os.path.join(A[3],n+'.png')
            if not os.path.exists(f): subprocess.run([sys.executable,os.path.abspath(__file__),n,A[1],A[2],f+'.tmp.png']+A[4:5],check=True); os.replace(f+'.tmp.png',f)
    else: monta(A[0],int(A[1]),int(A[2]),A[3],float(A[4]) if len(A) > 4 else .04,tuple(map(int,A[5].split('-'))) if len(A) > 5 else None)
