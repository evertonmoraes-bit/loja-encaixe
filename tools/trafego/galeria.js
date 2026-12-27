// Após gerar as páginas da loja: node tools/trafego/galeria.js
// O material não contém vendas, chaves nem a memória dos robôs.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {gerar,conferir} = require('./organico.js');
const {RAIZ} = require('./politica.js');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const tipo = dep => dep === 'infantil' ? 'Brinquedos' : 'Ferramentas';
function card(p) {
  const versos = ['A','B','status'].map((k,i) => {
    const texto = p[k].replace(p.links[k],'').trim();
    return '<div class="opcao" data-versao="'+k+'"'+(i?' hidden':'')+'><p>'+esc(texto)+'</p><a href="'+esc(p.links[k].replace('https://lojaencaixe.com.br/', '../../'))+'" target="_blank" rel="noopener">Conferir ficha</a></div>';
  }).join('');
  return '<article data-id="'+esc(p.id)+'" data-tipo="'+tipo(p.dep)+'">'+
    '<figure><img width="1000" height="1000" src="../../'+esc(p.imagem)+'" alt="'+esc(p.nome)+'"><canvas hidden width="1080" height="1920" role="img" aria-label="Arte vertical de '+esc(p.nome)+'"></canvas></figure>'+
    '<div class="texto"><small>'+tipo(p.dep)+'</small><h2>'+esc(p.nome)+'</h2>'+
    '<div class="versoes" role="group" aria-label="Texto para '+esc(p.nome)+'">'+
      '<button data-v="A" aria-pressed="true">Post A</button><button data-v="B" aria-pressed="false">Post B</button><button data-v="status" aria-pressed="false">Status</button></div>'+
    versos+'<div class="botoes"><button data-acao="arte" disabled>Baixar Story</button><button data-acao="copiar">Copiar texto</button><button data-acao="link">Copiar link</button></div>'+
    '<span role="status"></span></div></article>';
}
function pagina(pecas) {
  const cards = pecas.legendas.map(card).join('\n');
  const roteiros = pecas.roteiros.map(r => '<details><summary>'+esc(r.titulo)+'</summary><ol>'+
    r.cenas.map(c => '<li><b>'+esc(c.s)+' s</b><div>'+esc(c.tela)+'<p>“'+esc(c.fala)+'”</p></div></li>').join('')+
    '</ol></details>').join('\n');
  return `<!doctype html>
<html lang="pt-BR"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Estúdio de publicações | Encaixe</title>
<meta name="description" content="Textos e imagens da Loja Encaixe para apresentar brinquedos e ferramentas em publicações orgânicas.">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<link rel="icon" href="../../icone.svg" type="image/svg+xml"><link rel="stylesheet" href="../../site.css"><link rel="stylesheet" href="material.css">
<script src="material.js" defer></script></head>
<body><header><div class="wrap"><a href="../../"><img alt="" src="../../icone.svg" width="36" height="36">encaixe</a><a href="../../produtos/">Ver catálogo</a></div></header>
<main class="wrap"><h1>Estúdio de publicações</h1>
<p class="intro">Escolha uma legenda e baixe a arte vertical. No Story, coloque o link da ficha no adesivo de link. Para WhatsApp, a opção Status já inclui o endereço.</p>
<noscript>Ative o JavaScript para alternar as versões e baixar as artes.</noscript>
<nav aria-label="Filtrar publicações"><button aria-pressed="true">Tudo</button><button aria-pressed="false">Brinquedos</button><button aria-pressed="false">Ferramentas</button></nav>
<div class="colecao">${cards}</div>
${roteiros ? '<section><h2>Roteiros de vídeo</h2>'+roteiros+'</section>' : ''}
</main></body></html>`;
}
async function montar() {
  const pecas = await gerar(require('../../dados/loja.json'));
  conferir(pecas);
  fs.writeFileSync(path.join(RAIZ,'painel/publicacoes/index.html'),pagina(pecas));
}
module.exports={montar,pagina};
if (require.main===module) montar().catch(err => { console.error(err.message); process.exitCode=1; });
