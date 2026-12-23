# Departamento de brinquedos: do bebê ao adolescente. Genéricos, sem logotipo nem personagem.
from pecas4 import *
@c4('cachorrinho-aprender-brincar', ocupa=.86)
def _():
    urso(cor='#D9A45F',claro='#F7E7CE',cao=True); P=[(.34*(16*math.sin(t)**3)/16,.34*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16) for t in np.linspace(0,2*PI,48)[:-1]]; extruda(P,.14,pl(R),(0,-.84,.95),(-.12,0,0),b=.04)
    cubo_letra((1.75,-.3,0),'A',A,.25); cubo_letra((-1.8,-.4,0),'1',V,-.3)
@c4('mordedores-silicone', 'pedra', dire=(0,-1,.75), ocupa=.84)
def _():
    s=lambda c: liso(c,.55,sss=.1)
    aro(.62,.2,s('#8CCFC0'),(-1.0,.65,.2),res=8); [esfera(.09,s('#8CCFC0'),(-1.0+.62*math.cos(a),.65+.62*math.sin(a),.38)) for a in np.linspace(0,2*PI,15)[:-1]]
    with grupo((1.0,.75,0),.2): [esfera(.33,s('#F2B8A0'),(.48*math.cos(a),.48*math.sin(a),.2),(1,1,.6)) for a in np.linspace(0,2*PI,7)[:-1]]; disco(.3,.42,s('#F7E3C5'),b=.12)
    with grupo((-.75,-1.0,0),-.25): extruda([(x,z) for x,z in redondo(.5,1.3,.24)],.28,s('#F6D56A'),(0,0,.14),deita,b=.1); [esfera(.36,s('#F6D56A'),(0,y,.17),(1,1,.55)) for y in (-.7,.7)]
    aro(.42,.13,s('#9DB8E8'),(.95,-.85,.13),res=8); esfera(.3,s('#9DB8E8'),(.95,-.32,.18),(1,1,.6))
@c4('mobile-musical-berco', 'pedra', ocupa=.93, dire=(0,-1,.12))
def _():
    w=pl('#F8FAFC'); caixa(1.0,.8,.9,w,(-1.9,.3,0),.2,8); disco(.22,.06,Y,(-1.9,-.1,.45),(PI/2,0,0)); tubo([(-1.9,.3,.8),(-1.9,.3,4.0),(-1.6,.3,4.75),(-.8,.3,5.0),(.35,.3,4.85)],.09,w,canto=.7); cil(.03,.35,w,(.35,.3,4.5)); cil(.34,.16,w,(.35,.3,4.4),.06)
    for a,(t,c,l) in zip((.15,1.75,3.3,4.85),(('e',Y,1.35),('l','#7CC4EA',1.6),('n','#FFFFFF',1.3),('b','#F2A6B0',1.7))):
        x,y=.35+1.35*math.cos(a),.3+.8*math.sin(a); tubo([(.35,.3,4.47),(x,y,4.47)],.055,w); tubo([(x,y,4.47),(x,y,4.47-l)],.014,liso('#94A3B8',.7)); f=tecido(c)
        with grupo((x,y,4.47-l-.3)):
            if t=='e': extruda([p for k in range(5) for p in ((.42*math.sin(k*2*PI/5),.42*math.cos(k*2*PI/5)),(.22*math.sin(k*2*PI/5+PI/5),.22*math.cos(k*2*PI/5+PI/5)))],.24,f,b=.07)
            elif t=='l': lua((0,0,0),.42,c)
            elif t=='n': nuvem((0,0,-.3),.72)
            else: esfera(.36,f,esc=(1,1,1.1)); esfera(.1,f,(0,0,-.42))
@c4('ginasio-atividades-bebe', 'pedra', dire=(0,-1,.45), ocupa=.93)
def _():
    macio(cil(2.7,.18,tecido('#BFE0F2'),b=.08),.04,.8,1); macio(cil(2.2,.05,tecido('#F7F1E3'),(0,0,.17),b=.02),.02,.8,1); estrela(Y,(-1.1,-.8,.2),.2,.45,.05,tecido(Y)); estrela('#F2A6B0',(1.2,-.9,.2),.4,.4,.05,tecido('#F2A6B0'))
    for s,c in ((1,'#0B9A6D'),(-1,'#EE7B4A')): tubo([(-1.95*s,-1.5,.12),(-1.35*s,-1.0,1.9),(0,0+.02*s,2.85),(1.35*s,1.0,1.9),(1.95*s,1.5,.12)],.12,tecido(c),suave=True)
    for x,y,z,c in ((-.72,-.55,2.45,R),(0,0,2.75,Y),(.72,-.55,2.45,A),(-.75,.55,2.4,P_),(.75,.55,2.4,V)): tubo([(x,y,z),(x,y,z-.7)],.02,liso('#94A3B8',.7)); esfera(.28,pl(c),(x,y,z-.95)) if c in (R,A,V) else aro(.25,.09,pl(c),(x,y,z-.95),(PI/2,0,0))
@c4('chocalhos-sensoriais', dire=(0,-1,.7), ocupa=.85)
def _(): chocalho((-1.35,.35,0),-.25,A,Y,'bola'); chocalho((.05,.7,0),0,L,V,'flor'); chocalho((1.45,.3,0),.25,Y,R,'estrela')
@c4('brinquedos-de-banho', None, '#BFE4F4', dire=(0,-1,.45), ocupa=.86)
def _():
    patinho((-1.1,.3,0),-.35,1.15); patinho((-2.0,-.8,0),.2,.6)
    with grupo((1.0,.5,0),.25): extruda([(-1.0,.65),(-.75,0),(.75,0),(1.0,.65)],.9,pl(R),b=.1); caixa(.85,.6,.5,pl(B),(-.1,0,.62),.08); cil(.16,.5,pl(A),(-.1,0,1.1),.04); aro(.17,.03,pl(B),(-.1,0,1.45))
    for i,c in enumerate((A,Y,V)): pote(.42-.05*i,.5,.04,pl(c),(1.5-.0*i,-1.0,i*.34),r2=.48-.05*i)
    espuma((0,-1.0,0),60,.9,(.05,.14)); espuma((-.2,1.2,0),50,1.1,(.06,.18))
@c4('mega-bloks-sacola', ocupa=.9)
def _():
    u=1.0
    def g(nx,ny,c,loc,rz=0):
        with grupo(loc,rz,2.0): bloco(nx,ny,c,(0,0,0),0,.5)
    g(3,2,A,(-.9,.4,0)); g(2,2,R,(-1.4,.4,1.0)); g(1,2,Y,(.1,.4,1.0)); g(2,1,V,(-.9,.4,2.0)); g(2,2,Y,(1.55,-.35,0),.3); g(1,1,R,(1.55,-.35,1.0),.3); g(1,1,V,(-.5,-1.55,0),.5); g(2,1,L,(-2.2,-1.35,0),-.25)
@c4('andador-de-empurrar', 'pedra', dire=(-.35,-1,.25), ocupa=.88)
def _():
    caixa(2.6,.5,2.2,pl('#F8FAFC'),(0,0,.55),.22,8); [tubo([(s*1.2,.1,2.2),(s*1.25,.7,3.2),(s*.9,.95,3.6)],.13,pl(A),canto=.4) for s in (-1,1)]; tubo([(-1.0,.92,3.55),(1.0,.92,3.55)],.16,pl(R)); [caixa(.4,2.6,.4,pl(A),(s*1.35,.5,.3),.14,6) for s in (-1,1)]
    for s in (-1,1):
        for y in (-.7,1.6): roda((s*1.62,y,.42),.42,.26,'x',Y)
    disco(.42,.1,Y,(-.65,-.24,2.1),(PI/2,0,0)); [disco(.1,.1,R,(-.65+.27*math.cos(a),-.32,2.1+.27*math.sin(a)),(PI/2,0,0)) for a in np.linspace(0,2*PI,6)[:-1]]
    [caixa(.36,.16,.6,pl(c),(.2+i*.4,-.22,1.75),.06) for i,c in enumerate((R,V,A))]; aro(.28,.08,pl(V),(-.65,-.3,1.15),(PI/2,0,0)); tubo([(.0,-.4,1.15),(1.1,-.4,1.15)],.04,aco(.25)); [esfera(.16,pl(c),(.18+i*.34,-.4,1.15)) for i,c in enumerate((Y,R,A))]
@c4('livro-de-pano', dire=(0,-1,.7), ocupa=.86)
def _():
    for s in (-1,1):
        with grupo((s*1.13,0,0),0,ry=s*-.1):
            for k,c in enumerate(('#1E9BD7','#F7F1E3','#F7F1E3')): macio(caixa(2.2,2.3,.2,tecido(c),(0,0,k*.17),.09,5),.04,.6,2)
    a=tecido(Y); macio(cil(.5,.1,a,(-1.15,.15,.58),.04),.02,.4,1); [caixa(.12,.36,.07,a,(-1.15+.72*math.cos(t),.15+.72*math.sin(t),.58),.03,rot=(0,0,t+PI/2)) for t in np.linspace(0,2*PI,10)[:-1]]
    estrela(R,(1.1,.45,.58),.1,.5,.09,tecido(R)); estrela(V,(.65,-.6,.55),.3,.32,.09,tecido(V)); macio(cil(.3,.1,tecido(A),(1.6,-.55,.58),.04),.02,.4,1); esfera(.3,tecido('#F2A6B0'),(-2.55,-1.0,.25)); 
@c4('pote-de-formas', ocupa=.88)
def _():
    pote(1.15,1.75,.07,pl(A),(-.6,.5,0),r2=1.25); cil(1.3,.2,pl(Y),(-.6,.5,1.72),.07); k=liso('#7A5510',.8); disco(.27,.012,k,(-1.1,.3,1.915),b=.002); caixa(.5,.5,.012,k,(-.1,.3,1.915),.002); estrela(Y,(-.6,1.05,1.915),0,.34,.012,k)
    caixa(.72,.72,.72,pl(R),(1.3,.2,0),.07); estrela(V,(.35,-1.2,0),.2,.55,.5,pl(V)); cil(.4,.65,pl(L),(-1.0,-1.35,0),.05); extruda([(-.45,0),(.45,0),(0,.78)],.55,pl(Y),(1.5,-1.0,0),(0,0,-.4),b=.05)
@c4('xilofone-infantil', dire=(0,-1,.65), ocupa=.9)
def _():
    w=madeira('#E2BC8A','#C4935C',1.0)
    with grupo((0,.3,0),-.12):
        [caixa(4.6,.24,.3,w,(0,s*.62,0),.05,rot=(0,0,s*-.1)) for s in (-1,1)]
        for i,c in enumerate((R,L,Y,'#7CC252',V,'#1E9BD7',A,P_)): h=2.5-i*.17; caixa(.46,h,.12,pl(c),(-1.95+i*.56,0,.3),.05); [cil(.05,.04,aco(.2),(-1.95+i*.56,s*(h/2-.25),.41),.02) for s in (-1,1)]
    for x,r in ((-.6,1.25),(.5,1.7)):
        with grupo((x,-1.75,.18),r): cil(.055,2.0,w,(0,1.0,0),rot=(PI/2,0,0)); esfera(.2,pl(R),(0,1.05,0))
@c4('bolas-sensoriais', dire=(0,-1,.5), ocupa=.86)
def _():
    for (x,y,r,c,t) in ((-1.15,.5,.85,R,0),(.75,.65,.95,'#1E9BD7',1),(-.15,-.85,.62,Y,2),(1.55,-.75,.6,V,0),(-1.75,-.95,.5,P_,1)):
        m=liso(c,.45,coat=.15); esfera(r,m,(x,y,r)); g=(1+5**.5)/2; N=46
        for i in range(N):
            z=1-2*(i+.5)/N; a=2*PI*i/g; q=(1-z*z)**.5; p=Vector((q*math.cos(a),q*math.sin(a),z))
            if t<2: esfera(r*(.11 if t==0 else .075),m,(x+p.x*r,y+p.y*r,r+p.z*r),(1,1,1),seg=16)
        if t==2: [aro(r*1.0,.045,m,(x,y,r),(PI/2,0,a)) for a in np.linspace(0,PI,8)[:-1]]
@c4('lego-duplo', ocupa=.9)
def _():
    def g(nx,ny,c,loc,rz=0):
        with grupo(loc,rz,1.7): bloco(nx,ny,c,(0,0,0),0,.48)
    h=.8; g(4,2,V,(-.5,.5,0)); g(1,2,R,(-1.78,.5,h)); g(1,2,R,(.77,.5,h)); g(1,2,R,(-1.78,.5,2*h)); g(1,2,R,(.77,.5,2*h)); g(4,2,Y,(-.5,.5,3*h)); g(2,2,A,(-.5,.5,4*h))
    m=pl('#F8FAFC'); 
    with grupo((1.35,-1.1,0),-.35): caixa(1.2,.6,.62,m,(0,0,.4),.16,6); caixa(.5,.52,.52,m,(-.72,0,.85),.14,6); [cil(.13,.45,pl('#1F2937'),(x,y,0)) for x in (-.4,.4) for y in (-.17,.17)]; [esfera(.05,liso('#10131A',.1,coat=1),(-.93,y,1.18)) for y in (-.18,.18)]; esfera(.24,pl('#1F2937'),(.15,-.24,.75),(1,.3,.8))
    g(2,1,L,(-1.3,-1.4,0),.2)
@c4('play-doh-potes', ocupa=.9)
def _():
    for i,c in enumerate(('#EE5A6A','#F2B632','#1E9BD7','#0B9A6D')): pote_massa((-1.95+i*1.3,.7,0),0,c,tampa=c)
    for i,c in enumerate(('#8B5CF6','#EE7B4A','#F8FAFC')): pote_massa((-1.3+i*1.3,.7,1.25),0,c,tampa=c)
    estrela('#1E9BD7',(-1.4,-.75,0),.2,.5); estrela('#EE5A6A',(1.35,-.75,0),.1,.46,pontas=8,dentro=.78); esfera(.36,liso('#0B9A6D',.75,bump=.25,esc=12),(0,-.85,.34))
@c4('kit-medico-infantil', ocupa=.9)
def _():
    with grupo((-.6,.8,0),-.1):
        caixa(2.9,1.0,1.9,pl('#1E9BD7'),(0,0,0),.22,8); tubo([(-.6,0,1.85),(-.6,0,2.35),(.6,0,2.35),(.6,0,1.85)],.11,pl(B),canto=.25); disco(.55,.06,B,(0,-.5,.98),(PI/2,0,0)); [caixa(a,.05,b,pl(V),(0,-.58,.98-b/2),.02) for a,b in ((.66,.22),(.22,.66))]
    tubo([(.9,-.7,.1),(1.5,-1.3,.1),(2.3,-.9,.1),(2.2,.2,.1),(1.7,.7,.1),(1.4,.4,.1)],.075,pl(A),suave=True); disco(.34,.16,Y,(.75,-.6,0)); disco(.22,.05,B,(.75,-.6,.15)); [tubo([(1.4,.4,.1),(1.2+s*.25,.3+s*.3,.14),(1.0+s*.3,.05+s*.4,.2)],.05,aco(.25),suave=True) for s in (-1,1)]
    with grupo((-1.3,-1.0,.17),.35): cil(.17,1.1,pl('#EAF6FD'),(-.55,0,0),rot=(0,PI/2,0)); cil(.12,.55,pl(V),(.55,0,0),rot=(0,PI/2,0)); disco(.24,.07,V,(1.08,0,0),(0,PI/2,0)); cil(.05,.3,pl(B),(-.85,0,0),rot=(0,PI/2,0))
@c4('quebra-cabeca-progressivo', dire=(0,-1,.95), ocupa=.9)
def _():
    F=lambda c1,c2,cc: (lambda i,j: cc if (i,j) in ((1,1),(1,0)) else c1 if (i+j)%2 else c2)
    painel_qc(2,2,lambda i,j:(R,Y,V,A)[i*2+j],(-1.75,.9,0),.08,.85,.16); painel_qc(3,3,F('#7CC4EA','#38A9E0',Y),(1.0,.75,0),-.05,.72,.16,((2,0),)); painel_qc(4,2,lambda i,j:(V,'#7CC252',L,Y)[(i+j)%4],(-1.0,-1.35,0),-.04,.62,.16)
    peca_qc(liso('#38A9E0',.5,coat=.15),(1.55,-1.0,0),.5,.72,.16,(0,1,-1,0))
@c4('pula-macaco', 'pedra', ocupa=.9)
def _():
    t=madeira('#B98750','#8A5A33',1,'z'); [cil(.34-.02*i,.5,t,(0,.4,.2+i*.46),.09,r2=.42-.02*i) for i in range(7)]; cil(1.4,.22,pl(V),(0,.4,0),.08); m=liso('#1F9A55',.45,coat=.2)
    for k in range(8): a=k*PI/4+.2; o=sup(lambda u,v:((2*u-1)*.42*math.sin(PI*min(1,v*.93+.07))**.7,1.9*v,.55*math.sin(PI*v*.75)-.75*v*v),8,18,m,(0,.4,3.45),(0,0,a),esp=.04)
    def mico(loc,rz=0,c='#8A5A33',e=.6):
        with grupo(loc,rz,e):
            b=pl(c); k=pl('#F1DCC0'); esfera(.42,b,(0,0,.5),(1,.8,1.15)); esfera(.36,b,(0,-.03,1.2)); esfera(.26,k,(0,-.2,1.14),(1,.65,.85)); [esfera(.13,k,(s*.38,0,1.24),(.5,1,1)) for s in (-1,1)]; [esfera(.045,liso('#10131A',.1),(s*.11,-.36,1.24)) for s in (-1,1)]; [tubo([(s*.3,0,.75),(s*.65,-.1,1.1),(s*.5,-.15,1.6)],.09,b,suave=True) for s in (-1,1)]; [esfera(.16,b,(s*.22,-.25,.12),(1,1.4,.8)) for s in (-1,1)]
    mico((-1.55,-.75,0),-.2,A); mico((-.4,-1.15,0),0,R); mico((.85,-1.0,0),.2,'#D9A441'); mico((1.75,-.3,0),.4,V); mico((-.95,.05,2.35),-.2,R,.55); mico((1.0,.0,2.1),.2,A,.55)
@c4('hot-wheels-carrinhos', dire=(0,-1,.5), ocupa=.9)
def _(): carrinho((-1.15,1.0,0),.35,A); carrinho((1.25,1.05,0),-.25,Y); carrinho((-1.3,-.65,0),-.2,R); carrinho((1.15,-.75,0),.3,V)
@c4('lego-city', ocupa=.9)
def _():
    h=.59; bloco(12,8,'#94A3B8',(0,.6,0),0,.18); z=.17
    for k in range(5):
        for x in (-2.0,-.0): bloco(1,4,R if k!=2 else B,(x-.5,1.1,z+k*h))
        bloco(3,1,R if k!=2 else B,(-1.5,1.85,z+k*h))
    bloco(5,4,'#475569',(-1.5,1.1,z+5*h),0,.3); bloco(2,2,Y,(-1.5,1.3,z+5*h+.29))
    for k in range(3): bloco(3,4,B if k%2 else A,(1.5,1.1,z+k*h))
    bloco(3,4,'#475569',(1.5,1.1,z+3*h),0,.3)
    with grupo((.55,-1.3,0),-.16):
        bloco(7,3,R,(0,0,.32)); bloco(2,3,R,(-1.25,0,.91)); caixa(.06,1.3,.42,liso('#0B1020',.06,coat=1),(-1.76,0,.98),.02); bloco(4,3,B,(.65,0,.91),0,.3); [roda((x,y,.36),.36,.24,'y') for x in (-1.1,1.1) for y in (-.75,.75)]; caixa(2.6,.42,.1,aco(.3),(.4,0,1.42),.03); [caixa(.07,.6,.05,aco(.3),(-.7+i*.3,0,1.5),.01) for i in range(8)]; caixa(.3,.9,.2,brilho('#38BDF8',1.4),(-1.25,0,1.55),.06)
def tabuleiro(cores, meio='#DDEFE4', l=4.2, n=9, loc=(0,0,0), rz=0):
    with grupo(loc,rz):
        caixa(l,l,.12,liso('#1B2B4D',.5),(0,0,0),.03); caixa(l-.12,l-.12,.02,liso('#F8FAFC',.55),(0,0,.115),.005); c=(l-.2)/n*1.0; caixa(l-.2-2*c-.06,l-.2-2*c-.06,.02,liso(meio,.6),(0,0,.125),.005)
        for lado in range(4):
            with grupo((0,0,0),lado*PI/2):
                for i in range(n-1): x=-(l-.2)/2+c*(i+.5); caixa(.014,c,.006,liso('#64748B',.6),(x+c/2,-(l-.2)/2+c/2,.133),.001); i and caixa(c-.05,c*.28,.01,liso(cores[(lado*2+i//4)%len(cores)],.5),(x,-(l-.2)/2+c*.84,.135),.002)
@c4('banco-imobiliario', dire=(0,-1,.75), ocupa=.92)
def _():
    tabuleiro((R,A,Y,V,L,P_,'#1E9BD7','#7C1D4E'),loc=(-.2,.4,0),rz=.18)
    with grupo((-.2,.4,.15),.18): [casinha((x,y,0),c,r) for x,y,c,r in ((-1.2,-1.45,V,0),(-.8,-1.45,V,0),(.6,-1.45,R,.1),(1.45,.2,V,1.5),(1.45,.7,V,1.5))]; [peao((x,y,0),c,1.1) for x,y,c in ((-.3,-1.85,A),(1.85,-.9,Y),(-1.85,.6,R))]; dado((-.2,.1,0),.4,.42); dado((.45,.35,0),-.3,.42,n=(2,6))
    for k,c in enumerate(('#BFE6CF','#F7D9A8','#BFD9F2')): 
        with grupo((1.85-.0*k,-1.75+.12*k,k*.09),-.2+k*.16): [caixa(1.3,.62,.02,liso(c,.8),(0,0,i*.022),.004,rot=(0,0,random.uniform(-.03,.03))) for i in range(4)]
@c4('kit-ciencias', 'pedra', ocupa=.9)
def _():
    g=vidro('#F4FBFF',0,1.2); torno([(0,.0),(.95,0),(1.0,.05),(.3,1.55),(.3,2.1),(.36,2.14),(.3,2.16),(.25,2.1),(.25,1.55),(.93,.09),(0,.05)],g,(-1.0,.5,0)); torno([(0,.06),(.9,.06),(.94,.1),(.58,.88),(0,.88)],liso('#1E9BD7',.12,coat=.6),(-1.0,.5,0)); [esfera(r,pl('#1E9BD7'),(-1.0+x,.5,z)) for x,z,r in ((0,1.3,.1),(.08,1.7,.13),(-.05,2.25,.17),(.12,2.6,.12))]
    w=madeira('#E2BC8A','#C4935C',1.2); caixa(2.4,.6,.14,w,(1.25,.7,0),.03); caixa(2.4,.6,.1,w,(1.25,.7,1.0),.03); [caixa(.12,.6,1.05,w,(1.25+s*1.14,.7,0),.03) for s in (-1,1)]
    for i,c in enumerate((R,Y,V,P_)): x=.47+i*.52; torno([(0,0),(.1,.03),(.17,.17),(.17,1.6),(.15,1.6),(.15,.18),(0,.05)],g,(x,.7,.14)); torno([(0,.02),(.1,.05),(.145,.18),(.145,.95+.1*(i%2)),(0,.95+.1*(i%2))],liso(c,.15,coat=.5),(x,.7,.14))
    lupa((.7,-1.1,.13),(-PI/2+.03,0,1.2),.6); macio(cil(.55,.5,liso('#8A5A33',.95,bump=.8,esc=8),(-1.75,-.75,0),r2=.24),.08,.4,2); [esfera(.13,liso(L,.4),(-1.75+.17*math.cos(a),-.75+.17*math.sin(a),.52)) for a in range(6)]
@c4('kit-robotica-stem', ocupa=.88)
def _():
    k=pl('#F8FAFC'); 
    with grupo((-.5,.3,0),-.18):
        caixa(1.7,1.2,1.35,k,(0,0,.62),.22,8); caixa(1.45,1.0,1.0,pl(A),(0,0,2.18),.24,8); cil(.18,.3,aco(.3),(0,0,1.93)); placa(1.15,.62,.05,.2,liso('#05080F',.08,coat=1),(0,-.5,2.7),b=.02); [esfera(.13,brilho('#5EEAD4',2.5),(s*.27,-.54,2.72),(1,.25,1)) for s in (-1,1)]; cil(.03,.4,aco(.2),(0,0,3.15)); esfera(.12,brilho(L,1.5),(0,0,3.6))
        [roda((s*.98,.0,.55),.55,.3,'x',Y) for s in (-1,1)]; [tubo([(s*.85,0,1.7),(s*1.25,-.2,1.5),(s*1.3,-.65,1.35)],.1,aco(.35),canto=.2) for s in (-1,1)]; placa(.9,.6,.04,.08,pl('#1B2B4D'),(0,-.61,1.3)); [disco(.09,.05,c,(-.25+i*.25,-.63,1.3),(PI/2,0,0)) for i,c in enumerate((R,Y,V))]
    engrenagem((1.6,-.6,0),.62,14,cor='#D9A441'); engrenagem((1.15,-1.45,0),.42,10); [parafuso((x,y,.1),(PI/2,0,r),.9) for x,y,r in ((-1.6,-1.2,.6),(-.7,-1.5,2.0))]; caixa(.62,.9,.1,pl('#0B7A5B'),(2.1,.6,0),.02,rot=(0,0,.3))
@c4('detetive-jogo', dire=(0,-1,.7), ocupa=.9)
def _():
    with grupo((-.3,.5,0),.1):
        caixa(4.2,3.4,.12,liso('#1B2B4D',.5),(0,0,0),.03); caixa(4.0,3.2,.02,liso('#E9DCC0',.6),(0,0,.115),.004)
        for x,y,w,d,c in ((-1.4,1.05,1.0,.9,'#B85C5C'),(0,1.05,1.2,.9,'#5C86B8'),(1.4,1.05,1.0,.9,'#6BA585'),(-1.4,-.05,1.0,.9,'#D9A441'),(1.4,-.05,1.0,.9,'#8B6BB0'),(-1.4,-1.1,1.0,.8,'#4F8C94'),(0,-1.1,1.2,.8,'#C97B4A'),(1.4,-1.1,1.0,.8,'#94A3B8')): caixa(w,d,.03,liso(c,.6),(x,y,.13),.01)
        [peao((x,y,.15),c,1.2) for x,y,c in ((-.3,.0,R),(.35,.2,Y),(-.7,-.55,A),(.7,-.5,V))]
    lupa((1.35,-1.3,.14),(-PI/2+.04,0,.85),.72); [caixa(.8,1.15,.02,liso('#F8FAFC',.5),(-1.5+i*.35,-1.75+.05*i,.0+i*.025),.004,rot=(0,0,.35-i*.3)) for i in range(3)]; texto('?',.8,liso(R,.5),(-.8,-1.65,.08),(0,0,-.25)); dado((-2.3,-1.0,0),.5,.42)
@c4('cubo-magico', ocupa=.8)
def _():
    def cubo3(loc,rz,emb,e=1):
        rnd=random.Random(emb)
        with grupo(loc,rz,e):
            caixa(1.96,1.96,1.96,liso('#0B0E15',.5),(0,0,.02),.12,4); C=(R,B,V,Y,A,L)
            for f,(rot,cor) in enumerate((((0,0,0),R),((0,0,PI/2),A),((0,0,-PI/2),V))):
                with grupo((0,0,1),rot[2]): [placa(.58,.58,.04,.1,pl(rnd.choice(C) if emb else cor),((i-1)*.65,-.99,(j-1)*.65),b=.012) for i in range(3) for j in range(3)]
            [placa(.58,.58,.04,.1,pl(rnd.choice(C) if emb else Y),((i-1)*.65,(j-1)*.65,1.99),deita,b=.012) for i in range(3) for j in range(3)]
    cubo3((-.55,.4,0),.5,3,1.25); cubo3((1.75,-.5,0),-.4,0,.72)
@c4('lego-technic', dire=(-.3,-1,.42), ocupa=.9)
def _():
    k=pl('#1F2937'); 
    def viga(n,c,loc,rot=(0,0,0)):
        with grupo(loc,rot[2],rx=rot[0],ry=rot[1]): extruda(redondo(n*.32,.32,.16),.28,pl(c),b=.02); [disco(.09,.3,liso('#0B0E15',.7),((i-(n-1)/2)*.32,.15,0),(PI/2,0,0),.004) for i in range(n)]
    with grupo((0,.5,0),-.25):
        for y in (-.75,.75): viga(12,L,(0,y,.75)); viga(7,L,(.35,y,1.45)); viga(4,k and '#1F2937',(-1.15,y,1.1),(0,-.75,0)); viga(3,'#1F2937',(1.6,y,1.1),(0,.9,0))
        [caixa(.3,1.5,.24,k,(x,0,.63),.05) for x in (-1.6,-.6,.5,1.6)]; [caixa(.3,1.5,.2,pl(L),(x,0,1.38),.05) for x in (-.4,1.1)]; [roda((x,s*1.15,.62),.62,.42,'y','#D3D9E1') for x in (-1.35,1.4) for s in (-1,1)]
        engrenagem((-.1,.0,.95),.42,12,rot=(PI/2,0,0)); engrenagem((.6,.0,.95),.32,10,rot=(PI/2,0,0),cor='#D9A441'); tubo([(-1.7,0,.9),(1.7,0,.9)],.06,aco(.3)); caixa(.8,.9,.5,pl('#1F2937'),(.55,0,1.55),.12)
    viga(5,A,(-1.6,-1.75,.16),(PI/2,0,.4)); viga(3,Y,(-.3,-1.95,.16),(PI/2,0,-.3)); engrenagem((1.3,-1.75,0),.42,12)
@c4('drone-iniciante', 'pedra', dire=(0,-1,.55), ocupa=.9)
def _():
    k=pl('#1B2B4D')
    with grupo((0,.5,1.0),.35,rx=0):
        esfera(.8,k,(0,0,.25),(1.1,1.3,.42)); [tubo([(0,0,.25),(s*1.45,t*1.35,.32)],.12,k) for s in (-1,1) for t in (-1,1)]
        for s in (-1,1):
            for t in (-1,1):
                x,y=s*1.45,t*1.35; cil(.17,.32,pl('#F8FAFC'),(x,y,.2)); aro(.92,.05,pl(L if t<0 else '#F8FAFC'),(x,y,.5)); [caixa(1.55,.16,.02,liso('#E2E8F0',.3,coat=.4),(x,y,.5),.008,rot=(.12,0,s*t*.7+q)) for q in (0,PI/2)]; [tubo([(x,y,.5),(x+.92*math.cos(a),y+.92*math.sin(a),.5)],.02,k) for a in (.8,2.4,4.0,5.5)]
        esfera(.2,liso('#0A1430',.05,coat=1),(0,-1.02,.18)); [esfera(.07,brilho('#34D399',3),(s*.35,-.92,.3)) for s in (-1,1)]; [tubo([(s*.45,-.7,.1),(s*.6,-.7,-.45),(s*.6,.7,-.45),(s*.45,.7,.1)],.05,k,canto=.15) for s in (-1,1)]
    with grupo((.1,-2.0,0),.0): caixa(1.9,1.0,.36,pl('#F8FAFC'),(0,0,0),.17,7); [cil(.2,.14,k,(s*.55,.08,.34),.05) for s in (-1,1)]; [cil(.12,.12,k,(s*.55,.08,.46),.05) for s in (-1,1)]; [disco(.07,.04,L,(x,-.22,.35)) for x in (-.12,.12)]
@c4('war-jogo', dire=(0,-1,.75), ocupa=.92)
def _():
    with grupo((0,.4,0),-.08):
        caixa(5.2,3.5,.12,liso('#1B2B4D',.5),(0,0,0),.03); caixa(5.0,3.3,.02,liso('#9CCBE6',.5),(0,0,.115),.004); rnd=random.Random(5)
        for x,y,rx_,ry_,c in ((-1.75,.75,.62,.55,V),(-1.2,-.75,.42,.62,Y),(.1,.95,.42,.36,A),(.2,-.45,.52,.68,L),(1.45,.7,.85,.6,R),(1.85,-.95,.42,.32,P_)):
            for q in range(3): P=[]; ox,oy=x+rnd.uniform(-.28,.28)*(q>0),y+rnd.uniform(-.28,.28)*(q>0); P=[(ox+rx_*(.62 if q else .95)*(1+.16*math.sin(3*a+q)+.1*math.sin(5*a+x))*math.cos(a),-(oy+ry_*(.62 if q else .95)*(1+.16*math.cos(2*a+q))*math.sin(a))) for a in np.linspace(0,2*PI,40)[:-1]]; extruda(P,.05+.02*q,liso(c,.55),(0,0,.155+.01*q),deita,b=.008)
            [peao((x+rnd.uniform(-.35,.35),y+rnd.uniform(-.3,.3),.2),rnd.choice((R,A,Y,'#1F2937',B)),.72) for _ in range(4)]
    [dado((-1.4+i*.62,-1.95+.12*(i%2),0),.3*i,.46,R if i<3 else Y,(6-i,i+1)) for i in range(5)]
def peca_x(t,m,loc,e=1):
    P={'p':[(0,0),(.3,0),(.3,.08),(.2,.16),(.11,.42),(.17,.48),(.1,.5),(.17,.6),(.17,.7),(.1,.8),(0,.82)],'t':[(0,0),(.34,0),(.34,.1),(.23,.18),(.18,.7),(.27,.78),(.27,1.0),(.17,1.0),(.17,.9),(0,.9)],'b':[(0,0),(.33,0),(.33,.1),(.2,.2),(.12,.75),(.2,.8),(.12,.84),(.19,1.0),(.14,1.18),(.04,1.27),(.05,1.33),(0,1.36)],'r':[(0,0),(.37,0),(.37,.1),(.24,.22),(.13,1.0),(.24,1.06),(.14,1.1),(.23,1.42),(.18,1.46),(0,1.5)],'d':[(0,0),(.36,0),(.36,.1),(.23,.22),(.12,.95),(.22,1.0),(.13,1.04),(.23,1.32),(.13,1.38),(.09,1.46),(0,1.5)]}[t]
    torno(P,m,loc).scale=(e,)*3
    if t=='r': caixa(.08,.08,.34,m,(loc[0],loc[1],loc[2]+1.45*e),.02); caixa(.26,.08,.09,m,(loc[0],loc[1],loc[2]+1.58*e),.02)
@c4('xadrez-jogo', dire=(0,-1,.55), ocupa=.9)
def _():
    c=madeira('#E8D2AC','#D2AE7C',1); d=madeira('#7A4A2B','#54301B',1); u=.62
    with grupo((0,.2,0),.3):
        caixa(8*u+.5,8*u+.5,.28,d,(0,0,0),.05); [caixa(u,u,.03,c if (i+j)%2 else d,((i-3.5)*u,(j-3.5)*u,.27),.003) for i in range(8) for j in range(8)]; w=liso('#F3E3C6',.3,coat=.4); k=liso('#3B2316',.3,coat=.5); z=.3
        q=lambda t,m,i,j: peca_x(t,m,((i-3.5)*u,(j-3.5)*u,z),.78); [q(t,k,i,7) for i,t in enumerate('tbbdrbbt')]; [q('p',k,i,6) for i in (0,1,2,5,6,7)]; q('p',k,3,4); q('p',k,4,5); [q(t,w,i,0) for i,t in enumerate('tbbdrb t') if t!=' ']; [q('p',w,i,1) for i in (0,1,2,5,6,7)]; q('p',w,4,3); q('p',w,3,2); q('b',w,5,2)
@c4('catan-jogo', dire=(0,-1,.8), ocupa=.9)
def _():
    C=['#3F8F4F','#E3B341','#8FC25B','#B5562F','#7D8794','#E8D2A0']; rnd=random.Random(8); s=.72; P=[(s*.95*math.cos(a+PI/6),s*.95*math.sin(a+PI/6)) for a in np.linspace(0,2*PI,7)[:-1]]
    for r,n in ((-2,3),(-1,4),(0,5),(1,4),(2,3)):
        for i in range(n):
            x=(i-(n-1)/2)*s*3**.5; y=r*s*1.5+.35; c=C[5] if (r,i)==(0,2) else rnd.choice(C[:5]); extruda(P,.14,liso(c,.65,bump=.2,esc=10),(x,y,.07),deita,b=.015); disco(.2,.05,'#F7EBD0',(x,y,.14)); texto(str(rnd.choice((4,5,6,8,9,10,3))),.2,liso(rnd.choice((AZUL,'#B91C1C')),.6),(x,y,.198),(0,0,0),.002)
            if rnd.random()<.45: casinha((x,y+s,.14),rnd.choice((R,A,L,B)),rnd.uniform(-.5,.5),.85)
            if rnd.random()<.4: caixa(.62,.12,.12,pl(rnd.choice((R,A,L))),(x+s*.86,y,.14),.02,rot=(0,0,PI/2))
    dado((-1.6,-2.5,0),.4,.44,Y,(6,2)); dado((-.95,-2.6,0),-.2,.44,R,(3,5)); [caixa(.75,1.05,.02,liso(c,.5),(1.3+i*.3,-2.55,.0+i*.025),.01,rot=(0,0,.25-i*.25)) for i,c in enumerate(('#3F8F4F','#E3B341','#B5562F'))]
@c4('quebra-cabeca-1000', dire=(0,-1,.8), ocupa=.92)
def _():
    def cor(i,j):
        t=j/9; m=2.6+1.6*math.sin(i*.75)+.6*math.sin(i*1.9); s=((i-9.5)**2+(j-7)**2)**.5
        return '#F6D56A' if s<1.4 else ('#2F6B4F','#3F8F5F')[(i*3+j)%2] if j<m*.75 else ('#5B7FA8','#4A6C94')[(i+j)%2] if j<m+1 else ('#F2B79A','#F0C6A4','#E9A58C')[(i+j)%3] if t<.75 else ('#8FB8DC','#A3C6E4')[i%2]
    painel_qc(13,10,cor,(-.1,.6,0),.06,.4,.07,((12,0),(11,0),(12,1),(12,2),(10,0),(0,9)))
    rnd=random.Random(2); [peca_qc(liso(rnd.choice(('#2F6B4F','#5B7FA8','#F2B79A','#8FB8DC','#F6D56A')),.5,coat=.15),(x,y,z),rnd.uniform(0,6),.4,.07,rnd.choice(((1,-1,1,-1),(1,1,-1,-1),(-1,1,-1,1)))) for x,y,z in ((2.0,-1.75,0),(1.5,-2.1,0),(2.5,-2.15,0),(.9,-1.85,0),(2.15,-2.05,.07),(.2,-2.15,0),(2.95,-1.6,0),(-.6,-1.9,0))]
