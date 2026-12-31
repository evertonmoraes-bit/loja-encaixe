// Gera todas as páginas da loja a partir de dados/loja.json (produtos, categorias e links), dados.js (guias, contato), conteudo/ (textos) e config.js (IDs de afiliado).
// Uso: node tools/site/gerar.js        (escreve os arquivos .html, catalogo.js e sitemap.xml na raiz do projeto)
const V7 = require('./versao7.js');
V7.preparar();
const V8 = require('./versao8.js');
V8.preparar();
const { CONTATO, fs, path, RAIZ, OFERTAS, PERFIL_ML, erro, esc, prod, existe, guia, catDe, HOJE, dataBR, gira, lojasDe, amazon, temML, comparavel, fora, posicao, maisVendidos, CONSULTA, I, arqFoto, junto, DEPS, fotoReferencia, foto, larga, ogDe, botoes, marcaDe, tipoLink, vitrineDe, seloPos, grade, prateleira, cartaoGuia, temFoto, fotosDe, tijolosDep, tijolosComodo, siga, faixaInsta, migalhas, ldMigalhas, ldLista, ORG, atalho, vitrines, capaVitrine, AVISO, pagina, mapa } = require('./base.js');
const REGRAS = require('../../painel/regras.js');
const { LOJA, SITE, COMODOS, DEPARTAMENTOS, LISTAS, TUDO, TODOS, PRODUTOS, NOVOS, DESTAQUES, KITS, GUIAS, PUBLICADO, ATUALIZADO } = require('./dados.js');

const V10 = require('./vitrine10');
const piloto = require('./piloto');
/* ---------- dados para a busca do site ---------- */
fs.writeFileSync(path.join(RAIZ, 'catalogo.js'), `// Gerado por tools/site/gerar.js. Não edite aqui: os produtos ficam em dados/loja.json.\nconst CATALOGO = ${JSON.stringify(TODOS.map(p => ({ id: p.id, nome: p.nome, ...V10.projetar(p), cat: p.categoria || p.cat, grupo: p.grupo, faixa: p.faixa, colecao: p.colecao, nivel: p.nivel, ...(V7.novo(p.id) ? {novo:1} : {}), resumo: p.resumo, ...(p.asin ? { asin: p.asin } : {}), ...(p.busca ? { busca: p.busca } : {}), palavras: p.palavras, ...(temML(p) ? { ml: lojasDe(p).find(l => l.id === 'ml').href } : {}), ...(p.foto ? { foto: p.foto } : p.ext ? { ext: p.ext } : {}), ...(DESTAQUES.includes(p.id) ? { sel: 1 } : {}) }))).replace(/\},\{/g, '},\n{')};\n`);

const DATA = CONSULTA && dataBR(CONSULTA), ativas = maisVendidos.filter(posicao);
// Uma vaga para o primeiro de cada lista e rodízio diário das vagas restantes.
const lideres = [...new Set(ativas.map(p => p.posicao.lista))]
  .map(id => ativas.find(p => p.posicao.lista === id));
const destaquesAmazon = [...lideres, ...gira(ativas.filter(p => !lideres.includes(p)), Math.max(1, 14 - lideres.length))].slice(0, 14);
const AULAS = DEPS.find(d => d.id === 'volta-as-aulas');   // categoria de temporada: some da página inicial quando os produtos dela forem escondidos
const gruposAulas = new Set(AULAS ? TODOS.filter(p => p.dep === AULAS.id && (AULAS.grupos || []).includes(p.grupo)).map(p => p.grupo) : []), KITS_AULAS = gruposAulas.size > 1 && gruposAulas.has('Kits escolares');
const achadinhos = TODOS.filter(p => p.vitrines.includes('achadinhos')), verao = TODOS.filter(p => p.vitrines.includes('tendencias')), aulas = TODOS.filter(p => p.vitrines.includes('aulas'));
const sel = DESTAQUES.filter(existe).map(prod), comparaveis = TODOS.filter(comparavel), comML = TODOS.filter(temML);
const listaOficial = (id, texto) => `<a href="${esc(OFERTAS.listas(LISTAS[id].url))}" ${fora}>${texto}<span class="so-leitor"> (abre em outra aba)</span></a>`;
const chips = (antes, cats) => `${antes.map((c, i) => `<button type="button" aria-pressed="${!i}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}${cats.map(c => `<button type="button" aria-pressed="false" data-cat="${esc(c.nome)}">${esc(c.nome)}</button>`).join('')}`;
const vitrineML = PERFIL_ML ? atalho(PERFIL_ML, 'Vitrine Encaixe no Mercado Livre', 'Achados escolhidos por nós, com compra e entrega pelo Mercado Livre.') : '';
const oficiais = `${atalho(OFERTAS.dia, 'Ofertas do dia na Amazon', 'Todas as promoções do momento, em todos os departamentos.')}
    ${atalho(OFERTAS.casa, 'Utilidades domésticas em oferta', 'Só o que está com o selo Ofertas do Dia na Amazon.')}
    ${vitrineML}`;
// ofertas cadastradas no painel: saem sozinhas quando o prazo acaba
const campanhas = (LOJA.ofertas || []).filter(o => o.ate >= HOJE).map(o => `<a class="loja" data-ate="${o.ate}" href="${esc(o.link)}" ${fora}><span><b>${esc(o.titulo)}</b><span>${esc(o.texto)} ${o.loja === 'ml' ? 'No Mercado Livre' : 'Na Amazon'}, até ${dataBR(o.ate)}.</span></span><i>${I.fora}</i></a>`).join('\n    ');

V8.colecao({TODOS, pagina, cartao:require('./base.js').cartao, ATUALIZADO, ldMigalhas});
/* ---------- página inicial ---------- */
const FAQ = [
  ['A Encaixe vende os produtos?', 'Não. A Encaixe indica produtos e leva você até a loja parceira, que vende, cobra e entrega. O botão de cada produto identifica a loja.'],
  ['Pago mais por comprar pelos links da Encaixe?', 'Não. O preço é o mesmo de quem entra direto na loja. Quando uma compra se qualifica, a Encaixe pode receber uma comissão. Os detalhes estão em <a href="transparencia.html">Como ganhamos dinheiro</a>.'],
  ['Por que não aparece o preço aqui?', 'Os preços mudam ao longo do dia. O valor certo é o que aparece no site da loja quando você abre o produto.'],
  ['De onde vem a lista de mais vendidos?', 'Das listas públicas de mais vendidos da Amazon. A página mostra a data da consulta e o caminho para a lista de agora, porque a posição muda o tempo todo.'],
  ['O produto é igual ao da imagem?', 'As imagens são ilustrativas. “Ver preço na Amazon” abre um produto específico. “Buscar na Amazon” mostra opções que podem variar em cor, tamanho e modelo. Confira as fotos e a descrição do anúncio antes de comprar.'],
  ['Como funcionam o frete e a devolução?', 'Seguem as regras da loja para cada produto. Prazo, frete e política de devolução aparecem na página do item antes de você pagar. Veja um resumo em <a href="comparar/#lojas">Comparar lojas</a>.'],
  ['Tenho uma dúvida sobre qual produto escolher. E agora?', `Chame no <a href="${CONTATO.whatsLink}" target="_blank" rel="noopener">WhatsApp ${CONTATO.whats}</a> e a gente ajuda a escolher.`],
];
/* iPhone e Mac em destaque: some da página inicial se a categoria Apple ficar sem um dos dois grupos */
const TAB = Object.fromEntries((require('./extras.js').apple.tabelas).map(t => [t.id, t.linhas.filter(l => existe(l[0])).length > 1])), temGrupo = g => TODOS.some(p => p.dep === 'apple' && p.grupo === g);
const cartaoMaca = (cor, t, linha, bt, ancora, tab, perg, img) => `<article class="maca maca-${cor}${cor === 'azul' ? ' escuro' : ''}"><div class="txt"><h3>${t}</h3><p>${linha}</p><div class="acoes"><a class="btn ${cor === 'azul' ? 'claro' : 'escura'}" href="departamentos/apple.html#${ancora}">${bt}</a>${TAB[tab] ? `<a class="seta" href="departamentos/apple.html#${tab}">${perg}</a>` : ''}</div></div><div class="foto">${img}</div></article>`;
const TAM_MACA = '(max-width:860px) 92vw, 610px', GRUPO_MACS = `<img src="img/destaque/macs-800.webp" srcset="img/destaque/macs-800.webp 800w, img/destaque/macs-1600.webp 1600w" sizes="${TAM_MACA}" width="1600" height="1200" alt="" loading="lazy" decoding="async">`;
const SEIS = ['iphone-17', 'macbook-air-13-m5', 'iphone-17e', 'macbook-pro-14-m6', 'iphone-18-pro', 'mac-mini-m6'].filter(existe).map(prod);
// na vitrine da página inicial só entra produto com imagem certa; os iPhones sem imagem viram uma lista de modelos
const APPLE_FOTO = [...SEIS, ...TODOS.filter(p => p.dep === 'apple')].filter((p, i, l) => temFoto(p.id) && l.indexOf(p) === i).slice(0, 6), VITRINE = APPLE_FOTO.length > 5 ? APPLE_FOTO : APPLE_FOTO.slice(0, 3);
const fotoIphone = ['iphone-17', ...TODOS.filter(p => p.dep === 'apple' && p.grupo === 'iPhone').map(p => p.id)].find(temFoto);
const listaIphone = () => `<ul class="modelos">${TODOS.filter(p => p.dep === 'apple' && p.grupo === 'iPhone').slice(0, 6).map(p => `<li><a href="produtos/${p.id}.html">${esc(p.nome.replace(/ de \d+ GB$/, ''))}${I.seta}</a></li>`).join('')}</ul>`;
const maca = temGrupo('iPhone') && temGrupo('Mac') ? `<section class="sec primeira" id="iphone-e-mac"><div class="wrap">
  <div class="cab"><div><h2>iPhone e Mac</h2><p>Compare tela, chip e bateria antes de comprar.</p></div></div>
  <div class="macas">${cartaoMaca('azul', 'iPhone', 'Do 17e ao 18 Pro Max', 'Ver iPhones', 'g-iphone', 'qual-iphone', 'Qual iPhone escolher?', fotoIphone ? foto('', fotoIphone, TAM_MACA, { alt: '' }) : listaIphone())}
  ${cartaoMaca('claro', 'Mac', 'Do Mac mini ao MacBook Pro', 'Ver Macs', 'g-mac', 'qual-mac', 'Qual Mac escolher?', GRUPO_MACS)}</div>
  ${VITRINE.length ? grade('', VITRINE, { classe: VITRINE.length > 3 ? ' seis' : ' tres' }) : ''}
</div></section>

` : '';
const premium = ['iphone-18-pro-max', 'macbook-pro-14-m6', 'forno-eletrico', 'airpods-pro-3', 'cafeteira-eletrica', 'apple-watch-series-12', 'panelas', 'imac-24-m6', 'escorredor-de-inox', 'ipad-air-m4', 'garrafa-termica-de-mesa', 'potes-de-vidro-com-tampa-de-bambu'].filter(existe).map(prod);   // escolha da loja, sem promessa de preço nem de posição
pagina({
  arq: 'index.html', scripts: ['inicio.js'], og: 'img/banner/v8.webp', aba: 'inicio', mudou: HOJE,
  titulo: 'Loja Encaixe | Compare produtos da Amazon e do Mercado Livre',
  desc: 'Encontre produtos para sua rotina. Compare recursos de fones e calcule o preço final com frete e descontos na Amazon e no Mercado Livre.',
  busca: 'Loja de afiliados brasileira chamada Encaixe, com mais vendidos, achadinhos, tendências, ofertas e organização para casa. O visitante escolhe por departamento, por cômodo ou pela busca, lê o que conferir antes de comprar e segue para o parceiro indicado no botão. Tem comparador de lojas. Visual azul profundo, branco e cinza claro, com botões de compra verdes, dourado nas ofertas e imagens próprias de cada produto. Também serve como modelo de site de afiliados.',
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
      <p>Organizadores, eletros, tecnologia e achados que facilitam a casa. Você escolhe aqui, sabendo o que conferir, e compra na loja parceira.</p>
      <div class="acoes"><a class="btn claro" href="mais-vendidos/">Mais vendidos</a><a class="btn linha" href="produtos/">Todos os produtos</a>${maca ? '<a class="btn linha" href="departamentos/apple.html">iPhone e Mac</a>' : ''}</div>
    </div></div>
  </div>
</section>

${['infantil','ferramentas'].every(id=>DEPARTAMENTOS.some(d=>d.id===id) && require('./extras.js')[id].kits.lista.some(k=>k.itens.every(existe)))?`<nav class="wrap guias-casa" aria-label="Ideias para o fim de semana">
<a href="departamentos/infantil.html#kits"><img src="img/banner/guia-infantil.webp" loading="lazy" alt="" width="1280" height="720"><span><b>Brincar em família</b><em>Ver três ideias de brincadeiras</em></span></a>
<a href="departamentos/ferramentas.html#kits"><img src="img/banner/guia-ferramentas.webp" loading="lazy" alt="" width="1280" height="720"><span><b>Da medida à montagem</b><em>Escolher ferramentas pelo projeto</em></span></a>
</nav>`:''}
${maca}<section class="sec ${maca ? 'junto' : 'primeira'}" aria-labelledby="t-vit"><div class="wrap">
  <h2 class="so-leitor" id="t-vit">Vitrines da loja</h2>
  ${vitrines('')}
</div></section>

${destaquesAmazon.length ? `<section class="sec junto" id="mais-vendidos"><div class="wrap">
  <div class="cab junto"><div><h2>Mais vendidos na Amazon</h2><p>Posições registradas em ${[...new Set(destaquesAmazon.map(p => dataBR(p.posicao.data)))].join(', ')}. A classificação pode mudar.</p></div><a class="seta" href="mais-vendidos/">Ver todos ${I.seta}</a></div>
  ${prateleira('', destaquesAmazon, 'Mais vendidos', { selo: seloPos, so: 'amazon' })}
</div></section>` : ''}

${comML.length && !require('./mercado-livre').capaML(TODOS) ? `<section class="sec junto" id="selecao-mercado-livre"><div class="wrap">
  <div class="cab junto"><div><h2>Seleção do Mercado Livre</h2><p>Confira as opções e compare o frete para o seu CEP.</p></div><a class="seta" href="produtos/?loja=ml">Ver todos ${I.seta}</a></div>
  ${prateleira('', gira(comML, 1).slice(0, 14), 'Seleção do Mercado Livre', { so: 'ml' })}
</div></section>` : ''}

${premium.length > 5 ? `<section class="sec junto" id="premium"><div class="wrap">
  <div class="cab junto"><div><h2>Seleção premium</h2><p>Os modelos mais completos da Apple e peças de cozinha com acabamento caprichado, na nossa escolha.</p></div><a class="seta" href="departamentos/apple.html">Ver Apple</a></div>
  ${prateleira('', premium, 'Seleção premium')}
</div></section>

` : ''}<section class="sec junto" id="achadinhos"><div class="wrap">
  <div class="cab junto"><div><h2>Achadinhos</h2><p>Coisas pequenas que resolvem um incômodo de todo dia.</p></div><a class="seta" href="achadinhos/">Ver todos</a></div>
  ${prateleira('', gira(achadinhos, 5).slice(0, 14), 'Achadinhos')}
</div></section>

<section class="sec cinza" id="departamentos"><div class="wrap">
  <div class="cab junto"><h2>Compre por departamento</h2><a class="seta" href="categorias/">Ver todas</a></div>
  <div class="categorias deps">${tijolosDep('')}</div>
</div></section>

${AULAS ? `<section class="sec" id="volta-as-aulas"><div class="wrap"><div class="faixa">
  <div class="txt"><h2>${esc(AULAS.nome)}</h2><p>Mochilas, cadernos, lancheiras e kits, da creche à faculdade, com o que conferir em cada um.</p><div class="acoes"><a class="btn escura" href="departamentos/${AULAS.id}.html">Ver a lista</a>${KITS_AULAS ? `<a class="btn linha" href="departamentos/${AULAS.id}.html#g-kits-escolares">Kits escolares</a>` : ''}</div></div>
  <div class="foto">${larga('', 'b-volta-as-aulas-2', '(max-width:860px) 92vw, 700px', { alt: 'Mochila rosa, caderno de dez matérias, lápis de cor, estojo, borrachas e calculadora.' })}</div>
</div></div></section>

` : ''}<section class="sec"><div class="wrap"><div class="faixa">
  <div class="txt"><h2>Casa pronta para o calor</h2><p>Ventilador, garrafa térmica, protetor solar e itens de praia${ativas.length ? ` apareceram nas listas de mais vendidos da Amazon em ${DATA}` : ' para refrescar a casa e os passeios'}.</p><div class="acoes"><a class="btn escura" href="tendencias/">Ver as tendências</a><a class="btn linha" href="guias/verao.html">Ler o guia</a></div></div>
  <div class="foto">${larga('', 'copo', '(max-width:860px) 92vw, 700px')}</div>
</div></div></section>

<section class="sec junto" id="comodos"><div class="wrap">
  <div class="cab"><h2>Compre por cômodo</h2></div>
  <div class="categorias">${tijolosComodo('')}</div>
</div></section>

<section class="sec junto" id="produtos"><div class="wrap">
  <div class="cab"><div><h2 id="titulo-grade">Seleção da Encaixe</h2><p id="sub-grade">Os organizadores que resolvem os cantos que mais bagunçam a casa.</p></div></div>
  <div class="filtros" id="filtros" role="group" aria-label="Filtrar por cômodo" hidden>${chips(['Seleção', 'Tudo'], COMODOS)}</div>
  ${grade('', [...sel, ...PRODUTOS.filter(p => !sel.includes(p))], { id: 'id="grade" data-filtro="Seleção" data-passo="12"', dados: p => ` data-id="${p.id}"${sel.includes(p) ? '' : ' hidden'}` })}
  <div class="vazio" id="vazio" hidden></div>
  <div class="mais-linha" id="mais-linha"><a class="btn linha" id="ver-todos" href="produtos/">Ver todos os ${TODOS.length} produtos</a><button class="btn linha" id="ver-mais" type="button" hidden></button></div>
</div></section>

<section class="sec junto"><div class="wrap"><div class="faixa faixa-cmp">
  <div class="txt"><h2>Amazon ou Mercado Livre?</h2><p>O mesmo produto pode ter preço, frete e prazo diferentes. Digite o que você viu em cada loja e a conta mostra qual sai melhor.</p><a class="btn escura" href="comparar/">Comparar agora</a></div>
  <div class="foto">${larga('', 'b-comparar', '(max-width:860px) 92vw, 700px', { alt: '' })}</div>
</div></div></section>

<section class="sec junto" id="ofertas"><div class="wrap"><div class="ofertas">
  <div><span class="etq">Ofertas do dia</span><h2>Desconto conferido na própria loja</h2><p>Aqui não tem preço riscado nem contagem regressiva. Os atalhos abrem as páginas em que a loja publica as promoções, com o valor que está valendo agora.</p></div>
  <div class="lojas">
    ${campanhas ? campanhas + '\n    ' : ''}${oficiais}
  </div>
</div></div></section>

<section class="garantias topo-linha" aria-label="Como a Encaixe trabalha"><div class="wrap"><ul>
  <li>${I.sacola}<span><b>Compra na loja parceira</b>Pagamento, entrega e devolução seguem as regras da loja indicada no anúncio.</span></li>
  <li>${I.preco}<span><b>Preço sempre do dia</b>Você vê o valor direto na loja, sem preço desatualizado.</span></li>
  <li>${I.lista}<span><b>O que conferir antes</b>Medidas, voltagem e material de cada produto, para não errar na compra.</span></li>
  <li>${I.elo}<span><b>Comissão às claras</b>Os links são de afiliado e não mudam o que você paga. <a href="transparencia.html">Entenda</a></span></li>
</ul></div></section>

<section class="sec cinza"><div class="wrap">
  <div class="cab"><div><h2>Para comprar junto</h2><p>Três combinações que resolvem um canto inteiro da casa.</p></div></div>
  <div class="kits">${KITS.filter(k => k.itens.every(existe)).map(k => `<article class="kit"><div class="fotos">${k.itens.map(i => foto('', i, '(max-width:860px) 31vw, 135px', { alt: '' })).join('')}</div><div class="txt"><h3>${esc(k.nome)}</h3><p>${esc(k.texto)}</p><ul>${k.itens.map(i => `<li><a href="produtos/${i}.html">${esc(prod(i).nome)}${I.seta}</a></li>`).join('')}</ul><a class="seta" href="guias/${k.guia}.html">Ver o passo a passo</a></div></article>`).join('\n  ')}</div>
</div></section>

<section class="sec" id="guias"><div class="wrap">
  <div class="cab"><div><h2>Guias de organização</h2><p>Passo a passo, erros comuns e o que ajuda em cada canto. Quer fazer em sequência? Siga o <a href="desafio.html">Desafio 7 cantos</a>, um guia por dia.</p></div><a class="seta" href="guias/">Ver os ${GUIAS.length} guias</a></div>
  <div class="guias">${['gaveta', 'geladeira', 'despensa', 'guarda-roupa'].map(g => cartaoGuia('', guia(g))).join('\n  ')}</div>
</div></section>

${faixaInsta('', 'Um canto da casa por vez, no seu feed', `Passo a passo, erros comuns e achados de organização no perfil ${CONTATO.instaNome}. Quer começar hoje? Faça o <a href="desafio.html">Desafio 7 cantos</a>.`, 'siga')}

<section class="sec junto" id="como-funciona"><div class="wrap">
  <div class="cab"><h2>Como funciona</h2></div>
  <ol class="passos"><li><b>Escolha o que precisa</b><span>Procure por departamento, por cômodo ou pela busca e veja para que serve cada produto.</span></li><li><b>Veja aonde o botão leva</b><span>“Buscar na Amazon” mostra uma lista de opções. Os botões com o nome do parceiro levam ao anúncio. “Ver vitrine” abre a seleção geral da Encaixe no Mercado Livre.</span></li><li><b>Confira o anúncio</b><span>Compare modelo, medidas, tensão, preço e frete na loja parceira. A Encaixe pode receber comissão pela compra, sem custo extra para você.</span></li></ol>
</div></section>

<section class="sec junto" id="duvidas"><div class="wrap"><div class="faq">
  <div class="cab"><h2>Dúvidas</h2></div>
  ${FAQ.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('\n  ')}
</div></div></section>`,
});

/* ---------- vitrines: mais vendidos, achadinhos, tendências e ofertas ---------- */
const porLista = Object.keys(LISTAS).map(id => [id, maisVendidos.filter(p => p.posicao.lista === id)]).filter(([, l]) => l.length);
const descMV = `Produtos das listas oficiais de mais vendidos da Amazon, consultadas em ${DATA}: ${porLista.map(([id]) => LISTAS[id].curto || LISTAS[id].nome).join(', ')}.`;
pagina({
  arq: 'mais-vendidos/index.html', r: '../', og: ogDe('mais-vendidos'), aba: 'mais-vendidos', titulo: 'Mais vendidos na Amazon: seleção da Encaixe | Encaixe', desc: descMV, mudou: CONSULTA,
  ld: [ldMigalhas([['Mais vendidos', 'mais-vendidos/']]), ldLista('Mais vendidos', descMV, 'mais-vendidos/', maisVendidos)],
  corpo: `<div class="wrap">${migalhas('../', [['Mais vendidos']])}
${capaVitrine('../', 'mais-vendidos', 'Mais vendidos', `Separamos ${maisVendidos.length} produtos das listas oficiais de mais vendidos da Amazon, consultadas em ${DATA}. A posição muda o tempo todo: o link de cada lista mostra a de agora.`, 'Pódio com caixa de som, fone de ouvido, garrafa e protetor solar')}
<nav class="saltos" aria-label="Listas">${porLista.map(([id]) => `<a href="#${id}">${esc(LISTAS[id].nome)}</a>`).join('')}</nav></div>
${porLista.map(([id, l]) => `<section class="sec curta" id="${id}"><div class="wrap"><div class="cab"><div><h2>${esc(LISTAS[id].nome)}</h2><p>${ativas.length ? `Posições de ${DATA}. ` : ''}${listaOficial(id, 'Ver a lista de agora na Amazon')}</p></div></div>
${grade('../', l, { selo: seloPos, so: 'amazon' })}</div></section>`).join('\n')}
<div class="wrap"><p class="nota fim-nota">Como escolhemos: produtos com marca e modelo definidos, que estavam entre os 30 primeiros de uma lista oficial na data da consulta. Não mostramos preço nem nota porque os dois mudam. Eles aparecem na página da Amazon.</p></div>`,
});
const descAC = 'Produtos pequenos e úteis para casa, limpeza, carro e consertos, com o que conferir antes de comprar.';
pagina({
  arq: 'achadinhos/index.html', r: '../', og: ogDe('achadinhos'), aba: 'achadinhos', titulo: 'Achadinhos úteis para casa e dia a dia | Encaixe', desc: descAC, mudou: ATUALIZADO,
  ld: [ldMigalhas([['Achadinhos', 'achadinhos/']]), ldLista('Achadinhos', descAC, 'achadinhos/', achadinhos)],
  corpo: `<div class="wrap">${migalhas('../', [['Achadinhos']])}
${capaVitrine('../', 'achadinhos', 'Achadinhos', 'Coisas pequenas que resolvem um incômodo de todo dia: a porta que range, a mancha que não sai, o cabo solto, o pneu murcho.', 'Fita, trena, compressor de ar, pilhas, sabonetes e lubrificante sobre blocos coloridos')}</div>
<section class="sec"><div class="wrap">${grade('../', gira(achadinhos, 5), { h: 'h2' })}</div></section>`,
});
const descTE = `O que está em alta neste verão: ventilador, garrafa térmica, protetor solar e itens de praia, além da volta às aulas.`;
pagina({
  arq: 'tendencias/index.html', r: '../', og: ogDe('tendencias'), aba: 'tendencias', titulo: 'Tendências: o que está em alta neste verão | Encaixe', desc: descTE, mudou: CONSULTA,
  ld: [ldMigalhas([['Tendências', 'tendencias/']]), ldLista('Tendências', descTE, 'tendencias/', [...verao, ...aulas])],
  corpo: `<div class="wrap">${migalhas('../', [['Tendências']])}
${capaVitrine('../', 'tendencias', 'Tendências', 'O calor puxou a procura por ventilador, bebida gelada, protetor solar e praia. Em seguida vem a volta às aulas.', 'Caixa térmica com latas, ventilador, garrafa, protetor solar, óculos e bola na areia')}</div>
<section class="sec"><div class="wrap"><div class="cab"><div><h2>Verão</h2><p>Para refrescar a casa, conservar a bebida e aproveitar a praia.</p></div><a class="seta" href="../guias/verao.html">Ler o guia de verão</a></div>
${grade('../', verao)}</div></section>
${aulas.length ? `<section class="sec cinza"><div class="wrap"><div class="cab"><div><h2>Volta às aulas</h2><p>Janeiro é o mês de montar o canto de estudo, imprimir e trocar o que não aguentou o ano.</p></div>${AULAS ? `<a class="seta" href="../departamentos/${AULAS.id}.html">Ver a categoria</a>` : ''}</div>
${grade('../', aulas)}</div></section>` : ''}
<section class="sec"><div class="wrap dicas"><h2>Como sabemos que está em alta</h2><ol><li>Em 22/12/2026, 10 dos 30 mais vendidos de Casa na Amazon eram ventiladores, climatizadores ou ar-condicionado.</li><li>No mesmo dia, 4 dos 30 mais vendidos de Cozinha eram garrafas ou copos térmicos, e 4 dos 30 de Beleza eram protetores solares.</li><li>São números das categorias, e não de um produto específico. ${listaOficial('casa', 'Ver a lista de Casa de agora')}.</li></ol></div></section>`,
});
const fila = gira([...new Set([...maisVendidos, ...achadinhos])].filter(p => p.asin), 8).slice(0, 8);
const descOF = 'Atalhos para as páginas oficiais de ofertas da Amazon e do Mercado Livre, sem preço riscado e sem contagem regressiva.';
pagina({
  arq: 'ofertas/index.html', r: '../', og: ogDe('ofertas'), aba: 'ofertas', titulo: 'Ofertas do dia nas lojas parceiras | Encaixe', desc: descOF, mudou: HOJE,
  ld: [ldMigalhas([['Ofertas', 'ofertas/']])],
  corpo: `<div class="wrap">${migalhas('../', [['Ofertas']])}
${capaVitrine('../', 'ofertas', 'Ofertas', 'As promoções mudam durante o dia. Por isso os atalhos abrem a página oficial de cada loja, com o valor que está valendo agora.', 'Sacolas de compra, caixas de presente e uma etiqueta grande')}</div>
<section class="sec"><div class="wrap"><div class="cab"><h2>Páginas oficiais de ofertas</h2></div><div class="lojas tres">
    ${campanhas ? campanhas + '\n    ' : ''}${oficiais}
</div></div></section>
<section class="sec junto"><div class="wrap"><div class="cab"><div><h2>Vale conferir o preço hoje</h2><p>Oito produtos procurados, trocados todos os dias. Não sabemos se há desconto neste momento: quem mostra é a loja.</p></div></div>
${grade('../', fila)}</div></section>
<section class="sec cinza"><div class="wrap dicas"><h2>Oferta boa de verdade</h2><ol><li>Compare com o preço dos últimos dias, e não com o valor riscado.</li><li>Some o frete antes de decidir. <a href="../comparar/">A conta entre as duas lojas</a> ajuda.</li><li>Olhe quem vende e quem entrega, e leia o prazo de devolução.</li><li>Se você não compraria pelo preço cheio, pense mais um dia.</li></ol></div></section>`,
});

/* ---------- comparador ---------- */
const campo = (loja, k, t, ex) => `<label><span>${t}</span><span class="reais"><i aria-hidden="true">R$</i><input type="text" inputmode="decimal" autocomplete="off" data-loja="${loja}" data-campo="${k}" placeholder="${ex}" maxlength="16"></span></label>`;
const quadro = (loja, t) => `<fieldset class="quadro"><legend>${t}</legend>${campo(loja, 'preco', 'Preço do produto', '0,00')}${campo(loja, 'frete', 'Frete', '0,00')}${campo(loja, 'cupom', 'Cupom ou desconto no pagamento', '0,00')}<p class="total">Total: <output data-total="${loja}">digite o preço</output></p></fieldset>`;
const formularioConta = () => `<form class="conta" id="form-conta">${quadro('amazon', 'Oferta na Amazon')}${quadro('ml', 'Oferta no Mercado Livre')}<div class="fim"><button class="btn escura" type="submit">Ver qual sai melhor</button><button class="btn linha" type="reset">Limpar</button></div><div class="resultado" id="resultado" role="status">Preencha o preço nas duas lojas para ver a diferença.</div></form>`;
const AJUDA = 'https://www.amazon.com.br/gp/help/customer/display.html?nodeId=', ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
const descCM = 'Compare o mesmo produto na Amazon e no Mercado Livre: some preço, frete e cupom e veja as regras de devolução de cada loja.';
pagina({
  arq: 'comparar/index.html', r: '../', og: ogDe('comparar'), aba: 'comparar', titulo: 'Comparar Amazon e Mercado Livre | Encaixe', desc: descCM, scripts: ['comparar.js'], mudou: ATUALIZADO,
  ld: [ldMigalhas([['Comparar lojas', 'comparar/']])],
  corpo: `<div class="wrap">${migalhas('../', [['Comparar lojas']])}
${capaVitrine('../', 'comparar', 'Compare antes de comprar', 'O mesmo produto pode ter preço, frete e prazo diferentes na Amazon e no Mercado Livre. Abra as duas páginas, anote o que viu e deixe a conta com a gente.', 'Dois fones de ouvido iguais sobre bases azul e verde, com um sinal de igual e uma lupa entre eles')}</div>
${comparaveis.length ? `<section class="sec" id="mesmo-modelo"><div class="wrap"><div class="cab"><div><h2>Mesmo modelo nas duas lojas</h2><p>${comparaveis.length} ${comparaveis.length > 1 ? 'produtos com marca, modelo e medida conferidos' : 'produto com marca, modelo e medida conferidos'} pela descrição dos dois anúncios. Os preços aparecem na loja.</p></div></div>
<label class="escolha"><span>Procurar nesta lista</span><input type="search" id="cmp-busca" autocomplete="off" placeholder="Ex.: garrafa"></label>
<ul class="pares">${comparaveis.map(p => `<li id="${p.id}" data-nome="${esc(p.nome + ' ' + p.palavras)}">${foto('../', p.id, '96px', { alt: '' })}<div><b><a href="../produtos/${p.id}.html">${esc(p.nome)}</a></b><p>${esc(p.ml_prova)}</p></div><div class="par">${botoes(p, { peq: 1 })}</div></li>`).join('\n')}</ul><p class="vazio" id="cmp-vazio" hidden>Nenhum produto com esse nome nesta lista.</p></div></section>` : ''}
<section class="sec${comparaveis.length ? ' cinza' : ''}" id="conta"><div class="wrap"><div class="cab"><div><h2>Faça a conta</h2><p>Digite o que você viu em cada loja. Os números ficam no seu aparelho e não são enviados.</p></div></div>
${formularioConta()}</div></section>
<section class="sec${comparaveis.length ? '' : ' cinza'}" id="lojas"><div class="wrap"><div class="cab"><div><h2>O que muda de uma loja para a outra</h2><p>Resumo das páginas de ajuda, consultadas em 23/12/2026. As regras podem mudar: confirme no carrinho antes de pagar.</p></div></div>
<div class="tab-caixa" tabindex="0" role="region" aria-label="Tabela de comparação entre as lojas"><table class="tab"><thead><tr><th scope="col">O que olhar</th><th scope="col">Amazon</th><th scope="col">Mercado Livre</th></tr></thead><tbody>
<tr><th scope="row">Quem vende</th><td data-l="Amazon">A própria Amazon ou um vendedor parceiro. O nome aparece na página do produto.</td><td data-l="Mercado Livre">Vendedores cadastrados e lojas oficiais de marcas. O nome aparece na página do produto.</td></tr>
<tr><th scope="row">Desistência por lei</th><td colspan="2">Nas duas: 7 dias depois de receber, sem precisar explicar o motivo. ${ext('https://www.gov.br/mj/pt-br/assuntos/noticias/nas-relacoes-de-consumo-o-direito-de-arrependimento-e-garantido-por-lei', 'Ministério da Justiça')}</td></tr>
<tr><th scope="row">Prazo da loja para devolver</th><td data-l="Amazon">Em geral, até 30 dias da entrega. Vendedor parceiro pode ter regra própria, com no mínimo 7 dias. ${ext(AJUDA + 'GKM69DUUYKQWKWX7', 'Política de devolução')}</td><td data-l="Mercado Livre">Até 30 dias do recebimento para produto novo; 7 dias para usado ou recondicionado. ${ext('https://www.mercadolivre.com.br/ajuda/devolucoes-expressas_3448', 'Página de ajuda')}</td></tr>
<tr><th scope="row">Se der problema</th><td data-l="Amazon">Garantia de A a Z, para compra de vendedor parceiro com problema na entrega ou no produto. ${ext(AJUDA + 'GQ37ZCNECJKTFYQV', 'Como funciona')}</td><td data-l="Mercado Livre">Compra Garantida, com devolução gratuita dentro do prazo. ${ext('https://www.mercadolivre.com.br/l/conheca-seus-beneficios', 'Como funciona')}</td></tr>
<tr><th scope="row">Pagamento</th><td data-l="Amazon">Cartão, Pix e boleto, conforme o produto. ${ext(AJUDA + 'GFBWMNXEPYVJAY9A', 'Formas aceitas')}</td><td data-l="Mercado Livre">Cartão, Pix, boleto e saldo do Mercado Pago. ${ext('https://www.mercadolivre.com.br/l/promocoes', 'Formas aceitas')}</td></tr>
<tr><th scope="row">Frete</th><td colspan="2">Depende do CEP, do valor da compra e da assinatura (Prime na Amazon, Meli+ no Mercado Livre). O valor certo aparece no carrinho.</td></tr>
</tbody></table></div></div></section>
<section class="sec${comparaveis.length ? ' cinza' : ''}"><div class="wrap dicas"><h2>Só compare o que é igual</h2><ol><li>Marca, modelo e código do fabricante, que costumam estar na ficha técnica.</li><li>Voltagem, cor, tamanho e quantidade de peças.</li><li>Produto novo com produto novo, vendido com nota fiscal.</li><li>Prazo de entrega: às vezes compensa pagar um pouco mais para receber antes.</li></ol></div></section>
${vitrineML ? `<section class="sec${comparaveis.length ? '' : ' junto'}"><div class="wrap"><div class="cab"><div><h2>Procurar no Mercado Livre</h2><p>${comML.length ? `${comML.length} ${comML.length > 1 ? 'produtos da loja já têm' : 'produto da loja já tem'} botão do Mercado Livre. <a href="../produtos/?loja=ml">Ver só eles</a>.` : 'Os botões do Mercado Livre estão entrando aos poucos na página de cada produto. Por enquanto, use a nossa vitrine.'}</p></div></div><div class="lojas uma">${vitrineML}</div></div></section>` : ''}
<div class="wrap"><p class="nota fim-nota"><b>Publicidade.</b> Os botões das lojas são links de afiliado: se você comprar por eles, a Encaixe pode receber comissão da Amazon ou do Mercado Livre, sem custo a mais para você. <a href="../transparencia.html">Entenda</a></p></div>`,
});

/* ---------- catálogo completo, índice de categorias, departamentos e cômodos ---------- */
pagina({
  arq: 'produtos/index.html', r: '../', scripts: ['vitrine.js'], og: 'og/inicio.jpg', aba: 'produtos', mudou: ATUALIZADO,
  titulo: 'Todos os produtos da loja | Encaixe',
  desc: `Os ${TODOS.length} produtos da Encaixe em tecnologia, Apple, casa, beleza, roupas, academia, ferramentas e brinquedos, com filtros por categoria e loja.`,
  ld: [ldMigalhas([['Produtos', 'produtos/']])],
  corpo: `<section id="produtos"><div class="wrap">${migalhas('../', [['Produtos']])}
<div class="cab grande"><div><h1 id="titulo-grade">Todos os produtos</h1><p id="sub-grade">${TODOS.length} produtos para casa, trabalho e dia a dia. As imagens ilustram o produto; preço, cor e entrega você confere na loja.</p></div></div>
<div class="filtros seg" id="filtro-loja" role="group" aria-label="Filtrar por loja" hidden><span>Loja</span><button type="button" aria-pressed="true" data-loja="">Todas</button><button type="button" aria-pressed="false" data-loja="amazon">Amazon</button><button type="button" aria-pressed="false" data-loja="ml">Mercado Livre</button></div>
<div class="filtros" id="filtros" role="group" aria-label="Filtrar por categoria" hidden>${chips(['Tudo'], DEPS)}<span class="rot">Organizar:</span>${chips([], COMODOS)}</div>
${grade('../', [...NOVOS, ...sel, ...PRODUTOS.filter(p => !sel.includes(p))].slice(0,24), { h: 'h2', id: 'id="grade" data-filtro="Tudo" data-passo="24"', dados: p => ` data-id="${p.id}"` })}
<div class="vazio" id="vazio" hidden></div>
<div class="mais-linha" id="mais-linha"><button class="btn linha" id="ver-mais" type="button" hidden></button></div>
${vitrineML ? `<template id="sem-ml"><p>Os botões do Mercado Livre estão entrando aos poucos. Por enquanto, veja a nossa vitrine por lá.</p><div class="lojas uma">${vitrineML}</div></template>` : ''}
<div class="respiro"></div></div></section>`,
});
pagina({
  arq: 'categorias/index.html', r: '../', og: 'og/inicio.jpg', aba: 'categorias', mudou: ATUALIZADO, titulo: 'Categorias da loja | Encaixe', desc: 'Tecnologia, Apple, casa e cozinha, beleza, ferramentas, brinquedos, bebê e higiene, automotivos e organização por cômodo.',
  ld: [ldMigalhas([['Categorias', 'categorias/']])],
  corpo: `<div class="wrap">${migalhas('../', [['Categorias']])}
<div class="cab grande"><div><h1>Categorias</h1><p>Escolha por departamento ou pelo cômodo que você quer organizar.</p></div></div>
<div class="categorias deps grandes">${tijolosDep('../')}</div></div>
<section class="sec" id="organizacao"><div class="wrap"><div class="cab"><div><h2>Organização por cômodo</h2><p>${PRODUTOS.length} tipos de organizador e utilidade, com guias de como usar.</p></div><a class="seta" href="../guias/">Ver os guias</a></div>
<div class="categorias">${tijolosComodo('../')}</div></div></section>`,
});
const outros = (d, r) => `<section class="sec cinza"><div class="wrap"><div class="cab"><h2>Outros departamentos</h2><a class="seta" href="${r}categorias/">Ver todas as categorias</a></div><div class="categorias deps">${tijolosDep(r).split('\n  ').filter(x => !x.includes(`departamentos/${d.id}.html`)).join('\n  ')}</div></div></section>`;
/* blocos extras (extras.js) e separação por grupo ("grupo" do produto, na ordem de "grupos" do departamento) */
const EXTRAS = require('./extras.js'), secao = (tit, txt, corpo, { id = '', cinza } = {}) => `<section class="sec ${cinza ? 'cinza' : 'junto solta'}"${id ? ` id="${id}"` : ''}><div class="wrap"><div class="cab"><div><h2>${esc(tit)}</h2>${txt ? `<p>${esc(txt)}</p>` : ''}</div></div>\n${corpo}</div></section>`;
const porGrupo = (d, ps) => { const g = d.grupos || [], de = p => g.includes(p.grupo) ? p.grupo : '', nomes = [...g, ''].filter(n => ps.some(p => de(p) === n)); return nomes.filter(Boolean).length > 1 ? nomes.map(n => ({ id: 'g-' + (REGRAS.slug(n) || 'outros'), nome: n || 'Outros', ps: vitrineDe(ps.filter(p => de(p) === n)) })) : [] };   // grupo que não é deste departamento conta como "Outros"
const linhasDe = t => t.linhas.filter(l => existe(l[0])), kitsDe = k => k.lista.filter(x => x.itens.every(existe));
function extrasDe(id, r) {
  const x = EXTRAS[id]; if (!x) return { antes: '', depois: '', saltos: [] };
  const tabs = (x.tabelas || []).filter(t => linhasDe(t).length > 1), dq = x.destaque && x.destaque.itens.filter(existe), ks = x.kits ? kitsDe(x.kits) : [], li = x.lista && x.lista.itens.filter(i => !i[0] || existe(i[0]));
  const antes = dq && dq.length ? secao(x.destaque.titulo, x.destaque.texto, prateleira(r, dq.map(prod), x.destaque.titulo), { cinza: 1 }) : '';
  const depois = [
    ...tabs.map((t, i) => secao(t.titulo, '', `<div class="tab-caixa" tabindex="0" role="region" aria-label="${esc(t.titulo)}"><table class="tab larga"><thead><tr><th scope="col">Modelo</th>${t.colunas.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>\n${linhasDe(t).map(([p, ...v]) => `<tr><th scope="row"><a href="${r}produtos/${p}.html">${junto(prod(p).nome)}</a></th>${v.map((y, k) => `<td data-l="${esc(t.colunas[k])}">${esc(y)}</td>`).join('')}</tr>`).join('\n')}\n</tbody></table></div><p class="nota">${esc(t.nota)}</p>`, { id: t.id, cinza: !(i % 2) })),
    ks.length ? secao(x.kits.titulo, x.kits.texto, `<div class="kits">${ks.map(k => `<article class="kit">${k.itens.some(i=>piloto.resumo(prod(i))) ? '' : `<div class="fotos">${k.itens.map(i => foto(r, i, '(max-width:860px) 31vw, 135px', { alt: '' })).join('')}</div>`}<div class="txt"><h3>${esc(k.nome)}</h3><p>${esc(k.texto)}</p><ul>${k.itens.map(i => `<li><a href="${r}produtos/${i}.html">${esc(prod(i).nome)}${I.seta}</a></li>`).join('')}</ul></div></article>`).join('\n')}</div>`, { id: 'kits', cinza: 1 }) : '',
    li ? secao(x.lista.titulo, x.lista.texto, `<ol class="lista-pronta">${li.map(([p, nome, q, busca]) => `<li><span>${p ? `<a href="${r}produtos/${p}.html">${esc(nome)}</a>` : `<a href="${amazon({ id: '', busca })}" ${fora}>${esc(nome)}<span class="so-leitor"> (abre em outra aba)</span> ${I.fora}</a>`}<small>${esc(q)}</small></span></li>`).join('')}</ol>${li.some(i => !i[0]) ? '<p class="nota"><b>Publicidade.</b> Os itens com seta abrem a busca na Amazon, com link de afiliado.</p>' : ''}`, { id: x.lista.id, cinza: 1 }) : '',
    x.texto ? `<section class="sec"><div class="wrap dicas"><h2>${esc(x.texto.titulo)}</h2>${x.texto.p.map(t => `<p>${esc(t)}</p>`).join('')}</div></section>` : '',
  ].join('\n');
  return { antes, depois, saltos: [...tabs.map(t => [t.id, t.titulo]), ...(ks.length ? [['kits', x.kits.titulo]] : []), ...(li ? [[x.lista.id, x.lista.titulo]] : [])] };
}
for (const d of DEPARTAMENTOS) {
  const ps = NOVOS.filter(p => p.dep === d.id), fs4 = fotosDe(d).slice(0, (d.fotos || []).length === 3 && d.fotos.every(temFoto) ? 3 : 4), url = `departamentos/${d.id}.html`, gs = porGrupo(d, ps), ex = ps.length ? extrasDe(d.id, '../') : { antes: '', depois: '', saltos: [] };
  const guia=['infantil','ferramentas'].includes(d.id) && gs.length && ex.saltos.some(([id])=>id==='kits');
  const escolhas=guia ? `<div class="wrap guia-escolha" data-guia="${d.id}" hidden>
    <div class="guia-busca"><label for="busca-setor">${d.id==='infantil'?'Qual brincadeira você procura?':'O que falta na sua bancada?'}</label>
    <input type="search" id="busca-setor" placeholder="${d.id==='infantil'?'Ex. blocos, cartas ou triciclo':'Ex. trena, alicate ou chave'}" aria-label="Buscar em ${esc(d.nome)}" autocomplete="off"></div>
    <div class="guia-opcoes" role="group" aria-label="Filtrar por grupo"><button type="button" data-secao="" aria-pressed="true">Todos</button>
    ${gs.map(g=>`<button type="button" data-secao="${g.id}" aria-pressed="false">${esc(g.nome)}</button>`).join('')}</div>
    <div class="guia-rodape"><span role="status"></span><button type="button" hidden>Limpar filtros</button></div>
    ${d.id==='infantil'?'<p>As idades são sugestões. Confira a faixa etária da versão escolhida na embalagem.</p>':''}
  </div>` : '';
  pagina({
    arq: url, r: '../', og: ogDe('dep-' + d.id), categoria: d.id, mudou: ATUALIZADO, titulo: `${d.seo || d.titulo} | Encaixe`, desc: d.desc, semIndice: !ps.length,
    ld: [ldMigalhas([[d.nome, url]]), ldLista(d.titulo, d.desc, url, ps)],
    corpo: `<div class="wrap">${migalhas('../', [[d.nome]])}
${d.id==='tecnologia' ? `<div class="pl-tec-topo"><span class="pl-rotulo">${ps.length} produtos</span><h1>${esc(d.titulo)}</h1>
<p>Comece pelas conexões dos seus aparelhos. Para fones, confira o tipo de encaixe e a autonomia por carga. Para acessórios de mesa, confira as portas e o espaço disponível.</p></div>` : guia ? `<div class="guia-capa guia-${d.id}">
 <div class="guia-texto"><span>${ps.length} produtos</span><h1>${esc(d.titulo)}</h1><p>${esc(d.abre)}</p><a href="#kits">${d.id==='infantil'?'Ideias para brincar em família':'Escolher pelo projeto'}</a></div>
 <img src="../img/banner/guia-${d.id}.webp" width="1280" height="720" alt="${d.id==='infantil'?'Cozinha em miniatura e um chá de faz de conta':'Parafusadeira, trena, esquadro e chaves sobre uma bancada'}" fetchpriority="high">
</div>` : `<div class="capa-cat${d.larga ? '' : ' capa-dep'}"><div class="txt"><h1>${esc(d.titulo)}</h1><p>${esc(d.abre)}</p></div>${d.larga ? `<div class="foto">${larga('../', d.larga, '(max-width:860px) 92vw, 680px', { ja: 1, alt: d.larga_alt || '' })}</div>` : `<div class="mosaico" aria-hidden="true">${fs4.map((id, i) => foto('../', id, '(max-width:860px) 46vw, 330px', { alt: '', ja: i < 2 })).join('')}</div>`}</div>`}</div>
${d.id==='tecnologia' ? `<nav class="wrap pl-tec" aria-label="Escolher tecnologia"><a href="../#comparar-fones">Comparar fones ${I.seta}</a><a href="../produtos/?categoria=Tecnologia">Filtrar produtos ${I.seta}</a></nav>`:''}
${escolhas}
${d.id==='tecnologia' && !gs.length ? piloto.grupos(ps,grade) : gs.length ? `<div class="wrap"><nav class="saltos"  aria-label="Nesta página">${[...gs.map(g => [g.id, g.nome]), ...ex.saltos].map(([i, t]) => `<a href="#${i}">${esc(t)}</a>`).join('')}</nav></div>
${ex.antes}${gs.map(g => `<section class="sec curta" id="${g.id}"><div class="wrap"><div class="cab"><h2>${esc(g.nome)}</h2></div>\n${grade('../', g.ps,guia?{classe:' guia-lista'}:{})}</div></section>`).join('\n')}` : `${ex.antes}<section class="sec"><div class="wrap">${ps.length ? grade('../', vitrineDe(ps), { h: 'h2' }) : '<p class="vazio">Os produtos deste departamento estão chegando.</p>'}</div></section>`}
${ps.length ? ex.depois : ''}
${d.id === 'casa-e-cozinha' ? `<section class="sec junto"><div class="wrap"><div class="cab"><div><h2>Organização para a cozinha</h2><p>Potes, etiquetas e organizadores para o que já está em casa.</p></div><a class="seta" href="../categorias/cozinha.html">Ver tudo de cozinha</a></div>
${prateleira('../', PRODUTOS.filter(p => p.comodo === 'cozinha').slice(0, 10), 'Organização para a cozinha')}</div></section>` : ''}
${(d.dicas || []).length ? `<section class="sec junto solta"><div class="wrap dicas"><h2>Antes de comprar</h2><ol>${d.dicas.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div></section>` : ''}
${outros(d, '../')}`,
  });
}
for (const c of COMODOS) {
  const ps = [...PRODUTOS.filter(p => p.comodo === c.id), ...c.tambem.filter(existe).map(prod)], gs = c.guias.map(guia);
  pagina({
    arq: `categorias/${c.id}.html`, r: '../', og: ogDe('categoria-' + c.id), categoria: c.id, mudou: ATUALIZADO, titulo: `${c.seo} | Encaixe`, desc: c.desc,
    ld: [ldMigalhas([[c.nome, `categorias/${c.id}.html`]]), ldLista(c.titulo, c.desc, `categorias/${c.id}.html`, ps)],
    corpo: `<div class="wrap">${migalhas('../', [['Categorias', 'categorias/'], [c.nome]])}
<div class="capa-cat"><div class="txt"><h1>${esc(c.titulo)}</h1><p>${esc(c.abre)}</p></div><div class="foto">${larga('../', c.larga, '(max-width:860px) 92vw, 680px', { ja: 1 })}</div></div></div>
<section class="sec"><div class="wrap"><div class="cab"><div><h2>Produtos para ${esc({ 'cozinha': 'a cozinha', 'verao': 'o verão', 'guarda-roupa': 'o guarda-roupa', 'quarto': 'o quarto', 'sala-e-escritorio': 'a sala e o escritório', 'banheiro-e-lavanderia': 'o banheiro e a lavanderia' }[c.id] || c.nome.toLowerCase())}</h2><p>As imagens ilustram o tipo de produto. Modelo, preço e entrega você confere na loja.</p></div></div>
${grade('../', vitrineDe(ps))}</div></section>
<section class="sec cinza"><div class="wrap dicas"><h2>Antes de comprar</h2><ol>${c.dicas.map(d => `<li>${esc(d)}</li>`).join('')}</ol></div></section>
${gs.length ? `<section class="sec"><div class="wrap"><div class="cab"><h2>Guias para ${gs.length > 1 ? 'estes cantos' : 'este canto'}</h2><a class="seta" href="../guias/">Ver todos os guias</a></div><div class="guias">${gs.map(g => cartaoGuia('../', g)).join('\n')}</div></div></section>` : `<section class="sec"><div class="wrap"><div class="cab"><div><h2>Organize a casa em 7 dias</h2><p>Um canto por dia, com passo a passo e erros comuns.</p></div><a class="seta" href="../desafio.html">Fazer o Desafio 7 cantos</a></div><div class="guias">${['gaveta', 'pia', 'geladeira', 'despensa'].map(g => cartaoGuia('../', guia(g))).join('\n')}</div></div></section>`}`,
  });
}

/* ---------- produtos ---------- */
const porSecao = new Map(), porGrupoProduto = new Map();
for (const p of TODOS) {
  const secao = p.dep || p.comodo;
  for (const [indice,chave] of [[porSecao,secao],[porGrupoProduto,secao+'/'+p.grupo]]) {
    if(!indice.has(chave)) indice.set(chave,[]);
    indice.get(chave).push(p);
  }
}
for (const p of TODOS) {
  const c = catDe(p), g = p.guia && guia(p.guia), url = `produtos/${p.id}.html`, novo = !!p.dep, q = posicao(p), ls = lojasDe(p), nl = ls.length;
  const vizinhos = porSecao.get(p.dep || p.comodo), mesmos = [...(p.grupo ? porGrupoProduto.get((p.dep || p.comodo)+'/'+p.grupo).slice(0,5) : []), ...vizinhos.slice(0,5)].map(x => x.id);
  const juntos = [...p.combina, ...mesmos, ...DESTAQUES].filter((x, i, l) => x !== p.id && existe(x) && l.indexOf(x) === i).slice(0, 4).map(prod);
  const desc = piloto.porId(p) ? p.resumo : novo ? `${p.resumo} Veja os pontos fortes e o que conferir antes de comprar.` : `${p.resumo} Veja o que conferir antes de comprar e compare os preços na loja parceira.`;
  // A legenda abre as fotos do anúncio apenas quando há um destino individual.
  const anuncio = ls.find(l => l.id === 'ml') || (p.asin && ls.find(l => l.id === 'amazon')) || ls.find(l=>l.id==='shopee');
  const verFotos = anuncio ? `<a class="fotos-anuncio" data-loja="${anuncio.id}" href="${esc(anuncio.href)}" ${fora}>Ver fotos ${piloto.porId(p)?'do anúncio ':''}${anuncio.nome}${p.avisoVariante ? " (confira a versão)" : ""}<span class="so-leitor"> (link de afiliado, abre em outra aba)</span></a> · Link de afiliado` : '';
  const buscaAlternativa = p.asin && p.busca ? amazon({ ...p, asin: undefined }) : null;
  const orientacao = piloto.resumo(p);
  const t1 = `${p.nome}: ${novo ? 'o que conferir' : 'como escolher'} | Encaixe`;
  pagina({
    arq: url, r: '../', og: orientacao ? 'icone-180.png' : ogDe('produto-' + p.id), categoria: c.id, classe: 'com-fixo', scripts: comparavel(p) ? ['comparar.js'] : [], mudou: p.mudou || ATUALIZADO, titulo: t1.length > 70 ? `${p.nome} | Encaixe` : t1, desc,
    ld: [ldMigalhas([[c.nome, c.url], [p.nome, url]]), { '@type': 'WebPage', name: p.nome, description: desc, url: SITE + url, inLanguage: 'pt-BR', ...(p.foto || orientacao ? {} : { primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}${arqFoto(p.id, 1000)}`, width: V7.largura(arqFoto(p.id,1000)), height: V7.largura(arqFoto(p.id,1000),1) } }), isPartOf: { '@type': 'WebSite', name: 'Encaixe', url: SITE } }],
    corpo: `<div class="wrap">${migalhas('../', [[c.nome, c.url], [p.nome]])}
<div class="ficha">
  ${orientacao?piloto.detalhes(p,verFotos):`<figure class="fotona-caixa"><div class="fotona">${foto('../', p.id, '(max-width:860px) 92vw, 640px', { ja: 1 })}</div><figcaption>${fotoReferencia(p) ? `<a href="../creditos.html#foto-${p.id}">${esc(p.origem)}</a>. Confira o modelo, a cor e os itens incluídos no anúncio.` : p.foto ? 'Ainda não temos imagem deste produto.' : p.origem ? `${esc(p.origem)}. Confira no anúncio o modelo, a cor e os itens incluídos.` : novo ? 'Imagem ilustrativa criada pela Encaixe, sem vínculo com a marca.' : 'Imagem ilustrativa do tipo de produto, feita pela Encaixe. Marca, cor, medida e quantidade mudam em cada anúncio.'}${verFotos ? '<br>' + verFotos : ''}</figcaption></figure>`}
  <div>
    <a class="cat" href="../${c.url}">${esc(c.nome)}</a>
    <h1>${junto(p.nome)}</h1>
    <ul class="dados">${marcaDe(p) ? `<li>Marca: <b>${esc(marcaDe(p))}</b></li>` : ''}<li>Onde consultar · <b>${ls.map(l => l.id === 'ml' ? 'Mercado Livre' : l.id==='shopee' ? 'Shopee' : p.asin ? 'Amazon' : 'Busca na Amazon').join(' e ')}</b></li>${orientacao?'':`<li><b>${tipoLink(p)}</b></li>`}</ul>
    <p class="resumo">${esc(p.resumo)}</p>
    <p class="texto">${esc(p.texto)}</p>
    <ul class="bons">${p.bom.map(b => `<li>${I.certo}<span>${esc(b)}</span></li>`).join('')}</ul>
    ${temML(p) && p.avisoVariante ? `<p class="aviso-variante"><strong>Antes de escolher</strong> ${esc(p.avisoVariante)}</p>` : ''}
    <p class="aviso-compra">Podemos receber comissão. Confira preço, vendedor e frete na loja parceira. ${p.avisoVariante ? 'Verifique se as versões coincidem.' : p.ml && !p.asin && p.busca ? 'O Mercado Livre abre o anúncio. A Amazon mostra resultados de busca.' : p.shopee ? 'Confira a variante, a quantidade e a entrega na Shopee.' : temML(p) ? 'Veja as fotos do anúncio no Mercado Livre e confirme a quantidade antes de comprar.' : p.asin ? (buscaAlternativa ? 'O primeiro botão abre o produto. O segundo busca outras opções.' : 'O botão da Amazon abre a página do produto.') : 'A busca na Amazon mostra opções de diferentes modelos.'} <a href="../transparencia.html">Link de afiliado</a></p>
    <div class="comprar" id="comprar">${botoes(p)}${buscaAlternativa ? `<a class="btn outra" href="${buscaAlternativa}" ${fora}>Ver outras opções na Amazon<span class="so-leitor"> (abre em outra aba)</span></a>` : ''}</div>
    <a class="pl-relato" data-informar-problema href="mailto:${CONTATO.email}?subject=${encodeURIComponent('Revisar anúncio · '+p.id)}">Informar um problema no anúncio</a>
    ${V10.custoUnitario(p)}
    ${q ? `<p class="posicao" data-ate="${q.ate}">${I.podio}<span><b>Nº ${q.n} em ${esc(q.nome)}</b> entre os mais vendidos da Amazon em ${dataBR(q.data)}. ${listaOficial(q.lista, 'Ver a lista de agora')}</span></p>` : ''}
    <p class="destino"><b>Publicidade.</b> A Encaixe pode receber comissão por compras qualificadas, sem custo extra para você. Confira a variante e o preço no anúncio.</p>
    ${comparavel(p) ? `<details class="conta-ficha" id="comparar-ofertas">
      <summary>Qual loja sai mais em conta?</summary>
      <p>${esc(p.ml_prova)} Insira os preços, o frete e os descontos das duas lojas. Os valores ficam só nesta página.</p>
      ${formularioConta()}
      <a href="../comparar/#lojas">Ver regras de entrega e devolução</a>
    </details>` : ''}
    <section class="confira" aria-labelledby="confira"><h2 id="confira">Confira antes de comprar</h2><ul>${p.confira.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${p.asin ? `<p class="codigo">Código do produto na Amazon (ASIN): <b>${p.asin}</b></p>` : ''}</section>
  </div>
</div></div>
${g ? `<section class="sec junto"><div class="wrap"><div class="faixa"><div class="txt"><h2>${esc(g.h1)}</h2><p>${esc(g.desc)}</p><a class="btn escura" href="../guias/${g.id}.html">Ler o guia</a></div><div class="foto">${larga('../', g.foto, '(max-width:860px) 92vw, 700px', { alt: '' })}</div></div></div></section>` : ''}
<section class="sec junto"><div class="wrap"><div class="cab"><h2>Combina com</h2><a class="seta" href="../${c.url}">Ver tudo de ${esc(c.id === 'apple' ? c.nome : c.nome.toLowerCase())}</a></div>
${grade('../', juntos)}</div></section>
<div class="fixo${nl > 2 ? ' tripla':''}${nl > 1 ? ' dupla' : ''}" id="fixo">${ls.map((l, i) => `<a class="btn ${i ? 'outra' : 'compra'}" data-loja="${l.id}" href="${esc(l.href)}" ${fora}>${orientacao ? (l.id==='ml'?'Ver no Mercado Livre':p.asin?'Ver na Amazon':'Buscar na Amazon') : l.id === 'shopee' ? 'Ver na Shopee' : nl > 1 ? (l.id === "amazon" && !p.asin ? "Buscar na Amazon" : `Ver ${l.nome}`) : `Ver oferta${l.id === 'ml' || p.asin ? '' : 's'} ${l.nome} ${I.fora}`}<span class="so-leitor"> (abre em outra aba)</span></a>`).join('')}</div>`,
  });
}
// página de produto, departamento ou cômodo que saiu da loja não fica para trás
for (const [dir, lista] of [['produtos', TODOS], ['departamentos', DEPARTAMENTOS], ['categorias', COMODOS]]) {
  const vale = new Set(['index.html', ...lista.map(x => x.id + '.html')]);
  for (const f of fs.readdirSync(path.join(RAIZ, dir))) if (f.endsWith('.html') && !vale.has(f)) fs.unlinkSync(path.join(RAIZ, dir, f));
}

/* ---------- guias ---------- */
const serie = GUIAS.filter(g => g.dia).sort((a, b) => a.dia - b.dia);
for (const g of GUIAS) {
  const url = `guias/${g.id}.html`, r = '../';
  // "O que ajuda": cada item da lista vira um cartão com foto, página do produto e link da loja
  const corpo = fs.readFileSync(path.join(__dirname, 'conteudo', 'guias', g.id + '.html'), 'utf8').replace(/<ul class="lista-prod">([\s\S]*?)<\/ul>/, (_, l) => {
    const itens = [...l.matchAll(/<li data-produto="([\w-]+)"><span><strong>(.*?)<\/strong>: (.*?)<\/span><\/li>/g)].map(([, id, nome, texto]) => {
      const p = TUDO.find(x => x.id === id) || erro(`Guia ${g.id}: produto não existe: ${id}`);
      return p.ativo === false ? '' : `<li>${foto(r, p.id, '92px', { alt: '' })}<div><b><a href="${r}produtos/${p.id}.html">${nome}</a></b><p>${texto[0].toUpperCase() + texto.slice(1)}</p></div>${botoes(p, { peq: 1, so: 'amazon' })}</li>`;
    });
    if (itens.length !== (l.match(/<li\b/g) || []).length) erro('Item do guia não reconhecido em ' + g.id);
    return `<ul class="itens">\n${itens.filter(Boolean).join('\n')}\n</ul>`;
  });
  if (/lista-prod/.test(corpo)) erro('Lista de produtos não convertida em ' + g.id);
  const prox = g.dia && serie[g.dia];
  const seq = !g.dia ? 'Este guia é o bônus do <a href="../desafio.html">Desafio 7 cantos</a>.' : `Este guia é o dia ${g.dia} do <a href="../desafio.html">Desafio 7 cantos</a>.${prox ? ` Próximo: <a href="${prox.id}.html">${esc(prox.canto)}</a>.` : ' É o último canto do desafio.'}`;
  pagina({
    arq: url, r, og: `og/${g.id}.jpg`, tipo: 'article', aba: 'guias', mudou: ATUALIZADO, titulo: `${g.h1} | Encaixe`, desc: g.desc,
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
  arq: 'guias/index.html', r: '../', og: 'og/inicio.jpg', aba: 'guias', mudou: ATUALIZADO, titulo: 'Guias de organização para casa | Encaixe', desc: 'Passo a passo para organizar gaveta, guarda-roupa, geladeira, despensa, pia, banheiro e lavanderia, com o que ajuda em cada caso.',
  ld: [ldMigalhas([['Guias', 'guias/']])],
  corpo: `<div class="wrap">${migalhas('../', [['Guias']])}
<div class="cab grande"><div><h1>Guias de organização</h1><p>Passo a passo para organizar cada canto da casa, com os tipos de produto que ajudam em cada caso. Quer fazer em sequência? O <a href="../desafio.html">Desafio 7 cantos</a> põe os guias em ordem, um por dia.</p></div></div>
<div class="guias">${['gaveta', 'guarda-roupa', 'geladeira', 'despensa', 'pia', 'banheiro', 'lavanderia', 'verao'].map(g => cartaoGuia('../', guia(g), '', 'h2')).join('\n')}</div></div>
<div class="respiro"></div>
${faixaInsta('../', 'Um canto da casa por vez, no seu feed', `Cada guia vira um passo a passo em carrossel no perfil ${CONTATO.instaNome}, para salvar e consultar na hora de arrumar.`)}`,
});
const DESAFIO = 'Sete dias, sete cantos da casa. Um guia por dia, com passo a passo, erros comuns e o que ajuda em cada canto.';
pagina({
  arq: 'desafio.html', og: 'og/desafio.jpg', aba: 'guias', mudou: ATUALIZADO, titulo: 'Desafio 7 cantos: organize a casa em 7 dias | Encaixe', desc: DESAFIO,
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
  ['transparencia', 'Como ganhamos dinheiro', 'Como a Encaixe recebe comissões de afiliado e o que cada botão de compra abre na loja parceira.'],
  ['privacidade', 'Privacidade', 'Veja como a Encaixe trata os dados de navegação, os links de lojas parceiras e os favoritos salvos neste navegador.'],
  ['creditos', 'Créditos das imagens', 'Conheça os autores e as licenças das fotos de referência e a origem das ilustrações da Loja Encaixe.'],
];
for (const [arq, h1, desc, aba] of PAGINAS) {
  const campos = { ...CONTATO, aviso: AVISO }, t = fs.readFileSync(path.join(__dirname, 'conteudo', 'paginas', arq + '.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => campos[k] || erro('Campo desconhecido: ' + k));
  pagina({ arq: arq + '.html', og: 'og/inicio.jpg', aba, mudou: ATUALIZADO, titulo: `${h1} | Encaixe`, desc, ld: [ldMigalhas([[h1, arq + '.html']])], corpo: `<div class="wrap"><article class="artigo">\n${migalhas('', [[h1]])}\n<h1>${h1}</h1>\n${t.trim()}\n</article></div>` });
}
pagina({
  arq: '404.html', r: '/', og: 'og/inicio.jpg', semIndice: true, titulo: 'Página não encontrada | Encaixe', desc: 'A página que você procurou não existe na Encaixe.',
  corpo: `<div class="wrap"><div class="respiro"></div><div class="cab grande"><div><h1>Essa página não está no lugar</h1><p>O endereço que você abriu não existe ou mudou. Use a busca lá em cima ou escolha um caminho.</p></div></div>
<div class="acoes"><a class="btn escura" href="/">Ir para a página inicial</a><a class="btn linha" href="/categorias/">Ver as categorias</a></div>
<div class="respiro"></div><div class="cab"><h2>Comece por aqui</h2></div>${grade('/', [...maisVendidos.slice(0, 2), ...sel.slice(0, 2)])}<div class="respiro"></div></div>`,
});

require('./descobertas').publicar();
require('./semana').publicar();
V7.colecoes({RAIZ, TODOS, mapa, CONTATO, SITE, ATUALIZADO, esc, cartao:require('./base.js').cartao, amazon, temML});
/* ---------- mapa para os buscadores ---------- */
fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${mapa.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d || ATUALIZADO}</lastmod></url>`).join('\n')}\n</urlset>\n`);

/* ---------- conferência ---------- */
const faltam = [];
for (const p of TODOS) for (const t of [320, 640, 1000]) if (!fs.existsSync(path.join(RAIZ, arqFoto(p.id, t)))) faltam.push(arqFoto(p.id, t));
for (const f of new Set([...GUIAS.map(g => g.foto), ...COMODOS.map(c => c.larga), ...DEPS.map(d => d.larga).filter(Boolean), ...(AULAS ? ['b-volta-as-aulas-2'] : []), 'b-mais-vendidos', 'b-achadinhos', 'b-tendencias', 'b-ofertas', 'b-comparar'])) for (const t of [800, 1600]) if (!fs.existsSync(path.join(RAIZ, `img/larga/${f}-${t}.webp`))) faltam.push(`img/larga/${f}-${t}.webp`);
console.log(`${mapa.length + 1} páginas em ${dataBR(HOJE)}: ${TODOS.length} produtos (${ativas.length} com posição, ${comML.length} com Mercado Livre, ${comparaveis.length} no comparador), ${DEPARTAMENTOS.length} departamentos, ${COMODOS.length} cômodos, ${GUIAS.length} guias.`);
if (faltam.length) console.log(`Faltam ${faltam.length} imagens (rode tools/site/imagens.py): ${faltam.slice(0, 5).join(', ')}${faltam.length > 5 ? '…' : ''}`);
module.exports = { faltam, ofertasDoDia: fila };
