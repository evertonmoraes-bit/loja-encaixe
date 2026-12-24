// ATLAS: coordena, resolve divergência, pede aprovação e escreve o relatório. Ele não gasta: só propõe.
const P = require('../politica.js'), T = require('./target.js'), F = require('./profit.js'), { DIAS, cent, reais, marca, menos, soma } = require('../estado.js');
// Rodada de negociação: TARGET pede, PROFIT responde, TARGET refaz e ATLAS fecha.
function negociar(ctx) {
  const { e, diz, hoje } = ctx, cheio = Math.floor(e.config.limiteMes / DIAS * 100) / 100;
  if (e.parada) { diz('todos', 'Parada de emergência ligada. Nenhum plano novo até o Everton liberar.', 'decisao'); return [] }
  if (!e.robos.target.ligado) { diz('todos', 'O TARGET está pausado, então não há plano de campanha.', 'decisao'); return [] }
  if (!e.robos.profit.ligado) { diz('todos', 'O PROFIT está pausado. Sem quem confira o dinheiro, não aprovo gasto novo.', 'decisao'); return [] }
  if (F.teto(e, hoje.dia).porDia < T.MIN_DIA) return [];   // sem verba livre não há o que negociar
  const pedido = T.planejar(ctx, cheio); if (!pedido.length) return [];
  diz('profit', `Quero abrir ${pedido.length} campanha(s) com ${reais(cheio)} por dia: ${pedido.map(c => c.nome.split(' | ').pop()).join(', ')}.`, 'pedido', 'target');
  const t = F.teto(e, hoje.dia); if (t.porDia >= cheio) { diz('target', `De acordo: ${t.porque}.`, 'resposta', 'profit'); return pedido }
  diz('target', `Discordo do valor. Aceito até ${reais(t.porDia)} por dia agora: ${t.porque}. ${t.provado ? '' : `O teste vai até ${reais(t.mes)} no mês.`}`.trim(), 'contestacao', 'profit');
  const novo = T.planejar(ctx, t.porDia);
  if (!novo.length) { diz('profit', `Com ${reais(t.porDia)} por dia nenhuma campanha recebe clique suficiente para ensinar algo. Espero a próxima fase.`, 'resposta', 'target'); return [] }
  diz('profit', `Refiz: ${novo.length} campanha(s), ${reais(novo.reduce((s, c) => s + c.orcDia, 0))} por dia. Menos campanhas, mais cliques em cada uma.`, 'resposta', 'target');
  diz('todos', `Fico com a versão do PROFIT: começar por ${novo.map(c => c.nome.split(' | ').pop()).join(' e ')}. Só amplio quando houver comissão aprovada maior que o gasto.`, 'decisao'); return novo;
}
function fechar({ e, hoje, diz, propor }, plano) {
  for (const c of plano) {
    const erros = P.campanha(c); if (erros.length) { diz('target', `Barrei ${c.nome}: ${erros.slice(0, 3).join('; ')}.`, 'veto'); e.alertas.push({ nivel: 'aviso', robo: 'atlas', id: 'veto-' + c.id, texto: `${c.nome} não passou nas travas: ${erros[0]}.` }); continue }
    propor({ tipo: 'campanha', robo: 'atlas', titulo: `Abrir ${c.nome}`, motivo: `${reais(c.orcDia)} por dia, no máximo ${reais(c.orcDia * DIAS)} por mês. Clique de até ${reais(c.cpcMax)}. ${c.grupos.length} grupos e ${c.grupos.reduce((s, g) => s + g.anuncios.length, 0)} anúncios em teste.`, dados: c });
  }
}
function aprender({ e, hoje, diz }) {
  for (const d of e.decisoes) if (d.medir && !d.medido && d.dia <= menos(hoje.dia, 8)) {
    const a = d.antes, b = soma(e, menos(d.dia, -1), menos(d.dia, -7), d.campanha); d.medido = true; if (!a.cliques || !b.cliques) continue;
    const x = cent(a.custo / a.cliques), y = cent(b.custo / b.cliques); e.licoes.push({ dia: hoje.dia, texto: `${d.texto} Uma semana depois, o clique foi de ${reais(x)} para ${reais(y)} e os cliques de ${a.cliques} para ${b.cliques}.` }); diz('todos', e.licoes.at(-1).texto, 'aprendizado');
  }
  e.licoes = e.licoes.slice(-60);
}
async function relatar({ e, hoje, diz, ia }) {
  const pend = e.propostas.filter(p => p.situacao === 'pendente'), d = e.dinheiro;
  if (!e.relatorios.length || e.relatorios.at(-1).dia !== hoje.dia) {
    const l = [`Produtos na frente: ${e.ranking.slice(0, 5).map(r => `${r.nome} (${r.nota})`).join(', ') || 'sem ranking'}.`,
      d && (d.temGasto || d.temComissao) ? `Dinheiro no mês: ${reais(d.mes.anuncios)} em anúncios, ${reais(d.mes.aprovadas)} aprovados, ${reais(d.mes.pendentes)} pendentes, resultado de ${reais(d.mes.lucro)}${d.impostoInformado ? '' : ' antes do imposto'}.` : 'Dinheiro: ainda sem gasto e sem comissão registrados.',
      pend.length ? `Esperando você: ${pend.map(p => p.titulo).join('; ')}.` : 'Nada esperando a sua aprovação.', ...e.alertas.slice(0, 5).map(a => a.texto)];
    e.relatorios = [...e.relatorios, { dia: hoje.dia, linhas: l }].slice(-60); diz('everton', `Relatório de ${hoje.dia.split('-').reverse().join('/')} pronto.`, 'relatorio');
  }
  const seg = menos(hoje.dia, (hoje.semana + 6) % 7);
  if (!e.semana || e.semana.de !== seg) {
    const ep = [...new Set(e.ranking.filter(r => r.partes.epoca && r.partes.epoca.p).map(r => r.partes.epoca.por))], fila = [];
    if (pend.length) fila.push(`Decidir ${pend.length} proposta(s) em Aprovações.`); if (e.config.aliquota == null) fila.push('Informar a alíquota do imposto.'); if (!Object.keys(e.config.comissao).length) fila.push('Copiar as taxas de comissão da conta de Associado.'); if (!e.comissoes.length) fila.push('Lançar as comissões que já existem.');
    if (e.criativos && e.criativos.legendas.length) fila.push(`Publicar ${Math.min(3, e.criativos.legendas.length)} posts prontos no Instagram, sem custo.`); fila.push('Atualizar as posições de mais vendidos no painel da loja.');
    let critica = null; if (ia.pode()) { const r = await ia.pedir(`Você revisa o plano semanal de um site de afiliado brasileiro com orçamento pequeno. Dados: épocas ${ep.join(', ') || 'nenhuma'}; tarefas: ${fila.join(' ')}; produtos na frente: ${e.ranking.slice(0, 5).map(x => x.nome).join(', ')}. Aponte até 3 riscos ou melhorias, sem inventar número. Responda só com JSON: {"pontos":["..."]}`); critica = r && Array.isArray(r.pontos) ? r.pontos.filter(x => typeof x === 'string').slice(0, 3).map(x => x.slice(0, 240)) : null }
    e.semana = { de: seg, foco: ep.length ? ep.join(' e ') : 'produtos com maior nota', fila, critica }; diz('todos', `Plano da semana: foco em ${e.semana.foco}.`, 'plano');
  }
}
module.exports = { negociar, fechar, aprender, relatar };
