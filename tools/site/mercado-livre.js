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
    <a href="produtos/?loja=ml">Ver seleção completa (${itens.length}) ${I.seta}</a></div>
    <p>Toque no produto para ver as fotos, o preço e o frete no Mercado Livre.</p>
    <div class="ml-ambientes">${blocos.join('')}</div>
    <small>Publicidade · Links de afiliado · As fotos mostram ambientes de referência. Confira o modelo no anúncio.</small>
    <div class="ml-explorar"><a href="produtos/">Todos os produtos</a>${todos.some(p=>p.temaEncaixe)?'<a href="descobertas/">Explorar por tema</a>':''}</div>
  </section>`;
}

// O visitante escolhe a tarefa. As respostas são locais e apontam para fichas ativas.
function guiaDeEscolha(todos) {
  const {arqFoto, esc} = require('./base');
  const ativos = new Map(todos.filter(p => p.ativo !== false).map(p => [p.id, p]));
  const temas = [
    ['Carro', 'O aspirador alcança o porta-malas?', 'Meça com um barbante o caminho da tomada de 12 V até o fundo do carro. Passe ao redor dos bancos, sem esticar em linha reta.',
      [['aspirador-wap-car','O cabo de 3,7 m chega com folga','Ver o modelo de 12 V'],
       ['mini-aspirador-sem-fio','Faltou cabo ou não há tomada','Ver a opção sem fio']]],
    ['Ferramentas', 'Qual kit vale espaço na gaveta?', 'Anote três consertos que você fez no último mês. Confira se o conjunto traz as medidas que usou. Pontas e soquetes também contam como peças.',
      [['eda-excellent-12','Uso as mesmas porcas e parafusos','Conferir as chaves EDA'],
       ['maleta-sparta-129','Faço reparos variados','Ver a maleta de 129 peças']]],
    ['Volta às aulas','O que cabe na mochila?', 'Meça o estojo com os lápis dentro e a base do pote de lanche com a tampa. Compare com o espaço livre e com a abertura do zíper.',
      [['apontador-minibox-faber-castell','Preciso liberar espaço no estojo','Ver o apontador com depósito'],
       ['lancheira-termica-buba-magic-dino','Quero levar o pote sem inclinar','Ver a lancheira Dino']]]
  ];
  const cards = temas.map(([tema, pergunta, dica, opcoes]) => {
    if (!opcoes.every(([id]) => ativos.has(id))) return '';
    return `<details name="tarefa" class="por-tarefa"><summary><span>${esc(tema)}</span>${esc(pergunta)}</summary>
      <p>${esc(dica)}</p>${opcoes.map(([id, motivo, acao]) => `<a href="produtos/${id}.html"><img src="${arqFoto(id,320)}" width="60" height="60" loading="lazy" alt=""><span>${esc(motivo)}<b>${esc(acao)} →</b></span></a>`).join('')}
    </details>`;
  }).filter(Boolean);
  if (!cards.length) return '';
  return `<div id="ajuda-para-escolher" class="wrap ajuda-escolha"><h2>Uma medida antes de comprar</h2>
    <div class="tarefas">${cards.join('')}</div></div>`;
}
module.exports={capaML, guiaDeEscolha};
