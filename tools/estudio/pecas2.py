# Peças da linha "mais vendidos": eletrônicos, beleza, ferramentas, utilidades, infantil e carro.
# Todas genéricas: mostram o tipo de produto, sem copiar o desenho nem o logotipo de nenhuma marca.
from pecas import *
from pecas import _cap, _sm
from estudio import _cache, _nos, _no, _poe, _alisa
from cenas1 import potinho, arroz, feijao, massa, cafezinho, aveia
from cenas2 import abre, parede_fina, gelo, ROUPA

@_cache
def brilho(cor='#5EEAD4', forca=2.0):
    """tela ou LED aceso"""
    m, nt, p, _ = _nos('brilho'); p.inputs['Base Color'].default_value = lin(cor); p.inputs['Emission Color'].default_value = lin(cor); p.inputs['Emission Strength'].default_value = forca; p.inputs['Roughness'].default_value = .4; return m
def extruda(P, e, m, loc=(0,0,0), rot=(0,0,0), b=0, ang=35):
    """contorno (x, z) em pé, com espessura e em y (centrada) e quina suavizada b"""
    N = len(P); bm = bmesh.new(); A = [bm.verts.new((x,-e/2,z)) for x,z in P]; B = [bm.verts.new((x,e/2,z)) for x,z in P]
    capas = [bm.faces.new(A), bm.faces.new(B[::-1])]
    for i in range(N): j = (i+1) % N; bm.faces.new((A[i],B[i],B[j],A[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if b: bmesh.ops.bevel(bm, geom=list({ed for f in capas for ed in f.edges}), offset=b, segments=3, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new('placa'); bm.to_mesh(me); bm.free(); _alisa(me, ang); return _poe('placa', me, m, loc, rot)
def redondo(w, h, r, n=8):
    r = min(r, w/2.001, h/2.001); return [(cx+r*math.cos(a0+PI/2*i/n), cz+r*math.sin(a0+PI/2*i/n)) for cx,cz,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,PI/2),(-w/2+r,-h/2+r,PI),(w/2-r,-h/2+r,1.5*PI)) for i in range(n+1)]
def placa(w, h, e, r, m, loc=(0,0,0), rot=(0,0,0), b=0): return extruda(redondo(w,h,r), e, m, loc, rot, b)
def aro(R, r, m, loc=(0,0,0), rot=(0,0,0), n=72, ini=0, fim=2*PI, res=5):
    P = [(R*math.cos(a), R*math.sin(a), 0) for a in np.linspace(ini, fim, n+1)]; inteiro = abs(fim-ini-2*PI) < 1e-6
    return tubo(P[:-1] if inteiro else P, r, m, loc=loc, rot=rot, fecha=inteiro, res=res)
def livro(w, d, h, cor, loc=(0,0,0), rz=0):
    c = liso(cor,.6)
    with grupo(loc, rz): caixa(w-.06,d-.1,h-.08,liso('#FAF7EF',.9),(0,0,.04),.01); caixa(w,d,.045,c,(0,0,0),.012); caixa(w,d,.045,c,(0,0,h-.045),.012); caixa(.05,d,h,c,(-w/2+.025,0,0),.02)
def celular(loc=(0,0,0), rz=0, rx=0, w=1.0, h=2.05, tela='musica', esc=1):
    """celular em pé (use rx=-pi/2 para deitar)"""
    with grupo(loc, rz, esc, rx=rx):
        placa(w,h,.12,.15,liso('#1E293B',.3,metal=.6),(0,0,h/2),b=.03); placa(w-.07,h-.07,.012,.12,liso('#0B1224',.12,coat=1),(0,-.058,h/2)); y = -.07
        if tela == 'musica':
            placa(.62,.62,.01,.06,liso('#D9A441',.5),(0,y,h*.64)); aro(.17,.035,brilho('#0F172A',0),(0,y-.008,h*.64),(PI/2,0,0)); caixa(.6,.01,.035,brilho('#F8FAFC',.9),(0,y,h*.4),.004); caixa(.36,.01,.025,brilho('#94A3B8',.8),(-.12,y,h*.35),.004); caixa(.62,.01,.02,brilho('#475569',.6),(0,y,h*.27),.004); caixa(.28,.012,.022,brilho('#34D399',1.6),(-.17,y-.004,h*.27),.004)
            extruda([(-.07,-.09),(.1,0),(-.07,.09)],.012,brilho('#F8FAFC',1.2),(0,y,h*.16))
        elif tela == 'mapa':
            placa(w-.09,h-.09,.008,.11,brilho('#E8EEF5',.75),(0,y,h/2))
            for P,c,r in [([(-.4,.3),(-.1,.62),(.02,1.1),(.3,1.45),(.34,1.8)],'#FFFFFF',.05),([(-.42,1.35),(-.05,1.12),(.42,.95)],'#FFFFFF',.05),([(-.4,.75),(0,.6),(.42,.42)],'#FFFFFF',.04)]: tubo([(x,y-.006,z) for x,z in P],r,brilho(c,.9),suave=True).scale = (1,.12,1)
            tubo([(x,y-.012,z) for x,z in [(-.1,.35),(-.05,.62),(.02,1.1),(.22,1.38)]],.042,brilho('#2563EB',1.3),suave=True).scale = (1,1,1)
            esfera(.09,brilho('#2563EB',1.4),(-.1,y-.02,.35),(1,.3,1)); torno([(0,0),(.1,.16),(.12,.24),(.09,.33),(0,.36)],brilho('#DC2626',1.3),(.22,y-.03,1.38)); placa(w-.2,.24,.012,.05,brilho('#0B7A5B',.9),(0,y-.004,h-.32))

# ---------- tecnologia ----------
def caixasom(loc=(0,0,0), rz=0, esc=1, cor='#222B3D', led='#5EEAD4'):
    with grupo(loc, rz, esc):
        R, H = 1.2, 1.45; torno([(0,0),(R*.8,0)]+[(R*_cap(t,3.6), H*t) for t in [.5-.5*math.cos(PI*i/48) for i in range(4,45)]]+[(0,H)], tecido(cor,46,.75,.25,.04))
        cil(.83,.05,liso('#111827',.42),(0,0,H-.035),.02); aro(.86,.034,brilho(led,3.2),(0,0,H+.004))
        g = liso('#CBD5E1',.4)
        caixa(.17,.035,.012,g,(.5,0,H+.014),.004); caixa(.035,.17,.012,g,(.5,0,H+.014),.004); caixa(.17,.035,.012,g,(-.5,0,H+.014),.004); aro(.07,.014,g,(0,.5,H+.016)); cil(.07,.012,g,(0,-.5,H+.014),.004)
def pulseira(loc=(0,0,0), rz=0, esc=1, cor='#252B38'):
    with grupo(loc, rz, esc):
        m = liso(cor,.62); a, b = 1.0, 1.28; zc = b+.04
        sup(lambda u,v: ((v-.5)*(.94-.2*abs(math.sin(PI*u))), a*math.cos(2*PI*u+PI), zc-b*math.sin(2*PI*u+PI)), 110, 6, m, esp=.1, fu=True)
        for k in range(5): cil(.045,.03,liso('#0B0E15',.7),(0,a*math.cos(.5+k*.2)+.0,zc-b*math.sin(.5+k*.2)),rot=(PI/2,0,0)) if 0 else None
        with grupo((0,-a-.02,zc)):
            placa(1.16,1.78,.3,.27,aco(.32,'#5B6472'),b=.06); placa(1.05,1.66,.05,.22,liso('#05080F',.07,coat=1),(0,-.15,0),b=.015); y=-.182
            texto('10:24',.34,brilho('#F8FAFC',1.5),(0,y,.5),larg=.8); texto('QUA 23',.11,brilho('#94A3B8',1.2),(0,y,.24))
            for r,c,f in [(.36,'#34D399',.82),(.265,'#FBBF24',.62),(.17,'#60A5FA',.74)]: aro(r,.038,brilho('#1E293B',.25),(0,y,-.3),(PI/2,0,0)); aro(r,.041,brilho(c,1.7),(0,y-.006,-.3),(PI/2,0,0),ini=PI/2-2*PI*f,fim=PI/2)
def halter(loc=(0,0,0), rz=0, esc=1, cor='#0B7A5B'):
    with grupo(loc, rz, esc):
        with grupo((0,0,.47),ry=PI/2):
            cil(.14,1.5,aco(.3),(0,0,-.75))
            for k in (-1,1): cil(.52,.52,liso(cor,.5),(0,0,k*.86-.26),.09,seg=6); cil(.2,.03,aco(.3),(0,0,k*1.125-.015),.01)
def fone(loc=(0,0,0), rz=0, esc=1, cor='#171C28', metal='#8A94A6', incl=0):
    with grupo(loc, rz, esc, rx=incl):
        p = liso(cor,.42,coat=.15); e = liso('#0B0E15',.8,bump=.15,esc=40); L = 1.1; zc = .66
        for k in (-1,1):
            with grupo((k*L,0,zc), ry=-k*.1):
                cil(.64,.3,p,(k*.02,0,0),.13,rot=(0,k*PI/2,0)); aro(.42,.2,e,(-k*.14,0,0),(0,PI/2,0)).scale = (1.05,1.05,.8); cil(.4,.03,liso('#242B3A',.35,coat=.3),(k*.305,0,0),.014,rot=(0,k*PI/2,0)); aro(.42,.014,aco(.2,metal),(k*.325,0,0),(0,PI/2,0))
            tubo([(k*(L+.19),0,zc+.1),(k*(L+.25),0,zc+.65),(k*(L+.2),0,zc+1.12),(k*(L+.06),0,zc+1.5)],.055,aco(.28,metal),suave=True); caixa(.16,.34,.5,p,(k*(L+.17),0,zc+1.0),.06,rot=(0,-k*.14,0))
        arco = lambda R,z0,h: (lambda u,v,y: (R*math.cos(u), y, z0+h*math.sin(u)))
        f = arco(L+.2,zc+1.15,1.32); sup(lambda u,v: f(PI*(.07+.86*u),0,(v-.5)*.42),64,6,p,esp=.09); g = arco(L+.09,zc+1.15,1.21); macio(sup(lambda u,v: g(PI*(.27+.46*u),0,(v-.5)*.46*(_cap(u,5)*.4+.6)),40,6,e,esp=.17),.01,.4,1)
def mouse(loc=(0,0,0), rz=0, esc=1, cor='#2B3342'):
    """a ponta com os botões fica em -y"""
    with grupo(loc, rz, esc):
        m = liso(cor,.5,coat=.05); W, L = .64, 2.1; lar = lambda s: W*_cap(s,2.9)*(1-.09*math.sin(PI*s)); alt = lambda s: .8*_cap(s,2.5)*(1-.2*s)
        S = lambda u,s: (lar(s)*math.cos(PI*u), (.5-s)*L, .07+alt(s)*max(0,math.sin(PI*u))**.7)
        sup(lambda u,v: S(u,.5-.5*math.cos(PI*v)),64,72,m); o = cil(1,.09,liso('#0F141E',.6),(0,0,.0),.03); o.scale = (W*.93,L*.482,1)
        esc_ = liso('#0A0D14',.7); tubo([(0,S(.5,s)[1],S(.5,s)[2]+.001) for s in np.linspace(.52,.985,24)],.014,esc_); tubo([tuple(c+d for c,d in zip(S(u,.52-.05*math.sin(PI*u)),(0,0,.001))) for u in np.linspace(.06,.94,30)],.011,esc_)
        q = S(.5,.79); cil(.19,.17,liso('#0A0D14',.75),(-.085,q[1],q[2]-.075),.04,rot=(0,PI/2,0)); [aro(.19,.012,liso('#475569',.5),(-.05+k*.05,q[1],q[2]-.075),(0,PI/2,0)) for k in range(3)]; placa(.2,.42,.012,.09,esc_,(0,q[1],q[2]+.0),(PI/2-.17,0,0))
        q = S(.5,.6); cil(.03,.014,brilho('#34D399',2.5),(0,q[1],q[2]-.004),.004)
def teclado(loc=(0,0,0), rz=0, nx=13, ny=5, cor='#F1F5F9', base='#CBD5E1'):
    with grupo(loc, rz):
        t = .5; W, D = nx*t+.25, ny*t+.25; caixa(W,D,.16,liso(base,.4,metal=.4),(0,0,0),.06); bm = bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(t-.09,t-.09,.14),verts=bm.verts); bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.035,segments=3,affect='EDGES'); v=[tuple(q.co) for q in bm.verts]; f=[tuple(q.index for q in p.verts) for p in bm.faces]; bm.free()
        espalha((v,f),[Matrix.Translation((-W/2+.125+t*(i+.5),-D/2+.125+t*(j+.5),.21)) for i in range(nx) for j in range(ny) if not (j==0 and 3<=i<=8)],liso(cor,.5),ang=30); caixa(6*t-.09,t-.09,.14,liso(cor,.5),(-W/2+.125+t*6,-D/2+.125+t*.5,.14),.035)
def camera_wifi(loc=(0,0,0), rz=0, esc=1, olha=.0):
    w = liso('#F8FAFC',.32,coat=.2); k = liso('#080B12',.1,coat=1)
    with grupo(loc, rz, esc):
        torno([(0,0),(.74,0),(.8,.05),(.79,.2),(.7,.34),(.52,.42),(0,.42)],w); cil(.3,.2,liso('#CBD5E1',.4),(0,0,.38),.03)
        with grupo((0,0,1.36), rx=PI/2+olha):
            R = .92; esfera(R,w); torno([(1.012*R*math.sin(t),1.012*R*math.cos(t)) for t in np.linspace(.0,.86,20)]+[(R*.985*math.sin(.88),R*.985*math.cos(.88))],k)
            torno([(.36,.9),(.38,.96),(.33,1.0),(.29,.97),(.28,.9)],liso('#1F2937',.3,metal=.6)); torno([(0,.955),(.1,.95),(.19,.93),(.28,.89)],liso('#0D1B3D',.04,coat=1)); aro(.2,.012,liso('#33518A',.2,coat=1),(0,0,.93))
            for a in range(6): q = .52; esfera(.038,liso('#2B1216',.15,coat=1),(q*math.cos(a*PI/3+.5),q*math.sin(a*PI/3+.5),1.012*R*math.cos(math.asin(q/(1.012*R)))),(1,1,.4))
            esfera(.026,brilho('#34D399',4),(0,-.63,1.012*R*math.cos(math.asin(.63/(1.012*R)))))
        for i in range(9): cil(.018,.01,liso('#94A3B8',.6),(-.2+i*.05,-.79,.12),rot=(PI/2,0,0))
def quadrinho(w, h, loc, rz=0, rx=0, cores=('#DCE6F2','#1B2B4D','#D9A441'), moldura='#F8FAFC'):
    with grupo(loc, rz, rx=rx):
        caixa(w,.12,h,liso(moldura,.4),(0,0,0),.03); caixa(w-.24,.03,h-.24,liso(cores[0],.9),(0,-.055,.12),.004); esfera(1,liso(cores[2],.8),(w*.14,-.074,h*.62),(w*.16,.012,w*.16)); extruda([(-w/2+.14,.0),(w/2-.14,0),(w/2-.14,h*.2),(w*.1,h*.36),(-w*.12,h*.2),(-w/2+.14,h*.3)],.012,liso(cores[1],.8),(0,-.078,.14))

# ---------- cozinha ----------
milho = lambda w,d,h: enche(w,d,h*.74,ico(1),(.062,.046,.078),graos_mat(('#F2B82E','#F7CB52','#E3A31F'),.35,.4),1500,(0,0,.06),liso('#D99A1F',.8))
lentilha = lambda w,d,h: enche(w,d,h*.72,ico(1),(.058,.058,.024),graos_mat(('#C9703A','#D98750','#B25E2C'),.4,.2),2600,(0,0,.06),liso('#A5562A',.8))
ervilha = lambda w,d,h: enche(w,d,h*.72,ico(2),(.056,.056,.056),graos_mat(('#7BA33B','#8FB84C','#6A8F30'),.4,.2),1900,(0,0,.06),liso('#56762A',.8))
def bacia(loc, r, h, cor=None, rz=0, esc=1, fundo=None):
    a = aco(.17,escov=.02,eixo='r')
    with grupo(loc, rz, esc):
        q = spline([(r*.5,0),(r*.78,h*.18),(r*.95,h*.6),(r,h)],30); torno([(0,0)]+q+[(r+.06,h+.01),(r+.06,h+.04),(r-.03,h+.03)]+[(c-.04,z+.03) for c,z in q[::-1]]+[(0,.04)],a)
        if cor: m = liso(cor,.42); torno([(r+.09,h-.05),(r+.11,h+.02),(r+.1,h+.1),(r+.02,h+.13),(r-.1,h+.07),(0,h+.07)],m); torno([(r*.5,h+.07),(r*.52,h+.12),(r*.48,h+.12)],m); torno([(r*.8,h+.07),(r*.815,h+.1),(r*.79,h+.1)],m)
def garrafa_esporte(loc=(0,0,0), rz=0, esc=1, cor='#171B24', det='#059669'):
    with grupo(loc, rz, esc):
        m = liso(cor,.58,metal=.12,bump=.1,esc=70); p = liso('#0B0E15',.5)
        torno([(0,0),(.5,0),(.55,.05),(.55,.14)],aco(.24)); torno([(.55,.14),(.565,.18),(.565,2.3),(.54,2.48),(.47,2.62),(.44,2.66)],m); torno([(.44,2.64),(.49,2.67),(.49,3.0),(.43,3.07),(0,3.07)],p)
        for k in range(40): a = 2*PI*k/40; caixa(.02,.02,.24,p,(.49*math.cos(a),.49*math.sin(a),2.72),.008)
        with grupo((0,-.02,3.05)): caixa(.4,.62,.18,p,(0,0,0),.08,5); caixa(.3,.1,.12,liso(det,.45),(0,-.32,.03),.04)
        tubo([(-.4,.05,3.0),(-.43,.08,3.5),(.43,.08,3.5),(.4,.05,3.0)],.07,p,canto=.28)
def mixer(loc=(0,0,0), rot=(0,0,0), esc=1, cor='#1B2334'):
    """de pé, com a lâmina em z=0"""
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        a = aco(.16); p = liso(cor,.4,coat=.2)
        torno([(.0,.2),(.12,.22),(.14,.3)],a); torno([(.4,0),(.42,.02),(.4,.2),(.24,.42),(.16,.6),(.15,2.15),(.17,2.3)],a); [caixa(.6,.07,.02,a,(0,0,.1),.006,rot=(.2,0,k*PI/2)) for k in range(2)]
        torno([(0,2.28),(.22,2.28),(.27,2.34),(.29,2.7),(.27,3.1),(.31,3.7),(.33,4.15),(.27,4.36),(0,4.42)],p); aro(.28,.018,aco(.2),(0,0,2.42)); torno([(.0,4.4),(.12,4.41),(.13,4.47),(0,4.48)],liso('#94A3B8',.4))
        for z,c in ((3.1,'#94A3B8'),(3.45,'#059669')): placa(.24,.27,.06,.08,liso(c,.5),(0,-.3-.012*(z-3),z),b=.02)
def batedor(loc=(0,0,0), rot=(0,0,0), esc=1, cor='#1B2334'):
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        a = aco(.14); torno([(0,1.3),(.09,1.3),(.1,1.5),(.17,1.62),(.19,2.0),(.15,2.12),(0,2.12)],liso(cor,.4,coat=.2)); cil(.075,.25,a,(0,0,1.2))
        for k in range(6): t = k*PI/6; tubo([(q*math.cos(t),q*math.sin(t),z) for q,z in spline([(.04,1.3),(.18,1.0),(.36,.5),(.3,.12),(0,0),(-.3,.12),(-.36,.5),(-.18,1.0),(-.04,1.3)],64)],.016,a)
def coxa(loc=(0,0,0), rot=(0,0,0), esc=1):
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        p = spline([(0,0),(.22,.03),(.36,.24),(.37,.5),(.25,.82),(.13,1.02),(.095,1.1)],40); p[0] = (0,p[0][1]); macio(torno([(max(0,x),z) for x,z in p],liso('#B4601F',.38,bump=.9,esc=13,coat=.35)),.05,.28,1)
        o = liso('#F3E7D2',.5); cil(.07,.4,o,(0,0,1.02)); [esfera(.095,o,(k*.055,0,1.42)) for k in (-1,1)]
def ventilador_mesa(loc=(0,0,0), rz=0, esc=1, corpo='#F8FAFC', pa='#3F7FD0', grade_='#E2E8F0', n=6):
    b = PL(corpo,.32); az = liso(pa,.24,coat=.5); g = liso(grade_,.35,metal=.2); cz = liso('#CBD5E1',.4)
    with grupo(loc, rz, esc):
        caixa(2.0,1.7,.2,b,(0,.05,0),.09,5); caixa(1.1,.9,.16,b,(0,.12,.16),.07,5); caixa(.5,.42,1.05,b,(0,.2,.25),.14,5)
        for k in range(4): caixa(.22,.16,.07,liso(['#1B2B4D','#CBD5E1','#CBD5E1','#CBD5E1'][k],.4),(-.48+k*.32,-.58,.18),.025)
        with grupo((0,0,2.65), rx=.09):
            with grupo((0,.3,0), rx=-PI/2): torno([(0,.75),(.28,.72),(.46,.5),(.5,.1),(.46,-.1),(0,-.1)],b)
            for k in range(n):
                a0 = k*2*PI/n
                def f(u,v,a0=a0): r = .22+v*1.1; a = a0+(u-.5)*(.98-.3*v)+.3*v; return (r*math.cos(a),-.08+(u-.5)*.4*(1-.35*v),r*math.sin(a))
                sup(f,14,20,az,esp=.03)
            with grupo((0,-.12,0), rx=PI/2): torno([(0,.2),(.15,.19),(.25,.08),(.25,-.08),(0,-.08)],az)
            R = 1.5
            for lado,k in ((-1,.46),(1,.34)):
                pt = lambda r,a: (r*math.cos(a), lado*k*(max(0,1-(r/R)**2.6))**.5, r*math.sin(a))
                for i in range(52): a = 2*PI*i/52; tubo([pt(r,a+.35*(1-r/R)) for r in np.linspace(.3,R,12)],.0155,g)
                for r in (.62,1.12): tubo([pt(r,a) for a in np.linspace(0,2*PI,73)[:-1]],.0155,g,fecha=True)
            tubo([(R*math.cos(a),0,R*math.sin(a)) for a in np.linspace(0,2*PI,97)[:-1]],.05,b,fecha=True)
            with grupo((0,-.46,0), rx=PI/2): torno([(0,.07),(.26,.05),(.31,-.02),(0,-.02)],b)

# ---------- beleza ----------
def rotulo(r, z, h, txt, tam, cor='#FFFFFF', tinta=AZUL, arco=1.9, linha2=None, faixa=None):
    """rótulo curvo de papel, com o texto genérico do tipo de produto"""
    sup(lambda u,v: ((r+.005)*math.sin((u-.5)*arco), -(r+.005)*math.cos((u-.5)*arco), z+h*v), 28, 2, liso(cor,.6)); n = 2 if linha2 else 1
    curvo(txt, r+.009, z+h*(.62 if linha2 else .5), tam, tinta, arco*.84)
    if linha2: curvo(linha2, r+.009, z+h*.34, tam, tinta, arco*.84)
    if faixa: sup(lambda u,v: ((r+.008)*math.sin((u-.5)*arco), -(r+.008)*math.cos((u-.5)*arco), z+h*.07*v), 28, 2, liso(faixa,.5))
def bomba(r, z, cor='#0F172A', metal=False):
    p = liso(cor,.35,coat=.2) if not metal else liso(cor,.22,metal=1); cil(r,.2,p,(0,0,z),.03); cil(r*.28,.3,liso('#E2E8F0',.3),(0,0,z+.18)); cil(r*.72,.13,p,(0,0,z+.44),.04); tubo([(0,0,z+.52),(0,-r*1.6,z+.53),(0,-r*2.0,z+.42)],r*.22,p,canto=.1)
def frasco_oleo(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc):
        torno([(0,0),(.5,0),(.56,.05),(.57,.12),(.57,1.75),(.53,1.92),(.4,2.06),(.27,2.1),(.27,2.2),(0,2.2)],vidro('#F2C46B',.02)); torno([(0,.07),(.5,.07),(.51,.12),(.51,1.62),(0,1.62)],liso('#E0951C',.12,coat=.6,sss=.25))
        rotulo(.575,.45,.85,'ÓLEO',.2,'#FBF6EA','#3B2A12',1.7,'CAPILAR','#D9A441'); bomba(.3,2.18,'#C8963C',True)
def frasco_banho(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc):
        m = liso('#FBF4EA',.28,coat=.4,sss=.1); q = lambda u,v: ((.66*math.copysign(abs(math.cos(2*PI*u))**.72,math.cos(2*PI*u)))*k(v),(.4*math.copysign(abs(math.sin(2*PI*u))**.72,math.sin(2*PI*u)))*k(v),2.35*v); k = lambda v: (_cap(max(.0,min(1,v)),5)**.75)*(1-.1*math.sin(PI*v)) if v>.02 else .8+v*8
        sup(q,60,48,m,fu=True); torno([(0,2.2),(.4,2.2),(.42,2.26),(.4,2.36),(0,2.37)],m); torno([(0,2.36),(.36,2.36),(.38,2.4),(.38,2.72),(.34,2.8),(0,2.82)],liso('#1B2B4D',.3,coat=.3))
        placa(.86,.95,.02,.12,liso('#FFFFFF',.6),(0,-.385,1.15),b=.005); [texto(t,.155,liso(AZUL,.6),(0,-.402,z),ext=.002,larg=.72) for t,z in (('ÓLEO',1.33),('DE BANHO',1.12))]; caixa(.5,.01,.03,liso('#D9A441',.5),(0,-.4,.9),.004)
def bisnaga(loc=(0,0,0), rz=0, esc=1, cor='#F9FBFD', tampa='#1B2B4D', linhas=('BÁLSAMO','REPARADOR'), tinta=AZUL, faixa='#0B7A5B', L=2.3, r=.55):
    """bisnaga em pé, apoiada na tampa"""
    with grupo(loc, rz, esc):
        torno([(0,0),(r*.86,0),(r*.9,.04),(r*.9,.44),(0,.44)],liso(tampa,.35,coat=.2)); f = lambda v: _sm(0,1,v)
        sup(lambda u,v: (r*(1+.22*f(v))*math.cos(2*PI*u), r*(1-.95*f(v)**.8)*math.sin(2*PI*u), .44+L*v),72,30,liso(cor,.3,coat=.35),fu=True); caixa(r*2.46,.07,.2,liso(cor,.35),(0,0,.42+L),.02)
        y = lambda z: -r*(1-.95*f((z-.44)/L)**.8)-.012; inc = lambda z: math.atan2(y(z+.05)-y(z-.05),.1)
        for t,z,a in ((linhas[0],.44+L*.66,.2),(linhas[1],.44+L*.54,.2 if len(linhas[1])>5 else .34)): texto(t,a,liso(tinta,.6),(0,y(z),z),(PI/2-inc(z),0,0),.002,larg=r*1.55)
        z = .44+L*.4; caixa(r*1.1,.012,.05,liso(faixa,.5),(0,y(z),z),.004,rot=(-inc(z),0,0))
def creme(loc=(0,0,0), rz=0, esc=1, cor='#FBFCFE', L=2.0, W=.46):
    """creme passado com a espátula: grosso de um lado, afinando do outro, com os sulcos"""
    def f(u, v):
        s = 2*v-1; cab = (1-(1-min(1,u/.26))**2)**.5; w = W*cab*(1-.72*_sm(.25,1,u))*(1-max(0,(u-.86)/.14)**2)**.5
        alto = (.36*cab*(1-.82*_sm(.1,.95,u))+.015)*(1-max(0,(u-.86)/.14)**2)**.5; sulco = 1+.2*math.cos(s*8.5+u*2)*min(1,u*4)
        return (L*(u-.5), w*s+.2*math.sin(u*3.6-.4), max(0,alto*(1-abs(s)**2.4)*sulco))
    with grupo(loc, rz, esc): sup(f,96,44,liso(cor,.3,coat=.35,sss=.15),ang=80)
def creme_pote(loc=(0,0,0), rz=0, r=.86, cor='#FBFCFE', alto=.34):
    """creme no pote, girado com a colher: um caracol baixo com a pontinha no meio"""
    def f(u, v):
        a = 2*PI*u; q = 1-v; z = alto*(q**1.25)*.75+.055*math.cos(2*PI*2.1*v-a)*min(1,v*4)*min(1,(1-v)*5)+.12*math.exp(-(v/.09)**2); return (r*v*math.cos(a)-.05*q**6, r*v*math.sin(a), z)
    with grupo(loc, rz): sup(f,96,64,liso(cor,.3,coat=.35,sss=.15),fu=True,ang=80)
def frasco_locao(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc): torno([(0,0),(.7,0),(.76,.05),(.77,.14),(.77,2.1),(.73,2.3),(.55,2.46),(.36,2.5),(.36,2.6),(0,2.6)],liso('#F9FBFD',.3,coat=.35)); rotulo(.775,.5,1.15,'LOÇÃO',.24,'#1B2B4D','#FFFFFF',1.75,'CORPORAL','#7DD3C0'); bomba(.38,2.58,'#1B2B4D')
def oculos(loc=(0,0,0), rz=0, esc=1, cor='#1B2B4D'):
    with grupo(loc, rz, esc):
        a = liso(cor,.25,coat=.5); l = liso('#10192E',.04,coat=1,spec=1)
        for k in (-1,1):
            P = [(k*.72+.56*math.copysign(abs(math.cos(t))**.8,math.cos(t)),0,.52+.46*math.copysign(abs(math.sin(t))**.8,math.sin(t))) for t in np.linspace(0,2*PI,61)[:-1]]; tubo(P,.07,a,fecha=True); extruda([(x,z) for x,_,z in P],.03,l)
            tubo([(k*1.26,0,.72),(k*1.36,.12,.74),(k*1.36,1.5,.72),(k*1.33,1.95,.45)],.06,a,canto=.2)
        tubo([(-.17,0,.66),(0,-.03,.74),(.17,0,.66)],.06,a,suave=True)
def areia(): return liso('#E9D2A6',.95,bump=.9,esc=9)
def escova(loc=(0,0,0), rz=0, esc=1):
    """escova de cabelo de madeira, deitada"""
    with grupo(loc, rz, esc):
        w = madeira('#D6A978','#B07E4C',1.5,'y'); o = cil(1,.2,w,(0,.75,.02),.08); o.scale = (.62,.95,1); tubo([(0,-.1,.12),(0,-.7,.12),(0,-1.75,.13)],.14,w,suave=True); q = cil(1,.05,liso('#F3E9DC',.7),(0,.75,.2),.02); q.scale = (.5,.8,1)
        espalha(canudo(6),[Matrix.Translation((x,.75+y,.42)) @ Matrix.Diagonal((.014,.014,.2,1)) for x in np.linspace(-.4,.4,9) for y in np.linspace(-.68,.68,14) if (x/.46)**2+(y/.74)**2<1],liso('#C79A67',.5))

# ---------- ferramentas ----------
def rolo_fita(loc=(0,0,0), rot=(0,0,0), esc=1, cor='#C2282E', R=1.0, w=.55):
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        torno([(R*.68,-w/2),(R*.975,-w/2),(R*.975,w/2),(R*.68,w/2),(R*.68,-w/2)],liso('#E9ECEF',.7)); torno([(R*.975,-w/2),(R,-w/2+.01),(R,w/2-.01),(R*.975,w/2)],liso(cor,.35,coat=.4)); torno([(R*.64,-w/2+.01),(R*.69,-w/2+.01),(R*.69,w/2-.01),(R*.64,w/2-.01),(R*.64,-w/2+.01)],liso('#C9A06B',.8))
        for k in range(5): aro(R*(.72+k*.05),.006,liso('#CBD5E1',.7),(0,0,-w/2-.001)); aro(R*(.72+k*.05),.006,liso('#CBD5E1',.7),(0,0,w/2+.001))
def chave_fenda(loc=(0,0,0), rz=0, L=1.6, cor='#0B7A5B', esc=1):
    with grupo(loc, rz, esc, rx=PI/2): c = liso(cor,.35,coat=.3); torno([(0,0),(.1,.01),(.15,.08),(.15,.55),(.11,.68),(.13,.78),(.1,.84),(0,.84)],c); [caixa(.045,.04,.4,liso('#0F172A',.6),(.14*math.cos(a),.14*math.sin(a),.12),.015,rot=(0,0,a)) for a in np.linspace(0,2*PI,7)[:-1]]; cil(.045,L-.84,aco(.18),(0,0,.83)); caixa(.1,.03,.14,aco(.18),(0,0,L-.06),.01)
def soquete(loc, r, h=.3):
    a = aco(.16)
    with grupo(loc): torno([(0,.02),(r*.62,.02),(r*.62,h-.12),(r*.64,h),(r,h),(r,.0),(r*.62,0)],a,seg=36); torno([(0,h-.13),(r*.63,h-.13)],liso('#0B0E15',.7),seg=6)
def alicate(loc=(0,0,0), rz=0, esc=1, cor='#D97706'):
    with grupo(loc, rz, esc):
        a = aco(.24); c = liso(cor,.4,coat=.3)
        for k in (-1,1): tubo([(k*.06,.1,.12),(k*.2,-.25,.12),(k*.3,-.8,.12),(k*.24,-1.5,.12)],.105,c,suave=True); tubo([(k*.09,.0,.12),(k*.13,-.18,.12)],.085,a); o = caixa(.17,.75,.2,a,(k*.095,.48,.02),.05); o.rotation_euler = (0,0,k*-.06)
        cil(.17,.24,a,(0,.05,.0),.03)
def chave_boca(loc=(0,0,0), rz=0, L=1.7, esc=1):
    with grupo(loc, rz, esc, rx=-PI/2):
        P = [(-.09,.3),(-.09,L-.3)]+[(.25*math.cos(a),L-.12+.25*math.sin(a)) for a in np.linspace(PI*1.1,PI*.62,8)]+[(-.07,L-.06),(.07,L-.06)]+[(.25*math.cos(a),L-.12+.25*math.sin(a)) for a in np.linspace(PI*.38,-PI*.1,8)]+[(.09,L-.3),(.09,.3)]+[(.22*math.cos(a),.12+.22*math.sin(a)) for a in np.linspace(PI*.4,-PI*1.4,16)]
        extruda(P,.09,aco(.2),b=.02); cil(.12,.11,liso('#0B0E15',.6),(0,-.055,.12),.01,rot=(-PI/2,0,0),seg=12)
def tomada(m, loc=(0,0,0), esc=1, r=.3, furos='#0B0E15'):
    """tomada brasileira (três furos), virada para cima"""
    with grupo(loc, 0, esc):
        P = [(-r*1.25,0),(-r*.72,r*.62),(r*.72,r*.62),(r*1.25,0),(r*.72,-r*.62),(-r*.72,-r*.62)]
        with grupo((0,0,0), rx=PI/2): extruda(P,.02,liso('#CBD5E1',.5),b=.004); extruda([(x*.9,z*.88) for x,z in P],.026,m)
        for x,y in ((-r*.62,-r*.02),(r*.62,-r*.02),(0,-r*.22)): cil(r*.155,.012,liso(furos,.6),(x,y,.011),.002)
def plugue(loc=(0,0,0), rz=0, cor='#0F172A', esc=1):
    """plugue encaixado numa tomada virada para cima, com o cabo saindo para trás"""
    with grupo(loc, rz, esc): m = liso(cor,.45); cil(.24,.42,m,(0,0,.0),.08,r2=.17); tubo([(0,0,.36),(0,.04,.6),(-.18,.4,.78),(-.7,.95,.42),(-1.5,1.25,.07),(-3.2,1.3,.07),(-9,.9,.07)],.06,m,suave=True)
def furadeira(loc=(0,0,0), rz=0, esc=1, cor='#1B2B4D', det='#D97706'):
    """broca para -x"""
    with grupo(loc, rz, esc):
        c = liso(cor,.42,coat=.2); k = liso('#0B0E15',.7,bump=.15,esc=40); a = aco(.2)
        with grupo((0,0,2.35), ry=-PI/2):
            torno([(0,-1.05),(.36,-1.04),(.47,-.92),(.49,-.5),(.49,.3),(.45,.42),(0,.42)],c); torno([(.0,.4),(.46,.4),(.47,.44),(.47,.8),(.44,.84),(0,.84)],k); [caixa(.03,.03,.34,liso('#94A3B8',.5),(.47*math.cos(t),.47*math.sin(t),.46),.008) for t in np.linspace(0,2*PI,25)[:-1]]
            torno([(0,.84),(.34,.84),(.36,.9),(.36,1.12),(.3,1.2),(.18,1.62),(.12,1.7),(0,1.7)],liso('#111827',.3,metal=.5)); cil(.06,.5,a,(0,0,1.68),seg=6); torno([(.06,0),(.05,.12),(.02,.2),(0,.22)],a,(0,0,2.18))
            for t in np.linspace(-.5,.5,5): caixa(.26,.03,.05,k,(-.0,.488,-.7+t*.42),.01)
        P = [(-.34,2.0),(.42,2.0),(.6,1.2),(.62,.62),(-.02,.62),(-.12,1.25)]; extruda(P,.52,c,b=.16); extruda([(.36,1.86),(.5,1.2),(.52,.72),(.7,.72),(.68,1.25),(.5,1.9)],.44,k,b=.1)
        caixa(1.35,.86,.3,c,(.22,0,.36),.1,5); caixa(1.4,.9,.42,liso('#0F172A',.55),(.22,0,0),.1,5); caixa(.5,.03,.1,liso(det,.4),(.22,-.45,.15),.01); extruda([(-.32,1.86),(-.2,1.86),(-.2,1.42),(-.36,1.5),(-.42,1.7)],.3,liso(det,.4),b=.04)
def parafuso(loc, rot=(0,0,0), esc=1):
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]): a = liso('#D9B45C',.25,metal=1); torno([(0,.62),(.1,.62),(.12,.6),(.05,.52),(.045,.1),(0,0)],a,seg=24); tubo([(.052*math.cos(t),.052*math.sin(t),.06+.44*t/(2*PI*9)) for t in np.linspace(0,2*PI*9,160)],.012,a); caixa(.1,.02,.01,liso('#3A2E14',.8),(0,0,.615),.002)

# ---------- utilidades ----------
def filtro_linha(loc=(0,0,0), rz=0, n=5, esc=1):
    """filtro de linha transparente, com a placa e as luzes à vista"""
    with grupo(loc, rz, esc):
        W = n*1.0+1.2; caixa(W,1.42,.6,vidro('#D7ECF7',.03,1.2),(0,0,0),.16,7); caixa(W-.4,1.02,.06,liso('#0B7A5B',.45),(0,0,.1),.02); b = PL('#F8FAFC',.35)
        for k in range(4): caixa(W-.55,.03,.02,liso('#E0B04E',.25,metal=1),(0,(-.47,-.41,.41,.47)[k],.15),.003)
        for k in range(n): x = -W/2+.66+k*1.0; caixa(.86,.86,.48,b,(x,0,.155),.1,5); tomada(b,(x,0,.636),1.14)
        x = W/2-.44; caixa(.46,.74,.5,liso('#1B2B4D',.4,coat=.2),(x,0,.15),.07); caixa(.32,.28,.07,liso('#0B9A6D',.35,coat=.3),(x,.13,.64),.03); cil(.06,.03,brilho('#34D399',6),(x,-.22,.645),.008)
        tubo([(W/2-.05,0,.26),(W/2+.4,0,.2),(W/2+.95,.55,.095),(W/2+.4,1.5,.095),(-.3,1.75,.095),(-3,1.5,.095),(-9,1.9,.095)],.095,b,suave=True)
def sache(loc=(0,0,0), rz=0, esc=1, w=2.0, h=2.75, d=.95, cor='#F8FAFC', linhas=('PERCARBONATO','1 KG'), faixa='#1E63B0'):
    """embalagem em pé tipo sachê, com a boca selada"""
    with grupo(loc, rz, esc):
        m = liso(cor,.32,coat=.3); prof = lambda v: (.5*d*(1-.96*_sm(.05,1,v)))*(.62 if v<.01 else 1); larg = lambda v: w/2*(1-.03*math.sin(PI*v))
        def q(u,v):
            c,s = math.cos(2*PI*u),math.sin(2*PI*u); return (larg(v)*math.copysign(abs(c)**.55,c), prof(v)*math.copysign(abs(s)**.9,s)*(1+.05*math.sin(v*17+u*9)), h*v)
        sup(q,80,40,m,fu=True); caixa(w*.985,.05,.3,m,(0,0,h-.02),.02); [caixa(w*.93,.056,.012,liso('#CBD5E1',.5),(0,0,h+.04+k*.055),.003) for k in range(4)]
        y = lambda z: -prof(z/h)*1.0-.028; inc = lambda z: math.atan2(y(z+.05)-y(z-.05),.1)
        def fr(u,v): x,yy,z = q(.75+(u-.5)*.36,.24+.46*v); return (x*1.004,yy-.016,z)
        sup(fr,40,16,liso(faixa,.4,coat=.2))
        for t,z,a in ((linhas[0],1.5,.2),(linhas[1],1.05,.3)): texto(t,a,liso('#FFFFFF',.5),(0,y(z)-.014,z),(PI/2-inc(z),0,0),.004,larg=w*.64)
def po(r, h, m=None, loc=(0,0,0)):
    """monte de pó"""
    return torno([(r*(1-t),h*(math.sin(PI/2*t)**1.4)) for t in np.linspace(0,1,24)],m or liso('#FBFCFE',.95,bump=.9,esc=30,sss=.1),loc)
def medidor(loc=(0,0,0), rz=0, esc=1, cor='#1E63B0', cheio=True):
    with grupo(loc, rz, esc):
        c = liso(cor,.35,coat=.3); torno([(0,0),(.36,0),(.42,.06),(.46,.42),(.42,.42),(.38,.08),(0,.05)],c); caixa(.22,1.25,.07,c,(0,-1.0,.33),.03); cil(.06,.09,liso('#FFFFFF',.5),(0,-1.45,.33),.01) if 0 else None
        if cheio: po(.41,.2,loc=(0,0,.34))
def extratora(loc=(0,0,0), rz=0, esc=1, cor='#1B2B4D', det='#0B7A5B'):
    """extratora portátil: corpo, dois reservatórios, alça e mangueira com bocal"""
    with grupo(loc, rz, esc):
        c = liso(cor,.36,coat=.3); k = liso('#0B0E15',.55); v = vidro('#EAF5FB',.02)
        caixa(2.7,1.5,.5,c,(0,0,.1),.2,7); [caixa(.4,1.5,.14,k,(x,0,0),.05) for x in (-.95,.95)]; caixa(.86,1.36,2.0,c,(0,0,.4),.24,8); caixa(.62,.04,.62,liso('#F8FAFC',.4),(0,-.69,1.35),.018); cil(.15,.05,brilho(det,1.2),(0,-.7,1.83),.02,rot=(PI/2,0,0)); [caixa(.4,.05,.035,liso('#94A3B8',.5),(0,-.7,.75+i*.1),.01) for i in range(4)]
        for x,agua in ((-.9,'#7CC4EC'),(.9,'#8A6F52')):
            parede_fina(caixa(.86,1.25,1.5,v,(x,0,.62),.2,6),.04); caixa(.74,1.12,.95 if x<0 else .55,liso(agua,.08,coat=1,sss=.2),(x,0,.67),.16,5); caixa(.88,1.27,.2,c,(x,0,2.04),.09,5); caixa(.3,.3,.12,liso(det,.4),(x,0,2.22),.05)
        tubo([(-.32,0,2.3),(-.42,0,2.75),(.42,0,2.75),(.32,0,2.3)],.13,k,canto=.2)
def mangueira(P, r=.13, cor='#334155'):
    """mangueira corrugada"""
    Q = spline(P,260) if len(P[0])==2 else None; m = liso(cor,.5); o = tubo(P,r*.86,m,suave=True); return o
def bocal(loc=(0,0,0), rot=(0,0,0), esc=1, cor='#1B2B4D'):
    """bocal de extratora com escova, apoiado na borda da frente"""
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        c = liso(cor,.36,coat=.3); extruda([(-.62,0),(.62,0),(.55,.3),(.2,.75),(.17,1.05),(-.17,1.05),(-.2,.75),(-.55,.3)],.34,c,b=.06); caixa(.6,.04,.2,liso('#DCE9F5',.1,coat=1),(0,-.17,.12),.02); cil(.2,.95,c,(0,0,.98),.05); caixa(.2,.16,.5,liso('#0B7A5B',.4),(0,-.2,1.25),.05); caixa(1.3,.2,.14,liso('#0B0E15',.6),(0,-.12,-.05),.04)
        espalha(canudo(5),[Matrix.Translation((x,y,-.13)) @ Matrix.Diagonal((.018,.018,.16,1)) for x in np.linspace(-.58,.58,20) for y in (-.18,-.12,-.06)],liso('#E2E8F0',.6))
def rodinho(loc=(0,0,0), rz=0, esc=1, cor='#1A1F2B', rx=0):
    """rodo de pia, deitado: a borracha fica em y=0 e o cabo vai para +y"""
    with grupo(loc, rz, esc, rx=rx):
        c = liso(cor,.4,coat=.2); extruda([(-1.0,.12),(1.0,.12),(1.0,.36),(.82,.5),(.24,.72),(.17,1.0),(.17,1.95),(.1,2.08),(-.1,2.08),(-.17,1.95),(-.17,1.0),(-.24,.72),(-.82,.5),(-1.0,.36)],.17,c,(0,0,.1),(-PI/2,0,0),b=.05); caixa(2.06,.2,.05,liso('#4B5563',.75),(0,.02,.075),.012); cil(.07,.03,liso('#CBD5E1',.4),(0,1.86,.17),.008)
def gotas(n, area, z=0, r=(.02,.075), sem=(), cor='#F4FBFF'):
    m = vidro(cor,0,1.33); x0,x1,y0,y1 = area
    for k in range(n):
        x,y = random.uniform(x0,x1),random.uniform(y0,y1)
        if all((x-a)**2+(y-b)**2 > c*c for a,b,c in sem): q = random.uniform(*r); esfera(q,m,(x,y,z),(1,random.uniform(.85,1.2),.5),seg=18)
def torneira(loc=(0,0,0), rz=0, esc=1):
    a = aco(.1)
    with grupo(loc, rz, esc): torno([(0,0),(.36,0),(.36,.05),(.24,.09),(.2,.5),(0,.5)],a); tubo([(0,0,.4),(0,0,2.3),(0,-.35,2.85),(0,-1.0,2.95),(0,-1.45,2.55),(0,-1.5,2.2)],.13,a,suave=True); cil(.17,.2,a,(0,-1.5,2.02),.03); tubo([(.18,0,.32),(.75,-.05,.5)],.07,a)

# ---------- infantil ----------
def algodao(loc=(0,0,0), rz=0, rot=None, w=1.05, h=.13):
    r = rot or (0,0,0)
    with grupo(loc, rz, rx=r[0], ry=r[1]): macio(caixa(w,w,h,liso('#FFFFFF',1,sheen=.6,bump=1,esc=26,sss=.1),(0,0,0),.06,4),.018,.12,1); [caixa(.03,w*.97,.004,liso('#E2E8F0',1),(x,0,h),.001) for x in (-.18,.18)]
def patinho(loc=(0,0,0), rz=0, esc=1):
    with grupo(loc, rz, esc):
        a = liso('#F8C430',.3,coat=.4,sss=.1); esfera(.62,a,(0,.08,.42),(1,1.25,.72)); extruda([(0,0),(.36,.1),(.42,.42),(.12,.3)],.3,a,(0,.62,.42),(0,0,PI/2),b=.09); esfera(.4,a,(0,-.32,1.02)); [esfera(.3,a,(k*.5,.12,.5),(.4,1.05,.62)) for k in (-1,1)]
        extruda([(-.22,-.06),(.22,-.06),(.17,.06),(-.17,.06)],.34,liso('#EE7B30',.35,coat=.3),(0,-.78,.98),b=.045); [esfera(.062,liso('#10131A',.08,coat=1),(k*.19,-.66,1.15)) for k in (-1,1)]
def piramide(loc=(0,0,0), rz=0, esc=1, cores=('#1E63B0','#0B9A6D','#F2B632','#EE7B4A','#C94C6E'), sem=0):
    with grupo(loc, rz, esc):
        w = madeira('#E2BC8A','#C4935C',1.2); torno([(0,0),(1.0,0),(1.12,.07),(1.1,.2),(.95,.27),(0,.27)],liso('#F8FAFC',.3,coat=.3)); cil(.15,2.6,w,(0,0,.25),.05,r2=.11); z = .27
        for i,c in enumerate(cores[:len(cores)-sem]): R,r = .84-.105*i, .29-.016*i; aro(R-.12,r,liso(c,.28,coat=.4),(0,0,z+r),n=64,res=8); z += 2*r-.02
        if not sem: esfera(.27,liso('#F8FAFC',.3,coat=.3),(0,0,z+.2))
def pote_massa(loc=(0,0,0), rz=0, cor='#EE5A6A', esc=1, aberto=False, tampa='#1B2B4D'):
    with grupo(loc, rz, esc):
        parede_fina(torno([(0,0),(.5,0),(.52,.04),(.55,.98),(.55,1.0)],liso('#F8FAFC',.35,coat=.2)),.03); sup(lambda u,v: (.545*math.cos(2*PI*u),.545*math.sin(2*PI*u),.2+.55*v),64,2,liso(cor,.4),fu=True)
        if aberto: macio(torno([(0,.0),(.5,.0),(.5,.92),(.4,1.12),(.2,1.18),(0,1.19)],liso(cor,.75,bump=.25,esc=12)),.02,.3,1)
        else: torno([(0,.98),(.59,.98),(.6,1.0),(.6,1.2),(.56,1.24),(0,1.24)],liso(tampa,.35,coat=.3))
def estrela(cor, loc, rz=0, R=.5, e=.18, m=None, rx=-PI/2, pontas=5, dentro=.5):
    P = []; [P.extend([(R*math.sin(a),R*math.cos(a)),(R*dentro*math.sin(a+PI/pontas),R*dentro*math.cos(a+PI/pontas))]) for a in [2*PI*k/pontas for k in range(pontas)]]; 
    with grupo(loc, rz): return extruda(P,e,m or liso(cor,.75,bump=.25,esc=12),(0,0,e/2),(rx,0,0),b=.06)

# ---------- carro ----------
def compressor(loc=(0,0,0), rz=0, esc=1, cor='#1B2B4D', num='32'):
    with grupo(loc, rz, esc):
        c = liso(cor,.4,coat=.2); k = liso('#0B0E15',.6,bump=.12,esc=40); caixa(1.15,.86,2.5,c,(0,0,0),.3,9); [caixa(.05,.42,1.5,k,(s*.572,0,.5),.02) for s in (-1,1)]; caixa(.9,.05,.92,liso('#05080F',.08,coat=1),(0,-.425,1.38),.02)
        texto(num,.42,brilho('#F8FAFC',2.2),(0,-.455,1.92),larg=.6); texto('PSI',.15,brilho('#34D399',2.2),(0,-.455,1.58)); [caixa(.1,.012,.05,brilho('#60A5FA',1.6),(-.24+i*.16,-.455,1.46),.004) for i in range(4)]
        for x,z,s in ((0,1.0,'O'),(-.27,.72,'-'),(.27,.72,'+')): cil(.15,.05,k,(x,-.42,z),.02,rot=(PI/2,0,0)); texto(s,.17,liso('#F8FAFC',.5),(x,-.476,z),ext=.002)
        caixa(.7,.05,.1,brilho('#F8FAFC',2.2),(0,-.41,.3),.02); torno([(0,0),(.17,0),(.17,.12),(.12,.16),(0,.16)],aco(.2),(0,0,2.48))
        tubo([(0,0,2.6),(0,0,2.85),(.35,-.05,3.15),(.95,-.1,2.9),(1.05,-.2,1.7),(1.0,-.45,.6),(1.25,-1.0,.1),(1.9,-1.35,.09)],.085,k,suave=True); 
        with grupo((1.9,-1.35,.09),-.5,ry=PI/2): torno([(0,0),(.12,0),(.13,.05),(.13,.3),(.09,.36),(0,.36)],liso('#D9A441',.25,metal=1))
def pneu(loc=(0,0,0), rot=(0,0,0), esc=1, R=1.5):
    with grupo(loc, rot[2], esc, rx=rot[0], ry=rot[1]):
        b = liso('#15181F',.85,bump=.2,esc=30); torno([(R*.64,-.42),(R*.7,-.5),(R*.9,-.52),(R*.985,-.42),(R,-.3),(R,.3),(R*.985,.42),(R*.9,.52),(R*.7,.5),(R*.64,.42)],b,seg=120)
        for k in range(60): a = 2*PI*k/60; [caixa(.045,.3,.05,liso('#0A0C11',.9),((R-.012)*math.cos(a+s*.03),(R-.012)*math.sin(a+s*.03),s*.2-.025),.01,rot=(0,0,a)) for s in (-1,1)]
        a_ = aco(.25,'#B8C0CC'); torno([(R*.64,-.4),(R*.62,-.36),(R*.6,.0),(R*.62,.36),(R*.66,.42),(R*.6,.42),(R*.56,.3),(R*.54,-.3),(R*.6,-.4)],a_,seg=96); cil(R*.19,.16,a_,(0,0,.2),.04)
        for k in range(5):
            with grupo((0,0,.24),2*PI*k/5): extruda([(R*.14,-.1),(R*.57,-.17),(R*.57,.17),(R*.14,.1)],.12,a_,(0,0,0),(-PI/2,0,0),b=.03); cil(.045,.04,liso('#0F172A',.4),(R*.13,0,.1),.01) if 0 else None
def bola(loc, r=.7, rot=(.4,.2,.3)):
    """bola branca com gomos escuros"""
    with grupo(loc, rot[2], 1, rx=rot[0], ry=rot[1]):
        esfera(r,liso('#F8FAFC',.4,coat=.2)); f = (1+5**.5)/2; V = [Vector(p).normalized() for p in [(0,s,t*f) for s in (-1,1) for t in (-1,1)]+[(s,t*f,0) for s in (-1,1) for t in (-1,1)]+[(t*f,0,s) for s in (-1,1) for t in (-1,1)]]; k = liso('#1B2B4D',.4,coat=.2)
        for n in V: q = n.to_track_quat('Z','Y').to_matrix().to_4x4(); o = torno([(r*1.004*math.sin(t),r*1.004*math.cos(t)) for t in np.linspace(0,.37,8)],k,seg=5); o.matrix_basis = q
def banco_carro(cor='#A9B4C2', fio='#D9A441'):
    """banco de carro em close: assento e encosto de tecido, com costura"""
    t = tecido(cor,40,.7,.3); a = caixa(13,6.2,1.6,t,(0,.6,-1.6),.5,8); b = caixa(13,1.5,6.5,t,(0,4.1,-.55),.55,8); b.rotation_euler = (-.2,0,0); 
    for o in (a,b): o['fixo'] = 1
    c = liso(fio,.7)
    for x in (-2.15,2.35): q = tubo([(x,-2.35,-.02),(x,2.9,.012)],.03,c); q['fixo'] = 1
def aspirador_mao(loc=(0,0,0), rz=0, esc=1, cor='#1B2B4D', det='#0B7A5B'):
    """aspirador portátil deitado: bico para -x, cabo para +x"""
    with grupo(loc, rz, esc):
        c = liso(cor,.36,coat=.35); k = liso('#0B0E15',.6,bump=.12,esc=40)
        with grupo((0,0,.72), ry=-PI/2):
            torno([(0,-1.0),(.5,-.98),(.66,-.85),(.7,-.4),(.7,.35),(.66,.5),(0,.5)],c); parede_fina(torno([(.66,.5),(.68,.56),(.67,1.5),(.6,1.62)],vidro('#DCE9F5',.02)),.035); torno([(0,.52),(.42,.52),(.4,1.25),(0,1.3)],liso('#E8EEF5',.9,bump=.7,esc=14)); aro(.68,.03,liso(det,.4),(0,0,.52))
            torno([(.6,1.6),(.56,1.68),(.34,2.05),(.26,2.15),(0,2.15)],c); [caixa(.05,.05,.36,k,(.7*math.cos(a),.7*math.sin(a),-.75),.015) for a in np.linspace(0,2*PI,19)[:-1]]
        extruda([(-.3,-.17),(.3,-.17),(.24,.17),(-.24,.17)],.95,k,(-2.45,0,.72),(0,0,0),b=.05); caixa(.75,.95,.16,k,(-2.55,0,.5),.05)
        tubo([(.85,0,1.3),(.7,0,1.75),(1.2,0,1.95),(2.05,0,1.7),(2.1,0,1.1),(1.5,0,.72),(.95,0,.62)],.17,k,suave=True); caixa(.34,.24,.12,liso(det,.4),(.95,0,1.98),.05)
def bico(loc, rz=0, esc=1, tipo='canto'):
    k = liso('#0B0E15',.5)
    with grupo(loc, rz, esc, ry=PI/2):
        torno([(.24,0),(.26,.02),(.26,.5),(.24,.55),(.0,.55)],k)
        if tipo == 'canto': extruda([(-.24,0),(.24,0),(.13,1.6),(-.07,1.5)],.2,k,(0,0,.5),(0,0,PI/2),b=.04)
        else: caixa(.62,.62,.22,k,(0,0,.5),.08); espalha(canudo(5),[Matrix.Translation((x,y,.92)) @ Matrix.Diagonal((.018,.018,.24,1)) for x in np.linspace(-.24,.24,8) for y in np.linspace(-.24,.24,8)],liso('#475569',.7))
def frasco_aplicador(loc=(0,0,0), rz=0, esc=1, linhas=('REPELENTE','DE CHUVA')):
    """frasco com aplicador redondo de feltro no topo"""
    with grupo(loc, rz, esc):
        m = liso('#F8FAFC',.3,coat=.35); torno([(0,0),(.52,0),(.58,.05),(.59,.14),(.59,1.55),(.55,1.72),(.42,1.84),(0,1.84)],m); rotulo(.592,.35,1.0,linhas[0],.2,'#1B2B4D','#FFFFFF',1.9,linhas[1],'#38BDF8'); torno([(0,1.82),(.4,1.82),(.42,1.86),(.42,2.02),(.62,2.12),(.64,2.2),(.6,2.24),(0,2.24)],liso('#1B2B4D',.35,coat=.3)); macio(torno([(0,2.22),(.58,2.22),(.6,2.27),(.58,2.42),(.5,2.46),(0,2.47)],liso('#E2E8F0',1,sheen=.6,bump=.6,esc=30)),.01,.1,1)
