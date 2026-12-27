// Conteúdo orgânico. Nunca envia posts, chama APIs, lê o cofre ou grava sinal.json.
// Executar após a geração das páginas: node tools/trafego/organico.js --conferir
// Consumir no CREATIVE: adicionar(loja, e.ranking, e.criativos).
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const P = require('./politica.js');
const S = require('./estado.js');
const avisos = 'Publicidade • A Encaixe pode receber comissão pelos links. Imagem ilustrativa.';
const pautas = [
  ['infantil', 'cozinha-infantil-madeira',
    'Cabe uma cozinha no cantinho da sala?',
    'Marque no chão o espaço da cozinha de brinquedo. Deixe uma folga na frente para abrir o forno de mentirinha e confira a altura da bancada.',
    'O que vai ter no restaurante de faz de conta?',
    'Abra o cardápio com um desenho e faça seu pedido. Antes de escolher a cozinha, veja quais panelinhas acompanham o modelo.',
    'Fita no chão e a medida da bancada', 'Compare a largura do móvel com o espaço livre para brincar.'],
  ['infantil', 'mini-gol-infantil',
    'Um gol ou dois para o jogo de domingo?',
    'Para uma disputa de pênaltis, basta uma trave. Para jogar de um lado ao outro, confira se o anúncio traz o par.',
    'Uma rede na foto, uma bola ao lado. O que vem na caixa?',
    'Antes de levar o futebol para o quintal, compare a largura do mini gol montado e confira se a rede e a bola acompanham o modelo.',
    'Uma trave e, em seguida, duas', 'Um gol para pênaltis ou dois para a partida? Veja a quantidade na caixa.'],
  ['infantil', 'quatro-em-linha',
    'Você viu a diagonal?',
    'No quatro em linha, uma sequência pode passar despercebida até a última ficha. Para levar o jogo na viagem, compare o tamanho do painel e veja como guardar as peças.',
    'Uma partida a dois depois do almoço',
    'Cada pessoa escolhe uma cor e tenta alinhar quatro fichas. Na hora de escolher o jogo, confira as medidas da grade e a quantidade de fichas por cor.',
    'Tabuleiro com quatro fichas da mesma cor na diagonal', 'Confira se a grade cabe na mesa e se há espaço para guardar as fichas.'],
  ['ferramentas', 'jogo-de-chaves-allen',
    'A chave Allen ficou quase certa?',
    'Dois jogos podem parecer iguais na foto. Veja se o manual do móvel indica milímetros ou polegadas e compare a medida com a lista de chaves do conjunto.',
    'Vale levar o jogo com mais chaves?',
    'Comece pelo tamanho que falta na sua caixa. Depois confira o comprimento das hastes e se a ponta é reta ou abaulada.',
    'Dois conjuntos, um em milímetros e outro em polegadas', 'Compare as medidas do jogo com a que o manual do móvel pede.'],
  ['ferramentas', 'nivel-de-bolha',
    'O nível cabe dentro do nicho?',
    'Uma régua longa ajuda a comparar as pontas de uma prateleira. Para um nicho estreito, meça a largura interna antes de escolher o nível.',
    'A prateleira parece torta ou é impressão?',
    'O nível de bolha ajuda a tirar a dúvida. Compare o comprimento do modelo e veja em que posições ficam as ampolas.',
    'Régua comprida sobre a prateleira e nível curto no nicho', 'No nicho, o espaço entre as laterais é o que limita o comprimento.'],
  ['ferramentas', 'organizador-parafusos',
    'A caixa fechou. As arruelas ficaram no lugar?',
    'Ao comparar organizadores, veja se a tampa encosta nas divisórias. Uma folga pode deixar as peças pequenas passarem de um compartimento para outro.',
    'O parafuso comprido cabe na divisão?',
    'Meça a peça mais longa da bancada. Compare com o espaço interno de cada nicho e confira se dá para retirar as divisórias.',
    'Organizador aberto e detalhe da tampa fechada', 'Para guardar peças compridas, confira se é possível mover as divisórias.']
];
function link(id, dep, origem, variacao) {
  const u = new URL('produtos/' + id + '.html', P.SITE);
  if (u.origin !== 'https://lojaencaixe.com.br') throw Error('Origem da loja inesperada.');
  u.search = new URLSearchParams({
    utm_source: origem, utm_medium: 'organic_social',
    utm_campaign: dep === 'infantil' ? 'brincar_em_familia' : 'bancada_em_ordem',
    utm_content: id + '_' + variacao
  }).toString();
  return u.href;
}
function selecionar(loja, ranking) {
  const catalogo = new Map(loja.produtos.map(p => [p.id, p]));
  const pos = new Map(ranking.map((p, i) => [p.id, i]));
  const itens = [];
  for (const [dep, id, a, ta, b, tb, tela, fala] of pautas) {
    const p = catalogo.get(id);
    if (!p || p.ativo === false || p.dep !== dep || p.foto || !p.busca || !pos.has(id)) continue;
    if (P.texto(p.nome, 80).length || /[<>\n]|https?:/i.test(p.nome)) continue;
    const cuidado = dep === 'infantil' ? ' Confira a idade indicada na embalagem.' : '';
    const texto = (titulo, corpo) => [avisos, titulo, corpo + cuidado, 'Veja a ficha na Loja Encaixe e compare as opções na loja parceira.'].join('\n\n');
    const A = texto(a, ta), B = texto(b, tb);
    if ([A, B, tela, fala].some(t => P.texto(t, 550).length)) continue;
    const links = {
      A: link(id, dep, 'instagram', 'story_a'), B: link(id, dep, 'instagram', 'story_b'),
      status: link(id, dep, 'whatsapp', 'status')
    };
    const status = [avisos, a, ta + cuidado, links.status].join('\n\n');
    itens.push({id, nome:p.nome, dep, imagem:'img/produtos/' + id + '-1000.webp',
      A: A + '\n' + links.A, B: B + '\n' + links.B, status, links, tela, fala});
  }
  return itens.sort((a,b) => pos.get(a.id) - pos.get(b.id));
}
function roteiros(legendas) {
  const saida = [];
  for (const [dep, titulo, abre, fecha] of [
    ['infantil', 'Três brincadeiras em família', 'Qual é a cara do domingo de vocês?', 'Confira a idade indicada na embalagem. Veja os brinquedos na Loja Encaixe.'],
    ['ferramentas', 'Três medidas para a bancada', 'Qual medida falta antes de comprar?', 'Veja as fichas de ferramentas na Loja Encaixe.']
  ]) {
    const lista = legendas.filter(x => x.dep === dep);
    if (lista.length !== 3) continue;
    const cenas = [{s:'0 a 3', tela:'Publicidade • Links de afiliado • Imagens ilustrativas. Manter o aviso visível.', fala:abre}];
    lista.forEach((x, i) => cenas.push({s:(3+6*i) + ' a ' + (9+6*i), tela:x.tela, fala:x.fala}));
    cenas.push({s:'21 a 27', tela:'Loja Encaixe • lojaencaixe.com.br', fala:fecha});
    saida.push({titulo, cenas});
  }
  return saida;
}
// Compatível com as legendas e o roteiro que a Central já exibe. Preserva o conteúdo anterior.
function adicionar(loja, ranking, orig = {}, dia = S.agora().dia) {
  const novas = selecionar(loja, ranking), ids = new Set(novas.map(x => x.id));
  const videos = roteiros(novas);
  const anteriores = (orig.legendas || []).filter(l => !ids.has(l.id));
  const opc = [...videos, ...(orig.reels ? [orig.reels] : [])];
  return {...orig, legendas:[...novas, ...anteriores], roteiros:opc,
    reels: opc.length ? opc[Math.floor(Date.parse(dia+'T12:00:00Z')/86400000) % opc.length] : null};
}
function conferir(pecas, raiz = P.RAIZ) {
  for (const p of pecas.legendas) {
    const destino = P.SITE + 'produtos/' + p.id + '.html';
    const erros = P.destino(destino, 'organico', raiz);
    if (erros.length) throw Error(p.id + ' — ' + erros.join(', '));
    for (const url of Object.values(p.links)) {
      const u = new URL(url);
      if (u.origin + u.pathname !== destino || u.username || u.password || u.hash) throw Error('URL inesperada');
    }
    const foto = fs.readFileSync(path.join(raiz, p.imagem));
    if (foto.toString('ascii',0,4)!=='RIFF' || foto.toString('ascii',8,12)!=='WEBP') throw Error('Imagem inválida de '+p.id);
  }
  if (!pecas.legendas.length) throw Error('Nenhuma peça elegível.');
}
// Rodada isolada. O estado real do painel e o sinal para compra de mídia não são lidos nem gravados.
async function gerar(loja, quando = new Date()) {
  const e = S.novo();
  Object.assign(e.config, {limiteMes:0, fracaoTeste:0, cpcMax:0, iaAtiva:false, iaChamadasDia:0});
  const alvo = {...loja, produtos:loja.produtos.filter(p => ['infantil','ferramentas'].includes(p.dep) && p.ativo !== false)};
  const r = await require('./motor.js').rodada(e, {
    loja:alvo, quando, chaveIA:'', buscar:async () => { throw Error('Rede desativada.'); }
  });
  if (r.ia.n || r.campanhas.length || r.propostas.length || S.LISTA.some(id => !r.robos[id].ultima || r.robos[id].erro))
    throw Error('Rodada orgânica interrompida. Verifique os robôs.');
  const legendas = selecionar(alvo, r.ranking);
  return {dia:S.agora(quando).dia, modo:'orgânico', robos:S.LISTA.slice(), avaliados:r.ranking.length,
    legendas, roteiros:roteiros(legendas)};
}
module.exports = {adicionar, gerar, conferir};
if (require.main === module) gerar(require('../../dados/loja.json')).then(pecas => {
  if (process.argv.includes('--conferir')) conferir(pecas);
  console.log(JSON.stringify(pecas, null, 2));
}).catch(err => {console.error(err.message); process.exitCode = 1;});
