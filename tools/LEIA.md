# Site

```
node tools/site/gerar.js     # páginas, catalogo.js e sitemap.xml, a partir de tools/site/dados.js e tools/site/conteudo/
node tools/site/og.js        # imagens de compartilhamento (og/), depois de mudar produto, guia ou imagem
```

O primeiro comando só precisa do Node. O segundo usa o Playwright. O gerador para com erro se um link de guia não corresponder a um produto e avisa quando falta imagem.

Produto novo: acrescente um item em `PRODUTOS`, `FOTO` e `PALAVRAS` (em `dados.js`), prepare a imagem e rode os dois comandos. O `id` é o endereço da página (`produtos/<id>.html`); não troque o de um produto que já está no ar.

As cores estão no começo de `site.css`: azul `#0F172A` (topo, rodapé e títulos), cinza `#F1F5F9` (fundos), verde `#047857` (só botão de compra), dourado `#D97706` (só ofertas). O verde do botão é mais escuro que o `#059669` da paleta porque o texto branco precisa de contraste.

# Imagens

As imagens da loja são cenas 3D próprias, feitas em `tools/estudio/` com o Blender como módulo do Python (`pip install bpy==5.3.1`, em um ambiente separado). `estudio.py` tem luz, câmera e materiais; `pecas.py`, os objetos de apoio; `cenas1.py` a `cenas4.py`, as cenas (cozinha, verão e guarda-roupa, demais cômodos, banner).

```
tools/estudio/gerar.sh <python-com-bpy> <pasta>                       # tudo, em qualidade final
<python-com-bpy> tools/estudio/roda.py cenas1 potes 420 12 teste .2   # teste rápido de uma cena
python3 tools/site/imagens.py <pasta>/produtos <pasta>/largas         # grava os WebP que o site usa
```

Para usar uma foto no lugar da cena de um produto, salve-a quadrada como `<id>.jpg` em uma pasta e rode `imagens.py` nessa pasta. Use só foto própria ou com licença, e atualize `conteudo/paginas/creditos.html`. Fotos de anúncio da Amazon não podem ser copiadas: elas só podem ser exibidas pela API da Amazon.

`fotos/` e `fotos.json` são as imagens da versão anterior do site. As páginas não usam mais esses arquivos; os créditos dos autores continuam em `creditos.html`.

# Posts do Instagram

O conteúdo dos posts de @loja.encaixe (textos, ordem e datas) fica em `posts.js`. Estes geradores leem esse arquivo:

- `carrossel.js` gera as imagens dos carrosséis (1080x1350), um carrossel por guia.
- `reels.js` gera os vídeos verticais para Reels (1080x1920, 14 s, sem som). Todo vídeo termina pedindo para seguir o perfil.
- `destaques.js` gera as capas dos destaques do perfil.
- `kit.js` monta a página do kit: calendário, arquivos para salvar e legendas para copiar. Também grava `legendas.txt`.

Os posts usam as ilustrações 3D em alta resolução. Com o servidor de `tools/3d` ligado (veja "Ilustrações 3D dos posts"):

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
```

Precisa de Node com Playwright, `ffmpeg` e ImageMagick. A pasta `posts/` não entra no repositório. Os geradores param com erro se um texto não couber no slide ou sair da área segura do Reel.

Para um post novo, acrescente o item em `CARROSSEIS` ou `REELS` e a data em `CALENDARIO`, tudo em `posts.js`. Cada legenda leva no máximo 5 hashtags e o aviso de link de afiliado.

# Ilustrações 3D dos posts

Os posts do Instagram usam ilustrações geradas por `tools/3d/cena.html` (modelos em Three.js) e `tools/3d/render.js`. O site usa as cenas de `tools/estudio/`.

```
cd tools/3d && npm i three@0.160.0
python3 -m http.server 8766 --bind 127.0.0.1 &
mkdir -p out && node render.js      # gera out/<id>.jpg para cada modelo de MODELOS
```

`node render.js <ids> <largura> <altura> <fit> <pasta> <prefixo>` muda o tamanho e o destino. Com `fit` (por exemplo `0.84`), o objeto é centralizado, ocupa essa fração do quadro e sai em PNG; é o que os posts usam.

As cenas de sacos a vácuo, sapateira de porta, prateleira adesiva e dispenser usam luz suave (`suave=48`, cerca de um minuto por imagem).

Para um produto novo nos posts, acrescente uma função em `MODELOS` com o id do produto e renderize.
