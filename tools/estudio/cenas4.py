# Banner principal: a estante em que cada coisa tem o seu nicho
from pecas import *
from cenas1 import potinho, massa, cafezinho, arroz, feijao
from cenas2 import parede_fina, abre, ROUPA
def estante(x0=0):
    c = madeira('#DDBF97','#C49C6C',1,'x'); cz = madeira('#DDBF97','#C49C6C',1,'z'); br = liso('#F4F6F9',.6); LW,LH,D,E = 4.35,3.75,3.5,.2; NC,NR=3,3; W=NC*LW+(NC+1)*E; H=NR*LH+(NR+1)*E
    fundos = {(0,0):'#1B2B4D',(1,1):'#D9A441',(2,2):'#0B7A5B',(2,0):'#F4F6F9'}
    with grupo((x0,0,0)):
        for j in range(NR+1): caixa(W,D,E,c,(0,0,j*(LH+E)),.03)
        for i in range(NC+1): caixa(E,D-.01,H,cz,(-W/2+E/2+i*(LW+E),0,0),.03)
        for i in range(NC):
            for j in range(NR): caixa(LW+.1,.08,LH+.1,liso(fundos.get((i,j),'#EEF2F7'),.75),(-W/2+E+LW/2+i*(LW+E),D/2-.08,E+j*(LH+E)-.05),.01)
        for x in (-W/2+.7,W/2-.7):
            for y in (-D/2+.5,D/2-.5): cil(.14,.75,liso('#0F172A',.5),(x,y,-.75),r2=.18)
        def nicho(i,j): return grupo((-W/2+E+LW/2+i*(LW+E),-.25,E+j*(LH+E)))
        # linha de cima
        with nicho(0,2): potinho(-1.2,.3,1.2,1.2,2.7,-.2,massa); potinho(.2,.45,1.2,1.2,2.0,-.12,arroz); potinho(1.45,.3,1.1,1.1,1.35,.1,cafezinho); potinho(.5,-.95,1.0,1.0,.85,-.2,feijao)
        with nicho(1,2):
            cer=liso('#F7F9FB',.28,coat=.4); b=madeira('#D6B081','#BC9160',1.4)
            for x,y,r,h,t in [(-1.15,.2,.68,1.9,'CAFÉ'),(.4,.35,.6,1.5,'CHÁ')]:
                with grupo((x,y,0)): torno([(0,0),(r-.08,0),(r-.02,.03),(r,.1),(r,h-.05),(r-.03,h),(0,h)],cer); cil(r*.99,.2,b,(0,0,h),.05); cil(r*.3,.2,b,(0,0,h+.18),.07); sup(lambda u,v: ((r+.006)*math.sin((u-.5)*1.45),-(r+.006)*math.cos((u-.5)*1.45),h*(.36+.3*v)),26,2,liso('#0F172A',.55)); curvo(t,r+.012,h*.51,r*.36,'#FFFFFF',1.0)
            planta((1.55,.1,0),.45,.85,'#0F172A',16,1.15,5)
        with nicho(2,2):
            a,b=tecido('#EFE7D9',34,.6,.2),tecido('#F8FAFC',18,.7,.4); R,HH,n=1.45,2.0,12; r=HH/n/1.72
            for k in range(n): z=r+k*HH/n; q=R*(.92+.1*math.sin(min(1,k/n*1.25)*PI/2)); tubo([(q*math.cos(t),q*.82*math.sin(t),z) for t in np.linspace(0,2*PI,121)[:-1]],r*1.05,a,fecha=True)
            for s in (-1,1): tubo([(s*R,-.35,HH*.86),(s*R*1.13,-.3,HH*1.1),(s*R*1.13,.3,HH*1.1),(s*R,.35,HH*.86)],r*.95,a,suave=True)
            macio(esfera(1.15,b,(0,.05,HH-.12),(1.1,.85,.62)),.24,.7,2); macio(esfera(.7,tecido('#D9A441',18,.7,.4),(.55,-.35,HH+.12),(1.0,.8,.5)),.2,.5,2)
        # linha do meio
        with nicho(0,1): [dobrada(2.5,2.0,.5,q,(-.65,.1,k*.5),random.uniform(-.04,.04),2,macia=.05) for k,q in enumerate(['#1E2F52','#9DB2C9','#F3F0EA','#5C7F74'])]; frasco(.42,1.55,'#1B2B4D',(1.35,-.15,0),'XAMPU',-.1)
        with nicho(1,1):
            garr=liso('#1B2B4D',.42,metal=.1,coat=.1); a=aco(.22)
            with grupo((-1.05,.2,0)): torno([(0,0),(.46,0),(.5,.05),(.5,.2)],a); torno([(.5,.2),(.505,.22),(.505,1.95),(.44,2.2),(.36,2.32),(.355,2.36)],garr); torno([(.36,2.34),(.375,2.36),(.375,2.5),(.3,2.52),(0,2.52)],a); cil(.35,.42,liso('#0F172A',.45),(0,0,2.5),.05)
            caneca(liso('#F8FAFC',.25,coat=.4),(.35,-.35,0),-.4,.46,.95); caneca(liso('#0F172A',.3,coat=.4),(1.4,.15,0),.5,.46,.95)
        with nicho(2,1):
            for i in range(2):
                z=i*1.55; parede_fina(caixa(3.4,2.4,1.36,vidro('#F7FBFD'),(0,.1,z),.13,5),.05); caixa(3.55,2.55,.15,PL('#F8FAFC'),(0,.1,z+1.34),.06)
                for k in range(3):
                    zz=z+.06; q=0
                    while zz<z+1.1: hh=random.uniform(.22,.3); macio(caixa(1.02,2.0,hh,tecido(ROUPA[(i*5+k*3+q*2)%8]),(-1.08+k*1.08,.1,zz),hh*.45,5),.02,.7,1); zz+=hh; q+=1
        # linha de baixo
        with nicho(0,0): caixa(3.1,1.9,1.15,liso('#E2E8F0',.75),(.25,.35,0),.04); caixa(3.2,2.0,.3,liso('#D9A441',.7),(.25,.35,1.0),.04); calcado('#F4F6F8',(-.35,.45,1.31),-1.05,True,L=2.35); calcado('#F4F6F8',(.75,.05,1.31),-1.2,False,L=2.35)
        with nicho(1,0):
            t=tecido('#E9E4DA',24,.45); az=liso('#1B2B4D',.6); macio(caixa(3.6,2.5,2.1,t,(0,.1,0),.12,5),.03,1.3,2); macio(caixa(3.75,2.65,.32,t,(0,.1,2.05),.1,5),.03,1.3,2); tubo([(-.55,-1.22,1.35),(-.55,-1.42,1.2),(.55,-1.42,1.2),(.55,-1.22,1.35)],.06,az,canto=.12); caixa(1.1,.03,.42,liso('#0F172A',.55),(0,-1.175,.55),.01); texto('INVERNO',.2,liso('#FFFFFF',.6),(0,-1.195,.76),ext=.003,larg=.9)
        with nicho(2,0):
            for i,(q,h,w) in enumerate([('#1E2F52',2.5,.36),('#D97706',2.25,.3),('#E2E8F0',2.55,.42),('#059669',2.1,.28),('#94A3B8',2.4,.34)]): caixa(w,1.7,h,liso(q,.65),(-1.6+i*.42,.2,0),.03)
            pote(.55,1.05,.05,liso('#0F172A',.5),(1.25,.0,0),b=.08)
            for k in range(6): 
                with grupo((1.25+.22*math.cos(k),.22*math.sin(k),.1),rx=random.uniform(-.13,.13),ry=random.uniform(-.13,.13)): cil(.07,2.0+.1*k,liso(['#D97706','#059669','#F8FAFC','#D9A441','#94A3B8','#C24D3E'][k],.4),seg=6)
    return W,H
def _banner(arq, larg, alt, x0, quadro, am, limiar, dire=(-.16,-1,.07), forca=2.6):
    limpa(); random.seed(11); W,H=estante(x0); f=fundo('#1A2745',None,3.0,90,40,.01); f.location.z=-3
    ch=caixa(90,30,.4,madeira('#B98F63','#9A7149',.7),(0,-12,-1.15),.01); ch['fixo']=1; rp=caixa(90,.16,.9,liso('#1F2E50',.5),(0,2.95,-.75),.03); rp['fixo']=1
    luz(forca,.5,'#DCE6F2',(x0*.6,0,5)); camera(dire=dire,lente=60,quadro=quadro,larg=larg,alt=alt,dof=(8,0)); rende(arq,am,limiar=limiar)
def banner(arq, tam=2400, am=64, limiar=.03): _banner(arq,tam,int(tam*.46),7.4,(0,0,5.6,14.3),am,limiar)
def banner_cel(arq, tam=1080, am=64, limiar=.03): _banner(arq,tam,int(tam*.92),0,(0,0,5.6,14.2),am,limiar,(-.12,-1,.06),1.25)
CENAS['banner']=lambda a,t,am,l: banner(a,int(t*2.4),am,l); CENAS['banner_cel']=lambda a,t,am,l: banner_cel(a,int(t*1.08),am,l)
