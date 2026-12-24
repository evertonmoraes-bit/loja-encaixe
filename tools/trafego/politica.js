// Travas do Encaixe AI Traffic. Nenhum robô passa por cima delas.
// Fontes lidas em 24/12/2026: políticas do Programa de Associados da Amazon.com.br (Requisitos 6(e), 6(f); Regulamento 2(c), 2(d), 2(e)).
// Mercado Livre: os termos não aceitam anúncio em buscador (Google, Bing, Shopping, YouTube) para link de afiliado; anúncio pago só em rede social. Lido em fontes de terceiros que citam as cláusulas: confirme na sua conta.
const fs = require('fs'), path = require('path'), REG = require('../../painel/regras.js');
const RAIZ = path.join(__dirname, '../..'), SITE = 'https://lojaencaixe.com.br/';
const limpa = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const MARCA_LOJA = /\b(am[ae]?z[oa]{0,2}[mn]\w*|kindle|alexa|echo dot|fire ?tv|prime video|audible|mercado ?(livre|libre|pago)|merc livre|meli|mercadolivre)\b/;
const PERSONAGEM = /\b(mario|stitch|minnie|mickey|pooh|snoopy|disney|marvel|barbie|frozen|pokemon|minecraft|hello kitty|homem aranha|harry potter)\b/;
const NEGATIVAS = ['amazon', 'amazom', 'amazn', 'kindle', 'alexa', 'prime', 'mercado livre', 'mercadolivre', 'meli', 'shopee', 'magalu', 'shein', 'aliexpress', 'grátis', 'usado', 'atacado', 'fornecedor', 'fábrica', 'vaga', 'emprego', 'pdf', 'molde', 'desenho para colorir', 'como fazer', 'conserto', 'reclame aqui', 'telefone', 'mario', 'stitch', 'disney', 'pooh', 'snoopy', 'minnie', 'barbie'];
const EXAGERO = /\b(o melhor|a melhor|garantid[oa]|imperdivel|clique aqui|100%|milagr|numero 1|n[ºo]? ?1)\b/;
const LIM = { titulo: 30, descricao: 90 };
const texto = (t, max) => { const e = [], s = limpa(t), p = REG.proibido(t); if (!t || !t.trim()) e.push('texto vazio'); if (t.length > max) e.push(`passou de ${max} letras`); if (p) e.push(`fala de ${p.nome}: “${p.trecho}”`); if (MARCA_LOJA.test(s)) e.push('usa marca da loja parceira'); if (PERSONAGEM.test(s)) e.push('usa marca de personagem'); if (EXAGERO.test(s)) e.push('promessa ou apelo que o Google recusa'); if (max === LIM.titulo && /!/.test(t)) e.push('título não pode ter exclamação'); if (/[A-ZÀ-Ú]{5,}/.test(t)) e.push('palavra toda em maiúsculas'); return e };
const palavra = p => { const s = limpa(p), e = []; if (MARCA_LOJA.test(s)) e.push('termo da Amazon ou do Mercado Livre é proibido em lance'); if (PERSONAGEM.test(s)) e.push('marca de personagem'); if (s.length < 3 || s.length > 80 || s.split(/\s+/).length > 10) e.push('tamanho fora do limite'); return e };
// Destino de anúncio de busca: só página da própria loja, que exista e não tenha link do Mercado Livre.
function destino(url, canal, raiz = RAIZ) {
  if (!String(url).startsWith(SITE)) return ['o anúncio precisa levar à Loja Encaixe, nunca direto à loja parceira'];
  let [arq, anc] = url.slice(SITE.length).split('#'); if (!arq || arq.endsWith('/')) arq += 'index.html';
  const f = path.resolve(raiz, arq); if (!f.startsWith(path.resolve(raiz) + path.sep) || !fs.existsSync(f)) return ['a página de destino não existe'];
  const h = fs.readFileSync(f, 'utf8'), e = [];
  if (anc && !h.includes(`id="${anc}"`)) e.push('a parte da página não existe');
  if (canal === 'google' && /https?:\/\/[^"']*(meli\.la|mercadoli(vre|bre)\.com)/.test(h)) e.push('a página tem link do Mercado Livre, que não aceita anúncio em buscador');
  if (!/<b>Publicidade<\/b>/.test(h)) e.push('a página não tem o aviso de publicidade'); return e;
}
function campanha(c, raiz) {
  const e = []; if (c.canal !== 'google') e.push('só há campanha paga preparada para o Google'); if (!(c.orcDia > 0)) e.push('sem orçamento diário');
  if (!/^ENCAIXE \| /.test(c.nome)) e.push('nome fora do padrão');
  for (const n of ['amazon', 'kindle']) if (!c.negativas.includes(n)) e.push(`falta a palavra negativa ${n}`);
  for (const g of c.grupos) {
    destino(g.url, c.canal, raiz).forEach(m => e.push(`${g.nome}: ${m}`)); if (!g.palavras.length) e.push(`${g.nome}: sem palavra-chave`);
    g.palavras.forEach(p => palavra(p).forEach(m => e.push(`${g.nome}: “${p}”: ${m}`)));
    for (const a of g.anuncios) { if (a.titulos.length < 3 || a.titulos.length > 15) e.push(`${g.nome}: precisa de 3 a 15 títulos`); if (a.descricoes.length < 2 || a.descricoes.length > 4) e.push(`${g.nome}: precisa de 2 a 4 descrições`); if (new Set(a.titulos.map(limpa)).size !== a.titulos.length) e.push(`${g.nome}: título repetido`); a.titulos.forEach(t => texto(t, LIM.titulo).forEach(m => e.push(`${g.nome}: “${t}”: ${m}`))); a.descricoes.forEach(t => texto(t, LIM.descricao).forEach(m => e.push(`${g.nome}: “${t}”: ${m}`))) }
  }
  return e;
}
module.exports = { RAIZ, SITE, NEGATIVAS, LIM, limpa, texto, palavra, destino, campanha };
