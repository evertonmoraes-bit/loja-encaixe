// Testes locais. Os valores numéricos são entradas sintéticas apenas do teste.
'use strict';
const { chromium } = require('playwright');
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const {TODOS}=require('./dados');
const {comparavel,lojasDe}=require('./base');
const {categorias,comparador}=require('./inicio');
const raiz=path.resolve(__dirname,'../..'), origem='https://lojaencaixe.com.br';
const pasta=process.env.CAPTURAS_INICIO;
const pares=TODOS.filter(comparavel);
const limpar=t=>t.replace(/\s/g,'');
const erros=[];
const leitor=async route=>{
  const req=route.request(), u=new URL(req.url());
  const arq=path.resolve(raiz,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
  if(req.method()==='GET' && u.origin===origem && arq.startsWith(raiz+path.sep) && fs.statSync(arq,{throwIfNoEntry:false})?.isFile())
    return route.fulfill({path:arq});
  erros.push(u.pathname);
  return route.abort();
};
const captura=async(p,w)=>{
  if(!pasta) return;
  await p.screenshot({path:path.join(pasta,'Inicio-'+w+'.png')});
  // Altura suficiente para capturar só o comparador, sem rolagem sobre a barra fixa.
  const caixa=await p.locator('#comparar-lojas').boundingBox();
  await p.setViewportSize({width:w,height:Math.ceil(caixa.y+caixa.height+240)});
  await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await p.locator('#comparar-lojas').screenshot({path:path.join(pasta,'Comparacao-'+w+'.png')});
};
async function verificar() {
  assert(pares.length);
  assert.equal(comparador([{...pares[0],ativo:false},{...pares[0],ml_igual:'quase'},{...pares[0],ml:''},{...pares[0],asin:''}]),'');
  assert.equal(categorias([]),'');
  const b=await chromium.launch({executablePath:process.env.OG_CHROME||undefined});
  try {
    const ctx=await b.newContext({reducedMotion:'reduce',serviceWorkers:'block'});
    await ctx.route('**/*',leitor);
    const p=await ctx.newPage();p.setDefaultTimeout(5000);
    p.on('pageerror',e=>erros.push(e.message));p.on('console',m=>{if(m.type()==='error')erros.push(m.text())});
    const abrir=async()=>{await p.goto(origem+'/'); await p.evaluate(()=>document.fonts.ready)};
    await abrir();
    assert.equal(await p.locator('h1').count(),1);
    const categoriasAtivas=await p.locator('.ini-categorias a').evaluateAll(ns=>ns.map(a=>[a.dataset.departamento,a.getAttribute('href'),parseInt(a.querySelector('small').textContent)]));
    for(const [id,url,n] of categoriasAtivas) {
      assert.equal(url,'departamentos/'+id+'.html');
      assert.equal(n,TODOS.filter(x=>x.dep===id).length);
      assert(fs.existsSync(path.join(raiz,url)));
    }
    assert.deepEqual(categoriasAtivas.map(c=>c[0]),['casa-e-cozinha','tecnologia','beleza']);
    const duplas=p.locator('[data-dupla]');
    assert.equal(await duplas.count(),pares.length);
    for(const [i,item] of pares.entries()){
      const d=duplas.nth(i);assert.equal(await d.getAttribute('data-dupla'),item.id);
      assert.equal(await d.locator('.ini-modelo').textContent(),item.ml_prova);
      assert.deepEqual(await d.locator('.ini-pontos li').allTextContents(),item.bom.slice(0,3));
      const destinos=await d.locator('.ini-destino').evaluateAll(as=>as.map(a=>[a.dataset.loja,a.getAttribute('href'),a.rel,a.target]));
      assert.deepEqual(destinos,lojasDe(item).map(l=>[l.id,l.href,'noopener sponsored','_blank']));
    }
    assert.equal(await p.locator('.ini-ferramenta input').evaluateAll(xs=>xs.some(x=>x.value!=='')),false);
    assert((await p.locator('.ini-soma output').allTextContents()).every(t=>t==='—'));
    console.log(categoriasAtivas.map(([id,,n])=>id+' '+n).join(' · '));
    console.log(pares.length+' pares, '+pares.length*2+' links literais com atribuição, características e campos vazios OK');
    const ir=async(w)=>{await p.setViewportSize({width:w,height:w>780?1010:920});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))};
    for(const w of [320,360,390,430,768,980,981,1024,1366,1440]) {
      await ir(w);
      const resultado=await p.evaluate(()=>{
        const cabe=Array.from(document.querySelectorAll('.ini-categorias a,.ini-filtros button,.ini-oferta,.ini-painel,.ini-fichas,.ini-destino,.ini-regra')).every(e=>e.scrollWidth<=e.clientWidth+1);
        const botoes=Array.from(document.querySelectorAll('[data-dupla]:not([hidden]) .ini-destino'),x=>x.getBoundingClientRect());
        return [document.documentElement.scrollWidth<=innerWidth,cabe,botoes[0].right<botoes[1].left,Math.abs(botoes[0].top-botoes[1].top)<2];
      });
      assert.deepEqual(resultado,[true,true,true,true],w+'px '+resultado);
      if([390,1440].includes(w)){await captura(p,w);await ir(w);await abrir()}
    }
    console.log('Sem corte horizontal em 320, 360, 390, 430, 768, 980, 981, 1024, 1366 e 1440 px');
    const modo=k=>p.locator('[data-modo="'+k+'"]');
    const atual=p.locator('[data-dupla]:visible');
    const campo=(loja,k)=>atual.locator('[data-parceiro="'+loja+'"] [data-dado="'+k+'"]');
    const editar=async(loja,k,s)=>campo(loja,k).fill(s);
    const soma=async(loja)=>limpar(await atual.locator('[data-parceiro="'+loja+'"] output').textContent());
    const saida=()=>atual.locator('.ini-resultado').innerText();
    const selecionado=()=>atual.getAttribute('data-dupla');
    const selecionar=async(i,w)=>w<=980?p.selectOption('.ini-seletor select',pares[i].id):p.locator('[data-escolha="'+pares[i].id+'"]').click();
    for(const w of [1366,390,320]) {
      await ir(w);await abrir();
      for(const k of ['ate','nota','custo']){
        await modo(k).click();assert(await p.isVisible('.ini-vazio'));assert.equal(await atual.count(),0);
        await p.click('.ini-vazio button');
        assert.equal(await p.evaluate(()=>document.activeElement.dataset.dado),k==='nota'?'nota':'preco');
      }
      await editar('ml','preco','100,01'); await editar('amazon','preco','R$ 90,90');await editar('amazon','frete','10.10');await editar('amazon','desconto','1');
      assert.equal(await soma('amazon'),'R$100,00');assert.match(await saida(),/Amazon.*0,01/);
      await modo('ate').click();assert.equal(await p.locator('.ini-seletor option').count(),1);
      assert.deepEqual(await atual.locator('.selecionada').evaluateAll(es=>es.map(x=>x.dataset.parceiro)),['amazon']);
      await editar('amazon','desconto','0');
      assert.equal(await modo('todos').getAttribute('aria-pressed'),'true');assert.equal(await soma('amazon'),'R$101,00');
      await modo('ate').click();assert(await p.isVisible('.ini-vazio'));await p.click('.ini-vazio button');
      await editar('ml','preco','101');assert.match(await saida(),/mesmo total/);
      await editar('ml','nota','4,6');await editar('amazon','nota','4.4');
      await modo('custo').click();assert.equal(await atual.locator('.selecionada').getAttribute('data-parceiro'),'ml');
      await editar('amazon','preco','85');await modo('custo').click();assert(await p.isVisible('.ini-vazio'));
      await modo('todos').click();await editar('amazon','nota','4,6');await modo('custo').click();
      assert.equal(await atual.locator('.selecionada').getAttribute('data-parceiro'),'amazon');
      await modo('todos').click();await selecionar(1,w);assert.equal(await soma('ml'),'—');
      await editar('ml','nota','4,95');await editar('ml','preco','1.299,90');assert.equal(await soma('ml'),'R$1.299,90');
      await modo('nota').click();assert.equal(await selecionado(),pares[1].id);
      assert.deepEqual(await p.locator('.ini-seletor option').evaluateAll(os=>os.map(x=>x.value)),[pares[1].id,pares[0].id]);
      await modo('todos').click();await selecionar(0,w);assert.equal(await soma('ml'),'R$101,00');
      for(const [campoId,invalido] of [['nota','5,1'],['nota','0'],['preco','-5'],['preco','0'],['preco','11,123'],['preco','abc'],['preco','100,99'],['desconto','110']]){
        await editar('ml',campoId,invalido);
        assert.equal(await campo('ml',campoId).getAttribute('aria-invalid'),invalido==='100,99'?null:'true');
      }
      assert.equal(await soma('ml'),'—');await atual.locator('.ini-limpar').click();
      assert.equal(await soma('amazon'),'—');assert.equal(await soma('ml'),'—');
      await selecionar(1,w);assert.equal(await soma('ml'),'R$1.299,90');
      for(let i=0;i<pares.length;i++) {
        await selecionar(i,w);assert.equal(await selecionado(),pares[i].id);
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
      console.log(w+'px · total, frete, desconto, empate, centavo, limites, notas, custo-benefício, troca, limpeza e entradas inválidas OK');
    }
    await abrir();assert((await p.locator('.ini-ferramenta input').evaluateAll(xs=>xs.every(x=>!x.value))));
    assert.deepEqual(erros,[]);
    console.log('Sem valores persistidos, erros de JavaScript, pedidos externos ou cliques de afiliado.');
  } finally {await b.close()}
}
verificar().catch(e=>{console.error(e);process.exitCode=1});
