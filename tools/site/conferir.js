// Confere a loja inteira sem abrir a internet: dados, links de afiliado, avisos, páginas e imagens. Se algo estiver errado, termina com erro e a publicação não acontece.
// Uso: node tools/site/conferir.js        (depois de gerar.js; usado também em .github/workflows/pages.yml)
const fs = require('fs'), path = require('path'), RAIZ = path.resolve(__dirname, '..', '..');
const { TAG, PERFIL_ML } = require('../../config.js'), R = require('../../painel/regras.js'), { AVISO, HOJE, arqFoto, lojasDe } = require('./base.js'), { LOJA, TODOS, SITE, CONTATO } = require('./dados.js');
const TAG_DA_LOJA = 'lojaencaixe-20';   // ID de Associado da loja. Se um dia ele mudar de propósito, mude aqui e em config.js

const erros = [], n = { paginas: 0, amazon: 0, shopee: 0, ml: 0, internos: 0, imagens: 0 }, erro = (onde, m) => { const t = `${onde}: ${m}`; if (!erros.includes(t)) erros.push(t) };
if (TAG !== TAG_DA_LOJA) erro('config.js', `o ID de Associado é ${TAG}, mas o da loja é ${TAG_DA_LOJA}`);

/* ---------- dados ---------- */
for (const c of ['produtos', 'departamentos', 'comodos', 'ofertas']) { const v = new Set(); for (const x of LOJA[c] || []) { if (!x.id || v.has(x.id)) erro('dados/loja.json', `${c}: id repetido ou vazio (${x.id})`); v.add(x.id) } }
const links = new Map();
for (const p of LOJA.produtos) {
  for (const e of R.produto(p, LOJA)) erro(`produto ${p.id}`, e.msg);
  if (p.ml) { if (links.has(p.ml)) erro(`produto ${p.id}`, `o link do Mercado Livre é o mesmo de ${links.get(p.ml)}`); links.set(p.ml, p.id); if (p.ml === PERFIL_ML) erro(`produto ${p.id}`, 'o link é o da vitrine, não o de um produto') }
}
for (const o of LOJA.ofertas || []) for (const e of R.oferta(o, TAG)) erro(`oferta ${o.titulo || o.id}`, e.msg);
/* ---------- fotos dos produtos ativos ---------- */
// Lê a estrutura do WebP estático, sem decodificar os pixels. Mesmo com VP8X
// (metadados ou transparência), é preciso conferir o cabeçalho VP8 ou VP8L.
function dimensoesWebP(b) {
  const tipo = i => b.toString('latin1', i, i + 4);
  if (b.length < 20 || tipo(0) !== 'RIFF' || tipo(8) !== 'WEBP' || b.readUInt32LE(4) !== b.length - 8)
    throw Error('cabeçalho ou tamanho RIFF/WebP inválido');
  let tela, quadro;
  for (let i = 12; i < b.length;) {
    if (i + 8 > b.length) throw Error('cabeçalho de bloco incompleto');
    const nome = tipo(i), tam = b.readUInt32LE(i + 4), inicio = i + 8;
    i = inicio + tam + (tam & 1);
    if (i > b.length || ((tam & 1) && b[i - 1])) throw Error('bloco WebP incompleto ou com preenchimento inválido');
    if (nome === 'VP8X') {
      if (inicio !== 20 || tam !== 10 || (b[inicio] & 2)) throw Error('esperada uma imagem WebP estática');
      tela = [1 + b.readUIntLE(inicio + 4, 3), 1 + b.readUIntLE(inicio + 7, 3)];
    }
    if (nome !== 'VP8 ' && nome !== 'VP8L') continue;
    if (quadro) throw Error('mais de um quadro WebP');
    if (nome === 'VP8 ') {
      if (tam <= 10 || (b[inicio] & 1) || b.readUIntBE(inicio + 3, 3) !== 0x9d012a ||
          (b.readUIntLE(inicio, 3) >>> 5) > tam - 10) throw Error('quadro VP8 inválido');
      quadro = [b.readUInt16LE(inicio + 6) & 0x3fff, b.readUInt16LE(inicio + 8) & 0x3fff];
    } else {
      if (tam <= 5 || b[inicio] !== 0x2f || (b[inicio + 4] & 0xe0)) throw Error('quadro VP8L inválido');
      const bits = b.readUInt32LE(inicio + 1);
      quadro = [1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff)];
    }
  }
  if (!quadro || !quadro[0] || !quadro[1]) throw Error('sem quadro WebP válido');
  if (tela && (tela[0] !== quadro[0] || tela[1] !== quadro[1])) throw Error('dimensões VP8X divergentes');
  return quadro;
}
const { dimensoes } = require('./versao7.js'), fotos = new Map(), webps = new Set(), larguras = [320, 640, 1000];
n.compactas = 0;
for (const p of TODOS) {
  const onde = 'produto ' + p.id, arquivos = larguras.map(t => arqFoto(p.id, t));
  const compacta = arquivos[0] === arquivos[1], tamanho = compacta ? dimensoes(p.id) : [640, 640];
  fotos.set(p.id, { arquivos, compacta, tamanho });
  if (compacta) {
    n.compactas++;
    if (fs.existsSync(path.join(RAIZ, 'img/produtos', p.id + '-1000.webp')))
      erro(onde, 'há imagem de 1000 px sem a variante de 640 px');
  }
  for (const [i, arq] of arquivos.entries()) {
    if (compacta && i > 0) continue;
    const local = path.join(RAIZ, arq);
    if (!fs.existsSync(local)) { erro(onde, 'falta a imagem ' + arq); continue }
    // O painel também aceita JPG quando o navegador não consegue gravar WebP.
    if (!arq.endsWith('.webp') || webps.has(arq)) continue;
    webps.add(arq);
    const t = larguras[i], [w, h] = compacta ? tamanho : [t, t];
    try {
      const [largura, altura] = dimensoesWebP(fs.readFileSync(local));
      if (largura !== w || altura !== h) erro(onde, `${arq} mede ${largura}×${altura} px, esperado ${w}×${h} px`);
    } catch (e) { erro(onde, arq + ' — ' + e.message) }
  }
}
n.webp = webps.size;

/* ---------- imagens da Apple: cada uma tem de ser do modelo anunciado ---------- */
// dados/imagens-apple.json guarda, por produto: nome, marca, palavras do modelo e da geração, cores oficiais e a imagem aprovada (sha256 do arquivo de 1000 px).
// Imagem repetida ou sem origem para a publicação. Diferença de cadastro só gera aviso, para o painel nunca travar.
const FICHAS = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados', 'imagens-apple.json'), 'utf8')), avisos = [], usada = new Map(), crypto = require('crypto');
const limpo = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), partes = t => limpo(t).split(/[^a-z0-9]+/);
for (const p of TODOS.filter(p => p.dep === 'apple' || FICHAS[p.id])) {
  const f = FICHAS[p.id], av = m => avisos.push(`${p.id}: ${m}`);
  if (!f) { av('produto novo na Apple sem ficha em dados/imagens-apple.json'); continue }
  if (p.nome !== f.nome) av(`o nome mudou de "${f.nome}" para "${p.nome}"`);
  const falta = f.termos.filter(x => !partes(p.nome).includes(x)); if (falta.length) av(`o nome não cita ${falta.join(', ')}`);
  if (p.asin) { if (p.asin !== f.asin) av(`ASIN ${p.asin} ainda não conferido com o modelo`) } else { const b = f.termos.filter(x => !partes(p.busca).includes(x)); if (b.length) av(`a busca do botão não cita ${b.join(', ')}`) }
  if (p.foto) { if (p.foto !== 'indisponivel') erro(`produto ${p.id}`, `usa a imagem de outro produto (${p.foto})`); continue }
  if (!p.origem) { erro(`produto ${p.id}`, 'imagem sem origem: use a imagem certa do modelo ou "foto": "indisponivel"'); continue }
  const arq = path.join(RAIZ, arqFoto(p.id, 1000)); if (!fs.existsSync(arq)) continue;
  const h = crypto.createHash('sha256').update(fs.readFileSync(arq)).digest('hex');
  if (usada.has(h)) erro(`produto ${p.id}`, `mesma imagem de ${usada.get(h)}`); usada.set(h, p.id);
  if (!f.foto || f.foto.sha256 !== h) av('imagem trocada e ainda não conferida com o modelo');
  if (f.foto && f.foto.cor && f.cores && !f.cores.includes(f.foto.cor)) erro(`produto ${p.id}`, `a cor da imagem (${f.foto.cor}) não existe neste modelo`);
}

/* ---------- páginas ---------- */
const FORA = new Set(['.git', '.github', 'tools', 'node_modules', 'dados', 'fotos', 'fontes', 'img', 'og', 'posts']);
const paginas = []; (function anda(d) { for (const e of fs.readdirSync(path.join(RAIZ, d), { withFileTypes: true })) { const f = path.posix.join(d, e.name); if (e.isDirectory()) { if (!FORA.has(e.name)) anda(f) } else if (e.name.endsWith('.html')) paginas.push(f) } })('');
const des = t => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const ler = {}, html = f => ler[f] = ler[f] || fs.readFileSync(path.join(RAIZ, f), 'utf8'), ids = {}, idsDe = f => ids[f] = ids[f] || new Set([...html(f).matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const existe = f => fs.existsSync(path.join(RAIZ, f)), titulos = new Map();
// Uma tag válida não basta se o botão aponta para outro produto.
// Analisa a grade, o botão principal da ficha e o botão fixo do celular.
function conferirDestino(p, bloco, origem, rotulo, fixo = false) {
  const ml = lojasDe(p).find(l => l.id === 'ml');
  const destinosShopee = [...bloco.matchAll(/<a\b[^>]*data-loja="shopee"[^>]*href="([^"]+)"[^>]*>/g)];
  if (p.shopee ? destinosShopee.length !== 1 || des(destinosShopee[0][1])!==p.shopee : destinosShopee.length)
    erro(origem, p.id + ': destino Shopee divergente em ' + rotulo);
  const parceiros = [...bloco.matchAll(/<a\b[^>]*data-loja="(ml|amazon)"[^>]*href="([^"]+)"[^>]*>/g)];
  const linksML = parceiros.filter(m => m[1] === 'ml');
  if (ml ? linksML.length !== 1 || parceiros[0] !== linksML[0] || des(linksML[0][2]) !== ml.href : linksML.length)
    erro(origem, p.id + ': confira o destino e a prioridade do Mercado Livre em ' + rotulo);
  const botoes = [...bloco.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)]
    .filter(m => fixo ? m[1].startsWith('https://www.amazon.com.br/') : m[0].includes('data-loja="amazon"'));
  if (!p.asin && !p.busca && p.shopee && !botoes.length) return;
  if (botoes.length !== 1) return erro(origem, p.id + ': esperado um botão Amazon em ' + rotulo);
  let alvo;
  try { alvo = new URL(des(botoes[0][1])) } catch { return erro(origem, p.id + ': endereço inválido em ' + rotulo) }
  const destino = p.asin ? alvo.pathname === '/dp/' + p.asin :
    alvo.pathname === '/s' && alvo.searchParams.getAll('k').length === 1 && alvo.searchParams.get('k') === p.busca;
  if (!destino || alvo.origin !== 'https://www.amazon.com.br' || alvo.searchParams.getAll('tag').join() !== TAG_DA_LOJA)
    erro(origem, p.id + ': destino diferente do cadastro em ' + rotulo);
}
// A imagem precisa corresponder ao próprio produto na grade e na ficha.
function conferirFoto(p, bloco, origem, ficha) {
  const { arquivos, compacta, tamanho } = fotos.get(p.id);
  // Exigir a identificação da ficha em vez de aceitar um ilustrativo no piloto.
  const guia = require('./piloto').resumo(p);
  if (guia) {
    const trecho = ficha ? bloco.match(/<figure class="fotona-caixa decisao">[\s\S]*?<\/figure>/)?.[0] : bloco;
    if(!trecho?.includes('data-sem-foto="'+p.id+'"') || /<img\b/.test(trecho) ||
       (ficha && !trecho.includes('class="fotos-anuncio"'))) erro(origem,p.id+': guia ou destino das fotos divergentes');
    return;
  }
  const tag = ficha ? bloco.match(/class="fotona"[^>]*>\s*(<img\b[^>]*>)/)?.[1] : bloco.match(/<img\b[^>]*>/)?.[0];
  if (!tag) return erro(origem, p.id + ': imagem ausente');
  const a = Object.fromEntries([...tag.matchAll(/\s([\w-]+)="([^"]*)"/g)].map(m => [m[1], des(m[2])]));
  if (a.src !== '../' + arquivos[1] || +a.width !== tamanho[0] || +a.height !== tamanho[1])
    erro(origem, p.id + ': caminho ou dimensões da foto divergentes');
  if (ficha && (!a.alt?.trim() || a.alt !== p.alt)) erro(origem, p.id + ': texto alternativo diferente do cadastro ou vazio');
  if (compacta) {
    if (a.srcset || a['data-original'] !== a.src) erro(origem, p.id + ': miniatura com ampliação ou variantes incorretas');
  } else {
    const esperado = arquivos.map((arq, i) => '../' + arq + ' ' + larguras[i] + 'w');
    const lista = (a.srcset || '').split(',').map(s => s.trim());
    if (!a.sizes?.trim() || lista.length !== esperado.length || !esperado.every(x => lista.includes(x)))
      erro(origem, p.id + ': variantes responsivas incorretas');
  }
}
const arqGrade = 'produtos/index.html', cartoes = new Map();
if (existe(arqGrade)) {
  const grade = html(arqGrade).match(/<ul\b[^>]*id="grade"[^>]*>([\s\S]*?)<\/ul>/)?.[1] || '';
  for (const m of grade.matchAll(/<li\b[^>]*data-id="([^"]+)"[^>]*>[\s\S]*?<\/li>/g)) {
    if (cartoes.has(m[1])) erro(arqGrade, 'cartão repetido: ' + m[1]);
    cartoes.set(m[1], m[0]);
  }
}
// Reproduz todos os cartões incrementais com o código e o índice servidos ao navegador.
const indice = JSON.parse(html('catalogo.js').split('const CATALOGO = ').slice(1).join('const CATALOGO = ').trim().slice(0,-1));
const ordem = html(arqGrade).match(/data-ordem="([^"]+)"/)?.[1].split(' ') || [];
if (ordem.length !== TODOS.length || indice.length !== TODOS.length || new Set(ordem).size !== TODOS.length ||
    [...cartoes.keys()].join(' ') !== ordem.slice(0,24).join(' ')) erro(arqGrade,'ordem ou página inicial incompleta');
const idsAtivos = new Set(ordem);
for (const p of indice) {
  if (!idsAtivos.has(p.id)) erro(arqGrade,'falta item na ordem do catálogo');
  const cartao = require('../../vitrine').cartao(p,require('../../config').LOJAS);
  if (cartoes.has(p.id) && cartoes.get(p.id) !== cartao) erro(arqGrade,'cartão estático divergente: '+p.id);
  if ([...cartao.matchAll(/<a [^>]*data-loja=[^>]*>/g)].some(m=>!m[0].includes('rel="noopener sponsored"') || !m[0].includes('target="_blank"'))) erro(arqGrade,'atribuição ausente em '+p.id);
  cartoes.set(p.id,cartao);
}
if (cartoes.size !== TODOS.length) erro(arqGrade, 'a quantidade de cartões difere do catálogo ativo');
for (const p of TODOS) {
  const ficha = 'produtos/' + p.id + '.html', cartao = cartoes.get(p.id) || '';
  if (!cartao.includes('href="../' + ficha + '"')) erro(arqGrade, 'falta o caminho da ficha de ' + p.id);
  conferirDestino(p, cartao, arqGrade, 'cartão');
  conferirFoto(p, cartao, arqGrade, false);
  if (!existe(ficha)) { erro(ficha, 'ficha ausente'); continue }
  const pagina = html(ficha);
  conferirFoto(p, pagina, ficha, true);
  for (const id of ['comprar', 'fixo']) {
    const area = pagina.split('id="' + id + '"')[1]?.split('</div>')[0] || '';
    conferirDestino(p, area, ficha, id, id === 'fixo');
  }
}
// sites de fora que não são loja: rede social, contato, leis e a privacidade do GitHub
const OUTROS = /^https:\/\/(wa\.me\/|www\.gov\.br\/|docs\.github\.com\/)/;   // na página de créditos valem todos os sites das licenças
for (const f of paginas) {
  n.paginas++; const t = html(f), painel = f.startsWith('painel/'), dir = path.posix.dirname(f), absoluta = f === '404.html';
  if (!painel && (!t.includes('href="' + CONTATO.insta + '"') || !t.includes(CONTATO.instaNome))) erro(f, 'falta o link ou nome do Instagram da loja');
  if (/@instagram(Url|Nome)@/.test(t)) erro(f, 'campo do Instagram sem preencher');
  for (const [destino] of t.matchAll(/https?:\/\/(?:www\.)?instagram\.com\/[^"<>\s]*/gi)) {
    if (destino !== CONTATO.insta) erro(f, 'perfil divergente do Instagram: ' + destino);
  }
  const tit = (t.match(/<title>([^<]+)<\/title>/) || [])[1]; if (!tit) erro(f, 'sem título'); else if (titulos.has(tit)) erro(f, `mesmo título de ${titulos.get(tit)}`); titulos.set(tit, f);
  if (!/<meta name="description" content="[^"]{20,}"/.test(t)) erro(f, 'sem descrição');
  if (painel) { if (!/name="robots" content="noindex/.test(t)) erro(f, 'o painel não pode aparecer nos buscadores') }
  else {
    if ((t.match(/<h1[\s>]/g) || []).length !== 1) erro(f, 'precisa ter um título principal (h1)');
    if (t.split(AVISO).length < 3 || !/<b>Publicidade<\/b>/.test(t)) erro(f, 'falta o aviso de afiliado');
    const visivel = t.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' '); if (/R\$\s*\d/.test(visivel)) erro(f, 'tem preço escrito'); if (/\d\s*% (off|de desconto)/i.test(visivel)) erro(f, 'tem desconto escrito');
    if (/undefined|\[object|NaN/.test(visivel)) erro(f, 'tem um campo vazio');
  }
  for (const [, a] of t.matchAll(/<a\s([^>]*)>/g)) {
    const h = des((a.match(/href="([^"]*)"/) || [])[1] || ''), rel = (a.match(/rel="([^"]*)"/) || [])[1] || '';
    if (/^https?:/.test(h)) {
      let u; try { u = new URL(h) } catch (_) { erro(f, `endereço quebrado: ${h}`); continue }
      const pago = () => { if (!/\bsponsored\b/.test(rel) || !/\bnoopener\b/.test(rel) || !/target="_blank"/.test(a)) erro(f, `link de afiliado sem marcação: ${h}`) };
      if (/(^|\.)(amazon\.[a-z.]+|amzn\.\w+|a\.co)$/.test(u.hostname)) {
        if (u.pathname.startsWith('/gp/help/')) continue; n.amazon++; pago();
        if (u.hostname !== 'www.amazon.com.br' || u.searchParams.getAll('tag').join() !== TAG_DA_LOJA) erro(f, `link da Amazon sem o identificador ${TAG_DA_LOJA}: ${h}`);
        const m = u.pathname.match(/^\/dp\/(.+)$/); if (m && !R.ASIN.test(m[1])) erro(f, `ASIN errado: ${h}`);
      } else if (/(^|\.)(mercadoli(vre|bre)\.[a-z.]+|meli\.la)$/.test(u.hostname)) {
        if (/^www\.mercadolivre\.com\.br$/.test(u.hostname) && /^\/(ajuda|l)\//.test(u.pathname)) continue; n.ml++; pago(); if (h !== PERFIL_ML && R.lerML(h).link !== h) erro(f, `link do Mercado Livre sem o seu código: ${h}`);
      } else if (u.hostname === 's.shopee.com.br') {
        n.shopee++; pago();
        if (!require('../../painel/global-hunter').linkValido(h) || !TODOS.some(p=>p.shopee===h)) erro(f,'Link Shopee não aprovado no cadastro');
      } else if (Object.entries(require('./piloto').itens).some(([id,item])=>f==='produtos/'+id+'.html' && item.fonte===h)) {
        if(!rel.includes('noopener')) erro(f,'falta proteção na fonte técnica');
      } else if (h.startsWith(SITE)) erro(f, `use o endereço interno: ${h}`); else if (h !== CONTATO.insta && !OUTROS.test(h) && !(f === 'creditos.html' && u.protocol === 'https:')) erro(f, `site de fora não previsto: ${h}`);
    } else if (/^(mailto|tel):/.test(h)) continue;
    else if (painel && h.startsWith('#')) continue;
    else {
      n.internos++; const [cam, anc] = h.replace(/\?.*?(?=#|$)/, '').split('#'); let alvo = cam ? (cam.startsWith('/') ? cam.slice(1) : path.posix.join(dir, cam)) : f; if (cam && (cam.endsWith('/') || alvo === '.' || alvo === '')) alvo = path.posix.join(alvo, 'index.html'); alvo = alvo.replace(/^\.\//, '');
      if (absoluta && cam && !cam.startsWith('/')) erro(f, `a página 404 precisa de endereço que comece com /: ${h}`);
      if (!existe(alvo)) erro(f, `página que não existe: ${h}`); else if (anc && alvo.endsWith('.html') && !idsDe(alvo).has(anc) && !['duvidas', 'topo'].includes(anc)) erro(f, `âncora que não existe: ${h}`); else if (anc && ['duvidas', 'topo'].includes(anc) && !idsDe(alvo).has(anc)) erro(f, `âncora que não existe: ${h}`);
    }
  }
  const arquivos = new Set([...t.matchAll(/<(?:img|script|source)\s[^>]*?src="([^"]+)"/g), ...t.matchAll(/<link\s[^>]*?rel="(?:stylesheet|icon|preload|apple-touch-icon)"[^>]*?href="([^"]+)"/g), ...t.matchAll(/<link\s[^>]*?href="([^"]+)"[^>]*?rel="(?:stylesheet|icon)"/g)].map(m => m[1])); for (const m of t.matchAll(/srcset="([^"]+)"/g)) for (const x of m[1].split(',')) arquivos.add(x.trim().split(' ')[0]);
  for (const a of arquivos) { n.imagens++; const c = a.replace(/\?.*$/, ''); if (/^https?:/.test(c)) erro(f, `arquivo de outro site: ${a}`); else if (!existe(c.startsWith('/') ? c.slice(1) : path.posix.join(dir, c))) erro(f, `arquivo que não existe: ${a}`) }
  for (const m of t.matchAll(/<meta property="og:image" content="([^"]+)"/g)) if (!existe(m[1].replace(SITE, ''))) erro(f, `imagem de compartilhamento não existe: ${m[1]}`);
  for (const m of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]) } catch (_) { erro(f, 'dados para buscadores quebrados') }
}
const noMapa = new Set();
for (const m of fs.readFileSync(path.join(RAIZ, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) { let a = m[1].replace(SITE, ''); if (!a || a.endsWith('/')) a += 'index.html'; noMapa.add(a); if (!existe(a)) erro('sitemap.xml', `página que não existe: ${m[1]}`) }
for (const f of paginas) if (!noMapa.has(f) && !/<meta name="robots" content="noindex/.test(fs.readFileSync(path.join(RAIZ, f), 'utf8'))) erro(f, 'página que sobrou: não faz mais parte da loja');

const resumo = `${n.paginas} páginas, ${TODOS.length} produtos, ${n.webp} arquivos WebP de produtos, ${n.compactas} produtos só com miniatura, ${n.amazon} links da Amazon com ${TAG_DA_LOJA}, ${n.ml} links do Mercado Livre, ${n.shopee} links da Shopee, ${n.internos} links internos e ${n.imagens} arquivos conferidos`;
if (avisos.length && require.main === module) console.log(`Apple, ${avisos.length} para revisar (não impede a publicação):\n${avisos.map(a => ' - ' + a).join('\n')}`);
if (erros.length) { console.log(`${resumo}.\n${erros.length} problema(s):\n${erros.slice(0, 60).map(e => ' - ' + e).join('\n')}${erros.length > 60 ? `\n … e mais ${erros.length - 60}` : ''}`); if (require.main === module) process.exit(1) }
else console.log(`${resumo}: tudo certo.`);
module.exports = { erros, n, resumo, HOJE };
