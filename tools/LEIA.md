# Posts do Instagram

O conteúdo dos posts de @loja.encaixe (textos, ordem e datas) fica em `posts.js`. Três geradores leem esse arquivo:

- `carrossel.js` gera as imagens dos carrosséis (1080x1350), um carrossel por guia.
- `reels.js` gera os vídeos verticais para Reels (1080x1920, 14 s, sem som). Todo vídeo termina pedindo para seguir o perfil.
- `destaques.js` gera as capas dos destaques do perfil.
- `og.js` gera a imagem que aparece quando o link de um guia é compartilhado (pasta `og/`, que faz parte do site).
- `kit.js` monta a página do kit: calendário, arquivos para salvar e legendas para copiar. Também grava `legendas.txt`.

Os posts usam as ilustrações 3D em alta resolução. Com o servidor de `tools/3d` ligado (veja "Ilustrações 3D"):

```
cd tools/3d
node render.js "" 1600 1200 0.84 ../../posts/_img
node render.js colmeia,escorredor,geladeira,potes,cabides,cesto,gelo 1840 1220 0.86 ../../posts/_img capa-
node render.js vacuo,portasapatos,prateleira,dispenser 1600 1200 0.88 ../../posts/_img "" "quadrado&suave=48"
cp ../../posts/_img/prateleira.png ../../posts/_img/capa-prateleira.png
cd ../..
node tools/carrossel.js posts/_img posts
node tools/reels.js posts/_img posts
node tools/destaques.js posts
node tools/kit.js posts posts/kit
node tools/og.js posts/_img
```

Precisa de Node com Playwright, `ffmpeg` e ImageMagick. A pasta `posts/` não entra no repositório. Os geradores param com erro se um texto não couber no slide ou sair da área segura do Reel.

Para um post novo, acrescente o item em `CARROSSEIS` ou `REELS` e a data em `CALENDARIO`, tudo em `posts.js`. Cada legenda leva no máximo 5 hashtags e o aviso de link de afiliado.

# Fotos dos produtos

A vitrine mostra a ilustração de cada produto. Para trocar por uma foto:

1. Coloque a imagem na pasta `fotos/`, de preferência quadrada e em JPG ou WebP.
2. Registre em `fotos.json`, usando o id do produto que está na lista PRODUTOS de `index.html`:

```json
{
  "potes": {"src": "fotos/potes.jpg", "nota": "Imagem ilustrativa"}
}
```

`nota` é opcional e aparece como etiqueta sobre a foto. Use só fotos próprias ou com licença de uso; não copie imagens de lojas. Produto sem registro, ou com foto que não carrega, continua com a ilustração.

# Ilustrações 3D

Os produtos sem foto real usam uma ilustração 3D gerada por `tools/3d/cena.html` (modelos em Three.js) e `tools/3d/render.js`.

```
cd tools/3d && npm i three@0.160.0
python3 -m http.server 8766 --bind 127.0.0.1 &
mkdir -p out && node render.js      # gera out/<id>.jpg para cada modelo de MODELOS
```

`node render.js <ids> <largura> <altura> <fit> <pasta> <prefixo>` muda o tamanho e o destino. Com `fit` (por exemplo `0.84`), o objeto é centralizado, ocupa essa fração do quadro e sai em PNG; é o que os posts usam.

As cenas de sacos a vácuo, sapateira de porta, prateleira adesiva e dispenser usam luz suave (`suave=48`, cerca de um minuto por imagem). Na vitrine elas são os mesmos PNG dos posts, reduzidos:

```
convert posts/_img/vacuo.png -resize 760x570 -strip -interlace Plane -quality 83 fotos/3d-vacuo.jpg
```

Para um produto novo, acrescente uma função em `MODELOS` com o id do produto, renderize, copie para `fotos/3d-<id>.jpg` e registre em `fotos.json` com `"nota": "Ilustração 3D"`.
