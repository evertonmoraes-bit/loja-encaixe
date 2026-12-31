'use strict';
const {linhas, linha, cartao} = require('../../vitrine');
const {LOJAS} = require('../../config');
const {esc, I, arqFoto, fotoReferencia, HOJE} = require('./base');
const {linkValido} = require('../../painel/global-hunter');
const {dimensoes} = require('./versao7');

// Uma página por vez no DOM. O índice de pesquisa mantém a ordem original.
// A Central grava estes campos depois da conferência do anúncio e da atribuição.
// As provas privadas e os pré-cadastros não entram no índice público.
function shopeeNoChat(p) {
  const data = p.shopeeConferida;
  return p.ativo !== false && linkValido(p.shopee) &&
    [p.shopeeVendedor,p.shopeeItem].every(id=>typeof id==='string' && /^[1-9]\d+$/.test(id)) &&
    typeof data==='string' && /^\d{4}-\d{2}-\d{2}$/.test(data) && data<=HOJE &&
    Number.isFinite(Date.parse(data)) && new Date(data).toISOString().slice(0,10)===data;
}
function projetar(p) {
  return {
    segmento:linha(p),
    escolha:require("./piloto").resumo(p),
    ...(arqFoto(p.id,320) === arqFoto(p.id,640) ? {mini:dimensoes(p.id)} : {}),
    ...(fotoReferencia(p) ? {ref:1} : {}),
    ...(p.shopee ? {shopee:p.shopee} : {}),
    ...(shopeeNoChat(p) ? {shopeeNoChat:1} : {})
  };
}
function catalogo(html, ordem) {
  const opcoes = Object.entries(linhas).map(([id,n])=>`<option value="${id}">Encaixe ${n}</option>`).join('');
  const inicio = ordem.slice(0,24).map(p=>cartao({...p, cat:p.categoria || p.cat,...projetar(p)},LOJAS)).join('\n');
  // Todos os destinos internos continuam navegáveis sem JavaScript.
  const lista = ordem.slice(24).map(p=>`<li><a href="../produtos/${esc(p.id)}.html">${esc(p.nome)}</a></li>`).join('');
  const sequencia = ordem.map(p=>p.id).join(' ');
  const shopee = ordem.some(p=>p.shopee) ? '<button type="button" aria-pressed="false" data-loja="shopee">Shopee</button>' : '';
  return html.replace('id="grade"',()=>`id="grade" data-ordem="${esc(sequencia)}"`)
    .replace('Mercado Livre</button>',()=> 'Mercado Livre</button>'+shopee)
    .replace('<label>Ordenar por',()=>`<label>Linha<select id="segmento-catalogo"><option value="">Todas</option>${opcoes}</select></label><label>Ordenar por`)
    .replace('@cards@</ul>',()=>inicio+'</ul><noscript><ul class="indice-v10">'+lista+'</ul></noscript>');
}
const icones = {
  economico:'M4 4h8l9 9-8 8-9-9z M8 8h.01',
  select:'M12 2l3.1 6.4 7 .9-5 5 1.2 7-6.3-3.4-6.3 3.4 1.2-7-5-5 7-.9z',
  premium:'M2 9l5-6h10l5 6-10 13z M2 9h20 M8 9l4-6 4 6-4 13z',
  atacado:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5'
};
function capa(todos) {
  const edicao = require('./piloto');
  const linhaAtiva=new Set(todos.map(linha));
  const links=Object.entries(linhas).filter(([id])=>linhaAtiva.has(id)).map(([id,n])=>
    `<a href="produtos/?segmento=${id}"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="${icones[id]}"/></svg>
      <span><b>Encaixe ${n}</b><small>${({economico:'Básicos do dia a dia',select:'Escolhas versáteis',premium:'Modelos diferenciados',atacado:'Kits e multipacks'})[id]}</small></span>${I.seta}</a>`).join('');
  return edicao.entrada(todos) + edicao.comparar(todos) +
    `<div class="wrap"><nav class="v10-linhas" aria-label="Linhas Encaixe">${links}</nav></div>`;
}
function custoUnitario(p) {
  if (linha(p)!=='atacado') return '';
  return `<details id="custo-unidade">
    <summary>Quanto custa cada unidade?</summary>
    <p>Use o total do anúncio com frete e descontos. Para comparar pacotes, conte apenas unidades equivalentes.</p>
    <div class="v10-conta">
      <label>Total a pagar (R$)<input id="v10-total" inputmode="decimal" autocomplete="off"></label>
      <label>Unidades no pacote<input id="v10-unidades" inputmode="numeric" autocomplete="off"></label>
    </div><output for="v10-total v10-unidades" aria-live="polite">Informe o total e a quantidade.</output>
    <small>Simulação com seus valores. Nada é enviado à loja.</small>
  </details>`;
}
module.exports={capa,projetar,catalogo,custoUnitario};
