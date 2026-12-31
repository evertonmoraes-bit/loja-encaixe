// Exercita a loja gerada. Toda a navegação passa por arquivos locais.
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const {chromium}=require('playwright');
const {TODOS}=require('./dados'), {modelos,resumo,itens}=require('./piloto');
const raiz=path.resolve(__dirname,'../..'), origem='https://lojaencaixe.com.br';
const lista=modelos(TODOS), fichas=TODOS.filter(resumo);
assert.equal(lista.length,4); assert.equal(fichas.length,13);
assert.equal(modelos(TODOS.map(p=>({...p,ativo:false}))).length,0);
assert.equal(modelos(TODOS.map(p=>({...p,nome:'outro modelo'}))).length,0);
const pasta=process.env.CAPTURAS_INICIO, erros=[];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.OG_CHROME||undefined});
 try{
  const p=await b.newPage({serviceWorkers:'block',reducedMotion:'reduce'});
  p.setDefaultTimeout(5500);
  await p.route('**/*',async r=>{
    const u=new URL(r.request().url());
    const arq=path.resolve(raiz,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
    if(u.origin===origem && r.request().method()==='GET' && arq.startsWith(raiz+path.sep) && fs.statSync(arq,{throwIfNoEntry:false})?.isFile())return r.fulfill({path:arq});
    erros.push(u.origin);return r.abort();
  });
  p.on('pageerror',e=>erros.push(e.message));p.on('console',e=>{if(e.type()==='error')erros.push(e.text())});
  const ir=async url=>{await p.goto(origem+url);await p.evaluate(()=>document.fonts.ready)};
  const tamanho=async (width,height=width<700?880:1000)=>p.setViewportSize({width,height});
  const imagem=async (nome,w,alvo)=>{
   if(!pasta) return;
   const op={path:path.join(pasta,nome+'-'+w+'.png')};
   if(!alvo) return p.screenshot(op);
   const caixa=await p.locator(alvo).boundingBox();
   await tamanho(w,Math.ceil(caixa.y+caixa.height+235));
   await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
   await p.locator(alvo).screenshot(op);
   await tamanho(w);
  };
  const cabe=async ()=>{
   const excesso=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.pl-quadro, .pl-quadro td,.pl-selecao div,.pl-atalhos a,.decisao, .pl-relato,.pl-botoes a')].filter(n=>n.clientWidth>0&&n.scrollWidth>n.clientWidth+1).map(n=>[n.className,n.scrollWidth,n.clientWidth]));
   assert.deepEqual(excesso,[],p.url()+' '+p.viewportSize().width+JSON.stringify(excesso));
  };
  const selecionados=()=>p.locator('thead [data-modelo]').evaluateAll(ns=>ns.map(n=>n.dataset.modelo));
  for (const w of [320,360,390,430,768,980,981,1024,1366,1440]){
    await tamanho(w);await ir('/');
    await p.click('.pl-botoes a:first-child');assert(p.url().endsWith('#comparar-fones'));
    await cabe();
    assert.deepEqual(await selecionados(),lista.slice(0,2).map(m=>m.id));
    await p.check('#pl-diferencas');
    assert.equal(await p.locator('.pl-quadro tbody tr:visible').count(),5);
    await p.selectOption('select[aria-label="Adicionar fone"]','2');await cabe();
    assert.deepEqual(await selecionados(),lista.slice(0,3).map(m=>m.id));
    assert.equal(await p.locator('select[aria-label="Adicionar fone"]').count(),0);
    await p.uncheck('#pl-diferencas');
    if(w===390||w===1440)await imagem('Fones',w,'#comparar-fones');
    await p.selectOption('select[aria-label="Fone 2"]','3');
    assert.deepEqual(await selecionados(),[lista[0].id,lista[3].id,lista[2].id]);
    await p.click('.pl-selecao button');await p.click('.pl-selecao button');
    assert(await p.isDisabled('#pl-diferencas'));await cabe();
    assert.deepEqual(await selecionados(),[lista[2].id]);
    await p.selectOption('select[aria-label="Adicionar fone"]','0');
    await p.click('.pl-quadro tfoot a');await p.waitForSelector('.decisao');assert(p.url().endsWith('produtos/'+lista[2].id+'.html'));
    await p.click('.decisao .pl-link');
    await p.waitForSelector('.pl-seletor:visible');
    assert.equal((await selecionados())[0],lista[2].id,p.url());
  }
  console.log('Comparar, substituir, remover, limitar a 3, mostrar só diferenças e retornar pela ficha em dez larguras, de 320 a 1440 px.');
  for(const produto of fichas) {
    await ir('/produtos/'+produto.id+'.html');
    assert.equal(await p.locator('.fotona img, .abrir-foto').count(),0,produto.id);
    assert.equal(await p.getAttribute('.decisao [data-sem-foto]','data-sem-foto'),produto.id);
    assert((await p.getAttribute('[data-informar-problema]','href')).endsWith(produto.id));
    assert.equal(await p.locator('#comprar a[data-loja=shopee]').count(),0);
    const lido=await p.locator('.pl-fonte').innerText();
    if(itens[produto.id])assert.equal(lido.includes('Versão observada na Amazon'),['B074L9L5KZ','B0BTYDLTM3','B09J1TB35S','B07K986YLL','B0DVMQVVDY'].includes(produto.asin));
    if(produto.id==='hub-chrome-usb-a-4'){
      assert(!/4 portas|USB-A/.test(await p.locator('.ficha').innerText()));
      assert.match(await p.locator('.decisao').innerText(),/quatro portas.*três/);
    }
    if(produto.id==='jbl-tune-530bt')assert(!/Cor do anúncio indicado/.test(await p.locator('.ficha').innerText()));
    if(produto.id==='headset-office-usb')assert(!/USB-A/.test(await p.locator('.ficha').innerText()));
    if(itens[produto.id]?.fonte)assert.equal(await p.getAttribute('.pl-fonte a','href'),itens[produto.id].fonte);
    for(const w of [320,390,1440]) {await tamanho(w);await cabe()}
  }
  console.log('12 fichas de Tecnologia e 1 de fralda sem foto suposta, 4 fontes de fabricante, link para relato e zero botões Shopee.');
  for(const w of [390,1440]){
    await tamanho(w);await ir('/');
    await p.click('#abrir-categorias');await p.waitForSelector('#todas-categorias[open]');await imagem('Menu',w);await p.keyboard.press('Escape');
    await p.click('[data-departamento=tecnologia]');await p.waitForURL('**/departamentos/tecnologia.html');await p.waitForLoadState();await p.evaluate(()=>document.fonts.ready);await cabe();await imagem('Categoria',w);
    assert.deepEqual(await p.locator('.pl-grupo .grade').evaluateAll(el=>el.map(e=>e.children.length)),[7,5,105]);
    assert.equal(await p.locator('#tecnologia-0 img,#tecnologia-1 img').count(),0);
    await p.click('.pl-tec a:nth-child(2)');await p.waitForFunction(()=>document.querySelector('#categoria-catalogo')?.value==='Tecnologia');assert.equal(await p.inputValue('#categoria-catalogo'),'Tecnologia');
    if(await p.isVisible('.abrir-filtros'))await p.click('.abrir-filtros');
    await imagem('Filtros',w);
    await ir('/produtos/?busca=Soundcore');assert.equal(await p.locator('#grade .prod:visible').count(),2);
    await cabe();await imagem('Busca',w);
    await ir('/produtos/?busca=fonesqz875');await p.waitForSelector('#vazio');await imagem('Vazio',w);
    await ir('/produtos/anker-soundcore-p30i-azul.html');await imagem('Ficha',w);
    await ir('/produtos/monica-mega-xg-42.html');await imagem('Fralda',w);
    await ir('/transparencia.html#criterios');await p.locator('#criterios').scrollIntoViewIfNeeded();await imagem('Criterios',w);
    await ir('/');await p.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await imagem('Rodape',w);
    await ir('/#produtos');assert(await p.locator('#produtos').isVisible(),'âncora da coleção antiga');
  }
  assert.deepEqual(erros,[]);
  console.log('Menu, categoria, painel de filtros, busca com e sem resultado, ficha, critérios, coleções e rodapé em celular e computador. Zero solicitações externas.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
