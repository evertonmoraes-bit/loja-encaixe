// Confere a loja inteira sem abrir a internet: dados, links de afiliado, avisos, páginas e imagens. Se algo estiver errado, termina com erro e a publicação não acontece.
// Uso: node tools/site/conferir.js        (depois de gerar.js; usado também em .github/workflows/pages.yml)
const fs = require('fs'), path = require('path'), RAIZ = path.resolve(__dirname, '..', '..');
const { TAG, PERFIL_ML } = require('../../config.js'), R = require('../../painel/regras.js'), { AVISO, HOJE, arqFoto } = require('./base.js'), { LOJA, TODOS, SITE } = require('./dados.js');
const TAG_DA_LOJA = 'lojaencaixe-20';   // ID de Associado da loja. Se um dia ele mudar de propósito, mude aqui e em config.js

const erros = [], n = { paginas: 0, amazon: 0, ml: 0, internos: 0, imagens: 0 }, erro = (onde, m) => { const t = `${onde}: ${m}`; if (!erros.includes(t)) erros.push(t) };
if (TAG !== TAG_DA_LOJA) erro('config.js', `o ID de Associado é ${TAG}, mas o da loja é ${TAG_DA_LOJA}`);

/* ---------- dados ---------- */
for (const c of ['produtos', 'departamentos', 'comodos', 'ofertas']) { const v = new Set(); for (const x of LOJA[c] || []) { if (!x.id || v.has(x.id)) erro('dados/loja.json', `${c}: id repetido ou vazio (${x.id})`); v.add(x.id) } }
const links = new Map();
for (const p of LOJA.produtos) {
  for (const e of R.produto(p, LOJA)) erro(`produto ${p.id}`, e.msg);
  if (p.ml) { if (links.has(p.ml)) erro(`produto ${p.id}`, `o link do Mercado Livre é o mesmo de ${links.get(p.ml)}`); links.set(p.ml, p.id); if (p.ml === PERFIL_ML) erro(`produto ${p.id}`, 'o link é o da vitrine, não o de um produto') }
}
for (const o of LOJA.ofertas || []) for (const e of R.oferta(o, TAG)) erro(`oferta ${o.titulo || o.id}`, e.msg);
for (const p of TODOS) for (const t of [320, 640, 1000]) if (!fs.existsSync(path.join(RAIZ, arqFoto(p.id, t)))) erro(`produto ${p.id}`, `falta a imagem ${arqFoto(p.id, t)}`);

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
  const botoes = [...bloco.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)]
    .filter(m => fixo ? m[1].startsWith('https://www.amazon.com.br/') : m[0].includes('data-loja="amazon"'));
  if (botoes.length !== 1) return erro(origem, p.id + ': esperado um botão Amazon em ' + rotulo);
  let alvo;
  try { alvo = new URL(des(botoes[0][1])) } catch { return erro(origem, p.id + ': endereço inválido em ' + rotulo) }
  const destino = p.asin ? alvo.pathname === '/dp/' + p.asin :
    alvo.pathname === '/s' && alvo.searchParams.getAll('k').length === 1 && alvo.searchParams.get('k') === p.busca;
  if (!destino || alvo.origin !== 'https://www.amazon.com.br' || alvo.searchParams.getAll('tag').join() !== TAG_DA_LOJA)
    erro(origem, p.id + ': destino diferente do cadastro em ' + rotulo);
}
const arqGrade = 'produtos/index.html', cartoes = new Map();
if (existe(arqGrade)) {
  const grade = html(arqGrade).match(/<ul\b[^>]*id="grade"[^>]*>([\s\S]*?)<\/ul>/)?.[1] || '';
  for (const m of grade.matchAll(/<li\b[^>]*data-id="([^"]+)"[^>]*>[\s\S]*?<\/li>/g)) {
    if (cartoes.has(m[1])) erro(arqGrade, 'cartão repetido: ' + m[1]);
    cartoes.set(m[1], m[0]);
  }
}
if (cartoes.size !== TODOS.length) erro(arqGrade, 'a quantidade de cartões difere do catálogo ativo');
for (const p of TODOS) {
  const ficha = 'produtos/' + p.id + '.html', cartao = cartoes.get(p.id) || '';
  if (!cartao.includes('href="../' + ficha + '"')) erro(arqGrade, 'falta o caminho da ficha de ' + p.id);
  conferirDestino(p, cartao, arqGrade, 'cartão');
  if (!existe(ficha)) { erro(ficha, 'ficha ausente'); continue }
  const pagina = html(ficha);
  for (const id of ['comprar', 'fixo']) {
    const area = pagina.split('id="' + id + '"')[1]?.split('</div>')[0] || '';
    conferirDestino(p, area, ficha, id, id === 'fixo');
  }
}
// sites de fora que não são loja: rede social, contato, leis e a privacidade do GitHub
const OUTROS = /^https:\/\/((www\.)?instagram\.com\/loja\.encaixe\/?$|wa\.me\/|www\.gov\.br\/|docs\.github\.com\/)/;   // na página de créditos valem todos os sites das licenças
for (const f of paginas) {
  n.paginas++; const t = html(f), painel = f.startsWith('painel/'), dir = path.posix.dirname(f), absoluta = f === '404.html';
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
      } else if (h.startsWith(SITE)) erro(f, `use o endereço interno: ${h}`); else if (!OUTROS.test(h) && !(f === 'creditos.html' && u.protocol === 'https:')) erro(f, `site de fora não previsto: ${h}`);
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

const resumo = `${n.paginas} páginas, ${TODOS.length} produtos, ${n.amazon} links da Amazon com ${TAG_DA_LOJA}, ${n.ml} links do Mercado Livre, ${n.internos} links internos e ${n.imagens} arquivos conferidos`;
if (avisos.length && require.main === module) console.log(`Apple, ${avisos.length} para revisar (não impede a publicação):\n${avisos.map(a => ' - ' + a).join('\n')}`);
if (erros.length) { console.log(`${resumo}.\n${erros.length} problema(s):\n${erros.slice(0, 60).map(e => ' - ' + e).join('\n')}${erros.length > 60 ? `\n … e mais ${erros.length - 60}` : ''}`); if (require.main === module) process.exit(1) }
else console.log(`${resumo}: tudo certo.`);
module.exports = { erros, n, resumo, HOJE };
