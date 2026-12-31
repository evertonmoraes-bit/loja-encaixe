// Teste offline. Nenhuma requisição alcança a loja, marketplaces ou serviços de métricas.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const raiz = path.resolve(__dirname, '../..');
const local = 'http://127.0.0.1:8123';
const chave = 'encaixe-diagnostico-local-v1';
const erros = [];
const resumo = p => p.evaluate(() => window.EncaixeDiagnostico?.resumo());

async function testar() {
  for (const arq of ['index.html', 'produtos/index.html']) {
    assert(fs.readFileSync(path.join(raiz,arq), 'utf8').includes('funil-local.js'),
      'Gere novamente a cópia local antes do teste. Falta o módulo de diagnóstico em ' + arq);
  }
  const navegador = await chromium.launch({executablePath:process.env.OG_CHROME || undefined});
  try {
    const contexto = await navegador.newContext({serviceWorkers:'block', reducedMotion:'reduce'});
    const hosts = [local, 'https://lojaencaixe.com.br', 'http://localhost.example.org', 'http://localhost', 'http://[::1]'];
    await contexto.route('**/*', async rota => {
      const req = rota.request(), u = new URL(req.url());
      const arq = path.resolve(raiz, '.' + decodeURIComponent(u.pathname) + (u.pathname.endsWith('/') ? 'index.html' : ''));
      if (req.method() === 'GET' && hosts.includes(u.origin) && arq.startsWith(raiz + path.sep)
          && fs.statSync(arq, {throwIfNoEntry:false})?.isFile()) {
        return rota.fulfill({path:arq});
      }
      if (u.protocol === 'file:' && decodeURIComponent(u.pathname).startsWith(raiz + path.sep))
        return rota.continue();
      erros.push('Requisição não local ou inesperada em ' + u.hostname + u.pathname);
      return rota.abort();
    });
    const p = await contexto.newPage();
    p.setDefaultTimeout(6000);
    p.on('pageerror', e => erros.push(e.message));
    const painel = p.locator('#diagnostico-local');
    const gravado = () => p.evaluate(k => sessionStorage.getItem(k), chave);
    await p.goto(local + '/');
    assert.equal(await resumo(p), undefined);
    assert.equal(await gravado(), null);
    for (const origem of hosts.slice(1,3)) {
      await p.goto(origem + '/?diagnostico=1');
      assert.equal(await painel.count(), 0);
      assert.equal(await resumo(p), undefined);
      assert.equal(await gravado(), null);
    }
    for (const origem of hosts.slice(3)) {
      await p.goto(origem + '/?diagnostico=1');
      assert.equal(await painel.count(), 1);
    }
    console.log('Sem ativação por padrão, na produção simulada ou em domínio parecido. localhost e IPv6 aceitos.');

    await p.goto(local + '/?diagnostico=1');
    assert.equal((await resumo(p)).page_view, 1);
    assert.equal(new URL(p.url()).searchParams.has('diagnostico'), false);
    const comparador = p.locator('#comparar-lojas');
    await comparador.scrollIntoViewIfNeeded();
    await p.waitForFunction(() => window.EncaixeDiagnostico.resumo().visualizar_comparacao > 0);
    await p.locator('[data-dupla]:visible [data-dado="preco"]').first().fill('1283,74');
    await p.locator('.ini-filtros [data-modo="ate"]').click();
    await p.locator('.ini-filtros [data-modo="todos"]').click();
    assert.equal((await resumo(p)).apply_filter, 2);
    await p.locator('.pl-selecao select[aria-label="Adicionar fone"]').selectOption({index:1});
    assert.equal((await resumo(p)).add_to_compare, 1);
    await p.locator('#pl-diferencas').check();
    assert.equal((await resumo(p)).apply_filter, 3);
    const destinos = await p.evaluate(() => {
      const links = [...document.querySelectorAll('[data-dupla]:not([hidden]) a.ini-destino')];
      const originais = links.map(a => [a.href,a.target,a.rel]);
      const simular = a => {
        a.addEventListener('click', evento => evento.preventDefault(), {once:true});
        a.click();
      };
      links.forEach(simular);
      const estranho = document.createElement('a');
      estranho.rel = 'sponsored';
      document.body.append(estranho);
      for (const url of ['https://meli.la.example.org/123', 'https://www.amazon.com.br/?tag=outro', 'https://example.org/']) {
        estranho.href = url;
        simular(estranho);
      }
      estranho.remove();
      return [originais, links.map(a => [a.href,a.target,a.rel])];
    });
    assert.deepEqual(destinos[0], destinos[1]);
    assert.equal(destinos[0].length, 2);
    const contagem = await resumo(p);
    assert.deepEqual([contagem.affiliate_click,contagem.amazon,contagem.ml], [2,1,1]);
    assert.equal(contexto.pages().length, 1);
    console.log('Comparação e filtros. Dois cliques simulados, um em cada parceiro. Links, atribuição e destinos preservados.');

    await p.goto(local + '/produtos/?busca=privadozxqwwer');
    assert.equal((await resumo(p)).pesquisa, 1);
    assert.equal((await resumo(p)).pesquisar_sem_resultados, 1);
    await p.fill('#busca','aspirador');
    await p.press('#busca','Enter');
    assert.equal((await resumo(p)).pesquisa, 2);
    assert.equal((await resumo(p)).pesquisar_sem_resultados, 1);
    assert.match(await painel.locator('[role=status]').textContent(), /50\s*%/);
    await p.locator('#grade .prod a[href*=".html"]').first().scrollIntoViewIfNeeded();
    await p.waitForFunction(() => window.EncaixeDiagnostico.resumo().view_item_list > 0);
    await p.locator('#grade .prod a[href*=".html"]').first().click();
    await painel.waitFor();
    await p.locator('[data-informar-problema]').evaluate(a => {
      a.addEventListener('click', e => e.preventDefault(), {once:true});
      a.click();
    });
    const ficha = await resumo(p);
    assert.equal(ficha.report_offer_issue, 1);
    assert.equal(ficha.select_item, 1);
    assert.equal(ficha.view_item, 1);
    assert.equal(ficha.affiliate_click, 2);
    assert.equal(ficha.page_view, 3);
    assert.deepEqual(Object.keys(ficha).sort(), ['page_view','view_item_list','select_item','view_item','pesquisa','pesquisar_sem_resultados','apply_filter','add_to_compare','visualizar_comparacao','report_offer_issue','affiliate_click','amazon','ml'].sort());
    assert.deepEqual(JSON.parse(await gravado()), ficha);
    assert(Object.values(ficha).every(v => Number.isSafeInteger(v) && v >= 0));
    assert.doesNotMatch(await gravado(), /aspirador|privadozx|1283|https?:|@/);
    console.log('Busca sem resultado e outra com resultados, lista, ficha e relato cancelado. Só contagens numéricas na sessão.');

    await p.setViewportSize({width:320,height:760});
    await painel.locator('summary').click();
    assert(await painel.evaluate(el => el.scrollWidth <= el.clientWidth));
    await painel.getByText('Zerar',{exact:true}).click();
    assert(Object.values(await resumo(p)).every(n => !n));
    await painel.getByText('Desligar e apagar').click();
    assert.equal(await gravado(), null);
    assert.equal(await painel.count(), 0);
    await p.reload();
    assert.equal(await resumo(p), undefined);
    await p.goto(local + '/?diagnostico=1');
    await p.goto(local + '/?diagnostico=0');
    assert.equal(await gravado(), null);
    assert.equal(await resumo(p), undefined);
    console.log('Painel em 320 px, zeragem e desligamento pela interface ou pelo parâmetro.');

    await p.addInitScript(() => Object.defineProperty(window, 'sessionStorage', {
      get(){ throw new DOMException('Armazenamento bloqueado', 'SecurityError'); }
    }));
    await p.goto(local + '/?diagnostico=1');
    assert.match(await painel.textContent(), /armazenamento da aba está indisponível/);
    assert.equal((await resumo(p)).page_view, 1);
    await p.reload();
    assert.equal(await resumo(p), undefined);
    // Exercita o protocolo de arquivo sem carregar imagens ou fontes da página completa.
    const arquivo = pathToFileURL(path.join(raiz,'funil-local.js'));
    arquivo.searchParams.set('diagnostico','1');
    await p.goto(arquivo.href);
    await p.addScriptTag({path:path.join(raiz,'funil-local.js')});
    assert.equal((await resumo(p)).page_view, 1);
    assert.deepEqual(erros, []);
    console.log('Arquivo local, memória temporária e nenhuma requisição externa.');
  } finally { await navegador.close(); }
}
testar().catch(e => { console.error(e); process.exitCode = 1; });
