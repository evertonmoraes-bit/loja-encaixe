'use strict';
// Dados editoriais da prévia. O nome do cadastro e o departamento devem continuar correspondendo.
// A data abaixo é a leitura das especificações, nunca uma consulta ao anúncio, ao estoque ou aos preços.
const leitura = '31/12/2026';
const itens = {
  'fone-soundcore-p20i': {
    nome:'Fone Soundcore P20i', titulo:'Soundcore P20i', uso:'Ouvir música com um fone de cada vez',
    atencao:'Experimente o encaixe das ponteiras. Se precisar de cancelamento ativo, confira esse recurso antes da compra.',
    fonte:'https://www.soundcore.com/products/p20i', tipo:'Intra-auricular', conexao:'Bluetooth', carga:10, total:30,
    detalhe:'Permite usar um lado de cada vez.', cuidado:'Confira o tamanho das ponteiras.'
  },
  'anker-soundcore-p30i-azul': {
    nome:'Fone Anker Soundcore P30i azul com estojo e suporte', titulo:'Soundcore P30i', uso:'Ouvir música com cancelamento de ruído',
    atencao:'Confirme se a autonomia indicada vale com o cancelamento ativo ligado. Procure a versão azul com estojo de apoio.',
    fonte:'https://www.soundcore.com/products/soundcore-p30i', tipo:'Intra-auricular', conexao:'Bluetooth', carga:10, total:45,
    detalhe:'O estojo vira suporte para o celular.', cuidado:'Confira a autonomia com o cancelamento ligado.'
  },
  'jbl-tune-530bt': {
    nome:'Fone JBL Tune 530BT', titulo:'JBL Tune 530BT', uso:'Alternar entre computador e celular',
    atencao:'As almofadas apoiam sobre as orelhas. Confira se prefere esse formato ou uma concha que envolva a orelha.',
    fonte:'https://www.jbl.com.br/TUNE530BT.html', tipo:'Sobre a orelha', conexao:'Bluetooth', carga:76,
    detalhe:'Conexão simultânea com dois aparelhos.', cuidado:'A almofada fica sobre a orelha.'
  },
  'headset-jbl-quantum-100': {
    nome:'Headset gamer JBL Quantum 100M2', titulo:'JBL Quantum 100M2', uso:'Jogar e conversar com microfone de haste',
    atencao:'Confira a entrada de 3,5 mm. Se o computador usa duas entradas separadas, pode ser necessário um adaptador.',
    fonte:'https://www.jbl.com.br/QUANTUM100M2.html', tipo:'Headset com fio', conexao:'Cabo de 3,5 mm',
    detalhe:'Microfone removível.', cuidado:'Confira a entrada e o alcance do cabo de 1,2 m.'
  },
  'philips-tat1109bk':{nome:'Fone Philips TAT1109BK/00 preto',uso:'Ouvir música e atender chamadas sem fio'},
  'fone-eletric-teck-usbc':{nome:'Fone com fio USB-C Eletric Teck e microfone integrado',uso:'Atender chamadas pelo cabo USB-C'},
  'headset-office-usb':{nome:'Headset USB com microfone de haste para reuniões',uso:'Participar de reuniões com um headset USB', cuidado:'O anúncio informa USB. Confirme o formato do plugue antes de escolher.'},
  'mouse-logitech-m170':{nome:'Mouse sem fio Logitech M170',uso:'Usar o mouse com a mão direita ou esquerda'},
  'mouse-vertical':{nome:'Mouse vertical sem fio Logitech Lift',uso:'Usar o mouse com a mão inclinada'},
  'webcam-para-computador':{nome:'Webcam Full HD Logitech C920s',uso:'Fazer videochamadas e cobrir a lente depois'},
  'suporte-monitor-elg-f80n':{nome:'Suporte articulado para monitor ELG F80N',uso:'Ajustar a posição de um monitor preso à mesa'},
  'hub-chrome-usb-a-4':{nome:'Hub Chrome Technology USB-A 3.0 de 4 portas',uso:'Conectar vários acessórios ao computador', cuidado:'O título indica quatro portas e a tabela técnica indica três. Confirme o número de saídas.'}
};
const exibicaoHub = 'Hub Chrome Technology USB 3.0';
const tituloOriginal = Symbol('título de cadastro');
const porId = p => p.ativo !== false && p.dep==='tecnologia' && (p.asin || p.ml)
  && itens[p.id] && (itens[p.id].nome === p.nome ||
    (p.id==='hub-chrome-usb-a-4' && p[tituloOriginal]===itens[p.id].nome && p.nome===exibicaoHub)) ? itens[p.id] : null;
// A revisão só vale para a variante observada. Não reaproveitar a indicação em outro ASIN.
const versoes = {
  B074L9L5KZ:['mouse-logitech-m170','M170 preto com receptor USB'],
  B0BTYDLTM3:['fone-soundcore-p20i','P20i azul'],
  B09J1TB35S:['mouse-vertical','Lift grafite para destros'],
  B07K986YLL:['webcam-para-computador','C920s preta com tampa de privacidade'],
  B0DVMQVVDY:['philips-tat1109bk','TAT1109BK/00 preto']
};
function consulta(p) {
  const versao = versoes[p.asin];
  if(!porId(p)) return '';
  if(versao?.[0]===p.id)
    return `Versão observada na Amazon em 31/12/2026 · ${versao[1]}. Confira a opção selecionada e a disponibilidade ao abrir o anúncio.`;
  return 'Confira a versão e o estoque na loja parceira. A oferta não foi confirmada em tempo real.';
}
function apresentacao(p) {
  if(!porId(p)) return null;
  if(p.id==='hub-chrome-usb-a-4') return {
    nome:exibicaoHub,
    palavras:'hub USB 3.0 extensor conexão USB computador PC notebook periféricos Chrome Technology',
    confira:['Formato do plugue e tipo de entrada no computador', 'Quantidade de saídas para periféricos confirmada pelo vendedor'],
    resumo:'Hub para conectar acessórios USB. A quantidade de portas está em conferência.',
    texto:'Verifique a quantidade de saídas com o vendedor antes de planejar quais dispositivos vai usar juntos.',
    bom:['Confira o conector de entrada e a alimentação exigida pelos acessórios.']
  };
  if(p.id==='headset-office-usb') return {
    palavras:'headset USB fone com microfone haste espuma reunião computador escritório volume no cabo chamada',
    resumo:'Headset USB com microfone de haste para chamadas.',
    texto:'Antes de escolher, compare o plugue com as entradas do computador. Meça o espaço entre a sua cadeira e a porta USB.',
  };
  if(p.id==='jbl-tune-530bt')return {
    confira:['O fabricante descreve o modelo como sobre a orelha.', 'Se você quer cancelamento de ruído, confirme o recurso na ficha.', 'Confira se a cor preta está selecionada no anúncio.'],
    texto:'Fone sem fio que se apoia sobre a orelha. A JBL informa até 76 horas de reprodução de música. A duração em chamadas é diferente.'
  };
  return null;
}
// Aplicar à cópia para exibição, inclusive na busca, no chat local e nas descrições acessíveis.
function exibir(p){
 const campos=apresentacao(p);
 return campos?{...p,...campos,[tituloOriginal]:p.nome}:p;
}
// Além do recorte de tecnologia, preservar o alerta prévio da fralda e as duas opções de compra.
function resumo(p) {
  const escolha=porId(p);
  if(escolha) return {uso:escolha.uso, atencao:escolha.cuidado || p.confira[0], comparar:!!escolha.fonte};
  if(p.id==='monica-mega-xg-42' && p.nome==='Fralda Turma da Mônica Baby Mega XG, 42 unidades')
    return {uso:'Conferir o pacote XG com 42 unidades',atencao:'Confira se a embalagem diz Baby Mega. Tamanho e quantidade não confirmam a linha.'};
}
function modelos(todos) {
  const mapa=new Map(todos.map(p=>[p.id,p]));
  return Object.keys(itens).flatMap(id=>{
    const p=mapa.get(id), item=p&&porId(p);
    return item?.fonte ? [{...item,id,loja:p.asin?'Amazon':'Mercado Livre'}] : [];
  });
}
function detalhes(p, fotoLink) {
  const {esc,I}=require('./base'), item=porId(p), guia=resumo(p);
  const fonte=item?.fonte
    ? `<a href="${item.fonte}" target="_blank" rel="noopener">Ficha de ${esc(item.titulo)} no site do fabricante</a> consultada em ${leitura}.`
    : 'Informações do cadastro da Encaixe. Especificações do fabricante ainda sem confirmação independente.';
  return `<figure class="fotona-caixa decisao"><div class="fotona" data-sem-foto="${esc(p.id)}">
    <span class="pl-rotulo">Guia de escolha</span>
    <h2>${esc(guia.uso)}</h2>
    <h3>Antes de decidir</h3><p>${esc(item?.atencao || guia.atencao)}</p>
    ${guia.comparar?`<a class="pl-link" href="../?fone=${p.id}#comparar-fones">Comparar com outro fone ${I.seta}</a>`:''}
    <div class="pl-fonte">${fonte} A Encaixe não testou o produto. ${esc(consulta(p)||'Última verificação do anúncio não informada.')}</div>
  </div><figcaption>Confira as fotos e a versão no anúncio. A Encaixe ainda não confirmou a permissão para exibir a foto aqui.<br>${fotoLink}</figcaption></figure>`;
}
function cartao(p,r) {
  const {esc}=require('./base'), guia=resumo(p);
  if(!guia) return '';
  return `<p class="pl-uso" data-sem-foto="${esc(p.id)}"><b>Para quem quer</b>${esc(guia.uso.charAt(0).toLowerCase()+guia.uso.slice(1))}.</p>
    <p class="pl-observe">${esc(guia.atencao)}</p>
    <div class="pl-atalhos"><a href="${r}produtos/${p.id}.html">Ver detalhes</a>${guia.comparar?`<a href="${r}?fone=${p.id}#comparar-fones">Comparar</a>`:''}</div>`;
}
function entrada(todos) {
  const {I,svg}=require('./base'), {categorias}=require('./inicio');
  const comparar=modelos(todos).length>1;
  return `<section class="wrap pl-inicio" aria-label="Encontre um produto">
    <div class="pl-apresenta">
      <div class="pl-marca" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <h1>Encontre o que<br> se encaixa <em>em você.</em></h1>
      <p>Compare recursos e confira o preço final antes de comprar na Amazon ou no Mercado Livre.</p>
      <div class="pl-botoes"><a href="${comparar?'#comparar-fones':'produtos/'}">${comparar?'Comparar fones':'Ver produtos'} ${I.seta}</a>
      <a href="#comparar-lojas">${svg('<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8M8 12h.1m4 0h.1m4 0h.1M8 16h.1m4 0h.1m4 0h.1"/>')} Calcular total</a></div>
    </div>
    ${categorias(todos)}
  </section>
  <div class="wrap"><p class="pl-aviso">${I.elo}<span>Podemos receber comissão pelos links de afiliado. A compra, o pagamento e a entrega ficam com a loja parceira. <a href="transparencia.html#criterios">Como selecionamos</a></span></p></div>`;
}
function comparar(todos) {
  const {esc,I}=require('./base'), lista=modelos(todos);
  if(lista.length<2) return '';
  const tabela=[
    ['Uso',m=>m.uso],['Formato',m=>m.tipo],['Conexão',m=>m.conexao],
    ['Música por carga',m=>m.carga?'Até '+m.carga+' h':m.conexao.startsWith('Cabo')?'Não se aplica':'Não informado'],
    ['Total com estojo',m=>m.total?'Até '+m.total+' h':'Não se aplica'],
    ['Recurso',m=>m.detalhe],['Atenção',m=>m.cuidado],['Anúncio cadastrado',m=>m.loja]
  ];
  return `<section class="wrap pl-fones" id="comparar-fones" aria-labelledby="pl-audio">
    <div class="pl-cab"><div><span class="pl-rotulo">Tecnologia &nbsp; / &nbsp; Áudio</span>
    <h2 id="pl-audio">Qual fone combina com a sua rotina?</h2>
    <p>Compare até três modelos. As durações são máximas informadas pelos fabricantes e variam conforme o uso.</p></div>
    <a class="pl-link" href="departamentos/tecnologia.html">Ver tecnologia ${I.seta}</a></div>
    <div class="pl-seletor" hidden>
      <div class="pl-selecao"></div>
      <div class="pl-acoes"><label><input type="checkbox" id="pl-diferencas"> Só diferenças</label>
      <span role="status" id="pl-status"></span></div>
    </div>
    <div class="pl-quadro" data-comparacao>
      <table><caption class="so-leitor">Diferenças entre os fones, com dados dos fabricantes</caption>
      <thead><tr><th scope="col">Modelo</th>${lista.map(m=>`<th scope="col" data-modelo="${m.id}">${esc(m.titulo)}</th>`).join('')}</tr></thead>
      <tbody>${tabela.map(([rotulo,valor])=>`<tr><th scope="row">${rotulo}</th>${lista.map(m=>`<td>${esc(valor(m) || 'Não informado')}</td>`).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Ficha e fontes</th>${lista.map(m=>`<td><a href="produtos/${m.id}.html">Ver ficha<span class="so-leitor"> de ${esc(m.titulo)}</span>${I.seta}</a></td>`).join('')}</tr></tfoot></table>
    </div>
    <p class="pl-escolher" aria-live="polite"></p>
    <details class="pl-guia"><summary>Guia rápido para escolher um fone</summary>
      <ol><li><b>Comece pelo encaixe.</b> O intra-auricular usa ponteiras no ouvido. O modelo sobre a orelha apoia a almofada por fora.</li>
      <li><b>Confira a conexão.</b> Um fone com cabo de 3,5 mm precisa de uma entrada compatível ou adaptador. Para o sem fio, confira o Bluetooth do aparelho.</li>
      <li><b>Compare o tempo por carga.</b> O total com estojo inclui pausas para recarregar. Em chamadas ou com cancelamento de ruído, a duração pode mudar.</li></ol>
      <p>Especificações consultadas em ${leitura}. A comparação é documental. Veja na ficha a fonte de cada modelo e confirme no anúncio a versão, o preço e o vendedor.</p>
    </details></section>`;
}
function grupos(ps,grade) {
  const separados=[[],[],[]];
  for(const p of ps){
    const guia=porId(p);
    separados[!guia?2:/^(Fone|Headset)/.test(p.nome)?0:1].push(p);
  }
  const titulos=['Fones e headsets','Acessórios de mesa','Outros produtos de tecnologia'];
  const secoes=separados.map((grupo,i)=>grupo.length?`<section class="wrap pl-grupo" id="tecnologia-${i}"><h2>${titulos[i]}</h2>
    ${i===2?'<p>Os demais itens ainda podem incluir ilustrações ou fotos de referência. Confira a versão no anúncio.</p>':''}
    ${grade('../',grupo)}</section>`:'');
  return `<nav class="wrap pl-pulos" aria-label="Atalhos de tecnologia">${separados.map((grupo,i)=>grupo.length?`<a href="#tecnologia-${i}">${i===2?'Outros':titulos[i]} · ${grupo.length}</a>`:'').join('')}</nav>`+secoes.join('');
}
module.exports={exibir,consulta,grupos,itens,porId,resumo,modelos,detalhes,cartao,entrada,comparar};
