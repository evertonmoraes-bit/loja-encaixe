// Executar a partir da raiz, após gerar os cartões e as páginas.
const assert = require('node:assert/strict'), fs = require('node:fs');
const produtos = require('../../dados/loja.json').produtos.filter(p=>p.ativo!==false);
let diretos = 0;
for(const p of produtos) {
  const html = fs.readFileSync('produtos/'+p.id+'.html','utf8');
  const compra = html.match(/id="comprar"[^>]*>(.*?)<\/div>/s)[1];
  if (p.asin || p.busca) {
  const url = new URL(compra.match(/data-loja="amazon"[^>]*?href="([^"]+)"/)[1].replaceAll('&amp;','&'));
  assert.equal(url.hostname,'www.amazon.com.br');
  assert.equal(url.searchParams.get('tag'),'lojaencaixe-20');
  if(p.asin){ assert.equal(url.pathname,'/dp/'+p.asin,p.id); diretos++; }
  else { assert.equal(url.pathname,'/s',p.id); assert(url.searchParams.get('k'),p.id); }
  } else assert(p.shopee && compra.includes('href="'+p.shopee+'"'));
  const og='og/produto-'+p.id+'.jpg';
  assert(html.includes('<meta property="og:image" content="https://lojaencaixe.com.br/'+og+'"'),og);
  assert(fs.statSync(og).size>1000,og);
}
console.log(produtos.length,'fichas e imagens,',diretos,'links diretos e',produtos.filter(p=>!p.asin&&p.busca).length,'buscas.');
