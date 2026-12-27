'use strict';
const assert = require('node:assert/strict');
const {gerar, adicionar} = require('./organico.js');
const {rodada} = require('./motor.js');
const loja = require('../../dados/loja.json'), S = require('./estado.js');
const quando = new Date('2026-12-27T01:00:00Z');
async function testar(){
  let chamadas = 0;
  const f = globalThis.fetch;
  globalThis.fetch = async () => { chamadas++; throw Error('Sem rede'); };
  try {
    const original = JSON.stringify(loja);
    const p = await gerar(loja, quando);
    assert.deepEqual(p, await gerar(loja, quando));
    assert.equal(JSON.stringify(loja), original);
    assert.equal(p.dia, '2026-12-26');
    const ativos = loja.produtos.filter(x => x.ativo !== false && ['infantil', 'ferramentas'].includes(x.dep));
    assert.equal(p.avaliados, ativos.length);
    assert.equal(p.legendas.length, 6);
    assert.equal(p.roteiros.length, 2);
    assert.deepEqual(p.robos, S.LISTA);
    const urls = new Set();
    for (const l of p.legendas) {
      for (const k of ['A','B','status']) {
        const u = new URL(l.links[k]);
        assert.equal(u.origin, 'https://lojaencaixe.com.br');
        assert.equal(u.pathname, '/produtos/' + l.id + '.html');
        assert.equal(u.searchParams.get('utm_source'),k==='status'?'whatsapp':'instagram');
        assert.equal(u.searchParams.get('utm_medium'),'organic_social');
        assert(l[k].includes(l.links[k]));
        assert(l[k].startsWith('Publicidade'));
        assert(!l[k].includes('R$'));
        if (l.dep==='infantil') assert(l[k].includes('idade indicada'));
        urls.add(u.href);
      }
    }
    assert.equal(urls.size, 18);
    const l2=structuredClone(loja);
    l2.produtos.find(x=>x.id===p.legendas[0].id).ativo=false;
    l2.produtos.find(x=>x.id===p.legendas[1].id).nome='50% de desconto';
    const q=await gerar(l2, quando);
    assert(q.legendas.length >= 4);
    for(const removido of p.legendas.slice(0,2)) {
      assert(!q.legendas.some(l => l.id===removido.id));
      assert(!JSON.stringify(q.roteiros).includes('/produtos/'+removido.id+'.html'));
    }
    const anterior = {legendas:[{id:'anterior'}], reels:{titulo:'Anterior'}};
    const novo = adicionar(loja, p.legendas, anterior, p.dia);
    assert.equal(novo.legendas.length, 7);
    assert.equal(novo.roteiros.length, 3);
    assert.equal(anterior.legendas.length, 1);
    const e=S.novo();
    e.config.limiteMes=0;
    const r=await rodada(e,{loja,quando});
    assert.equal(r.propostas.length,0);
    assert.equal(r.campanhas.length,0);
    assert.equal(r.ia.n,0);
    assert.equal(chamadas,0);
    console.log('OK • Cinco robôs, '+p.avaliados+' produtos, 18 URLs próprias, duas pautas de vídeo, itens inativos retirados, nenhuma chamada externa.');
  } finally {globalThis.fetch=f;}
}
testar().catch(e => { console.error(e); process.exitCode=1; });
