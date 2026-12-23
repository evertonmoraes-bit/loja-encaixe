// Gera todas as páginas da loja a partir de dados.js (produtos, categorias, guias), conteudo/ (textos) e config.js (links de afiliado).
// Uso: node tools/site/gerar.js        (escreve os arquivos .html, catalogo.js e sitemap.xml na raiz do projeto)
const fs = require('fs'); const path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const { LOJAS, OFERTAS, PERFIL_ML } = require('../../config.js');
const { SITE, CONTATO, CATEGORIAS, PRODUTOS, FOTO, PALAVRAS, DESTAQUES, KITS, GUIAS, PUBLICADO, ATUALIZADO } = require('./dados.js');

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const prod = id => PRODUTOS.find(p => p.id === id) || erro('Produto não existe: ' + id);
const guia = id => GUIAS.find(g => g.id === id) || erro('Guia não existe: ' + id);
const cat = p => CATEGORIAS.find(c => c.nome === p.cat) || erro('Categoria não existe: ' + p.cat);
const amazon = p => esc(LOJAS.find(l => l.id === 'amazon').url(p.busca, p.id));
function erro(m) { throw new Error(m) }

/* ---------- dados para a busca do site ---------- */
fs.writeFileSync(path.join(RAIZ, 'catalogo.js'), `// Gerado por tools/site/gerar.js. Não edite aqui: mude tools/site/dados.js.\nconst CATALOGO = ${JSON.stringify(PRODUTOS.map(p => ({ id: p.id, nome: p.nome, cat: p.cat, resumo: p.resumo, busca: p.busca, palavras: PALAVRAS[p.id], ...(DESTAQUES.includes(p.id) ? { sel: 1 } : {}) }))).replace(/\},\{/g, '},\n{')};\n`);
// o endereço do estilo e dos scripts muda junto com o arquivo: ninguém vê a página nova com o estilo antigo guardado no navegador
const versao = f => `${f}?v=${require('crypto').createHash('md5').update(fs.readFileSync(path.join(RAIZ, f))).digest('hex').slice(0, 8)}`;
const V = { css: versao('site.css'), js: versao('site.js'), catalogo: versao('catalogo.js') };

/* ---------- peças ---------- */
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
const I = {
  fora: svg('<path d="M8 6h10v10M18 6 6 18"/>'), seta: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'), lupa: svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'), certo: svg('<path d="M5 12.5 10 17.5 19.5 7"/>'),
  insta: svg('<rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/>', ' width="19" height="19"'),
  sacola: svg('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>'), preco: svg('<path d="M4 12.5V5h7.5L20 13.5 13.5 20 4 12.5Z"/><circle cx="8.3" cy="9" r="1.2" fill="currentColor" stroke="none"/>'),
  lista: svg('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.2V3h6v1.2M8.7 11l1.4 1.4 2.4-2.6M8.7 16.4l1.4 1.4 2.4-2.6M15 11.4h.6M15 16.8h.6"/>'), elo: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>'),
};
const marca = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="6.5" fill="none" stroke="currentColor" stroke-width="4.5"/><rect x="11" y="11" width="10" height="10" rx="1.8" fill="#059669"/></svg>';
const foto = (r, id, sizes, { alt, ja } = {}) => `<img src="${r}img/produtos/${id}-640.webp" srcset="${r}img/produtos/${id}-320.webp 320w, ${r}img/produtos/${id}-640.webp 640w, ${r}img/produtos/${id}-1000.webp 1000w" sizes="${sizes}" width="640" height="640" alt="${esc(alt === undefined ? FOTO[id] : alt)}"${ja ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
const larga = (r, id, sizes, { alt, ja } = {}) => `<img src="${r}img/larga/${id}-800.webp" srcset="${r}img/larga/${id}-800.webp 800w, ${r}img/larga/${id}-1600.webp 1600w" sizes="${sizes}" width="1600" height="900" alt="${esc(alt === undefined ? FOTO[id] : alt)}"${ja ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
const G4 = '(max-width:640px) 46vw, (max-width:1080px) 30vw, 290px';
const fora = 'target="_blank" rel="noopener sponsored"';

function cartao(r, p, { extra = '', h = 'h3' } = {}) {
  return `<li class="prod"${extra}>
  <span class="moldura">${foto(r, p.id, G4, { alt: '' })}</span>
  <div class="corpo"><span class="cat">${esc(p.cat)}</span>
  <${h}><a href="${r}produtos/${p.id}.html">${esc(p.nome)}</a></${h}>
  <p>${esc(p.resumo)}</p></div>
  <div class="pe" data-lojas="${p.id}"><a class="btn compra peq" data-loja="amazon" href="${amazon(p)}" ${fora} aria-label="Ver na Amazon: ${esc(p.nome)} (abre em outra aba)">Ver na Amazon ${I.fora}</a></div>
</li>`;
}
const grade = (r, ps, o) => `<ul class="grade"${o && o.id ? ` ${o.id}` : ''}>\n${ps.map(p => cartao(r, p, { ...o, extra: o && o.dados ? o.dados(p) : '' })).join('\n')}\n</ul>`;
const cartaoGuia = (r, g, rotulo, h = 'h3') => `<a class="guia" href="${r}guias/${g.id}.html"><span class="moldura">${larga(r, g.foto, '(max-width:640px) 92vw, (max-width:1080px) 46vw, 290px', { alt: '' })}</span><small>${esc(rotulo || g.cat)}</small><${h}>${esc(rotulo ? g.canto : g.h1)}</${h}><p>${esc(g.curto)}</p></a>`;
const siga = `<a class="siga" href="${CONTATO.insta}" target="_blank" rel="noopener"><span class="avatar">${marca}</span><span class="quem"><b>${CONTATO.instaNome}</b><small>Organização para casa</small></span><em>Seguir<span class="so-leitor"> no Instagram</span></em></a>`;
const mural = r => `<div class="mural" aria-hidden="true">${['potes', 'cabides', 'copo', 'prateleira', 'colmeia', 'panelas', 'lencois', 'cestoorg'].map(i => foto(r, i, '(max-width:860px) 22vw, 130px', { alt: '' })).join('')}</div>`;
const faixaInsta = (r, titulo, texto, id = '') => `<section class="sec junto"${id ? ` id="${id}"` : ''}><div class="wrap"><div class="insta escuro"><div><h2>${titulo}</h2><p>${texto}</p><a class="btn claro" href="${CONTATO.insta}" target="_blank" rel="noopener">${I.insta} Seguir ${CONTATO.instaNome}</a></div>${mural(r)}</div></div></section>`;
const migalhas = (r, itens) => `<nav class="migalhas" aria-label="Você está em"><a href="${r || './'}">Início</a>${itens.map(([t, u]) => `<span aria-hidden="true">/</span>${u ? `<a href="${r}${u}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}`).join('')}</nav>`;
const ldMigalhas = itens => ({ '@type': 'BreadcrumbList', itemListElement: [['Início', ''], ...itens].map(([t, u], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: SITE + u })) });
const ORG = { '@type': 'Organization', '@id': SITE + '#loja', name: 'Encaixe', url: SITE, logo: SITE + 'icone-512.png', description: 'Indicações e guias de organização para casa.', sameAs: [CONTATO.insta] };

/* ---------- moldura de todas as páginas ---------- */
function pagina({ arq, r = '', titulo, desc, og, tipo = 'website', ld, corpo, aba = '', categoria = '', classe = '', busca = '', semIndice }) {
  const url = SITE + arq.replace(/(^|\/)index\.html$/, '$1'), ini = r || './';
  const menu = [['Produtos', `${r}produtos/`, 'produtos'], ['Guias', `${r}guias/`, 'guias'], ['Dúvidas', `${ini}#duvidas`, 'duvidas', 1], ['Sobre', `${r}sobre.html`, 'sobre', 1]];
  const html = `<!DOCTYPE html>
<!-- Página gerada por tools/site/gerar.js. Para mudar: links de afiliado em config.js; produtos e textos em tools/site/. -->
<html lang="pt-BR" data-raiz="${r}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
${semIndice ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}${busca ? `\n<meta name="claude:search" content="${esc(busca)}">` : ''}
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Encaixe">
<meta property="og:title" content="${esc(titulo.replace(/ \| Encaixe$/, ''))}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0F172A">
<link rel="icon" href="${r}icone.svg" type="image/svg+xml">
<link rel="icon" href="${r}icone-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="${r}icone-180.png">
<link rel="preload" href="${r}fontes/instrument.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r}fontes/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}${V.css}">
<script src="${r}config.js" defer></script>
<script src="${r}${V.catalogo}" defer></script>
<script src="${r}${V.js}" defer></script>${ld ? `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body${classe ? ` class="${classe}"` : ''}>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<aside class="aviso" id="topo" aria-label="Aviso de link de afiliado"><div class="wrap"><span class="largo">Os botões de compra levam à loja parceira. </span>Como Associado da Amazon, a Encaixe ganha com compras qualificadas. <a href="${r}transparencia.html">Saiba mais</a></div></aside>
<header class="topo">
  <div class="wrap topo-in">
    <a class="logo" href="${ini}" aria-label="Encaixe, página inicial">${marca}encaixe</a>
    <form class="busca" role="search" action="${r}produtos/" method="get">
      <label class="so-leitor" for="busca">Buscar produto</label>
      <input id="busca" name="busca" type="search" placeholder="Buscar: potes, cabides, air fryer" autocomplete="off" enterkeyhint="search">
      <button type="submit" aria-label="Buscar">${I.lupa}</button>
      <div class="sugestoes" id="sugestoes" hidden></div>
      <span class="so-leitor" id="busca-aviso" role="status"></span>
    </form>
    <nav class="menu" aria-label="Principal">${menu.map(([t, u, k, some]) => `<a${some ? ' class="some"' : ''} href="${u}"${aba === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <a class="seguir" href="${CONTATO.insta}" target="_blank" rel="noopener" aria-label="Seguir a Encaixe no Instagram">${I.insta}<span>Seguir</span></a>
  </div>
</header>
<nav class="cats" aria-label="Categorias"><div class="wrap">${CATEGORIAS.map(c => `<a href="${r}categorias/${c.id}.html"${c.id === categoria ? ' aria-current="page"' : ''}>${esc(c.nome)}</a>`).join('')}<a class="of" href="${ini}#ofertas">Ofertas do dia</a></div></nav>

<main id="conteudo">
${corpo.trim()}
</main>

<footer class="rodape escuro">
  <div class="wrap cols">
    <div>
      <a class="logo" href="${ini}">${marca}encaixe</a>
      <p>Indicações e guias de organização para casa. A venda, a entrega e a devolução são feitas pela loja parceira.</p>
      <p>Como Associado da Amazon, a Encaixe ganha com compras qualificadas.</p>
    </div>
    <div><h2>Categorias</h2><ul>${CATEGORIAS.map(c => `<li><a href="${r}categorias/${c.id}.html">${esc(c.nome)}</a></li>`).join('')}<li><a href="${r}produtos/">Todos os produtos</a></li></ul></div>
    <div><h2>Guias</h2><ul><li><a href="${r}desafio.html">Desafio 7 cantos</a></li>${['gaveta', 'geladeira', 'despensa', 'guarda-roupa'].map(g => `<li><a href="${r}guias/${g}.html">${esc(guia(g).canto)}</a></li>`).join('')}<li><a href="${r}guias/">Todos os guias</a></li></ul></div>
    <div><h2>Atendimento</h2><ul><li><a href="${CONTATO.whatsLink}" target="_blank" rel="noopener">WhatsApp ${CONTATO.whats}</a></li><li><a href="mailto:${CONTATO.email}">${CONTATO.email}</a></li><li><a href="${CONTATO.insta}" target="_blank" rel="noopener">Instagram ${CONTATO.instaNome}</a></li></ul></div>
    <div><h2>Encaixe</h2><ul><li><a href="${r}sobre.html">Sobre a Encaixe</a></li><li><a href="${r}transparencia.html">Como ganhamos dinheiro</a></li><li><a href="${r}privacidade.html">Privacidade</a></li><li><a href="${r}creditos.html">Créditos das imagens</a></li></ul></div>
  </div>
  <div class="wrap"><div class="fim"><span>© 2026 Encaixe</span><span>CNPJ ${CONTATO.cnpj}</span><span>As imagens ilustram o tipo de produto. Preço e modelo são os da loja parceira.</span></div></div>
</footer>
</body>
</html>
`;
  const f = path.join(RAIZ, arq); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
  if (!semIndice) mapa.push(url);
}
const mapa = [];

const filtros = antes => `<div class="filtros" id="filtros" role="group" aria-label="Filtrar produtos" hidden>${[...antes, ...CATEGORIAS.map(c => c.nome)].map((c, i) => `<button type="button" aria-pressed="${!i}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;

/* ---------- página inicial ---------- */
const sel = DESTAQUES.map(prod), resto = PRODUTOS.filter(p => !DESTAQUES.includes(p.id));
const FAQ = [
  ['A Encaixe vende os produtos?', 'Não. A Encaixe indica produtos de organização e leva você até a loja parceira, que vende, cobra e entrega. Hoje são a Amazon e o Mercado Livre.'],
  ['Pago mais por comprar pelos links da Encaixe?', 'Não. O preço é o mesmo de quem entra direto na loja. Quando você compra por um link nosso, a loja paga uma comissão à Encaixe. Os detalhes estão em <a href="transparencia.html">Como ganhamos dinheiro</a>.'],
  ['Por que não aparece o preço aqui?', 'Os preços mudam ao longo do dia. O valor certo é o que aparece no site da loja quando você abre o produto.'],
  ['O produto é igual ao da imagem?', 'As imagens ilustram o tipo de produto. Marca, cor, medida e quantidade mudam de um anúncio para o outro. Confira as fotos e a descrição na loja antes de comprar.'],
  ['Como funcionam o frete e a devolução?', 'Seguem as regras da loja para cada produto. Prazo, frete e política de devolução aparecem na página do item antes de você pagar.'],
  ['Tenho uma dúvida sobre qual produto escolher. E agora?', `Chame no <a href="${CONTATO.whatsLink}" target="_blank" rel="noopener">WhatsApp ${CONTATO.whats}</a> e a gente ajuda a escolher.`],
];
const loja = (id, url, t, d, extra = '') => `<a class="loja" id="${id}" href="${esc(url)}" ${fora}${extra}><span><b>${t}</b><span>${d}</span></span><i>${I.fora}</i></a>`;
pagina({
  arq: 'index.html', og: 'og/inicio.jpg', aba: 'inicio',
  titulo: 'Encaixe | Organização para casa: potes, cabides, caixas e mais',
  desc: 'Produtos para organizar cozinha, guarda-roupa, quarto e banheiro, com o que conferir antes de comprar. Escolha na Encaixe e compre na Amazon.',
  busca: 'Loja de afiliados brasileira de organização para casa, chamada Encaixe. O visitante escolhe por categoria ou pela busca, lê o que conferir antes de comprar e segue para a Amazon ou o Mercado Livre. Visual azul profundo, branco e cinza claro, com botões de compra verdes, dourado nas ofertas e imagens próprias de cada produto. Também serve como modelo de site de afiliados.',
  ld: [ORG, { '@type': 'WebSite', '@id': SITE + '#site', name: 'Encaixe', alternateName: 'Loja Encaixe', url: SITE, inLanguage: 'pt-BR', publisher: { '@id': SITE + '#loja' } }],
  corpo: `
<section class="hero escuro">
  <div class="hero-in">
    <picture>
      <source media="(max-width:860px)" srcset="img/banner/celular-720.webp 720w, img/banner/celular-1080.webp 1080w" sizes="100vw" width="1080" height="993">
      <img src="img/banner/estante-1600.webp" srcset="img/banner/estante-1200.webp 1200w, img/banner/estante-1600.webp 1600w, img/banner/estante-2400.webp 2400w" sizes="(min-width:1560px) 1560px, 100vw" width="2400" height="1104" alt="Estante de madeira com nove nichos: potes, latas, cesto, toalhas, garrafa térmica, caixas, sapatos e livros, cada coisa no seu lugar" fetchpriority="high">
    </picture>
    <div class="wrap hero-larg"><div class="hero-txt">
      <h1>Cada coisa no seu lugar.</h1>
      <p>Potes, cabides, caixas e organizadores que fazem a casa render mais espaço. Você escolhe aqui, sabendo o que conferir, e compra na loja parceira.</p>
      <div class="acoes"><a class="btn claro" href="#produtos">Ver os produtos</a><a class="btn linha" href="guias/">Ler os guias</a></div>
    </div></div>
  </div>
</section>

<section class="garantias" aria-label="Como a Encaixe trabalha"><div class="wrap"><ul>
  <li>${I.sacola}<span><b>Compra na loja parceira</b>Pagamento, entrega e devolução são feitos pela Amazon ou pelo Mercado Livre.</span></li>
  <li>${I.preco}<span><b>Preço sempre do dia</b>Você vê o valor direto na loja, sem preço desatualizado.</span></li>
  <li>${I.lista}<span><b>O que conferir antes</b>Medidas, voltagem e material de cada produto, para não errar na compra.</span></li>
  <li>${I.elo}<span><b>Comissão às claras</b>Os links são de afiliado e não mudam o que você paga. <a href="transparencia.html">Entenda</a></span></li>
</ul></div></section>

<section class="sec" id="comodos"><div class="wrap">
  <div class="cab"><h2>Compre por cômodo</h2></div>
  <div class="categorias">${CATEGORIAS.map(c => `<a class="categoria" href="categorias/${c.id}.html"><span class="moldura">${foto('', c.foto, '(max-width:860px) 30vw, 190px', { alt: '' })}</span><span class="nome">${esc(c.nome)}</span><small>${esc(c.curto)}</small></a>`).join('\n  ')}</div>
</div></section>

<section class="sec junto" id="produtos"><div class="wrap">
  <div class="cab"><div><h2 id="titulo-grade">Seleção da Encaixe</h2><p id="sub-grade">Os organizadores que resolvem os cantos que mais bagunçam a casa.</p></div></div>
  ${filtros(['Seleção', 'Tudo'])}
  ${grade('', [...sel, ...resto], { id: 'id="grade" data-filtro="Seleção" data-passo="12"', dados: p => ` data-id="${p.id}"${DESTAQUES.includes(p.id) ? '' : ' hidden'}` })}
  <div class="vazio" id="vazio" hidden></div>
  <div class="mais-linha" id="mais-linha"><a class="btn linha" id="ver-todos" href="produtos/">Ver todos os ${PRODUTOS.length} produtos</a><button class="btn linha" id="ver-mais" type="button" hidden></button></div>
</div></section>

<section class="sec junto"><div class="wrap"><div class="faixa">
  <div class="txt"><h2>Casa pronta para o calor</h2><p>Gelo pronto, bebida que continua gelada e ar circulando. Veja o que ajuda a atravessar o verão em casa, na praia ou no trabalho.</p><div class="acoes"><a class="btn escura" href="categorias/verao.html">Ver achados de verão</a><a class="btn linha" href="guias/verao.html">Ler o guia</a></div></div>
  <div class="foto">${larga('', 'copo', '(max-width:860px) 92vw, 700px')}</div>
</div></div></section>

<section class="sec junto" id="ofertas"><div class="wrap"><div class="ofertas">
  <div><span class="etq">Ofertas do dia</span><h2>Desconto conferido na própria loja</h2><p>Aqui não tem preço riscado nem contagem regressiva. Os atalhos abrem as páginas em que a loja publica as promoções, com o valor que está valendo agora.</p></div>
  <div class="lojas">
    ${loja('ofertas-dia', OFERTAS.dia, 'Ofertas do dia na Amazon', 'Todas as promoções do momento, em todos os departamentos.', ' data-oferta="dia"')}
    ${loja('ofertas-casa', OFERTAS.casa, 'Utilidades domésticas em oferta', 'Só o que está com o selo Ofertas do Dia na Amazon.', ' data-oferta="casa"')}
    ${loja('vitrine-ml', PERFIL_ML || CONTATO.insta, 'Vitrine Encaixe no Mercado Livre', 'Achados escolhidos por nós, com compra e entrega pelo Mercado Livre.', PERFIL_ML ? '' : ' hidden')}
  </div>
</div></div></section>

<section class="sec cinza"><div class="wrap">
  <div class="cab"><div><h2>Para comprar junto</h2><p>Três combinações que resolvem um canto inteiro da casa.</p></div></div>
  <div class="kits">${KITS.map(k => `<article class="kit"><div class="fotos">${k.itens.map(i => foto('', i, '(max-width:860px) 31vw, 135px', { alt: '' })).join('')}</div><div class="txt"><h3>${esc(k.nome)}</h3><p>${esc(k.texto)}</p><ul>${k.itens.map(i => `<li><a href="produtos/${i}.html">${esc(prod(i).nome)}${I.seta}</a></li>`).join('')}</ul><a class="seta" href="guias/${k.guia}.html">Ver o passo a passo</a></div></article>`).join('\n  ')}</div>
</div></section>

<section class="sec" id="guias"><div class="wrap">
  <div class="cab"><div><h2>Guias de organização</h2><p>Passo a passo, erros comuns e o que ajuda em cada canto. Quer fazer em sequência? Siga o <a href="desafio.html">Desafio 7 cantos</a>, um guia por dia.</p></div><a class="seta" href="guias/">Ver os ${GUIAS.length} guias</a></div>
  <div class="guias">${['gaveta', 'geladeira', 'despensa', 'guarda-roupa'].map(g => cartaoGuia('', guia(g))).join('\n  ')}</div>
</div></section>

${faixaInsta('', 'Um canto da casa por vez, no seu feed', `Passo a passo, erros comuns e achados de organização no perfil ${CONTATO.instaNome}. Quer começar hoje? Faça o <a href="desafio.html">Desafio 7 cantos</a>.`, 'siga')}

<section class="sec junto" id="como-funciona"><div class="wrap">
  <div class="cab"><h2>Como funciona</h2></div>
  <ol class="passos"><li><b>Escolha o que organizar</b><span>Procure por cômodo ou pela busca e veja para que serve cada produto.</span></li><li><b>Confira antes de comprar</b><span>Medidas, material e voltagem: a lista de cada produto evita devolução.</span></li><li><b>Compre na loja parceira</b><span>O botão abre as opções na loja, com fotos, preço do dia e avaliações de quem comprou.</span></li></ol>
</div></section>

<section class="sec junto" id="duvidas"><div class="wrap"><div class="faq">
  <div class="cab"><h2>Dúvidas</h2></div>
  ${FAQ.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('\n  ')}
</div></div></section>`,
});

/* ---------- catálogo completo e categorias ---------- */
pagina({
  arq: 'produtos/index.html', r: '../', og: 'og/inicio.jpg', aba: 'produtos',
  titulo: `Todos os produtos de organização para casa | Encaixe`,
  desc: `Os ${PRODUTOS.length} tipos de produto da Encaixe, separados por cômodo: cozinha, verão, guarda-roupa, quarto, sala, escritório, banheiro e lavanderia.`,
  ld: [ldMigalhas([['Produtos', 'produtos/']])],
  corpo: `<section id="produtos"><div class="wrap">${migalhas('../', [['Produtos']])}
<div class="cab grande"><div><h1 id="titulo-grade">Todos os produtos</h1><p id="sub-grade">${PRODUTOS.length} tipos de produto para organizar a casa. As imagens ilustram o tipo; modelo, preço e entrega você confere na loja.</p></div></div>
${filtros(['Tudo'])}
${grade('../', [...sel, ...resto], { h: 'h2', id: 'id="grade" data-filtro="Tudo"', dados: p => ` data-id="${p.id}"` })}
<div class="vazio" id="vazio" hidden></div><div class="respiro"></div></div></section>`,
});
for (const c of CATEGORIAS) {
  const ps = [...PRODUTOS.filter(p => p.cat === c.nome), ...c.tambem.map(prod)], gs = c.guias.map(guia);
  pagina({
    arq: `categorias/${c.id}.html`, r: '../', og: `og/categoria-${c.id}.jpg`, categoria: c.id, titulo: `${c.seo} | Encaixe`, desc: c.desc,
    ld: [ldMigalhas([[c.nome, `categorias/${c.id}.html`]]), { '@type': 'CollectionPage', name: c.titulo, description: c.desc, url: `${SITE}categorias/${c.id}.html`, inLanguage: 'pt-BR', mainEntity: { '@type': 'ItemList', numberOfItems: ps.length, itemListElement: ps.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.nome, url: `${SITE}produtos/${p.id}.html` })) } }],
    corpo: `<div class="wrap">${migalhas('../', [[c.nome]])}
<div class="capa-cat"><div class="txt"><h1>${esc(c.titulo)}</h1><p>${esc(c.abre)}</p></div><div class="foto">${larga('../', c.larga, '(max-width:860px) 92vw, 680px', { ja: 1 })}</div></div></div>
<section class="sec"><div class="wrap"><div class="cab"><div><h2>Produtos para ${esc({ 'cozinha': 'a cozinha', 'verao': 'o verão', 'guarda-roupa': 'o guarda-roupa', 'quarto': 'o quarto', 'sala-e-escritorio': 'a sala e o escritório', 'banheiro-e-lavanderia': 'o banheiro e a lavanderia' }[c.id])}</h2><p>As imagens ilustram o tipo de produto. Modelo, preço e entrega você confere na loja.</p></div></div>
${grade('../', ps)}</div></section>
<section class="sec cinza"><div class="wrap dicas"><h2>Antes de comprar</h2><ol>${c.dicas.map(d => `<li>${esc(d)}</li>`).join('')}</ol></div></section>
${gs.length ? `<section class="sec"><div class="wrap"><div class="cab"><h2>Guias para ${gs.length > 1 ? 'estes cantos' : 'este canto'}</h2><a class="seta" href="../guias/">Ver todos os guias</a></div><div class="guias">${gs.map(g => cartaoGuia('../', g)).join('\n')}</div></div></section>` : `<section class="sec"><div class="wrap"><div class="cab"><div><h2>Organize a casa em 7 dias</h2><p>Um canto por dia, com passo a passo e erros comuns.</p></div><a class="seta" href="../desafio.html">Fazer o Desafio 7 cantos</a></div><div class="guias">${['gaveta', 'pia', 'geladeira', 'despensa'].map(g => cartaoGuia('../', guia(g))).join('\n')}</div></div></section>`}`,
  });
}

/* ---------- produtos ---------- */
for (const p of PRODUTOS) {
  const c = cat(p), g = p.guia && guia(p.guia), url = `produtos/${p.id}.html`;
  const juntos = [...p.combina, ...PRODUTOS.filter(x => x.cat === p.cat).map(x => x.id), ...DESTAQUES].filter((x, i, l) => x !== p.id && l.indexOf(x) === i).slice(0, 4).map(prod);
  const desc = `${p.resumo} Veja o que conferir antes de comprar e compare os preços na Amazon.`;
  pagina({
    arq: url, r: '../', og: `og/produto-${p.id}.jpg`, categoria: c.id, classe: 'com-fixo', titulo: `${p.nome}: como escolher | Encaixe`, desc,
    ld: [ldMigalhas([[c.nome, `categorias/${c.id}.html`], [p.nome, url]]), { '@type': 'WebPage', name: p.nome, description: desc, url: SITE + url, inLanguage: 'pt-BR', primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}img/produtos/${p.id}-1000.webp`, width: 1000, height: 1000 }, isPartOf: { '@type': 'WebSite', name: 'Encaixe', url: SITE } }],
    corpo: `<div class="wrap">${migalhas('../', [[c.nome, `categorias/${c.id}.html`], [p.nome]])}
<div class="ficha">
  <figure class="fotona-caixa"><div class="fotona">${foto('../', p.id, '(max-width:860px) 92vw, 640px', { ja: 1 })}</div><figcaption>Imagem ilustrativa do tipo de produto, feita pela Encaixe. Marca, cor, medida e quantidade mudam em cada anúncio.</figcaption></figure>
  <div>
    <a class="cat" href="../categorias/${c.id}.html">${esc(c.nome)}</a>
    <h1>${esc(p.nome)}</h1>
    <p class="resumo">${esc(p.resumo)}</p>
    <p class="texto">${esc(p.texto)}</p>
    <ul class="bons">${p.bom.map(b => `<li>${I.certo}<span>${esc(b)}</span></li>`).join('')}</ul>
    <div class="comprar" id="comprar" data-lojas="${p.id}"><a class="btn compra" data-loja="amazon" href="${amazon(p)}" ${fora}>Ver preços na Amazon ${I.fora}<span class="so-leitor"> (abre em outra aba)</span></a></div>
    <p class="destino">O botão abre, em outra aba, a busca por “${esc(p.busca)}” na Amazon, com modelos, preços do dia e avaliações de quem comprou. É um link de afiliado: a Encaixe pode ganhar uma comissão, sem custo a mais para você. <a href="../transparencia.html">Entenda</a></p>
    <section class="confira" aria-labelledby="confira"><h2 id="confira">Confira antes de comprar</h2><ul>${p.confira.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
  </div>
</div></div>
${g ? `<section class="sec junto"><div class="wrap"><div class="faixa"><div class="txt"><h2>${esc(g.h1)}</h2><p>${esc(g.desc)}</p><a class="btn escura" href="../guias/${g.id}.html">Ler o guia</a></div><div class="foto">${larga('../', g.foto, '(max-width:860px) 92vw, 700px', { alt: '' })}</div></div></div></section>` : ''}
<section class="sec junto"><div class="wrap"><div class="cab"><h2>Combina com</h2><a class="seta" href="../categorias/${c.id}.html">Ver tudo de ${esc(c.nome.toLowerCase())}</a></div>
${grade('../', juntos)}</div></section>
<div class="fixo" id="fixo"><a class="btn compra" data-lojas-fixo="${p.id}" href="${amazon(p)}" ${fora}>Ver preços na Amazon ${I.fora}<span class="so-leitor"> (abre em outra aba)</span></a></div>`,
  });
}

/* ---------- guias ---------- */
const serie = GUIAS.filter(g => g.dia).sort((a, b) => a.dia - b.dia);
for (const g of GUIAS) {
  const url = `guias/${g.id}.html`, r = '../';
  // "O que ajuda": cada item da lista vira um cartão com foto, página do produto e link da loja
  const corpo = fs.readFileSync(path.join(__dirname, 'conteudo', 'guias', g.id + '.html'), 'utf8').replace(/<ul class="lista-prod">([\s\S]*?)<\/ul>/, (_, l) => {
    const itens = [...l.matchAll(/<li><span><strong>(.*?)<\/strong>: (.*?)<\/span><a href="(.*?)"/g)].map(([, nome, texto, href]) => {
      const p = PRODUTOS.find(x => amazon(x) === href) || erro(`Link do guia ${g.id} sem produto: ${nome} ${href}`);
      return `<li>${foto(r, p.id, '92px', { alt: '' })}<div><b><a href="${r}produtos/${p.id}.html">${nome}</a></b><p>${texto[0].toUpperCase() + texto.slice(1)}</p></div><a class="btn compra peq" href="${href}" ${fora} aria-label="Ver na Amazon: ${nome} (abre em outra aba)">Ver na Amazon ${I.fora}</a></li>`;
    });
    if (itens.length !== (l.match(/<li>/g) || []).length) erro('Item do guia não reconhecido em ' + g.id);
    return `<ul class="itens">\n${itens.join('\n')}\n</ul>`;
  });
  if (/lista-prod/.test(corpo)) erro('Lista de produtos não convertida em ' + g.id);
  const prox = g.dia && serie[g.dia];
  const seq = !g.dia ? 'Este guia é o bônus do <a href="../desafio.html">Desafio 7 cantos</a>.' : `Este guia é o dia ${g.dia} do <a href="../desafio.html">Desafio 7 cantos</a>.${prox ? ` Próximo: <a href="${prox.id}.html">${esc(prox.canto)}</a>.` : ' É o último canto do desafio.'}`;
  pagina({
    arq: url, r, og: `og/${g.id}.jpg`, tipo: 'article', aba: 'guias', titulo: `${g.h1} | Encaixe`, desc: g.desc,
    ld: [ldMigalhas([['Guias', 'guias/'], [g.h1, url]]), { '@type': 'Article', headline: g.h1, description: g.desc, inLanguage: 'pt-BR', datePublished: PUBLICADO, dateModified: ATUALIZADO, image: `${SITE}og/${g.id}.jpg`, mainEntityOfPage: SITE + url, author: { '@type': 'Organization', name: 'Encaixe', url: SITE }, publisher: { '@type': 'Organization', name: 'Encaixe', url: SITE } }],
    corpo: `<div class="wrap"><article class="artigo">
${migalhas(r, [['Guias', 'guias/'], [g.canto]])}
<h1>${esc(g.h1)}</h1>
<p class="abre">${esc(g.abre)}</p>
<figure class="capa">${larga(r, g.foto, '(max-width:780px) 92vw, 740px', { ja: 1 })}</figure>
<p class="aviso-guia">Este guia tem links de afiliado. Se você comprar por eles, a Encaixe ganha uma comissão da Amazon, sem custo extra para você. Não testamos cada produto individualmente: indicamos o tipo de item, e você compara opções e avaliações na Amazon.</p>
${corpo.trim()}
<div class="pos escuro">
  <h2>Gostou do guia?</h2>
  <p>Mande para quem divide a casa com você e siga a Encaixe no Instagram para ver os próximos.</p>
  <div class="acoes"><a class="btn claro" href="https://wa.me/?text=${encodeURIComponent(`${g.h1}: ${SITE}${url}`)}" target="_blank" rel="noopener">Enviar no WhatsApp</a><button class="btn linha" type="button" data-compartilhar>Compartilhar</button></div>
  ${siga}
  <p class="serie">${seq}</p>
</div>
</article></div>`,
  });
}
pagina({
  arq: 'guias/index.html', r: '../', og: 'og/inicio.jpg', aba: 'guias', titulo: 'Guias de organização para casa | Encaixe', desc: 'Passo a passo para organizar gaveta, guarda-roupa, geladeira, despensa, pia, banheiro e lavanderia, com o que ajuda em cada caso.',
  ld: [ldMigalhas([['Guias', 'guias/']])],
  corpo: `<div class="wrap">${migalhas('../', [['Guias']])}
<div class="cab grande"><div><h1>Guias de organização</h1><p>Passo a passo para organizar cada canto da casa, com os tipos de produto que ajudam em cada caso. Quer fazer em sequência? O <a href="../desafio.html">Desafio 7 cantos</a> põe os guias em ordem, um por dia.</p></div></div>
<div class="guias">${['gaveta', 'guarda-roupa', 'geladeira', 'despensa', 'pia', 'banheiro', 'lavanderia', 'verao'].map(g => cartaoGuia('../', guia(g), '', 'h2')).join('\n')}</div></div>
<div class="respiro"></div>
${faixaInsta('../', 'Um canto da casa por vez, no seu feed', `Cada guia vira um passo a passo em carrossel no perfil ${CONTATO.instaNome}, para salvar e consultar na hora de arrumar.`)}`,
});
const DESAFIO = 'Sete dias, sete cantos da casa. Um guia por dia, com passo a passo, erros comuns e o que ajuda em cada canto.';
pagina({
  arq: 'desafio.html', og: 'og/desafio.jpg', aba: 'guias', titulo: 'Desafio 7 cantos: organize a casa em 7 dias | Encaixe', desc: DESAFIO,
  ld: [ldMigalhas([['Desafio 7 cantos', 'desafio.html']]), { '@type': 'ItemList', name: 'Desafio 7 cantos', description: DESAFIO, itemListElement: serie.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.h1, url: `${SITE}guias/${g.id}.html` })) }],
  corpo: `<div class="wrap">${migalhas('', [['Desafio 7 cantos']])}
<div class="cab grande"><div><h1>Desafio 7 cantos</h1><p>Sete dias, sete cantos da casa. Um por dia, do mais rápido ao mais demorado, cada um com passo a passo, erros comuns e o que ajuda.</p></div></div>
<ol class="passos"><li><b>Escolha o dia de começar</b><span>Segunda-feira funciona bem: os cantos maiores caem no fim de semana.</span></li><li><b>Abra o guia do dia</b><span>Siga o passo a passo. Não precisa comprar nada para começar.</span></li><li><b>No dia seguinte, passe ao próximo</b><span>Perdeu um dia? Continue de onde parou.</span></li></ol></div>
<section class="sec"><div class="wrap"><div class="dias">${serie.map(g => cartaoGuia('', g, `Dia ${g.dia}`, 'h2')).join('\n')}\n${cartaoGuia('', guia('verao'), 'Bônus', 'h2')}</div>
<p class="nota">Os guias têm links de afiliado. Se você comprar por eles, a Encaixe ganha uma comissão da Amazon, sem custo extra para você.</p></div></section>
${faixaInsta('', 'Acompanhe o desafio pelo Instagram', `No perfil ${CONTATO.instaNome}, cada canto do desafio tem um passo a passo em carrossel para salvar e consultar na hora de arrumar.`)}`,
});

/* ---------- páginas da loja (conteudo/paginas) ---------- */
const PAGINAS = [
  ['sobre', 'Sobre a Encaixe', 'Quem é a Encaixe, como escolhemos o que indicar e como falar com a gente.', 'sobre'],
  ['transparencia', 'Como ganhamos dinheiro', 'Como a Encaixe ganha com links de afiliado da Amazon e do Mercado Livre, e o que isso muda para você.'],
  ['privacidade', 'Privacidade', 'O site da Encaixe não tem cadastro nem carrinho e não pede seus dados. Veja o que acontece quando você toca em um botão de loja.'],
  ['creditos', 'Créditos das imagens', 'De quem são as imagens do site da Encaixe e a licença das fotos usadas em versões anteriores.'],
];
for (const [arq, h1, desc, aba] of PAGINAS) {
  const t = fs.readFileSync(path.join(__dirname, 'conteudo', 'paginas', arq + '.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => CONTATO[k] || erro('Campo desconhecido: ' + k));
  pagina({ arq: arq + '.html', og: 'og/inicio.jpg', aba, titulo: `${h1} | Encaixe`, desc, ld: [ldMigalhas([[h1, arq + '.html']])], corpo: `<div class="wrap"><article class="artigo">\n${migalhas('', [[h1]])}\n<h1>${h1}</h1>\n${t.trim()}\n</article></div>` });
}
pagina({
  arq: '404.html', r: '/', og: 'og/inicio.jpg', semIndice: true, titulo: 'Página não encontrada | Encaixe', desc: 'A página que você procurou não existe na Encaixe.',
  corpo: `<div class="wrap"><div class="respiro"></div><div class="cab grande"><div><h1>Essa página não está no lugar</h1><p>O endereço que você abriu não existe ou mudou. Use a busca lá em cima ou escolha um caminho.</p></div></div>
<div class="acoes"><a class="btn escura" href="/">Ir para a página inicial</a><a class="btn linha" href="/guias/">Ver os guias de organização</a></div>
<div class="respiro"></div><div class="cab"><h2>Comece por aqui</h2></div>${grade('/', sel.slice(0, 4))}<div class="respiro"></div></div>`,
});

/* ---------- mapa para os buscadores ---------- */
fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${mapa.map(u => `  <url><loc>${u}</loc><lastmod>${ATUALIZADO}</lastmod></url>`).join('\n')}\n</urlset>\n`);

/* ---------- conferência ---------- */
const faltam = [];
for (const p of PRODUTOS) for (const t of [320, 640, 1000]) if (!fs.existsSync(path.join(RAIZ, `img/produtos/${p.id}-${t}.webp`))) faltam.push(`img/produtos/${p.id}-${t}.webp`);
for (const f of new Set([...GUIAS.map(g => g.foto), ...CATEGORIAS.map(c => c.larga)])) for (const t of [800, 1600]) if (!fs.existsSync(path.join(RAIZ, `img/larga/${f}-${t}.webp`))) faltam.push(`img/larga/${f}-${t}.webp`);
console.log(`${mapa.length + 1} páginas geradas: ${PRODUTOS.length} produtos, ${CATEGORIAS.length} categorias, ${GUIAS.length} guias.`);
if (faltam.length) console.log(`Faltam ${faltam.length} imagens (rode tools/site/imagens.py): ${faltam.slice(0, 5).join(', ')}${faltam.length > 5 ? '…' : ''}`);
