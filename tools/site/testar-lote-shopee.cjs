/* Verificação offline das referências. Os testes não resolvem links nem confirmam comissões. */
const assert=require('node:assert/strict'), H=require('../../painel/global-hunter.js');
const R=require('../../painel/regras.js'), S=require('../../painel/shopee.js');
const loja=require('../../dados/loja.json'), base=require('../../painel/shopee-100.json'), grupo=require('../../painel/shopee-40.json');
const deps=new Set(loja.departamentos.map(c=>c.id));
const {todas:itens,selecao}=S.sincronizar(base,grupo,deps);
assert.equal(selecao.length,40);
assert.equal(selecao.filter(p=>base.includes(p)).length,12);
assert.equal(new Set(itens.map(S.origem)).size,128);
assert.throws(()=>S.sincronizar(base,grupo.slice(1),deps));
assert.throws(()=>S.sincronizar(base,[...grupo.slice(1),grupo[1]],deps));
const comum=grupo.find(p=>!p.nome);
assert.throws(()=>S.sincronizar(base,grupo.map(p=>p===comum?{...p,vendedorId:'999'}:p),deps));
assert.equal(itens.filter(p=>p.prioridade===1).length,30);
assert.throws(()=>S.conferir(base.slice(1),deps));
assert.throws(()=>S.conferir([...base.slice(1),base[1]],deps));
assert.throws(()=>S.conferir([{...base[0],link:'não permitido'},...base.slice(1)],deps));
const ativos=loja.produtos.filter(p=>p.ativo!==false);
const semCadastro=itens.filter(p=>!loja.produtos.some(x=>x.shopeeItem===p.id&&x.shopeeVendedor===p.vendedorId));
const analise=H.analisar(loja.produtos,semCadastro.map(p=>({...p,categoriaId:p.dep})),[],'2026-12-30');
assert.equal(analise.selecionados.length,0);
assert.deepEqual(analise.ranking.filter(p=>p.duplicadoDe).map(p=>[p.nome,p.duplicadoDe]),[]);
for (const p of itens){
  assert(!H.linkValido(S.origem(p)));
  assert( /^https:\/\/shopee\.com\.br\/product\/\d+\/\d+$/.test(S.origem(p)));
  for(const c of ['nome','resumo','texto','bom','confira']){
    for(const t of [].concat(p[c])){
      assert(t.trim().length<=R.LIMITES[c],p.nome+' '+c);
      assert(!R.proibido(t),p.nome+' '+c);
      assert(!/[<>;]|https?:|^[-=+@]/.test(t),p.nome+' '+c);
    }
  }
}
console.log('Pré-cadastro validado. '+itens.length+' referências únicas. '+ativos.length+' fichas ativas verificadas à parte.');
