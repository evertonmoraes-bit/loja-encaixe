# Estúdio da Encaixe: luz, fundo, câmera, materiais e peças para as imagens de produto (Blender/Cycles).
# Unidade: 1 = 10 cm. Eixo z para cima; a câmera olha de frente (y negativo) para o produto.
import bpy, bmesh, math, random, os, sys, time
import numpy as np
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view

AQUI = os.path.dirname(os.path.abspath(__file__))
PI = math.pi
# ---------- cores da marca ----------
AZUL, VERDE, OURO, BRANCO, CINZA = '#0F172A', '#059669', '#D97706', '#FFFFFF', '#F1F5F9'

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)

def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _M.clear(); _pilha.clear(); random.seed(7); np.random.seed(7)

# ---------- materiais ----------
_M = {}
def _nos(nome):
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree
    p = nt.nodes.get('Principled BSDF') or nt.nodes.new('ShaderNodeBsdfPrincipled')
    s = nt.nodes.get('Material Output') or nt.nodes.new('ShaderNodeOutputMaterial')
    if not s.inputs['Surface'].links: nt.links.new(p.outputs[0], s.inputs['Surface'])
    return m, nt, p, s
def _no(nt, tipo, **k):
    n = nt.nodes.new(tipo)
    for a, v in k.items():
        if a.startswith('_'): n.inputs[a[1:].replace('_', ' ')].default_value = v
        else: setattr(n, a, v)
    return n
def _rampa(nt, fac, cores):
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(cores): e.new(.5)
    for i, (pos, c) in enumerate(cores): e[i].position = pos; e[i].color = lin(c) if isinstance(c, str) else c
    nt.links.new(fac, r.inputs[0]); return r
def _coord(nt, esc=(1, 1, 1), tipo='Object', rot=(0, 0, 0)):
    t = nt.nodes.new('ShaderNodeTexCoord'); m = _no(nt, 'ShaderNodeMapping'); m.inputs['Scale'].default_value = esc; m.inputs['Rotation'].default_value = rot
    nt.links.new(t.outputs[tipo], m.inputs['Vector']); return m.outputs[0]
def _bump(nt, p, alt, forca, dist=.02):
    b = _no(nt, 'ShaderNodeBump', _Strength=forca, _Distance=dist); nt.links.new(alt, b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal']); return b
def _cache(f):
    def g(*a, **k):
        ch = (f.__name__, a, tuple(sorted((x, tuple(y) if isinstance(y, list) else y) for x, y in k.items())))
        if ch not in _M: _M[ch] = f(*a, **k)
        return _M[ch]
    return g

@_cache
def liso(cor=BRANCO, rug=.45, metal=0, coat=0, sss=0, sheen=0, bump=0, esc=20, spec=.5):
    m, nt, p, _ = _nos('liso'); p.inputs['Base Color'].default_value = lin(cor); p.inputs['Roughness'].default_value = rug
    p.inputs['Metallic'].default_value = metal; p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .08
    p.inputs['Specular IOR Level'].default_value = spec
    if sss: p.inputs['Subsurface Weight'].default_value = sss; p.inputs['Subsurface Radius'].default_value = (.6, .4, .3); p.inputs['Subsurface Scale'].default_value = .15
    if sheen: p.inputs['Sheen Weight'].default_value = sheen; p.inputs['Sheen Roughness'].default_value = .4
    if bump: n = _no(nt, 'ShaderNodeTexNoise', _Scale=esc, _Detail=6); nt.links.new(_coord(nt), n.inputs['Vector']); _bump(nt, p, n.outputs[0], bump)
    return m
@_cache
def aco(rug=.24, cor='#C9CDD2', escov=0, eixo='z'):
    m, nt, p, _ = _nos('aco'); p.inputs['Base Color'].default_value = lin(cor); p.inputs['Metallic'].default_value = 1; p.inputs['Roughness'].default_value = rug
    if escov: e = {'z': (90, 90, .8), 'x': (.8, 90, 90), 'r': (2, 2, 160)}[eixo]; n = _no(nt, 'ShaderNodeTexNoise', _Scale=3, _Detail=4); nt.links.new(_coord(nt, e), n.inputs['Vector']); _bump(nt, p, n.outputs[0], escov, .006)
    return m
@_cache
def vidro(cor='#FFFFFF', rug=0, ior=1.45, sombra=.985):
    # vidro/acrílico; para a sombra ele conta como transparente, senão o chão fica preto
    m, nt, p, s = _nos('vidro'); p.inputs['Base Color'].default_value = lin(cor); p.inputs['Roughness'].default_value = rug; p.inputs['IOR'].default_value = ior; p.inputs['Transmission Weight'].default_value = 1
    lp = nt.nodes.new('ShaderNodeLightPath'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); c = lin(cor); t.inputs[0].default_value = (c[0]*sombra, c[1]*sombra, c[2]*sombra, 1); x = nt.nodes.new('ShaderNodeMixShader')
    mx = _no(nt, 'ShaderNodeMath', operation='MAXIMUM'); nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); nt.links.new(lp.outputs['Is Diffuse Ray'], mx.inputs[1]); nt.links.new(mx.outputs[0], x.inputs[0]); nt.links.new(p.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], s.inputs['Surface']); return m
@_cache
def acrilico(cor='#FAFCFE', forca=.5):
    """chapa fina transparente: só reflete, não refrata (o vidro maciço escurece quando há muitas paredes juntas)"""
    m, nt, p, s = _nos('acrilico'); p.inputs['Metallic'].default_value = 1; p.inputs['Base Color'].default_value = (1, 1, 1, 1); p.inputs['Roughness'].default_value = .02
    t = nt.nodes.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = lin(cor); f = nt.nodes.new('ShaderNodeLayerWeight'); f.inputs['Blend'].default_value = .5; x = nt.nodes.new('ShaderNodeMixShader')
    k = _no(nt, 'ShaderNodeMath', operation='POWER'); k.inputs[1].default_value = 4; k2 = _no(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); k2.inputs[1].default_value = forca; k2.inputs[2].default_value = .025; nt.links.new(f.outputs['Facing'], k.inputs[0]); nt.links.new(k.outputs[0], k2.inputs[0])
    nt.links.new(k2.outputs[0], x.inputs[0]); nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(p.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], s.inputs['Surface']); return m
@_cache
def madeira(c1='#E3CDAB', c2='#CFAF85', esc=1.0, eixo='x', rug=.42, bump=.08):
    m, nt, p, _ = _nos('madeira'); e = {'x': (.22*esc, 4*esc, 4*esc), 'y': (4*esc, .22*esc, 4*esc), 'z': (4*esc, 4*esc, .22*esc)}[eixo]; v = _coord(nt, e)
    a = _no(nt, 'ShaderNodeTexNoise', _Scale=1.6, _Detail=9, _Roughness=.66, _Distortion=.8); nt.links.new(v, a.inputs['Vector'])
    f = _no(nt, 'ShaderNodeTexNoise', _Scale=9, _Detail=4, _Roughness=.7); nt.links.new(v, f.inputs['Vector'])
    r = _rampa(nt, a.outputs[0], [(.32, c2), (.5, c1), (.68, c1)]); r2 = _rampa(nt, f.outputs[0], [(.3, '#D3C4B2'), (.62, '#FFFFFF')])
    x = _no(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); x.inputs[0].default_value = .35; nt.links.new(r.outputs[0], x.inputs[6]); nt.links.new(r2.outputs[0], x.inputs[7]); nt.links.new(x.outputs[2], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rug; _bump(nt, p, f.outputs[0], bump, .01); return m
@_cache
def tecido(cor='#EDE8DF', trama=26, forca=.5, sheen=.35, var=.05, rug=.95):
    trama, forca = trama*2.6, forca*.32  # trama fina, sem parecer tela
    m, nt, p, _ = _nos('tecido'); v = _coord(nt); w1 = _no(nt, 'ShaderNodeTexWave', bands_direction='X', _Scale=trama, _Distortion=.6); w2 = _no(nt, 'ShaderNodeTexWave', bands_direction='Z', _Scale=trama, _Distortion=.6)
    nt.links.new(v, w1.inputs['Vector']); nt.links.new(v, w2.inputs['Vector']); s = _no(nt, 'ShaderNodeMath', operation='ADD'); nt.links.new(w1.outputs[1], s.inputs[0]); nt.links.new(w2.outputs[1], s.inputs[1]); _bump(nt, p, s.outputs[0], forca, .012)
    n = _no(nt, 'ShaderNodeTexNoise', _Scale=2.5, _Detail=5); nt.links.new(v, n.inputs['Vector']); c = lin(cor); r = _rampa(nt, n.outputs[0], [(.3, tuple(x*(1-var*2.2) for x in c[:3])+(1,)), (.7, tuple(min(1, x*(1+var)) for x in c[:3])+(1,))]); nt.links.new(r.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rug; p.inputs['Sheen Weight'].default_value = sheen; p.inputs['Sheen Roughness'].default_value = .5; p.inputs['Specular IOR Level'].default_value = .2; return m
@_cache
def graos_mat(cores, rug=.5, coat=0, sss=0):
    m, nt, p, _ = _nos('graos'); g = nt.nodes.new('ShaderNodeNewGeometry'); n = len(cores); r = _rampa(nt, g.outputs['Random Per Island'], [(i/max(1, n-1), c) for i, c in enumerate(cores)]); nt.links.new(r.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rug; p.inputs['Coat Weight'].default_value = coat
    if sss: p.inputs['Subsurface Weight'].default_value = sss; p.inputs['Subsurface Scale'].default_value = .05
    return m

# ---------- peças ----------
_pilha = []
class grupo:
    """with grupo((x,y,z), rz): tudo o que for criado dentro anda junto"""
    def __init__(s, loc=(0, 0, 0), rz=0, esc=1, rx=0, ry=0): s.t = (loc, rz, esc, rx, ry)
    def __enter__(s):
        s.e = bpy.data.objects.new('grupo', None); bpy.context.scene.collection.objects.link(s.e)
        if _pilha: s.e.parent = _pilha[-1]
        _pilha.append(s.e); return s.e
    def __exit__(s, *a):
        _pilha.pop(); (loc, rz, esc, rx, ry) = s.t; s.e.location = loc; s.e.rotation_euler = (rx, ry, rz); s.e.scale = (esc,)*3 if not isinstance(esc, tuple) else esc
def _poe(nome, dados, m, loc=(0, 0, 0), rot=(0, 0, 0)):
    o = bpy.data.objects.new(nome, dados); bpy.context.scene.collection.objects.link(o)
    if m is not None: dados.materials.append(m)
    o.location = loc; o.rotation_euler = rot
    if _pilha: o.parent = _pilha[-1]
    return o
def _alisa(me, ang=40):
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(ang)); return me
def malha(verts, faces, m, loc=(0, 0, 0), rot=(0, 0, 0), ang=40, nome='malha'):
    me = bpy.data.meshes.new(nome); me.from_pydata(verts, [], faces); me.update(); _alisa(me, ang); return _poe(nome, me, m, loc, rot)
def caixa(w, d, h, m, loc=(0, 0, 0), r=.05, seg=4, rot=(0, 0, 0)):
    """caixa apoiada em z=0, centrada em x e y, com cantos arredondados"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, h/2), verts=bm.verts)
    r = min(r, w/2.02, d/2.02, h/2.02)
    if r > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r, segments=seg, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new('caixa'); bm.to_mesh(me); bm.free(); _alisa(me, 35); return _poe('caixa', me, m, loc, rot)
def spline(pts, n=48):
    """curva suave que passa pelos pontos (Catmull-Rom)"""
    P = [np.array(p, float) for p in pts]; P = [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out = []; k = max(2, n//(len(P)-3))
    for i in range(1, len(P)-2):
        for j in range(k):
            t = j/k; a, b, c, d = P[i-1], P[i], P[i+1], P[i+2]; out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    out.append(P[-2]); return [tuple(x) for x in out]
def torno(perfil, m, loc=(0, 0, 0), seg=96, rot=(0, 0, 0), ang=35):
    """gira o perfil [(raio, altura), ...] no eixo z"""
    V, F, aneis = [], [], []
    for r, z in perfil:
        if r < 1e-5: aneis.append([len(V)]); V.append((0, 0, z))
        else: aneis.append(list(range(len(V), len(V)+seg))); V += [(r*math.cos(2*PI*i/seg), r*math.sin(2*PI*i/seg), z) for i in range(seg)]
    for a, b in zip(aneis, aneis[1:]):
        for i in range(seg):
            j = (i+1) % seg
            if len(a) == 1 and len(b) == 1: continue
            F.append((a[0], b[j], b[i]) if len(a) == 1 else (a[i], a[j], b[0]) if len(b) == 1 else (a[i], a[j], b[j], b[i]))
    return malha(V, F, m, loc, rot, ang, 'torno')
def _arred(r, h, b, r2=None):
    r2 = r if r2 is None else r2; b = min(b, h/2.05, r*.98, r2*.98); n = 5
    return [(0, 0)]+[(r-b+b*math.sin(PI/2*i/n), b-b*math.cos(PI/2*i/n)) for i in range(n+1)]+[(r2-b+b*math.cos(PI/2*i/n), h-b+b*math.sin(PI/2*i/n)) for i in range(n+1)]+[(0, h)]
def cil(r, h, m, loc=(0, 0, 0), b=.03, r2=None, seg=72, rot=(0, 0, 0)): return torno(_arred(r, h, b, r2), m, loc, seg, rot)
def pote(r, h, esp, m, loc=(0, 0, 0), b=.08, r2=None, fundo=None, seg=96, rot=(0, 0, 0)):
    """recipiente redondo aberto, com espessura"""
    r2 = r if r2 is None else r2; f = fundo or esp*1.6; n = 6; e = esp/2
    ext = [(0, 0)]+[(r-b+b*math.sin(PI/2*i/n), b-b*math.cos(PI/2*i/n)) for i in range(n+1)]+[(r2, h-e)]
    lab = [(r2-e+e*math.cos(PI*i/6), h-e+e*math.sin(PI*i/6)) for i in range(1, 6)]
    bi = max(.01, b-esp); ri = r-esp; inn = [(r2-esp, h-e)]+[(ri-bi+bi*math.sin(PI/2*(n-i)/n), f+bi-bi*math.cos(PI/2*(n-i)/n)) for i in range(n+1)]+[(0, f)]
    return torno(ext+lab+inn, m, loc, seg, rot)
def tubo(pts, r, m, canto=0, fecha=False, suave=False, loc=(0, 0, 0), rot=(0, 0, 0), res=5):
    if suave: pts = spline(pts, 12*len(pts))
    elif canto:
        P = [Vector(p) for p in pts]; o = [] if fecha else [P[0]]; idx = range(len(P)) if fecha else range(1, len(P)-1)
        for i in idx:
            a, b, c = P[i-1], P[i], P[(i+1) % len(P)]; u, v = (a-b), (c-b); d = min(canto, u.length/2.01, v.length/2.01); e, f = b+u.normalized()*d, b+v.normalized()*d
            o += [e*(1-t)**2+b*2*t*(1-t)+f*t*t for t in [k/8 for k in range(9)]]
        if not fecha: o.append(P[-1])
        pts = [tuple(p) for p in o]
    c = bpy.data.curves.new('tubo', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(pts)-1)
    for q, p in zip(s.points, pts): q.co = (*p, 1)
    s.use_cyclic_u = fecha; s.use_smooth = True; return _poe('tubo', c, m, loc, rot)
def sup(f, nu, nv, m, loc=(0, 0, 0), rot=(0, 0, 0), esp=0, fu=False, ang=60, sub=0):
    """superfície f(u,v)->(x,y,z), u e v de 0 a 1; esp dá espessura; fu fecha em u"""
    V = [f(i/nu, j/nv) for j in range(nv+1) for i in range(nu if fu else nu+1)]; L = nu if fu else nu+1
    F = [(j*L+i, j*L+(i+1) % L, (j+1)*L+(i+1) % L, (j+1)*L+i) for j in range(nv) for i in range(nu)]
    o = malha(V, F, m, loc, rot, ang, 'sup')
    if esp: s = o.modifiers.new('esp', 'SOLIDIFY'); s.thickness = esp; s.offset = 0
    if sub: s = o.modifiers.new('sub', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def esfera(r, m, loc=(0, 0, 0), esc=(1, 1, 1), rot=(0, 0, 0), seg=48):
    o = torno([(r*math.sin(PI*i/24), -r*math.cos(PI*i/24)) for i in range(25)], m, loc, seg, rot); o.scale = esc; return o
def texto(t, tam, m, loc=(0, 0, 0), rot=(PI/2, 0, 0), ext=.004, fonte='Instrument-SemiBold', larg=None, esp=1.0):
    c = bpy.data.curves.new('texto', 'FONT'); c.body = t; c.size = tam; c.extrude = ext; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.space_character = esp; c.font = bpy.data.fonts.load(f'{AQUI}/fontes/{fonte}.ttf', check_existing=True)
    o = _poe('texto', c, m, loc, rot)
    if larg:
        bpy.context.view_layer.update(); w = o.dimensions.x
        if w > larg: c.size = tam*larg/w
    return o
def espalha(base, trans, m, loc=(0, 0, 0), ang=60):
    """repete uma malha simples (verts, faces) em várias posições, como uma peça só"""
    v, f = np.array(base[0], float), base[1]; n = len(v); T = np.array([np.array(t) for t in trans]); V = np.einsum('kij,nj->kni', T[:, :3, :3], v)+T[:, None, :3, 3]; F = [tuple(i+k*n for i in q) for k in range(len(T)) for q in f]
    return malha(V.reshape(-1, 3).tolist(), F, m, loc, ang=ang, nome='graos')
def ico(sub=1):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); v = [tuple(x.co) for x in bm.verts]; f = [tuple(x.index for x in q.verts) for q in bm.faces]; bm.free(); return v, f
def canudo(n=10, oco=0):
    v = [(math.cos(2*PI*i/n), math.sin(2*PI*i/n), z) for z in (-1, 1) for i in range(n)]; f = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]
    if oco: v += [(x*oco, y*oco, z) for x, y, z in v[:2*n]]; f += [(2*n+(i+1) % n, 2*n+i, 3*n+i, 3*n+(i+1) % n) for i in range(n)]+[((i+1) % n, i, 2*n+i, 2*n+(i+1) % n) for i in range(n)]+[(n+i, n+(i+1) % n, 3*n+(i+1) % n, 3*n+i) for i in range(n)]
    else: f += [tuple(range(n))[::-1], tuple(range(n, 2*n))]
    return v, f
def enche(w, d, h, base, esc, m, n, loc=(0, 0, 0), miolo=None, topo=.12, redondo=False, deitado=False):
    """grãos dentro de um pote (w x d x h, ou raio w): só perto da parede e no topo, com um miolo da mesma cor"""
    T = []
    while len(T) < n:
        g = max(esc)*.6  # folga do tamanho do grão
        if redondo:
            a = random.random()*2*PI; R = w-g; q = R*(1-abs(random.gauss(0, .07))) if random.random() < .72 else R*math.sqrt(random.random()); x, y = q*math.cos(a), q*math.sin(a); par = q > R*.75
        else: x, y = random.uniform(-w/2+g, w/2-g), random.uniform(-d/2+g, d/2-g); par = min(w/2-g-abs(x), d/2-g-abs(y)) < .12
        z = random.uniform(g*.6, h) if par else h-abs(random.gauss(0, .09)); z = z+(random.uniform(-topo, topo) if z > h-.1 else 0)
        rot = Euler((random.gauss(PI/2 if deitado else 0, .35) if deitado else random.random()*PI, random.random()*PI, random.random()*2*PI)).to_matrix().to_4x4()
        k = random.uniform(.86, 1.12); T.append(Matrix.Translation((x, y, z)) @ rot @ Matrix.Diagonal((esc[0]*k, esc[1]*k, esc[2]*k, 1)))
    o = espalha(base, T, m, loc)
    if miolo: (cil(w-.1, h-.1, miolo, loc, .02) if redondo else caixa(w-.18-2*max(esc)*.8, d-.18-2*max(esc)*.8, h-.08, miolo, loc, .02))
    return o

# ---------- cena ----------
def fundo(parede='#E9EEF4', piso=None, y=9, larg=60, alt=30, raio=3):
    """ciclorama: piso e parede numa peça só, sem canto; com piso diferente, vira bancada e parede"""
    p = [(-20, 0)]+[(y-raio+raio*math.sin(PI/2*i/16), raio-raio*math.cos(PI/2*i/16)) for i in range(17)]+[(y, alt)]
    V = [(x, a, z) for x in (-larg/2, larg/2) for a, z in p]; n = len(p); F = [(i, n+i, n+i+1, i+1) for i in range(n-1)]
    o = malha(V, F, liso(parede, .85), ang=80, nome='fundo'); o['fixo'] = 1
    if piso: b = caixa(larg, 34, 1, piso, (0, -13, -1), .06); b['fixo'] = 1; o.location.z = -1.2
    else: o.location.z = -7
    return o
def _area(nome, loc, alvo, tam, pot, cor=(1, 1, 1), tam2=None):
    l = bpy.data.lights.new(nome, 'AREA'); l.energy = pot; l.color = cor; l.shape = 'RECTANGLE'; l.size = tam; l.size_y = tam2 or tam; o = bpy.data.objects.new(nome, l); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.visible_camera = False; o.rotation_euler = (Vector(alvo)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def luz(forca=1, amb=.55, cor_amb='#EAF0F7', alvo=(0, 0, 1), lado=-1, contra=True):
    w = bpy.data.worlds.new('mundo'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = lin(cor_amb); b.inputs[1].default_value = amb
    _area('principal', (lado*8, -7, 10), alvo, 7, 1500*forca, (1, .97, .93)); _area('enchimento', (-lado*10, -8, 6), alvo, 9, 420*forca, (.93, .96, 1))
    if contra: _area('recorte', (-lado*6, 4, 11), alvo, 4, 560*forca)
def camera(objs=None, dire=(0, -1, .3), lente=70, ocupa=.86, dof=(5.6, 0), larg=1000, alt=1000, sobe=-.01, alvo=None, quadro=None):
    """enquadra os objetos: eles ocupam a fração 'ocupa' do quadro"""
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = larg, alt; c = bpy.data.cameras.new('cam'); c.lens = lente; c.sensor_width = 36; c.clip_end = 500; o = bpy.data.objects.new('cam', c); s.collection.objects.link(o); s.camera = o
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for q in (objs or [x for x in s.objects if x.type in {'MESH', 'CURVE', 'FONT'} and not x.get('fixo')]):
        e = q.evaluated_get(dg); me = e.to_mesh(); n = len(me.vertices); a = np.empty(n*3, 'f'); me.vertices.foreach_get('co', a); a = a.reshape(-1, 3)[::max(1, n//1500)]; W = np.array(q.matrix_world); P.append(a @ W[:3, :3].T+W[:3, 3]); e.to_mesh_clear()
    P = np.concatenate(P)
    d = Vector(dire).normalized(); ctr = Vector(alvo) if alvo else Vector(((P.min(0)+P.max(0))/2).tolist()); dist = 40
    for _ in range(14):
        o.location = ctr+d*dist; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); bpy.context.view_layer.update(); r = np.array(o.rotation_euler.to_matrix()); L = (P-np.array(o.location)) @ r; f = lente/36*(1 if larg >= alt else alt/larg); qx = .5+f*L[:, 0]/-L[:, 2]; qy = .5+f*(larg/alt)*L[:, 1]/-L[:, 2]
        x0, x1, y0, y1 = qx.min(), qx.max(), qy.min(), qy.max(); prof = dist; fw = 36/lente*prof; fh = fw*alt/larg
        if alt > larg: fh = 36/lente*prof; fw = fh*larg/alt
        r = o.rotation_euler.to_matrix(); ctr = ctr+r @ Vector((float((x0+x1)/2-.5)*fw, float((y0+y1)/2-.5-sobe)*fh, 0)); dist *= float(max(x1-x0, y1-y0))/ocupa
    if quadro:  # (x, y, z, largura): mira nesse ponto e mostra essa largura
        x, y, z, w = quadro; dist = w*lente/36*(larg/alt if larg > alt else 1); o.location = Vector((x, y, z))+d*dist; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    if dof: c.dof.use_dof = True; c.dof.focus_distance = dist-dof[1]; c.dof.aperture_fstop = dof[0]
    return o
def rende(arq, am=96, larg=None, alt=None, expo=0.0, limiar=.015):
    s = bpy.context.scene
    if larg: s.render.resolution_x, s.render.resolution_y = larg, alt
    s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = am; c.use_adaptive_sampling = True; c.adaptive_threshold = limiar; c.use_denoising = True
    try: c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    except Exception as e: print('denoiser', e)
    c.max_bounces = 12; c.diffuse_bounces = 4; c.glossy_bounces = 5; c.transmission_bounces = 12; c.transparent_max_bounces = 24; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.blur_glossy = .5
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'; s.view_settings.exposure = expo; s.render.film_transparent = False
    s.render.image_settings.file_format = 'PNG'; s.render.filepath = arq; t = time.time(); bpy.ops.render.render(write_still=True); print(os.path.basename(arq), f'{time.time()-t:.0f}s', flush=True)

# ---------- cenário padrão da loja ----------
PAREDE = '#E3EAF2'
def bancada(): return madeira()
def pedra(): return liso('#F3F5F7', .28, coat=.3)
def macio(o, forca=.05, tam=.8, sub=2):
    """deixa a peça com cara de tecido: subdivide e ondula de leve"""
    s = o.modifiers.new('sub', 'SUBSURF'); s.levels = s.render_levels = sub; s.subdivision_type = 'SIMPLE'; t = bpy.data.textures.new('nuvem', 'CLOUDS'); t.noise_scale = tam
    d = o.modifiers.new('onda', 'DISPLACE'); d.texture = t; d.strength = forca; d.texture_coords = 'GLOBAL'; d.mid_level = .5; return o
CENAS = {}
def cena(piso='madeira', parede=PAREDE, **cam):
    def deco(f):
        def roda(arq, tam=1000, am=48, limiar=.03, larga=False):
            limpa(); f(); o = {k: v for k, v in cam.items() if k != 'larga'}
            if larga: o.update(cam.get('larga', {}))
            fundo(parede, {'madeira': bancada, 'pedra': pedra}[piso]() if piso else None); luz(contra=bool(piso)); camera(larg=int(tam*1.6) if larga else tam, alt=int(tam*.9) if larga else tam, **o); rende(arq, am, limiar=limiar)
        roda.modulo = f.__module__; CENAS[f.__name__] = roda; return f
    return deco
