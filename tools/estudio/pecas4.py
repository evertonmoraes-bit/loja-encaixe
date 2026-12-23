# Peças da linha Apple, brinquedos e bebê. Genéricas: mostram o tipo de produto, sem logotipo.
from pecas3 import *
from pecas3 import _cap
def c4(nome, *a, **k):
    """registra a cena com o id do produto"""
    def d(f): f.__name__ = nome; return cena(*a, **k)(f)
    return d
V,A,Y,R,B,L,P_ = '#0B9A6D','#2563EB','#F2B632','#DC2626','#F8FAFC','#EE7B4A','#8B5CF6'
pl = lambda c, r=.35: liso(c, r, coat=.35)
deita = (-PI/2, 0, 0)
def disco(r, h, c, loc=(0,0,0), rot=(0,0,0), b=.03): return cil(r, h, c if not isinstance(c, str) else pl(c), loc, b, rot=rot)
def capsula(r, h, m, loc=(0,0,0), rot=(0,0,0)): return cil(r, h, m, loc, r*.95, rot=rot)
# ---------- eletrônicos ----------
def tela(w, h, y=0, z=0, noite=False):
    """papel de parede aceso, com colinas e sol; a base fica em z"""
    c = ('#16346E','#2563EB','#38BDF8','#F59E0B') if noite else ('#CFE3F7','#1E3A6E','#0B7A5B','#F59E0B')
    placa(w,h,.01,.06,brilho(c[0],.85),(0,y,z+h/2))
    for k,(cor,a,e) in enumerate(((c[1],.42,.13),(c[2],.22,.09))): extruda([(-w/2+.04,.04)]+[(x,h*(a+e*math.sin(x/w*7+k*2))) for x in np.linspace(-w/2+.04,w/2-.04,26)]+[(w/2-.04,.04)],.006,brilho(cor,.8),(0,y-.008-.005*k,z))
    esfera(h*.085,brilho(c[3],1.2),(w*.24,y-.012,z+h*.76),(1,.03,1))
def tablet(loc=(0,0,0), rz=0, rx=-.22, w=3.4, h=2.5, noite=False, cor='#C9D1DB'):
    with grupo(loc, rz, rx=rx): placa(w,h,.12,.18,aco(.32,cor),(0,0,h/2),b=.03); placa(w-.06,h-.06,.01,.16,liso('#05080F',.1,coat=1),(0,-.06,h/2)); tela(w-.3,h-.3,-.07,.15,noite)
def caneta(loc, rz=0, L=1.9): capsula(.06,L,pl('#F8FAFC'),loc,(PI/2,0,rz))
def capinha(loc=(0,0,0), rz=0, rx=0, cor='#1E63B0', w=1.4, h=2.8):
    """capa vista por trás, com o anel do ímã"""
    with grupo(loc, rz, rx=rx):
        m = liso(cor,.5,coat=.05); placa(w,h,.16,.24,m,(0,0,h/2),b=.05); placa(.5,1.16,.07,.22,liso('#0F172A',.45),(-w*.25,-.07,h-.8),b=.015)
        for i in range(3): disco(.11,.02,liso('#0A1430',.05,coat=1),(-w*.25,-.1,h-.46-i*.34),(PI/2,0,0),.004)
        aro(.4,.028,liso('#F8FAFC',.5),(.0,-.085,h*.36),(PI/2,0,0)); caixa(.05,.02,.28,liso('#F8FAFC',.5),(0,-.085,h*.36-.72),.008)
def cabo_usb(pts, cor='#F8FAFC', r=.055): return tubo(pts, r, liso(cor,.6), suave=True, res=6)
def ponta_usb(loc, rz=0):
    with grupo(loc, rz): caixa(.26,.62,.17,pl('#F8FAFC'),(0,.31,0),.06,5); caixa(.2,.26,.075,aco(.2),(0,-.12,.047),.035,5)
def fonte(loc=(0,0,0), rz=0):
    with grupo(loc, rz): caixa(1.2,1.2,1.2,pl('#F8FAFC'),(0,0,0),.2,8); placa(.3,.1,.012,.045,liso('#111827',.5),(0,-.605,.6))
# ---------- brinquedos ----------
def roda(loc, r=.3, w=.18, eixo='x', calota='#F8FAFC'):
    with grupo(loc, PI/2 if eixo=='y' else 0): disco(r,w,liso('#1A1D24',.7),(-w/2,0,0),(0,PI/2,0),.04); disco(r*.55,w+.03,calota,(-w/2-.015,0,0),(0,PI/2,0),.02)
def carrinho(loc, rz=0, cor=R, esc=1):
    """carrinho de metal, com a frente em -x"""
    with grupo(loc, rz, esc):
        P=[(-1.1,.12),(-1.12,.36),(-.95,.48),(-.45,.56),(-.12,.92),(.45,.94),(.85,.62),(1.08,.58),(1.12,.14)]; extruda(P,.92,liso(cor,.18,coat=.9,metal=.2),(0,0,.08),b=.06)
        extruda([(-.34,.6),(-.08,.86),(.4,.87),(.72,.62)],.95,liso('#0B1020',.06,coat=1),(0,0,.08),b=.01); [caixa(.75,.1,.012,liso('#F8FAFC',.4),(-.72,y,.58),.004,rot=(0,-.14,0)) for y in (-.16,.16)]
        for x in (-.66,.66):
            for y in (-.44,.44): roda((x,y,.27),.27,.16,'y','#E2E8F0')
        [esfera(.09,liso('#FEF3C7',.1,coat=1),(-1.1,y,.48),(.5,1,.8)) for y in (-.3,.3)]
def dado(loc, rz=0, l=.5, cor=B, n=(5,3)):
    with grupo(loc, rz):
        caixa(l,l,l,pl(cor),(0,0,0),l*.16,5); k = liso(AZUL,.5); pts = {1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}
        for x,y in pts[n[0]]: disco(l*.09,.01,k,(x*l*.25,y*l*.25,l-.004),b=.002)
        for x,y in pts[n[1]]: disco(l*.09,.01,k,(x*l*.25,-l/2+.004,l/2+y*l*.25),(PI/2,0,0),.002)
def peao(loc, cor=R, esc=1): torno([(0,0),(.2,0),(.2,.06),(.1,.16),(.075,.4),(.12,.44),(.0,.44)],pl(cor),loc).scale=(esc,)*3; esfera(.13*esc,pl(cor),(loc[0],loc[1],loc[2]+.52*esc))
def casinha(loc, cor=V, rz=0, e=1):
    with grupo(loc, rz, e): extruda([(-.2,0),(.2,0),(.2,.22),(0,.42),(-.2,.22)],.34,pl(cor),b=.025)
def cubo_letra(loc, t, cor, rz=0, l=.72):
    with grupo(loc, rz): caixa(l,l,l,pl(cor,.4),(0,0,0),.07,4); texto(t,l*.64,liso('#FFFFFF',.5),(0,-l/2-.003,l/2))
def peca_qc(m, loc, rz=0, l=.6, e=.12, abas=(1,-1,1,-1)):
    """peça de quebra-cabeça deitada; abas: direita, cima, esquerda, baixo (1 sai, -1 entra, 0 reta)"""
    P=[]; c=[(-l/2,-l/2),(l/2,-l/2),(l/2,l/2),(-l/2,l/2)]
    for i,a in zip(range(4),(abas[3],abas[0],abas[1],abas[2])):
        p,q = Vector(c[i]),Vector(c[(i+1)%4]); u=(q-p).normalized(); n=Vector((u.y,-u.x)); P.append(tuple(p))
        if a: mid=(p+q)/2+n*a*l*.13; P += [tuple(mid+u*l*.135*math.sin(t)-n*a*l*.135*math.cos(t)) for t in np.linspace(-2.6+PI,2.6-PI,3)[:0]]+[tuple(mid+(u*-math.sin(t)+n*a*-math.cos(t))*l*.14) for t in np.linspace(.62,2*PI-.62,13)]
    with grupo(loc, rz): return extruda(P,e,m,(0,0,e/2),deita,b=.012)
def painel_qc(nx, ny, cor, loc=(0,0,0), rz=0, l=.6, e=.12, fora=()):
    with grupo(loc, rz):
        rnd = random.Random(4); H={(i,j):rnd.choice((1,-1)) for i in range(nx) for j in range(ny)}; W={(i,j):rnd.choice((1,-1)) for i in range(nx) for j in range(ny)}
        for i in range(nx):
            for j in range(ny):
                if (i,j) in fora: continue
                ab=(H[i,j] if i<nx-1 else 0, W[i,j] if j<ny-1 else 0, -H[i-1,j] if i else 0, -W[i,j-1] if j else 0); peca_qc(liso(cor(i,j),.5,coat=.15),((i-(nx-1)/2)*l,(j-(ny-1)/2)*l,0),0,l*.985,e,ab)
def urso(loc=(0,0,0), rz=0, esc=1, cor='#C98F5A', claro='#F1DCC0', cao=False, olho='#10131A'):
    """bicho de pelúcia sentado"""
    m = liso(cor,.95,sheen=.8,bump=.5,esc=38); k = liso(claro,.95,sheen=.8,bump=.5,esc=38); o = liso(olho,.1,coat=1)
    with grupo(loc, rz, esc):
        esfera(.95,m,(0,0,.9),(1,.86,1)); esfera(.62,k,(0,-.4,.85),(1,.68,1.1)); esfera(.78,m,(0,-.08,2.2),(1.08,.95,.95)); esfera(.38,k,(0,-.7,2.02),(1.12,.8,.8)); esfera(.13,o,(0,-1.02,2.14),(1.25,.8,.85)); [esfera(.085,o,(s*.3,-.74,2.42)) for s in (-1,1)]
        for s in (-1,1):
            esfera(.4,m,(s*.62,-.72,.32),(.9,1.45,.85)); esfera(.24,k,(s*.62,-1.24,.34),(1,.35,1)); esfera(.3,m,(s*.98,-.34,1.12),(.8,1.0,1.65),(.5,s*-.5,0))
            if cao: esfera(.34,liso('#8A5A33',.95,sheen=.8,bump=.5,esc=38),(s*.84,-.05,2.12),(.42,.85,1.55),(0,s*-.22,0))
            else: esfera(.3,m,(s*.62,0,2.86),(1,.55,1)); esfera(.18,k,(s*.62,-.12,2.86),(1,.45,1))
def chocalho(loc, rz=0, c1=R, c2=Y, tipo='bola'):
    with grupo(loc, rz):
        capsula(.13,1.3,pl(c2),(0,-1.25,.42),(-PI/2,0,0)); aro(.3,.09,pl(c2),(0,-1.5,.42),n=40)
        if tipo=='bola': esfera(.5,pl(c1),(0,.35,.5)); aro(.5,.05,pl(B),(0,.35,.5),(0,0,0))
        elif tipo=='flor': [esfera(.26,pl(c1),(.36*math.cos(a),.35+.36*math.sin(a),.42),(1,1,.75)) for a in np.linspace(0,2*PI,7)[:-1]]; esfera(.27,pl(B),(0,.35,.5))
        else: estrela(c1,(0,.35,.28),0,.62,.3,pl(c1),dentro=.6)
def bolha(r, h, m, loc=(0,0,0)): return torno([(0,0),(r*.92,0),(r,.08),(r,h-.12),(r*.86,h),(0,h)],m,loc)
# ---------- bebê ----------
def fralda(loc=(0,0,0), rz=0, w=1.55, d=1.9, h=.24, cor='#7CC4EA'):
    """fralda fechada, deitada"""
    with grupo(loc, rz):
        m = liso('#FBFCFE',.9,sheen=.4); macio(caixa(w,d,h,m,(0,0,0),.11,6),.03,.5,1); [caixa(.34,.3,.02,liso(cor,.6),(s*(w*.3),-d*.32,h),.01) for s in (-1,1)]; caixa(w*.42,.24,.014,liso(cor,.6),(0,-d*.32,h),.006)
        tubo([(-w/2+.04,-d*.46,h*.5),(-w/2+.02,0,h*.5),(-w/2+.04,d*.46,h*.5)],.035,liso(cor,.7)); tubo([(w/2-.04,-d*.46,h*.5),(w/2-.02,0,h*.5),(w/2-.04,d*.46,h*.5)],.035,liso(cor,.7))
def pilha_fraldas(loc, n=5, rz=0, cor='#7CC4EA', w=1.55):
    with grupo(loc, rz): [fralda((random.uniform(-.03,.03),random.uniform(-.03,.03),i*.25),random.uniform(-.04,.04),w,cor=cor) for i in range(n)]
def fralda_calca(loc=(0,0,0), rz=0, esc=1, cor='#7CC4EA'):
    """fralda de vestir vista de frente, apoiada em pé"""
    with grupo(loc, rz, esc, rx=-.12):
        m=liso('#FBFCFE',.9,sheen=.4); c=liso(cor,.65); L_=[(-.42,0),(.42,0)]+[(1.22-.8*math.cos(a),1.15*math.sin(a)) for a in np.linspace(.1,PI/2,14)]+[(1.22,1.95),(-1.22,1.95)]+[(-1.22+.8*math.cos(a),1.15*math.sin(a)) for a in np.linspace(PI/2,.1,14)]
        extruda(L_,.5,m,b=.17); extruda([(-1.2,1.62),(1.2,1.62),(1.2,1.93),(-1.2,1.93)],.53,m,b=.1); [caixa(2.36,.02,.035,c,(0,-.272,z),.008) for z in (1.68,1.77,1.86)]
        for s in (-1,1): tubo([(s*(1.22-.87*math.cos(a)),-.258,1.15*math.sin(a)+.09) for a in np.linspace(.2,1.35,14)],.022,c)
        [esfera(r,c,(x,-.25,z),(1,.12,1)) for x,z,r in ((-.42,1.25,.12),(.42,1.25,.12),(0,1.02,.15),(0,1.4,.08),(-.13,.62,.07),(.13,.62,.07))]
def pacote(loc=(0,0,0), rz=0, t='M', cor='#1E9BD7', w=3.2, d=1.5, h=2.4, nome='FRALDAS', claro='#EAF6FD'):
    """pacote plástico fechado, com alça"""
    with grupo(loc, rz):
        m=liso(cor,.28,coat=.5); macio(caixa(w,d,h,m,(0,0,0),.24,8),.07,.7,1); y=-d/2-.05
        extruda(redondo(w*.8,h*.62,.28),.02,liso(claro,.45),(0,y,h*.5)); disco(h*.21,.03,liso(cor,.4),(-w*.2,y-.01,h*.5),(PI/2,0,0),.01); texto(t,h*(.24 if len(t)<3 else .17),liso('#FFFFFF',.5),(-w*.2,y-.045,h*.5),larg=h*.34)
        texto(nome,.27,liso(AZUL,.6),(w*.17,y-.02,h*.57),larg=w*.38); texto('DESCARTÁVEIS' if nome=='FRALDAS' else 'UMEDECIDOS',.15,liso(AZUL,.6),(w*.17,y-.02,h*.44),larg=w*.36)
        sup(lambda u,v:((2*u-1)*.62,(v-.5)*.3,h-.02+.34*math.sin(PI*u)),20,4,liso(claro,.4,coat=.3),esp=.03)
def lencos(loc=(0,0,0), rz=0, cor='#0B9A6D', aberto=False, claro='#EAF8F2', rot=(0,0,0), w=2.3, d=1.35, h=.62):
    """pacote de lenços umedecidos deitado, com tampa"""
    with grupo(loc, rz, rx=rot[0]):
        macio(caixa(w,d,h,liso(cor,.26,coat=.6),(0,0,0),.2,8),.06,.5,1); [caixa(.12,d*.96,.05,liso(cor,.4),(s*(w/2+.02),0,h*.42),.02) for s in (-1,1)]
        caixa(1.15,.82,.07,pl('#F8FAFC'),(0,.02,h),.03,5)
        if aberto:
            with grupo((0,.42,h+.06),rx=1.25): caixa(1.1,.76,.06,pl('#F8FAFC'),(0,.38,0),.03,5)
            caixa(.72,.42,.012,liso('#CBD5E1',.6),(0,0,h+.066),.004); sup(lambda u,v:((2*u-1)*(.3+.22*v)+.05*math.sin(v*9),.1*math.sin(u*8+v*3)*(.4+v)-.05,h+.05+.72*v),30,20,liso('#FFFFFF',.95,sheen=.5),esp=.012)
        else: caixa(1.08,.74,.06,pl('#F8FAFC'),(0,.02,h+.06),.03,5); caixa(.3,.07,.05,liso(cor,.4),(0,-.4,h+.06),.02)
        extruda(redondo(1.5,h*.5,.12),.012,liso(claro,.5),(0,-d/2-.045,h*.5)); texto('LENÇOS',.17,liso(AZUL,.6),(0,-d/2-.056,h*.5),larg=1.2)
def nuvem(loc, esc=1, cor='#FFFFFF'):
    with grupo(loc, 0, esc): [macio(esfera(r,liso(cor,.95,sheen=.7,bump=.6,esc=14),(x,y,z)),.05,.3,1) for x,y,z,r in ((-.5,0,.3,.32),(0,0,.42,.45),(.52,0,.32,.34),(.1,-.25,.26,.28))]
def lua(loc, R=.9, cor='#F6D56A'):
    """lua crescente: arco de fora e arco de dentro que se encontram nas pontas"""
    a0=.95; px,pz=R*math.cos(a0),R*math.sin(a0); cx=R*.5; r2=math.hypot(px-cx,pz); b0=math.atan2(pz,px-cx)
    P=[(R*math.cos(a),R*math.sin(a)) for a in np.linspace(a0,2*PI-a0,40)]+[(cx+r2*math.cos(a),r2*math.sin(a)) for a in np.linspace(2*PI-b0,b0,30)[1:-1]]
    extruda(P,R*.33,pl(cor),loc,b=R*.05)
