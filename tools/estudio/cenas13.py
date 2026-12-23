# Departamento Apple: celulares, computadores, tablets e acessórios, desenhados sem logotipo.
from pecas4 import *
def par(c1, w=1.3, h=2.7, extra=None, fr=True):
    celular_costas((.62,.5,0),.24,-.09,c1,w,h); fr and celular_frente((-.72*w/1.3,-.1,0),-.16,-.08,w,h)
@c4('iphone-18-pro-max', ocupa=.9)
def _(): par('#7A5A4A',1.5,3.1); celular_costas((2.35,1.0,0),.32,-.09,'#20304E',1.5,3.1)
@c4('iphone-18-pro', ocupa=.88)
def _(): par('#1F2A44'); planta((2.3,.9,0),.4,.7,n=14)
@c4('iphone-air', 'pedra', ocupa=.88)
def _():
    celular_costas((.75,.6,0),.3,-.09,'#A9C9E6',1.42,2.95); celular_frente((-.85,-.1,0),-.14,-.08,1.42,2.95)
    with grupo((2.35,.0,0),1.15,rx=0): placa(1.42,2.95,.09,.19,liso('#E8DFC8',.22,coat=.6,metal=.25),(0,0,1.475),b=.03)
@c4('iphone-17', ocupa=.88)
def _(): par('#8FB3A2'); celular_costas((2.05,1.0,0),.34,-.09,'#B7A9D6')
@c4('iphone-17e', ocupa=.88)
def _(): par('#1B1E26',1.25,2.6); livro(1.7,1.2,.22,'#0B7A5B',(1.9,-.55,0),.3); livro(1.5,1.1,.2,'#D9A441',(1.88,-.52,.22),.12)
@c4('iphone-16', ocupa=.88)
def _(): par('#5D7FD1',1.25,2.6); caneca(liso('#F8FAFC',.3,coat=.4),(2.05,-.1,0),.5)
@c4('macbook-air-13-m5', dire=(0,-1,.42), ocupa=.92)
def _(): notebook((0,.2,0),-.28,cor='#A9C0D8'); caneca(liso('#1B2B4D',.3,coat=.4),(2.65,-.5,0),.6)
@c4('macbook-air-15-m5', 'pedra', dire=(0,-1,.42), ocupa=.92)
def _(): notebook((0,.3,0),.26,esc=1.12,cor='#D8CDB8'); caneta((-2.7,-.8,.07),.5); livro(1.3,1.7,.14,'#1B2B4D',(-2.6,.1,0),.3)
@c4('macbook-pro-14-m6', dire=(0,-1,.42), ocupa=.92)
def _(): notebook((-.2,.3,0),-.2,cor='#3A4150'); fone((2.75,.1,0),-.5,.8)
def imac(loc, cor='#5B9BD0'):
    with grupo(loc):
        placa(5.6,3.95,.14,.16,pl('#F8FAFC'),(0,0,3.05),b=.03); placa(5.5,.72,.02,.1,aco(.35,cor),(0,-.075,1.5)); placa(5.3,2.95,.012,.05,liso('#05080F',.1,coat=1),(0,-.078,3.4)); tela(5.1,2.75,-.09,2.02)
        caixa(1.5,1.2,.08,aco(.32,cor),(0,.4,0),.03); caixa(1.3,.1,1.5,aco(.32,cor),(0,.5,.05),.04,rot=(.12,0,0))
@c4('imac-24-m6', 'pedra', dire=(0,-1,.3), ocupa=.93)
def _(): imac((0,.9,0)); teclado((-.75,-1.35,0),0,11,5); mouse((2.75,-1.2,0),0,.62,'#F8FAFC')
@c4('mac-mini-m6', dire=(0,-1,.42), ocupa=.92)
def _():
    monitor((-.4,1.5,2.4),0,5.0,2.9); caixa(1.9,1.2,.08,liso('#111827',.45),(-.4,1.7,0),.03); caixa(.3,.2,1.6,liso('#111827',.45),(-.4,1.85,.05),.05)
    with grupo((2.45,-.5,0),-.22): caixa(1.75,1.75,.68,aco(.42,'#D3D9E1'),(0,0,.04),.24,9); cil(.7,.05,liso('#1F2937',.6)); [placa(.18,.065,.012,.03,liso('#0B0E15',.5),(x,-.88,.34)) for x in (-.5,-.2)]; disco(.045,.012,brilho('#F8FAFC',3),(.62,-.876,.34),(PI/2,0,0),.003)
    teclado((-1.55,-1.0,0),.0,10,4)
@c4('ipad-11-a16', ocupa=.88)
def _(): tablet((0,.4,0),-.14,-.2,3.6,2.6); caixa(2.0,.5,.14,madeira('#D8B083','#BE9263',.8),(.05,.1,0),.04,rot=(0,0,-.14)); caneta((.1,-.95,.07),1.35)
@c4('ipad-air-m4', 'pedra', ocupa=.9)
def _(): tablet((.75,1.0,0),-.16,-.2,3.9,2.9,cor='#A9C0D8'); tablet((-1.05,-.1,0),.16,-.22,3.0,2.2,True,'#C9BFE0'); caneta((1.7,-.55,.07),1.2)
@c4('ipad-mini-a20-pro', ocupa=.88)
def _(): tablet((-.4,.3,0),-.14,-.2,1.9,2.75,True,'#B9A7D8'); livro(1.7,1.25,.24,'#1E2F52',(1.55,.1,0),.25); livro(1.5,1.1,.2,'#D9A441',(1.52,.12,.24),.1); caneca(liso('#F8FAFC',.3,coat=.4),(1.5,.15,.44),.5,.36,.75)
@c4('airpods-pro-3', 'pedra', dire=(0,-1,.42), ocupa=.86)
def _(): estojo_fone((-.35,.4,0),-.14,1.1,'#F8FAFC'); tws((1.75,-.2,.2),(-PI/2,0,.5),.95,'#F8FAFC'); tws((.55,-1.75,.2),(-PI/2,0,-.7),.95,'#F8FAFC')
def relogio(loc, rz, cx, pulso):
    with grupo(loc, rz):
        m=liso(pulso,.55); sup(lambda u,v:((v-.5)*.82*(1-.12*math.sin(PI*u)),1.05*math.sin(2*PI*u)-.0,1.2-1.12*math.cos(2*PI*u)),72,6,m,fu=True,esp=.1)
        with grupo((0,-.98,1.45),rx=-.18):
            placa(1.12,1.32,.34,.34,aco(.22,cx),(0,0,0),b=.09); placa(1.0,1.2,.05,.29,liso('#05080F',.06,coat=1),(0,-.17,0),b=.02); disco(.1,.1,aco(.25,cx),(.55,0,.22),(0,PI/2,0)); caixa(.05,.12,.34,aco(.25,cx),(.565,0,-.38),.02)
            for r,c,f in ((.42,'#F43F5E',1.75),(.33,'#34D399',1.4),(.24,'#38BDF8',1.1)): aro(r,.036,brilho(c,1.4),(0,-.2,-.02),(PI/2,0,0),ini=PI/2-f*PI,fim=PI/2)
@c4('apple-watch-series-12', ocupa=.84)
def _(): relogio((-.75,.1,0),-.28,'#2B2F38','#1B2B4D'); relogio((1.15,.7,0),.3,'#D9C7B0','#EFE6DA')
@c4('carregador-magsafe', dire=(0,-1,.55), ocupa=.88)
def _():
    with grupo((-.55,.35,.0),.18,rx=0): placa(1.4,2.9,.13,.2,liso('#5D7FD1',.22,coat=.6,metal=.25),(0,0,.08),deita,b=.04); placa(.44,1.16,.06,.2,liso('#1F2937',.25,coat=.5),(-.36,.8,.16),deita,b=.015); [disco(.12,.04,liso('#0A1430',.05,coat=1),(-.36,.8+k*.35,.18),b=.01) for k in (-1,0,1)]; disco(.56,.1,aco(.3,'#D3D9E1'),(.05,-.25,.145)); disco(.5,.03,liso('#F8FAFC',.45),(.05,-.25,.235),b=.01)
    cabo_usb([(-.45,-.45,.2),(-.3,-1.2,.1),(.4,-1.7,.06),(1.3,-1.3,.06),(1.3,-.5,.06),(1.55,.1,.3)]); fonte((1.6,.75,0),-.3)
@c4('capinha-magsafe-iphone', 'pedra', ocupa=.88)
def _(): capinha((-1.55,.1,0),-.2,-.1,'#1B2B4D'); capinha((0,.45,0),0,-.1,'#0B7A5B'); capinha((1.55,.1,0),.2,-.1,'#E08A6B')
@c4('pelicula-iphone', ocupa=.86)
def _():
    celular_frente((.45,.65,0),.12,-.1,1.4,2.9)
    with grupo((-.65,-.35,0),-.2,rx=-.12): placa(1.34,2.82,.035,.19,vidro('#EAF6FD',.0,1.12),(0,0,1.42),b=.008); tubo([(x*.998,0,z+1.42) for x,z in redondo(1.36,2.84,.2)],.014,liso('#BFE6F7',.15,coat=1),fecha=True)
    with grupo((1.75,-.35,0),-.2): caixa(1.0,.75,.12,tecido('#1E63B0'),(0,0,0),.05); caixa(1.0,.75,.12,tecido('#38BDF8'),(.05,.02,.12),.05,rot=(0,0,.15))
@c4('cabo-usb-c-apple', dire=(0,-1,.7), ocupa=.86)
def _():
    for i in range(4): aro(.98+.02*(i%2),.062,liso('#F8FAFC',.7,bump=.4,esc=60),(-.35+.02*i,.25,.07+i*.115),n=90)
    cabo_usb([(.63,.25,.42),(.8,-.4,.2),(.55,-1.05,.09),(.15,-1.3,.09)]); ponta_usb((.05,-1.95,0),-.15); cabo_usb([(-1.32,.3,.42),(-1.65,-.3,.2),(-1.4,-.9,.09)]); ponta_usb((-1.2,-1.45,0),.35); fonte((1.55,.55,0),-.35)
