#!/bin/bash
# Gera todas as imagens da loja em qualidade final (cerca de uma hora em 4 núcleos).
# Uso: tools/estudio/gerar.sh <python-com-bpy> <pasta-de-saida>
set -e
P=${1:?informe o Python que tem o pacote bpy}; S=${2:?informe a pasta de saída}; D=$(cd "$(dirname "$0")" && pwd)
"$P" "$D/roda.py" cenas4 banner,banner_cel 1000 56 "$S/produtos" .035
for c in cenas1 cenas2 cenas3; do "$P" "$D/roda.py" $c todos 1000 48 "$S/produtos" .035; done
"$P" "$D/roda.py" cenas1 potes,geladeira,torneira 1000 40 "$S/largas" .04 larga
"$P" "$D/roda.py" cenas2 colmeia,cabides,copo,lencois 1000 40 "$S/largas" .04 larga
"$P" "$D/roda.py" cenas3 prateleira,cesto,mesa 1000 40 "$S/largas" .04 larga
python3 "$D/../site/imagens.py" "$S/produtos" "$S/largas"
