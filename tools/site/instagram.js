// Atalhos para os produtos dos Reels e dos carrosséis. Sem chamadas à rede social.
const selecao = [
  ['aspirador-wap-car', 'Aspirador de carro', 'Cabo de 12 V'],
  ['mini-aspirador-sem-fio', 'Mini aspirador', 'Sem fio'],
  ['cabos', 'Organizador de cabos', 'Para a mesa'],
  ['xicaras-de-cafe', 'Xícaras de café', 'Confira os pires'],
  ['liquidificador', 'Liquidificador', 'Capacidade útil'],
  ['compressor-de-ar-mibee', 'Compressor portátil', 'Para pneus'],
  ['luminaria-de-armario-com-sensor', 'Luminária LED', 'Com sensor'],
  ['suporte-com-carregamento-sem-fio', 'Suporte para celular', 'Recarga sem fio'],
  ['robo-aspirador', 'Robô aspirador', 'Altura sob o sofá'],
  ['geladeira', 'Organizadores', 'Para geladeira'],
  ['temperos', 'Porta-temperos', 'Giratório'],
  ['talheres', 'Divisórias', 'Para talheres']
];
function atalhos(todos) {
  const {arqFoto, esc, I} = require('./base');
  const ativos = new Set(todos.filter(p=>p.ativo!==false).map(p=>p.id));
  const itens = selecao.filter(([id])=>ativos.has(id)).map(([id,nome,dica]) =>
    `<a href="produtos/${id}.html"><img src="${arqFoto(id,320)}" width="60" height="60" loading="lazy" alt=""><span>${esc(nome)}<small>${esc(dica)}</small></span></a>`);
  if (!itens.length) return '';
  return `<div class="wrap"><details id="vi-no-instagram" class="do-feed">
    <summary>${I.insta}<strong>Vi no Instagram</strong><span>Produtos dos posts</span></summary>
    <div class="feed-info"><a href="7-dias/">Ver as 7 dicas de organização →</a><small>Publicidade · Links de afiliado · Imagens ilustrativas</small></div>
    <nav aria-label="Produtos dos posts do Instagram">${itens.join('\n')}</nav>
  </details></div>\n`;
}
module.exports = {atalhos};
