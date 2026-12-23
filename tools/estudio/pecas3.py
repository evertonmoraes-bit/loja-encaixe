# Peças da linha ampliada (segunda leva de mais vendidos). Genéricas, sem logotipo.
from pecas2 import *
from pecas import _cap, _sm

# ---------- tecnologia ----------
def estojo_fone(loc=(0,0,0), rz=0, esc=1, cor='#1B2334'):
    """estojo aberto, com os dois fones encaixados"""
    with grupo(loc, rz, esc):
        c = liso(cor,.3,coat=.4); k = liso('#070A10',.55); parede_fina(abre(caixa(2.1,1.05,1.3,c,(0,0,0),.48,12),.86),.06); q = cil(1,.05,k,(0,0,.8),.02); q.scale = (.97,.45,1)
        with grupo((0,.5,.88),0,rx=1.92): parede_fina(abre(caixa(2.1,1.05,1.05,c,(0,.52,0),.48,12),.44),.06); q = cil(1,.04,k,(0,.52,.37),.02); q.scale = (.97,.45,1)
        cil(.045,.02,brilho('#34D399',5),(0,-.52,.5),.006,rot=(PI/2,0,0)); [tws((s*.46,.02,.62),(0,0,s*.5),.92,cor) for s in (-1,1)]
def tws(loc=(0,0,0), rot=(0,0,0), esc=1, cor='#1B2334'):
    """fone de ouvido sem fio, com haste para baixo"""
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        c = liso(cor,.26,coat=.6); esfera(.27,c,(0,.04,.78),(.98,1.12,.92)); caixa(.23,.17,.95,c,(0,-.14,-.1),.08,6); caixa(.1,.012,.34,aco(.2),(0,-.228,.42),.004); cil(.06,.015,liso('#0B9A6D',.35),(0,-.225,.3),.003,rot=(PI/2,0,0)) if 0 else None
        torno([(0,0),(.13,0),(.19,.05),(.21,.14),(.16,.22),(.07,.24),(0,.24)],liso('#0B0E15',.75),(.0,.3,.86),rot=(-PI/2+.3,0,0))
def tv(loc=(0,0,0), rz=0, w=6.0, h=3.4, esc=1):
    """TV com menu genérico de aplicativos"""
    with grupo(loc, rz, esc):
        k = liso('#0B0E15',.35); placa(w,h,.16,.09,k,(0,0,.45+h/2),b=.03); [extruda([(-.5,0),(.5,0),(.12,.5),(-.12,.5)],.5,k,(x,0,0),b=.03) for x in (-w*.33,w*.33)]; y = -.092; placa(w-.14,h-.14,.01,.06,brilho('#101B36',.9),(0,y,.45+h/2)); z0 = .45
        placa(w*.55,h*.42,.01,.07,brilho('#1D4ED8',.9),(-w*.17,y-.01,z0+h*.68)); esfera(.34,brilho('#F59E0B',1.4),(-w*.02,y-.016,z0+h*.72),(1,.02,1)); extruda([(-w*.43,0),(w*.09,0),(w*.09,.42),(-w*.06,.75),(-w*.2,.35),(-w*.32,.7),(-w*.43,.3)],.008,brilho('#0B1D4D',.8),(0,y-.018,z0+h*.475)); placa(w*.26,h*.42,.01,.07,brilho('#0B7A5B',.9),(w*.3,y-.01,z0+h*.68)); extruda([(-.22,-.28),(.3,0),(-.22,.28)],.01,brilho('#F8FAFC',1.4),(w*.3,y-.02,z0+h*.68))
        for i,c in enumerate(('#DC2626','#7C3AED','#0EA5E9','#F59E0B','#10B981')): placa(w*.155,h*.24,.01,.07,brilho(c,.9),(-w*.36+i*w*.18,y-.01,z0+h*.25))
def controle(loc=(0,0,0), rz=0, esc=1, cor='#111827'):
    """controle remoto deitado"""
    with grupo(loc, rz, esc):
        caixa(.72,2.5,.26,liso(cor,.42),(0,0,0),.12,7); t = liso('#E2E8F0',.45); aro(.2,.055,t,(0,.55,.27)); cil(.09,.05,t,(0,.55,.25),.02); [cil(.075,.04,t,(x,y,.25),.015) for x in (-.2,0,.2) for y in (.05,-.2)]; cil(.085,.05,liso('#DC2626',.4),(0,1.02,.25),.015); [caixa(.42,.13,.04,liso(c,.45),(0,y,.25),.03) for c,y in (('#7C3AED',-.52),('#0EA5E9',-.72),('#10B981',-.92))]
def impressora(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc):
        k = liso('#171B24',.45); g = liso('#0B0E15',.6); caixa(4.6,3.3,1.25,k,(0,0,0),.16,6); caixa(4.6,3.3,.34,k,(0,0,1.28),.12,6); caixa(4.2,2.9,.05,liso('#232936',.3,coat=.4),(0,0,1.6),.03); caixa(3.0,.3,.42,g,(-.55,-1.55,.12),.04); caixa(1.5,.05,.5,liso('#05080F',.15,coat=1),(-1.2,-1.65,.68),.02)
        [cil(.07,.03,brilho(c,2) if c else liso('#475569',.4),(-1.7+i*.25,-1.67,.93),.01,rot=(PI/2,0,0)) for i,c in enumerate(('#34D399',None,None,'#60A5FA',None))]
        caixa(1.35,.5,.95,k,(1.55,-1.6,.08),.08); [ (caixa(.22,.04,.62,vidro('#FFFFFF',.02),(1.1+i*.3,-1.85,.2),.03), caixa(.2,.03,.62*n,liso(c,.2,coat=.6),(1.1+i*.3,-1.86,.2),.02)) for i,(c,n) in enumerate((('#111318',.8),('#06B6D4',.7),('#DB2777',.85),('#FACC15',.65)))]
        w = liso('#FFFFFF',.8); caixa(2.5,.05,1.7,w,(-.3,1.3,1.35),.01,rot=(-.28,0,0)); caixa(2.4,.05,1.55,w,(-.3,1.36,1.35),.01,rot=(-.32,0,0))
        with grupo((-.55,-2.35,.1),0): caixa(2.5,1.9,.025,w,(0,0,0),.006); [caixa(.42,.42,.01,liso(c,.6),(-.9+i%5*.45,.42-(i//5)*.48,.025),.003) for i,c in enumerate(('#06B6D4','#2563EB','#7C3AED','#DB2777','#DC2626','#F59E0B','#FACC15','#84CC16','#10B981','#111318'))]
def ssd(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc):
        p = liso('#132A52',.4,coat=.3); extruda([(-2.35,-.62),(2.2,-.62),(2.2,-.14)]+[(2.2-.14*math.cos(a),.14*math.sin(a)) for a in np.linspace(-PI/2,PI/2,10)]+[(2.2,.62),(-2.35,.62)],.07,p,(0,0,.035),(-PI/2,0,0),b=.012); k = liso('#0B0E15',.4)
        caixa(.85,.95,.13,k,(-1.35,0,.07),.02); caixa(1.05,.95,.13,k,(.0,0,.07),.02); caixa(.75,.95,.13,k,(1.35,0,.07),.02); caixa(2.9,.98,.012,liso('#F8FAFC',.5),(.0,0,.2),.004); texto('SSD 1 TB',.36,liso(AZUL,.5),(0,.16,.214),(0,0,0),.003,larg=1.9); texto('NVMe M.2',.2,liso('#0B7A5B',.5),(0,-.26,.214),(0,0,0),.003)
        [caixa(.16,.045,.012,liso('#E0B04E',.2,metal=1),(-2.27,-.5+i*.075,.068),.003) for i in range(14) if i not in (3,)]
def placa_mae(loc=(0,0,0), rz=0):
    with grupo(loc, rz):
        caixa(9,7,.12,liso('#0E1B33',.45,coat=.2),(0,0,0),.03); o = liso('#C9973F',.3,metal=1); random.seed(4)
        for i in range(34): x,y = random.uniform(-4,4),random.uniform(-3.2,3.2); L = random.uniform(.6,2.4); caixa(L,.025,.006,o,(x,y,.12),.002) if i%2 else caixa(.025,L*.8,.006,o,(x,y,.12),.002)
        [caixa(.24,3.6,.75,liso(('#1F2937','#0B7A5B')[i%2],.5),(3.0+i*.42,1.1,.12),.03) for i in range(3)]; caixa(2.2,2.2,.18,liso('#1F2937',.5),(-1.6,1.9,.12),.04); caixa(1.7,1.7,.1,aco(.25),(-1.6,1.9,.3),.03); [cil(.17,.42,aco(.3),(-3.6+i*.5,.35,.12),.04) for i in range(4)]; caixa(5.2,.34,.2,liso('#1F2937',.5),(-.6,-2.6,.12),.03)
def notebook(loc=(0,0,0), rz=0, rx=0, esc=1, abre_=1.95, cor='#C9D1DB'):
    """notebook aberto; a dobradiça fica em +y"""
    with grupo(loc, rz, esc, rx=rx):
        a = aco(.32,cor); caixa(3.6,2.5,.13,a,(0,0,0),.05,5); k = liso('#1F2937',.5); [caixa(.21,.21,.025,k,(-1.5+i*.25,.95-j*.25,.13),.02) for i in range(13) for j in range(5) if not (j==4 and 3<=i<=8)]; caixa(1.45,.21,.025,k,(-.13,-.05,.13),.02); caixa(1.25,.72,.012,aco(.25,'#BAC3CE'),(0,-.72,.125),.02)
        with grupo((0,1.24,.13),0,rx=-(abre_-PI/2)): placa(3.6,2.45,.09,.1,a,(0,.03,1.24),b=.02); placa(3.4,2.22,.02,.05,liso('#05080F',.1,coat=1),(0,-.02,1.26)); placa(3.32,2.12,.012,.04,brilho('#DCE8F6',.8),(0,-.03,1.26)); extruda([(-1.66,0),(1.66,0),(1.66,.55),(.9,1.05),(.2,.5),(-.6,.95),(-1.66,.35)],.008,brilho('#1E3A6E',.7),(0,-.04,.2)); esfera(.26,brilho('#F59E0B',1.1),(.35,-.04,1.75),(1,.03,1))
def celular_costas(loc=(0,0,0), rz=0, rx=0, cor='#8D97A8', w=1.3, h=2.7):
    with grupo(loc, rz, rx=rx):
        placa(w,h,.13,.19,liso(cor,.22,coat=.6,metal=.25),(0,0,h/2),b=.04); placa(.42,1.12,.06,.2,liso('#1F2937',.25,coat=.5),(-w*.27,-.075,h-.78),b=.015)
        for i in range(3): z = h-.44-i*.34; torno([(0,0),(.13,0),(.14,.02),(.12,.035),(0,.035)],aco(.2),(-w*.27,-.105,z),rot=(PI/2,0,0)); cil(.095,.012,liso('#0A1430',.04,coat=1),(-w*.27,-.138,z),rot=(PI/2,0,0))
def celular_frente(loc=(0,0,0), rz=0, rx=0, w=1.3, h=2.7):
    with grupo(loc, rz, rx=rx):
        placa(w,h,.13,.19,liso('#4B5563',.3,metal=.6),(0,0,h/2),b=.03); placa(w-.07,h-.07,.012,.16,liso('#05080F',.1,coat=1),(0,-.063,h/2)); y = -.075; placa(w-.12,h-.12,.008,.14,brilho('#16346E',.95),(0,y,h/2))
        for k,(c,z,e) in enumerate((('#2563EB',.42,1.0),('#38BDF8',.3,.8),('#F8FAFC',.16,.6))): extruda([(-w/2+.09,0)]+[(x,z+.16*math.sin(x*3.2+k*1.7)) for x in np.linspace(-w/2+.09,w/2-.09,18)]+[(w/2-.09,0)],.006,brilho(c,.85),(0,y-.006-.004*k,.13),b=0)
        texto('10:24',.4,brilho('#F8FAFC',1.6),(0,y-.012,h*.72),larg=.86); texto('quarta, 23',.115,brilho('#DBEAFE',1.3),(0,y-.012,h*.6)); cil(.04,.01,liso('#000000',.2),(0,y-.004,h-.2),rot=(PI/2,0,0))
def monitor(loc=(0,0,0), rz=0, w=5.6, h=3.2, esc=1):
    """tela de monitor, centrada em loc"""
    with grupo(loc, rz, esc):
        placa(w,h,.2,.08,liso('#111827',.45),(0,0,0),b=.03); placa(w-.12,h-.12,.01,.05,brilho('#BFD9F2',.85),(0,-.104,0)); extruda([(-w/2+.07,-h/2+.07),(w/2-.07,-h/2+.07),(w/2-.07,-.1),(w*.3,.55),(w*.12,-.15),(-w*.1,.62),(-w*.3,-.1),(-w/2+.07,.25)],.008,brilho('#1E3A6E',.8),(0,-.112,0)); extruda([(-w/2+.07,-h/2+.07),(w/2-.07,-h/2+.07),(w/2-.07,-.75),(w*.1,-.35),(-w*.2,-.8),(-w/2+.07,-.45)],.008,brilho('#0B7A5B',.8),(0,-.12,0)); esfera(.32,brilho('#F59E0B',1.2),(w*.27,-.115,h*.28),(1,.03,1)); caixa(1.2,.3,1.2,liso('#111827',.45),(0,.16,-.6),.05)

# ---------- cozinha ----------
def liqui(loc=(0,0,0), rz=0, cor='#15181F', suco='#7A2A5C', espuma='#B4709A', esc=1):
    p = liso(cor,.36,coat=.3); a = aco(.18); g = vidro('#F7FCFE')
    with grupo(loc, rz, esc):
        caixa(1.9,1.8,1.15,p,(0,0,.06),.34,9); [cil(.12,.1,liso('#0B0E15',.7),(x,y,0)) for x in (-.6,.6) for y in (-.6,.6)]; torno([(0,1.2),(.62,1.2),(.6,1.42),(0,1.42)],p); torno([(.6,1.36),(.68,1.37),(.68,1.47),(.58,1.49)],a)
        with grupo((0,-.9,.62), rx=PI/2): torno([(0,0),(.33,0),(.34,.03),(0,.04)],a); torno([(0,.03),(.24,.03),(.26,.08),(.22,.24),(0,.25)],liso('#CBD5E1',.3,metal=.7)); caixa(.04,.17,.02,p,(0,.11,.25),.006)
        torno([(0,1.5),(.5,1.5),(.58,1.56),(.64,1.85),(.88,3.7),(.92,3.8),(.87,3.8),(.83,3.7),(.59,1.87),(.52,1.62),(0,1.6)],g); torno([(0,1.62),(.51,1.62),(.57,1.86),(.735,3.1),(.71,3.13),(0,3.1)],liso(suco,.35,sss=.2)); torno([(0,3.1),(.71,3.12),(.73,3.16),(.5,3.2),(0,3.18)],liso(espuma,.6,bump=.5,esc=30))
        torno([(0,3.76),(.85,3.76),(.94,3.8),(.94,3.97),(.85,4.04),(.36,4.04),(.34,4.2),(.3,4.24),(0,4.24)],p); tubo([(.78,0,3.55),(1.35,0,3.5),(1.38,0,2.8),(1.22,0,2.1),(.68,0,2.05)],.1,p,suave=True)
def amora(loc, r=.2, cor='#4A1B4D'):
    m = liso(cor,.25,coat=.5)
    with grupo(loc):
        for i in range(26): t = math.acos(1-2*(i+.5)/26); f = 2.39996*i; esfera(r*.33,m,(r*.78*math.sin(t)*math.cos(f),r*.78*math.sin(t)*math.sin(f),r+r*.85*math.cos(t)),seg=12)
def mirtilo(loc, r=.15): m = liso('#33447F',.55,coat=.05); esfera(r,m,(loc[0],loc[1],loc[2]+r*.93),(1,1,.92)); torno([(r*.3,0),(r*.42,r*.12),(r*.34,.0)],m,(loc[0],loc[1],loc[2]+r*1.78),seg=10)
def panela_pressao(loc=(0,0,0), rz=0, esc=1, cor='#1A1D24'):
    with grupo(loc, rz, esc):
        c = liso(cor,.34,coat=.35); k = liso('#0B0E15',.5); a = aco(.2); torno([(0,0),(1.2,0),(1.38,.08),(1.42,.25),(1.42,1.65),(1.45,1.7),(0,1.7)],c); torno([(1.42,1.62),(1.52,1.64),(1.53,1.78),(1.47,1.84),(1.2,2.0),(.6,2.14),(0,2.18)],c); aro(1.5,.022,a,(0,0,1.71))
        cil(.2,.24,k,(0,0,2.14),.05); cil(.12,.3,a,(0,0,2.34),.04); cil(.16,.12,a,(0,0,2.56),.04); cil(.09,.16,liso('#DC2626',.4),(.62,.25,2.06),.03)
        for z in (1.42,1.86): tubo([(1.35,0,z-.02),(1.75,0,z+.06),(3.05,0,z+.12)],.16,k,suave=True)
        caixa(.26,.2,.12,liso('#0B9A6D',.4),(1.95,0,2.06),.04); tubo([(-1.4,-.3,1.35),(-1.75,-.28,1.42),(-1.75,.28,1.42),(-1.4,.3,1.35)],.11,k,canto=.14)
def pote_vidro(x, y, w, d, h, rz, cheio, tampa='#1B2B4D', z=0):
    """pote de vidro baixo, com tampa de quatro travas"""
    with grupo((x,y,z),rz):
        parede_fina(abre(caixa(w,d,h+.1,vidro('#EFFAF7',.0),(0,0,0),.2,7),h),.055); cheio(w-.16,d-.16,h)
        if tampa:
            m = liso(tampa,.4,coat=.15); caixa(w+.1,d+.1,.14,m,(0,0,h),.1,6); caixa(w-.35,d-.35,.05,m,(0,0,h+.12),.03)
            for k in (-1,1): caixa(w*.42,.07,.3,m,(0,k*(d/2+.07),h-.18),.03); caixa(.07,d*.42,.3,m,(k*(w/2+.07),0,h-.18),.03)
salada = lambda w,d,h: (enche(w,d,h*.6,ico(2),(.13,.11,.035),graos_mat(('#5C9A3A','#86BF52','#3F7D2B','#A9D36B'),.45,.3),420,(0,0,.06),liso('#4C8030',.8)), [tomate((random.uniform(-w*.32,w*.32),random.uniform(-d*.3,d*.3),h*.42),.13) for _ in range(5)])
cenoura = lambda w,d,h: enche(w,d,h*.72,ico(1),(.09,.09,.045),graos_mat(('#E9772B','#F28C3C','#D8641D'),.4,.2),620,(0,0,.06),liso('#CF6420',.8))
def quencher(loc=(0,0,0), rz=0, esc=1, cor='#DDA3AC', tampa='#F2D9DC'):
    """copo térmico alto, com alça e canudo"""
    with grupo(loc, rz, esc):
        m = liso(cor,.5,metal=.05,bump=.06,esc=70); a = aco(.22); torno([(0,0),(.52,0),(.55,.05),(.56,.95),(.62,1.1),(.8,1.35),(.84,1.5),(.88,3.0),(.86,3.04)],m); torno([(.55,.0),(.565,.0),(.57,.1),(.555,.1)],a); torno([(.86,3.0),(.9,3.02),(.9,3.12),(.86,3.16)],a)
        t = liso(tampa,.25,coat=.3); torno([(0,3.1),(.86,3.1),(.88,3.16),(.8,3.24),(.3,3.26),(0,3.26)],t); cil(.2,.1,t,(0,-.1,3.24),.03); tubo([(0,-.1,2.6),(.0,-.12,4.35)],.075,liso('#FFFFFF',.2,coat=.3)); tubo([(.84,0,2.75),(1.5,0,2.72),(1.52,0,1.75),(.8,0,1.62)],.12,m,canto=.3)
        placa(.42,.42,.012,.2,liso('#F8FAFC',.5),(0,-.885,2.2)) if 0 else None
def forno(loc=(0,0,0), rz=0, esc=1):
    """air fryer do tipo forno, com porta de vidro e luz acesa"""
    with grupo(loc, rz, esc):
        k = liso('#15181F',.38,coat=.25); a = aco(.24); caixa(3.4,2.9,3.6,k,(0,0,.12),.22,7); [cil(.14,.14,liso('#0B0E15',.7),(x,y,0)) for x in (-1.3,1.3) for y in (-1.05,1.05)]
        y = -1.46; placa(3.15,3.3,.08,.18,a,(0,y,1.92),b=.03); placa(2.95,.72,.05,.1,liso('#05080F',.1,coat=1),(0,y-.04,3.12)); texto('180',.36,brilho('#F8FAFC',2.2),(-.5,y-.075,3.12)); texto('°C',.17,brilho('#94A3B8',2),(.03,y-.075,3.17)); texto('15 min',.17,brilho('#34D399',2),(.62,y-.075,3.12)); [cil(.05,.01,brilho('#60A5FA',1.5),(-1.25+i*.0,y-.07,2.98+i*.14),rot=(PI/2,0,0)) for i in range(3)]
        d = placa(2.75,2.1,.05,.12,liso('#120B08',.5),(0,y-.03,1.6)); lz = brilho('#FFB45E',1.15); placa(2.5,1.86,.02,.1,lz,(0,y-.05,1.6))
        with grupo((0,y-.12,1.0)):   # o assado, visto pela porta
            for z in (.18,.95): [tubo([(-1.18,0,z),(1.18,0,z)],.018,a)]
            for x,z,t in ((-.7,.2,.2),(.05,.2,-.25),(.72,.2,.3)): esfera(.3,liso('#A8551C',.4,bump=.8,esc=12,coat=.3),(x,.03,z+.26),(1.05,.3,.8)); 
            for x in (-.85,-.42,0,.42,.85): caixa(.3,.08,.16,liso('#E9B44C',.6,bump=.4,esc=16),(x,.02,.98),.03,rot=(0,random.uniform(-.3,.3),0))
        placa(2.75,2.1,.03,.12,vidro('#FFE9CF',.02,1.1),(0,y-.24,1.6)); caixa(2.3,.12,.12,a,(0,y-.42,2.62),.05); [caixa(.1,.24,.1,a,(x,y-.3,2.63),.03) for x in (-1.0,1.0)]
def cafeteira(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc):
        k = liso('#15181F',.36,coat=.3); a = aco(.2); caixa(1.75,2.5,.34,k,(0,0,0),.14,6); caixa(1.65,.95,3.3,k,(0,.72,.2),.2,7); caixa(1.75,2.35,1.15,k,(0,.05,2.95),.24,8); caixa(1.45,.05,.62,a,(0,-1.13,3.2),.02); cil(.1,.04,brilho('#34D399',3),(.0,-1.16,3.5),.01,rot=(PI/2,0,0)); caixa(.42,.03,.12,liso('#0B0E15',.5),(0,-1.17,3.28),.01); torno([(.32,2.72),(.5,2.72),(.55,2.96),(0,2.96)],k,(0,-.42,0))
        with grupo((0,-.42,.34)): torno([(0,0),(.42,0),(.46,.04),(.56,1.85),(.52,1.86),(0,1.86)],a); torno([(.44,.0),(.47,.0),(.49,.42),(.47,.42)],k); torno([(0,1.84),(.57,1.84),(.59,1.88),(.57,2.02),(.3,2.08),(0,2.08)],k); caixa(.16,.3,.08,k,(0,-.3,2.06),.03); tubo([(.52,0,1.55),(.95,0,1.5),(.95,0,.75),(.5,0,.65)],.075,k,canto=.2)
        for i in range(3): tubo([((-.12+i*.12)+.05*math.sin(t*3+i),-.42+.03*math.cos(t*2),2.45+t*.0) for t in (0,1)],.004,a) if 0 else None
def purificador(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc):
        g = liso('#4A5261',.34,metal=.45,coat=.2); k = liso('#0B0E15',.35,coat=.4); caixa(1.7,2.5,4.0,g,(0,.2,0),.16,7); caixa(1.45,.4,2.35,k,(0,-.95,.55),.1,6); caixa(1.5,.95,.16,g,(0,-1.35,.0),.06); caixa(1.2,.7,.03,aco(.25),(0,-1.35,.155),.01); [caixa(1.1,.03,.012,k,(0,-1.6+i*.1,.182),.003) for i in range(6)]; caixa(.42,.55,.26,k,(0,-1.2,2.35),.08); cil(.075,.16,aco(.2),(0,-1.32,2.24))
        caixa(1.45,.04,.62,liso('#05080F',.1,coat=1),(0,-1.045,3.12),.02); [cil(.13,.012,brilho(c,1.8),(x,-1.07,3.43),.003,rot=(PI/2,0,0)) for x,c in ((-.42,'#60A5FA'),(0,'#F8FAFC'),(.42,'#34D399'))]
def copo_vidro(loc=(0,0,0), r=.36, h=1.05, agua=.72, esc=1, liquido='#F0F8FC'):
    with grupo(loc, 0, esc): pote(r,h,.03,vidro('#FAFDFF'),b=.08,r2=r*1.12); torno([(0,.05),(r*.9,.05),(r*(.93+.1*agua),h*agua),(0,h*agua)],vidro(liquido,0,1.33) if liquido=='#F0F8FC' else liso(liquido,.15,coat=.4))
def aspirador_vertical(loc=(0,0,0), rz=0, esc=1, cor='#1B2B4D', det='#0B9A6D'):
    with grupo(loc, rz, esc):
        c = liso(cor,.34,coat=.35); k = liso('#0B0E15',.5); a = aco(.22); extruda([(-1.15,0),(1.15,0),(1.15,.26),(.95,.42),(-.95,.42),(-1.15,.26)],.95,c,(0,-.3,.05),b=.08); caixa(2.2,.12,.12,k,(0,-.78,.02),.04); [cil(.16,.12,k,(x-.06,.2,.17),rot=(0,PI/2,0)) for x in (-.9,.9)]; caixa(1.5,.05,.05,brilho('#F8FAFC',1.0),(0,-.79,.28),.015)
        with grupo((0,-.05,.38),0,rx=-.2):
            cil(.17,.7,k,(0,0,-.05),.05); torno([(0,.5),(.36,.52),(.5,.7),(.52,.95),(.52,1.0),(0,1.0)],c); parede_fina(torno([(.5,1.0),(.52,1.02),(.52,2.1),(.5,2.12)],vidro('#DCE9F5',.02)),.035); torno([(0,1.05),(.3,1.05),(.32,1.95),(0,2.0)],liso('#E8EEF5',.9,bump=.6,esc=14)); torno([(0,2.1),(.53,2.1),(.55,2.2),(.53,2.9),(.42,3.15),(0,3.2)],c); aro(.54,.03,liso(det,.4),(0,0,2.14)); [caixa(.03,.03,.3,k,(.54*math.cos(t),.54*math.sin(t),2.45),.01) for t in np.linspace(-PI*.8,-PI*.2,9)]
            cil(.12,2.3,a,(0,0,3.1)); tubo([(0,0,5.3),(0,-.02,5.6),(0,-.4,5.95),(0,-.85,5.8),(0,-.7,5.45),(0,-.05,5.35)],.125,k,suave=True); caixa(.14,.2,.2,liso(det,.4),(0,-.14,5.5),.05)
def pegada(loc, rz=0, esc=1, esq=False, cor='#6E7480'):
    """marca de pé molhado"""
    m = liso(cor,.55); s = -1 if esq else 1
    with grupo(loc, rz, esc): 
        for i,(x,y,rx_,ry_) in enumerate(((0,-.52,.24,.3),(.05*s,-.05,.17,.42),(-.02*s,.42,.32,.3))): o = cil(1,.003+.0012*i,m,(x,y,0),.0); o.scale = (rx_,ry_,1)
        for i,(x,y,r) in enumerate(((-.24,.86,.125),(-.04,.93,.095),(.12,.9,.085),(.26,.82,.078),(.37,.7,.07))): cil(r,.006,m,(x*s,y,0),.0)

# ---------- beleza ----------
def frasco_quadrado(loc=(0,0,0), rz=0, esc=1, cor='#1B2B4D', linhas=('SHAMPOO','ANTICASPA'), tinta='#FFFFFF', faixa='#38BDF8', tampa='#0B1224', rot_='#24407A', w=.72, d=.42, h=2.5):
    with grupo(loc, rz, esc):
        m = liso(cor,.26,coat=.5); k = lambda v: (_cap(max(0,min(1,v)),6)**.7)*(1-.07*math.sin(PI*v)) if v>.02 else .82+v*7; pw = lambda c: math.copysign(abs(c)**.66,c)
        sup(lambda u,v: (w*pw(math.cos(2*PI*u))*k(v), d*pw(math.sin(2*PI*u))*k(v), h*v),64,48,m,fu=True); torno([(0,h-.12),(.36,h-.12),(.38,h-.06),(.38,h+.42),(.34,h+.5),(0,h+.52)],liso(tampa,.3,coat=.3)); y = -d*.935-.012
        placa(w*1.32,h*.5,.02,.1,liso(rot_,.5),(0,y,h*.47),b=.004)
        for t,z in zip(linhas,(.58,.47)): texto(t,.18,liso(tinta,.6),(0,y-.014,h*z),ext=.002,larg=w*1.1)
        caixa(w*.7,.012,.04,liso(faixa,.4),(0,y-.012,h*.34),.004)
def pote_creme(loc=(0,0,0), rz=0, esc=1, r=1.0, h=1.05, cor='#F9FBFD', tampa='#1E63B0', linhas=('CREME','HIDRATANTE'), rcor='#1E63B0', tinta='#FFFFFF', aberto=False, creme_='#FBFCFE', tam=.2, arco=1.7):
    with grupo(loc, rz, esc):
        m = liso(cor,.3,coat=.35); torno([(0,0),(r*.93,0),(r,.07),(r,h-.08),(r*.97,h),(0,h)],m); rotulo(r+.003,h*.16,h*.66,linhas[0],tam,rcor,tinta,arco,linhas[1])
        if aberto: torno([(0,h-.02),(r*.93,h-.02),(r*.95,h),(r*.95,h+.1),(r*.9,h+.1),(r*.88,h+.02)],m); creme_pote((0,0,h-.03),2.2,r*.9,creme_)
        else: torno([(0,h),(r*1.03,h),(r*1.04,h+.04),(r*1.04,h+.4),(r*.99,h+.46),(0,h+.46)],liso(tampa,.3,coat=.35)); [caixa(.022,.02,.28,liso(tampa,.35),(r*1.045*math.cos(a),r*1.045*math.sin(a),h+.08),.006) for a in np.linspace(0,2*PI,61)[:-1]]
def tampa_pote(loc, rot, r, cor):
    with grupo(loc, rot[2], rx=rot[0], ry=rot[1]): torno([(0,.0),(r*1.0,.0),(r*1.04,.05),(r*1.04,.42),(r*.99,.42),(r*.97,.08),(0,.06)],liso(cor,.3,coat=.35))
def argan(loc, rz=0, esc=1):
    with grupo(loc, rz, esc): esfera(.27,liso('#8A5A2E',.55,bump=.35,esc=10),(0,0,.2),(1.35,.9,.78)); [tubo([(-.34,y*.2,.2+.16),(0,y,.2+.2),(.34,y*.2,.2+.16)],.012,liso('#5E3A1B',.7),suave=True) for y in (-.08,.08)]
def rodela(loc, r=.42, cor='#F08A1D', rot=(0,0,0)):
    """rodela de laranja"""
    with grupo(loc, rot[2], rx=rot[0], ry=rot[1]):
        torno([(0,0),(r,0),(r+.02,.05),(r,.1),(0,.1)],liso(cor,.5,bump=.2,esc=20)); cil(r*.93,.104,liso('#FBE8C4',.6),(0,0,.0),.0)
        for k in range(9): a = 2*PI*k/9; extruda([(0,.1)]+[(r*.8*math.sin(t),r*.8*math.cos(t)) for t in np.linspace(-.28,.28,6)],.112,liso('#F59A2E',.25,coat=.4,sss=.2),(.03*math.sin(a),.03*math.cos(a),.054),(-PI/2,0,0),b=.012).rotation_euler = (-PI/2,0,-a)
def sabonete(loc=(0,0,0), rz=0, cor='#FAF7F2', rot=(0,0,0)):
    with grupo(loc, rz, rx=rot[0], ry=rot[1]): m = liso(cor,.4,coat=.12,sss=.15); caixa(1.5,.95,.42,m,(0,0,0),.19,8); caixa(1.1,.6,.03,m,(0,0,.405),.014)
def espuma(loc, n=60, raio=.6, r=(.05,.16)):
    m = vidro('#FBFEFF',.0,1.12); w = liso('#FFFFFF',.35,sss=.2)
    for k in range(n): a,d = random.random()*2*PI, raio*random.random()**.6; q = random.uniform(*r); esfera(q,w if k%3 else m,(loc[0]+d*math.cos(a),loc[1]+d*math.sin(a),loc[2]+q*.55+.12*(1-d/raio)),(1,1,.9),seg=16)
def balsamo(loc=(0,0,0), rz=0, esc=1, cor='#7C1D4E', bala='#D9527F'):
    with grupo(loc, rz, esc):
        m = liso(cor,.28,coat=.5); torno([(0,0),(.36,0),(.38,.03),(.38,1.15),(.36,1.18),(0,1.18)],m); torno([(0,1.16),(.33,1.16),(.33,1.3),(0,1.3)],liso('#F8FAFC',.3)); torno([(0,1.28),(.28,1.28),(.28,1.75),(.24,1.98),(.13,2.08),(0,2.1)],liso(bala,.22,coat=.6,sss=.2)); aro(.38,.014,aco(.15,'#E7C98A'),(0,0,1.1))
        rotulo(.383,.25,.62,'HIDRATANTE',.12,cor,'#FFFFFF',1.9,'LABIAL')
def hortela(loc, rz=0, esc=1):
    with grupo(loc, rz, esc): [folha(liso('#3E9A56',.5,bump=.2,esc=20),(0,0,.06),(-.25-.1*(k%2),0,k*2*PI/6),.75,.3,.3) for k in range(6)]; [folha(liso('#57B56D',.5),(0,0,.16),(-.6,0,.5+k*2*PI/4),.42,.2,.3) for k in range(4)]

# ---------- utilidades ----------
def pilha(loc=(0,0,0), rot=(0,0,0), esc=1, c1='#1B2B4D', c2='#D9A441', t='AA'):
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        a = aco(.16); torno([(0,0),(.27,0),(.3,.03),(.3,1.35),(0,1.35)],liso(c1,.28,metal=.35,coat=.4)); torno([(0,1.35),(.3,1.35),(.3,1.9),(.27,1.94),(0,1.94)],liso(c2,.24,metal=.75,coat=.3)); torno([(0,1.93),(.24,1.93),(.24,1.95),(.11,1.96),(.11,2.05),(.09,2.07),(0,2.07)],a); curvo(t,.304,.7,.3,'#FFFFFF',1.4)
def carregador(loc=(0,0,0), rz=0, esc=1, c1='#0B9A6D'):
    with grupo(loc, rz, esc):
        k = liso('#F8FAFC',.32,coat=.3); caixa(3.0,2.5,.5,k,(0,0,0),.16,7); caixa(2.7,2.2,.08,liso('#111827',.5),(0,.05,.45),.05)
        for i in range(4): x = -.99+i*.66; pilha((x,-.92,.72),(-PI/2,0,0),.92,c1,'#E2E8F0'); cil(.05,.02,brilho('#34D399',4),(x,-1.12,.5),.006)
def frasco_limpeza(loc=(0,0,0), rz=0, esc=1, cor='#F9FBFD', tampa='#0B9A6D', linhas=('LIMPADOR','CREMOSO'), rcor='#0B9A6D', h=2.6):
    frasco_quadrado(loc,rz,esc,cor,linhas,'#FFFFFF','#FACC15',tampa,rcor,.78,.46,h)
def tablete(loc, rz=0, rot=(0,0,0), esc=1):
    with grupo(loc, rz, esc, rx=rot[0], ry=rot[1]): caixa(.72,.5,.14,liso('#2563EB',.5),(0,0,0),.03); caixa(.72,.5,.1,liso('#F8FAFC',.6),(0,0,.13),.02); caixa(.72,.5,.09,liso('#38BDF8',.5),(0,0,.22),.03); esfera(.14,liso('#DC2626',.25,coat=.5),(0,0,.31),(1,1,.7))
def galao(loc=(0,0,0), rz=0, esc=1, cor='#E9F4FB', liquido='#A5D8F3', linhas=('DESINFETANTE','5 LITROS')):
    with grupo(loc, rz, esc):
        m = liso(cor,.22,coat=.5,sss=.2); caixa(2.3,1.6,2.5,m,(0,0,0),.34,9); torno([(0,2.4),(.55,2.44),(.42,2.75),(.36,2.82),(.36,3.0),(0,3.0)],m,(-.55,0,0)); torno([(0,2.95),(.42,2.95),(.44,2.99),(.44,3.3),(.4,3.36),(0,3.36)],liso('#1E63B0',.35,coat=.3),(-.55,0,0)); tubo([(-.2,0,2.75),(.35,0,3.0),(.95,0,2.85),(1.02,0,2.3)],.19,m,canto=.3)
        placa(1.95,1.5,.02,.12,liso('#1E63B0',.45),(0,-.812,1.2),b=.004); texto(linhas[0],.24,liso('#FFFFFF',.6),(0,-.83,1.42),ext=.002,larg=1.6); texto(linhas[1],.3,liso('#FFFFFF',.6),(0,-.83,.98),ext=.002,larg=1.4)
def rolo_pano(loc=(0,0,0), rz=0, rot=(0,0,0), r=.66, h=2.2):
    with grupo(loc, rz, rx=rot[0], ry=rot[1]): m = liso('#FBFCFE',.95,bump=.9,esc=16,sheen=.3); torno([(.22,0),(r-.03,0),(r,.04),(r,h-.04),(r-.03,h),(.22,h)],m); torno([(.2,-.01),(.23,-.01),(.23,h+.01),(.2,h+.01),(.2,-.01)],liso('#C9A06B',.8)); [aro(r+.001,.006,liso('#CBD5E1',.9),(0,0,z)) for z in np.linspace(.3,h-.3,6)]
def borrifador(loc=(0,0,0), rz=0, esc=1, cor='#BFE6F7', gat='#1B2B4D'):
    with grupo(loc, rz, esc):
        torno([(0,0),(.55,0),(.6,.05),(.6,1.2),(.5,1.55),(.28,1.9),(.22,2.05),(0,2.05)],vidro('#F3FBFF',.0)); torno([(0,.06),(.55,.06),(.56,1.15),(0,1.15)],liso(cor,.1,coat=.5,sss=.2)); g = liso(gat,.4,coat=.2); cil(.26,.28,g,(0,0,2.0),.04); extruda([(-.3,0),(.2,0),(.3,.2),(.28,.42),(-.72,.42),(-.78,.24),(-.32,.2)],.28,g,(0,0,2.26),b=.06); extruda([(-.36,.2),(-.24,.2),(-.42,-.35),(-.56,-.38)],.16,g,(0,0,2.26),b=.04); cil(.08,.08,liso('#F8FAFC',.4),(-.8,0,2.6),.02,rot=(0,-PI/2,0))
def vaso(loc=(0,0,0), rz=0, esc=1):
    """vaso sanitário com caixa acoplada e tampa aberta"""
    with grupo(loc, rz, esc):
        l = liso('#FBFCFE',.12,coat=.8); el = lambda P,sx=1,sy=1.28: torno(P,l); o = torno([(0,0),(.72,0),(.78,.05),(.62,.5),(.68,.95),(1.02,1.45),(1.1,1.72),(1.08,1.78),(.86,1.78),(.8,1.65),(.55,1.1),(.2,.95),(0,.93)],l); o.scale = (1,1.32,1); a = aro(.95,.13,l,(0,0,1.86),n=72,res=6); a.scale = (1,1.32,.55)
        g = cil(.56,.02,liso('#8FCBEA',.05,coat=1),(0,0,1.02)); g.scale = (1,1.2,1); caixa(2.3,.85,1.95,l,(0,1.75,1.5),.16,7); caixa(2.4,.95,.2,l,(0,1.75,3.42),.09,5); cil(.17,.05,aco(.12),(0,1.7,3.62),.015); caixa(.9,1.0,1.6,l,(0,1.1,0),.2,6)
        q = cil(1.05,.1,l,(0,1.22,3.16),.045,rot=(PI/2-.12,0,0)); q.scale = (1,1.26,1)
def flor_gel(loc, r=.24, cor='#2F9BD8', rot=(0,0,0)):
    with grupo(loc, rot[2], rx=rot[0], ry=rot[1]): m = liso(cor,.08,coat=.8,sss=.4); [esfera(r*.5,m,(r*.62*math.cos(k*PI/3),r*.62*math.sin(k*PI/3),.05),(1,1,.42)) for k in range(6)]; esfera(r*.5,m,(0,0,.07),(1,1,.5))

# ---------- praia, ferramentas, brinquedos e carro ----------
def chao_areia():
    g = sup(lambda u,v: ((u-.5)*46,(v-.42)*30,.07*math.sin(u*70+3*math.sin(v*9))*math.sin(v*34)-.03),240,150,areia()); g['fixo'] = 1
def lata(loc=(0,0,0), rz=0, cor='#1B2B4D', rx=0, esc=1):
    with grupo(loc, rz, esc, rx=rx): a = aco(.16); torno([(0,.04),(.24,.04),(.27,0),(.33,.08),(.33,1.05),(.27,1.18),(.25,1.18),(.24,1.14),(0,1.14)],liso(cor,.25,metal=.5,coat=.4)); torno([(0,1.142),(.24,1.142),(.27,1.185),(.255,1.19)],a); cil(.06,.02,a,(0,-.08,1.145),.005)
def caixa_termica(loc=(0,0,0), rz=0, esc=1, cor='#1E63B0'):
    with grupo(loc, rz, esc):
        c = liso(cor,.42,coat=.15); b = liso('#F8FAFC',.4,coat=.15); parede_fina(abre(caixa(4.0,2.5,2.5,c,(0,0,0),.28,9),2.3),.26); caixa(4.06,2.56,.16,b,(0,0,2.2),.07) if 0 else tubo([(-1.95,-1.2,2.3),(1.95,-1.2,2.3),(1.95,1.2,2.3),(-1.95,1.2,2.3)],.1,b,canto=.25,fecha=True); caixa(3.5,2.0,.1,b,(0,0,1.45),.05)
        [caixa(.2,.7,.32,b,(k*2.06,0,1.45),.07) for k in (-1,1)]; tubo([(-2.12,0,1.6),(-2.25,-.75,1.7),(-2.2,-1.45,1.55),(2.2,-1.45,1.55),(2.25,-.75,1.7),(2.12,0,1.6)],.085,b,canto=.35); caixa(1.9,.04,.75,liso('#F8FAFC',.5),(0,-1.26,.55),.02) if 0 else None
        for k in range(38): gelo((random.uniform(-1.55,1.55),random.uniform(-.85,.85),1.62+random.uniform(0,.4)),.4,random.random()*3,random.random()*2)
        [lata((x,y,z),r,co,rx_,1.15) for x,y,z,r,co,rx_ in ((-1.1,.1,1.75,.3,'#0B9A6D',.12),(-.35,.45,1.7,1.2,'#D97706',-.1),(.55,.05,1.75,2.0,'#DC2626',.15),(1.25,.4,1.72,.6,'#1B2B4D',-.12))]
def cadeira_praia(loc=(0,0,0), rz=0, esc=1, c1='#1B2334', c2='#33415C', arm='#171B24'):
    with grupo(loc, rz, esc):
        a = liso(arm,.38,metal=.35,coat=.2); r = .075
        for k in (-1,1): x = k*1.35; tubo([(x,-1.5,.0),(x,-1.35,1.25),(x,1.15,1.5),(x,1.0,.02)],r,a,canto=.22); tubo([(x*.94,-1.25,1.28),(x*.94,.85,.95),(x*.94,2.0,3.75)],r,a,canto=.2); tubo([(x*.94,1.12,1.72),(x,.95,.55)],r*.8,a); caixa(.3,1.55,.1,madeira('#D9B07C','#B98750',1.2),(k*1.35,-.35,1.36),.04)
        tubo([(-1.27,-1.25,1.28),(1.27,-1.25,1.28)],r,a); tubo([(-1.27,2.0,3.75),(1.27,2.0,3.75)],r,a); tubo([(-1.35,1.0,.05),(1.35,1.0,.05)],r,a); tubo([(-1.35,-1.5,.05),(1.35,-1.5,.05)],r,a)
        P = spline([(-1.25,0,1.29),(-.6,0,1.05),(.2,0,.92),(.8,0,1.0),(1.15,0,1.6),(1.6,0,2.7),(2.0,0,3.75)],14); P = [(p[0],p[2]) for p in P]; n = 9; q = len(P)-1
        for i in range(n): m = tecido(c1 if i%2==0 else c2,40,.6,.2); x0,x1 = -1.22+2.44*i/n,-1.22+2.44*(i+1)/n; sup(lambda u,v,x0=x0,x1=x1: (x0+(x1-x0)*u,P[int(round(v*q))][0]-.02,P[int(round(v*q))][1]-.05*math.sin(PI*v)*math.sin(PI*(x0+(x1-x0)*u+1.22)/2.44)),4,q,m,esp=.03)
def guardasol(loc=(0,0,0), h=6.2, r=3.2, c1='#D9A441', c2='#F8FAFC', incl=.12):
    with grupo(loc, 0, rx=0, ry=incl):
        cil(.07,h,liso('#F1F5F9',.3,metal=.5),(0,0,0)); 
        for k in range(8): m = tecido(c1 if k%2==0 else c2,40,.6,.2); sup(lambda u,v,k=k: ((r*v)*math.cos((k+u)*PI/4)*(1-.05*math.sin(PI*u)*v),(r*v)*math.sin((k+u)*PI/4)*(1-.05*math.sin(PI*u)*v),h-1.15*v**1.6+.1),10,16,m,esp=.02)
def colchao(loc=(0,0,0), rz=0, esc=1, cor='#2F5F9E'):
    with grupo(loc, rz, esc):
        m = liso(cor,.75,sheen=.6,bump=.25,esc=50); b = liso('#1B2B4D',.45,coat=.2); W,L,n = 3.2,6.4,6; w = W/n
        for i in range(n): x = -W/2+w*(i+.5); sup(lambda u,v,x=x: (x+w*.56*math.copysign(abs(math.cos(2*PI*u))**.8,math.cos(2*PI*u))*(_cap(v,9)**.5),(v-.5)*L,.42+.43*math.copysign(abs(math.sin(2*PI*u))**.8,math.sin(2*PI*u))*(_cap(v,9)**.5)*(1-.035*math.sin(v*PI*9)**8)),40,120,m,fu=True)
        caixa(W*.98,L*.965,.36,b,(0,0,.1),.16,7); sup(lambda u,v: ((u-.5)*W*.93,L*.5-.95*v-.12,.8+.34*math.sin(PI*v)**.7*(_cap(u,7)**.6)),40,20,m)
def fole(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc):
        k = liso('#0F172A',.5); y = liso('#D9A441',.45); torno([(0,0),(.95,0),(.97,.06),(.95,.12),(0,.12)],k); torno([(.86,.1)]+[(.86 if i%2 else .72,.12+i*.1) for i in range(9)]+[(.86,1.0)],liso('#334155',.6)); torno([(0,.98),(.95,.98),(.97,1.04),(.95,1.12),(0,1.12)],y); [caixa(1.1,.07,.03,k,(0,-.36+i*.18,1.12),.01) for i in range(5)]; tubo([(.9,0,.12),(1.5,.0,.12),(2.0,.6,.1),(1.7,1.5,.1)],.1,liso('#CBD5E1',.45),suave=True)
def aerossol(loc=(0,0,0), rz=0, esc=1, cor='#1B2B4D', linhas=('LUBRIFICANTE','MULTIUSO')):
    with grupo(loc, rz, esc):
        a = aco(.18); m = liso(cor,.24,metal=.35,coat=.5); torno([(0,.03),(.5,.03),(.55,0),(.58,.06),(.56,.1)],a); torno([(.56,.1),(.56,2.45)],m); torno([(.56,2.45),(.585,2.48),(.57,2.53),(.46,2.7),(.3,2.82),(.26,2.86),(0,2.86)],a); g = liso('#0B9A6D',.35,coat=.3); torno([(0,2.8),(.36,2.82),(.38,2.86),(.38,3.12),(.34,3.2),(0,3.22)],g); caixa(.2,.3,.22,liso('#F8FAFC',.4),(0,-.05,3.18),.06); tubo([(0,-.2,3.3),(0,-1.25,3.34)],.03,liso('#DC2626',.35))
        rotulo(.565,.75,1.15,linhas[0],.17,'#F8FAFC',AZUL,2.1,linhas[1],'#D9A441'); sup(lambda u,v: (.567*math.cos(2*PI*u),.567*math.sin(2*PI*u),2.05+.16*v),64,2,liso('#D9A441',.35),fu=True)
def engrenagem(loc, R=.7, n=14, e=.24, rot=(0,0,0), cor='#AEB6C1'):
    P = []; [P.extend([(R*q*math.sin(a+d),R*q*math.cos(a+d)) for q,d in ((.86,-.1*14/n*1.6),(1.0,-.062*14/n*1.6),(1.0,.062*14/n*1.6),(.86,.1*14/n*1.6))]) for a in [2*PI*k/n for k in range(n)]]
    with grupo(loc, rot[2], rx=rot[0], ry=rot[1]): a = aco(.26,cor); extruda(P,e,a,(0,0,e/2),(-PI/2,0,0),b=.02); cil(R*.34,e+.12,a,(0,0,-.0),.03); cil(R*.16,.012,liso('#0B0E15',.7),(0,0,e+.121)); [cil(R*.13,.012,liso('#0B0E15',.7),(R*.56*math.cos(k*PI/2.5),R*.56*math.sin(k*PI/2.5),e+.0),.002) for k in range(5)]
def trena(loc=(0,0,0), rz=0, esc=1, cor='#1B2B4D', L=4.2):
    """trena com a fita puxada para -x"""
    with grupo(loc, rz, esc):
        c = liso(cor,.4,coat=.2); k = liso('#0B0E15',.65,bump=.15,esc=40); extruda([(x,z) for x,z in redondo(1.9,1.75,.42)],.82,c,(0,0,.9),b=.12); [aro(.62,.05,liso('#D9A441',.4),(0,s*.415,.95),(PI/2,0,0)) for s in (-1,1)]; cil(.56,.02,liso('#F8FAFC',.45),(0,-.42,.95),.008,rot=(PI/2,0,0)); texto('5 m',.4,liso(AZUL,.5),(0,-.446,.95),ext=.004); caixa(.62,.5,.2,k,(-.3,0,1.76),.08); caixa(.24,.86,.3,k,(-.92,0,.05),.05); caixa(1.0,.05,.16,k,(.1,-.43,.12),.03) if 0 else None
        f = liso('#F2C230',.35,coat=.4); sup(lambda u,v: (-.98-L*u,(v-.5)*.56,.1+.045*(2*v-1)**2+.0*u),40,8,f,esp=.014); caixa(.05,.6,.36,aco(.2),(-1.0-L,0,-.06),.01); p = liso('#0F172A',.6)
        for i in range(int(L/.09)): x = -1.12-i*.09; g = .3 if i%10==0 else .2 if i%5==0 else .12; caixa(.012,g,.004,p,(x,-.27+g/2,.118 if i%10 else .117),.0)
        for i in range(1,int(L/.9)+1): texto(str(i*10 if 0 else i),.24,liso('#DC2626' if i%5==0 else '#0F172A',.6),(-1.12-i*.9+.13 if 0 else -1.12-i*.9-.13,.1,.128),(0,0,0),.002)
def carta(cor, num, loc, rot=(0,0,0), esc=1, verso=False):
    """carta de baralho colorida, genérica; em pé, virada para -y"""
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        placa(1.25,1.9,.016,.13,liso('#FFFFFF',.35,coat=.3),(0,0,.95)); placa(1.11,1.76,.004,.1,liso('#0F172A' if verso else cor,.35,coat=.3),(0,-.0095,.95))
        if verso: [placa(.3,.3,.004,.05,liso(c,.4),(x,-.0125,.95+z),(0,PI/4,0)) for c,x,z in (('#DC2626',0,.25),('#2563EB',0,-.25),('#F2B632',-.25,0),('#0B9A6D',.25,0))]
        else: cil(.42,.004,liso('#FFFFFF',.4),(0,-.0115,.95),.0,rot=(PI/2,0,0)); texto(num,.62,liso(cor,.5),(0,-.0165,.95),ext=.002); texto(num,.22,liso('#FFFFFF',.5),(-.4,-.0125,1.66),ext=.002); texto(num,.22,liso('#FFFFFF',.5),(.4,-.0125,.24),ext=.002)
def bloco(nx, ny, cor, loc, rz=0, h=.6, u=.5):
    """bloco de montar genérico"""
    with grupo(loc, rz):
        m = liso(cor,.22,coat=.45); caixa(nx*u-.015,ny*u-.015,h-.01,m,(0,0,0),.02,2); v,f = [],[]; n = 20
        for i in range(n): a = 2*PI*i/n; v += [(math.cos(a),math.sin(a),0),(math.cos(a),math.sin(a),.9),(.92*math.cos(a),.92*math.sin(a),1)]
        for i in range(n): j = (i+1)%n; f += [(i*3,j*3,j*3+1,i*3+1),(i*3+1,j*3+1,j*3+2,i*3+2)]
        f.append(tuple(i*3+2 for i in range(n))); espalha((v,f),[Matrix.Translation(((i-(nx-1)/2)*u,(j-(ny-1)/2)*u,h-.01)) @ Matrix.Diagonal((.15,.15,.11,1)) for i in range(nx) for j in range(ny)],m,ang=35)

# ---------- banners ----------
def pedestal(x, y, r, h, cor, z=0): m = liso(cor,.4,coat=.2); torno([(0,0),(r-.04,0),(r,.04),(r,h-.08),(r-.02,h-.02),(r-.08,h),(0,h)],m,(x,y,z))
def cubo(x, y, w, d, h, cor, rz=0, z=0): return caixa(w,d,h,liso(cor,.45,coat=.15),(x,y,z),.07,5,rot=(0,0,rz))
def sacola(loc=(0,0,0), rz=0, w=2.0, d=.95, h=2.5, cor='#1B2B4D', alca='#F8FAFC', selo=True):
    """sacola de papel, sem marca"""
    with grupo(loc, rz):
        m = liso(cor,.62); o = abre(caixa(w,d,h+.1,m,(0,0,0),.03,2),h); parede_fina(o,.035); caixa(w-.1,d-.1,.05,liso(cor,.9),(0,0,h*.55),.01); al = liso(alca,.5)
        for k in (-1,1): tubo([(-w*.24,k*(d/2+.02),h-.28),(-w*.24,k*(d/2+.03),h+.55),(w*.24,k*(d/2+.03),h+.55),(w*.24,k*(d/2+.02),h-.28)],.045,al,canto=.32)
        if selo: placa(.62,.62,.012,.14,liso('#F8FAFC',.5),(0,-d/2-.008,h*.46)); placa(.24,.24,.012,.05,liso('#059669',.5),(0,-d/2-.016,h*.46))
def etiqueta(loc=(0,0,0), rot=(0,0,0), esc=1, cor='#1B2B4D', t='%', tinta='#F2B632'):
    """etiqueta grande com furo e cordão"""
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        extruda([(-.95,-1.35),(.95,-1.35),(.95,.75),(.45,1.35),(-.45,1.35),(-.95,.75)],.14,liso(cor,.4,coat=.25),(0,0,1.35),b=.04); aro(.17,.045,aco(.2,'#E7C98A'),(0,-.08,2.36),(PI/2,0,0)); cil(.14,.02,liso('#0B0E15',.7),(0,-.075,2.36),rot=(PI/2,0,0)); texto(t,1.35,liso(tinta,.45),(0,-.085,1.05),ext=.02); tubo([(0,-.1,2.36),(.25,-.25,2.85),(.65,-.1,3.05),(.85,.1,2.75)],.03,liso('#F8FAFC',.7),suave=True)
def presente(loc=(0,0,0), rz=0, w=1.5, h=1.2, cor='#F8FAFC', fita='#1B2B4D'):
    with grupo(loc, rz): m = liso(cor,.5); f = liso(fita,.35,coat=.3); caixa(w,w,h,m,(0,0,0),.04); caixa(w+.1,w+.1,.26,m,(0,0,h-.08),.04); caixa(.24,w+.13,h+.21,f,(0,0,0),.01); caixa(w+.13,.24,h+.21,f,(0,0,0),.01); [sup(lambda u,v,s=s: (s*(.06+.5*math.sin(PI*u)*(.6+.4*math.cos(PI*u*.4))),(v-.5)*.3,h+.2+.42*math.sin(2*PI*u)*.5+.2*math.sin(PI*u)),24,4,f,esp=.03) for s in (-1,1)]
def lupa(loc=(0,0,0), rot=(0,0,0), esc=1):
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]): aro(.85,.11,liso('#0F172A',.35,coat=.3),(0,0,0),(PI/2,0,0)); cil(.8,.05,vidro('#E6F3FB',.0,1.1),(0,.025,0),rot=(PI/2,0,0)); cil(.13,1.5,liso('#059669',.4,coat=.2),(0,0,-2.45),.06); cil(.09,.25,aco(.2),(0,0,-1.1))
