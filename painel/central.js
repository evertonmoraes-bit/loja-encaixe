/* Importação local e volátil. Não enviar métricas ao GitHub nem persistir a fonte no aparelho. */
const CENTRAL = (() => {
  'use strict';
  const nomes = {amazon:'Amazon',ml:'Mercado Livre',shopee:'Shopee'};
  const formato = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const valor = n=> n == null ? '—' : formato.format(n);
  const qtd = n=> n == null ? '—' : n.toLocaleString('pt-BR',{maximumFractionDigits:2});
  const data = d=> d ? d.split('-').reverse().join('/') : '—';
  const estado = v=> v==null?'—':typeof v==='boolean'?(v?'Disponível':'Indisponível'):v==='invalido'?'Inválido':v==='valido'?'Válido':v;
  const taxa = v=>v==null?'—':qtd(v)+'%';
  const descrever = (k,v)=>k==='preco'?valor(v):k==='taxa'?taxa(v):estado(v);
  const campos = {preco:'Preço',taxa:'Taxa',disponivel:'Disponibilidade',link:'Link'};
  let fonte = {}, canal = 'amazon';
  function resumirDiario(lista, hoje){
    const dias=new Set(), vistos=new Set(), totais={};
    for(const r of lista){
      if (!r || typeof r.dia!=='string'|| !/^\d{4}-\d{2}-\d{2}$/.test(r.dia) || !Number.isFinite(Date.parse(r.dia)) ||
          new Date(r.dia).toISOString().slice(0,10)!==r.dia || r.dia>hoje ||
          !['visita','amazon','mercadolivre','shopee'].includes(r.evento) ||
          !Number.isSafeInteger(r.total) || r.total<0 || vistos.has(r.dia+r.evento))
        throw Error('Revise o diário. Use uma contagem por dia e evento, somando os canais de origem.');
      dias.add(r.dia);vistos.add(r.dia+r.evento);
      totais[r.evento]=(totais[r.evento]||0)+r.total;
      if(!Number.isSafeInteger(totais[r.evento]))throw Error('Contagem fora do limite numérico.');
    }
    const datas=[...dias].sort();
    return {datas,totais};
  }
  function analisar(produtos, origem, hoje) {
    if(!origem || typeof origem!=='object'||Array.isArray(origem)||!Object.keys(origem).length||
       Object.keys(origem).some(k=>!['registros','categorias','ofertas','diario'].includes(k)||!Array.isArray(origem[k])))
      throw Error('Use um arquivo JSON com listas de registros, categorias, ofertas ou diário (diario).');
    return {
      hunter:GLOBAL_HUNTER.analisar(produtos,origem.ofertas||[],origem.categorias||[],hoje),
      indicadores:INDICADORES.resumir(produtos,origem.registros||[],hoje),
      diario:resumirDiario(origem.diario||[],hoje)
    };
  }
  function candidato(id,produtos,hoje){
    if (!fonte.ofertas) return null;
    const o=analisar(produtos,fonte,hoje).hunter.ranking.find(o=>o.id===id&&(o.selecionado||o.vincular));
    return o && {...o,vendedorId:fonte.ofertas.find(x=>x.id===id)?.vendedorId};
  }
  function lote(produtos,hoje){
    if (!fonte.ofertas?.length) return new Map();
    const vendedores=new Map(fonte.ofertas.map(x=>[x.id,x.vendedorId]));
    const resultado=new Map();
    for(const o of analisar(produtos,fonte,hoje).hunter.ranking){
      if(!resultado.has(o.id)||o.selecionado)resultado.set(o.id,{...o,vendedorId:vendedores.get(o.id)});
    }
    return resultado;
  }
  function tela({h,loja,hoje,botao}) {
    const raiz=h('div',{class:'central'}), aviso=h('p',{role:'status',class:'mc-aviso'});
    const conteudo=h('div',{}), titulo=t=>h('h2',{},t), nota=t=>h('p',{class:'mc-nota'},t);
    const categorias=new Map([...loja.departamentos,...loja.comodos].map(c=>[c.id,c.nome]));
    const ativos=loja.produtos.filter(p=>p.ativo!==false);
    function tabela(colunas, linhas, linha, vazio='Sem observações no período.'){
      if(!linhas.length) return nota(vazio);
      const corpo=h('tbody'), mais=botao('Mostrar mais',adicionar);
      let atual=0;
      function adicionar(){
        for (const r of linhas.slice(atual,atual+15)) corpo.append(h('tr',{},linha(r).map(x=>h('td',{},x??'—'))));
        atual+=15;mais.hidden=atual>=linhas.length;
      }
      adicionar();
      return h('div',{class:'mc-lista'},h('div',{class:'mc-rolar',tabindex:0},
        h('table',{},h('thead',{},h('tr',{},colunas.map(t=>h('th',{scope:'col'},t)))),corpo)),mais);
    }
    const caixa=(nome,...filhos)=>h('details',{class:'mc-caixa'},h('summary',{},nome),...filhos);
    const metrica=(k,v)=>h('div',{},h('dt',{},k),h('dd',{},v));
    const escolha=h('input',{type:'file',accept:'.json,application/json',class:'so-leitor',id:'mc-fonte'});
    escolha.addEventListener('change',async()=>{
      const arquivo=escolha.files[0];if(!arquivo)return;
      try{
        const recebido=JSON.parse((await arquivo.text()).replace(/^\uFEFF/,''));
        const parcial=analisar(loja.produtos,recebido,hoje());
        render(parcial);fonte=recebido;
        aviso.textContent='Arquivo analisado neste navegador. A nova importação substitui a anterior.';
      }catch(e){aviso.textContent=e instanceof SyntaxError?'JSON inválido. A importação anterior foi mantida.':e.message}
      escolha.value='';
    });
    function render({hunter,indicadores:r,diario}){
      const cards=Object.entries(nomes).map(([id,nome])=>{
        const c=r[id];
        return h('section',{'data-canal':id,class:'mc-canal'},h('h3',{},nome),
          h('strong',{},qtd(c.produtos)),h('span',{},' fichas ativas'),
          h('p',{},qtd(c.diretos)+' individuais · '+qtd(c.buscas)+' buscas'),
          h('dl',{},metrica('Cliques atribuídos',qtd(c.cliques)),metrica('Conversões confirmadas',qtd(c.conversoes)),
            metrica('Comissão confirmada',valor(c.confirmada)),metrica('Comissão pendente',valor(c.pendente)),
            metrica('Comissão estimada',valor(c.estimada)),
            metrica('Indisponíveis',qtd(c.ofertas.some(o=>o.disponivel!=null)?c.indisponiveis.length:null)),
            metrica('Links inválidos',qtd(c.ofertas.some(o=>o.link!=null)?c.invalidos.length:null))),
          h('small',{},c.registros?qtd(c.registros)+' registros diários':'Sem relatório por produto'));
      });
      const cobertura=new Map();
      for(const p of ativos){
        const nome=p.categoria||categorias.get(p.dep||p.comodo)||'Sem categoria';
        if(!cobertura.has(nome))cobertura.set(nome,{nome,n:0,a:0,m:0,s:0,b:0});
        const l=cobertura.get(nome);l.n++;
        if(p.asin)l.a++;if(p.ml)l.m++;if(p.shopee)l.s++;
        if(!p.asin&&!p.ml&&!p.shopee)l.b++;
      }
      const lacunas=[...cobertura.values()].sort((a,b)=>b.b-a.b||a.nome.localeCompare(b.nome,'pt-BR'));
      const lista=h('div',{}), abas=h('div',{class:'mc-abas',role:'group','aria-label':'Desempenho por marketplace'});
      function detalhar(id){
        canal=id;
        for(const b of abas.children)b.setAttribute('aria-pressed',String(b.dataset.id===id));
        const c=r[id], ultima=(o,k)=>[descrever(k,o[k]),o.datas[k]&&h('small',{},data(o.datas[k]))];
        lista.replaceChildren(
          nota(c.registros?'Registros com cliques, conversões, comissões confirmadas, pendentes e estimadas, respectivamente — '+['cliques','conversoes','confirmada','pendente','estimada'].map(k=>qtd(c.cobertura[k])).join(' / ')+'.':'Importe o relatório de '+nomes[id]+' para consultar medições.'),
          caixa('Produtos por cliques e conversões',tabela(['Produto','Cliques','Conversões','Confirmada','Pendente'],c.destaques,o=>[o.nome,qtd(o.cliques),qtd(o.conversoes),valor(o.confirmada),valor(o.pendente)])),
          caixa('Categorias por comissão confirmada',nota('Receita de afiliado antes dos custos.'),tabela(['Categoria','Confirmada'],c.categorias,o=>[categorias.get(o.id)||o.id,valor(o.confirmada)])),
          caixa('Preços, taxas, disponibilidade e links',nota('Última observação de cada campo. A data indica quando o parceiro forneceu o dado.'),
            tabela(['Produto','Preço','Taxa','Situação','Link'],c.ofertas,o=>[o.nome,...Object.keys(campos).map(k=>ultima(o,k))])),
          caixa('Produtos indisponíveis e links inválidos',tabela(['Produto','Situação','Link'],c.ofertas.filter(o=>o.disponivel===false||o.link==='invalido'),o=>[o.nome,ultima(o,'disponivel'),ultima(o,'link')],'Sem alertas documentados.')),
          caixa('Alterações de ofertas',tabela(['Produto','Campo','Antes','Depois','Data'],c.alteracoes,o=>[o.nome,campos[o.campo],descrever(o.campo,o.antes),descrever(o.campo,o.depois),data(o.data)])),
          caixa('Crescimento de cliques',tabela(['Produto','7 dias anteriores','Últimos 7 dias','Variação'],c.crescimento,o=>[o.nome,qtd(o.anterior),qtd(o.atual),taxa(o.variacao)],'Sem altas documentadas em duas semanas completas.')));
      }
      for(const [id,nome] of Object.entries(nomes))abas.append(h('button',{'data-id':id,type:'button',onclick:()=>detalhar(id)},nome));
      detalhar(canal);
      const ag=diario.totais;
      const cliques=diario.datas.length?h('section',{class:'mc-diario'},h('h3',{},'Eventos do site · '+data(diario.datas[0])+' a '+data(diario.datas.at(-1))),
        h('dl',{},metrica('Visitas',qtd(ag.visita)),metrica('Saídas Amazon',qtd(ag.amazon)),metrica('Saídas Mercado Livre',qtd(ag.mercadolivre)),metrica('Saídas Shopee',qtd(ag.shopee))),
        nota('Contagens agregadas do site. Podem incluir vitrines e buscas. Não se somam aos cliques atribuídos por produto.')):null;
      const resumo=h('section',{class:'mc-topo'},h('strong',{},qtd(ativos.length)+' fichas ativas'),
        h('span',{},qtd(ativos.filter(p=>p.asin||p.ml||p.shopee).length)+' com destino individual'),
        h('span',{},qtd(loja.produtos.length-ativos.length)+' inativas'));
      const ranking=tabela(['Produto','Categoria','Linha','Preço / taxa','Nota editorial','Revisão'],hunter.ranking,o=>[
        [o.nome,h('small',{},[o.marca,o.modelo].filter(Boolean).join(' · ')),h('small',{},o.marcaDetectada===false?'Marca sem menção na base ativa':'')],
        o.categoria,o.segmento,[valor(o.preco),h('small',{},taxa(o.comissao)),o.diferencaPreco!=null&&h('small',{},taxa(o.diferencaPreco)+' vs. referência')],
        [o.nota==null?'—':o.nota+'/100',h('details',{},h('summary',{},'Critérios'),Object.entries(GLOBAL_HUNTER.PESOS).map(([k,v])=>h('small',{},k+' '+qtd(o.pontos[k])+'/'+v)))],
        o.vincular?[h('small',{},'Ficha existente · '+o.vincular),h('a',{href:'#preparar/'+o.id},'Revisar vínculo')]:o.selecionado?[h('small',{},'Lote '+o.lote),h('a',{href:'#preparar/'+o.id},'Preparar ficha')]:o.motivos.join(' ')
      ],'Nenhuma oferta importada. A seleção depende de fonte autorizada, oito critérios documentados, nota acima de 80 e comprovação do link na conta.');
      const arvores=linhas=>tabela(['Categoria Shopee','Elegibilidade','Fichas','Candidatas','Selecionadas'],linhas,c=>[
        c.caminho,!c.verificada||c.elegivel==null?'A confirmar':c.elegivel?'Sim':'Não',qtd(c.presentes),qtd(c.candidatos),qtd(c.selecionados)
      ],'Nenhuma categoria confirmada nesta consulta.');
      conteudo.replaceChildren(...[
        resumo,h('div',{class:'mc-cards'},cards),
        nota('— indica dado indisponível. As fichas podem aparecer em mais de um canal. Os totais incluem apenas medições importadas e podem ter cobertura parcial.'),
        r.inicio&&nota('Relatórios de '+data(r.inicio)+' a '+data(r.fim)+'.'),
        (r.ignorados||r.conflitos||r.repetidos)?nota('Linhas ignoradas — '+r.ignorados+' · Dias em conflito — '+r.conflitos+' · Repetições — '+r.repetidos):null,
        cliques, titulo('Desempenho por parceiro'),abas,lista,
        titulo('Oportunidades de expansão'),nota('Categorias da loja em ordem de buscas sem destino individual. A cobertura não indica demanda.'),
        tabela(['Categoria','Fichas','Amazon direta','Mercado Livre','Shopee','Só busca'],lacunas,l=>[l.nome,l.n,l.a,l.m,l.s,l.b]),
        titulo('Encaixe Global Hunter'),nota('Shopee Brasil · As notas são avaliações comerciais. Produtos sem prova de elegibilidade, autenticidade ou atribuição ficam em revisão.'),
        !hunter.categorias.length?nota('Árvore oficial indisponível. Importe as categorias e seus vínculos locais.'):[
          caixa('Árvore importada · '+hunter.categorias.length,arvores(hunter.categorias)),
          caixa('Categorias elegíveis ausentes · '+hunter.lacunas.length,arvores(hunter.lacunas))],
        h('h3',{},'Ranking de potencial comercial'),
        hunter.ranking.length?nota(hunter.loteInicial.length+' no lote inicial · '+hunter.expansao.length+' para expansão · '+hunter.ranking.filter(o=>o.vincular).length+' vínculos para revisar · '+hunter.ranking.filter(o=>o.duplicadoDe).length+' possíveis duplicidades.'):null,
        ranking
      ].flat().filter(Boolean));
    }
    raiz.append(h('div',{class:'mc-cab'},h('div',{},h('span',{},'Encaixe 10.0'),h('h1',{tabindex:-1},'Central de marketplaces')),
      h('div',{class:'mc-acoes'},h('label',{class:'btn escura',for:'mc-fonte'},escolha,'Importar JSON'),
        botao('Limpar',()=>{fonte={};render(analisar(loja.produtos,{registros:[]},hoje()));aviso.textContent='Relatório removido da memória.'}))),
      nota('Os arquivos ficam na memória desta aba. Fechar ou recarregar a página apaga a análise. Nenhuma importação publica produtos.'),
      caixa('Como preparar os arquivos',nota('Use dados autorizados em listas JSON. Inclua o período completo em cada importação e exclua chaves, informações pessoais e dados de pedidos.'),
        h('a',{href:'../tools/site/HUNTER.md',target:'_blank',rel:'noopener'},'Modelo de ofertas e categorias'), ' · ',
        h('a',{href:'../tools/site/INDICADORES.md',target:'_blank',rel:'noopener'},'Modelo de indicadores')),
      aviso,conteudo);
    try {render(analisar(loja.produtos,Object.keys(fonte).length?fonte:{registros:[]},hoje()))}
    catch(e){aviso.textContent=e.message}
    return raiz;
  }
  return {tela,candidato,lote};
})();
