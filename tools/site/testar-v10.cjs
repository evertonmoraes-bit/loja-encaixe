// Regressão offline. As rotas só podem ler arquivos locais da loja.
'use strict';
const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path');
const assert=require('node:assert/strict');
const {linhas,linha}=require('../../vitrine');
const H=require('../../painel/global-hunter');
const {TODOS}=require('./dados');
const {HOJE}=require('./base');
const {projetar}=require('./vitrine10');
const origem='https://lojaencaixe.com.br', raiz=path.resolve(__dirname,'../..');
const erros=[];
const entrada={
  diario:[{dia:HOJE,evento:'visita',total:5}],
  categorias:[{id:'teste',nome:'Grupo de teste',pai:null,elegivel:true,equivalentes:[],data:HOJE,fonte:'Shopee Afiliados'}],
  ofertas:[{id:'teste10',nome:'Ficha de teste local',categoriaId:'teste',marca:'Marca Simulada',modelo:'T10',quantidade:2,
    preco:10,comissao:2,vendedorId:'ensaio',link:'https://s.shopee.com.br/'+'T'.repeat(10),
    fonte:'Shopee Afiliados',data:HOJE,provaLink:'referência privada',afiliadoConfirmado:true,elegivel:true,
    autenticidadeConfirmada:true,permitido:true,disponivel:true,imagemAutorizada:true,pontos:H.PESOS,
    evidencias:Object.fromEntries(Object.keys(H.PESOS).map(c=>[c,'evidência de teste']))}],
  registros:[{marketplace:'amazon',data:HOJE,id:TODOS.find(p=>p.asin).id,cliques:3,conversoes:1,confirmada:1.55,pendente:0,estimada:3,link:'invalido'}]
};
entrada.ofertas.push({...entrada.ofertas[0],id:'outra',link:'https://example.org',nome:'Oferta bloqueada'});
async function teste() {
  const b=await chromium.launch({executablePath:process.env.OG_CHROME||undefined});
  try{
    const p=await b.newPage({serviceWorkers:'block',reducedMotion:'reduce'});
    p.setDefaultTimeout(6500);
    p.on('pageerror',e=>erros.push(e.message));
    await p.route('**/*',r=>{
      const u=new URL(r.request().url()),f=path.resolve(raiz,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
      if (u.origin===origem&&r.request().method()==='GET'&&f.startsWith(raiz+path.sep)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile())
        return r.fulfill({path:f});
      erros.push('Pedido não local');return r.abort();
    });
    const abrir=async pag=>{await p.goto(origem+pag);await p.evaluate(()=>document.fonts.ready)};
    const largura=async w=>{await p.setViewportSize({width:w,height:864});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url()+' em '+w)};
    // Ensaio em memória. Os links de teste jamais são visitados.
    const exemplo={...TODOS[0],shopee:entrada.ofertas[0].link,shopeeConferida:HOJE,
      shopeeVendedor:'123',shopeeItem:'456'};
    assert.equal(projetar(exemplo).shopeeNoChat,1);
    for(const invalido of [{ativo:false},{shopee:''},{shopeeVendedor:''},{shopeeItem:''},
      {shopeeConferida:''},{shopeeConferida:'2024-02-31'},{shopeeConferida:'2999-01-01'}]){
      assert(!projetar({...exemplo,...invalido}).shopeeNoChat);
    }
    await abrir('/');
    await p.evaluate(projecao=>{
      CATALOGO.push({id:'teste-aprovado',nome:'Organizador TX849',cat:'Teste',...projecao},
        {id:'teste-pendente',nome:'Organizador TX849 e TX850',cat:'Teste',shopee:projecao.shopee},
        {id:'teste-outro',nome:'Organizador TX849',cat:'Teste',busca:'Organizador TX849'});
    },projetar(exemplo));
    await p.click('#chat-abrir');
    for(const [modelo,links] of [['TX849',['produtos/teste-aprovado.html']],['TX850',[]]]){
      await p.fill('#chat-input','Quero o organizador '+modelo+' da Shopee');
      await p.press('#chat-input','Enter');
      await p.locator('#chat-mensagens .ajuda-local').last().waitFor();
      const resposta=p.locator('#chat-mensagens .chat-msg').last();
      assert.match(await resposta.innerText(),/Shopee/);
      assert.deepEqual(await resposta.locator('a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),links);
    }
    await abrir('/');
    const slides=p.locator('[data-capa]');
    if(await slides.count()>1)for(const w of [320,390,768,1366]){
      await largura(w);
      for(let i=0;i<await slides.count();i++){
        const ativo=p.locator('[data-capa]:visible');
        assert.equal(await ativo.count(),1);
        const id=await ativo.getAttribute('data-capa');
        assert(TODOS.some(o=>o.id===id));
        assert.equal(await ativo.locator('.v10-cta').getAttribute('href'),'produtos/'+id+'.html');
        await ativo.locator('img').evaluate(img=>img.decode());
        const botao=await ativo.locator('.v10-cta').boundingBox(),setas=await p.locator('.v10-setas').boundingBox();
        assert(botao.x+botao.width<=setas.x||botao.y+botao.height<=setas.y,'sobreposição no destaque');
        await p.getByRole('button',{name:'Próximo destaque'}).click();
      }
    }
    for(const id of Object.keys(linhas)){
      await abrir('/produtos/?segmento='+id);
      const esperados=TODOS.filter(o=>linha(o)===id);
      assert.equal(await p.locator('#grade .prod').count(),Math.min(24,esperados.length));
      await largura(320);
      if(esperados.length>24) await p.click('#ver-mais');
      const visiveis=await p.locator('#grade .prod').evaluateAll(els=>els.map(el=>el.dataset.id));
      assert.equal(visiveis.length,Math.min(48,esperados.length));
      assert(visiveis.every(v=>esperados.some(o=>o.id===v)));
    }
    for(const loja of ['', 'amazon', 'ml', 'shopee']){
      const esperados=TODOS.filter(o=>loja==='amazon'?o.asin:loja?o[loja]:o.asin||o.ml||o.shopee);
      await abrir('/produtos/?colecao=direto'+(loja?'&loja='+loja:''));
      const ids=await p.locator('#grade .prod').evaluateAll(els=>els.map(el=>el.dataset.id));
      assert.equal(ids.length, Math.min(24,esperados.length), 'Links diretos '+loja);
      assert(ids.every(id=>esperados.some(o=>o.id===id)), 'Loja incorreta no filtro '+loja);
    }
    const kit=TODOS.find(o=>linha(o)==='atacado');
    if(kit){
      await abrir('/produtos/'+kit.id+'.html');
      await p.click('#custo-unidade summary');
      await p.fill('#v10-total','1.200,50');
      await p.fill('#v10-unidades','10');
      assert.match(await p.innerText('#custo-unidade output'),/120,05 por unidade/);
      await p.fill('#v10-unidades','0');
      assert.match(await p.innerText('#custo-unidade output'),/inteira positiva/);
      await largura(320);
    }
    await abrir('/painel/#shopee');
    await p.locator('.sp-lista .sp-card').first().waitFor();
    assert.equal(await p.locator('.sp-lista .sp-card').count(),5);
    assert.equal(await p.locator('.sp-nums b').first().innerText(),'128');
    assert.equal(await p.locator('.sp-lista a').count(),0);
    const lote=require('../../painel/shopee-100.json');
    await p.locator('.sp-filtros input').fill(lote[0].id);
    assert.equal(await p.locator('.sp-lista .sp-card').count(),1);
    await p.locator('.sp-lista summary').first().click();
    assert.equal(await p.locator('.sp-lista code').first().innerText(),'https://shopee.com.br/product/'+lote[0].vendedorId+'/'+lote[0].id);
    for (const w of [320,390,768,1366]) await largura(w);
    await p.locator('.sp-filtros input').fill('');
    await p.getByRole('button',{name:'Próximos',exact:true}).click();
    assert.equal(await p.locator('.sp-lista h2').first().innerText(),lote[5].nome);
    assert(!await p.evaluate(()=>localStorage.getItem('encaixe-painel-rascunho')));
    await p.getByRole('link',{name:'Ver lote de 40 produtos'}).click();
    await p.getByText('Lote de 40 produtos',{exact:true}).waitFor();
    const grupo=require('../../painel/shopee-40.json');
    assert.equal(await p.locator('.sp-nums b').first().innerText(),'40');
    for(let i=0;i<8;i++){
      const urls=await p.locator('.sp-lista code').allTextContents();
      assert.deepEqual(urls,grupo.slice(i*5,i*5+5).map(x=>'https://shopee.com.br/product/'+x.vendedorId+'/'+x.id));
      assert.equal(await p.locator('.sp-lista a').count(),0);
      if(i<7)await p.getByRole('button',{name:'Próximos',exact:true}).click();
    }
    for (const w of [320,390,768,1366]) await largura(w);
    assert(await p.getByRole('button',{name:'Próximos',exact:true}).isDisabled());
    await abrir('/painel/#marketplaces');
    await p.locator('.mc-cards').waitFor();
    assert.equal(await p.locator('.mc-canal').count(),3);
    const importar=d=>p.setInputFiles('#mc-fonte',{name:'teste.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))});
    await importar(entrada);
    await p.getByText('Preparar ficha',{exact:true}).waitFor();
    assert.equal(await p.locator('a[href^="#preparar/"]').count(),1);
    assert((await p.locator('.central').innerText()).includes('Oferta bloqueada'));
    assert.match(await p.locator('.mc-canal[data-canal=amazon]').innerText(),/1,55/);
    assert.equal(await p.locator('.mc-diario dd').first().innerText(),'5');
    assert(!(await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).includes('referência privada'));
    for(const w of [320,360,390,768,1366]) await largura(w);
    await p.getByText('Preparar ficha',{exact:true}).click();
    assert.equal(await p.inputValue('#f-nome'),entrada.ofertas[0].nome);
    assert(!await p.isChecked('#f-shopee'));
    await p.click('button[type=submit]');
    assert.equal(await p.getAttribute('#f-shopee','aria-invalid'),'true');
    assert(!await p.evaluate(()=>!!localStorage.getItem('encaixe-painel-rascunho')));
    await p.goBack();
    await p.locator('.mc-diario').waitFor();
    await importar({ofertas:[{}]});
    await p.waitForFunction(()=>document.querySelector('.mc-aviso')?.textContent.includes('inválida'));
    assert(await p.locator('.mc-diario').isVisible());
    await p.getByRole('button',{name:'Limpar',exact:true}).click();
    assert.equal(await p.locator('.mc-diario').count(),0);
    // Vincular a uma busca já cadastrada, com prova de correspondência e imagem local.
    const ficha=TODOS.find(t=>!t.asin&&!t.ml&&!t.shopee&&t.busca&&
      !/kit|pacote|conjunto|unidades|peças/i.test(t.nome)&&fs.existsSync(path.join(raiz,'img/produtos/'+t.id+'-1000.webp')));
    if(ficha){
      const o={...entrada.ofertas[0],nome:ficha.nome,quantidade:1,segmento:'Select',
        fichaId:ficha.id,provaEquivalencia:'referência privada de ensaio'};
      await importar({categorias:entrada.categorias,ofertas:[o]});
      await p.getByText('Revisar vínculo',{exact:true}).click();
      assert.equal(await p.inputValue('#f-busca'),ficha.busca);
      await p.check('#f-shopee');
      await p.setInputFiles('form input[type=file]',path.join(raiz,'img/produtos/'+ficha.id+'-1000.webp'));
      await p.getByText('Imagem pronta.',{exact:false}).waitFor();
      await p.selectOption('#f-origem',{index:2});
      await p.check('#f-autorizo');
      await p.fill('#f-busca','');
      await p.click('button[type=submit]');
      assert.equal(await p.getAttribute('#f-shopee','aria-invalid'),'true');
      await p.fill('#f-busca',ficha.busca);
      await p.click('button[type=submit]');
      await p.waitForURL('**/#produtos');
      const d=await p.evaluate(()=>JSON.parse(localStorage.getItem('encaixe-painel-rascunho')).d.produtos);
      assert.deepEqual(Object.keys(d),[ficha.id]);
      assert.equal(d[ficha.id].muda.shopee,o.link);
      assert(!d[ficha.id].muda.busca && !d[ficha.id].tira.includes('busca'));
      assert(!JSON.stringify(d).includes('referência privada'));
    }
    assert.deepEqual(erros,[]);
    console.log('Vitrines, linhas comerciais, leitura local, dados incompletos, revisão e bloqueio de rascunho conferidos.');
  } finally {await b.close()}
}
teste().catch(e=>{console.error(e);process.exitCode=1});
