// O cadastro de cada produto permanece no painel. As imagens ilustrativas são
// distribuídas em lotes e extraídas somente se a foto ainda não foi substituída.
const fs = require('node:fs');
const path = require('node:path');
const pasta=path.resolve(__dirname,'../../img/produtos');
function preparar(){
  const vistos=new Set();
  for (const arquivo of fs.readdirSync(__dirname).filter(f=>/^descobertas-\d+\.json$/.test(f))){
    const lote=JSON.parse(fs.readFileSync(path.join(__dirname,arquivo),'utf8'));
    for(const [id,valor] of Object.entries(lote)){
      if(!/^[a-z0-9-]+$/.test(id)||vistos.has(id))throw Error('Identificador inválido ou repetido em '+arquivo);
      vistos.add(id);
      const dados=Buffer.from(valor,'base64');
      if (dados.toString('ascii',0,4)!=='RIFF'||dados.toString('ascii',8,12)!=='WEBP'||dados.readUInt32LE(4)+8!==dados.length)throw Error('WebP inválida para '+id);
      const destino=path.join(pasta,id+'-320.webp');
      if(!fs.existsSync(destino))fs.writeFileSync(destino,dados);
    }
  }
}
const temas = require('./temas.json');
function grupos(todos){
  return Object.entries(temas).map(([id,{nome,dica}])=>({id,nome,dica,lista:todos.filter(p=>p.temaEncaixe===id)})).filter(g=>g.lista.length);
}
function publicar(){
  const {pagina,cartao,esc,ldLista,ldMigalhas,ogDe,foto}=require('./base');
  const {TODOS,ATUALIZADO}=require('./dados');
  const linhas=grupos(TODOS);
  // Uma nova geração pode reutilizar a pasta de uma vitrine anterior.
  // Remova apenas as páginas dos temas cadastrados que ficaram sem produtos.
  const ativos=new Set(linhas.map(g=>g.id));
  const destino=path.resolve(__dirname,'../../descobertas');
  for(const id of Object.keys(temas)){
    if(!ativos.has(id)&&/^[a-z0-9-]+$/.test(id))
      fs.rmSync(path.join(destino,id+'.html'),{force:true});
  }
  if(!linhas.length)fs.rmSync(path.join(destino,'index.html'),{force:true});
  if(!linhas.length)return;
  const total=linhas.reduce((s,g)=>s+g.lista.length,0);
  const links=linhas.map(({id,nome,lista})=>`<a href="${id}.html">${foto('../',lista[0].id,'128px',{alt:''})}<strong>${esc(nome)}</strong><span>${lista.length} opções →</span></a>`);
  const desc='Explore '+total+' sugestões para casa, lazer, tecnologia e rotina. Escolha um tema para ver os produtos e os detalhes que vale comparar.';
  pagina({arq:'descobertas/index.html',r:'../',titulo:'Descobertas por tema | Loja Encaixe',desc,og:'og/inicio.jpg',mudou:ATUALIZADO,
    ld:[ldMigalhas([['Descobertas','descobertas/']])],
    corpo:`<section class="wrap sec"><div class="cab"><div><h1>O que você quer fazer hoje?</h1><p>${desc}</p></div></div><nav class="mapa-temas" aria-label="Escolha um tema">${links.join('')}</nav></section>`});
  for(const [i,g] of linhas.entries()){
    const url='descobertas/'+g.id+'.html', titulo=g.nome+' | Descobertas da Encaixe';
    const desc=g.dica+' Compare '+g.lista.slice(0,2).map(p=>p.nome.toLocaleLowerCase('pt-BR')).join(', ')+' e outras opções.';
    const prox=linhas[(i+1)%linhas.length];
    pagina({arq:url,r:'../',titulo,desc,og:ogDe('produto-'+g.lista[0].id),mudou:ATUALIZADO,
      ld:[ldMigalhas([['Descobertas','descobertas/'],[g.nome,url]]),ldLista(g.nome,desc,url,g.lista)],
      corpo:`<section class="wrap sec"><a class="seta" href="./">← Todos os temas</a><div class="cab"><div><h1>${esc(g.nome)}</h1><p>${esc(g.dica)}</p></div></div><ul class="grade">${g.lista.map(p=>cartao('../',p,{h:'h2'})).join('')}</ul><div class="cab"><a class="seta" href="${prox.id}.html">Continuar em ${esc(prox.nome)} →</a></div></section>`});
  }
}
module.exports={preparar,publicar,grupos};
