/* Simulação da página inicial. As entradas vêm apenas do visitante e vivem nesta aba. */
(() => {
  'use strict';
  const app = document.querySelector('.ini-ferramenta');
  if (!app) return;

  const el = (seletor, pai=app) => pai.querySelector(seletor);
  const todos = (seletor, pai=app) => [...pai.querySelectorAll(seletor)];
  const moeda = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const reais = n => moeda.format(n / 100);
  const notaBR = n => (n / 100).toLocaleString('pt-BR');
  const regras = {
    todos:'Escolha o mesmo modelo nas duas lojas. Os dados digitados ficam só nesta página.',
    ate:'Modelos com pelo menos um total de até 100 reais, incluindo frete e desconto informados.',
    nota:'Ordem pela maior nota de produto que você informou em cada modelo. As notas vão de 1 a 5.',
    custo:'Para o mesmo modelo, uma oferta precisa custar menos e ter nota igual ou maior, ou ter o mesmo total e nota maior. Informe os dois preços e as duas notas.'
  };
  const filtros=todos('[data-modo]');
  const painel=el('.ini-painel'), vazio=el('.ini-vazio'), opcoes=el('.ini-opcoes'), seletor=el('.ini-seletor select');
  const produtos=todos('[data-dupla]').map((ficha,i)=>({
    ficha, id:ficha.dataset.dupla, botao:opcoes.children[i], nome:el('h3 a',ficha).textContent.trim(),
    campos:todos('[data-parceiro]',ficha).map(grupo=>({
      grupo, nome:el('legend',grupo).textContent,
      entradas:Object.fromEntries(todos('input',grupo).map(x=>[x.dataset.dado,x]))
    }))
  }));
  let modo='todos', atual=produtos[0];

  // Valores monetários em centavos e notas em centésimos de ponto.
  function ler(s, nota) {
    if(!nota) {
      s=s.replace(/^R\$\s*/i,'');
      if(/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s=s.replaceAll('.','');
    }
    if(!/^(?:\d{1,9}([.,]\d{1,2})?|[.,]\d{1,2})$/.test(s)) return null;
    const [unidades,cent='']=s.split(/[.,]/);
    const n=Number(unidades)*100+Number(cent.padEnd(2,'0'));
    return nota && (n<100 || n>500) ? null : n;
  }
  function calcular(o) {
    const valores={}, erros=[];
    function erro(campo,msg) {
      o.entradas[campo].setAttribute('aria-invalid','true');
      erros.push(msg);
    }
    for(const [k,input] of Object.entries(o.entradas)) {
      input.removeAttribute('aria-invalid');
      const s=input.value.trim();
      if(!s) {
        valores[k]=k==='preco'||k==='nota'?null:0;
        continue;
      }
      valores[k]=ler(s,k==='nota');
      if(k==='nota' && valores[k]===null) erro(k,'Use uma nota de 1 a 5.');
      else if(valores[k]===null || k==='preco'&& !valores[k]) erro(k,'Confira o valor em reais.');
    }
    const {preco,frete,desconto,nota}=valores;
    if(preco!==null && frete!==null && desconto>preco+frete)
      erro('desconto','O desconto supera o preço com frete.');
    o.total=preco && !['preco','frete','desconto'].some(k=>o.entradas[k].hasAttribute('aria-invalid'))
      ? preco+frete-desconto : null;
    o.nota=nota;
    const aviso=el('.ini-erro',o.grupo);
    aviso.hidden=!erros.length;
    aviso.textContent=[...new Set(erros)].join(' ');
    el('output',o.grupo).textContent=o.total===null?'—':reais(o.total);
  }
  function atualizar(p) {
    p.campos.forEach(calcular);
    const [a,b]=p.campos;
    const totais=p.campos.filter(o=>o.total!==null).sort((x,y)=>x.total-y.total);
    const notas=p.campos.filter(o=>o.nota!==null).sort((x,y)=>y.nota-x.nota);
    const [menor,outro]=totais;
    p.menor=menor;
    p.melhor=notas[0];
    p.vantagem=null;
    if(totais.length===2 && notas.length===2) {
      p.vantagem=p.campos.find(o=>{
        const rival=o===a?b:a;
        return o.total<rival.total && o.nota>=rival.nota || o.total===rival.total && o.nota>rival.nota;
      });
    }
    const resultado=el('.ini-resultado',p.ficha);
    let texto='Informe os dois preços para comparar os totais.';
    if(outro) {
      const d=outro.total-menor.total;
      texto=d ? 'Na oferta '+(menor===a?'do Mercado Livre':'da Amazon')+', você paga '+reais(d)+' a menos com os valores informados.' : 'As duas ofertas têm o mesmo total.';
      if(notas.length===2) texto+=a.nota===b.nota?' As notas são iguais.':' A maior nota informada é de '+notaBR(p.melhor.nota)+' ('+p.melhor.nome+').';
    } else if(menor) texto='Falta um preço válido '+(menor===a?'na Amazon':'no Mercado Livre')+' para comparar.';
    resultado.textContent=texto;
    resultado.classList.toggle('calculado',!!outro);
  }
  function combina(p) {
    if(modo==='ate') return p.menor?.total<=10000;
    if(modo==='nota') return !!p.melhor;
    if(modo==='custo') return !!p.vantagem;
    return true;
  }
  function resumo(p) {
    if(modo==='nota') return notaBR(p.melhor.nota)+' de 5 · '+p.melhor.nome;
    if(modo==='custo') return p.vantagem.nome+' · '+reais(p.vantagem.total);
    return p.menor ? p.menor.nome+' · '+reais(p.menor.total) : '';
  }
  function mostrar(primeiro=false) {
    const lista=produtos.filter(combina);
    if(modo==='nota') lista.sort((a,b)=>b.melhor.nota-a.melhor.nota);
    if(modo==='ate') lista.sort((a,b)=>a.menor.total-b.menor.total);
    if(lista.length && (primeiro || !lista.includes(atual))) atual=lista[0];
    filtros.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.modo===modo)));
    el('.ini-regra').textContent=regras[modo];
    el('.ini-contagem').textContent=lista.length+' de '+produtos.length+' modelos';
    painel.hidden=!lista.length;
    vazio.hidden=!!lista.length;
    if(!lista.length) {
      el('p',vazio).textContent=modo==='nota'?'Ainda não há notas informadas.':
        modo==='ate'?'Nenhum total informado está nessa faixa.':'Nenhuma oferta atende aos dois critérios com os dados preenchidos.';
      el('button',vazio).textContent=modo==='nota'?'Informar notas':modo==='ate'?'Informar preços':'Revisar preços e notas';
    }
    for(const p of produtos) {
      p.botao.hidden=!lista.includes(p);
      p.botao.setAttribute('aria-pressed',String(p===atual));
      p.ficha.hidden=p!==atual;
      for(const o of p.campos) o.grupo.classList.toggle('selecionada',
        modo==='ate'?o.total!==null && o.total<=10000:
        modo==='nota'?o.nota!==null && o.nota===p.melhor?.nota:
        modo==='custo'?o===p.vantagem:false);
    }
    seletor.replaceChildren();
    for(const p of lista) {
      const detalhe=resumo(p);
      el('small',p.botao).textContent=detalhe;
      seletor.add(new Option(p.nome+(detalhe?' · '+detalhe:''),p.id,false,p===atual));
    }
    // Reordenar apenas se necessário, para não tirar o foco de um botão selecionado.
    const visiveis=todos('button:not([hidden])',opcoes);
    if(lista.some((p,i)=>visiveis[i]!==p.botao)) opcoes.append(...lista.map(p=>p.botao));
  }
  for(const p of produtos) {
    atualizar(p);
    p.botao.onclick=()=>{atual=p;mostrar()};
    function editar() {
      atualizar(p);
      // Nunca esconda o campo em que o visitante está digitando.
      if(!combina(p)) modo='todos';
      mostrar();
    }
    p.ficha.addEventListener('input',editar);
    el('.ini-limpar',p.ficha).onclick=()=>{
      todos('input',p.ficha).forEach(x=>{x.value=''});
      editar();
      p.campos[0].entradas.preco.focus();
    };
  }
  seletor.onchange=()=>{atual=produtos.find(p=>p.id===seletor.value);mostrar()};
  for(const b of filtros) b.onclick=()=>{
    modo=b.dataset.modo;
    mostrar(modo==='nota'||modo==='ate');
  };
  el('button',vazio).onclick=()=>{
    const campo=modo==='nota'?'nota':'preco';
    modo='todos';
    mostrar();
    atual.campos[0].entradas[campo].focus();
  };
  mostrar();
  app.hidden=false;
})();

/* Comparação de modelos. O HTML contém os dados e os links das fichas.
 * As colunas são reorganizadas pelos IDs presentes no cabeçalho. */
(() => {
  const secao = document.getElementById('comparar-fones');
  if(!secao) return;
  const tabela = secao.querySelector('table');
  const linhas = [...tabela.rows].map(tr=>({tr,cels:[...tr.cells].slice(1)}));
  const modelos = linhas[0].cels.map(th=>({id:th.dataset.modelo,nome:th.textContent}));
  const indice = new URLSearchParams(location.search).get('fone');
  let escolhidos = [Math.max(0,modelos.findIndex(m=>m.id===indice))];
  escolhidos.push(escolhidos[0]===0 ? 1 : 0);
  const painel=secao.querySelector('.pl-selecao');
  const modo=secao.querySelector('#pl-diferencas');
  const status=secao.querySelector('#pl-status');
  const guia=secao.querySelector('.pl-escolher');
  function pintar() {
    for (const {tr,cels} of linhas) {
      const itens=escolhidos.map(i=>cels[i]);
      tr.replaceChildren(tr.cells[0], ...itens);
      tr.hidden=modo.checked && tr.parentElement.tagName==='TBODY' && itens.every(t=>t.textContent===itens[0].textContent);
    }
    const n=escolhidos.length;
    tabela.className='pl-n'+n;
    modo.disabled=n===1;
    status.textContent=n===1 ? 'Escolha mais um fone para comparar.' : n+' de '+modelos.length+' modelos';
    const nomes=escolhidos.map(i=>modelos[i].id);
    guia.textContent=nomes.includes('fone-soundcore-p20i') && nomes.includes('anker-soundcore-p30i-azul')
      ? 'Os dois Soundcore chegam a 10 h por carga. Com as recargas do estojo, o P30i chega a 45 h e o P20i a 30 h.'
      : nomes.includes('headset-jbl-quantum-100') && n>1
      ? 'Quer usar o microfone de haste do Quantum 100M2? Confira se o aparelho tem entrada de 3,5 mm para áudio e microfone.'
      : nomes.includes('jbl-tune-530bt') && n>1
      ? 'Se as ponteiras incomodam, o Tune 530BT apoia as almofadas sobre a orelha. Confira se esse formato é confortável para você.' : '';
    guia.hidden=!guia.textContent;
  }
  function selecao(foco) {
    painel.replaceChildren();
    const vagas=Math.min(3,modelos.length,escolhidos.length+1);
    for (let pos=0;pos<vagas;pos++) {
      const atual=escolhidos[pos], slot=document.createElement('div');
      const lista=document.createElement('select');
      lista.setAttribute('aria-label',atual===undefined?'Adicionar fone':'Fone '+(pos+1));
      if(atual===undefined) lista.add(new Option('+ Adicionar fone',''));
      modelos.forEach((m,i)=>{
        if(atual===i || !escolhidos.includes(i)) lista.add(new Option(m.nome,String(i),false,atual===i));
      });
      lista.addEventListener('change',()=>{
        if(lista.value==='') return;
        escolhidos[pos]=Number(lista.value);
        selecao(pos);
        document.dispatchEvent(new Event('encaixe:adicionar-comparacao'));
      });
      slot.append(lista);
      if(atual!==undefined && escolhidos.length>1){
        const tirar=document.createElement('button');
        tirar.type='button';tirar.textContent='×';
        tirar.setAttribute('aria-label','Remover '+modelos[atual].nome);
        tirar.addEventListener('click',()=>{
          escolhidos.splice(pos,1);
          if(escolhidos.length<2) modo.checked=false;
          selecao(Math.min(pos,escolhidos.length-1));
        });
        slot.append(tirar);
      }
      painel.append(slot);
    }
    pintar();
    if(foco!==undefined) painel.children[foco].querySelector('select').focus({preventScroll:true});
  }
  modo.addEventListener('change',pintar);
  selecao();
  secao.querySelector('.pl-seletor').hidden=false;
})();
