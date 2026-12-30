// O que o Everton manda pelo painel. Cada comando é conferido antes de valer; o que não passa vira aviso, nunca efeito pela metade.
const P = require('./politica.js'), { TETO, DIAS, LISTA, cent, reais, marca, soma, menos } = require('./estado.js');
const DATA = /^\d{4}-\d{2}-\d{2}$/, num = (x, a, b) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b, txt = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
const falha = m => { throw new Error(m) };
function metricas(e, lista, via) {
  if (!Array.isArray(lista) || lista.length > 5000) falha('lista de números inválida'); let n = 0;
  for (const m of lista) { if (!txt(m.campanha, 200) || ['__proto__', 'constructor', 'prototype'].includes(m.campanha) || !DATA.test(m.data) || !num(m.custo, 0, 1e6) || !num(m.cliques, 0, 1e8)) falha('linha de campanha inválida'); (e.metricas[txt(m.campanha, 200)] ||= {})[m.data] = { custo: cent(m.custo), cliques: m.cliques, impressoes: num(m.impressoes, 0, 1e10) ? m.impressoes : null, conversoes: num(m.conversoes, 0, 1e8) ? m.conversoes : null, via }; n++ }
  return `${n} linha(s) de campanha`;
}
const A = {
  marketplaces: (e, d, h, entradas) => {
    if (!d || Array.isArray(d) || typeof d !== 'object' || !Object.keys(d).length ||
      Object.keys(d).some(k => !['ofertas', 'categorias', 'registros'].includes(k) || !Array.isArray(d[k])))
      falha('formato do relatório de marketplaces inválido');
    entradas.marketplaces = d; // Apenas nesta rodada. A memória recebe somente os agregados.
    return 'Relatório encaminhado ao Encaixe Global Hunter.';
  },
  robo: (e, d) => { if (!LISTA.includes(d.id) || typeof d.ligado !== 'boolean') falha('robô desconhecido'); e.robos[d.id].ligado = d.ligado; return `${d.id.toUpperCase()} ${d.ligado ? 'ativado' : 'pausado'}.` },
  parada: (e, d, h) => { e.parada = { dia: h.dia, hora: h.hora, por: 'everton' }; return 'Parada de emergência ligada. Todas as campanhas ficam pausadas.' },
  liberar: e => { e.parada = null; return 'Parada de emergência desligada.' },
  aprovar: (e, d, h) => {
    const p = e.propostas.find(x => x.id === d.id); if (!p || p.situacao !== 'pendente') falha('a proposta não está mais aberta'); if (p.hash !== d.hash || marca(p.dados) !== p.hash) falha('a proposta mudou depois que você viu; confira de novo'); if (e.parada) falha('a parada de emergência está ligada');
    const outras = e.campanhas.filter(c => c.situacao === 'autorizada' && c.nome !== p.dados.nome).reduce((s, c) => s + c.orcDia, 0); if ((outras + p.dados.orcDia) * DIAS > e.config.limiteMes + 0.5) falha(`passaria do limite de ${reais(e.config.limiteMes)} por mês`);
    const er = P.campanha(p.dados); if (er.length) falha('não passou nas travas: ' + er[0]); p.situacao = 'aprovada'; p.decidida = h.dia;
    e.campanhas = [...e.campanhas.filter(c => c.id !== p.dados.id), { ...p.dados, situacao: 'autorizada', desde: h.dia, hash: p.hash }]; return `${p.dados.nome} autorizada com ${reais(p.dados.orcDia)} por dia.`;
  },
  recusar: (e, d, h) => { const p = e.propostas.find(x => x.id === d.id && x.situacao === 'pendente'); if (!p) falha('a proposta não está mais aberta'); p.situacao = 'recusada'; p.decidida = h.dia; return `Proposta recusada: ${p.titulo}.` },
  campanha: (e, d, h) => { const c = e.campanhas.find(x => x.nome === d.nome); if (!c) falha('campanha desconhecida'); if (d.acao === 'pausar') { c.situacao = 'pausada'; c.motivo = 'pausada por você'; return `${c.nome} pausada por você.` } if (d.acao === 'religar') { if (e.parada) falha('a parada de emergência está ligada'); const o = e.campanhas.filter(x => x.situacao === 'autorizada' && x !== c).reduce((s, x) => s + x.orcDia, 0); if ((o + c.orcDia) * DIAS > e.config.limiteMes + 0.5) falha('passaria do limite do mês'); c.situacao = 'autorizada'; c.motivo = null; c.desde = h.dia; return `${c.nome} religada por você.` } falha('ação desconhecida') },
  config: (e, d) => {
    const R = { limiteMes: [0, TETO], fracaoTeste: [0.05, 1], cpcMax: [0.05, 20], custosMes: [0, 1e5], iaChamadasDia: [0, 10] }, k = Object.keys(d); if (!k.length) falha('nada para mudar');
    for (const c of k) if (c === 'aliquota') { if (d[c] !== null && !num(d[c], 0, 0.6)) falha('alíquota fora do esperado') } else if (c === 'pausarSozinho') { if (typeof d[c] !== 'boolean') falha('valor inválido') } else if (c === 'comissao') { if (!d[c] || Object.entries(d[c]).some(([i, v]) => !/^[a-z-]{2,40}$/.test(i) || !num(v, 0, 0.5))) falha('taxa de comissão inválida') } else if (!R[c] || !num(d[c], ...R[c])) falha(`valor fora do permitido em ${c}`);
    for (const c of k) e.config[c] = d[c]; return `Ajustes salvos: ${k.join(', ')}.`;
  },
  comissoes: (e, d) => { if (!Array.isArray(d.lista) || !d.lista.length || d.lista.length > 5000) falha('lista de comissões inválida'); const n = d.lista.map(x => { if (!DATA.test(x.data) || !num(x.valor, 0, 1e6) || !['amazon', 'ml'].includes(x.loja) || !['aprovada', 'pendente', 'cancelada'].includes(x.estado)) falha('linha de comissão inválida'); return { data: x.data, valor: cent(x.valor), loja: x.loja, estado: x.estado, item: txt(x.item, 120) } });
    if (d.trocar) { const ds = n.map(x => x.data).sort(), lojas = new Set(n.map(x => x.loja)); e.comissoes = e.comissoes.filter(x => !lojas.has(x.loja) || x.data < ds[0] || x.data > ds.at(-1)) } e.comissoes = [...e.comissoes, ...n].sort((a, b) => a.data < b.data ? -1 : 1); return `${n.length} comissão(ões) registrada(s)${d.trocar ? ', no lugar das do mesmo período' : ''}.` },
  custo: (e, d) => { if (!DATA.test(d.data) || !num(d.valor, 0.01, 1e5) || !txt(d.nome, 80)) falha('custo inválido'); e.custos.push({ data: d.data, valor: cent(d.valor), nome: txt(d.nome, 80) }); return `Custo registrado: ${txt(d.nome, 80)}.` },
  metricas: (e, d) => `Números do Google registrados: ${metricas(e, d.lista, 'painel')}.`
};
function aplicar(e, lista, hoje, anota) {
  const feitos = new Set(e.aplicados), entradas = {};
  for (const c of Array.isArray(lista) ? lista : []) { if (!c || typeof c.id !== 'string' || c.id.length > 60 || feitos.has(c.id)) continue; feitos.add(c.id); e.aplicados.push(c.id); try { if (!Object.hasOwn(A, c.tipo)) falha('comando desconhecido'); anota({ robo: 'everton', texto: A[c.tipo](e, c.dados || {}, hoje, entradas) }) } catch (x) { anota({ robo: 'everton', texto: `Comando não aplicado (${c.tipo}): ${x.message}.`, falhou: true }) } }
  e.aplicados = e.aplicados.slice(-2000);
  return entradas;
}
module.exports = { aplicar, metricas };
