'use strict';
const fs = require('node:fs');
const path = require('node:path');
const inicio = '2026-12-28';
const serie = [
  ['colmeia', 'Cadê a outra meia?', 'Antes de escolher uma colmeia, meça a largura, a profundidade e a altura da gaveta. Deixe espaço para fechar sem prender as meias.', 'Ver colmeias'],
  ['cabos', 'O cabo caiu de novo?', 'Conecte o celular no lugar onde você costuma carregar. Marque onde o cabo precisa parar e confira se o fio cabe na abertura do suporte.', 'Ver organizadores de cabos'],
  ['escorredor', 'A bancada voltou.', 'Meça a área ao lado da cuba e o lugar onde pretende guardar o escorredor. Compare com as dimensões dele aberto e dobrado.', 'Ver escorredores'],
  ['temperos', 'Um giro e lá está a páprica.', 'Recorte um círculo de papel do tamanho da base. Teste na prateleira e confira se dá para tirar os potes sem bater na de cima.', 'Ver porta-temperos'],
  ['cabides', 'Chega de blusa no chão.', 'Compare a largura do cabide com os ombros da peça. Para blusas de alça, procure encaixes nas pontas.', 'Ver cabides de veludo'],
  ['organizador-porta-malas', 'Onde foi parar a maçã?', 'Separe as frutas das embalagens pesadas. Meça o porta-malas e reserve espaço para a bagagem antes de escolher o organizador.', 'Ver organizador de porta-malas'],
  ['geladeira', 'O que ficou no fundo?', 'Puxe os alimentos mais antigos para a frente. Confira se a caixa sai inteira com a porta aberta antes de reorganizar a prateleira.', 'Ver organizadores de geladeira']
];
const assuntos = {
  colmeia: 'Gaveta', cabos: 'Cabos', escorredor: 'Pia', temperos: 'Temperos',
  cabides: 'Cabides', 'organizador-porta-malas': 'Porta-malas', geladeira: 'Geladeira'
};
const guia = {
  colmeia: 'Meça a gaveta por dentro. Use tiras de papel para separar os pares e teste se a gaveta fecha sem raspar nas meias.',
  cabos: 'Ligue o carregador, deixe folga para puxar o celular e compare a espessura do fio com o vão do suporte.',
  escorredor: 'Meça a área ao lado da cuba, teste se o maior prato cabe sem bater na torneira e confira onde guardar o escorredor dobrado.',
  temperos: 'Faça um disco de papel do tamanho da base, teste o giro na prateleira e deixe espaço para retirar cada pote.',
  cabides: 'Escolha uma blusa que veste bem, compare a largura do cabide com os ombros e teste se as alças ficam nos encaixes.',
  'organizador-porta-malas': 'Deixe espaço para a bagagem, separe as frutas das embalagens pesadas e teste se as duas alças ficam ao alcance.',
  geladeira: 'Coloque os alimentos que vencem primeiro à frente, agrupe os itens em caixas transparentes e só então faça a lista de compras.'
};
function dias(todos) {
  const {soma}=require('../base');
  return serie.map(([id,titulo,dica,acao],i)=>({
    p:todos.find(p=>p.id===id), dia:i+1, data:soma(inicio,i), titulo,dica,acao
  })).filter(d=>d.p);
}
function faixa(todos) {
  const {HOJE,esc,arqFoto,soma}=require('../base');
  if (HOJE < inicio) return '';
  if (HOJE > soma(inicio,6)) return '<div class="wrap dicas-fixas"><a class="seta" href="7-dias/">Ver as 7 dicas</a> de organização da casa e do carro</div>';
  const paineis=dias(todos).map(({dia,data,p,titulo,acao})=>
    `<article class="dica-hoje" data-dica="${data}"${data===HOJE?'':' hidden'}>
      <img src="${arqFoto(p.id,320)}" alt="" width="112" height="112" loading="lazy">
      <div><span>Dia ${dia} de 7 · Cada coisa no seu lugar</span><h2>${esc(titulo)}</h2></div>
      <div class="dica-links"><a class="btn" href="produtos/${p.id}.html">${esc(acao)}</a><a href="7-dias/">Ver as 7 dicas</a></div>
    </article>`).join('');
  return `<section class="wrap dica-semana" aria-label="Cada coisa no seu lugar" data-ate="${soma(inicio,6)}">${paineis}</section>`;
}
function publicar() {
  const {pagina,esc,ldMigalhas,ldLista,ogDe,RAIZ,botoes}=require('../base');
  const {TODOS,CONTATO,SITE}=require('../dados');
  const lista=dias(TODOS), pasta=path.join(RAIZ,'img/7-dias');
  fs.mkdirSync(pasta,{recursive:true});
  const telefone=new URL(CONTATO.whatsLink).pathname.slice(1);
  if(!/^55\d{10,11}$/.test(telefone))throw Error('Confira o WhatsApp da loja');
  const contato=['BEGIN:VCARD','VERSION:3.0','N:Encaixe;Loja;;;','FN:Loja Encaixe','ORG:Loja Encaixe',
    'TEL;TYPE=CELL:+'+telefone,'URL:'+SITE,'END:VCARD',''].join('\r\n');
  fs.writeFileSync(path.join(RAIZ,'loja-encaixe.vcf'),contato);
  const pedirDicas=CONTATO.whatsLink+'?text='+encodeURIComponent('Oi, Encaixe! Quero acompanhar as dicas de organização no Status. Pode salvar meu contato?');
  const cards=lista.map(({dia,data,p,titulo,dica,acao})=>{
    const nome='0'+dia+'-'+p.id;
    const par=require('./dia-'+dia+'.json');
    const compartilhar='https://wa.me/?text='+encodeURIComponent(titulo+' '+dica+'\n\n'+SITE+'7-dias/#dia-'+dia+'\nPublicidade · A Encaixe pode receber comissão por compras qualificadas.');
    for(const tipo of ['feed','story']){
      const arquivo=nome+'-'+tipo+'.jpg';
      const b=Buffer.from(par[arquivo],'base64');
      if(b.readUInt16BE(0)!==0xffd8 || b.readUInt16BE(b.length-2)!==0xffd9)throw Error(arquivo);
      fs.writeFileSync(path.join(pasta,arquivo),b);
    }
    return `<article class="semana-item" id="dia-${dia}" data-serie="${data}">
      <a class="arte-dia" href="../produtos/${p.id}.html" aria-label="${esc(acao)}"><img src="../img/7-dias/${nome}-feed.jpg" width="1080" height="1350" alt="${esc(p.alt)}"${dia===1?' fetchpriority="high"':' loading="lazy"'}></a>
      <div><span>Dia ${dia} de 7 · ${esc(p.nome)}</span><h2>${esc(titulo)}</h2><p>${esc(dica)}</p>
      <details class="guia-semana">
        <summary>Ver os 3 passos<span class="so-leitor"> do dia ${dia}</span></summary>
        <a href="../img/7-dias/${nome}-guia.jpg" target="_blank" rel="noopener">
          <img loading="lazy" width="1080" height="1350" src="../img/7-dias/${nome}-guia.jpg" alt="${esc(guia[p.id])}">
          Ampliar o guia do dia ${dia} ↗
        </a>
      </details>
      <div class="acoes"><a class="btn escura" href="../produtos/${p.id}.html">Ver detalhes</a>${botoes(p)}</div>
      <small>Publicidade · Imagem ilustrativa. Confira o preço e o frete na loja parceira.</small>
      <a class="compartilhar-dica" href="${esc(compartilhar)}" target="_blank" rel="noopener">Compartilhar a dica ${dia} no WhatsApp ↗</a></div>
    </article>`;
  });
  const titulo='Cada coisa no seu lugar',desc='Sete dias de organização com a Encaixe. Da gaveta à geladeira, veja o que medir e como escolher um produto para cada canto.';
  pagina({arq:'7-dias/index.html',r:'../',titulo:titulo+' | 7 dias com a Encaixe',desc,og:ogDe('produto-colmeia'),mudou:inicio,
    ld:[ldMigalhas([[titulo,'7-dias/']]),ldLista(titulo,desc,'7-dias/',lista.map(d=>d.p))],
    corpo:`<section class="wrap semana-en"><header><span>7 dias com a Encaixe</span><h1>${titulo}</h1>
    <p>Escolha um canto da casa ou do carro. Veja o que medir antes de comprar e compare as opções nas lojas parceiras.</p>
    <nav aria-label="Escolha o dia">${lista.map(d=>`<a href="#dia-${d.dia}" data-calendario="${d.data}">Dia ${d.dia} · ${assuntos[d.p.id]}</a>`).join('')}</nav>
    <a class="acompanhar-insta" href="${esc(CONTATO.insta)}" target="_blank" rel="noopener">Seguir ${esc(CONTATO.instaNome)} no Instagram ↗</a>
    <details class="acompanhar-dicas" id="acompanhar">
      <summary>Acompanhar as dicas no WhatsApp</summary>
      <p>Salve a Encaixe nos contatos e peça para a loja salvar seu número. No WhatsApp, abra Atualizações e procure a Encaixe no Status.</p>
      <div class="acoes"><a class="btn escura" href="../loja-encaixe.vcf" download="Loja Encaixe.vcf">Salvar contato</a>
        <a class="btn linha" href="${esc(pedirDicas)}" target="_blank" rel="noopener">Abrir WhatsApp ↗</a></div>
      <small>Você pode revisar a mensagem antes de enviar.</small>
    </details></header>
    ${cards.join('')}<a class="seta" href="../produtos/">Explorar o catálogo completo →</a></section>`});
}
module.exports={faixa,publicar};
