// A página inicial usa os dados editoriais e os destinos cadastrados na loja.
'use strict';
const { I, svg, esc, fora, catDe, comparavel, lojasDe } = require('./base');

const icones = {
  'casa-e-cozinha': '<path d="m2 11 10-8 10 8M5 9v11h14V9M10 20v-6h4v6"/>',
  tecnologia: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v3M8 21h8M6 8h3"/>',
  beleza: '<path d="M3 19c5-1 11-5 15-12M4 17C0 5 13 6 20 3c0 10-1 18-13 16M10 15v-4m3 1h4"/>'
};
function categorias(todos) {
  const links = Object.entries(icones).map(([id,icone])=>{
    const lista=todos.filter(p=>p.dep===id && p.ativo!==false);
    if(!lista.length) return '';
    const cat=catDe(lista[0]);
    return `<a href="${esc(cat.url)}" data-departamento="${id}">
      <span class="ini-icone">${svg(icone)}</span>
      <span><b>${esc(cat.nome)}</b><small>${lista.length} ${lista.length===1?'produto':'produtos'}</small></span>${I.seta}</a>`;
  }).join('');
  return links ? `<nav class="ini-categorias" aria-label="Departamentos em destaque">${links}</nav>` : '';
}

const campos = [['preco','Preço'],['frete','Frete'],['desconto','Desconto'],['nota','Nota de 1 a 5']];
const nomeLoja = {ml:'Mercado Livre',amazon:'Amazon'};
function oferta({id,href},p) {
  const nome=nomeLoja[id];
  return `<fieldset class="ini-oferta" data-parceiro="${id}">
    <legend class="so-leitor">${nome}</legend>
    <a class="ini-destino" href="${esc(href)}" data-loja="${id}" ${fora} aria-label="Ver ${esc(p.nome)} ${id==='ml'?'no':'na'} ${nome} em outra aba">${nome} ${I.fora}</a>
    <p class="ini-venda">${id==='ml'?'Confira se o vendedor é uma loja oficial.':'Confira se a Amazon ou um parceiro vende o item.'}</p>
    <div class="ini-campos">${campos.map(([k,t])=>`<label>${t}
      <input type="text" inputmode="decimal" autocomplete="off" maxlength="16" data-dado="${k}" placeholder="${k==='nota'?'Opcional':'R$'}" aria-label="${t} · ${nome}" aria-describedby="ajuda-${p.id} erro-${p.id}-${id}">
    </label>`).join('')}</div>
    <p id="erro-${p.id}-${id}" class="ini-erro" hidden></p>
    <div class="ini-soma">Total <output>—</output></div>
  </fieldset>`;
}
function produto(p,i) {
  const destinos=lojasDe(p).filter(l=>nomeLoja[l.id]);
  const pontos=[...new Set((p.bom||[]).filter(Boolean))].slice(0,3);
  return `<article data-dupla="${p.id}" aria-labelledby="titulo-${p.id}" ${i?'hidden':''}>
    <div class="ini-produto">
      <div><small>${esc(catDe(p).nome)}</small>
      <h3 id="titulo-${p.id}"><a href="produtos/${p.id}.html">${esc(p.nome)} ${I.seta}</a></h3></div>
      <button class="ini-limpar" type="button">Limpar valores</button>
    </div>
    <p class="ini-modelo">${esc(p.ml_prova)}</p>
    ${pontos.length?`<ul class="ini-pontos" aria-label="Características e vantagens">${pontos.map(t=>`<li>${I.certo}${esc(t)}</li>`).join('')}</ul>`:''}
    <div class="ini-ofertas">${destinos.map(l=>oferta(l,p)).join('')}</div>
    <p class="ini-resultado" role="status"></p>
    <p class="ini-ajuda" id="ajuda-${p.id}">Frete e desconto em branco contam como zero. Confira vendedor, prazo e devolução antes de comprar.</p>
  </article>`;
}

function comparador(todos) {
  // A equivalência vem da mesma conferência usada em /comparar/. Links de busca não são ofertas.
  const pares=todos.filter(p=>p.ativo!==false && comparavel(p) && p.ml_prova?.trim() && !p.avisoVariante);
  if(!pares.length) return '';
  const filtros=[['todos','Todos',I.grade],['ate','Até 100 reais',I.preco],
    ['nota','Mais bem avaliados',svg('<path d="m12 2 3.1 6.5 7 .9-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-.9Z"/>')],
    ['custo','Custo-benefício',svg('<path d="M12 3v18M4 7l16-2M7 21h10M5 7 2 14h6zm14-2-3 7h6z"/>')]];
  return `<section class="wrap ini-comparar" id="comparar-lojas" aria-labelledby="titulo-comparar">
    <div class="ini-titulo"><div><h2 id="titulo-comparar">Compare nas duas lojas</h2>
      <p>Abra os anúncios da Amazon e do Mercado Livre e digite os valores para comparar. A Encaixe não recebe preços nem avaliações em tempo real.</p></div>
      <a href="comparar/#lojas" class="seta">O que muda entre as lojas</a>
    </div>
    <noscript><a href="comparar/#mesmo-modelo">Ver os modelos disponíveis nas duas lojas</a></noscript>
    <div class="ini-ferramenta" hidden>
      <div class="ini-barra">
        <div class="ini-filtros" role="group" aria-label="Filtrar modelos comparáveis">
          ${filtros.map(([id,nome,ico])=>`<button type="button" data-modo="${id}" aria-pressed="${id==='todos'}">${ico}${nome}</button>`).join('')}
        </div>
        <span class="ini-contagem" role="status"></span>
      </div>
      <p class="ini-regra" id="regra-filtro"></p>
      <div class="ini-painel">
        <div class="ini-opcoes" role="group" aria-label="Escolha o produto">
          ${pares.map((p,i)=>`<button type="button" data-escolha="${p.id}" aria-pressed="${!i}"><span>${esc(p.nome)}<small></small></span>${I.seta}</button>`).join('')}
        </div>
        <label class="ini-seletor">Escolha o produto<select></select></label>
        <div class="ini-fichas">${pares.map(produto).join('')}</div>
      </div>
      <div class="ini-vazio" hidden><p role="status"></p><button type="button" class="btn escura">Preencher valores</button></div>
    </div>
  </section>`;
}
module.exports={categorias,comparador};
