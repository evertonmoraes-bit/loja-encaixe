# Prepara as imagens do site: lê os originais (PNG ou JPG) e grava WebP nos tamanhos usados pelas páginas.
# Uso: python3 tools/site/imagens.py <pasta-dos-produtos> [pasta-das-panoramicas]
#   produtos: <id>.png quadrado  -> img/produtos/<id>-{320,640,1000}.webp
#   panorâmicas: <id>.png 16:9   -> img/larga/<id>-{800,1600}.webp
#   na pasta dos produtos, banner.png e banner_cel.png viram as imagens do banner principal
# Para trocar a imagem de um produto, coloque a foto nova (quadrada, própria ou com licença) com o nome do id e rode de novo.
import os, sys
from PIL import Image
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def grava(im, destino, tams, q=82):
    os.makedirs(os.path.dirname(os.path.join(RAIZ, destino)), exist_ok=True); peso = 0
    for t in tams:
        a = round(im.height * t / im.width); f = os.path.join(RAIZ, f'{destino}-{t}.webp')
        (im if im.width == t else im.resize((t, a), Image.LANCZOS)).save(f, 'WEBP', quality=q, method=6); peso += os.path.getsize(f)
    return peso
def pasta(p, destino, tams, razao):
    n = peso = 0
    for arq in sorted(os.listdir(p)):
        nome, ext = os.path.splitext(arq)
        if ext.lower() not in ('.png', '.jpg', '.jpeg', '.webp'): continue
        im = Image.open(os.path.join(p, arq)).convert('RGB')
        if nome == 'banner': peso += grava(im, 'img/banner/estante', (1200, 1600, 2400), 80); continue
        if nome == 'banner_cel': peso += grava(im, 'img/banner/celular', (720, 1080), 80); continue
        if abs(im.width / im.height - razao) > .02: raise SystemExit(f'{arq}: proporção {im.width}x{im.height}, esperado {razao:.2f}')
        peso += grava(im, f'{destino}/{nome}', tams); n += 1
    print(f'{destino}: {n} imagens, {peso // 1024} KB no total')
if len(sys.argv) < 2: raise SystemExit(__doc__ or 'Uso: python3 tools/site/imagens.py <pasta-dos-produtos> [pasta-das-panoramicas]')
pasta(sys.argv[1], 'img/produtos', (320, 640, 1000), 1)
if len(sys.argv) > 2: pasta(sys.argv[2], 'img/larga', (800, 1600), 16 / 9)
