/* Loja Encaixe 7. Os produtos, ofertas e links vêm do painel. Os modelos
 * trazem a apresentação das coleções e os filtros de climatização.
 * A geração diária continua nos scripts originais do GitHub Pages. */
'use strict';
const fs = require('node:fs');
const V8 = require('./versao8.js');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {gunzipSync} = require('node:zlib');
const modelos = require('./v7-vitrine.json');
const raiz = path.resolve(__dirname, '../..');
const novos = new Set(modelos.novos);
const novo = id => novos.has(id);
const sha = b => createHash('sha256').update(b).digest('hex');

// Pacote local de ilustrações públicas. Alterações posteriores no painel têm
// preferência sobre a imagem inicial, mesmo na publicação agendada.
function preparar() {
  const bytes = fs.readFileSync(path.join(__dirname,'v7-imagens.json.gz'));
  if (sha(bytes) !== '9d59dcd487d3be2b015d9cb6e3fc3cbc6680a45f5bcbf239846db941bb458eae')
    throw Error('Pacote de imagens incompleto. Publicação interrompida.');
  const imagens = JSON.parse(gunzipSync(bytes, {maxOutputLength: 32*1024*1024}));
  for (const [arquivo,[anterior,dados]] of Object.entries(imagens)) {
    if (!/^img\/(produtos|banner|larga|destaque)\/[a-z0-9-]+\.(webp|jpg)$/.test(arquivo))
      throw Error('Caminho inesperado no pacote de imagens');
    const destino = path.join(raiz,arquivo);
    if(fs.existsSync(destino) && sha(fs.readFileSync(destino)) !== anterior) continue;
    const b = Buffer.from(dados,'base64');
    if(arquivo.endsWith('.jpg') ? b.readUInt16BE(0)!==0xffd8 : b.toString('ascii',8,12)!=='WEBP')
      throw Error('Imagem inválida: '+arquivo);
    fs.mkdirSync(path.dirname(destino), {recursive:true});
    fs.writeFileSync(destino,b);
  }
}
const dimensoes = id => modelos.dimensoes[id] || [320,320];
const largura = (arquivo,eixo=0) => arquivo.endsWith('-320.webp') ? dimensoes(path.basename(arquivo,'-320.webp'))[eixo] : 1000;
const atributos = (p,esc) => Object.entries({linha:p.dep,grupo:p.grupo,faixa:p.faixa,colecao:p.colecao,nivel:p.nivel})
  .filter(([,v])=>v).map(([k,v])=>' data-'+k+'="'+esc(v)+'"').join('');
const faixa = p => {
  const faixas = {economica:'Econômico',intermediaria:'Intermediário',premium:'Premium'};
  return Object.hasOwn(faixas,p.faixa) ? '<span class="faixa-preco" data-preco="'+p.faixa+'">Orçamento · '+faixas[p.faixa]+'</span>' : '';
};
const comCards = (t,lista) => t.replace('@cards@',()=>lista.join('\n'));
const incluir = (html,conteudo) => html.replace(/(<main id="conteudo">)[\s\S]*?(<\/main>)/,(_,a,b)=>a+conteudo+b);
const versaoVisitas=sha(fs.readFileSync(path.join(__dirname,'visitas.js'))).slice(0,10);
function versoes(t,V) {
  t=t.replace('data-versao="8.1"', 'data-versao="10.0"').replace("connect-src 'self'", "connect-src 'self' https://injmeagkpmkhxdttlzet.supabase.co")
     .replace('</footer>', '<div class="wrap"><p id="visitas-encaixe" hidden></p></div></footer>')
     .replace('</head>', '<script defer src="/tools/site/visitas.js?v='+versaoVisitas+'"></script></head>');
  return t.replace(/(site\.css|site\.js|catalogo\.js|config\.js)\?v=[0-9a-f]+/g,(_,f)=>V[f]);
}
function montar(html,{arq,r,V,TODOS,esc,cartao,PERFIL_ML,temML,amazon,fora}) {
  const n = TODOS.length, achados = TODOS.filter(p=>p.colecao==='achados').length;
  const dados = require('./base').existe;
  const selecionarProduto = id => dados(id) ? require('./base').prod(id) : undefined;
  const contagem = t=>t.replace(/500 (?=produtos|itens)/g,n+' ').replace(/123 novidades/g,achados+' novidades').replace('Ver os 123','Ver os '+achados);
  const selecionar = ids => ids.map(selecionarProduto).filter(Boolean);
  const card = (p,h) => cartao(r,p,{h,extra:' data-id="'+esc(p.id)+'"'});
  const area = t=>t.replaceAll('@raiz@',r);
  let menu = V8.menu(area(modelos.menu),r,TODOS);
  if(arq.startsWith('departamentos/')) menu=menu.replace('href="'+r+arq+'"','aria-current="page" href="'+r+arq+'"');
  html=html.replace(/<nav class="cats"[\s\S]*?<\/nav>/,()=>menu)
    .replace(/<a class="seguir".*?<\/a>/,a=>'<div class="usuario">'+area(modelos.favoritos)+a+'</div>')
    .replace('placeholder="Buscar: fone, potes, air fryer"', 'placeholder="Buscar entre '+n+' itens"');
  if(arq==='index.html'){
    const cards=selecionar(modelos.destaques).map(p=>card(p,'h3'));
    const topo=contagem(comCards(V8.inicio(modelos.inicio,TODOS,card),cards))
      .replace(/12 opções/g,modelos.modelos.filter(t=>dados(t.match(/data-id="([^"]+)"/)[1])).length+' opções');
    html=html.replace(/<section class="hero escuro">[\s\S]*?<\/section>/,()=>topo);
    // Mantenha as coleções, o acesso por âncoras e todos os destinos históricos.
    html=html.replace(/<!-- colecoes -->([\s\S]+?)(?=<section class="garantias )/,(_,trecho)=>
      '<details class="pl-colecoes"><summary class="wrap">Explorar outras coleções da Encaixe</summary>'+trecho+'</details>');
  } else if(arq==='produtos/index.html'){
    const ordem=selecionar(modelos.ordem), conhecidos=new Set(ordem), inclusoes=TODOS.filter(p=>!conhecidos.has(p));
    const fila=V8.intercalar([...inclusoes,...ordem]).sort((a,b)=>Number(temML(b))-Number(temML(a)));
    html=incluir(html,require('./vitrine10').catalogo(contagem(V8.catalogo(modelos.catalogo,TODOS)),fila));
  } else if(arq==='departamentos/academia.html'){
    const academia=modelos.academia.replace('18 opções',TODOS.filter(p=>p.dep==='academia' && ['Feminino','Masculino'].includes(p.grupo)).length+' opções');
    html=html.replace(/(<main id="conteudo">)[\s\S]*?(?=<section class="sec curta" id="g-(?:feminino|masculino)")/,(_,a)=>a+academia);
  } else if(arq.startsWith('produtos/')){
    const p=selecionarProduto(path.basename(arq,'.html'));
    if(p && !p.asin) html=html.replaceAll('Ver ofertas na Amazon','Buscar na Amazon');
    if(p && ['selecao8','descobertas'].includes(p.colecao))html=html.replace('class="ficha"','class="ficha v8-ficha"');
    if(p && ['achados','selecao8','descobertas'].includes(p.colecao)){
      if (p.texto===p.confira[0]) html=html.replace(/<p class="texto">.*?<\/p>/,'');
      if (p.bom.length===1 && p.bom[0]===p.resumo) html=html.replace(/<ul class="bons">.*?<\/ul>/,'');
      if(p.temaEncaixe && Object.hasOwn(require('./temas.json'),p.temaEncaixe))html=html.replace(/<a class="cat"[^>]*>.*?<\/a>/,()=>'<a class="cat" href="../descobertas/'+p.temaEncaixe+'.html">'+esc(require('./temas.json')[p.temaEncaixe].nome)+'</a>');
      else if(p.categoria) html=html.replace(/<a class="cat"[^>]*>.*?<\/a>/,()=>'<a class="cat" href="../produtos/?categoria='+encodeURIComponent(p.categoria)+'">'+esc(p.categoria)+'</a>');
    }
    if(p && faixa(p) && p.busca && !p.asin) {
      const extras='<div class="faixa-item">'+faixa(p)+'<small>Faixa sugerida. Confirme o preço no anúncio. <a href="'+amazon({...p,faixa:undefined})+'" '+fora+'>Ver todas as faixas na Amazon</a></small></div>';
      html=html.replace('<p class="resumo">',()=>extras+'<p class="resumo">');
    }
    if(p && PERFIL_ML && !temML(p)){
      const ml='<aside class="ml-ficha"><div><b>Mercado Livre</b><p>Este link abre a vitrine geral da Encaixe. Para procurar o produto, copie o nome e cole na busca do Mercado Livre.</p></div><div class="opcoes-ml"><a href="'+esc(PERFIL_ML)+'" '+fora+'>Ver vitrine</a><button type="button" data-copiar="'+esc(p.busca||p.nome)+'" hidden>Copiar nome</button></div><small role="status"></small></aside>';
      html=html.replace(/<p class="destino">.*?<\/p>/,a=>a+ml);
    }
  }
  if(arq==='departamentos/academia.html') html=html.replace(/(<section[^>]*id="g-outros"[\s\S]*?<h2>).*?<\/h2>/,(_,a)=>a+'Acessórios para o treino</h2>');
  return versoes(V8.destinos(V8.rodape(html,r),TODOS),V);
}
function colecoes({RAIZ,TODOS,mapa,CONTATO,SITE,ATUALIZADO,cartao,esc,amazon,temML}) {
  const V=Object.fromEntries(['site.css','site.js','catalogo.js','config.js'].map(f=>[f,f+'?v='+sha(fs.readFileSync(path.join(RAIZ,f))).slice(0,10)]));
  const dados=new Map(TODOS.map(p=>[p.id,p]));
  function gravar(dir,html){
    html = html.replace('</head>','<link rel="stylesheet" href="../escolha.css"><link rel="stylesheet" href="../busca-piloto.css"><script defer src="../funil-local.js"></script></head>');
    html = html.replaceAll('@instagramUrl@', CONTATO.insta).replaceAll('@instagramNome@', CONTATO.instaNome);
    const pasta=path.join(RAIZ,dir);
    fs.mkdirSync(pasta,{recursive:true});
    fs.writeFileSync(path.join(pasta,'index.html'),versoes(V8.destinos(V8.rodape(V8.menu(html,'../',TODOS),'../'),TODOS),V));
    mapa.push([SITE+dir+'/',ATUALIZADO]);
  }
  const lista=modelos.novos.map(id=>dados.get(id)).filter(Boolean);
  gravar('novidades',comCards(modelos.novidades.replace(/72 (?=novas|opções|produtos)/g,lista.length+' '),lista.map(p=>cartao('../',p,{h:'h2'}))));
  const clima=[];
  for (const t of modelos.modelos){
    const p=dados.get(t.match(/data-id="([^"]+)"/)[1]);
    if(!p)continue;
    const attrs=t.match(/<li class="prod"([^>]+)>/)[1];
    if(temML(p)||p.shopee||p.asin||p.foto||p.ext) clima.push(cartao('../',p,{extra:attrs}));
    else clima.push(t.replace(/(<h3><a [^>]+>).*?<\/a>/,(_,a)=>a+esc(p.nome)+'</a>')
      .replace(/data-loja="amazon" href="[^"]*"/,()=> 'data-loja="amazon" href="'+amazon(p)+'"'));
  }
  gravar('climatizacao',comCards(modelos.clima.replaceAll('12 modelos',clima.length+' modelos'),clima));
}
module.exports={preparar,novo,dimensoes,largura,atributos,faixa,montar,colecoes};
