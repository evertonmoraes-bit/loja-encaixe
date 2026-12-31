// Execute após gerar as páginas. Todas as requisições são interceptadas localmente.
const assert=require('node:assert/strict'), path=require('node:path'), fs=require('node:fs'), {chromium}=require('playwright');
const origem='https://lojaencaixe.com.br', raiz=process.cwd(), erros=[];
async function testar(){
  const b=await chromium.launch({executablePath:process.env.OG_CHROME||undefined});
  try{
    const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
    p.setDefaultTimeout(6500);
    await p.route('**/*',route=>{
      const u=new URL(route.request().url());
      // Na etapa de ajuda local não há servidor. A etapa de falha da IA intercepta sua própria configuração.
      if(u.origin===origem && u.pathname==='/config.js')return route.fulfill({
        contentType:'application/javascript',body:fs.readFileSync('config.js','utf8').replace(/const CHAT_IA = [^;]+;/, 'const CHAT_IA = false;')
      });
      const arq=path.resolve(raiz,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
      if(u.origin===origem&&arq.startsWith(raiz+path.sep)&&fs.statSync(arq,{throwIfNoEntry:false})?.isFile())return route.fulfill({path:arq});
      erros.push(u.pathname);return route.abort();
    });
    p.on('pageerror',e=>{console.error(e.message);erros.push(e.message)});
    const visita=async url=>{await p.goto(origem+url);await p.evaluate(()=>document.fonts.ready)};
    const itens=()=>p.locator('#grade .prod:not([hidden])').count();
    const selecionar=()=>p.locator('#chegadas .prod:not([hidden])').count();
    const busca=async t=>{await p.fill('#busca',t);await p.press('#busca','Enter')};
    const visao=async w=>{await p.setViewportSize({width:w,height:w>500?940:812});await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))};
    for(const url of ['/','/produtos/','/selecao/?linha=perfumes','/produtos/perfume-feminino-de-peonia.html','/ofertas/','/comparar/','/climatizacao/','/departamentos/ferramentas.html']){
      await visita(url);
      assert.equal(await p.getAttribute('html','data-versao'),'10.0');
      for(const w of [320,360,390,430,768,1366]){
        await visao(w);
        const m=await p.evaluate(()=>{
          const primeiro=document.querySelector('#grade .prod:not([hidden])');
          const corte=[...document.querySelectorAll('.abas a, .barra-catalogo button, .prod .pe a, h1, .prod .corpo h2')].filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+2).map(el=>el.textContent.trim().slice(0,28));
          return {excesso:document.documentElement.scrollWidth-innerWidth,topo:Math.round(primeiro?.getBoundingClientRect().top||0),corte:corte.slice(0,3)};
        });
        if(m.excesso||m.corte.length||url==='/produtos/')console.log(url,w,JSON.stringify(m));
        assert.deepEqual(m.corte,[],url+' em '+w);
        assert.equal(m.excesso,0,url+' em '+w);
        if(url==='/produtos/'&&w<500)assert(m.topo>0&&m.topo<610);
      }
      await visao(390);
    }
    console.log('48 combinações de páginas e larguras conferidas');
    await visita('/');
    await busca('perfume premium'); await p.waitForURL('**/produtos/?busca=perfume+premium');
    assert.equal(await itens(),10);
    await visita('/produtos/');
    assert.equal(await itens(),24);
    await p.click('#ver-mais'); assert.equal(await itens(),48);
    await p.click('.abrir-filtros'); await p.selectOption('#categoria-catalogo','Perfumes');
    assert.equal(await itens(),24);
    await p.goBack(); await p.waitForFunction(()=>document.querySelectorAll('#grade .prod:not([hidden])').length===48);
    await p.goForward(); await p.waitForFunction(()=>document.querySelector('#categoria-catalogo').value==='Perfumes');
    await busca('premium');
    assert.equal(await itens(),10); assert(p.url().includes('categoria=Perfumes'));
    await busca('ferramentas');
    assert.equal(await itens(),0); assert.equal(await p.getAttribute('#vazio a','href'),'?busca=ferramentas');
    await p.click('.apagar-busca'); assert.equal(await itens(),24);
    await p.click('.modo-lista'); await p.reload();
    assert(await p.isVisible('#grade.em-lista')); await p.click('.modo-lista');
    await p.locator('#grade .prod:visible .salvar-item').first().click();
    assert.equal(await p.innerText('.aba-salvos b'),'1');await p.click('.aba-salvos');
    await p.waitForURL('**/produtos/?favoritos=1');
    assert.equal(await itens(),1);await p.click('#grade .prod:visible .salvar-item');assert.equal(await itens(),0);
    console.log('Histórico, filtros, lista e favoritos conferidos');
    // Reproduzir a chegada pelo Instagram sem abrir links de afiliados.
    const {TODOS}=require('./dados'), {temML,lojasDe}=require('./base');
    const diretos=new Set(TODOS.filter(item=>item.asin).map(item=>item.id));
    const conferirDiretos=async()=>{
      const ids=await p.locator('#grade .prod:visible').evaluateAll(els=>els.map(el=>el.dataset.id));
      assert.equal(ids.length,Math.min(24,diretos.size));
      assert(ids.length && ids.every(id=>diretos.has(id)));
      assert.match(await p.innerText('#sub-grade'),new RegExp('^'+ids.length+' de '+diretos.size+' produtos'));
    };
    const cabos=TODOS.find(x=>x.id==='cabos');
    await visita('/?utm_source=instagram&utm_medium=bio');
    await p.fill('#busca','presilha para cabos');
    const sugestao=p.locator('#sugestoes a').first();
    await sugestao.waitFor({state:'visible'});
    assert.equal(new URL(await sugestao.getAttribute('href'),p.url()).pathname,'/produtos/cabos.html');
    await sugestao.click();
    await p.waitForURL('**/produtos/cabos.html');
    const destino=new URL(await p.getAttribute('#comprar a[data-loja=amazon]','href'));
    assert.deepEqual(destino.searchParams.getAll('tag'),['lojaencaixe-20']);
    assert.equal(destino.searchParams.get('k'),cabos.busca);
    assert.equal(await p.getAttribute('#comprar a[data-loja=ml]','href'),lojasDe(cabos).find(l=>l.id==='ml').href);
    await busca('organizador de meias');
    await p.waitForURL('**/produtos/?busca=organizador+de+meias');
    assert.equal(await p.locator('#grade .prod:visible').first().getAttribute('data-id'),'colmeia');
    console.log('Busca da campanha, sugestão no celular e destinos dos parceiros conferidos.');
    await visita('/produtos/?colecao=direto&loja=amazon');
    await conferirDiretos();
    await p.selectOption('#ordem-catalogo','az');
    await p.click('.modo-lista');
    for(const w of [320,390,768,1366]){
      await visao(w);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    }
    await visao(390);
    await p.click('.modo-lista');
    await visita('/produtos/?busca=ssd+sn850x');
    await p.locator('#grade .prod:visible .corpo a').first().click();
    assert((await p.getAttribute('#comprar a[data-loja=amazon]','href')).includes('amazon.com.br/dp/'));
    await visita('/produtos/?loja=ml');
    const parceiros=TODOS.filter(temML);
    if(parceiros.length){
      assert.equal(await itens(),Math.min(24,parceiros.length));
      assert(!(await p.isVisible('#vazio')));
      const esperados=new Map(parceiros.map(item=>[item.id,lojasDe(item).find(l=>l.id==='ml').href]));
      const cards=await p.locator('#grade .prod:visible').evaluateAll(els=>els.map(el=>[
        el.dataset.id,el.querySelector('a[data-loja="ml"][rel~="sponsored"]')?.href
      ]));
      assert.equal(cards.length,await itens());
      for(const [id,link] of cards)assert(esperados.has(id)&&esperados.get(id)===link,id);
    }else{
      assert.equal(await itens(),0);
      assert(await p.isVisible('#vazio a[href^="https://meli.la/"]'));
    }
    await visita('/selecao/?linha=perfumes&nivel=premium');
    assert.equal(await selecionar(),10);
    await visita('/selecao/');
    assert.equal(await selecionar(),24);
    await p.click('.v8-sel .mais-linha button');assert.equal(await selecionar(),48);
    await p.selectOption('select[name=linha]','roupas');
    await p.selectOption('select[name=grupo]','Feminino');
    assert.equal(await selecionar(),21);
    console.log('Destinos e seleção por grupo conferidos');
    await visita('/produtos/');
    await p.click('#chat-abrir');
    for(const [q,re] of [['quero perfume premium',/10 resultados/],['prazo de entrega',/CEP/],['meus favoritos',/coração/]]){
      const respostas=p.locator('#chat-mensagens .ajuda-local'), n=await respostas.count();
      await p.fill('#chat-input',q);await p.press('#chat-input','Enter');
      await respostas.nth(n).waitFor();
      assert.match(await respostas.last().innerText(),re);
    }
    await p.keyboard.press('Escape');assert(!await p.isVisible('#chat-painel'));
    console.log('Ajuda local conferida');
    assert.deepEqual(erros,[]);
    await visita('/produtos/');
    for(const [t,n] of [['ferramentas econômicas',15],['roupa feminina',21],['perfumes femininos',1],['ar condicionado 9.000 btus 127 V',1],['climatização',1],['camisa social',1],['ferramentas elétricas',1],['perfumes árabes',1],['iphone',1],['brinquedo premium',1],['mouse',1],['camiseta dry fit',1],['portátil',1],['ventilador',1],['zzzzzzzzz',0]]){
      await busca(t);const numero=await itens();console.log('busca',t,numero);
      if(n===0)assert.equal(numero,0); else assert(numero>=n,t);
    }
    assert.deepEqual(erros,[]);
    for (const [id,compacta] of [['balanca-digital-de-cozinha',true],['telefone-de-brinquedo',true],['perfume-feminino-de-peonia',false]]) {
      await visita('/produtos/'+id+'.html');
      for (const w of [320,390,1366]) {
        await visao(w);
        await p.click('.abrir-foto');
        await p.waitForFunction(()=>document.querySelector('dialog[open] .zoom-area img')?.naturalWidth>0);
        const metrica=()=>p.evaluate(()=>{
          const area=document.querySelector('.zoom-area'), img=area.querySelector('img');
          return {largura:img.width,real:img.naturalWidth,extra:area.scrollWidth-area.clientWidth,fora:document.documentElement.scrollWidth-innerWidth};
        });
        const inicial=await metrica();
        assert(inicial.largura>100&&inicial.largura<=inicial.real);
        assert.equal(inicial.fora,0); assert.equal(inicial.extra,0);
        assert.equal(inicial.real<=320,compacta);
        await p.click('.zoom-controles button:last-child');
        assert((await metrica()).largura>inicial.largura);
        await p.keyboard.press('0');
        assert.equal((await metrica()).largura,inicial.largura);
        await p.keyboard.press('Escape');
        assert(!await p.isVisible('dialog.zoom-vitrine'));
      }
    }
    console.log('Imagens de três coleções, zoom, teclado e tamanho original conferidos em três larguras.');
    await visao(390);
    await p.route('**/serra-circular-eletrica-640.webp',r=>r.abort());
    await p.route('**/serra-circular-eletrica-1000.webp',r=>r.abort());
    await visita('/produtos/serra-circular-eletrica.html');
    await p.waitForFunction(()=> {
      const img=document.querySelector('.fotona img');
      return img.hidden || (img.naturalWidth>0 && !img.srcset);
    }).catch(async e=> {
      console.error('Falha ao recuperar a foto',await p.locator('.fotona img').evaluate(img=>[img.outerHTML,img.currentSrc,img.naturalWidth,img.complete]));
      throw e;
    });
    // Chrome pode informar naturalWidth corrigido pela densidade do srcset anterior.
    // Confira o caminho realmente exibido e decodifique a miniatura sem esse srcset.
    const recuperada = await p.locator('.fotona img').evaluate(async img=>{
      await img.decode();
      const arq=new Image();arq.src=img.currentSrc;await arq.decode();
      return [new URL(img.currentSrc).pathname,arq.naturalWidth,arq.naturalHeight,img.width>0&&!img.hidden];
    });
    assert.deepEqual(recuperada,['/img/produtos/serra-circular-eletrica-320.webp',320,320,true]);
    await p.click('.abrir-foto');
    await p.waitForFunction(()=>document.querySelector('dialog[open] .zoom-area img')?.naturalWidth===320);
    await p.keyboard.press('Escape');
    await p.route('**/coelho-de-pelucia-*.webp',r=>r.abort());
    await visita('/produtos/coelho-de-pelucia.html');
    await p.waitForSelector('.fotona .foto-indisponivel');
    assert(await p.isVisible('#comprar a[data-loja=amazon]'));
    assert.equal(await p.locator('.abrir-foto').count(),0);
    console.log('Falhas simuladas de fotos, miniatura e acesso à compra conferidos.');
    await visita('/produtos/');
    for(const [q,n] of [['ar condicionado 12000btus',4],['ar condicionado 12 mil 220 V',3],['ar condicionado 12000btus 127 V',1],['ar condicionado 12000btus 110 V',0]]){
      await busca(q); assert.equal(await itens(),n,q);
    }
    const masculinos=TODOS.filter(item=>item.dep==='perfumes' && item.grupo==='Masculinos').map(item=>item.id).sort();
    await busca('perfume homem');
    const perfumes=await p.locator('#grade .prod:visible').evaluateAll(els=>els.map(e=>e.dataset.id).sort());
    assert.equal(perfumes.length,Math.min(24,masculinos.length));
    assert(perfumes.length && perfumes.every(id=>masculinos.includes(id)));
    await busca('iphone17');assert(await itens()>0);
    console.log('Buscas com BTU, tensão, público e iPhone sem espaço conferidas.');
    assert.deepEqual(erros,[]);
    await visita('/produtos/');
    await p.click('.acessos a[href="?colecao=direto&loja=amazon"]');
    await p.waitForURL('**/produtos/?colecao=direto&loja=amazon');
    await conferirDiretos();
    await p.click('.acessos a[href*="categoria=Eletrodom"]');
    await p.waitForFunction(()=>document.querySelector('#categoria-catalogo').value==='Eletrodomésticos');
    const idsVisiveis=()=>p.locator('#grade .prod:not([hidden])').evaluateAll(els=>els.map(e=>e.dataset.id).sort());
    const eletros=await idsVisiveis();
    assert.equal(eletros.length,17);
    assert(!eletros.includes('geladeira'));
    assert(eletros.includes('airfryer') && eletros.includes('batedeira-planetaria'));
    await busca('airfryer');assert.equal(await itens(),3);
    await visita('/produtos/');
    await busca('eletrodomesticos');assert.deepEqual(await idsVisiveis(),eletros);
    await busca('air fryer');const fritadeiras=await idsVisiveis();
    await busca('airfryer');assert.deepEqual(await idsVisiveis(),fritadeiras);
    await busca('climatizacao');const clima=await idsVisiveis();
    await visita('/produtos/?categoria=Climatiza%C3%A7%C3%A3o');
    assert.equal(clima.length,16);assert(clima.includes('ventilador-de-teto'));assert.deepEqual(await idsVisiveis(),clima);
    assert(clima.includes('ventilador-mondial')&&clima.includes('umidificador-de-ar'));
    await visita('/produtos/chaleira-eletrica.html');
    await p.click('.abrir-foto');
    await p.waitForFunction(()=>document.querySelector('dialog[open] .zoom-area img')?.naturalWidth===1000);
    await p.keyboard.press('Escape');
    assert.deepEqual(erros,[]);
    console.log('Atalhos, 17 eletrodomésticos, 16 itens de climatização e zoom da chaleira conferidos.');
    await p.route('**/config.js*',r=>r.fulfill({contentType:'application/javascript',body:fs.readFileSync('config.js','utf8').replace(/const CHAT_IA = [^;]+;/, "const CHAT_IA = true;")}));
    await p.route('**/api/chat',r=>r.fulfill({status:405,body:''}));
    await visita('/');
    await p.click('#chat-abrir');await p.fill('#chat-input','frete');await p.press('#chat-input','Enter');
    assert.match(await p.locator('.ajuda-local').last().innerText(),/CEP/);
    assert.deepEqual(erros,[]);
    console.log('Falha de IA simulada, ajuda local disponível.');
    const buscaVazia = '/produtos/?busca=zzzzzzzzz';
    await visita(buscaVazia);
    const destinoBusca = new URL(await p.locator('#vazio a[href*="amazon.com.br"]').getAttribute('href'));
    assert.equal(destinoBusca.searchParams.get('tag'),'lojaencaixe-20');
    await p.route('**/config.js*',r=>r.fulfill({contentType:'application/javascript',body:''}));
    await visita(buscaVazia);
    assert.equal(await p.locator('#vazio a[href*="amazon.com.br"]').count(),0);
    assert(await p.locator('#vazio').getByText('Explorar o catálogo da Encaixe').isVisible());
    assert.deepEqual(erros,[]);
    console.log('Busca sem resultados preserva a tag e não envia o cliente à Amazon se faltar a configuração.');
  }finally{await b.close()}
}
testar().catch(e=>{console.error(e);process.exitCode=1});
