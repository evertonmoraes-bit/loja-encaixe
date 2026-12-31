// Peças usadas por todas as páginas: moldura, cartões, botões das lojas, vitrines. Quem monta as páginas é gerar.js.
const fs = require('fs'); const path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const { LOJAS, OFERTAS, PERFIL_ML, CHAT_IA } = require('../../config.js');
const { SITE, CONTATO, COMODOS, DEPARTAMENTOS, LISTAS, TUDO, TODOS, FOTO, GUIAS } = require('./dados.js');

const erro = m => { throw new Error(m) };
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const porId = new Map(TODOS.map(p=>[p.id,p])), cadastro = new Map(TUDO.map(p=>[p.id,p]));
const prod = id => porId.get(id) || erro('Produto não existe: ' + id);
const existe = id => porId.has(id);
const guia = id => GUIAS.find(g => g.id === id) || erro('Guia não existe: ' + id);
const catDe = p => p.dep ? { ...DEPARTAMENTOS.find(d => d.id === p.dep), url: `departamentos/${p.dep}.html` } : { ...COMODOS.find(c => c.id === p.comodo), url: `categorias/${p.comodo}.html` };

/* ---------- datas ---------- */
// "hoje" no horário de Brasília. HOJE=2027-01-10 node tools/site/gerar.js simula outro dia.
const HOJE = process.env.HOJE || new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const NDIA = Math.floor(Date.parse(HOJE) / 864e5), VALE = 14;   // por quantos dias uma posição na lista de mais vendidos continua no site
const soma = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const dataBR = d => d.split('-').reverse().join('/');
const gira = (l, n) => { const k = l.length ? (NDIA * n) % l.length : 0; return [...l.slice(k), ...l.slice(0, k)] };   // muda a ordem a cada dia

/* ---------- links das lojas ---------- */
const { destinos } = require('../../vitrine.js');
const lojasDe = p => destinos(p, LOJAS);
const amazon = p => { const l = lojasDe(p).find(x => x.id === 'amazon'); return l ? esc(l.href) : '' };
const temML = p => lojasDe(p).some(l => l.id === 'ml');
const comparavel = p => p.asin && p.ml_igual === 'sim' && temML(p);
const acaoCurta = (l, p) => l.id === 'ml' ? 'Ver no Mercado Livre' : acao(l, p);
const acao = (l, p) => l.id === 'shopee' ? 'Ver na Shopee' : l.id === 'amazon' && !p.asin ? 'Buscar na Amazon' : l.id === 'amazon' ? 'Ver preço na Amazon' : l.id==='ml' ? 'Ver no Mercado Livre' : `Ver oferta${l.id === 'ml' || (l.id === 'amazon' && p.asin) ? '' : 's'} ${l.nome}`;
const fora = 'target="_blank" rel="noopener sponsored"';

/* ---------- posição na lista oficial ---------- */
const posicao = p => p.posicao && LISTAS[p.posicao.lista] && p.posicao.data <= HOJE && NDIA - Math.floor(Date.parse(p.posicao.data) / 864e5) <= VALE ? { ...p.posicao, nome: LISTAS[p.posicao.lista].nome, curto: LISTAS[p.posicao.lista].curto || LISTAS[p.posicao.lista].nome, ate: soma(p.posicao.data, VALE) } : null;
const maisVendidos = TODOS.filter(p => p.posicao && LISTAS[p.posicao.lista]).sort((a, b) => a.posicao.n - b.posicao.n || Object.keys(LISTAS).indexOf(a.posicao.lista) - Object.keys(LISTAS).indexOf(b.posicao.lista));
const CONSULTA = maisVendidos.map(p => p.posicao.data).sort().pop() || '';

/* ---------- peças ---------- */
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
const I = {
  fora: svg('<path d="M8 6h10v10M18 6 6 18"/>'), seta: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'), lupa: svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'), certo: svg('<path d="M5 12.5 10 17.5 19.5 7"/>'),
  insta: svg('<rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/>', ' width="19" height="19"'),
  sacola: svg('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>'), preco: svg('<path d="M4 12.5V5h7.5L20 13.5 13.5 20 4 12.5Z"/><circle cx="8.3" cy="9" r="1.2" fill="currentColor" stroke="none"/>'),
  lista: svg('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.2V3h6v1.2M8.7 11l1.4 1.4 2.4-2.6M8.7 16.4l1.4 1.4 2.4-2.6M15 11.4h.6M15 16.8h.6"/>'), elo: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>'),
  casa: svg('<path d="M4 11.5 12 5l8 6.500V20h-5.500v-5h-5v5H4v-8.500Z"/>'), podio: svg('<path d="M9 20V6h6v14M9 11H3.500v9h17v-6H15"/>'), grade: svg('<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>'),
};
const marca = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="6.5" fill="none" stroke="currentColor" stroke-width="4.5"/><rect x="11" y="11" width="10" height="10" rx="1.8" fill="#059669"/></svg>';
const fotoReferencia = p => p.origem?.startsWith('Foto de referência de ');
const fotoCompacta = p => !!p && ['achados', 'selecao8', 'descobertas'].includes(p.colecao) && !p.foto && !p.ext && !fs.existsSync(path.join(RAIZ, 'img/produtos', p.id + '-640.webp'));
const arqFoto = (id, t) => { const p = cadastro.get(id) || {}; if (fotoCompacta(p)) t = 320; return `img/produtos/${p.foto || id}-${t}.${!p.foto && p.ext || 'webp'}` };   // "foto": imagem padrão da loja; "ext": foto enviada pelo painel em aparelho que não grava WebP
const junto = t => esc(t).replace(/\bWi-Fi\b/g, '<span class="nq">Wi-Fi</span>');
const foto = (r, id, sizes, { alt, ja } = {}) => fotoCompacta(cadastro.get(id)) ? `<img src="${r}${arqFoto(id,320)}" data-original="${r}${arqFoto(id,320)}" width="${require("./versao7").dimensoes(id)[0]}" height="${require("./versao7").dimensoes(id)[1]}" alt="${esc(alt === undefined ? (FOTO[id] || '') : alt)}" ${ja ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : `<img src="${r}${arqFoto(id, 640)}" srcset="${[320, 640, 1000].map(t => `${r}${arqFoto(id, t)} ${t}w`).join(', ')}" sizes="${sizes}" width="640" height="640" alt="${esc(alt === undefined ? (FOTO[id] || '') : alt)}"${ja ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
const larga = (r, id, sizes, { alt, ja } = {}) => `<img src="${r}img/larga/${id}-800.webp" srcset="${r}img/larga/${id}-800.webp 800w, ${r}img/larga/${id}-1600.webp 1600w" sizes="${sizes}" width="1600" height="900" alt="${esc(alt === undefined ? (FOTO[id] || '') : alt)}"${ja ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
const G4 = '(max-width:640px) 46vw, (max-width:1080px) 30vw, 290px';
const ogDe = arq => fs.existsSync(path.join(RAIZ, 'og', arq + '.jpg')) ? `og/${arq}.jpg` : 'og/inicio.jpg';

// botões das lojas: o primeiro é o verde; os outros, contornados
const botoes = (p, { peq, so } = {}) => lojasDe(p).filter(l => !so || l.id === so).map((l, i) => `<a class="btn ${i ? 'outra' : 'compra'}${peq ? ' peq' : ''}" data-loja="${l.id}" href="${esc(l.href)}" ${fora}${peq ? ` aria-label="${acao(l, p)}: ${esc(p.nome)} (abre em outra aba)"` : ''}>${peq ? acaoCurta(l, p) : acao(l, p)} ${I.fora}${peq ? '' : '<span class="so-leitor"> (abre em outra aba)</span>'}</a>`).join('');

// marca: só a que está escrita no nome do produto. Acessório "para iPhone" não é da Apple, então fica sem marca.
const MARCAS = ['MTX', 'NIG Brinquedos', 'Devir', 'Grow', 'Samsung', 'JBL', 'Logitech', 'Tapo', 'Soundcore', 'Roku', 'Epson', 'Kingston', 'ELG', 'Philips Walita', 'Stanley', 'Electrolux', 'Mondial', 'Elgin', 'Oster', 'Tramontina', 'Lyor', 'Nivea', 'Elseve', 'Dove', 'La Roche-Posay', 'CeraVe', 'Lola', 'Cetaphil', 'Neutrogena', 'Clear Men', 'WAP', 'Sparta', 'Scotch', 'Force Line', 'WD-40', 'Vonder', 'Clamper', 'Mor', 'Duracell', 'Sanremo', 'Cif', 'Finish', 'Lysoform', 'Scott', 'Pato', 'LEGO', 'Play-Doh', 'UNO', 'Fisher-Price', 'Bellacotton', 'Mibee', 'Glaco', 'Honey-Can-Do', 'Mega Bloks', 'Hot Wheels', 'Pampers', 'Huggies', 'MamyPoko', 'Turma da Mônica'];
const marcaDe = p => { const n = ` ${p.nome.replace(/[:,]/g, ' ')} `; return /^Echo /.test(p.nome) ? 'Amazon' : p.dep === 'apple' ? (/ para iPhone /.test(n) ? '' : 'Apple') : MARCAS.find(m => n.includes(` ${m} `)) || '' };
const tipoLink = p => p.shopee ? 'Anúncio na Shopee' : temML(p) ? 'Anúncio no Mercado Livre' : p.asin ? (p.busca || fotoReferencia(p) ? 'Link direto' : 'Modelo exato') : 'Busca na Amazon';   // com ASIN o botão abre a página do produto; sem ele, uma busca
// ordem da vitrine: primeiro quem abre o modelo exato; depois, as fotos realistas antes dos desenhos 3D. Fraldas ficam na ordem de tamanho.
const vitrineDe = ps => ps.some(p => p.grupo === 'Fraldas') ? ps : ps.map((p, i) => [(p.asin ? 0 : fotoReferencia(p) || /inteligência artificial/.test(p.origem || '') || p.dep === 'apple' ? 1 : 2), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);

function cartao(r, p, { extra = '', h = 'h3', selo = '', so } = {}) {
  const ajuda = require('./piloto').cartao(p,r);
  return `<li class="prod"${require("./versao7").atributos(p,esc)}${extra}>
  ${ajuda ? '' : `
  <span class="moldura">${foto(r, p.id, G4, { alt: '' })}${fotoReferencia(p) ? '<small class="foto-referencia">Foto de referência</small>' : ''}</span>`}
  <div class="corpo">${selo || `<span class="cat">${esc((p.colecao==='selecao8' && p.categoria ? p.categoria+' · '+p.grupo : marcaDe(p) || p.grupo || p.cat))}</span>`}
  <${h}><a href="${r}produtos/${p.id}.html">${junto(p.nome)}</a></${h}>
  ${ajuda || `<p>${esc(p.resumo)}</p>`}</div>
  <div class="pe">${ajuda ? '<span class="tipo">Ver fotos no anúncio</span>' : so === 'ml' ? '<span class="tipo">Mercado Livre</span>' : p.asin && ["achados","selecao8"].includes(p.colecao) && !p.ext && !p.foto ? '<span class="tipo exato">Link direto · Imagem ilustrativa</span>' : require("./versao7").faixa(p) || `<span class="tipo${p.asin ? ' exato' : ''}">${["selecao8","descobertas"].includes(p.colecao) && !p.asin ? "Imagem ilustrativa" : tipoLink(p)}</span>`}${botoes(p, { peq: 1, so })}<small class="legenda-afiliado">Link de afiliado</small></div>
</li>`;
}
const seloPos = p => { const q = posicao(p); return q ? `<span class="pos" data-ate="${q.ate}">Nº ${q.n} em ${esc(q.curto)}</span>` : `<span class="cat">${esc(marcaDe(p) || p.cat)}</span>` };
const grade = (r, ps, { classe = '', id = '', dados, selo, ...o } = {}) => `<ul class="grade${classe}"${id ? ` ${id}` : ''}>\n${ps.map(p => cartao(r, p, { ...o, selo: selo ? selo(p) : '', extra: dados ? dados(p) : '' })).join('\n')}\n</ul>`;
const prateleira = (r, ps, nome, o) => `<div class="rola-caixa">${grade(r, ps, { ...o, classe: ' rola', id: `data-rola="${esc(nome)}"` })}</div>`;
const cartaoGuia = (r, g, rotulo, h = 'h3') => `<a class="guia" href="${r}guias/${g.id}.html"><span class="moldura">${larga(r, g.foto, '(max-width:640px) 92vw, (max-width:1080px) 46vw, 290px', { alt: '' })}</span><small>${esc(rotulo || g.cat)}</small><${h}>${esc(rotulo ? g.canto : g.h1)}</${h}><p>${esc(g.curto)}</p></a>`;
const tijolo = (r, c, url, img) => `<a class="categoria" href="${r}${url}"><span class="moldura">${foto(r, img, '(max-width:860px) 30vw, 190px', { alt: '' })}</span><span class="nome">${esc(c.nome)}</span><small>${esc(c.curto)}</small></a>`;
const temFoto = id => existe(id) && !prod(id).foto;   // produto com imagem própria; os outros mostram o aviso "Imagem indisponível"
const fotosDe = d => { const l = [...(d.fotos || []), ...TODOS.filter(p => p.dep === d.id).map(p => p.id)].filter((x, i, l) => existe(x) && l.indexOf(x) === i), c = l.filter(temFoto); return (c.length ? c : l.slice(0, 1)).slice(0, 4) };
const DEPS = DEPARTAMENTOS.filter(d => TODOS.some(p => p.dep === d.id));   // departamento sem produto não aparece no menu
const tijolosDep = r => [...DEPS.map(d => tijolo(r, d, `departamentos/${d.id}.html`, fotosDe(d)[0])), tijolo(r, { nome: 'Organização', curto: 'Potes, cabides e caixas' }, 'categorias/#organizacao', 'potes')].join('\n  ');
const tijolosComodo = r => COMODOS.map(c => tijolo(r, c, `categorias/${c.id}.html`, c.foto)).join('\n  ');
const siga = `<a class="siga" href="${CONTATO.insta}" target="_blank" rel="noopener"><span class="avatar">${marca}</span><span class="quem"><b>${CONTATO.instaNome}</b><small>Organização para casa</small></span><em>Seguir<span class="so-leitor"> no Instagram</span></em></a>`;
const mural = r => `<div class="mural" aria-hidden="true">${['potes', 'cabides', 'copo', 'prateleira', 'colmeia', 'panelas', 'lencois', 'cestoorg'].filter(existe).map(i => foto(r, i, '(max-width:860px) 22vw, 130px', { alt: '' })).join('')}</div>`;
const faixaInsta = (r, titulo, texto, id = '') => `<section class="sec junto"${id ? ` id="${id}"` : ''}><div class="wrap"><div class="insta escuro"><div><h2>${titulo}</h2><p>${texto}</p><a class="btn claro" href="${CONTATO.insta}" target="_blank" rel="noopener">${I.insta} Seguir ${CONTATO.instaNome}</a></div>${mural(r)}</div></div></section>`;
const migalhas = (r, itens) => `<nav class="migalhas" aria-label="Você está em"><a href="${r || './'}">Início</a>${itens.map(([t, u]) => `<span aria-hidden="true">/</span>${u ? `<a href="${r}${u}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}`).join('')}</nav>`;
const ldMigalhas = itens => ({ '@type': 'BreadcrumbList', itemListElement: [['Início', ''], ...itens].map(([t, u], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: SITE + u })) });
const ldLista = (nome, desc, url, ps) => ({ '@type': 'CollectionPage', name: nome, description: desc, url: SITE + url, inLanguage: 'pt-BR', mainEntity: { '@type': 'ItemList', numberOfItems: ps.length, itemListElement: ps.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.nome, url: `${SITE}produtos/${p.id}.html` })) } });
const ORG = { '@type': 'Organization', '@id': SITE + '#loja', name: 'Encaixe', alternateName: 'Loja Encaixe', url: SITE, logo: SITE + 'icone-512.png', description: 'Guias de compra e comparações de produtos da Amazon e do Mercado Livre.', sameAs: [CONTATO.insta] };
const atalho = (url, t, d, extra = '') => `<a class="loja" href="${esc(url)}" ${fora}${extra}><span><b>${t}</b><span>${d}</span></span><i>${I.fora}</i></a>`;

/* ---------- vitrines ---------- */
const VITRINES = [
  { id: 'mais-vendidos', nome: 'Mais vendidos', cor: 'azul', foto: 'b-mais-vendidos', linha: 'Da lista oficial da Amazon', ver: 'Ver a lista' },
  { id: 'achadinhos', nome: 'Achadinhos', cor: 'claro', foto: 'b-achadinhos', linha: 'Pequenos, úteis, resolvem', ver: 'Ver todos' },
  { id: 'tendencias', nome: 'Tendências', cor: 'ceu', foto: 'b-tendencias', linha: 'O que o verão pôs em alta', ver: 'Ver em alta' },
  { id: 'ofertas', nome: 'Ofertas', cor: 'ouro', foto: 'b-ofertas', linha: 'Direto na página da loja', ver: 'Ver ofertas' },
];
const vitrines = r => `<div class="vits">${VITRINES.map((v, i) => `<a class="vit vit-${v.cor}" href="${r}${v.id}/">${larga(r, v.foto, '(max-width:860px) 86vw, 620px', { alt: '', ja: 0 })}<span class="txt"><b>${v.nome}</b><small>${v.linha}</small><em>${v.ver} ${I.seta}</em></span></a>`).join('\n  ')}</div>`;
const capaVitrine = (r, id, h1, texto, alt) => { const v = VITRINES.find(x => x.id === id) || { cor: 'claro', foto: 'b-' + id }; return `<div class="capa-cat capa-vit vit-${v.cor}"><div class="txt"><h1>${h1}</h1><p>${texto}</p></div><div class="foto">${larga(r, v.foto, '(max-width:860px) 92vw, 900px', { ja: 1, alt })}</div></div>` };

/* ---------- moldura de todas as páginas ---------- */
const AVISO = 'Como participante do Programa de Associados da Amazon, sou remunerado pelas compras qualificadas efetuadas.';   // frase pedida pela Amazon: não mude
let V; // o endereço do estilo e dos scripts muda junto com o arquivo: ninguém vê a página nova com o estilo antigo guardado no navegador
const versao = f => `${f}?v=${require('crypto').createHash('sha256').update(fs.readFileSync(path.join(RAIZ, f))).digest('hex').slice(0, 10)}`;
const mapa = [];
function pagina({ arq, r = '', titulo, desc, og, tipo = 'website', ld, corpo, aba = '', categoria = '', classe = '', busca = '', semIndice, scripts = [], mudou }) {
  V = V || Object.fromEntries(['site.css', 'site.js', 'config.js', 'catalogo.js', 'comparar.js', 'vitrine.js', 'inicio.js', 'inicio.css', 'escolha.css', 'busca-piloto.css', 'funil-local.js'].map(f => [f, versao(f)]));
  const url = SITE + arq.replace(/(^|\/)index\.html$/, '$1'), ini = r || './', aqui = k => k === aba || k === categoria ? ' aria-current="page"' : '';
  const menu = [['Produtos', `${r}produtos/`, 'produtos'], ['Comparar', `${r}comparar/`, 'comparar', 1], ['Guias', `${r}guias/`, 'guias'], ['Dúvidas', `${ini}#duvidas`, 'duvidas', 1], ['Sobre', `${r}sobre.html`, 'sobre', 1]];
  const abas = [['Início', ini, 'inicio', I.casa], ['Mais vendidos', `${r}mais-vendidos/`, 'mais-vendidos', I.podio], ['Categorias', `${r}categorias/`, 'categorias', I.grade], ['Ofertas', `${r}ofertas/`, 'ofertas', I.preco]];
  const html = `<!DOCTYPE html>
<!-- Página gerada por tools/site/gerar.js. Não edite aqui: produtos e links ficam em dados/loja.json (painel da loja); IDs de afiliado, em config.js. -->
<html lang="pt-BR" data-versao="10.0" data-raiz="${r}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'${typeof CHAT_IA==='string' && /^https:\/\/[a-z0-9.-]+\/api\/chat$/.test(CHAT_IA) ? ' '+new URL(CHAT_IA).origin : ''}; object-src 'none'; base-uri 'self'; form-action 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
${semIndice ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}${busca ? `\n<meta name="claude:search" content="${esc(busca)}">` : ''}
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Encaixe">
<meta property="og:title" content="${esc(titulo.replace(/ \| Encaixe$/, ''))}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${og}">
<meta property="og:image:width" content="${og==='icone-180.png'?180:og==='img/banner/v8.webp'?1983:1200}">
<meta property="og:image:height" content="${og==='icone-180.png'?180:og==='img/banner/v8.webp'?793:630}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0F172A">
<link rel="icon" href="${r}icone.svg" type="image/svg+xml">
<link rel="icon" href="${r}icone-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="${r}icone-180.png">
<link rel="preload" href="${r}fontes/instrument.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r}fontes/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}${V['site.css']}">
<link rel="stylesheet" href="${r}${V['escolha.css']}">
<link rel="stylesheet" href="${r}${V['busca-piloto.css']}">${arq === 'index.html' ? `\n<link rel="stylesheet" href="${V['inicio.css']}">` : ''}
${['config.js', 'catalogo.js', ...scripts.filter(f=>f==='vitrine.js'), 'site.js', ...scripts.filter(f=>f!=='vitrine.js'), 'funil-local.js'].map(f => `<script src="${r}${V[f]}" defer></script>`).join('\n')}${ld ? `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body${classe ? ` class="${classe}"` : ''}>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<aside class="aviso" id="topo" aria-label="Publicidade: links de afiliado"><div class="wrap"><b>Publicidade</b> · ${AVISO} Links do Mercado Livre também podem gerar comissão. <a href="${r}transparencia.html">Saiba mais</a></div></aside>
<header class="topo">
  <div class="wrap topo-in">
    <a class="logo" href="${ini}" aria-label="Encaixe, página inicial">${marca}encaixe</a>
    <form class="busca" role="search" action="${r}produtos/" method="get">
      <label class="so-leitor" for="busca">Buscar produto</label>
      <input id="busca" name="busca" type="search" placeholder="Buscar: fone, potes, air fryer" autocomplete="off" enterkeyhint="search">
      <button type="submit" aria-label="Buscar">${I.lupa}</button>
      <div class="sugestoes" id="sugestoes" hidden></div>
      <span class="so-leitor" id="busca-aviso" role="status"></span>
    </form>
    <nav class="menu" aria-label="Principal">${menu.map(([t, u, k, some]) => `<a${some ? ' class="some"' : ''} href="${u}"${aqui(k)}>${t}</a>`).join('')}</nav>
    <a class="seguir" href="${CONTATO.insta}" target="_blank" rel="noopener" aria-label="Seguir a Encaixe no Instagram">${I.insta}<span>Seguir</span></a>
  </div>
</header>
<nav class="cats" aria-label="Vitrines e categorias"><div class="wrap">${VITRINES.map(v => `<a${v.id === 'ofertas' ? ' class="of"' : ''} href="${r}${v.id}/"${aqui(v.id)}>${v.nome}</a>`).join('')}${DEPS.map(d => `<a href="${r}departamentos/${d.id}.html"${aqui(d.id)}>${esc(d.nome)}</a>`).join('')}<a href="${r}categorias/#organizacao"${COMODOS.some(c => c.id === categoria) ? ' aria-current="true"' : ''}>Organização</a></div></nav>

<main id="conteudo">
${corpo.trim()}
</main>

<footer class="rodape escuro">
  <div class="wrap cols">
    <div>
      <a class="logo" href="${ini}">${marca}encaixe</a>
      <p>Indicações de produtos e guias de organização para casa. A venda, a entrega e a devolução são feitas pela loja parceira.</p>
      <p><b>Publicidade.</b> ${AVISO} Compras qualificadas pelos links do Mercado Livre também podem gerar comissão.</p>
    </div>
    <div><h2>Comprar</h2><ul>${VITRINES.map(v => `<li><a href="${r}${v.id}/">${v.nome}</a></li>`).join('')}<li><a href="${r}comparar/">Comparar lojas</a></li><li><a href="${r}produtos/">Todos os produtos</a></li></ul></div>
    <div><h2>Categorias</h2><ul>${DEPS.map(d => `<li><a href="${r}departamentos/${d.id}.html">${esc(d.nome)}</a></li>`).join('')}</ul></div>
    <div><h2>Organização</h2><ul>${COMODOS.map(c => `<li><a href="${r}categorias/${c.id}.html">${esc(c.nome)}</a></li>`).join('')}<li><a href="${r}guias/">Guias</a></li><li><a href="${r}desafio.html">Desafio 7 cantos</a></li></ul></div>
    <div><h2>Encaixe</h2><ul><li><a href="${r}sobre.html">Sobre a Encaixe</a></li><li><a href="${r}transparencia.html#criterios">Como selecionamos</a></li><li><a href="${r}transparencia.html">Como ganhamos dinheiro</a></li><li><a href="${r}privacidade.html">Privacidade</a></li><li><a href="${r}creditos.html">Créditos das imagens</a></li><li><a href="${ini}#duvidas">Dúvidas</a></li></ul></div>
    <div><h2>Atendimento</h2><ul><li><a href="${CONTATO.whatsLink}" target="_blank" rel="noopener">WhatsApp ${CONTATO.whats}</a></li><li><a href="mailto:${CONTATO.email}">${CONTATO.email}</a></li><li><a href="${CONTATO.insta}" target="_blank" rel="noopener">Instagram ${CONTATO.instaNome}</a></li></ul></div>
  </div>
  <div class="wrap"><div class="fim"><span>© 2026 Encaixe</span><span>CNPJ ${CONTATO.cnpj}</span><span>Imagens ilustrativas criadas pela Encaixe, sem vínculo com as marcas. Preço e modelo são os da loja parceira.</span></div></div>
</footer>
${/com-fixo/.test(classe) ? '' : `<nav class="abas" aria-label="Atalhos">${abas.map(([t, u, k, i]) => `<a href="${u}"${aqui(k)}>${i}<span>${t}</span></a>`).join('')}</nav>`}
<aside class="chat-assistente" id="chat-assistente" aria-label="Assistente da Encaixe">
  <button class="chat-abrir" id="chat-abrir" type="button" aria-controls="chat-painel" aria-expanded="false">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 10h8M8 14h5"/></svg>
    <span>Ajuda da Encaixe</span>
  </button>
  <section class="chat-painel" id="chat-painel" hidden aria-labelledby="chat-titulo">
    <header>
      <div><span class="chat-status" aria-hidden="true"></span><h2 id="chat-titulo">Assistente Encaixe</h2></div>
      <button id="chat-fechar" type="button" aria-label="Fechar conversa">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </header>
    <div class="chat-mensagens" id="chat-mensagens" role="log" aria-live="polite" aria-relevant="additions">
      <p class="chat-boas-vindas">Posso ajudar a encontrar um produto ou explicar o que conferir antes da compra.</p>
      <p class="chat-privacidade">Esta ajuda consulta o catálogo no seu aparelho.  <a href="${r}privacidade.html">Privacidade</a></p>
      <div class="chat-sugestoes" aria-label="Perguntas sugeridas">
        <button type="button" data-chat-pergunta="Qual iPhone é melhor para mim?">Qual iPhone escolher?</button>
        <button type="button" data-chat-pergunta="Quero organizar uma gaveta pequena">Organizar uma gaveta</button>
      </div>
    </div>
    <form class="chat-form" id="chat-form">
      <label class="so-leitor" for="chat-input">Sua pergunta</label>
      <textarea id="chat-input" name="mensagem" rows="1" maxlength="500" placeholder="Ex.: preciso de um organizador para despensa" autocomplete="off"></textarea>
      <button type="submit" aria-label="Enviar mensagem">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>
      </button>
    </form>
  </section>
</aside>
</body>
</html>
`;
  const f = path.join(RAIZ, arq); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, require("./versao7").montar(html, {arq, r, V, categoria, TODOS, esc, cartao, grade, PERFIL_ML, temML, amazon, fora}));
  if (!semIndice) mapa.push([url, mudou]);
}

module.exports = { CONTATO, fs, path, RAIZ, LOJAS, OFERTAS, PERFIL_ML, erro, esc, prod, existe, guia, catDe, HOJE, NDIA, VALE, soma, dataBR, gira, lojasDe, amazon, temML, comparavel, acao, fora, posicao, maisVendidos, CONSULTA, svg, I, marca, arqFoto, junto, DEPS, fotoReferencia, foto, larga, ogDe, botoes, marcaDe, tipoLink, vitrineDe, cartao, seloPos, grade, prateleira, cartaoGuia, tijolo, temFoto, fotosDe, tijolosDep, tijolosComodo, siga, mural, faixaInsta, migalhas, ldMigalhas, ldLista, ORG, atalho, VITRINES, vitrines, capaVitrine, AVISO, pagina, mapa };
