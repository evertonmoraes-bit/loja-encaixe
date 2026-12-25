// Memória compartilhada dos cinco robôs: um só estado, com conversa, decisões, campanhas e números.
const { createHash } = require('crypto');
const TETO = 1000;   // R$ por mês. Só muda aqui, por decisão do Everton.
const DIAS = 30.4;   // o Google cobra no máximo 30,4 vezes o orçamento diário por mês
const LISTA = ['atlas', 'hunter', 'creative', 'target', 'profit'];
const novo = () => ({
  v: 1, criado: null, rodada: 0, ultima: null, parada: null,
  config: { limiteMes: TETO, fracaoTeste: 0.3, cpcMax: 0.8, pausarSozinho: true, aliquota: null, custosMes: 0, comissao: {}, iaChamadasDia: 2, iaAtiva: false },
  robos: Object.fromEntries(LISTA.map(r => [r, { ligado: true, ultima: null, fez: 'Ainda não rodou.' }])),
  ranking: [], campanhas: [], criativos: null, propostas: [], metricas: {}, comissoes: [], custos: [], insights: {}, ia: { dia: null, n: 0 },
  mensagens: [], decisoes: [], licoes: [], alertas: [], relatorios: [], semana: null, aplicados: [], dinheiro: null, integracoes: []
});
const ordenado = v => Array.isArray(v) ? v.map(ordenado) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, ordenado(v[k])])) : v;
const marca = d => createHash('sha256').update(JSON.stringify(ordenado(d))).digest('hex').slice(0, 12);
const cent = n => Math.round(n * 100) / 100;
const reais = n => 'R$ ' + cent(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// dia e hora de Brasília
const agora = (d = new Date()) => { const p = Object.fromEntries(new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }).formatToParts(d).map(x => [x.type, x.value])); return { dia: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}`, iso: d.toISOString(), semana: new Date(`${p.year}-${p.month}-${p.day}T12:00:00Z`).getUTCDay() } };
const menos = (dia, n) => new Date(Date.parse(dia + 'T12:00:00Z') - n * 864e5).toISOString().slice(0, 10);
const publicar = (e, robo, dia, dados) => { e.insights ||= {}; e.insights[robo] = { dia, rodada: e.rodada, ...dados } };
// soma os números das campanhas entre duas datas
function soma(e, de, ate, nome) {
  const r = { custo: 0, cliques: 0, impressoes: 0, conversoes: 0, dias: 0, temConv: false }, dias = new Set();
  for (const [n, d] of Object.entries(e.metricas)) if (!nome || n === nome) for (const [dia, m] of Object.entries(d)) if (dia >= de && dia <= ate) { r.custo += m.custo; r.cliques += m.cliques; r.impressoes += m.impressoes || 0; if (m.conversoes != null) { r.conversoes += m.conversoes; r.temConv = true } dias.add(dia) }
  r.custo = cent(r.custo); r.dias = dias.size; return r;
}
module.exports = { TETO, DIAS, LISTA, novo, marca, cent, reais, agora, menos, soma, publicar };
