/* Pré-cadastro editorial. Nenhuma referência pública vira um destino de compra.
   O fluxo de aprovação e as evidências pertencem à Central, na memória da aba. */
const LOTE_SHOPEE = (() => {
  'use strict';
  const origem = p => 'https://shopee.com.br/product/' + p.vendedorId + '/' + p.id;
  const normal = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const numero = v => typeof v==='string' && /^[1-9][0-9]{1,18}$/.test(v);
  let itens, revisao;
  function conferir(rows, deps, tamanho=100) {
    const ids=new Set(), nomes=new Set();
    if(!Array.isArray(rows)||rows.length!==tamanho) throw Error('Lote incompleto.');
    for(const r of rows){
      if(!numero(r?.id)||!numero(r.vendedorId)||ids.has(r.id)||!deps.has(r.dep)||
        ![1,2].includes(r.prioridade)||!Array.isArray(r.bom)||!Array.isArray(r.confira)||
        ![r.nome,r.resumo,r.texto,...r.bom,...r.confira].every(s=>typeof s==='string'&&s.trim())||
        nomes.has(normal(r.nome))||'shopee' in r||'link' in r||'ativo' in r)
        throw Error('Referência inconsistente no lote. Revise a lista antes de continuar.');
      ids.add(r.id); nomes.add(normal(r.nome));
    }
    return rows;
  }
  // Reutiliza as fichas comuns aos dois lotes pelo par vendedor e item.
  function sincronizar(base, grupo, deps) {
    conferir(base,deps);
    const anteriores=new Map(base.map(p=>[p.id,p]));
    if(!Array.isArray(grupo)) throw Error('Seleção ausente.');
    const selecao=grupo.map(p=>{
      const anterior=anteriores.get(p?.id);
      if(!anterior) return p;
      if(p.vendedorId!==anterior.vendedorId || Object.keys(p).length!==2)
        throw Error('Referência de vendedor ou item divergente.');
      return anterior;
    });
    conferir(selecao,deps,40);
    const todas=[...base,...selecao.filter(p=>!anteriores.has(p.id))];
    return {todas:conferir(todas,deps,128),selecao};
  }
  function rascunho(oferta) {
    if(!oferta || oferta.vincular || !oferta.selecionado) return;
    const p=itens?.find(x=>x.id===oferta.id && x.vendedorId===oferta.vendedorId && x.nome===oferta.nome);
    if(!p)return;
    const {nome,dep,resumo,texto,bom,confira}=p;
    return {nome,dep,resumo,texto,bom:[...bom],confira:[...confira]};
  }
  const exportar=(nome, tipo, conteudo)=>{
    const a=document.createElement('a'), url=URL.createObjectURL(new Blob([conteudo],{type:tipo}));
    a.download=nome; a.href=url; a.click(); setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  function tela({h,loja,hoje,botao,copiar,lote}) {
    const raiz=h('section',{class:'sp-lote'});
    const deps=new Map(loja.departamentos.map(d=>[d.id,d.nome]));
    const aviso=h('p',{class:'p-dica',role:'status'},'Carregando referências…');
    raiz.append(h('div',{class:'sp-top'},
      h('div',{},h('span',{},'LOJA ENCAIXE  /  PARCEIROS'),h('h1',{tabindex:'-1'},'Shopee'),
        h('p',{},'Pré-cadastro de produtos para revisão. Apenas ofertas conferidas podem ir para a vitrine.')),
      h('a',{href:'#marketplaces',class:'btn clara'},'Importar na Central')),aviso);
    async function carregar(){
      if(!itens){
        const ler=async nome=>{
          const resposta=await fetch(nome,{cache:'no-cache'});
          if(!resposta.ok)throw Error('Falha na leitura.');
          return resposta.json();
        };
        const [base,grupo]=await Promise.all([ler('shopee-100.json'),ler('shopee-40.json')]);
        const resultado=sincronizar(base,grupo,deps);
        itens=resultado.todas;
        revisao=resultado.selecao;
      }
      const selecionadas=CENTRAL.lote(loja.produtos,hoje());
      const somenteRevisao=lote==='40';
      const dados=(somenteRevisao?revisao:itens).map(p=>{
        const o=selecionadas.get(p.id);
        const equivalente=loja.produtos.find(x=>(x.shopeeItem===p.id&&x.shopeeVendedor===p.vendedorId) ||
          (o?.link && x.shopee===o.link)|| REGRAS.slug(x.nome)===REGRAS.slug(p.nome));
        let estado='Aguardando link';
        if(equivalente) estado=equivalente.shopee && equivalente.shopeeItem===p.id &&
          equivalente.shopeeVendedor===p.vendedorId ? 'Já cadastrada':'Conferir duplicidade';
        else if(o) estado=o.vendedorId!==p.vendedorId?'Conferir vendedor':rascunho(o)?'Preparar ficha':'Revisar na Central';
        return {...p,estado};
      });
      const disponiveis=dados.filter(p=>p.estado==='Preparar ficha').length;
      const cadastradas=dados.filter(p=>p.estado==='Já cadastrada').length;
      aviso.remove();
      const indicador=(n,t)=>h('div',{},h('b',{},String(n)),h('span',{},t));
      const resumo=h('div',{class:'sp-nums'},indicador(dados.length,'Referências'),
        indicador(dados.filter(p=>p.prioridade===1).length,'Prioritárias'),indicador(disponiveis,'Para preparar'),indicador(cadastradas,'Cadastradas'));
      const busca=h('input',{type:'search','aria-label':'Buscar no lote',placeholder:'Produto ou código'});
      const filtro=(t,ops)=>h('select',{'aria-label':t},h('option',{value:''},t),ops.map(([v,n])=>h('option',{value:v},n)));
      const cats=filtro('Categorias',[...deps].filter(([k])=>dados.some(p=>p.dep===k)).sort((a,b)=>a[1].localeCompare(b[1],'pt-BR')));
      const pri=filtro('Prioridade',[['1','P1 · Primeiro lote'],['2','P2 · Complementos']]);
      const estado=filtro('Situação',[...new Set(dados.map(p=>p.estado))].map(e=>[e,e]));
      const lista=h('ol',{class:'sp-lista'}), resultado=h('span',{role:'status'});
      let pagina=0,grupo=[],filtrados=[];
      const volta=botao('Anterior',()=>{pagina--;render()}), avanca=botao('Próximos',()=>{pagina++;render()});
      const copiarGrupo=botao('Copiar origens',()=>copiar(grupo.map(origem).join('\n'),'Endereços de origem copiados. Gere os links no portal de afiliados.'),'escura');
      const csv=botao('Baixar CSV',()=>{
        const campo=x=>'"'+String(x).replace(/"/g,'""')+'"';
        const linhas=filtrados.map(p=>[p.id,p.vendedorId,p.nome,deps.get(p.dep),'P'+p.prioridade,p.estado,origem(p),''].map(campo).join(';'));
        exportar('Encaixe_Shopee_revisao.csv','text/csv;charset=utf-8','\uFEFFid;vendedorId;nome;categoria;prioridade;situacao;origem;linkAfiliado\r\n'+linhas.join('\r\n'));
      });
      const modelo=botao('Modelo para a Central',()=>{
        const ofertas=filtrados.map(({id,vendedorId,nome})=>({id,vendedorId,nome,categoriaId:'',marca:'',modelo:'',quantidade:null,
          segmento:'',fonte:'',data:'',preco:null,comissao:null,link:'',afiliadoConfirmado:false,provaLink:'',
          elegivel:false,permitido:false,autenticidadeConfirmada:false,disponivel:false,imagemAutorizada:false,
          pontos:Object.fromEntries(Object.keys(GLOBAL_HUNTER.PESOS).map(k=>[k,null])),
          evidencias:Object.fromEntries(Object.keys(GLOBAL_HUNTER.PESOS).map(k=>[k,'']))}));
        exportar('Encaixe_Shopee_modelo.json','application/json',JSON.stringify({categorias:[],ofertas},null,2));
      });
      const guia=h('details',{class:'sp-ajuda'},h('summary',{},'Como passar da revisão para a vitrine'),
        h('ol',{},
          h('li',{},'Copie as origens em grupos de cinco. Gere os links personalizados na ',h('a',{href:'https://affiliate.shopee.com.br/',target:'_blank',rel:'noopener noreferrer'},'Shopee Afiliados'),'. Confira a conta, o produto, a quantidade e a variante.'),
          h('li',{},'Use o CSV para conferência. Para importar, preencha o modelo JSON com dados autorizados conforme o ',h('a',{href:'../tools/site/HUNTER.md',target:'_blank',rel:'noopener'},'guia de ofertas'),'. Mantenha o código do item em id, o do vendedor em vendedorId e o título da ficha.'),
          h('li',{},'Importe o JSON na Central e retorne à aba Shopee. Revise as fichas liberadas, inclua imagens autorizadas e confira os dados antes de publicar. A análise é descartada quando você recarrega a página.')),
        h('p',{class:'p-dica'},'Os endereços de origem não geram comissão para a loja. Nenhuma referência é ativada pela exportação. Não inclua senhas, dados bancários ou fiscais.'),
        h('div',{class:'p-linha'},modelo));
      const limpar=botao('Limpar filtros',()=>{for(const e of [busca,cats,pri,estado])e.value='';pagina=0;render()});
      function render(){
        const termo=normal(busca.value.trim());
        filtrados=dados.filter(p=>(!cats.value||cats.value===p.dep)&&(!pri.value||pri.value===String(p.prioridade))&&
          (!estado.value||p.estado===estado.value)&&normal(p.nome+' '+p.id+' '+p.vendedorId).includes(termo));
        const inicio=pagina*5;grupo=filtrados.slice(inicio,inicio+5);
        resultado.textContent=grupo.length?(inicio+1)+'–'+(inicio+grupo.length)+' de '+filtrados.length:'Nenhuma referência';
        volta.disabled=!pagina;avanca.disabled=inicio+5>=filtrados.length;
        csv.disabled=modelo.disabled=copiarGrupo.disabled=!grupo.length;
        copiarGrupo.textContent=grupo.length===1?'Copiar 1 origem':'Copiar '+grupo.length+' origens';
        csv.textContent='CSV com '+filtrados.length;
        lista.start=inicio+1;
        lista.replaceChildren(...grupo.map(p=>{
          const preparo=p.estado==='Preparar ficha';
          return h('li',{},h('div',{class:'sp-card'},
            h('div',{},h('small',{},deps.get(p.dep)+'  ·  P'+p.prioridade),h('h2',{},p.nome),
              h('p',{},p.resumo)),
            h('div',{class:'sp-direita'},h('b',{class:preparo?'sp-ok':''},p.estado),
            preparo?h('a',{href:'#preparar/'+p.id,class:'btn escura peq'},'Preparar ficha'):
              botao('Copiar origem',()=>copiar(origem(p),'Origem copiada para gerar o link no portal.')))),
            h('details',{},h('summary',{},'Detalhes da ficha'),h('p',{},p.texto),
              h('ul',{},[...p.bom,...p.confira].map(s=>h('li',{},s))),
              h('p',{class:'p-dica'},'Item '+p.id+' · Vendedor '+p.vendedorId),
              h('code',{},origem(p))));
        }));
      }
      for(const el of [busca,cats,pri,estado])el.addEventListener(el===busca?'input':'change',()=>{pagina=0;render()});
      const lotes=h('div',{class:'sp-controle'},
        h('strong',{},somenteRevisao?'Lote de 40 produtos':'Todos os pré-cadastros'),
        h('a',{class:'btn peq linha',href:somenteRevisao?'#shopee':'#shopee/40'},
          somenteRevisao?'Ver todos os pré-cadastros':'Ver lote de 40 produtos'));
      raiz.append(lotes,resumo,guia,h('div',{class:'sp-filtros'},busca,cats,pri,estado),
        h('div',{class:'sp-controle'},h('div',{},resultado,volta,avanca),h('div',{},limpar,csv,copiarGrupo)),lista);
      render();
    }
    carregar().catch(()=>{aviso.textContent='Não foi possível exibir o lote. Recarregue a página ou verifique a importação na Central.'});
    return raiz;
  }
  return {tela,rascunho,conferir,sincronizar,origem};
})();
if(typeof module!=='undefined')module.exports=LOTE_SHOPEE;
