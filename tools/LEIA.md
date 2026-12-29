# Site

```
node tools/site/gerar.js      # páginas, catalogo.js e sitemap.xml, a partir de dados/loja.json, dados.js e conteudo/
node tools/site/conferir.js   # confere links de afiliado, avisos, páginas e imagens
node tools/site/og.js         # imagens de compartilhamento (og/), depois de mudar produto, guia ou imagem
node tools/site/testar.js     # monta a loja em cada estado que o painel permite (uns 45 segundos), depois de mudar o gerador ou as regras
```

Os dois primeiros só precisam do Node e rodam sozinhos no GitHub a cada publicação. O terceiro usa o Playwright e roda à mão; sem ele, a página nova usa a imagem da página inicial. `HOJE=2027-01-10 node tools/site/gerar.js` mostra a loja como ela ficará em outro dia.

- `dados/loja.json`: produtos, departamentos, cômodos, listas oficiais e ofertas. É o arquivo que o painel edita. O `id` é o endereço da página (`produtos/<id>.html`): não troque o de um produto que já está no ar. Para esconder um produto, use `"ativo": false`.
- `tools/site/dados.js`: contato, combinações, guias e seleção da página inicial.
- `tools/site/conteudo/`: textos dos guias e das páginas institucionais. Nos guias, cada item da lista aponta para o produto com `data-produto="<id>"`; o link da loja vem do cadastro.
- `tools/site/base.js`: moldura das páginas, cartões, botões das lojas e vitrines.
- `tools/site/registrar.js`: anotação diária em `dados/registro.json`.
- `tools/site/aplicar.js`: grava em `dados/loja.json` o texto do botão "Copiar as mudanças" do painel (`node tools/site/aplicar.js mudancas.json`).
- `painel/`: o painel. É escrito à mão, não é gerado.

Campos de um produto: `asin` (abre a página exata na Amazon) ou `busca` (abre uma busca); `ml` (link de afiliado do Mercado Livre, como foi gerado na conta); `ml_igual: "sim"` com `ml_prova` põe o produto no comparador; `posicao` guarda lista, número e data; `vitrines` aceita `achadinhos`, `tendencias` e `aulas`.

As cores estão no começo de `site.css`: azul `#0F172A` (topo, rodapé e títulos), cinza `#F1F5F9` (fundos), verde `#047857` (só botão de compra), dourado `#D97706` (só ofertas). O verde do botão é mais escuro que o `#059669` da paleta porque o texto branco precisa de contraste.

# Imagens

As imagens da loja são cenas 3D próprias, feitas em `tools/estudio/` com o Blender como módulo do Python (`pip install bpy==5.3.1`, em um ambiente separado). `estudio.py` tem luz, câmera e materiais; `pecas.py`, `pecas2.py`, `pecas3.py` e `pecas4.py`, os objetos; `cenas1.py` a `cenas4.py`, as cenas dos organizadores e o banner; `cenas5.py` a `cenas11.py`, os produtos dos departamentos; `cenas13.py` a `cenas16.py`, Apple, brinquedos, bebê e a segunda leva de organizadores; `cenas12.py`, os cinco banners das vitrines e a imagem padrão. Os produtos com marca são desenhados sem logotipo e sem o nome da marca.

```
tools/estudio/gerar.sh <python-com-bpy> <pasta>                       # tudo, em qualidade final; pula o que já existe na pasta
<python-com-bpy> tools/estudio/roda.py cenas1 potes 420 12 teste .2   # teste rápido de uma cena
python3 tools/site/imagens.py <pasta>/produtos <pasta>/largas         # grava os WebP que o site usa
```

Para usar uma foto no lugar da cena de um produto, salve-a quadrada como `<id>.jpg` em uma pasta e rode `imagens.py` nessa pasta. Use só foto própria ou com licença, e atualize `conteudo/paginas/creditos.html`. Fotos de anúncio da Amazon não podem ser copiadas: elas só podem ser exibidas pela API da Amazon.

`fotos/` e `fotos.json` são as imagens da versão anterior do site. As páginas não usam mais esses arquivos; os créditos dos autores continuam em `creditos.html`.

# Peças de divulgação

```
node tools/pecas.js posts/pecas            # todas as artes em post, story e banner, legendas.txt e index.html (página para salvar e copiar)
node tools/pecas.js posts/pecas airfryer   # só as que têm "airfryer" no nome
```

Os textos ficam no começo de `pecas.js`; as imagens são as mesmas da loja. As peças circulam fora do site, então não levam nome nem marca de loja ou fabricante, não têm preço e sempre dizem "Publicidade". O gerador para com erro se um texto não couber ou se a legenda citar uma dessas marcas ou um preço.

# Posts do Instagram

A constante `PERFIL` em `posts.js` define o Instagram da loja nas páginas, nos metadados e nas legendas. O mesmo arquivo contém os textos, a ordem e as datas dos posts. Os geradores abaixo usam esse conteúdo.

- `estudio/bancadas.py` cria os cenários no Blender: uma bancada contínua por guia, com uma parada para cada slide.
- `estudio/perfil.py` cria a foto de perfil, que também aparece no fim dos carrosséis e dos Reels.
- `carrossel.js` gera as imagens dos carrosséis (1080x1350), um carrossel por guia. Cada slide é o pedaço seguinte da bancada, então a cena continua quando a pessoa arrasta.
- `reels.js` gera os vídeos verticais para Reels (1080x1920, 14 s, sem som) e a capa de cada um. A câmera desliza pela mesma bancada, e todo vídeo termina pedindo para seguir o perfil.
- `destaques.js` gera as capas dos destaques do perfil.
- `kit.js` monta a página do kit: calendário, arquivos para salvar e legendas para copiar. Também grava `legendas.txt`.
- `marca.js` tem as fontes, o logotipo e os ícones que os geradores dividem.

```
cd tools/estudio
<python-com-bpy> perfil.py ../../posts/foto-de-perfil.png 1080 64
<python-com-bpy> bancadas.py todas 1080 32 ../../posts/bancadas .04   # todas as bancadas (mais de uma hora); pula as que já existem
<python-com-bpy> bancadas.py pia 270 8 teste.png .1 2-4               # teste rápido, só das paradas 2 a 4
cd ../..
node tools/carrossel.js posts/bancadas posts                          # no fim, aceita uma lista: dia2-pia,verao
node tools/reels.js posts/bancadas posts                              # idem: reel-pia,reel-verao (cerca de um minuto por vídeo)
node tools/reels.js posts/bancadas posts reel-pia 0,4.4,13.8          # só estes instantes, em posts/quadros, para conferir
node tools/destaques.js posts
node tools/kit.js posts posts/kit
```

Precisa de Node com Playwright, `ffmpeg` e ImageMagick, além do Blender como módulo do Python (veja "Imagens"). A pasta `posts/` não entra no repositório. Os geradores param com erro se um texto encostar na cena, não couber no slide ou sair da área segura do Reel.

Para um post novo, acrescente o item em `CARROSSEIS` ou `REELS` e a data em `CALENDARIO`, tudo em `posts.js`, e o cenário em `BANCADAS`, em `estudio/bancadas.py`. As imagens não levam preço nem nome ou marca de loja e fabricante. Cada legenda leva no máximo 5 hashtags e o aviso de afiliado (`AVISO`), que traz a frase exigida pelo programa da Amazon e não deve ser reescrito.

### Departamento dividido em grupos

Quando os produtos de um departamento têm o campo `grupo` em `dados/loja.json`, a página mostra um bloco por grupo, na ordem da lista `grupos` do departamento. Produto criado no painel, sem `grupo`, aparece no bloco "Outros". Comparativos, kits de presente, lista do enxoval e texto de abertura ficam em `tools/site/extras.js`: produto escondido no painel sai deles sozinho.
