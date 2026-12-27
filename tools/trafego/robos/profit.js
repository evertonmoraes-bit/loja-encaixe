// PROFIT: conta dinheiro. Receita da loja é a comissão, nunca o valor do produto vendido. Pode vetar qualquer gasto.
const { DIAS, cent, reais, menos, soma } = require('../estado.js');
const LAVAGEM = 100;   // cliques mínimos antes de falar em ampliar
function contar(e, dia) {
  const ini = dia.slice(0, 8) + '01', c = (de, est) => cent(e.comissoes.filter(x => x.data >= de && x.data <= dia && x.estado === est).reduce((s, x) => s + x.valor, 0));
  const mes = data => 12 * Number(data.slice(0, 4)) + Number(data.slice(5, 7));
  const bloco = de => {
    const ads = soma(e, de, dia), ap = c(de, 'aprovada'), extra = cent(e.custos.filter(x => x.data >= de && x.data <= dia).reduce((s, x) => s + x.valor, 0)), meses = mes(dia) - mes(de) + 1, fixos = cent(extra + meses * e.config.custosMes);
    const imposto = e.config.aliquota == null ? null : cent(ap * e.config.aliquota), lucro = cent(ap - ads.custo - fixos - (imposto || 0));
    return { anuncios: ads.custo, cliques: ads.cliques, saidas: ads.temConv ? cent(ads.conversoes) : null, aprovadas: ap, pendentes: c(de, 'pendente'), canceladas: c(de, 'cancelada'), custos: fixos, imposto, lucro, retorno: ads.custo > 0 ? cent((ap - (imposto || 0) - fixos) / ads.custo) : null, empate: cent((ads.custo + fixos) / (1 - (e.config.aliquota || 0))) };
  };
  const primeira = [...Object.values(e.metricas).flatMap(d => Object.keys(d)), ...e.comissoes.map(x => x.data), ...e.custos.map(x => x.data)]
    .filter(data => data && data <= dia).sort()[0] || dia;
  return { dia, hoje: { anuncios: soma(e, dia, dia).custo }, mes: bloco(ini), tudo: bloco(primeira), temGasto: Object.keys(e.metricas).length > 0, temComissao: e.comissoes.length > 0, impostoInformado: e.config.aliquota != null };
}
// quanto dá para arriscar por dia agora, e por quê
function teto(e, dia) {
  const d = e.dinheiro, lim = e.config.limiteMes, jaDia = e.campanhas.filter(c => c.situacao === 'autorizada').reduce((s, c) => s + c.orcDia, 0) + e.propostas.filter(p => p.situacao === 'pendente' && p.tipo === 'campanha').reduce((s, p) => s + p.dados.orcDia, 0), ganho = d.tudo.aprovadas;
  const provado = d.tudo.cliques >= LAVAGEM && d.tudo.aprovadas > 0 && d.tudo.lucro > 0;
  const mes = provado ? lim : lim * e.config.fracaoTeste, acabou = !provado && d.tudo.anuncios >= mes, livre = acabou ? 0 : Math.max(0, Math.min(mes / DIAS - jaDia, (lim - d.mes.anuncios) / DIAS));
  return { porDia: Math.floor(livre * 100) / 100, provado, mes: cent(mes), porque: acabou ? `a verba de teste de ${reais(mes)} já foi usada sem lucro comprovado` : provado ? 'o lucro já apareceu em comissão aprovada' : d.temComissao ? `ainda não há lucro comprovado (${reais(ganho)} em comissões aprovadas, ${d.tudo.cliques} cliques)` : 'ainda não existe nenhuma comissão registrada' };
}
const DIAS_NUM = 2;
function vigiar({ e, hoje, diz, agir, propor }) {
  const d = e.dinheiro = contar(e, hoje.dia), lim = e.config.limiteMes, vivas = e.campanhas.filter(c => c.situacao === 'autorizada'), gasto = d.mes.anuncios;
  if (!d.temGasto && !d.temComissao) diz('atlas', 'Ainda não há gasto nem comissão registrados. Não calculo lucro sem número real.', 'numeros');
  else diz('atlas', `Mês até hoje: ${reais(d.mes.anuncios)} em anúncios, ${reais(d.mes.aprovadas)} em comissões aprovadas e ${reais(d.mes.pendentes)} pendentes. ${d.mes.lucro >= 0 ? 'Lucro' : 'Prejuízo'} de ${reais(Math.abs(d.mes.lucro))}${d.impostoInformado ? '' : ' antes do imposto'}.`, 'numeros');
  if (gasto >= lim * 0.95) { for (const c of vivas) agir({ tipo: 'pausar', campanha: c.nome, motivo: `o mês chegou a ${reais(gasto)}, no limite de ${reais(lim)}`, sempre: true }); e.alertas.push({ nivel: 'grave', robo: 'profit', id: 'limite', texto: `O gasto do mês chegou a ${reais(gasto)}. Mandei pausar tudo.` }) }
  else if (gasto >= lim * 0.8) e.alertas.push({ nivel: 'aviso', robo: 'profit', id: 'limite80', texto: `Já foram ${reais(gasto)} dos ${reais(lim)} do mês.` });
  const ganho = d.tudo.aprovadas, teste = lim * e.config.fracaoTeste;
  if (vivas.length && d.tudo.anuncios >= teste && ganho < d.tudo.anuncios * 0.25) for (const c of vivas) agir({ tipo: 'pausar', campanha: c.nome, motivo: `o teste gastou ${reais(d.tudo.anuncios)} e voltou só ${reais(ganho)} em comissão aprovada` });
  const ult = Object.values(e.metricas).flatMap(x => Object.keys(x)).sort().pop();
  if (vivas.some(c => c.desde <= menos(hoje.dia, DIAS_NUM)) && (!ult || ult < menos(hoje.dia, DIAS_NUM))) e.alertas.push({ nivel: 'aviso', robo: 'profit', id: 'sem-numeros', texto: 'Há campanha autorizada e nenhum número novo do Google há mais de 2 dias. Enquanto isso, não aceito aumento.' });
  if (e.config.aliquota == null) e.alertas.push({ nivel: 'aviso', robo: 'profit', id: 'imposto', texto: 'Falta a alíquota do imposto sobre a comissão. Confirme com o contador e informe em Ajustes.' });
  if (d.temGasto && !d.temComissao) e.alertas.push({ nivel: 'aviso', robo: 'profit', id: 'comissao', texto: 'Há gasto em anúncio, mas nenhuma comissão foi lançada. Cole o relatório da Amazon em Dinheiro.' });
  return d.temGasto || d.temComissao ? `Mês: ${reais(d.mes.lucro)} de resultado.` : 'Sem número real para calcular.';
}
module.exports = { contar, teto, vigiar, LAVAGEM };
