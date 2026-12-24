def vazio(pai=None,loc=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new('e',None); COL.objects.link(o); o.parent=pai; o.location=loc; o.rotation_euler=rot; return o
def disco(d,h,m,pai,x,y,z,b=.03,seg=4): return laje(d,d,h,d/2-.0005,m,pai,(x,y,z),b=b,seg=seg)
def lente(pai,x,y,z,D,aro,alt=.11):
    """anel metálico, vidro preto e o miolo da objetiva"""
    disco(D,alt,aro,pai,x,y,z,b=.045,seg=6); t=z+alt
    disco(D-.2,.02,M['vidro'],pai,x,y,t-.012,b=.004,seg=2)
    for d,m in((D*.66,'anel1'),(D*.56,'preto'),(D*.44,'anel2'),(D*.38,'miolo'),(D*.17,'pupila')): disco(d,.003,M[m],pai,x,y,t+.0065+.0012*(1-d/D),b=.001,seg=1)
def flash(pai,x,y,z,d=.62): disco(d,.02,M['flashb'],pai,x,y,z-.012,b=.004,seg=2); disco(d*.78,.012,M['flash'],pai,x,y,z,b=.004,seg=2)
def mic(pai,x,y,z): disco(.12,.004,M['preto'],pai,x,y,z,b=.001,seg=1)
M={}
def mats():
    M.update(vidro=mat('v','#030304',0,.04,coat=1),anel1=mat('a1','#3a3c43',.7,.25),anel2=mat('a2','#4a4d57',.8,.22),preto=mat('p','#050506',0,.5),miolo=mat('mi','#0b1230',.6,.12,coat=1),pupila=mat('pu','#3a4f8f',.7,.1,coat=1),flash=mat('fl','#fff3d6',0,.35,coat=1),flashb=mat('fb','#d9d6cf',0,.3,coat=1),borda=mat('bo','#010102',0,.05,coat=1),branco=mat('br','#f4f4f5',0,.4))
def tela(face,w,h,r,cores,seed,z,hora=True,ilha=(2.04,.6,.24),notch=None,forca=.85):
    img=papel(cores,seed,1000,int(1000*h/w)); me=bpy.data.meshes.new('tela'); P=cantos(w,h,r); me.from_pydata([(a,b,0) for a,b in P],[],[list(range(len(P)))]); uv=me.uv_layers.new()
    for l in me.loops: a,b=P[l.vertex_index]; uv.data[l.index].uv=(a/w+.5,b/h+.5)
    me.materials.append(mat('tela','#000000',0,.05,img=img,forca=forca)); obj('tela',me,face,Matrix.Translation((0,0,z)))
    if ilha: laje(ilha[0],ilha[1],.004,ilha[1]/2-.001,M['borda'],face,(0,h/2-ilha[2]-ilha[1]/2,z+.001),b=.001,seg=1)
    if notch: (laje(notch[0],notch[1],.004,.2,M['borda'],face,(0,h/2-notch[1]/2,z+.001),b=.001,seg=1),laje(notch[0],.3,.004,.02,M['borda'],face,(0,h/2-.13,z+.001),b=.001,seg=1))
    if hora:
        br=mat('luz','#ffffff',0,.5); p=next(n for n in br.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value=(1,1,1,1); p.inputs['Emission Strength'].default_value=.95
        letra('9:41',1.75*w/6.5,br,face,0,h*.5-2.75*w/6.5,z+.006); letra('quarta-feira, 9 de setembro',.36*w/6.5,br,face,0,h*.5-1.5*w/6.5,z+.006)
        laje(w*.35,.075,.004,.037,br,face,(0,-h/2+.2,z+.002),b=.001,seg=1)
PAPEL={'b':('#081a4a','#1d4fb8','#4f9be8','#b7dcf8','#f2f8ff'),'l':('#2a1f52','#6b56a8','#a996d6','#ddd0f0','#fbf7ff'),'r':('#26070f','#6d1b30','#b8495a','#eeb09e','#fff0e4'),'c':('#12161f','#39465c','#7f93ad','#c9d5e2','#f6f9fc'),'p':('#4a2530','#a8606c','#e2a5a2','#f6dcd3','#fff8f3'),'a':('#0c2c45','#2e7ca8','#83c2dd','#d3ebf4','#fbfeff')}
def fone(tipo,W,H,T,cor,metal,papelp,pai,traseira=None,seed=5,capa=None):
    """traseira virada para +z, topo em +y"""
    pro=tipo=='pro'; r=1.28 if pro else 1.2; bv=.24 if pro else (.27 if tipo=='air' else .11); al=mat('m',metal,.85,.3 if tipo!='air' else .14); g=traseira or mat('g',cor,0 if not pro else .55,.36 if not pro else .38,coat=.12 if not pro else 0)
    laje(W,H,T,r,al,pai,b=bv,seg=8); q=bv*.8+.01
    face=vazio(pai,(0,0,0),(0,PI,0)); laje(W-.13,H-.13,.05,r-.065,M['borda'],face,(0,0,-.03),b=.03,seg=5)
    bz=.17 if pro else (.2 if tipo!='e' else .27); tw,th=W-2*bz,H-2*bz; tela(face,tw,th,r-bz+.02,PAPEL[papelp],seed,.0225,ilha=None if tipo=='e' else ((1.42,.56,.26) if pro else (2.04,.6,.24)),notch=(2.62,.5) if tipo=='e' else None)
    X,Y=-W/2,H/2; z=T
    if pro:
        laje(W-.95,H-5.6,.02,.75,mat('jan',cor,.1,.33,coat=.2),pai,(0,-H/2+(H-5.6)/2+.48,T-.012),b=.006,seg=2)
        ph=4.05; laje(W-.36,ph,.24,1.2,al,pai,(0,Y-.18-ph/2,T-.02),b=.13,seg=8); t=T+.22; yc=Y-.18-ph/2; D=1.62
        for lx,ly in((1.18,.93),(1.18,-.93),(2.86,0)): lente(pai,X+.05+lx,yc+ly,t,D,al)
        rx=W/2-1.0; flash(pai,rx,yc+.98,t+.008); mic(pai,rx,yc,t); disco(.6,.012,M['vidro'],pai,rx,yc-.98,t-.004,b=.003,seg=2)
    else:
        laje(W-.16,H-.16,.05,r-.08,g,pai,(0,0,T-.03),b=.045,seg=6); z=T+.02
        mod=mat('mod',cor,0,.22,coat=.5)
        if tipo=='air':
            ph=2.35; laje(W-.42,ph,.33,ph/2-.01,mod,pai,(0,Y-.24-ph/2,T-.03),b=.17,seg=10); t=T+.3; yc=Y-.24-ph/2; lente(pai,X+.21+ph/2,yc,t,1.78,al,.1); flash(pai,W/2-.21-ph/2,yc,t+.008); mic(pai,W/2-.21-ph/2-.85,yc,t)
        elif tipo=='e':
            lente(pai,X+1.42,Y-1.42,z-.01,1.62,al,.15); flash(pai,X+2.95,Y-1.42,z+.006); mic(pai,X+2.95,Y-2.05,z)
        else:
            pw,ph=2.02,3.92; x0,y0=X+.42+pw/2,Y-.42-ph/2; laje(pw,ph,.17,pw/2-.01,mod,pai,(x0,y0,T-.02),b=.07,seg=7); t=T+.15
            for s in(1,-1): lente(pai,x0,y0+s*.95,t,1.66,al,.11)
            flash(pai,x0+1.72,y0,z+.006); mic(pai,x0+1.72,y0-.68,z)
    # botões, vistos de trás: lado esquerdo = energia e controle da câmera
    def bot(lado,y,L,e=.05): 
        o=vazio(pai,(lado*(W/2-.012),y,T/2),(0,lado*PI/2,0)); laje(.3 if T>.6 else .24,L,e,.12,al,o,b=.03,seg=4)
    bot(-1,Y-4.7,1.75); bot(1,Y-3.0,.75); bot(1,Y-4.55,1.15); bot(1,Y-6.0,1.15)
    if tipo!='e': o=vazio(pai,(-(W/2-.004),Y-9.4,T/2),(0,-PI/2,0)); laje(.26,1.35,.008,.12,al,o,b=.003,seg=2)
def dupla(tipo,W,H,T,cor,metal,papelp,seed=5):
    a=vazio(None,(-3.0*W/7.2,-1.2,0),(PI/2,0,math.radians(13))); fone(tipo,W,H,T,cor,metal,papelp,a,seed=seed)
    b=vazio(None,(3.35*W/7.2,2.2,0),(PI/2,0,PI-math.radians(9))); fone(tipo,W,H,T,cor,metal,papelp,b,seed=seed)
    for o in(a,b): o.location.z=H/2
    a.location.y-=0
