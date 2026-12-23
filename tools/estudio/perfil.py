# Foto de perfil do Instagram: o símbolo da Encaixe em relevo, no azul da marca. O Instagram corta em círculo, por isso o símbolo fica no miolo.
# Uso: python perfil.py <saida.png> [tamanho] [amostras]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas2 import *
from estudio import _area
def bloco(fora, rf, alto, m, dentro=0, rd=0, b=.05):
    """quadrado de cantos redondos com as quinas suaves; com 'dentro', vira um aro"""
    cu = bpy.data.curves.new('bloco','CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = alto/2-b; cu.bevel_depth = b; cu.bevel_resolution = 5; cu.offset = -b
    for P in [redondo(fora,fora,rf,16)]+([redondo(dentro,dentro,rd,16)[::-1]] if dentro else []):
        s = cu.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u = True
        for q,(x,y) in zip(s.points,P): q.co = (x,y,0,1)
    o = bpy.data.objects.new('bloco',cu); bpy.context.scene.collection.objects.link(o); o.data.materials.append(m); o.location = (0,0,alto/2); return o
def perfil(arq, tam=1080, am=96):
    limpa(); bpy.context.scene.world = w = bpy.data.worlds.new('mundo'); w.use_nodes = True; q = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); q.inputs[0].default_value = lin('#C9D8EA'); q.inputs[1].default_value = .42
    caixa(60,60,1,liso('#1C2438',.8,spec=.15),(0,0,-1),0); branco = liso('#FFFFFF',.5,coat=.15); verde = liso('#0FB981',.36,coat=.4)
    bloco(4.1,1.13,.6,branco,2.86,.56); bloco(1.46,.28,.8,verde,b=.08)
    _area('principal',(-6,7,14),(0,0,0),6,2300,(1,.99,.97)); _area('enche',(8,-6,12),(0,0,0),10,620,(.92,.96,1))
    c = bpy.data.cameras.new('cam'); c.type = 'ORTHO'; c.ortho_scale = 4.1/.58; o = bpy.data.objects.new('cam',c); bpy.context.scene.collection.objects.link(o); o.location = (0,0,20); bpy.context.scene.camera = o
    rende(os.path.abspath(arq),am,tam,tam,limiar=.015)
if __name__ == '__main__': perfil(sys.argv[1],int(sys.argv[2]) if len(sys.argv) > 2 else 1080,int(sys.argv[3]) if len(sys.argv) > 3 else 96)
