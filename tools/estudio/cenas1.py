# Cozinha
from pecas import *
def potinho(x, y, w, d, h, rot, cheio, tampa='#F7F8FA', trava='#CBD5E1', z=0):
    with grupo((x,y,z), rot):
        o = caixa(w,d,h,vidro('#FBFDFE'),(0,0,0),.12,6); s = o.modifiers.new('e','SOLIDIFY'); s.thickness = .045; s.offset = -1
        caixa(w+.06,d+.06,.2,PL(tampa),(0,0,h-.04),.07); caixa(w-.14,d-.14,.05,PL(tampa,.5),(0,0,h+.13),.024); caixa(w-.02,d-.02,.05,liso('#94A3B8',.6),(0,0,h-.07),.02)
        for k in (-1,1): caixa(.05,d*.42,.32,PL(trava,.3),(k*(w/2+.045),0,h-.17),.022)
        if cheio: cheio(w-.12,d-.12,h)
arroz = lambda w,d,h: enche(w,d,h*.78,ico(1),(.026,.026,.072),graos_mat(('#F6F1E6','#FFFDF6','#EDE6D6'),.4,.1),5200,(0,0,.06),liso('#F1EBDD',.8))
feijao = lambda w,d,h: enche(w,d,h*.72,ico(2),(.048,.06,.085),graos_mat(('#4A2318','#6B3524','#351811'),.25,.5),2300,(0,0,.06),liso('#2B1511',.8))
massa = lambda w,d,h: enche(w,d,h*.76,canudo(14,.7),(.055,.055,.15),graos_mat(('#EBC074','#F2CE88','#E2B262'),.45),1500,(0,0,.06),liso('#DDB062',.8))
cafezinho = lambda w,d,h: enche(w,d,h*.7,ico(2),(.05,.038,.068),graos_mat(('#3F2415','#5C3520','#2C170D'),.3,.35),2600,(0,0,.06),liso('#23110A',.8))
aveia = lambda w,d,h: enche(w,d,h*.74,ico(1),(.07,.055,.014),graos_mat(('#E4CFA6','#EEDDB9','#D3BA8B'),.7),3400,(0,0,.06),liso('#D8C197',.8))

@cena()
def potes():
    potinho(-1.45,.55,1.25,1.25,2.7,-.42,massa); potinho(.05,.75,1.25,1.25,2.0,-.36,arroz); potinho(1.5,.6,1.25,1.25,1.35,-.4,feijao); potinho(.85,-.95,1.25,1.25,.95,-.3,cafezinho); potinho(-.75,-.95,1.25,1.25,.95,-.5,aveia)

@cena()
def temperos():
    m = aco(.28, escov=.05, eixo='r'); cil(1.32,.1,m,(0,0,.06),.03); cil(.95,.07,liso('#1E293B',.5),(0,0,0)); cil(.055,2.0,m,(0,0,.1)); tubo([(.2*math.cos(a),0,2.28+.2*math.sin(a)) for a in np.linspace(0,2*PI,33)[:-1]],.045,m,fecha=True)
    T = [('PÁPRICA','#B5371E'),('CÚRCUMA','#E0A11B'),('ORÉGANO','#6C7A3A'),('PIMENTA','#3A3330'),('CANELA','#8A4B25'),('ALECRIM','#5A7046'),('CURRY','#C98A1C'),('COMINHO','#A67C45')]
    for i,(n,c) in enumerate(T):
        a = -PI/2+i*2*PI/8+.2
        with grupo((.93*math.cos(a),.93*math.sin(a),.16), a+PI/2):
            pote(.27,.86,.03,vidro('#FAFDFD'),b=.06); torno([(0,.06),(.225,.06),(.232,.1),(.232,.6),(.1,.66),(0,.65)],liso(c,.95,bump=.9,esc=60)); cil(.285,.2,liso('#0F172A',.35),(0,0,.84),.03)
            sup(lambda u,v: (.276*math.sin((u-.5)*1.7),-.276*math.cos((u-.5)*1.7),.2+.24*v),20,2,liso('#FFFFFF',.6)); curvo(n,.279,.32,.105,AZUL,1.4)

@cena(None, '#F6F9FC', dire=(0,-1,.2), quadro=(0,-1,1.35,7.1), larga=dict(quadro=(0,-1,1.15,4.55)))
def geladeira():
    # prateleira de vidro da geladeira, com dois organizadores
    b = liso('#F8FAFC',.35); 
    for x in (-4.2,4.2): caixa(.5,6,9,b,(x,0,-3),.1)['fixo']=1
    for x in (-3.93,3.93):
        for z in (-1.6,0,2.2,3.8): caixa(.12,5,.12,b,(x,0,z-.1),.05)['fixo']=1
    caixa(7.7,4.4,2.4,liso('#F4F8FB',.3),(0,.1,-2.7),.1)['fixo']=1; caixa(7.9,5,.09,liso('#EEF4F8',.15,coat=.5),(0,0,-.09),.02)['fixo']=1; caixa(7.9,.14,.14,liso('#E2E8F0',.3),(0,-2.5,-.11),.05)['fixo']=1; q=caixa(7.9,5,.09,vidro('#EAF5F5'),(0,0,3.9),.02); q['fixo']=1
    def bin(x,w):
        o = caixa(w,3.6,1.5,vidro('#FAFDFE'),(x,0,0),.12,5); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().z>1.44],context='FACES'); bm.to_mesh(o.data); bm.free(); s=o.modifiers.new('e','SOLIDIFY'); s.thickness=.05; s.offset=-1
        tubo([(x-.5,-1.8,1.12),(x-.5,-2.02,1.12),(x+.5,-2.02,1.12),(x+.5,-1.8,1.12)],.06,vidro('#F4FBFC'),canto=.12)
    bin(-1.45,2.5); bin(1.35,2.5)
    for p,f in [((-2.2,-1.2,.06),'l'),((-1.42,-1.25,.06),'m'),((-.68,-1.15,.06),'l'),((-1.85,-.4,.06),'m'),((-1.0,-.4,.06),'l'),((-1.8,-.95,.62),'l'),((-1.02,-.9,.62),'m'),((-1.4,.4,.06),'l'),((-2.1,.4,.06),'l'),((-.7,.5,.06),'m')]: laranja(p,.4) if f=='l' else maca(p,.38)
    for i,(x,y,c) in enumerate([(.62,-1.2,'#0F172A'),(1.35,-1.25,'#059669'),(2.08,-1.2,'#D97706'),(.62,-.45,'#94A3B8'),(1.35,-.5,'#0F172A'),(2.08,-.45,'#059669'),(.62,.3,'#D97706'),(1.35,.3,'#94A3B8'),(2.08,.3,'#0F172A')]):
        with grupo((x,y,.06)): torno([(0,.03),(.24,0),(.33,.1),(.335,.16),(.335,1.06),(.27,1.2),(.262,1.24),(.24,1.21),(0,1.2)],liso(c,.3,metal=.35,coat=.4)); torno([(0,1.205),(.24,1.215),(.265,1.245)],aco(.3)); esfera(.08,aco(.3),(0,-.06,1.215),(1,1.5,.2))
    with grupo((-3.0,1.5,0)): frasco(.42,2.3,'#FBFCFD',tampa='rosca',tcor='#059669')
    with grupo((3.05,1.4,0)): torno([(0,0),(.4,0),(.42,.06),(.42,1.5),(.3,1.95),(.15,2.2),(.15,2.45),(0,2.45)],vidro('#E8F6EC')); torno([(0,.05),(.37,.05),(.38,1.4),(0,1.4)],liso('#E8902A',.2)); cil(.18,.16,liso('#F8FAFC',.4),(0,0,2.42))

@cena('pedra')
def escorredor():
    s = liso('#7C93A8',.55); w = PL('#F7F8FA')
    with grupo((0,0,0),-.38):
        for k,(e,z) in enumerate([(0,0),(.09,.22),(0,.44),(.12,.66)]): 
            o = caixa(3.9+e*2,2.7+e*2,.25,s if k<3 else w,(0,0,z),.12 if k<3 else .09,5)
            bm=bmesh.new(); bm.from_mesh(o.data); 
            bmesh.ops.delete(bm,geom=[f for f in bm.faces if abs(f.normal.z)>.98],context='FACES'); bm.to_mesh(o.data); bm.free(); md=o.modifiers.new('e','SOLIDIFY'); md.thickness=.09; md.offset=-1
        caixa(3.7,2.5,.12,s,(0,0,.02),.05)
        for i in range(9): caixa(.05,2.2,.42,s,(-1.6+i*.3,0,.1),.02)
        for i in range(5): prato(liso('#FBFCFE',.12,coat=.5),(-1.42+i*.36,.12,1.36),(0,PI/2-.2,0),1.22)
        with grupo((1.25,-.55,.14)): pote(.4,1.1,.035,vidro('#F6FCFF'),b=.08)
        with grupo((1.25,.55,.14)): pote(.4,1.1,.035,vidro('#F6FCFF'),b=.08)
        with grupo((.55,-.8,.14)): pote(.28,.8,.04,w); 
        for x,y,a in [(.5,-.85,.12),(.62,-.75,-.1),(.55,-.7,.03)]: talher(['colher','garfo','faca'][int(a*100)%3],aco(.16),(x,y,1.1),(PI/2-.05,a,0),1.7)

@cena()
def garrafa():
    a = aco(.22,escov=.04,eixo='z'); az = liso('#1B2B4D',.42,metal=.1,coat=.1)
    with grupo((-.45,.2,0)):
        torno([(0,0),(.46,0),(.5,.05),(.5,.2)],a); torno([(.5,.2),(.505,.22),(.505,2.35),(.5,2.4),(.44,2.62),(.36,2.74),(.355,2.8)],az); torno([(.36,2.78),(.375,2.8),(.375,2.96),(.36,2.98),(.3,2.98)],a); torno([(0,2.96),(.33,2.96),(.35,3.0),(.35,3.34),(.31,3.4),(0,3.4)],liso('#0F172A',.45)); torno([(.352,3.1),(.358,3.12),(.358,3.16),(.352,3.18)],a)
        tubo([(.5,0,2.2),(.86,0,2.18),(.9,0,1.5),(.86,0,.95),(.5,0,.92)],.075,liso('#0F172A',.5),suave=True)
    with grupo((1.05,-.55,0)): pote(.42,.72,.035,a,b=.12,r2=.46); cafe_na(.42,.58)
    for i in range(9): torno([(0,0),(.05,.0)],liso('#3A2012')) if 0 else esfera(.07,liso('#4A2A18',.35,coat=.3),(1.6+random.uniform(-.35,.4),-1.0+random.uniform(-.3,.35),.045),(1,.75,.6),(0,0,random.random()*3))

@cena()
def panelas():
    c = liso('#22304D',.38,metal=.25,coat=.35); i = liso('#D9DEE4',.5); cb = madeira('#C99B66','#9E7143',1.4); a = aco(.18); g = vidro('#F4FAFC')
    def panela(x,y,r,h,rz,tampa=True,cabo='alcas'):
        with grupo((x,y,0),rz):
            pote(r,h,.07,c,b=.16,r2=r*1.02); torno([(0,.125),(r-.2,.125),(r-.12,.15),(r-.08,.24),(r-.07,h-.06)],i)
            if cabo=='alcas':
                for k in (-1,1): tubo([(k*(r-.02),-.34,h*.8),(k*(r+.3),-.32,h*.82),(k*(r+.3),.32,h*.82),(k*(r-.02),.34,h*.8)],.075,cb,canto=.18)
            else: tubo([(r-.02,0,h*.72),(r+.35,0,h*.86),(r+1.5,0,h*.98)],.095,cb,suave=True); cil(.1,.3,a,(r+.02,0,h*.72),rot=(0,PI/2-.25,0))
            if tampa: torno([(r*1.03,h),(r*1.05,h+.03),(r*1.03,h+.07),(r*.98,h+.06)],a); torno([(r*1.0,h+.05),(r*.8,h+.17),(r*.45,h+.27),(.1,h+.3),(0,h+.3),(0,h+.27),(.1,h+.27),(r*.45,h+.24),(r*.8,h+.14),(r*.99,h+.02)],g); cil(.09,.1,a,(0,0,h+.28)); cil(.2,.13,cb,(0,0,h+.37),.05)
    panela(-1.25,1.0,1.28,1.45,.35); panela(1.72,1.22,1.05,1.15,-.2); panela(-1.05,-1.25,.82,.9,-2.25,True,'cabo'); panela(1.3,-1.28,1.2,.5,-.95,False,'cabo')

@cena(None, dire=(0,-1,.42), quadro=(.15,0,1.75,7.4))
def torneira():
    a = aco(.1); p = liso('#141B2B',.5); q = pedra(); X,Y,W,D = .55,-.9,4.7,3.0   # cuba no vão da bancada
    for w,d,x,y in [(20,20,X-W/2-10,-6),(20,20,X+W/2+10,-6),(W+.02,20,X,Y+D/2+10),(W+.02,20,X,Y-D/2-10)]:
        yy = min(y+d/2,4)-d/2 if y+d/2>4 and y<0 else y; dd = d if y<0 or y-d/2>4 else (4-(y-d/2)); yc = yy if y<0 else (y-d/2)+dd/2
        caixa(w,dd,.4,q,(x,yc,-.4),.02)['fixo']=1
    e = aco(.32,escov=.04,eixo='x')
    b = caixa(W,D,1.7,e,(X,Y,-1.72),.32,6); bm=bmesh.new(); bm.from_mesh(b.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().z>1.66],context='FACES'); bm.to_mesh(b.data); bm.free(); m=b.modifiers.new('e','SOLIDIFY'); m.thickness=.05; m.offset=1; b['fixo']=1
    torno([(0,-1.66),(.24,-1.66),(.27,-1.63)],aco(.15),(X+.5,Y,0))
    with grupo((-.75,1.2,0),.95):
        cil(.34,.07,a,b=.02); cil(.21,1.35,a,(0,0,.05),.03); cil(.25,.12,a,(0,0,1.36),.03); tubo([(.18,0,.85),(.6,0,.98),(.92,0,1.12)],.05,a); esfera(.075,a,(.94,0,1.13))
        P = [(0,0,1.45),(0,0,2.9),(0,-.12,3.55),(0,-.6,4.15),(0,-1.2,4.2),(0,-1.7,3.8),(0,-1.88,3.2),(0,-1.9,2.75)]; C = spline(P,130); tubo(C,.115,p)
        for k in range(0,len(C)-2,2):
            u,v = Vector(C[k]),Vector(C[k+1]); t=(v-u).normalized(); torno([(.128,-.018),(.14,0),(.128,.018)],p,tuple(u),28,tuple(t.to_track_quat('Z','Y').to_euler()))
        with grupo((0,-1.9,2.08)): torno([(0,0),(.17,0),(.2,.05),(.19,.3),(.14,.55),(.13,.68),(0,.68)],a); caixa(.1,.05,.2,p,(0,-.17,.24),.02)
        tubo([(0,0,1.62),(0,-.9,2.46),(0,-1.74,2.5)],.045,a,suave=True); tubo([(.17*math.cos(t),-1.9+.17*math.sin(t),2.53) for t in np.linspace(0,2*PI,25)[:-1]],.03,a,fecha=True)
        g = vidro('#F1F9FF',.02,1.33)
        for k in range(9): r = 0 if k==0 else .1; cil(.02,3.7,g,(r*math.cos(k*PI/4),-1.9+r*math.sin(k*PI/4),-1.62))
    # escorredor de verduras na cuba
    tomate((-2.75,-.55,0),.36); tomate((-3.05,.2,0),.33); limao((3.25,.9,0),.3)
    with grupo((3.3,-.4,0)): frasco(.3,1.25,'#059669',rotulo='LOUÇA')

@cena(dire=(0,-1,.62), ocupa=.9)
def airfryer():
    p = liso('#1A2236',.42,coat=.15); a = aco(.2)
    with grupo((-.1,.9,0),-.5):
        caixa(2.75,2.9,3.3,p,(0,0,.06),.62,12); caixa(2.2,2.4,.1,liso('#0B1120',.6)); caixa(2.4,.1,1.5,liso('#060A14',.7),(0,-1.42,.3),.1)
        caixa(1.75,.06,.8,liso('#05080F',.08,coat=1),(0,-1.47,2.12),.12,5); texto('180',.34,liso('#7DD3FC',.4),(-.28,-1.51,2.58)); texto('15 min',.17,liso('#E2E8F0',.4),(.42,-1.51,2.64))
        for k in range(5): cil(.045,.02,liso('#64748B',.4),(-.52+k*.26,-1.505,2.26),rot=(PI/2,0,0))
        with grupo((0,-2.35,0)):   # gaveta puxada, com batatas
            c = caixa(2.25,2.2,1.05,liso('#0F172A',.45),(0,0,.34),.3,8); bm=bmesh.new(); bm.from_mesh(c.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().z>1.0],context='FACES'); bm.to_mesh(c.data); bm.free(); m=c.modifiers.new('e','SOLIDIFY'); m.thickness=.07
            caixa(2.45,.16,1.5,p,(0,-1.16,.26),.07,5); tubo([(-.34,-1.2,1.12),(-.34,-1.8,1.12),(.34,-1.8,1.12),(.34,-1.2,1.12)],.1,liso('#0B1120',.5),canto=.2); caixa(.95,.16,.24,a,(0,-1.84,1.0),.07)
            T = [Matrix.Translation((random.uniform(-.72,.72),random.uniform(-.72,.78),1.2+random.uniform(-.12,.32))) @ Euler((random.gauss(0,.3),random.gauss(0,.3),random.random()*PI)).to_matrix().to_4x4() @ Matrix.Diagonal((.36*random.uniform(.7,1.15),.07,.07,1)) for _ in range(260)]
            bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2); bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.18,segments=2,affect='EDGES'); v=[tuple(q.co) for q in bm.verts]; f=[tuple(q.index for q in g.verts) for g in bm.faces]; bm.free()
            espalha((v,f),T,graos_mat(('#E8B24A','#F2C763','#D99A35','#F6D37E'),.6),ang=50); caixa(1.9,1.8,.75,liso('#D9A03E',.9),(0,0,.4))

@cena(None, dire=(0,-1,1.35), ocupa=.95, dof=(8,0))
def talheres():
    m = madeira('#DDB988','#C49A64',1.2,'y'); a = aco(.14); b = liso('#F4F7FA',.4)
    # gaveta branca aberta com a bandeja de bambu
    caixa(5.6,6.4,.2,b,(0,0,-.2)); [caixa(.24,6.6,1.35,b,(x,0,-.2),.03) for x in (-2.85,2.85)]; caixa(5.8,.24,1.31,b,(0,3.2,-.2),.03); f = caixa(6.5,.26,1.7,liso('#1B2B4D',.4),(0,-3.3,-.35),.04); tubo([(-.9,-3.45,.6),(-.9,-3.72,.6),(.9,-3.72,.6),(.9,-3.45,.6)],.07,liso('#D9A441',.25,metal=1),canto=.12)
    caixa(5.2,5.9,.12,m,(0,0,.0),.03)
    for x in (-2.56,2.56): caixa(.1,5.9,.75,m,(x,0,0),.03)
    for y in (-2.9,2.9): caixa(5.2,.1,.735,m,(0,y,0),.03)
    for x in (-1.32,-.08,1.16): caixa(.08,3.95,.66,m,(x,.93,0),.02)
    caixa(5.1,.08,.66,m,(0,-1.08,0),.02); caixa(.08,1.8,.66,m,(.3,-1.98,0),.02)
    for i,(t,x) in enumerate([('garfo',-1.94),('faca',-.7),('colher',.54),('garfo',1.84)]):
        for k in range(5): talher(t,a,(x+random.uniform(-.2,.2)+(k-2)*.13,1.0+random.uniform(-.15,.15),.13+k*.055),(0,0,random.uniform(-.045,.045)),3.3 if i<3 else 2.5)
    for k in range(3): talher('colher',a,(-1.2+k*.05,-2.35+k*.42,.13+.03*k),(0,0,PI/2+.04*k),2.3)
    w = madeira('#B98452','#8F5F37',1.6); 
    for k in range(3): 
        with grupo((1.45,-2.4+k*.42,.2),PI/2+.05*(k-1)): tubo([(0,-.95,0),(0,.35,0)],.055,w); esfera(.2,w,(0,.6,0),(1,1.35,.28))

@cena()
def etiquetas():
    cer = liso('#F7F9FB',.28,coat=.4); b = madeira('#D6B081','#BC9160',1.4)
    for x,y,r,h,t in [(-1.25,.5,.72,1.95,'ARROZ'),(.3,.7,.66,1.6,'CAFÉ'),(1.6,.45,.58,1.25,'AÇÚCAR')]:
        with grupo((x,y,0)):
            torno([(0,0),(r-.08,0),(r-.02,.03),(r,.1),(r,h-.05),(r-.03,h),(0,h)],cer); cil(r*.99,.2,b,(0,0,h),.05); cil(r*.3,.2,b,(0,0,h+.18),.07)
            sup(lambda u,v: ((r+.006)*math.sin((u-.5)*1.45),-(r+.006)*math.cos((u-.5)*1.45),h*(.36+.3*v)),26,2,liso('#0F172A',.55)); curvo(t,r+.012,h*.51,r*.36,'#FFFFFF',1.15)
    with grupo((.35,-1.05,.012),.16):
        caixa(3.0,1.35,.02,liso('#FFFFFF',.6),r=.008)
        for i,t in enumerate(['FEIJÃO','AVEIA','CHÁ','SAL','MASSA','GRANOLA']):
            x,y = -.95+(i%3)*.95,.3-(i//3)*.6; o=caixa(.86,.46,.012,liso('#0F172A' if i!=1 else '#059669',.55),(x,y,.02),.0055); texto(t,.17,liso('#FFFFFF',.6),(x,y,.036),(0,0,0),.001,larg=.72)

@cena()
def liquidificador():
    p = liso('#1B2B4D',.4,coat=.2); a = aco(.18); g = vidro('#F7FCFE')
    with grupo((-.35,.35,0),-.35):
        torno([(0,0),(.95,0),(1.0,.06),(1.0,.3),(.92,.95),(.72,1.3),(.6,1.36),(0,1.36)],p); torno([(.62,1.33),(.7,1.34),(.7,1.46),(.6,1.48)],a); cil(.24,.14,a,(0,-.96,.52),.03,rot=(PI/2-.06,0,0)); cil(.18,.1,liso('#F8FAFC',.4),(0,-1.06,.52),.02,rot=(PI/2-.06,0,0))
        q = [(0,1.5),(.5,1.5),(.58,1.56),(.62,1.8),(.82,3.6),(.86,3.72),(.81,3.72),(.77,3.6),(.57,1.82),(.52,1.62),(0,1.6)]; torno(q,g)
        torno([(0,1.62),(.51,1.62),(.555,1.82),(.70,3.0),(.68,3.03),(0,3.0)],liso('#E46A7E',.35,sss=.2)); torno([(0,3.0),(.68,3.02),(.7,3.06),(.5,3.1),(0,3.08)],liso('#F3A3AE',.6,bump=.5,esc=30))
        torno([(0,3.68),(.8,3.68),(.88,3.72),(.88,3.88),(.8,3.95),(.34,3.95),(.32,4.12),(.28,4.16),(0,4.16)],p); tubo([(.72,0,3.45),(1.28,0,3.4),(1.3,0,2.7),(1.16,0,2.05),(.64,0,2.0)],.095,p,suave=True)
    for x,y,rz in [(1.25,-.55,.3),(1.75,-.25,1.4),(1.5,-1.05,2.2),(-1.75,-.75,-.4)]: morango((x,y,0),.27,(1.85,0,rz))
    banana((2.0,.75,0),.5); banana((1.95,.98,.05),.62,'#F4D24A')

@cena()
def sanduicheira():
    p = liso('#1A2236',.4,coat=.2); a = aco(.25); pl = liso('#2A3140',.38,metal=.4); pao = liso('#D79A55',.8,bump=.6,esc=26); casca = liso('#A9672F',.8)
    def sand(x,y,z,rz=0,w=1.15):
        with grupo((x,y,z),rz):
            caixa(w,w,.24,pao,(0,0,0),.1,5); q=caixa(w+.09,w+.07,.05,liso('#F5B82E',.35,sss=.2),(0,0,.23),.02); caixa(w-.02,w-.02,.05,liso('#D9857A',.5),(0,0,.27),.02); caixa(w,w,.26,pao,(0,0,.31),.11,5)
            for k in range(5): caixa(.075,w-.14,.012,liso('#6B3A18',.8),(-w*.36+k*w*.18,0,.562),.005)
    with grupo((0,.1,0),-.36):
        caixa(3.3,2.6,.62,p,(0,0,.1),.26,8); [cil(.12,.12,liso('#0B1120',.8),(x,y,0)) for x in (-1.3,1.3) for y in (-1,1)]; caixa(2.95,2.25,.06,pl,(0,0,.7),.03)
        for k in range(13): caixa(2.8,.07,.05,pl,(0,-1.0+k*.166,.74),.02)
        with grupo((0,1.32,.8),0,rx=-1.12):
            caixa(3.3,2.6,.56,p,(0,-1.32,.02),.24,8); caixa(2.95,2.25,.06,pl,(0,-1.32,-.03),.03)
            for k in range(13): caixa(2.8,.07,.05,pl,(0,-2.32+k*.166,-.07),.02)
            tubo([(-.75,-2.6,.3),(-.75,-3.0,.3),(.75,-3.0,.3),(.75,-2.6,.3)],.1,a,canto=.18)
        cil(.07,.03,liso('#34D399',.3),(-.4,-1.31,.42),rot=(PI/2,0,0)); cil(.07,.03,liso('#F87171',.3),(-.12,-1.31,.42),rot=(PI/2,0,0))
        sand(-.72,-.05,.79); sand(.72,-.05,.79)

@cena()
def tigelas():
    a = aco(.17,escov=.02,eixo='r')
    def bacia(x,y,r,h,cor=None,rz=0):
        with grupo((x,y,0),rz):
            q = spline([(r*.5,0),(r*.78,h*.18),(r*.95,h*.6),(r,h)],30); torno([(0,0)]+q+[(r+.06,h+.01),(r+.06,h+.04),(r-.03,h+.03)]+[(c-.04,z+.03) for c,z in q[::-1]]+[(0,.04)],a)
            if cor: m=liso(cor,.42); torno([(r+.09,h-.05),(r+.11,h+.02),(r+.1,h+.1),(r+.02,h+.13),(r-.1,h+.07),(0,h+.07)],m); torno([(r*.52,h+.07),(r*.54,h+.12),(r*.5,h+.12)],m)
    bacia(-1.15,.95,1.45,1.35,'#1B2B4D'); bacia(1.45,.95,1.12,1.05,'#94A3B8'); bacia(.45,-1.05,1.2,.95)
    # salada na tigela aberta
    with grupo((.45,-1.05,.55)):
        for k in range(46): folha(liso(random.choice(['#5B8F3A','#79AB4A','#48782F','#8DBB5C']),.5),(random.uniform(-.42,.42),random.uniform(-.42,.42),random.uniform(.08,.3)),(random.uniform(-.3,.7),random.uniform(-.4,.4),random.random()*6.3),.75,.3,.45)
        for x,y,z in [(-.45,-.35,.36),(.3,-.5,.36),(.55,.15,.36),(-.1,.35,.4),(-.6,.25,.3)]: esfera(.17,liso('#D2321F',.15,coat=.6),(x,y,z+.1))
        for x,y,r in [(.05,-.3,.4),(-.25,.0,1.1),(.4,-.12,2)]: torno([(0,0),(.2,0),(.22,.02),(.2,.045),(0,.045)],liso('#CFE3A5',.35),(x,y,.5),rot=(.5,.3,r))
    bacia(-1.5,-1.25,.75,.6,'#059669')
