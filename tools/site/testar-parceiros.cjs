// Após gerar.js: node tools/site/testar-parceiros.cjs [raiz da loja gerada]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const ler = arquivo => fs.readFileSync(path.join(raiz, arquivo), 'utf8');
const { TAG, PERFIL_ML, LOJAS } = require(path.join(raiz, 'config.js'));
const vitrine = require(path.join(raiz, 'vitrine.js'));
const { lerML } = require(path.join(raiz, 'painel/regras.js'));
const ativos = JSON.parse(ler('dados/loja.json')).produtos.filter(p => p.ativo !== false);
const pares = new Map();
assert.equal(TAG, 'lojaencaixe-20');
assert(ativos.length, 'Catálogo ativo vazio');

// Teste em memória mesmo antes de a conta gerar o primeiro link.
{
  const ficha = {id:'ensaio', busca:'consulta local', shopee:'destino local'};
  const ordem = p => vitrine.destinos(p, LOJAS).map(l => l.id);
  assert(vitrine.direto(ficha) && vitrine.direto(ficha, 'shopee'));
  assert(!vitrine.direto(ficha, 'amazon') && !vitrine.direto(ficha, 'ml'));
  assert(!vitrine.direto({busca:'consulta local'}));
  assert.deepEqual(ordem(ficha), ['shopee', 'amazon']);
  assert.deepEqual(ordem({...ficha, ml:'outro destino'}), ['ml','shopee','amazon']);
  assert.deepEqual(ordem({...ficha, asin:'B000000000'}), ['amazon','shopee']);
}

function amazon(href, asin, busca, onde) {
  const u = new URL(href);
  assert(u.origin === 'https://www.amazon.com.br' && !u.username && !u.password && !u.hash, onde);
  assert.deepEqual(u.searchParams.getAll('tag'), [TAG], onde + ': tag da Amazon');
  assert.equal(u.pathname, asin ? '/dp/' + asin : '/s', onde + ': destino da Amazon');
  assert.deepEqual(u.searchParams.getAll('k'), asin ? [] : [busca], onde + ': busca da Amazon');
}

function botoes(p, bloco, area) {
  const onde = p.id + ' #' + area;
  const todos = bloco.match(/<a\b[^>]*>/g) || [];
  const shopee = todos.filter(a=>a.includes('data-loja="shopee"'));
  assert.equal(shopee.length,Number(!!p.shopee),onde);
  if (p.shopee) {
    if (!p.asin && p.busca) assert(todos.indexOf(shopee[0]) < todos.findIndex(a=>a.includes('data-loja="amazon"')), onde);
    assert(shopee[0].includes('rel="noopener sponsored"') && shopee[0].includes('target="_blank"'),onde);
    assert.equal(shopee[0].match(/href="([^"]+)"/)?.[1],p.shopee,onde);
    assert(require(path.join(raiz,'painel/global-hunter.js')).linkValido(p.shopee) || require(path.join(raiz,'painel/regras.js')).anuncioShopee(p),onde);
  }
  const links = todos.filter(a=>!shopee.includes(a)).map((a, i) => {
    if (i === 0 || (i === 1 && p.ml))
      assert.equal(a.match(/\sdata-loja="([^"]*)"/)?.[1], p.ml && !i ? 'ml' : 'amazon', onde + ': loja do botão');
    assert(a.match(/\srel="([^"]*)"/)?.[1].split(/\s+/).includes('sponsored'), onde + ': falta sponsored');
    return a.match(/\shref="([^"]+)"/)?.[1].replaceAll('&amp;', '&');
  });
  // Quando há duas lojas, o Mercado Livre vem primeiro e a busca alternativa sempre por último.
  if (p.shopee && !p.asin && !p.busca) {
    assert.deepEqual(links,p.ml?[p.ml]:[],onde);
    return;
  }
  const alternativa = area === 'comprar' && p.asin && p.busca;
  assert.equal(links.length, 1 + (p.ml ? 1 : 0) + (alternativa ? 1 : 0), onde + ': quantidade de botões');
  amazon(links[p.ml ? 1 : 0], p.asin, p.busca, onde);
  if (p.ml) assert.equal(links[0], p.ml, onde + ': link do Mercado Livre');
  if (alternativa) amazon(links.at(-1), null, p.busca, onde + ' (alternativa)');
}

for (const p of ativos) {
  const html = ler('produtos/' + p.id + '.html');
  const legenda = html.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1] || '';
  const fotos = legenda.match(/<a class="fotos-anuncio" data-loja="(ml|amazon|shopee)" href="([^"]+)" target="_blank" rel="noopener sponsored">/);
  assert.equal(!!fotos, !!(p.ml || p.asin || p.shopee), p.id + ': fotos do anúncio');
  if (fotos) {
    assert.equal(fotos[1], p.ml ? 'ml' : p.asin ? 'amazon' : 'shopee', p.id + ': prioridade das fotos');
    if (p.ml) assert.equal(fotos[2], p.ml, p.id + ': link das fotos no Mercado Livre');
    else if (!p.asin) assert.equal(fotos[2],p.shopee);
    else amazon(fotos[2].replaceAll('&amp;', '&'), p.asin, null, p.id + ': fotos na Amazon');
  }
  if (p.ml) {
    assert.equal(lerML(p.ml, PERFIL_ML).link, p.ml, p.id + ': link de afiliado ML inválido ou de perfil');
    assert.notEqual(p.ml.split(/[?#]/)[0].replace(/\/$/, ''), PERFIL_ML, p.id + ': link de perfil ML');
    if (p.asin && p.ml_igual === 'sim') pares.set(p.id, p);
  }
  // Restringir a cada div de compra evita incluir botões dos produtos relacionados.
  for (const area of ['comprar', 'fixo']) {
    const divs = html.split(' id="' + area + '"');
    assert.equal(divs.length, 2, p.id + ': esperado um único #' + area);
    botoes(p, divs[1].split('</div>', 1)[0], area);
  }
}

const lista = ler('comparar/index.html').match(/<ul class="pares">([\s\S]*?)<\/ul>/)?.[1] || '';
const itens = [...lista.matchAll(/<li id="([^"]+)"[^>]*>([\s\S]*?)<\/li>/g)];
assert.deepEqual(itens.map(m => m[1]).sort(), [...pares.keys()].sort(), 'Modelos exatos do comparador');
for (const [, id, item] of itens) {
  assert(item.includes('href="../produtos/' + id + '.html"'), id + ': ficha ausente do comparador');
  botoes(pares.get(id), item.match(/<div class="par">([\s\S]*?)<\/div>/)?.[1] || '', 'comparador');
}
console.log(ativos.length + ' fichas verificadas, ' + ativos.filter(p => p.ml).length + ' com Mercado Livre e ' + pares.size + ' pares exatos.');
