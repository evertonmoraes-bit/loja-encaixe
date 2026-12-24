/* ENCAIXE AI TRAFFIC 5.0: vigia dentro do Google Ads.
   Onde colar: Google Ads > Ferramentas > Ações em massa > Scripts > botão +. Autorize, clique em Visualizar e, se estiver certo, agende "de hora em hora".
   O que faz: (1) para tudo no limite do mês ou na parada de emergência; (2) liga e desliga só as campanhas "ENCAIXE |" conforme a sua aprovação; (3) manda os números aos robôs.
   O que não faz: não cria campanha, não aumenta orçamento acima do teto e não mexe em campanha sua que não comece com "ENCAIXE |", a não ser para pausar no limite ou na emergência. */
var LIMITE_MES = 1000;        // R$. Vale para a conta inteira, mesmo se a internet dos robôs cair.
var FOLGA = 0.95;             // para em 95% do limite, porque o Google demora um pouco para somar o gasto
var MAX_DIA = 32.89;          // R$ por dia, somando as campanhas ENCAIXE (1000 dividido por 30,4)
var EMAIL = '';               // opcional: e-mail para avisos
var CHAVE_GITHUB = '';        // opcional: chave do GitHub só deste repositório (Contents: Read and write). Sem ela, cole o relatório no painel.
var REPO = 'evertonmoraes-bit/loja-encaixe', PREFIXO = 'ENCAIXE | ';

function main() {
  var avisos = [], gasto = AdsApp.currentAccount().getStatsFor('THIS_MONTH').getCost(), sinal = ler('trafego-estado', 'sinal.json'), rapida = ler('trafego-comandos', 'parada.json');
  var parada = !!(sinal && sinal.parada) || !!(rapida && rapida.ligada), limite = Math.min(LIMITE_MES, sinal && sinal.limiteMes >= 0 ? sinal.limiteMes : LIMITE_MES), cheio = gasto >= limite * FOLGA;
  if (parada || cheio) {
    var n = pausarTudo(); if (n) avisos.push((parada ? 'Parada de emergência' : 'Limite do mês') + ': ' + n + ' campanha(s) pausada(s). Gasto no mês: R$ ' + gasto.toFixed(2));
    var sobra = ativas(); if (sobra.length) avisos.push('ATENÇÃO: não consegui pausar ' + sobra.join(', ') + '. Pause no aplicativo do Google Ads.');
  } else if (sinal && sinal.v === 1) obedecer(sinal, avisos);
  else avisos.push('Não consegui ler as ordens dos robôs. Não liguei nada, e o limite do mês continua valendo.');
  mandar(avisos);
  for (var i = 0; i < avisos.length; i++) Logger.log(avisos[i]);
  if (EMAIL && avisos.length) MailApp.sendEmail(EMAIL, 'Encaixe AI Traffic', avisos.join('\n'));
}
function ler(ramo, arq) {
  try { var r = UrlFetchApp.fetch('https://raw.githubusercontent.com/' + REPO + '/' + ramo + '/' + arq + '?t=' + Date.now(), { muteHttpExceptions: true }); return r.getResponseCode() === 200 ? JSON.parse(r.getContentText()) : null } catch (e) { return null }
}
function pausarTudo() {
  var n = 0, tipos = ['campaigns', 'shoppingCampaigns', 'videoCampaigns', 'performanceMaxCampaigns'];
  for (var i = 0; i < tipos.length; i++) try { var it = AdsApp[tipos[i]]().withCondition('campaign.status = ENABLED').get(); while (it.hasNext()) { it.next().pause(); n++ } } catch (e) { Logger.log(tipos[i] + ': ' + e) }
  return n;
}
function ativas() {
  if (AdsApp.getExecutionInfo().isPreview()) return [];
  var l = [], it = AdsApp.search("SELECT campaign.name FROM campaign WHERE campaign.status = 'ENABLED'"); while (it.hasNext()) l.push(it.next().campaign.name); return l;
}
function obedecer(sinal, avisos) {
  var nomes = Object.keys(sinal.campanhas || {}), soma = 0, i;
  for (i = 0; i < nomes.length; i++) if (sinal.campanhas[nomes[i]].ligada) soma += Number(sinal.campanhas[nomes[i]].orcDia) || 0;
  var podeLigar = soma <= MAX_DIA + 0.01; if (!podeLigar) avisos.push('Os orçamentos somam R$ ' + soma.toFixed(2) + ' por dia, acima de R$ ' + MAX_DIA + '. Não liguei nada.');
  var it = AdsApp.campaigns().withCondition("campaign.name LIKE 'ENCAIXE%'").withCondition('campaign.status IN (ENABLED, PAUSED)').get();
  while (it.hasNext()) {
    var c = it.next(), nome = c.getName(); if (nome.indexOf(PREFIXO) !== 0) continue;
    var o = Object.prototype.hasOwnProperty.call(sinal.campanhas, nome) ? sinal.campanhas[nome] : null;
    if (!o || !o.ligada) { if (c.isEnabled()) { c.pause(); avisos.push(nome + ': pausada, porque não está autorizada.') } continue }
    if (!podeLigar || !(o.orcDia > 0)) { if (c.isEnabled()) c.pause(); continue }
    var b = c.getBudget(); if (b.isExplicitlyShared()) { if (c.isEnabled()) c.pause(); avisos.push(nome + ': usa orçamento compartilhado. Troque por um só dela.'); continue }
    if (Math.abs(b.getAmount() - o.orcDia) > 0.009) { b.setAmount(o.orcDia); avisos.push(nome + ': orçamento ajustado para R$ ' + o.orcDia) }
    if (c.isPaused()) { c.enable(); avisos.push(nome + ': ligada, com a sua aprovação.') }
  }
}
function mandar(avisos) {
  if (!CHAVE_GITHUB || AdsApp.getExecutionInfo().isPreview()) return;
  var l = [], it = AdsApp.search('SELECT campaign.name, segments.date, metrics.cost_micros, metrics.clicks, metrics.impressions, metrics.conversions FROM campaign WHERE segments.date DURING LAST_7_DAYS');
  function junta(it) { while (it.hasNext()) { var r = it.next(), m = r.metrics; l.push({ campanha: r.campaign.name, data: r.segments.date, custo: Number(m.costMicros || 0) / 1e6, cliques: Number(m.clicks || 0), impressoes: Number(m.impressions || 0), conversoes: Number(m.conversions || 0) }) } }
  junta(it); junta(AdsApp.search('SELECT campaign.name, segments.date, metrics.cost_micros, metrics.clicks, metrics.impressions, metrics.conversions FROM campaign WHERE segments.date DURING TODAY'));
  if (!l.length) return;
  var r = UrlFetchApp.fetch('https://api.github.com/repos/' + REPO + '/dispatches', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + CHAVE_GITHUB, Accept: 'application/vnd.github+json' }, payload: JSON.stringify({ event_type: 'numeros-google', client_payload: { linhas: l } }) });
  if (r.getResponseCode() !== 204) avisos.push('Os números não chegaram aos robôs (resposta ' + r.getResponseCode() + ').');
}
