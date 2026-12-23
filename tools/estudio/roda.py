# Renderiza as cenas. Uso: python roda.py <módulo> <ids|todos> <tamanho> <amostras> <pasta> [limiar] [larga]
#   python roda.py <módulo> lista        mostra os nomes das cenas do módulo
#   exemplo: python roda.py cenas1 potes,panelas 1000 48 img .035
#   "larga" gera a versão panorâmica (16:9, 1,6 vez a largura pedida); limiar menor = menos ruído e mais demora
import sys, os, importlib, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import estudio
arg = [a for a in sys.argv[1:] if a != 'larga']; larga = 'larga' in sys.argv
modulos, ids = arg[0], arg[1]; tam, amostras, pasta = (0, 0, '') if ids == 'lista' else (int(arg[2]), int(arg[3]), os.path.abspath(arg[4]))
limiar = float(arg[5]) if len(arg) > 5 else .05
for m in modulos.split(','): importlib.import_module(m)
todos = [n for n, f in estudio.CENAS.items() if getattr(f, 'modulo', f.__module__) in modulos.split(',')]   # um módulo pode importar outro
if ids == 'lista': print('\n'.join(todos)); sys.exit()
os.makedirs(pasta, exist_ok=True); falhou = False
for n in (todos if ids == 'todos' else ids.split(',')):
    try: estudio.CENAS[n](os.path.join(pasta, n+'.png'), tam, amostras, limiar, *([True] if larga else []))
    except Exception: falhou = True; print('ERRO', n); traceback.print_exc(limit=3)
sys.exit(falhou)
