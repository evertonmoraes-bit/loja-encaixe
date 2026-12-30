// HUNTER: escolhe os produtos com maior potencial, só com dado que dá para conferir. O que falta aparece como falta, não vira chute.
const { limpa, SITE } = require('../politica.js'), { menos, reais, cent } = require('../estado.js');
// Épocas do comércio brasileiro: [de, até, departamentos ou cômodos, motivo]. Datas em mês-dia.
const EPOCAS = [
  ['12-15', '02-20', ['volta-as-aulas'], 'volta às aulas'], ['12-01', '03-15', ['verao'], 'verão'], ['01-01', '02-15', ['cozinha', 'guarda-roupa', 'banheiro-e-lavanderia'], 'organização de começo de ano'],
  ['04-20', '05-12', ['beleza', 'casa-e-cozinha'], 'Dia das Mães'], ['07-20', '08-14', ['ferramentas', 'automotivos', 'tecnologia'], 'Dia dos Pais'], ['09-20', '10-12', ['infantil'], 'Dia das Crianças'], ['11-01', '11-30', ['tecnologia', 'casa-e-cozinha', 'apple'], 'Black Friday']
];
const naEpoca = (dia, local) => { const m = dia.slice(5); return EPOCAS.find(([a, b, l]) => l.includes(local) && (a <= b ? m >= a && m <= b : m >= a || m <= b)) };
const MIUDAS = new Set(['de', 'da', 'do', 'com', 'para', 'e', 'em', 'a', 'o', 'um', 'uma', 'kit']);
const partes = t => limpa(t).split(/[^a-z0-9]+/).filter(x => x.length > 1 && !MIUDAS.has(x));
// uma comissão só conta para um produto se pelo menos 3 de cada 4 palavras do nome aparecem no item vendido
const mesmo = (nome, item) => { const n = partes(nome), i = new Set(partes(item)); return n.length > 1 && n.filter(x => i.has(x)).length / n.length >= 0.75 };
function nota(p, loja, e, dia) {
  const pt = {}, falta = [], local = p.dep || p.comodo;
  if (p.posicao && p.posicao.data >= menos(dia, 14)) pt.procura = { p: Math.round(Math.max(3, 30 * (1 - (p.posicao.n - 1) / 25))), de: 30, por: `nº ${p.posicao.n} na lista da Amazon em ${p.posicao.data.split('-').reverse().join('/')}` }; else falta.push(p.posicao ? 'posição de vendas vencida' : 'posição de vendas');
  const ep = naEpoca(dia, local); pt.epoca = { p: ep ? 20 : 0, de: 20, por: ep ? `época de ${ep[3]}` : 'fora de época' };
  pt.pagina = p.asin ? { p: 10, de: 10, por: 'abre o produto exato' } : { p: 5, de: 10, por: 'abre a busca da Amazon' };
  const tx = e.config.comissao[local]; if (tx > 0) pt.comissao = { p: Math.round(15 * Math.min(1, tx / 0.1)), de: 15, por: `comissão de ${String(cent(tx * 100)).replace('.', ',')}% informada por você` }; else falta.push('taxa de comissão');
  const vendas = e.comissoes.filter(c => c.estado !== 'cancelada' && c.item && c.data >= menos(dia, 60) && mesmo(p.nome, c.item)), v = vendas.reduce((s, c) => s + c.valor, 0);
  if (vendas.length) pt.resultado = { p: Math.min(25, 10 + vendas.length * 5), de: 25, por: `${vendas.length} venda(s) em 60 dias, ${reais(v)} de comissão` }; else falta.push('venda própria');
  const total = Object.values(pt).reduce((s, x) => s + x.p, 0), coberto = Object.values(pt).reduce((s, x) => s + x.de, 0);
  return { id: p.id, nome: p.nome, local, grupo: p.grupo || null, nota: total, confianca: coberto, partes: pt, falta, url: `${SITE}produtos/${p.id}.html`, generico: !p.asin && !!p.busca, busca: p.busca || null };
}
module.exports = function hunter({ e, loja, hoje, diz }) {
  const vivos = loja.produtos.filter(p => p.ativo !== false && !p.foto && (p.asin || p.busca?.trim())), antes = new Map(e.ranking.map((r, i) => [r.id, i]));
  const r = vivos.map(p => nota(p, loja, e, hoje.dia)).sort((a, b) => b.nota - a.nota || b.confianca - a.confianca || a.nome.localeCompare(b.nome));
  const novos = antes.size ? r.filter(x => !antes.has(x.id)) : [], vencidas = vivos.filter(p => p.posicao && p.posicao.data < menos(hoje.dia, 14));
  e.ranking = r; const t = r[0], ep = [...new Set(r.map(x => naEpoca(hoje.dia, x.local)).filter(Boolean).map(x => x[3]))];
  diz('atlas', `Avaliei ${r.length} produtos. Na frente: ${r.slice(0, 3).map(x => `${x.nome} (${x.nota})`).join(', ')}. ${ep.length ? `Épocas em alta agora: ${ep.join(' e ')}.` : 'Nenhuma época forte agora.'}`, 'oportunidade');
  if (novos.length) diz('creative', `${novos.length} produto(s) entraram na loja desde a última rodada: ${novos.slice(0, 5).map(x => x.nome).join(', ')}.`, 'oportunidade');
  if (vencidas.length) e.alertas.push({ nivel: 'aviso', robo: 'hunter', id: 'posicoes', texto: `${vencidas.length} posições de vendas têm mais de 14 dias e saíram da nota. Atualize no painel da loja.` });
  if (!Object.keys(e.config.comissao).length) diz('profit', 'Sem a taxa de comissão de cada categoria, minha nota não mede ganho. O Everton pode copiar a tabela da conta de Associado.', 'pergunta');
  return `Ranking de ${r.length} produtos. Maior nota: ${t ? `${t.nome}, ${t.nota}` : 'nenhuma'}.`;
};
module.exports.naEpoca = naEpoca; module.exports.nota = nota;
