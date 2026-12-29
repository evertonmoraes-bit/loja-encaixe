// Fotos de ambiente do acervo CC0 da loja. Cada botão usa o link individual do painel.
function capaML(todos) {
  const {esc, lojasDe, fora, I} = require('./base');
  const itens = todos.map(p => ({p, link:lojasDe(p).find(l=>l.id==='ml')})).filter(x=>x.link);
  if (!itens.length) return '';
  const grupos = [
    ['Na cozinha','temperos','Frascos de temperos sobre a bancada',['temperos','geladeira','escorredor']],
    ['No guarda-roupa','cabides','Roupas penduradas em uma arara',['cabides','colmeia']],
    ['Na mesa','cabos','Detalhe de um cabo de carregamento',['cabos']]
  ];
  const blocos = grupos.map(([titulo,foto,alt,ids])=>{
    const links=ids.map(id=>itens.find(x=>x.p.id===id)).filter(Boolean);
    if(!links.length)return '';
    return `<div class="ml-ambiente"><div><img src="fotos/${foto}.jpg" alt="${alt}" width="640" height="420"><h2>${titulo}</h2></div>
      ${links.map(({p,link})=>`<a data-loja="ml" href="${esc(link.href)}" ${fora}>${esc(p.nome)}<span class="so-leitor"> no Mercado Livre (abre em outra aba)</span>${I.fora}</a>`).join('')}
    </div>`;
  }).filter(Boolean);
  if(!blocos.length)return '';
  return `<section class="wrap" id="selecao-mercado-livre" aria-labelledby="chamada">
    <div class="ml-cab"><div><strong>Seleção do Mercado Livre</strong>
    <h1 id="chamada">Casa em ordem</h1></div>
    <a href="produtos/?loja=ml">Ver seleção completa ${I.seta}</a></div>
    <p>Toque no produto para ver as fotos, o preço e o frete no Mercado Livre.</p>
    <div class="ml-ambientes">${blocos.join('')}</div>
    <small>Publicidade · Links de afiliado · As fotos mostram ambientes de referência. Confira o modelo no anúncio.</small>
    <div class="ml-explorar"><a href="produtos/">Todos os produtos</a>${todos.some(p=>p.temaEncaixe)?'<a href="descobertas/">Explorar por tema</a>':''}</div>
  </section>`;
}
module.exports={capaML};
