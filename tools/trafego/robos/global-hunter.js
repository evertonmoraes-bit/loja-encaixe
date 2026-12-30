// Especialista consultivo do HUNTER. Não recebe funções de campanha, gravação, rede ou IA.
'use strict';
const H = require('../../../painel/global-hunter.js');
const I = require('../../../painel/indicadores.js');
const { publicar } = require('../estado.js');
const canais = { amazon: 'Amazon', ml: 'Mercado Livre', shopee: 'Shopee' };

function curadoria(produtos, ofertas, categorias, dia) {
  const r = H.analisar(produtos, ofertas, categorias, dia);
  const mapeadas = r.categorias.filter(c => c.verificada && c.elegivel && c.mapeada);
  return {
    mapeadas: categorias.length ? mapeadas.length : null,
    lacunas: mapeadas.length ? r.lacunas.length : null,
    ofertas: ofertas.length || null,
    duplicadas: ofertas.length ? r.ranking.filter(o => o.duplicadoDe).length : null,
    selecionadas: ofertas.length ? r.selecionados.length : null,
    loteInicial: ofertas.length ? r.loteInicial.length : null,
    expansao: ofertas.length ? r.expansao.length : null,
    maiorNotaSelecionada: r.selecionados[0]?.nota ?? null
  };
}

function indicadores(produtos, registros, dia) {
  const r = I.resumir(produtos, registros, dia);
  const dados = { inicio: r.inicio, fim: r.fim, ignorados: r.ignorados, conflitos: r.conflitos };
  for (const nome of Object.keys(canais)) {
    const c = r[nome];
    dados[nome] = {
      registros: c.registros, cliques: c.cliques, conversoes: c.conversoes, confirmada: c.confirmada,
      pendente: c.pendente, estimada: c.estimada, cobertura: c.cobertura,
      invalidos: c.ofertas.some(o => o.link != null) ? c.invalidos.length : null,
      indisponiveis: c.ofertas.some(o => o.disponivel != null) ? c.indisponiveis.length : null,
      alteracoes: c.ofertas.length ? c.alteracoes.length : null
    };
  }
  return dados;
}

function informe(c, i) {
  const frases = [];
  if (c?.lacunas != null) frases.push(c.lacunas + ' categoria(s) ausente(s) entre ' + c.mapeadas + ' mapeadas.');
  if (c?.ofertas) frases.push(c.selecionadas + ' de ' + c.ofertas + ' ofertas Shopee para revisão e ' + c.duplicadas + ' possível(is) duplicata(s).');
  if (i?.fim) {
    frases.push('Último registro em ' + i.fim + '.');
    for (const [id, nome] of Object.entries(canais)) {
      const canal = i[id];
      if (!canal.registros) continue;
      const itens = [canal.registros + ' registro(s)'];
      if (canal.invalidos) itens.push(canal.invalidos + ' link(s) inválido(s)');
      if (canal.indisponiveis) itens.push(canal.indisponiveis + ' indisponível(is)');
      if (canal.alteracoes) itens.push(canal.alteracoes + ' mudança(s)');
      frases.push(nome + ' com ' + itens.join(', ') + '.');
    }
  }
  if (i?.ignorados || i?.conflitos) frases.push('Revise as linhas ignoradas ou conflitantes na Central.');
  return frases.join(' ');
}

module.exports = function globalHunter({ e, loja, hoje, diz }, fonte) {
  const registrar = (estado, texto, dados) => publicar(e, 'globalHunter', hoje.dia, { estado, texto, ...dados });
  if (!e.robos.hunter.ligado) return registrar('pausado', 'O Encaixe Global Hunter acompanha a pausa do HUNTER.');
  if (fonte == null) return registrar('indisponivel', 'Dados de marketplaces indisponíveis nesta rodada.');
  // Nunca copiar para o estado ou para os logs os textos, URLs, identificadores ou erros da entrada.
  try {
    if (typeof fonte !== 'object' || Array.isArray(fonte) ||
      Object.keys(fonte).some(k => !['categorias', 'ofertas', 'registros'].includes(k) || !Array.isArray(fonte[k])))
      return registrar('invalido', 'Confira o formato do relatório de marketplaces.');
    const { categorias = [], ofertas = [], registros = [] } = fonte;
    const c = ofertas.length || categorias.length ? curadoria(loja.produtos, ofertas, categorias, hoje.dia) : null;
    const i = registros.length ? indicadores(loja.produtos, registros, hoje.dia) : null;
    const texto = informe(c, i);
    const disponivel = !!(c?.ofertas || c?.mapeadas || i?.fim);
    registrar(disponivel ? 'disponivel' : 'indisponivel', texto || 'Dados de marketplaces indisponíveis nesta rodada.',
      { curadoria: c, indicadores: i });
    if (disponivel) diz('atlas', 'Encaixe Global Hunter. ' + texto, 'marketplaces');
  } catch {
    registrar('invalido', 'Relatório de marketplaces inválido. Confira o arquivo na Central.');
  }
};
