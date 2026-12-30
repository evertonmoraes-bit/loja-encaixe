// TARGET: monta campanhas de busca, lê os números do Google e propõe ajuste. Aumentar gasto sempre depende do Everton; diminuir ele pode fazer sozinho.
const P = require('../politica.js'), { DIAS, cent, reais, menos, soma, marca } = require('../estado.js'), REG = require('../../../painel/regras.js');
const MIN_DIA = 9;   // abaixo disso a campanha recebe poucos cliques e não ensina nada
// A comissão é uma parte do valor vendido: com a mesma nota, item de valor maior rende mais por clique.
const VALOR = /mochila|faculdade|calculadora|panela|cadeir|carrinho|berco/;
const vivas = e => e.campanhas.filter(c => c.situacao === 'autorizada');
function candidatas(e, loja) {
  const porLocal = {};
  // Se o HUNTER estiver pausado, o ranking pode ser anterior à troca do parceiro.
  const buscas = new Map(loja.produtos.filter(p => p.ativo !== false && !p.asin && p.busca).map(p => [p.id, p.busca]));
  for (const r of e.ranking) if (r.generico && buscas.get(r.id) === r.busca && !P.palavra(r.busca).length) (porLocal[r.local] ||= []).push(r);
  return Object.entries(porLocal).map(([local, l]) => {
    const dep = loja.departamentos.find(d => d.id === local), com = loja.comodos.find(d => d.id === local), base = dep ? `${P.SITE}departamentos/${local}.html` : `${P.SITE}categorias/${local}.html`;
    if (P.destino(base, 'google').length || l.length < 6) return null;
    const grupos = Object.entries(l.reduce((m, r) => ((m[r.grupo || (dep || com).nome] ||= []).push(r), m), {})).filter(([, x]) => x.length >= 3).map(([nome, x]) => {
      const url = dep && dep.grupos && dep.grupos.length ? `${base}#g-${REG.slug(nome)}` : base, top = x.slice(0, 8);
      return { nome, url: P.destino(url, 'google').length ? base : url, produtos: top.slice(0, 6).map(r => r.id), palavras: [...new Set(top.map(r => r.busca.toLowerCase()))], peso: top.slice(0, 5).reduce((s, r) => s + r.nota, 0) / Math.min(5, top.length) + (VALOR.test(P.limpa(nome)) ? 5 : 0), qtd: x.length };
    }).sort((a, b) => b.peso - a.peso || b.qtd - a.qtd).slice(0, 4).map(({ peso, qtd, ...g }) => g);
    return grupos.length ? { local, nome: `ENCAIXE | Busca | ${(dep || com).nome}`, peso: l.slice(0, 10).reduce((s, r) => s + r.nota, 0) / Math.min(10, l.length), qtd: l.length, grupos } : null;
  }).filter(Boolean).sort((a, b) => b.peso - a.peso || b.qtd - a.qtd);
}
// primeira parte: o que TARGET gostaria de fazer com uma verba por dia
function planejar(ctx, verbaDia) {
  const { e, loja, hoje } = ctx, ja = new Set([...e.campanhas.map(c => c.local), ...e.propostas.filter(p => p.tipo === 'campanha' && (p.situacao === 'pendente' || (p.situacao === 'recusada' && p.quando >= menos(hoje.dia, 30)))).map(p => p.dados.local)]);
  const c = candidatas(e, loja).filter(x => !ja.has(x.local)), n = Math.min(3, c.length, Math.floor(verbaDia / MIN_DIA)); if (n < 1) return [];
  return c.slice(0, n).map(({ peso, qtd, ...x }) => ({ ...x, grupos: x.grupos.slice(0, Math.max(2, Math.min(4, Math.floor(verbaDia / n / 4.5)))), id: 'busca-' + x.local, canal: 'google', orcDia: Math.floor(verbaDia / n * 100) / 100, cpcMax: e.config.cpcMax, lugar: 'Brasil', idioma: 'pt', negativas: [...P.NEGATIVAS] }));
}
// segunda parte: olhar os números de quem já está no ar
function cuidar({ e, hoje, diz, propor, agir }) {
  const de = menos(hoje.dia, 14); let vistos = 0;
  for (const c of vivas(e)) {
    const m = soma(e, c.desde > de ? c.desde : de, hoje.dia, c.nome); if (!m.dias) continue; vistos++;
    const ctr = m.impressoes ? m.cliques / m.impressoes : null, cpc = m.cliques ? m.custo / m.cliques : null;
    diz('profit', `${c.nome}: ${m.cliques} cliques, ${reais(m.custo)}${cpc ? `, ${reais(cpc)} por clique` : ''}${ctr != null ? `, ${(ctr * 100).toFixed(1).replace('.', ',')}% de quem viu clicou` : ''}${m.temConv ? `, ${cent(m.conversoes)} saídas para a loja parceira` : ', sem medir saída para a loja parceira'}.`, 'numeros');
    if (m.temConv && m.cliques >= 60 && m.conversoes === 0) { agir({ tipo: 'pausar', campanha: c.nome, motivo: `${m.cliques} cliques e nenhuma saída para a loja parceira` }); continue }
    if (cpc && m.cliques >= 20 && cpc > c.cpcMax * 1.1) e.alertas.push({ nivel: 'aviso', robo: 'target', id: 'cpc-' + c.id, texto: `${c.nome}: o clique está em ${reais(cpc)}, acima do teto de ${reais(c.cpcMax)}. Confira a estratégia de lance no Google Ads.` });
    if (m.impressoes >= 1000 && ctr < 0.02) diz('creative', `${c.nome}: menos de 2% de quem vê clica. Preciso de títulos mais próximos do que a pessoa pesquisa.`, 'pedido');
  }
  return vistos;
}
module.exports = { planejar, cuidar, vivas, candidatas, MIN_DIA };
