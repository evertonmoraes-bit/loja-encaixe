// Teste de navegação em uma cópia local gerada, sem tráfego para os parceiros.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {TODOS} = require('./dados'), {temML, comparavel} = require('./base');
const raiz = path.resolve(__dirname, '../..'), base = 'https://lojaencaixe.com.br';
async function testar() {
  const navegador = await chromium.launch({executablePath:process.env.OG_CHROME || undefined});
  const erros = [];
  try {
    const pg = await navegador.newPage({viewport:{width:390,height:860},reducedMotion:'reduce',serviceWorkers:'block'});
    pg.setDefaultTimeout(7000);
    pg.on('pageerror', e=>erros.push(e.message));
    await pg.route('**/*', rota=>{
      const u = new URL(rota.request().url());
      const f = path.resolve(raiz, '.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
      if (u.origin===base && f.startsWith(raiz+path.sep) && fs.statSync(f,{throwIfNoEntry:false})?.isFile())
        return rota.fulfill({path:f});
      erros.push(u.pathname);
      return rota.abort();
    });
    const visita = async s=>{await pg.goto(base+s);await pg.evaluate(()=>document.fonts.ready)};
    const preview = async (seletor,nome)=>{
      if(process.env.PREVIAS) await pg.locator(seletor).screenshot({path:path.join(process.env.PREVIAS,nome+'.png')});
    };
    const largura = async width=>{
      await pg.setViewportSize({width,height:860});
      assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), String(width));
    };
    await visita('/');
    const tarefas = pg.locator('.por-tarefa');
    for (const tema of await tarefas.all()) {
      await tema.locator('summary').focus(); await pg.keyboard.press('Enter');
      assert(await tema.evaluate(e=>e.open));
      for (const a of await tema.locator('a').all()) {
        const href = await a.getAttribute('href');
        assert(TODOS.some(p=>href==='produtos/'+p.id+'.html'),href);
        await a.locator('img').evaluate(img=>{img.loading='eager';return img.decode()});
      }
      await largura(320);
    }
    if (await tarefas.count()) await preview('#ajuda-para-escolher','escolha');
    const ml = TODOS.filter(temML);
    await visita(ml.length?'/produtos/?loja=ml':'/produtos/');
    const grade = pg.locator('#grade .prod:not([hidden])');
    const itens = await grade.evaluateAll(els=>els.map(e=>e.dataset.id));
    assert.equal(itens.length, Math.min(24,ml.length || TODOS.length));
    if (ml.length) assert(itens.every(id=>ml.some(p=>p.id===id)));
    await grade.first().locator('.salvar-item').click();
    await pg.locator('.aba-salvos').click();
    await pg.waitForURL('**/produtos/?favoritos=1');
    assert.equal(await grade.count(),1);
    assert.equal(await grade.first().getAttribute('data-id'),itens[0]);
    await grade.first().locator('.salvar-item').click();
    assert.equal(await grade.count(),0);
    const pares = TODOS.filter(comparavel);
    for (const item of ml) {
      await visita('/produtos/'+item.id+'.html');
      assert.equal(await pg.locator('.conta-ficha').count(),Number(!!comparavel(item)));
      if (item.avisoVariante) assert((await pg.innerText('.aviso-variante')).includes(item.avisoVariante));
      await largura(320);
    }
    const preencher = (loja,k,v)=>pg.fill(`#form-conta input[data-loja="${loja}"][data-campo="${k}"]`,v);
    const resultado = async re=>assert.match((await pg.innerText('#resultado')).replace(/\s+/g,' '),re);
    const modelo = pares.find(p=>p.id==='aspirador-wap-car') || pares[0];
    for (const url of ['/comparar/', ...(modelo?['/produtos/'+modelo.id+'.html']:[])]) {
      await visita(url);
      if (url.startsWith('/produtos/')) await pg.click('.conta-ficha summary');
      await preencher('amazon','preco','1.299,90');
      await preencher('amazon','frete','10,10');
      await preencher('ml','preco','1310.00');
      await resultado(/mesmo total/);
      await preencher('amazon','cupom','0,01');
      await resultado(/Amazon sai R\$ 0,01/);
      await preencher('ml','cupom','15,01');
      await resultado(/Mercado Livre sai R\$ 15,00/);
      for(const w of [320,390,768,1366]) await largura(w);
      if (url.startsWith('/produtos/')) await preview('.conta-ficha','comparacao');
      for (const v of ['-1','15,001','1300,00,1','1500','abc']) {
        await preencher('ml','cupom',v);await resultado(/Confira o campo/);
      }
      await pg.click('#form-conta [type=reset]');
      await pg.waitForFunction(()=>document.querySelector('#resultado').textContent.includes('Preencha'));
    }
    assert.deepEqual(erros,[]);
    console.log('Filtros, favoritos, guias, variantes e cálculos aprovados em teste local.');
  } finally {await navegador.close()}
}
testar().catch(e=>{console.error(e);process.exitCode=1});
