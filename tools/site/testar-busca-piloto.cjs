// Executar na raiz da cópia gerada. Os arquivos são servidos diretamente
// pelo Playwright, sem requisições à loja, ao chat ou aos parceiros.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {chromium} = require('playwright');
const {TAG}=require('../../config.js');
const raiz=path.resolve(__dirname,'../..'), origem='https://lojaencaixe.com.br';
const erros=[];
async function testar(){
  const browser=await chromium.launch({executablePath:process.env.OG_CHROME || undefined});
  try{
    const p=await browser.newPage({viewport:{width:390,height:850},reducedMotion:'reduce',serviceWorkers:'block'});
    p.setDefaultTimeout(6500);
    await p.route('**/*',r=>{
      const u=new URL(r.request().url());
      const arq=path.resolve(raiz,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
      if(u.origin===origem && arq.startsWith(raiz+path.sep) && fs.statSync(arq,{throwIfNoEntry:false})?.isFile())return r.fulfill({path:arq});
      erros.push(u.pathname);return r.abort();
    });
    p.on('pageerror',e=>erros.push(e.message));
    const ir=async pagina=>{await p.goto(origem+pagina);await p.evaluate(()=>document.fonts.ready)};
    const procurar=async termo=>{await p.fill('#busca',termo);await p.press('#busca','Enter')};
    const ids=()=>p.locator('#grade .prod').evaluateAll(els=>els.map(el=>el.dataset.id).sort());
    const largura=async width=>{
      await p.setViewportSize({width,height:820});
      const excessos=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('#sugestoes,#vazio,.busca-recuperar,.ativos-catalogo')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.nodeName));
      assert.deepEqual(excessos,[],width+' px');
    };
    await ir('/');
    await p.fill('#busca','tecnol');
    assert(await p.isVisible('#sugestoes .busca-categoria'));
    const destino=new URL(await p.getAttribute('#sugestoes .busca-categoria','href'),p.url());
    assert.equal(destino.searchParams.get('categoria'),'Tecnologia');
    assert.equal(destino.searchParams.get('busca'),null);
    assert.equal(await p.locator('#sugestoes img').count(),0);
    assert((await p.locator('#sugestoes a').count())<=7);
    for(const w of [320,390,768,1366]) await largura(w);
    await p.press('#busca','ArrowDown');
    assert(await p.isVisible('#sugestoes .busca-ficha:focus'));
    await p.keyboard.press('Escape');
    assert(!await p.isVisible('#sugestoes'));
    assert(await p.isVisible('#busca:focus'));
    await p.fill('#busca','tecnologia');
    await p.click('.busca-categoria');
    await p.waitForURL(destino.href);
    assert.equal(await p.inputValue('#categoria-catalogo'),'Tecnologia');
    console.log('Sugestões de produtos e categorias, teclado e quatro larguras conferidos.');
    await ir('/produtos/');
    for(const [a,b] of [
      ['aspirador vertical','aspiradores verticais'],
      ['aspirador','aspiraodr'],
      ['tv','televisores'],
      ['powerbank','carregadores portáteis'],
      ['lavadora 1400W','lavadora 1.400 watts'],
      ['pote 640 ml','potes 640 mililitros'],
      ['lavadora 12kg','lavadora 12 quilos'],
      ['dailus 4 ml','dailus 4ml'],
      ['airfryer','fritadeira de ar']
    ]){
      await procurar(a); const esperados=await ids();assert(esperados.length>0,a);
      await procurar(b);assert.deepEqual(await ids(),esperados,a+' / '+b);
    }
    await procurar('fraldas xg 42');assert.equal((await ids()).length,1);
    for(const t of ['fraldas xg 52','STK16','aspirador WAP 220V','zzzzzzzzzz']){
      await procurar(t); assert.deepEqual(await ids(),[],t);
    }
    assert.match(await p.innerText('#vazio'),/menos palavras/);
    const buscaExterna=new URL(await p.getAttribute('#vazio a[rel~=sponsored]','href'));
    assert.deepEqual(buscaExterna.searchParams.getAll('tag'),[TAG]);
    assert.equal(buscaExterna.searchParams.get('k'),'zzzzzzzzzz');
    for(const w of [320,390,768,1366]) await largura(w);
    await p.click('.busca-rever');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'busca');
    await p.click('.busca-recuperar .linha');
    assert(await p.isVisible('#todas-categorias[open]'));await p.keyboard.press('Escape');
    console.log('Nove pares de termos, modelo e quantidade exatos, quatro buscas vazias e recuperação conferidos.');
    await largura(390);
    await ir('/produtos/?busca=aspirador');
    await p.click('.abrir-filtros');
    const cat='#categoria-catalogo';
    const ocultos=await p.locator(cat+' option[hidden]').evaluateAll(ops=>ops.map(o=>o.value));
    assert(ocultos.includes('Perfumes')&&!ocultos.includes('Casa e cozinha'));
    await p.selectOption(cat,'Casa e cozinha');
    await p.selectOption('#grupo-catalogo','direto');
    assert.deepEqual(await ids(),['aspirador-electrolux-stk15']);
    assert(!await p.isVisible('#filtro-loja [data-loja=ml]'));
    assert(await p.isVisible('#filtro-loja [data-loja=amazon]'));
    await p.click('#filtro-loja [data-loja=amazon]');
    assert.equal(await p.locator('.ativos-catalogo button').count(),4);
    await p.selectOption('#ordem-catalogo','az');
    const antes=p.url();
    await p.click('.concluir-filtros');
    await p.click('#grade .prod h2 a');
    await p.waitForURL('**/produtos/aspirador-electrolux-stk15.html');
    await p.goBack();await p.waitForURL(antes);
    assert.equal(await p.inputValue(cat),'Casa e cozinha');
    assert.equal(await p.inputValue('#ordem-catalogo'),'az');
    assert.deepEqual(await ids(),['aspirador-electrolux-stk15']);
    await p.click('.abrir-filtros');await p.click('#limpar-filtros');
    assert.equal(await p.locator('.ativos-catalogo button').count(),0);
    assert.equal(new URL(p.url()).search,'');
    assert.equal((await ids()).length,24);
    assert(!await p.locator(cat+' option[value="Perfumes"]').evaluate(o=>o.hidden));
    assert.deepEqual(erros,[]);
    console.log('Filtros combinados, ocultação de opções vazias, histórico da ficha e limpeza conferidos. Nenhuma chamada externa.');
  }finally{await browser.close()}
}
testar().catch(e=>{console.error(e);process.exitCode=1});
