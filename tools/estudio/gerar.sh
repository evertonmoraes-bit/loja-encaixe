#!/bin/bash
# Gera as imagens da loja em qualidade final. O que já existe na pasta é pulado: se parar no meio, é só rodar de novo.
# Uso: tools/estudio/gerar.sh <python-com-bpy> <pasta-de-saida>
# Leva perto de cinco horas em 4 núcleos. Para refazer uma imagem, apague o PNG dela e rode de novo.
P=${1:?informe o Python que tem o pacote bpy}; S=${2:?informe a pasta de saída}; D=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$S/produtos" "$S/largas"; S=$(cd "$S" && pwd); FALHAS=0

um() {   # um <subpasta> <módulo> <cena> <amostras> <limiar> [larga]
  [ -f "$S/$1/$3.png" ] && return
  if "$P" "$D/roda.py" "$2" "$3" 1000 "$4" "$S/$1/fazendo" "$5" $6 > "$S/$1/ultimo.log" 2>&1 && mv "$S/$1/fazendo/$3.png" "$S/$1/"; then echo "$3 ok"
  else echo "$3 FALHOU"; tail -5 "$S/$1/ultimo.log"; FALHAS=1; fi
}

for i in banner banner_cel; do um produtos cenas4 $i 56 .035; done
for c in cenas1 cenas2 cenas3 cenas5 cenas6 cenas7 cenas8 cenas9 cenas10 cenas11 cenas13 cenas14 cenas15 cenas16 cenas17; do for i in $("$P" "$D/roda.py" $c lista); do um produtos $c "$i" 48 .035; done; done
um produtos cenas12 padrao 48 .035
for i in potes geladeira torneira; do um largas cenas1 $i 40 .04 larga; done
for i in colmeia cabides copo lencois; do um largas cenas2 $i 40 .04 larga; done
for i in prateleira cesto mesa; do um largas cenas3 $i 40 .04 larga; done
for i in b-mais-vendidos b-achadinhos b-tendencias b-ofertas b-comparar; do um largas cenas12 $i 48 .035 larga; done

[ $FALHAS = 0 ] && python3 "$D/../site/imagens.py" "$S/produtos" "$S/largas"
