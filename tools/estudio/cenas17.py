# Achados do robô de tendências: ventilador de teto, robô aspirador e mini processador. Genéricos, sem marca.
from pecas4 import *
@c4('ventilador-de-teto', None, '#E6EBF1', dire=(-.25,-1,-.42), ocupa=.9, dof=None)
def _():
    b=pl('#F8FAFC',.3); w=madeira('#C89B6A','#A87848',.9,'x',.38)
    teto=caixa(40,40,.2,liso('#F7F9FB',.9),(0,0,2.9),0); teto['fixo']=1; teto.visible_shadow=False; teto.visible_diffuse=False
    torno([(0,2.9),(.62,2.9),(.6,2.72),(.42,2.5),(.2,2.42),(0,2.42)],b); cil(.09,1.6,b,(0,0,.95))
    torno([(0,1.12),(.3,1.1),(.8,.95),(.95,.72),(.95,.38),(.82,.2),(0,.2)],b); torno([(.955,.6),(.972,.59),(.972,.51),(.955,.5)],aco(.25))
    for k in range(3):
        with grupo((0,0,.42),k*2*PI/3+.5):
            caixa(1.0,.34,.07,aco(.28),(1.25,0,-.02),.03)
            with grupo((0,0,0),rx=.2):
                P=[(1.5,-.3),(2.2,-.46),(4.3,-.52),(4.75,-.4),(4.88,0),(4.75,.4),(4.3,.52),(2.2,.46),(1.5,.3)]; Q=spline(P+[P[0]],72)[:-1]
                n=len(Q); malha([(x,y,z) for z in (-.04,.04) for x,y in Q],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],w,ang=30)
    torno([(.78,.22),(.78,.1),(.7,.08),(0,.08)],aco(.25)); torno([(.7,.1),(.68,-.12),(.52,-.34),(.28,-.46),(0,-.5)],brilho('#FFF3DC',1.15))
@c4('robo-aspirador', dire=(-.2,-1,.62), ocupa=.88)
def _():
    m=pl('#F4F6F9',.28); e=liso('#1A2030',.3,coat=.6); R=1.75
    torno([(0,.1),(R-.12,.1),(R,.2),(R,.62),(R-.03,.72),(R-.12,.8),(R-.3,.83),(0,.83)],m); torno([(R+.004,.22),(R+.03,.24),(R+.03,.5),(R+.004,.52)],e)
    torno([(R-.42,.832),(R-.4,.845),(R-.36,.845),(R-.34,.832)],aco(.25)); [cil(.2,.12,liso('#15181F',.8),(s*1.15,0,.1),rot=(0,PI/2,0)) for s in (-1,1)]
    torno([(.52,.8),(.52,1.08),(.48,1.14),(0,1.14)],e,(0,.55,0)); torno([(.38,1.141),(.37,1.15),(0,1.15)],m,(0,.55,0))
    disco(.15,.03,'#E8ECF1',(0,-.85,.83)); aro(.055,.011,liso('#5B6B82',.5),(0,-.85,.866)); caixa(.02,.02,.012,liso('#5B6B82',.5),(0,-.79,.862),.004)
    with grupo((1.25,-1.2,.05),.3):   # escovinha lateral
        cil(.12,.08,e,(0,0,.0))
        for k in range(3):
            a=k*2*PI/3; [tubo([(.08*math.cos(a+d),.08*math.sin(a+d),.04),(.62*math.cos(a+d*1.6),.62*math.sin(a+d*1.6),.0)],.012,liso('#2B3342',.7)) for d in np.linspace(-.12,.12,6)]
    with grupo((-.2,3.0,0)): caixa(1.9,.55,1.35,m,(0,0,0),.16,6); caixa(1.0,.05,.3,e,(0,-.27,.2),.02); [caixa(.18,.05,.06,aco(.2),(x,-.3,.32),.02) for x in (-.25,.25)]
    r=random.Random(4); [caixa(.09,.07,.05,liso(c,.9),(-2.5+r.uniform(-.5,.4),-1.25+r.uniform(-.4,.4),0),.02,rot=(0,0,r.random()*3)) for c in ('#B98A4E','#D2A567','#9C6E38')*4]
@c4('mini-processador-de-alimentos', 'pedra', dire=(-.12,-1,.36), ocupa=.88)
def _():
    m=pl('#F4F6F9',.28); e=liso('#1A2030',.35,coat=.4)
    with grupo((-.3,.5,0)):
        torno([(0,0),(1.02,0),(1.1,.06),(1.12,.14),(1.0,.3),(.96,.32),(0,.32)],e)
        parede=torno([(0,.34),(.9,.34),(.98,.42),(1.08,1.62),(1.03,1.62),(.93,.46),(.86,.4),(0,.4)],acrilico('#F4FAFC',.6))
        r=random.Random(3); alt=lambda q: .5+.1*(q/.9)**2+.03*math.sin(q*9)   # cebola, tomate e salsa já picados, assentados no fundo
        torno([(0,.42),(.88,.42),(.93,.56),(.95,.8),(.5,.84),(0,.84)],liso('#D9A78A',.7))
        for cor,n in (('#F6EFE0',900),('#D9493A',620),('#5E9E3A',380)):
            T=[]
            for _i in range(n):
                a=r.random()*2*PI; z=.46+r.random()*.42; q=.9+.07*(z-.42)/.4 if r.random()<.6 else .93*r.random()**.5
                if q<.88: z=.84+alt(q)*.1+r.random()*.05
                T.append(Matrix.Translation((q*math.cos(a),q*math.sin(a),z)) @ Euler((r.random()*3,r.random()*3,r.random()*3)).to_matrix().to_4x4() @ Matrix.Diagonal((.05*r.uniform(.7,1.3),.04,.028,1)))
            espalha(ico(1),T,liso(cor,.4,coat=.3),ang=20)
        cil(.09,1.15,liso('#E8ECF1',.4),(0,0,.42)); 
        for z,a0 in ((1.02,.4),(1.3,1.7)): [extruda([(.08,-.06),(.45,-.15),(.82,.06),(.8,.1),(.4,.05),(.08,.07)],.02,aco(.15),(0,0,z),(0,0,a0+k*PI),b=.004) for k in (0,1)]
        torno([(0,1.6),(1.1,1.6),(1.12,1.63),(1.12,1.72),(1.08,1.76),(.95,1.8),(.86,1.9),(.8,2.6),(.72,2.78),(.5,2.86),(0,2.88)],m); torno([(.822,2.1),(.835,2.12),(.826,2.22),(.815,2.24)],aco(.25))
        disco(.3,.07,e,(0,0,2.87),b=.03)
    tomate((1.45,.1,0),.36); tomate((2.0,.75,0),.33)
    for x,y,rz in ((1.35,-.85,.3),(1.85,-.6,1.4),(1.0,-1.25,2.2)): esfera(.2,liso('#F6F1E6',.5,sss=.1),(x,y,.15),(1.25,.75,.72),(0,0,rz))
    [folha(liso('#3F8A3A',.5),(-1.75+dx,-.55+dy,.06),(0,0,a),L=.8,W=.36) for dx,dy,a in ((0,0,.3),(.2,.25,1.2),(-.1,.3,2.3),(.35,-.1,-.5))]
