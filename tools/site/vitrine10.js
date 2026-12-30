'use strict';
const {linhas, linha, cartao} = require('../../vitrine');
const {LOJAS} = require('../../config');
const {esc, I, foto, arqFoto, fotoReferencia} = require('./base');
const {dimensoes} = require('./versao7');

// Uma página por vez no DOM. O índice de pesquisa mantém a ordem original.
function projetar(p) {
  return {
    segmento:linha(p),
    ...(arqFoto(p.id,320) === arqFoto(p.id,640) ? {mini:dimensoes(p.id)} : {}),
    ...(fotoReferencia(p) ? {ref:1} : {}),
    ...(p.shopee ? {shopee:p.shopee} : {})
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
const capas = [
  ['jbl-tune-530bt','Tecnologia','Som para levar.','Dois microfones para chamadas e conexão sem fio para ouvir suas playlists.'],
  ['liquidificador-oster-1400','Cozinha','Da fruta ao copo.','Para sucos, vitaminas ou massas leves, compare a capacidade útil da jarra e a potência do motor.'],
  ['dove-oleo-de-banho','Beleza','Uma pausa no banho.','Conheça a textura do óleo de banho e confira os ingredientes antes de escolher.'],
  ['potes-electrolux','Organização','Despensa em ordem.','Um kit com 12 potes em cinco tamanhos. Compare as medidas com o espaço das suas prateleiras.']
];
const icones = {
  economico:'M4 4h8l9 9-8 8-9-9z M8 8h.01',
  select:'M12 2l3.1 6.4 7 .9-5 5 1.2 7-6.3-3.4-6.3 3.4 1.2-7-5-5 7-.9z',
  premium:'M2 9l5-6h10l5 6-10 13z M2 9h20 M8 9l4-6 4 6-4 13z',
  atacado:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5'
};
function capa(todos) {
  const porId=new Map(todos.map(p=>[p.id,p]));
  const itens=capas.filter(([id])=>{
    const p=porId.get(id);
    return p && !p.foto && (p.asin || p.ml || p.shopee) && arqFoto(id,640)!==arqFoto(id,320);
  });
  if(!itens.length) return '';
  const slides=itens.map(([id,cat,titulo,descricao],i)=>{
    const p=porId.get(id);
    const lojas=[p.ml && 'Mercado Livre', p.asin && 'Amazon',p.shopee && 'Shopee'].filter(Boolean).join(' · ');
    return `<article class="v10-slide" data-capa="${id}" ${i?'hidden':''}>
      <div class="v10-texto">
        <span class="v10-kicker">Encaixe ${linhas[linha(p)]} <i></i> ${cat}</span>
        <h2>${titulo}</h2><p>${descricao}</p>
        <a class="v10-cta" href="produtos/${id}.html">Conhecer produto ${I.seta}</a>
      </div>
      <a class="v10-foto" href="produtos/${id}.html" tabindex="-1">
        ${foto('',id,'(max-width:640px) 90vw, 510px',{alt:p.alt,ja:i===0})}
        <span><b>${esc(p.nome)}</b><small>${lojas} · Imagem ilustrativa</small></span>
      </a>
    </article>`;
  }).join('');
  const linhaAtiva=new Set(todos.map(linha));
  const links=Object.entries(linhas).filter(([id])=>linhaAtiva.has(id)).map(([id,n])=>
    `<a href="produtos/?segmento=${id}"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="${icones[id]}"/></svg>
      <span><b>Encaixe ${n}</b><small>${({economico:'Básicos do dia a dia',select:'Escolhas versáteis',premium:'Modelos diferenciados',atacado:'Kits e multipacks'})[id]}</small></span>${I.seta}</a>`).join('');
  return `<section class="wrap v10" aria-label="Vitrine da Encaixe"><h1 class="so-leitor">Escolhas da Encaixe</h1>
    <div class="v10-painel"><div aria-live="polite">${slides}</div>
    <div class="v10-setas" hidden><button aria-label="Destaque anterior" type="button">${I.seta}</button>
    <span>01 / ${String(itens.length).padStart(2,'0')}</span>
    <button aria-label="Próximo destaque" type="button">${I.seta}</button></div></div>
    <nav class="v10-linhas" aria-label="Linhas Encaixe">${links}</nav>
  </section>`;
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
