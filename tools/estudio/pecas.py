# Peças reaproveitadas nas cenas: louça, frutas, talheres, roupas, calçados.
from estudio import *
PL = lambda c='#F7F8FA', r=.35: liso(c, r)
def prato(m, loc, rot=(0,0,0), r=1.25): return torno([(0,0),(r*.55,0),(r*.6,.03),(r*.72,.07),(r*.98,.2),(r,.215),(r*.985,.235),(r*.72,.115),(r*.58,.075),(0,.07)], m, loc, rot=rot)
def cafe_na(r, z, cor='#3A2012'): return torno([(0,z),(r,z),(r+.005,z+.012)], liso(cor,.12))
def caneca(m, loc=(0,0,0), rz=0, r=.42, h=.95, cor='#3A2012', nivel=.82):
    with grupo(loc, rz):
        pote(r, h, .045, m, b=.1); cafe_na(r-.045, h*nivel, cor)
        tubo([(r-.02,0,h*.8),(r+.26,0,h*.78),(r+.3,0,h*.45),(r+.18,0,h*.24),(r-.03,0,h*.22)], .055, m, suave=True)
def laranja(loc, r=.38, cor='#F08A1D'):
    m = liso(cor, .42, bump=.25, esc=26); esfera(r, m, (loc[0],loc[1],loc[2]+r), (1,1,.96), (random.random(),random.random(),0)); return m
def limao(loc, r=.27, cor='#F4D028', rot=(PI/2,0,.6)):
    p = spline([(0,-1.32),(.17,-1.24),(.34,-1.02),(.86,-.52),(1,0),(.86,.52),(.34,1.02),(.2,1.2),(0,1.3)], 40); p[0] = (0,p[0][1]); p[-1] = (0,p[-1][1])
    return torno([(max(0,a)*r, b*r) for a, b in p], liso(cor, .38, bump=.25, esc=24), (loc[0],loc[1],loc[2]+r), rot=rot)
def maca(loc, r=.36, cor='#C22A25'):
    p = spline([(0,.16),(.3,.03),(.72,.12),(.98,.62),(1.0,1.05),(.8,1.55),(.42,1.72),(.14,1.6),(0,1.45)], 48); p[0] = (0,p[0][1]); p[-1] = (0,p[-1][1])
    torno([(max(0,a)*r, b*r) for a, b in p], liso(cor, .25, coat=.4), loc); tubo([(0,0,1.45*r),(.02,0,1.75*r),(.08,0,1.98*r)], .022, liso('#5A3A22',.8), loc=loc, suave=True)
def tomate(loc, r=.3):
    p = spline([(0,.05),(.5,.02),(.95,.5),(1,.9),(.8,1.4),(.35,1.58),(0,1.48)], 40); p[0] = (0,p[0][1]); p[-1] = (0,p[-1][1])
    torno([(max(0,a)*r, b*r) for a, b in p], liso('#D2321F', .18, coat=.6), loc)
    for k in range(5): a = k*2*PI/5; sup(lambda u, v, a=a: ((v*.75)*r*math.cos(a)+(u-.5)*.22*r*(1-v)*math.sin(a), (v*.75)*r*math.sin(a)-(u-.5)*.22*r*(1-v)*math.cos(a), r*(1.55+.1*math.sin(v*3))), 3, 6, liso('#4C7A2C',.6), loc, esp=.008)
def morango(loc, r=.24, rot=(1.9,0,.4)):
    with grupo((loc[0],loc[1],loc[2]+r*.95), rot[2], rx=rot[0]):
        p = spline([(0,-1.35),(.35,-1.1),(.78,-.4),(.98,.25),(.8,.72),(.3,.85),(0,.82)], 40); p[0] = (0,p[0][1]); p[-1] = (0,p[-1][1]); q = [(max(0,a)*r, b*r) for a, b in p]
        torno(q, liso('#D3202B', .22, coat=.6)); T = []
        for k in range(70):
            i = random.randint(6, len(q)-9); a = k*2.4; T.append(Matrix.Translation((q[i][0]*math.cos(a), q[i][0]*math.sin(a), q[i][1])))
        espalha(ico(1), [t @ Matrix.Scale(.018, 4) for t in T], liso('#E9C46A',.5))
        for k in range(7): a = k*2*PI/7; sup(lambda u, v, a=a: (v*.8*r*math.cos(a)+(u-.5)*.3*r*(1-v)*math.sin(a), v*.8*r*math.sin(a)-(u-.5)*.3*r*(1-v)*math.cos(a), r*(.86+.2*math.sin(v*3.1))), 3, 6, liso('#4C8A2E',.6), esp=.006)
def banana(loc, rz=0, cor='#F2CB3A'):
    P = [Vector((2.0*math.cos(a)-2.0, 0, 2.0*math.sin(a))) for a in [(.95*(i/24)-.475)*1.15 for i in range(25)]]
    def f(u, v):
        i = min(23, int(v*24)); t = v*24-i; c = P[i].lerp(P[i+1], t); tg = (P[i+1]-P[i]).normalized(); n = Vector((tg.z,0,-tg.x)); b = Vector((0,1,0)); r = .2*(max(0, math.sin(PI*min(1, .06+v*.9)))**.45)*(1 if v < .9 else 1-(v-.9)*6.5); a = 2*PI*u; k = 1+.05*math.cos(5*a); q = c+(n*math.cos(a)+b*math.sin(a))*r*k; return tuple(q)
    sup(f, 30, 48, liso(cor, .45), (loc[0],loc[1],loc[2]+.2), (PI/2,0,rz), fu=True)
def talher(tipo, m, loc=(0,0,0), rot=(0,0,0), L=2.0):
    """garfo, faca ou colher deitado, ao longo de y"""
    with grupo(loc, rot[2], rx=rot[0], ry=rot[1]):
        cabo = lambda t: .05+.055*max(0, 1-abs(t-.02)*3.2) if t < .4 else .05
        z = lambda t: .05+.06*math.sin(PI*min(1, t*1.15))
        if tipo == 'colher':
            w = lambda t: cabo(t) if t < .62 else .045+.175*max(0, 1-((t-.83)/.175)**2)**.5; fz = lambda u, t: z(t)-(.1*max(0, 1-((t-.83)/.17)**2)*(1-(2*u-1)**2) if t > .64 else 0)
            sup(lambda u, v: ((2*u-1)*w(v), (v-.5)*L, fz(u, v)), 14, 70, m, esp=.024)
        elif tipo == 'faca':
            w = lambda t: .07 if t < .45 else .085*(1 if t < .85 else max(.06, 1-((t-.85)/.15)**2)**.6); sup(lambda u, v: ((2*u-1)*w(v)+(.012 if v > .45 else 0), (v-.5)*L, .05), 8, 60, m, esp=.03)
        else:
            w = lambda t: cabo(t) if t < .6 else .05+.095*min(1, (t-.6)/.1); sup(lambda u, v: ((2*u-1)*w(v*.76), (v*.76-.5)*L, z(v*.76)), 10, 50, m, esp=.026)
            for k in range(4): sup(lambda u, v, k=k: (-.12+k*.08+(2*u-1)*.022*(1-.35*v), (.75-.5+.245*v)*L, z(.76)+.05*math.sin(v*PI*.8)-.02*v), 4, 14, m, esp=.022)
def dobrada(w, d, h, cor, loc=(0,0,0), rz=0, n=3, mt=None, macia=.035):
    """roupa ou toalha dobrada: camadas com a dobra arredondada na frente"""
    m = mt or tecido(cor)
    with grupo(loc, rz):
        for k in range(n):
            t = h/n; dx = random.uniform(-.015, .015); macio(caixa(w-.02*abs(dx), d, t*1.03, m, (dx, random.uniform(-.015,.015), k*t), t*.49, 6), macia, .9, 2)
def rolinho(r, L, cor, loc=(0,0,0), rot=(0,0,0)):
    """peça enrolada, com a espiral aparecendo na ponta"""
    m = tecido(cor, 34, .45); esp = r*.16; voltas = 3.2
    f = lambda u, v: ((r-esp*.5-(r*.86)*(1-u))*math.cos(2*PI*voltas*u) if 0 else (r*(.14+.86*u))*math.cos(2*PI*voltas*u), (r*(.14+.86*u))*math.sin(2*PI*voltas*u), (v-.5)*L)
    return macio(sup(f, 120, 8, m, loc, rot, esp=esp), .02, .5, 1)
def folha(m, loc, rot, L=.9, W=.3, curva=.35):
    return sup(lambda u, v: ((2*u-1)*W*(math.sin(PI*min(1, v**.8))**.8)*(1-.15*v), v*L, curva*L*(v-v*v*1.3)+.12*W*abs(2*u-1)), 6, 14, m, loc, rot, esp=.008)
def planta(loc=(0,0,0), r=.42, h=.75, cor='#F7F8FA', n=16, L=1.0, seed=3):
    rnd = random.Random(seed); ver = liso('#3F7A4B', .42)
    with grupo(loc):
        pote(r*.82, h, .05, liso(cor,.5), r2=r); torno([(0,h*.86),(r*.93,h*.86)], liso('#3B2A1E',.95,bump=.6))
        for k in range(n): folha(ver, (rnd.uniform(-.1,.1), rnd.uniform(-.1,.1), h*.82), (rnd.uniform(.5,1.25), 0, k*2.4+rnd.uniform(-.2,.2)), L*rnd.uniform(.75,1.15), .17*L, .3)
_cap = lambda s, n: max(0, 1-abs(2*s-1)**n)**(1/n)
_sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(min(1, max(0, (x-a)/(b-a))))
def calcado(cor, loc=(0,0,0), rz=0, esq=False, tipo='tenis', sola='#F4F1EA', rx=0, L=2.7, forro='#2B2D30'):
    """sapato ao longo de y, bico em -y, apoiado em z=0"""
    k = -1 if esq else 1; lar = lambda s: .185*_cap(s, 2.4)*(1+.16*math.sin(2*PI*(s-.45))); eixo = lambda s: k*.04*math.sin(PI*s); alt = lambda s: (.31-.16*_sm(.3, .86, s))*_cap(s, 8)*(min(1, max(0, 1-s)/.17)**.5)
    topo = lambda s, x: alt(s)*max(0, 1-(x/max(lar(s), 1e-4))**2)**.32; ten = tipo == 'tenis'; c0, rs, rxx = (.2, .145, .1) if ten else (.33, .3, .115)
    def casco(ml, al, m): return sup(lambda u, v: (lambda q: (eixo(q)+lar(q)*ml*math.cos(PI*v), (.5-q)*(1.05 if ml > 1 else 1), al(q)*max(0, math.sin(PI*v))**.64))(.5-.5*math.cos(PI*u)), 72, 30, m)  # pontas fechadas
    with grupo(loc, rz, L, rx=rx):
        casco(1.12, lambda s: .085*_cap(s, 8), liso(sola,.6)); casco(1, alt, tecido(cor, 60, .3) if ten else liso(cor,.35,coat=.3))
        sup(lambda u, v: (lambda s, x: (eixo(s)+x, .5-s, topo(s, x)+.006))(c0+rs*v*math.cos(2*PI*u), rxx*v*math.sin(2*PI*u)), 44, 8, liso(forro if ten else '#D8BE98',.95), fu=True)
        tubo([(lambda s, x: (eixo(s)+x, .5-s, topo(s, x)+.01))(c0+rs*math.cos(2*PI*i/40), rxx*math.sin(2*PI*i/40)) for i in range(40)], .022 if ten else .009, liso(cor,.8), fecha=True)
        if ten:
            for i in range(5): s = .4+i*.062; tubo([(eixo(s)+x, .5-s, topo(s, x)+.013) for x in (-.085,-.045,0,.045,.085)], .0125, liso('#FBFAF6',.9), suave=True)
        else:
            z = topo(.69, 0)+.02
            for q in (1,-1): esfera(.045, liso(cor,.4), (eixo(.69)+q*.05, -.19, z), (1.25,.75,.5), (0,0,q*.35))
def camisa(cor, loc=(0,0,0), rz=0, L=6.4, larg=4.2, mt=None, manga=2.7, gola=True):
    """camisa no cabide: ombros caídos, pregas no corpo e mangas"""
    m = mt or tecido(cor, 22, .4); W = larg/2; rnd = random.Random(cor); f1, f2 = rnd.random()*6, rnd.random()*6
    def f(u, v):
        a = 2*PI*u; t = _sm(0, .12, v); w = W*(.86+.05*v)*(.35+.65*min(1, t+.45) if v < .03 else 1); c, s = math.cos(a), math.sin(a)
        prof = .1+.26*_sm(0, .2, v)+.06*v; x = w*math.copysign(abs(c)**.75, c); y = prof*math.copysign(abs(s)**.75, s); p = _sm(.12, .9, v)
        y += (.13*math.sin(3.2*x+f1)+.07*math.sin(7.1*x+f2)*(1-abs(c)))*p; x += .07*math.sin(5*a+f1)*p; return (x, y, -.5*(abs(x)/W)**1.3*(1-_sm(0, .35, v))-v*L)
    with grupo(loc, rz):
        sup(f, 150, 70, m, esp=.03, fu=True)
        for k in (-1, 1):
            def g(u, v, k=k):
                a = 2*PI*u; q = min(1, v/.09); r = (.31-.07*v)*(.04+.96*math.sqrt(max(0, 1-(1-q)**2))); x = k*(W*.8+.16*math.sin(v*PI*.5)+.12*v); return (x+r*.62*math.cos(a)*(1+.12*math.sin(6*v+a*2)*q), r*1.05*math.sin(a)+.07*math.sin(4*v+f1)*q, -.36-.2*_sm(0, .2, v)-v*manga)
            sup(g, 36, 40, m, esp=.03, fu=True)
        if gola: tubo([(.42*math.cos(a), .3*math.sin(a)-.02, -.08+.1*math.sin(a)*-1) for a in np.linspace(0, 2*PI, 25)[:-1]], .07, m, fecha=True)
def cabide(cor, loc=(0,0,0), rz=0, larg=4.2, mt=None, metal=None):
    """cabide de veludo: ombros finos, barra e gancho de metal"""
    m = mt or liso(cor, .95, sheen=1); W = larg/2; g = metal or aco(.2)
    with grupo(loc, rz):
        P = [(-W,0,-.98),(-W*.55,0,-.66),(-.32,0,-.3),(0,0,-.2),(.32,0,-.3),(W*.55,0,-.66),(W,0,-.98)]; o = tubo(P, .06, m, suave=True); o.scale = (1,.75,1)
        tubo([(-W,0,-.98),(-W+.06,0,-1.07),(W-.06,0,-1.07),(W,0,-.98)], .052, m, canto=.05); [esfera(.062, m, (k*W, 0, -.985), (1, .8, 1)) for k in (-1, 1)]
        tubo([(0,0,-.2),(0,0,.12),(.02,0,.26)]+[(.27*math.cos(a)-.0+.0, 0, .5+.27*math.sin(a)) for a in [(-1.35+i*.24) for i in range(17)]], .026, g, suave=True)
def azulejos(w, h, t, cor, y=0, rej='#F4F6F8', z0=0):
    """parede azulejada, com a face em y"""
    b = caixa(w, .3, h, liso(rej,.9), (0, y+.155, z0), .01); b['fixo'] = 1; m = graos_mat((cor, cor, cor), .12, .5); nx, nz = int(w/t), int(h/t); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(t-.035,.07,t-.035), verts=bm.verts); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.022, segments=2, affect='EDGES'); v = [tuple(q.co) for q in bm.verts]; f = [tuple(q.index for q in p.verts) for p in bm.faces]; bm.free()
    o = espalha((v, f), [Matrix.Translation((-w/2+t*(i+.5), y+random.uniform(-.004,.004), z0+t*(j+.5))) for i in range(nx) for j in range(nz)], m, ang=30); o['fixo'] = 1; return o
def frasco(r, h, cor, loc=(0,0,0), rotulo=None, rz=0, tampa='bomba', mt=None, tcor='#F7F8FA', rcor='#FFFFFF', txt=AZUL):
    with grupo(loc, rz):
        q = [(0,0),(r*.9,0),(r,.05*r/.3),(r,h*.3),(r,h*.62),(r*.97,h*.78),(r*.72,h*.92),(r*.42,h*.97),(r*.4,h)]; torno([(0,0)]+[(max(0,a),max(0,b)) for a,b in spline(q[1:],60)]+[(0,h)], mt or liso(cor,.3,coat=.3))
        if tampa == 'bomba':
            cil(r*.42,.14,PL(tcor),(0,0,h-.02),.02); cil(r*.12,.3,aco(.2),(0,0,h+.1)); cil(r*.3,.1,PL(tcor),(0,0,h+.34),.03); tubo([(0,0,h+.4),(0,-r*.75,h+.41),(0,-r*.98,h+.3)], r*.115, PL(tcor), canto=.08)
        elif tampa: cil(r*.48,.26,PL(tcor),(0,0,h-.02),.03)
        if rotulo:
            sup(lambda u, v: ((r+.004)*math.sin((u-.5)*1.9), -(r+.004)*math.cos((u-.5)*1.9), h*(.2+.34*v)), 24, 2, liso(rcor,.6)); curvo(rotulo, r+.008, h*.385, r*.34, txt, 1.55)
def curvo(t, r, z, tam, cor=AZUL, arco=1.5):
    """texto que acompanha a curva do frasco"""
    o = texto(t, tam, liso(cor,.6), (0,0,0), (0,0,0), .001, larg=r*arco); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); pai = o.parent; m = o.data.materials[0]; bpy.data.objects.remove(o)
    for v in me.vertices: x, y, e = v.co; a = x/r; v.co = ((r+e)*math.sin(a), -(r+e)*math.cos(a), z+y)
    me.materials.clear(); return _poe2('curvo', me, m, pai)
def _poe2(n, me, m, pai): o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o); me.materials.append(m); o.parent = pai; return o
