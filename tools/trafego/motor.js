// Encaixe AI Traffic 5.0: uma rodada dos cinco robôs.
//   node tools/trafego/motor.js <pasta>            abre a memória cifrada da pasta, roda e grava de volta
//   TRAFEGO_CHAVE   chave do cofre (43 letras, criada no painel). Sem ela o motor não roda.
//   ANTHROPIC_API_KEY  opcional: textos com inteligência artificial.
const fs = require('fs'), path = require('path'), S = require('./estado.js'), P = require('./politica.js'), C = require('./comandos.js'), COFRE = require('../../painel/trafego/cofre.js');
const hunter = require('./robos/hunter.js'), creative = require('./robos/creative.js'), target = require('./robos/target.js'), profit = require('./robos/profit.js'), atlas = require('./robos/atlas.js');
const globalHunter = require('./robos/global-hunter.js');
const INTEGRA = (e, hoje, temIA) => {
  const viaScript = Object.values(e.metricas).some(d => Object.entries(d).some(([dia, m]) => m.via === 'script' && dia >= S.menos(hoje.dia, 2)));
  return [
    ['GitHub', 'ligado', 'Roda os robôs de hora em hora e guarda a memória cifrada.'],
    ['Google Ads', viaScript ? 'ligado' : 'espera', viaScript ? 'O script manda os números e obedece às pausas.' : 'Falta colar o script na sua conta do Google Ads. Até lá, cole o relatório em Dinheiro.'],
    ['Amazon Associados', 'manual', 'Comissão entra pelo relatório que você cola. A API da Amazon exige 10 vendas qualificadas em 30 dias.'],
    ['Encaixe Global Hunter', e.insights?.globalHunter?.estado === 'disponivel' ? 'manual' : 'espera', e.insights?.globalHunter?.texto || 'Dados de marketplaces indisponíveis.'],
    ['Mercado Livre Afiliados', 'manual', 'Não achei API pública de comissões. Os termos não aceitam anúncio em buscador, então o Google Ads só leva a páginas sem link deles.'],
    ['Meta Ads e Instagram', 'parcial', 'As legendas e o roteiro ficam prontos. Não há campanha paga nem publicação automática.'],
    ['Google Analytics 4 e Tag Manager', 'espera', 'Falta o código da sua conta. A instalação muda a segurança e a página de privacidade da loja.'],
    ['Inteligência artificial', temIA ? 'ligado' : 'espera', temIA ? 'Escreve variações de anúncio e revisa o plano da semana.' : 'Falta a chave da API. Sem ela, os robôs trabalham por regra.']
  ].map(([nome, estado, texto]) => ({ nome, estado, texto }));
};
async function rodada(e, { comandos = [], recebidos = [], marketplaces, paradaRapida = null, loja, quando = new Date(), chaveIA = '', buscar } = {}) {
  const hoje = S.agora(quando), antes = e.mensagens.length; e = structuredClone(e); e.criado ||= hoje.iso; e.rodada++; e.alertas = [];
  const anota = d => e.decisoes.push({ dia: hoje.dia, hora: hoje.hora, ...d });
  const fala = de => (para, texto, tipo = 'mensagem', quem) => { const m = { dia: hoje.dia, hora: hoje.hora, rodada: e.rodada, de: quem || de, para, tipo, texto }, ult = [...e.mensagens].reverse().find(x => x.de === m.de && x.para === para && x.tipo === tipo); if (!ult || ult.texto !== texto) e.mensagens.push(m) };
  const agir = de => ({ tipo, campanha, motivo, sempre }) => { const c = e.campanhas.find(x => x.nome === campanha && x.situacao === 'autorizada'); if (!c || tipo !== 'pausar') return; if (!e.config.pausarSozinho && !sempre) { e.alertas.push({ nivel: 'grave', robo: de, id: 'pausa-' + c.id, texto: `Recomendo pausar ${campanha}: ${motivo}.` }); return } c.situacao = 'pausada'; c.motivo = motivo; anota({ robo: de, texto: `Pausei ${campanha}: ${motivo}.`, medir: true, campanha, antes: S.soma(e, S.menos(hoje.dia, 7), hoje.dia, campanha) }); fala(de)('todos', `Pausei ${campanha}: ${motivo}.`, 'acao') };
  const propor = p => { const hash = S.marca(p.dados); if (e.propostas.some(x => x.situacao === 'pendente' && x.tipo === p.tipo && x.dados.id === p.dados.id)) return; e.propostas.push({ ...p, id: `${p.tipo}-${p.dados.id}-${hash}`, hash, situacao: 'pendente', quando: hoje.dia }); fala('atlas')('everton', `Preciso da sua aprovação: ${p.titulo}. ${p.motivo}`, 'aprovacao') };
  const entradas = C.aplicar(e, comandos, hoje, anota);
  for (const r of recebidos) try { C.metricas(e, r, 'script') } catch (x) { e.alertas.push({ nivel: 'aviso', robo: 'target', id: 'script', texto: `O script do Google mandou números que não consegui ler: ${x.message}.` }) }
  if (paradaRapida && paradaRapida.ligada && !e.parada) { e.parada = { dia: hoje.dia, hora: hoje.hora, por: 'botão do painel' }; anota({ robo: 'everton', texto: 'Parada de emergência ligada pelo botão do painel.' }) }
  for (const p of e.propostas) if (p.situacao === 'pendente' && p.quando < S.menos(hoje.dia, 14)) { p.situacao = 'vencida'; anota({ robo: 'atlas', texto: `Proposta vencida sem resposta: ${p.titulo}.` }) }
  // Autorização dada antes continua valendo só enquanto a campanha passa nas travas de hoje.
  for (const c of e.campanhas) if (c.situacao === 'autorizada') { const er = P.campanha(c); if (er.length) { c.situacao = 'pausada'; c.motivo = 'deixou de passar nas travas: ' + er[0]; anota({ robo: 'atlas', texto: `Pausei ${c.nome}: ${c.motivo}.` }) } }
  const ia = require('./ia.js')(e, hoje, chaveIA, buscar), ctx = de => ({ e, loja, hoje, diz: fala(de), agir: agir(de), propor, ia });
  const roda = async (id, f, r = e.robos[id]) => { if (!r.ligado) { r.fez = 'Pausado por você.'; return null } try { const x = await f(); r.ultima = `${hoje.dia} ${hoje.hora}`; if (typeof x === 'string') r.fez = x; r.erro = null; return x } catch (x) { r.erro = x.message.slice(0, 200); e.alertas.push({ nivel: 'grave', robo: id, id: 'erro-' + id, texto: `${id.toUpperCase()} parou com erro: ${r.erro}` }); return null } };
  e.dinheiro = profit.contar(e, hoje.dia);
  await roda('hunter', () => hunter(ctx('hunter')));
  globalHunter({ e, loja, hoje, diz: fala('hunter') }, entradas.marketplaces ?? marketplaces);
  await roda('target', () => { const n = target.cuidar(ctx('target')); return n ? `Acompanhei ${n} campanha(s).` : 'Nenhuma campanha no ar para acompanhar.' });
  await roda('profit', () => profit.vigiar(ctx('profit')));
  const plano = await roda('atlas', () => atlas.negociar(ctx('atlas'))) || [];
  await roda('creative', () => creative({ ...ctx('creative'), plano }));
  await roda('atlas', async () => { const x = ctx('atlas'); if (e.robos.creative.ligado) atlas.fechar(x, plano); else if (plano.length) x.diz('todos', 'O CREATIVE está pausado. Sem anúncio, não peço aprovação de campanha.', 'decisao'); atlas.aprender(x); await atlas.relatar(x); const n = e.propostas.filter(p => p.situacao === 'pendente').length; return n ? `${n} proposta(s) esperando você.` : 'Sem pendência para você.' });
  e.integracoes = INTEGRA(e, hoje, !!chaveIA); e.ultima = hoje.iso; e.mensagens = e.mensagens.slice(-400); e.decisoes = e.decisoes.slice(-1000);
  e.propostas = [...e.propostas.filter(p => p.situacao !== 'pendente').slice(-60), ...e.propostas.filter(p => p.situacao === 'pendente')];
  const velho = S.menos(hoje.dia, 400); for (const n in e.metricas) for (const d in e.metricas[n]) if (d < velho) delete e.metricas[n][d];
  return e;
}
// O que o script dentro do Google Ads precisa saber. Este arquivo é público: só leva nome da campanha, liga ou desliga, e o orçamento.
const sinal = e => ({ v: 1, quando: e.ultima, parada: !!e.parada, limiteMes: e.config.limiteMes, campanhas: Object.fromEntries(e.campanhas.map(c => [c.nome, { ligada: !e.parada && c.situacao === 'autorizada', orcDia: c.orcDia, cpcMax: c.cpcMax }])) });
module.exports = { rodada, sinal, INTEGRA };
if (require.main === module) (async () => {
  const pasta = process.argv[2], k = (process.env.TRAFEGO_CHAVE || '').trim(), f = n => path.join(pasta, n), le = n => fs.existsSync(f(n)) ? fs.readFileSync(f(n), 'utf8') : null;
  if (!pasta) throw new Error('Diga a pasta da memória.'); if (!k) { console.log('Sem TRAFEGO_CHAVE: os robôs ainda não foram ligados. Nada a fazer.'); return }
  const est = le('estado.enc.json'), com = le('comandos.enc.json'), par = le('parada.json');
  let e = est ? await COFRE.abrir(est, k, 'estado') : S.novo(), comandos = [], recebidos = [];
  // comandos.enc.json é escrito pelo painel. Se não abrir, a rodada para: melhor não agir do que agir sem ouvir o dono.
  if (com) comandos = (await COFRE.abrir(com, k, 'comandos')).lista;
  if (process.env.GITHUB_EVENT_NAME === 'repository_dispatch' && process.env.GITHUB_EVENT_PATH) { const ev = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')); if (ev.action === 'numeros-google' && ev.client_payload && Array.isArray(ev.client_payload.linhas)) recebidos.push(ev.client_payload.linhas) }
  e = await rodada(e, { comandos, recebidos, paradaRapida: par ? JSON.parse(par) : null, loja: JSON.parse(fs.readFileSync(path.join(P.RAIZ, 'dados/loja.json'), 'utf8')), chaveIA: (process.env.ANTHROPIC_API_KEY || '').trim() });
  fs.writeFileSync(f('estado.enc.json'), await COFRE.fechar(e, k, 'estado')); fs.writeFileSync(f('sinal.json'), JSON.stringify(sinal(e), null, 1) + '\n');
  console.log(`Rodada ${e.rodada} concluída. Robôs com erro: ${Object.values(e.robos).filter(r => r.erro).length}.`);   // o registro da rodada é público: nada de valores aqui
})().catch(x => { console.error('A rodada falhou: ' + x.message); process.exit(1) });
