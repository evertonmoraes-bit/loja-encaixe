/* Diagnóstico da prévia. Não transmite dados nem altera links ou o contador de visitas. */
(() => {
  'use strict';
  const local = location.protocol === 'file:' && !location.hostname ||
    ['http:', 'https:'].includes(location.protocol) &&
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (!local || window.EncaixeDiagnostico) return;

  const chave = 'encaixe-diagnostico-local-v1';
  const url = new URL(location.href);
  const modo = url.searchParams.get('diagnostico');
  let memoria = false;
  function ler() {
    try { return JSON.parse(sessionStorage.getItem(chave)); }
    catch { memoria = true; return null; }
  }
  function apagar() {
    try { sessionStorage.removeItem(chave); } catch {}
  }
  if (modo === '0') { apagar(); return; }
  const salvo = ler();
  if (modo !== '1' && !salvo) return;
  if (modo === '1') {
    // Consome o sinal local uma única vez para que atualizar a página não reative o painel.
    url.searchParams.delete('diagnostico');
    try { history.replaceState(history.state, '', url); } catch {}
  }

  const rotulos = {
    page_view: 'Páginas abertas',
    view_item_list: 'Listas vistas',
    select_item: 'Cliques em fichas',
    view_item: 'Fichas abertas',
    pesquisa: 'Buscas concluídas',
    pesquisar_sem_resultados: 'Buscas sem resultado',
    apply_filter: 'Ações nos filtros',
    add_to_compare: 'Modelos incluídos ou trocados',
    visualizar_comparacao: 'Comparativos vistos',
    report_offer_issue: 'Cliques para relatar um problema',
    affiliate_click: 'Cliques em links de afiliado',
    amazon: 'Amazon',
    ml: 'Mercado Livre'
  };
  const nomes = Object.keys(rotulos);
  // Apenas os contadores conhecidos entram na aba. Sem URLs, consultas, preços ou identificadores.
  const restaurar = dados => Object.fromEntries(nomes.map(k => [k,
    Number.isSafeInteger(dados?.[k]) && dados[k] > 0 ? dados[k] : 0]));
  let total = restaurar(salvo);
  const painel = document.createElement('details');
  painel.id = 'diagnostico-local';
  painel.className = 'wrap';
  painel.innerHTML = `<summary><strong>Diagnóstico local ativo</strong> · Ver contagens</summary>
    <p>O diagnóstico guarda apenas contagens <span>nesta aba</span>. Um clique não confirma a compra nem a comissão.</p>
    <table><tbody>${nomes.map(k => `<tr><td>${rotulos[k]}</td><td data-contagem="${k}"></td></tr>`).join('')}</tbody></table>
    <p role="status"></p>
    <button type="button" class="btn peq linha">Zerar</button>
    <button type="button" class="btn peq escura">Desligar e apagar</button>`;
  (document.querySelector('main') || document.body).prepend(painel);
  const campos = painel.querySelectorAll('[data-contagem]');
  const acoes = new AbortController();
  const {signal} = acoes;
  function atualizar() {
    if (signal.aborted) return;
    if (!memoria) {
      try { sessionStorage.setItem(chave, JSON.stringify(total)); }
      catch { memoria = true; apagar(); }
    }
    if (memoria) painel.querySelector('span').textContent = 'nesta página, pois o armazenamento da aba está indisponível';
    for (const td of campos) td.textContent = total[td.dataset.contagem];
    const taxa = total.pesquisa
      ? (total.pesquisar_sem_resultados / total.pesquisa).toLocaleString('pt-BR', {style:'percent', maximumFractionDigits:1})
      : 'sem buscas';
    painel.querySelector('p[role=status]').textContent = 'Percentual de buscas sem resultado · ' + taxa;
  }
  function registrar(...eventos) {
    for (const k of eventos) total[k]++;
    atualizar();
  }
  function limpar() { total = restaurar(); atualizar(); }
  function desligar() {
    acoes.abort();
    observador?.disconnect();
    apagar();
    painel.remove();
    delete window.EncaixeDiagnostico;
  }
  painel.querySelector('.linha').addEventListener('click', limpar);
  painel.querySelector('.escura').addEventListener('click', desligar);
  window.EncaixeDiagnostico = Object.freeze({resumo: () => ({...total}), limpar, desligar});
  // Ao voltar pelo histórico, respeita a limpeza ou o desligamento feito em outra página.
  window.addEventListener('pageshow', e => {
    if (!e.persisted || memoria) return;
    const atual = ler();
    if (!atual) return desligar();
    total = restaurar(atual);
    atualizar();
  }, {signal});

  const ficha = caminho => /\/produtos\/(?!index\.html$)[a-z0-9_-]+\.html$/.test(caminho);
  if (ficha(location.pathname)) registrar('page_view', 'view_item');
  else registrar('page_view');
  const lista = '#grade, .grade, .rola, [data-lista-produtos]';
  // Uma visualização por bloco, quando ele aparece na tela, sem contar listas vazias.
  const observador = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entradas => {
    for (const {isIntersecting, target} of entradas) {
      if (!isIntersecting || signal.aborted) continue;
      observador.unobserve(target);
      if (target.matches(lista) && !target.childElementCount) {
        // Uma busca inicialmente vazia pode ganhar resultados sem sair da tela.
        const aguardar = new MutationObserver(() => {
          if (!target.childElementCount) return;
          aguardar.disconnect();
          observador.observe(target);
        });
        aguardar.observe(target, {childList:true});
        signal.addEventListener('abort', () => aguardar.disconnect(), {once:true});
        continue;
      }
      registrar(target.matches(lista) ? 'view_item_list' : 'visualizar_comparacao');
    }
  });
  document.querySelectorAll(lista + ', #comparar-lojas, #mesmo-modelo, #form-conta, [data-comparacao]')
    .forEach(el => observador?.observe(el));

  // Conta resultados da consulta ao abrir a página ou após a atualização local do catálogo.
  function busca() {
    const vazio = document.getElementById('vazio');
    if (!vazio || !new URLSearchParams(location.search).get('busca')?.trim()) return;
    if (vazio.hidden) registrar('pesquisa');
    else registrar('pesquisa', 'pesquisar_sem_resultados');
  }
  if (document.getElementById('categoria-catalogo')) {
    busca();
    document.getElementById('busca')?.form?.addEventListener('submit', e => {
      if (e.defaultPrevented) busca();
    }, {signal});
  }
  document.addEventListener('encaixe:adicionar-comparacao', () => registrar('add_to_compare'), {signal});
  document.addEventListener('change', e => {
    if (e.target.matches('#filtros select, [data-filtro-op] select, #pl-diferencas')) registrar('apply_filter');
  }, {signal});
  document.addEventListener('click', e => {
    const el = e.target;
    if (el.closest('#filtro-loja button, .ativos-catalogo button, #limpar-filtros, [data-filtro-op] button, .ini-filtros [data-modo]'))
      registrar('apply_filter');
    if (el.closest('[data-informar-problema]')) registrar('report_offer_issue');
    const a = el.closest('a[href]');
    if (!a) return;
    if (a.origin === location.origin && a.protocol === location.protocol && ficha(a.pathname))
      registrar('select_item');
    if (a.protocol !== 'https:' || !a.relList.contains('sponsored')) return;
    if (['www.amazon.com.br','amazon.com.br'].includes(a.hostname) &&
        typeof TAG === 'string' && TAG && new URLSearchParams(a.search).get('tag') === TAG)
      registrar('affiliate_click', 'amazon');
    if (a.hostname === 'meli.la' && /^\/[A-Za-z0-9]+$/.test(a.pathname))
      registrar('affiliate_click', 'ml');
  }, {signal, capture:true});
})();
