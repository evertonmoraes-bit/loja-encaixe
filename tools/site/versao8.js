/* Coleção 8. A descrição e os destinos vêm de dados/loja.json.
 * No pacote só entram fotos ilustrativas da vitrine e a capa responsiva. */
'use strict';
const fs=require('node:fs'), path=require('node:path');
const {gunzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const modelo=require('./v8-vitrine.json');
const posicao=new Map(modelo.ordem.map((id,i)=>[id,i]));
const novo=p=>p.colecao==='selecao8';
const selecao=lista=>lista.filter(novo).sort((a,b)=>(posicao.get(a.id)??1e6)-(posicao.get(b.id)??1e6));
function preparar(){
  require('./descobertas').preparar();
  const pacote=fs.readFileSync(path.join(__dirname,'v8-imagens.json.gz'));
  if(createHash('sha256').update(pacote).digest('hex')!=='629885a271cae98a5b8477df1188958ebb33ed596237abd2bd2da49259b5f968')
    throw Error('O pacote de imagens da versão 8 está incompleto.');
  const fotos=JSON.parse(gunzipSync(pacote,{maxOutputLength:6*1024*1024}));
  const esperadas=new Set(['img/banner/v8.webp','img/banner/v8-mobile.webp',...modelo.ordem.map(id=>'img/produtos/'+id+'-320.webp')]);
  for(const [arq,str] of Object.entries(fotos)){
    if(!/^img\/(produtos|banner)\/[a-z0-9-]+\.webp$/.test(arq)||!esperadas.delete(arq))throw Error('Foto inesperada em '+arq);
    const buf=Buffer.from(str,'base64');
    if(buf.toString('ascii',0,4)!=='RIFF'||buf.toString('ascii',8,12)!=='WEBP'||buf.readUInt32LE(4)+8!==buf.length)throw Error('Imagem WebP inválida em '+arq);
    const destino=path.resolve(__dirname,'../..',arq);
    // A edição individual do painel sempre prevalece.
    if(!fs.existsSync(destino)){fs.mkdirSync(path.dirname(destino),{recursive:true});fs.writeFileSync(destino,buf)}
  }
  if(esperadas.size)throw Error('Faltam imagens da coleção 8.');
}
function intercalar(lista){
  const base=lista.filter(p=>!novo(p)), recentes=selecao(lista);
  for(let i=0;i<recentes.length;i+=4)base.splice(i/4*14,0,...recentes.slice(i,i+4));
  return base;
}
function menu(t,r,todos){
  const n=todos.filter(novo).length;
  const link=(dest,texto)=>'<a href="'+r+dest+'">'+texto+'</a>';
  t=t.replaceAll('500 itens',todos.length+' itens')
     .replace('class="nova-aba" href="'+r+'produtos/?colecao=achados"','class="nova-aba" href="'+r+'selecao/"')
     .replace(link('produtos/?colecao=achados','123 novidades'),link('selecao/',n+' novidades')+link('produtos/?colecao=achados','Achados'))
     .replace('Escolha uma categoria ou veja as 72 novas opções.',link('selecao/','Veja as novidades')+' ou explore as coleções anteriores.');
  if(todos.some(require('./base').temML))t=t.replace('<a class="nova-aba"',link('produtos/?loja=ml','Mercado Livre')+'<a class="nova-aba"');
  if(todos.some(p=>p.shopee))t=t.replace('<a class="nova-aba"',link('produtos/?loja=shopee','Shopee')+'<a class="nova-aba"');
  if(todos.some(p=>p.temaEncaixe))t=t.replace(link('climatizacao/','Ar-condicionado'),link('descobertas/','Descobertas')+link('climatizacao/','Ar-condicionado'));
  if(todos.some(p=>p.dep==='perfumes')){
    t=t.replace(link('departamentos/beleza.html','Beleza'),link('departamentos/perfumes.html','Perfumes')+link('departamentos/beleza.html','Beleza'))
       .replace(link('produtos/?categoria=Ferramentas','Ferramentas'),link('produtos/?categoria=Perfumes','Perfumes')+link('produtos/?categoria=Ferramentas','Ferramentas'));
  }
  return t;
}
// As capas antigas contêm alguns links fixos. Preserve apenas os destinos publicados.
function destinos(t,todos) {
  const deps = new Set(todos.map(p=>p.dep)), cats = new Set(todos.map(p=>p.categoria || p.cat));
  return t.replace(/<a\b[^>]*\bhref="(?:\.\.\/|\/)?departamentos\/([a-z0-9-]+)\.html(?:[?#][^"]*)?"[^>]*>[\s\S]*?<\/a>/g,
      (link,dep)=>deps.has(dep) ? link : '')
    .replace(/<a\b[^>]*\bhref="(?:\.\.\/|\/)?produtos\/\?categoria=([^"&]+)"[^>]*>[\s\S]*?<\/a>/g,
      (link,cat)=>cats.has(decodeURIComponent(cat)) ? link : '');
}
function rodape(t,r){
  return t.replace('href="'+r+'novidades/">Novidades</a>', 'href="'+r+'selecao/">Novidades</a>');
}
function catalogo(t,todos){
  const n=todos.filter(novo).length;
  const diretos=todos.filter(p=>p.asin).length;
  const atalhos=[
    todos.some(require('./base').temML) ? '<a href="?loja=ml">Mercado Livre</a>' : '',
    todos.some(p=>p.temaEncaixe) ? '<a href="../descobertas/">Explorar por tema</a>' : '',
    diretos ? '<a href="?colecao=direto&amp;loja=amazon">Amazon direta ('+diretos+')</a>' : '',
    todos.some(p=>p.categoria==='Eletrodomésticos') ? '<a href="?categoria=Eletrodom%C3%A9sticos">Eletrodomésticos</a>' : ''
  ].join('');
  return t.replace('<div class="acessos">','<div class="acessos">'+atalhos)
          .replace('<option value="achados">123 novidades</option>','<option value="selecao8">'+n+' novidades</option><option value="achados">Achados</option>')
          .replace('<a href="?colecao=achados">123 novidades</a>','<a href="?colecao=selecao8">'+n+' novidades</a><a href="?colecao=achados">Achados</a>');
}
function inicio(t,todos,card){
  const itens=selecao(todos);
  if(!itens.length)return t;
  const linhas=require('./descobertas').grupos(todos);
  const total=linhas.reduce((n,g)=>n+g.lista.length,0);
  const campanha=total?modelo.capa.replace('Novidades da Encaixe','Descobertas da Encaixe')
    .replace('200 escolhas <br>para explorar',total+' novidades <br>em '+linhas.length+' temas')
    .replace('Perfumes, ferramentas, roupas e brinquedos. Salve os favoritos e compare as opções.','Do café da manhã à próxima viagem. Escolha um tema e veja o que vale comparar.')
    .replace('href="selecao/">Ver novidades','href="descobertas/">Explorar temas'):modelo.capa;
  const capa=campanha.replace('200 escolhas',itens.length+' escolhas').replace('700 itens',todos.length+' itens')
    .replace(/<a class="atalho-([a-z]+)"[^>]*>[\s\S]*?<\/a>/g,(m,k)=>{
      const n=itens.filter(p=>p.dep===k).length;
      return n ? m.replace('Ver os 50','Ver os '+n) : '';
    });
  // Os destaques acompanham o painel. Remover o ASIN ou ocultar a ficha retira o cartão.
  const ids=['caminhao-basculante-de-brinquedo','lavadora-de-alta-pressao','telefone-de-brinquedo',
    'jogo-de-soquetes-com-catraca','torre-de-equilibrio-de-madeira','jogo-de-chaves-combinadas',
    'jogo-de-batalha-naval','arco-de-serra-manual'];
  const diretos=todos.filter(p=>p.asin);
  const destaques=ids.map(id=>diretos.find(p=>p.id===id)).filter(Boolean);
  const atalhos=destaques.length ? `<section class="wrap lancamentos diretos" aria-labelledby="titulo-diretos">
  <div class="cab junto"><div><h2 id="titulo-diretos">Direto ao produto na Amazon</h2><p>Brinquedos e ferramentas com anúncio específico. Compare o modelo, a tensão e os itens do kit antes de comprar.</p></div>
  <a class="seta" href="produtos/?colecao=direto&amp;loja=amazon">Ver todos (${diretos.length})</a></div>
  <div class="rola-caixa"><ul class="grade rola" data-rola="Produtos com link direto">${destaques.map(p=>card(p,'h3')).join('\n')}</ul></div></section>
` : '';
  const recentes=itens.filter(p=>!destaques.includes(p)).slice(0,12);
  const prateleira=modelo.novos.replace('Ver os 200','Ver os '+itens.length)+recentes.map(p=>card(p,'h3')).join('\n')+'</ul></div></section>\n';
  const inicio=t.indexOf('<div class="wrap rapido">'), fim=t.indexOf('<section class="wrap lancamentos"');
  if(inicio<0||fim<inicio)throw Error('Confira o modelo da capa antes de publicar.');
  const amostra=['cafe','viagem','confeitaria','jardim','fotografia','churrasco','gatos','treino','musica','decoracao','jogos','praia'].map(id=>linhas.find(g=>g.id===id)).filter(Boolean);
  const vitrine=amostra.length?`<section class="wrap lancamentos" aria-labelledby="destaques-temas"><div class="cab junto"><div><h2 id="destaques-temas">Achados para o seu dia</h2><p>Escolha um produto e veja o que conferir antes de comprar.</p></div><a class="seta" href="descobertas/">Ver os ${linhas.length} temas</a></div><div class="rola-caixa"><ul class="grade rola" data-rola="Achados para o seu dia">${amostra.map(g=>card(g.lista[0],'h3')).join('')}</ul></div></section>`:'';
  const destaque=require('./mercado-livre').capaML(todos);
  const capaAtiva=(destaque ? capa.replace(/<section class="colecao wrap"[\s\S]*?<\/section>/,()=>destaque) : capa).replace('</section>',()=>'</section>'+require('./semana').faixa(todos));
  const inicioLoja = require('./inicio');
  const principal = require('./vitrine10').capa(todos);
  const ambiente = principal ? capaAtiva.replace(/<h1(\b[^>]*)>([\s\S]*?)<\/h1>/g,'<h2$1>$2</h2>') : capaAtiva;
  return principal+inicioLoja.comparador(todos)+require('./instagram').atalhos(todos)+require('./mercado-livre').guiaDeEscolha(todos)+'<!-- colecoes -->'+ambiente+vitrine+t.slice(inicio,fim)+atalhos+prateleira+t.slice(fim).replaceAll('Novos na vitrine','Outros achados');
}
function colecao({TODOS,pagina,cartao,ATUALIZADO,ldMigalhas}){
  const itens=selecao(TODOS), arq='selecao/index.html';
  const topo=modelo.colecao.replace('200 opções',itens.length+' opções')
    .replace(/<button type="button" data-valor="(perfumes|ferramentas|roupas|infantil)"[^>]*>[^<]+<\/button>/g,
      (b,dep)=>itens.some(p=>p.dep===dep)?b:'');
  const cards=itens.map(p=>cartao('../',p,{h:'h2',extra:' data-id="'+p.id+'"'}));
  pagina({arq,r:'../',og:'img/banner/v8.webp',mudou:ATUALIZADO,titulo:'Novidades da Encaixe | Perfumes, ferramentas, roupas e brinquedos',
    desc:'Descubra as novidades em perfumes, ferramentas, roupas e brinquedos. Confira as opções de cada categoria.',
    ld:[ldMigalhas([['Novidades','selecao/']])],
    corpo:topo+'<ul class="grade" id="chegadas">'+cards.join('\n')+'</ul></section>'});
}
module.exports={destinos,preparar,intercalar,menu,rodape,catalogo,inicio,colecao};
