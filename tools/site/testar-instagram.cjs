// Teste local da passagem dos posts para a ficha. Intercepta toda a rede antes de abrir a página.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {atalhos}=require('./instagram'), {TODOS}=require('./dados');
const raiz=path.resolve(__dirname,'../..'), origem='https://lojaencaixe.com.br';
const itens=['aspirador-wap-car','mini-aspirador-sem-fio','cabos','xicaras-de-cafe','liquidificador',
 'compressor-de-ar-mibee','luminaria-de-armario-com-sensor',
 'suporte-com-carregamento-sem-fio','robo-aspirador','geladeira','temperos','talheres'];
const inativos=TODOS.map(p=>itens.includes(p.id)?{...p,ativo:false}:p);
assert.equal(atalhos(inativos),'');
assert(!atalhos(TODOS.filter(p=>p.id!=='aspirador-wap-car')).includes('aspirador-wap-car'));
async function main(){
 const b=await chromium.launch({executablePath:process.env.OG_CHROME||undefined});
 const erros=[];
 try {
  const p=await b.newPage({reducedMotion:'reduce',serviceWorkers:'block'});
  p.on('pageerror',e=>erros.push(e.message));
  p.setDefaultTimeout(7000);
  await p.route('**/*',route=>{
   const u=new URL(route.request().url());
   const f=path.resolve(raiz,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
   if(u.origin===origem&&f.startsWith(raiz+path.sep)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile())return route.fulfill({path:f});
   erros.push(u.pathname);return route.abort();
  });
  const abrir=async(url='',opts={})=>{await p.goto(origem+'/'+url,opts);await p.evaluate(()=>document.fonts.ready)};
  const painel=p.locator('#vi-no-instagram'), aberto=()=>painel.evaluate(el=>el.open);
  const cabe=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 && [...document.querySelectorAll('.do-feed a')].every(a=>a.scrollWidth<=a.clientWidth+1)));
  for(const width of [320,390,768,1440]){
   await p.setViewportSize({width,height:920});
   await abrir();assert.equal(await aberto(),false);
   await painel.locator('summary').focus();await p.keyboard.press('Enter');
   assert(await aberto());await cabe();
   await painel.locator('summary').click();assert.equal(await aberto(),false);
   await abrir('?utm_source=instagram&utm_medium=organic');assert(await aberto());await cabe();
   assert.deepEqual(await painel.locator('nav a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),itens.map(id=>'produtos/'+id+'.html'));
   await painel.locator('img').evaluateAll(ims=>Promise.all(ims.map(im=>im.decode())));
   if(process.env.PREVIAS && [390,1440].includes(width))await p.screenshot({path:path.join(process.env.PREVIAS,'vitrine-'+width+'.png')});
  }
  await abrir('?utm_source=google');assert(!await aberto());
  await abrir('#vi-no-instagram');assert(await aberto());
  await abrir('?veio=post',{referer:'https://l.instagram.com/'});assert(await aberto());
  await abrir('?veio=externo',{referer:'https://falso-instagram.com/'});assert(!await aberto());
  await p.setViewportSize({width:390,height:844});
  for(const id of itens){
   await abrir('?utm_source=ig');
   await painel.locator('nav a[href="produtos/'+id+'.html"]').click();
   await p.waitForURL(origem+'/produtos/'+id+'.html');
   const url=new URL(await p.locator('#comprar a[data-loja=amazon]').first().getAttribute('href'));
   assert.equal(url.origin,'https://www.amazon.com.br');
   assert.deepEqual(url.searchParams.getAll('tag'),['lojaencaixe-20']);
   const item=TODOS.find(p=>p.id===id);
   if(item.asin)assert(url.pathname.includes(item.asin));else assert.equal(url.searchParams.get('k'),item.busca);
   assert(await p.locator('.destino').first().isVisible());
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await abrir('?utm_source=ig');
  assert.match(await painel.locator('a[href="7-dias/"]').innerText(), /Ver as 7 dicas/);
  await painel.locator('a[href="7-dias/"]').click();
  await p.waitForURL(origem+'/7-dias/');assert.equal(await p.locator('article.semana-item').count(),7);
  assert.deepEqual(erros,[]);
  console.log('OK • 4 larguras, teclado, origem, 12 fichas com afiliado, 7 guias, sem tráfego externo.');
 } finally {await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
