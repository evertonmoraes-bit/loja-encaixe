/* Comportamento da loja: busca, filtros, prateleiras, compartilhar.
   Os botões das lojas já vêm prontos em cada página. A lista de produtos vem de catalogo.js (gerado por tools/site/gerar.js) e os IDs de afiliado, de config.js. */
(() => {
  const $ = id => document.getElementById(id), raiz = document.documentElement.dataset.raiz || "";
  const P = typeof CATALOGO === "undefined" ? [] : CATALOGO, lojas = typeof LOJAS === "undefined" ? [] : LOJAS;
  const porId = Object.fromEntries(P.map(p => [p.id, p])), amazon = lojas.find(l => l.id === "amazon");

  const calculadora=$("custo-unidade");
  if(calculadora){
    const reais=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:4});
    calculadora.addEventListener("input",()=>{
      const valor=$("v10-total").value.trim(), quantidade=$("v10-unidades").value.trim();
      const ok=/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/.test(valor);
      const centavos=Math.round(Number(valor.replaceAll(".","").replace(",","."))*100);
      const n=Number(quantidade);
      calculadora.querySelector("output").textContent=!valor||!quantidade?"Informe o total e a quantidade.":
        !ok||!Number.isSafeInteger(centavos)||centavos<=0||!/^\d+$/.test(quantidade)||!Number.isSafeInteger(n)||n<1?
        "Use vírgula nos centavos e uma quantidade inteira positiva.":
        reais.format(centavos/(100*n))+" por unidade";
    });
  }

  const slides = document.querySelectorAll("[data-capa]"), controle = document.querySelector(".v10-setas");
  if (controle && slides.length > 1) {
    let pagina = 0;
    controle.hidden = false;
    controle.querySelectorAll("button").forEach((botao, i) => botao.addEventListener("click", () => {
      slides[pagina].hidden = true;
      pagina = (pagina + (i ? 1 : -1) + slides.length) % slides.length;
      slides[pagina].hidden = false;
      controle.querySelector("span").textContent = [pagina+1,slides.length].map(n=>String(n).padStart(2,"0")).join(" / ");
    }));
  }

  /* ---- informação com prazo (posição na lista, oferta): some sozinha se a página ficar velha ---- */
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  document.querySelectorAll("[data-ate]").forEach(e => { if (hoje > e.dataset.ate) e.remove() });

  // A data da loja segue Brasília mesmo em páginas em cache.
  document.querySelectorAll("[data-dica]").forEach(el=>{el.hidden=el.dataset.dica!==hoje});
  document.querySelectorAll("[data-calendario]").forEach(el=>{
    if(el.dataset.calendario===hoje)el.setAttribute("aria-current","date");
  });

  // O link do perfil abre a seleção na própria página, sem redirecionar o visitante.
  const feed = $("vi-no-instagram");
  if (feed) {
    const origem = new URLSearchParams(location.search).get("utm_source");
    const noPerfil = () => location.hash === "#vi-no-instagram";
    if (noPerfil() || (!location.hash && (/^(ig|instagram)$/i.test(origem) ||
        /^https:\/\/([a-z0-9-]+\.)*instagram\.com(\/|$)/i.test(document.referrer) ||
        /Instagram/i.test(navigator.userAgent)))) feed.open=true;
    // Acesso vindo do perfil social deve encontrar atalhos mesmo em telas pequenas.
    if(feed.open && !location.hash && document.querySelector(".pl-inicio"))
      document.querySelector(".pl-inicio").before(feed.parentElement);
    window.addEventListener("hashchange",()=>{ if (noPerfil()) feed.open=true });
  }

  /* ---- busca ---- */
  const semAcento = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  // Unidades e códigos de modelo precisam coincidir por inteiro.
  const palavras = t => semAcento(t)
    .replace(/\b(\d{1,2})\s*mil(?=\b|btus?\b)/g,(_,n)=>n+"000")
    .replace(/\b(\d{1,2})[. ](?=\d{3}(?:btus?)?\b(?!\s*(?:v|volts?|gb|tb|mb|ml|kg|cm|mm|l)\b))/g,"$1")
    .replace(/(\d)(?=btus?\b)/g,"$1 ")
    .replace(/\b(btus?)\s*\/\s*h\b/g,"$1")
    .replace(/(\d)\s*v(?:olts?)?\b/g,"$1v")
    .replace(/\b(\d+)[,.](\d+)(?=\b|(?:ml|kg|cm|mm|litros?|l|w|watts?)\b)/g,"$1decimal$2")
    .replace(/(\d)\s*litros?\b/g,"$1l")
    .replace(/(\d)\s*mililitros?\b/g,"$1ml")
    .replace(/(\d)\s*(?:quilos?|quilogramas?)\b/g,"$1kg")
    .replace(/(\d)\s*gramas?\b/g,"$1g")
    .replace(/(\d)\s*watts?\b/g,"$1w")
    .replace(/(\d)\s*(gb|tb|mb|ml|kg|cm|mm|l|w|g|mah)\b/g,"$1$2")
    .replace(/\b(iphone|ipad|fit|airpods?)(?=\d)/g,"$1 ")
    .replace(/\b(iphone \d+)(?=pro\b|promax\b)/g,"$1 ")
    .replace(/\b(iphone \d+) e$/g,"$1e")
    .replace(/\bpromax\b/g,"pro max")
    .replace(/\b(galaxy )a (\d+)\b/g,"$1a$2")
    .replace(/\b(sn|nv|stk|pac|ccb) (\d+[a-z0-9]*)\b/g,"$1$2")
    .replace(/\bwi[ -]?fi\b/g,"wifi")
    .replace(/\b(com|sem) fios?\b/g,"$1fio")
    .replace(/\bair[ -]?frye?rs?\b/g,"air fryer")
    .replace(/\bfritadeiras? (?:sem oleo|a ar|de ar)\b/g,"air fryer")
    .replace(/\b(?:televisor(?:es)?|televisao|televisoes)\b/g,"tv")
    .replace(/\bcarregador(?:es)? portat(?:il|eis)\b/g,"power bank")
    .replace(/\bpowerbanks?\b/g,"power bank")
    .replace(/\bfones? (?:de )?ouvidos?\b/g,"fone")
    .split(/[^a-z0-9]+/).filter(Boolean);
  const sinonimos = new Map([
    ["mulher","feminino"],["mulheres","feminino"],["homem","masculino"],["homens","masculino"],
    ["smartphone","celular"],["headphone","fone"],["laptop","notebook"],["pc","computador"],
    ["fragrancia","perfume"],["wireless","semfio"],["litro","l"],["fritadeira","air fryer"],
    ["lencois","lencol"],["paes","pao"],["caes","cao"],["portateis","portatil"],
    ["automovel","carro"],["automoveis","carro"],["refrigerador","geladeira"],["refrigeradores","geladeira"],
    ["verticais","vertical"],["digitais","digital"],["multifuncionais","multifuncional"],
    ["celulares","celular"],["infantis","infantil"],["pinceis","pincel"],["papeis","papel"],["moveis","movel"]
  ]);
  const termoBase = x => {
    if (/\d/.test(x)) return x;
    if (sinonimos.has(x)) return sinonimos.get(x);
    if (/^organizador(as?|es)?$/.test(x)) return "organizador";
    if (/[ai]veis$/.test(x)) return x.slice(0,-3)+"el";
    if (/^(feminin|masculin|economic|intermediari|eletric|hermetic|termic|automatic|giratori|aveludad)[oa]s?$/.test(x)) return x.replace(/[oa]s?$/, "o");
    if (/^(oculos|tenis|lapis|pires|inox|gas|mais|fitness|parabens)$/.test(x)) return x;
    if (/ores$/.test(x) && x.length > 4) return x.slice(0,-2);
    if (/oes$/.test(x)) return x.slice(0,-3)+"ao";
    if (x.length>3) x=x.replace(/s$/, "");
    return sinonimos.get(x) || x;
  };
  let contextoBusca = null;
  const LIGACAO = new Set(["de", "da", "do", "das", "dos", "para", "pra", "com", "e", "o", "a", "os", "as", "em", "no", "na", "nos", "nas"]);
  const termos = texto => palavras(texto).filter(x => !LIGACAO.has(x)).map(termoBase).join(" ").split(" ").filter(Boolean);
  // Categorias complementares. O ID "geladeira" corresponde a organizadores.
  const eletros = new Set([
    "airfryer", "airfryer-philips-walita", "air-fryer-oven-mondial", "mixer-elgin",
    "liquidificador", "liquidificador-oster-1400", "cafeteira-eletrica", "cafeteira-oster-2day",
    "purificador-electrolux", "aspirador-electrolux-stk15", "extratora-wap-spot-cleaner",
    "forno-eletrico", "sanduicheira"
  ]);
  const filtrarCat = (p,cat) => !cat || p.cat === cat ||
    (cat === "Climatização" && /^(ar-condicionado|ventilador)(-|$)/.test(p.id)) ||
    (cat === "Eletrodomésticos" && eletros.has(p.id));
  const categoriasDeBusca = new Map([["climatizacao","Climatização"],["eletrodomestico","Eletrodomésticos"]]);
  // Índice sob demanda. Várias ocorrências em um mesmo anúncio não aumentam sua nota.
  const indice = new Map(), fichas = new Map();
  function indexar() {
    for (const p of P) {
      const nome = termos(p.nome), cat = termos(p.cat || "");
      fichas.set(p, { titulo: palavras(p.nome).join(" "), nome:nome.join(" "), categoria:cat.join(" ") });
      const incluir = (lista, peso) => {
        for (const x of lista) {
          if (!indice.has(x)) indice.set(x,new Map());
          const produtos = indice.get(x);
          if (!produtos.has(p)) produtos.set(p,peso);
        }
      };
      incluir(nome,12);
      incluir(cat,8);
      incluir(termos([p.busca,p.grupo,p.nivel,p.faixa].join(" ")),6);
      incluir(termos(p.palavras || ""),4);
      incluir(termos(p.resumo || ""),1);
    }
    for (const [x,cat] of categoriasDeBusca) {
      indice.set(x,new Map(P.filter(p=>filtrarCat(p,cat)).map(p=>[p,8])));
    }
  }
  // Uma inserção, remoção, troca ou inversão adjacente. Nunca aproximar números.
  function erroSimples(a,b) {
    if (Math.abs(a.length-b.length)>1 || /\d/.test(b)) return false;
    if (a.length>b.length) return erroSimples(b,a);
    let i=0;
    while(i<a.length && a[i]===b[i]) i++;
    if(a.length!==b.length) return a.slice(i)===b.slice(i+1);
    return (a.length>=5 && a.slice(i+1)===b.slice(i+1)) ||
      (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
  }
  function achar(texto) {
    const t = termos(texto);
    if (!t.length || t.length>50) return [];
    if (!fichas.size) indexar();
    const titulo=palavras(texto).join(" "), frase=t.join(" ");
    const modelo = frase.match(/(?:^| )(iphone|ipad) (\d+e?)(?: |$)/);
    const listas=t.map(x=>indice.get(x));
    const faltando=listas.findIndex(m=>!m);
    if (faltando!==-1) {
      const x=t[faltando];
      if (x.length<3 || /\d/.test(x) || listas.lastIndexOf(undefined)!==faltando) return [];
      const candidatos=new Map();
      const juntar = aceitar => {
        for (const [chave,mapa] of indice) if (aceitar(chave)) {
          for (const [p,peso] of mapa) candidatos.set(p, Math.max(peso,candidatos.get(p)||0));
        }
      };
      if (faltando===t.length-1) juntar(chave=>chave.startsWith(x) && !/\d/.test(chave));
      if (!candidatos.size && x.length>=4) juntar(chave=>erroSimples(x,chave));
      listas[faltando]=candidatos;
    }
    // Percorra primeiro a lista mais curta. A ordem original desempata notas iguais.
    listas.sort((a,b)=>a.size-b.size);
    const resultados=[];
    for (const p of listas[0].keys()) {
      if (!listas.every(l=>l.has(p))) continue;
      const f=fichas.get(p);
      if (modelo && !(" "+f.nome+" ").includes(" "+modelo[1]+" "+modelo[2]+" ")) continue;
      const prioridade = f.titulo===titulo ? 5 : f.nome===frase ? 4 : f.categoria===frase ? 3 :
        f.nome.startsWith(frase+" ") ? 2 : (" "+f.nome+" ").includes(" "+frase+" ") ? 1 : 0;
      resultados.push({p, prioridade, nota:listas.reduce((s,l)=>s+l.get(p),0)});
    }
    return resultados.sort((a,b)=>b.prioridade-a.prioridade || b.nota-a.nota).map(x=>x.p);
  }
  const enderecoCatalogo=raiz+"produtos/"+(location.protocol==="file:"?"index.html":"");
  const naAmazon = texto => {
    const a = document.createElement("a");
    // Uma falha no carregamento da configuração não deve abrir uma busca sem atribuição.
    a.href = enderecoCatalogo;
    a.textContent = "Explorar o catálogo da Encaixe";
    if (!texto.trim() || typeof amazon?.url !== "function" || typeof TAG !== "string" || !TAG) return a;
    const link = amazon.url(texto);
    if (!link) return a;
    let destino;
    try { destino = new URL(link) } catch { return a }
    const tags = destino.searchParams.getAll("tag");
    if (destino.origin !== "https://www.amazon.com.br" || tags.length !== 1 || tags[0] !== TAG) return a;
    a.href = destino.href;
    a.target = "_blank";
    a.rel = "noopener sponsored";
    a.textContent = `Procurar “${texto}” na Amazon`;
    return a;
  };
  const campo = $("busca"), caixa = $("sugestoes"), forma = campo && campo.form;
  function sugerir() {
    const texto = campo.value.trim();
    caixa.textContent = "";
    if (texto.length < 2) { fechar(); $("busca-aviso").textContent = ""; return }
    const todos = achar(texto);
    const achados = contextoBusca ? todos.filter(contextoBusca.filtro) : todos;
    // Não ilustrar resultados com fotos de referência. A sugestão de categoria
    // parte das próprias fichas encontradas, inclusive com filtros combinados.
    const prefixo=semAcento(texto);
    const categoria=prefixo.length>=3 && achados.find(p=>p.cat && semAcento(p.cat).startsWith(prefixo))?.cat;
    const sugerirCategoria=categoria && !contextoBusca?.categoria;
    for (const p of achados.slice(0, sugerirCategoria?5:6)) {
      const a = document.createElement("a"), b = document.createElement("b"), m = document.createElement("small");
      a.href = `${raiz}produtos/${p.id}.html`; a.className="busca-ficha";
      b.textContent = p.nome; m.textContent = p.cat;
      a.append(b, m); caixa.append(a);
    }
    if(sugerirCategoria){
      const q=new URLSearchParams(contextoBusca?location.search:"");
      q.delete("busca"); q.set("categoria",categoria);
      const a=document.createElement("a"); a.className="busca-categoria";
      a.href=enderecoCatalogo+"?"+q;
      a.textContent="Explorar a categoria "+categoria;
      caixa.append(a);
    }
    if (achados.length || todos.length) {
      const a = document.createElement("a");
      a.className = "todos";
      const q = achados.length && contextoBusca ? new URLSearchParams(location.search) : new URLSearchParams();
      q.set("busca", texto); a.href = enderecoCatalogo+"?"+q;
      const n = achados.length || todos.length;
      a.textContent = "Ver "+n+(n===1?" resultado":" resultados")+(!achados.length?" no catálogo inteiro":contextoBusca?.ativo?" com os filtros atuais":"");
      caixa.append(a);
    } else {
      const q = document.createElement("p"), a=document.createElement("a");
      q.textContent="Nenhum produto encontrado. Tente menos palavras ou confira a grafia.";
      a.className="todos"; a.href=enderecoCatalogo; a.textContent="Explorar o catálogo";
      caixa.append(q);
      const externa=naAmazon(texto);
      if(externa.target==="_blank"){externa.className="busca-categoria";caixa.append(externa)}
      caixa.append(a);
    }
    $("busca-aviso").textContent = achados.length ? `${achados.length} ${achados.length > 1 ? "produtos encontrados" : "produto encontrado"}` :
      todos.length ? "Há resultados no catálogo inteiro, mas nenhum com os filtros atuais." : "Nenhum produto encontrado";
    caixa.hidden = false;
  }
  const fechar = () => { caixa.hidden = true };
  if (campo) {
    if(location.protocol==="file:")forma.action=enderecoCatalogo;
    const apagar=document.createElement("button");
    apagar.type="button"; apagar.className="apagar-busca"; apagar.setAttribute("aria-label","Limpar busca");
    apagar.textContent="×"; apagar.hidden=true; forma.append(apagar);
    apagar.addEventListener("click",()=>{
      campo.value=""; fechar(); apagar.hidden=true;
      if(contextoBusca) contextoBusca.pesquisar("");
      campo.focus();
    });
    campo.addEventListener("input",()=>{apagar.hidden=!campo.value; sugerir()});
    campo.addEventListener("focus", () => { if (campo.value.trim().length > 1) sugerir() });
    forma.addEventListener("keydown", e => {
      const itens = [...caixa.querySelectorAll("a")], i = itens.indexOf(document.activeElement);
      if (e.key === "Escape" && !caixa.hidden) { e.preventDefault(); fechar(); campo.focus(); fechar() }
      if (caixa.hidden || !itens.length) return;
      if (e.key === "ArrowDown") { e.preventDefault(); itens[Math.min(i + 1, itens.length - 1)].focus() }
      if (e.key === "ArrowUp") { e.preventDefault(); i > 0 ? itens[i - 1].focus() : campo.focus() }
    });
    document.addEventListener("click", e => { if (!forma.contains(e.target)) fechar() });
    forma.addEventListener("focusout", e => { if (e.relatedTarget && !forma.contains(e.relatedTarget)) fechar() });
    forma.addEventListener("submit", e => {
      const texto = campo.value.trim();
      if (contextoBusca) { e.preventDefault(); fechar(); contextoBusca.pesquisar(texto); return }
      if (!texto) { e.preventDefault(); campo.focus(); return }
    });
  }

  /* Lista pessoal. O navegador guarda somente os identificadores do catálogo. */
  const chave = "encaixe-favoritos-v1", icone = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" aria-hidden="true"><path d="M20.4 5.8a5.5 5.5 0 0 0-7.8 0l-.6.7-.6-.7a5.5 5.5 0 1 0-7.8 7.8L12 21l8.4-7.4a5.5 5.5 0 0 0 0-7.8Z"/></svg>';
  const abas = document.querySelector("nav.abas");
  if (abas && P.length) {
    const atalhos = [
      ["Início","",null],
      ["Catálogo","produtos/","M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"],
      ["Novidades","selecao/","M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"],
      ["Ofertas","ofertas/",null],
      ["Favoritos","produtos/?favoritos=1",null]
    ];
    const antigos=[...abas.children];
    abas.replaceChildren(...atalhos.map(([txt,destino,path],i)=>{
      const link=document.createElement("a"), span=document.createElement("span");
      link.href=raiz+destino||"./"; span.textContent=txt;
      if (i===4){link.className="aba-salvos";link.innerHTML=icone;link.append(document.createElement("b"))}
      else if(path)link.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"><path d="'+path+'"/></svg>';
      else link.append(antigos[i].querySelector("svg").cloneNode(true));
      link.append(span);return link;
    }));
  }
  function marcarAba(salvos=false) {
    for (const a of abas?.querySelectorAll("a")||[]) {
      const rota=location.pathname.replace(/index\.html$/,"");
      if(a.pathname===rota && a.classList.contains("aba-salvos")===salvos)a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    }
  }
  marcarAba();
  const lerSalvos = () => {
    try { return new Set(JSON.parse(localStorage.getItem(chave)||"[]").filter(id => Object.hasOwn(porId,id))) }
    catch { return new Set() }
  };
  let favoritos = lerSalvos(), avisoTimer;
  const aviso = document.createElement("div");
  aviso.className="aviso-salvo"; aviso.setAttribute("role","status"); document.body.append(aviso);
  const linksSalvos=document.querySelectorAll(".ir-salvos,.aba-salvos");
  const botoes = new Map();
  function atualizarCoracao(b,id){
    const ativo=favoritos.has(id), acao=ativo ? "Remover dos favoritos" : "Salvar nos favoritos";
    b.setAttribute("aria-pressed",String(ativo));
    b.setAttribute("aria-label",acao+" — "+porId[id].nome); b.title=acao;
  }
  function incluirCoracao(caixa,id){
    if(!Object.hasOwn(porId,id) || !caixa || caixa.querySelector(".salvar-item")) return;
    const b=document.createElement("button");
    b.type="button"; b.className="salvar-item"; b.innerHTML=icone; b.dataset.salvar=id;
    atualizarCoracao(b,id);
    if(!botoes.has(id)) botoes.set(id,[]);
    botoes.get(id).push(b); caixa.append(b);
  }
  function contarFavoritos(){
    const n=favoritos.size;
    for (const salvosLink of linksSalvos) {
      salvosLink.querySelector("b").textContent=n||"";
      salvosLink.setAttribute("aria-label","Meus favoritos ("+n+")");
    }
  }
  if(P.length){
    document.querySelectorAll(".prod").forEach(item=>{
      if(item.closest("#grade") && $("categoria-catalogo"))return;
      const id=item.dataset.id||item.querySelector(".corpo a")?.pathname.split("/").pop().replace(/\.html$/,"");
      incluirCoracao(item,id);
    });
    incluirCoracao(document.querySelector(".ficha .fotona"),location.pathname.split("/").pop().replace(/\.html$/,""));
    contarFavoritos();
  }
  let atualizarLista=()=>{};
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-salvar]");
    if(!b) return;
    const id=b.dataset.salvar, tinha=favoritos.has(id);
    tinha ? favoritos.delete(id) : favoritos.add(id);
    let ok=true;
    try {localStorage.setItem(chave,JSON.stringify([...favoritos]))}catch{ok=false}
    botoes.get(id)?.forEach(btn=>atualizarCoracao(btn,id)); contarFavoritos();
    clearTimeout(avisoTimer);
    aviso.textContent=ok ? (tinha?"Removido dos favoritos":"Salvo nos favoritos deste navegador") : "Armazenamento indisponível. A lista vale só nesta página.";
    avisoTimer=setTimeout(()=>{aviso.textContent=""},2350);
    atualizarLista();
    if(!b.isConnected || b.closest("[hidden]")) (document.querySelector("#grade .prod:not([hidden]) .salvar-item")||$("titulo-grade"))?.focus({preventScroll:true});
  });
  function sincronizar(){
    favoritos=lerSalvos(); contarFavoritos();
    for(const [id,arr] of botoes) for(const b of arr) atualizarCoracao(b,id);
    atualizarLista();
  }
  addEventListener("storage",e=>{if(e.key===chave||e.key===null) sincronizar()});
  addEventListener("pageshow",e=>{if(e.persisted) sincronizar()});
  const maisCats=$("todas-categorias"), abrirCats=$("abrir-categorias");
  if(maisCats?.showModal && abrirCats){
    abrirCats.hidden=false;
    abrirCats.addEventListener("click",()=>maisCats.showModal());
    maisCats.addEventListener("click",e=>{if(e.target===maisCats || e.target.closest("a,button")) maisCats.close()});
  }

  /* Catálogo. Cada combinação pode ser aberta pelo histórico ou por link. */
  const grade=$("grade"), segmento=$("filtro-loja");
  if(grade && segmento && $("categoria-catalogo") && P.length){
    const ordem=grade.dataset.ordem.split(" ").map(id=>porId[id]).filter(Boolean);
    const passo=Number(grade.dataset.passo)||24;
    const linha=$("segmento-catalogo");
    function exibir(lista){
      const anteriores=new Map([...grade.children].map(li=>[li.dataset.id,li]));
      const proximos=lista.map(p=>{
        let li=anteriores.get(p.id);
        if (!li) {
          const molde=document.createElement("template");
          molde.innerHTML=VITRINE.cartao(p,lojas);
          li=molde.content.firstElementChild;
        }
        anteriores.delete(p.id);
        incluirCoracao(li,p.id);
        return li;
      });
      for(const id of anteriores.keys()) botoes.delete(id);
      if (grade.children.length!==proximos.length || proximos.some((el,i)=>grade.children[i]!==el))
        grade.replaceChildren(...proximos);
    }
    const filtros=$("filtros"), limpar=$("limpar-filtros"), titulo=$("titulo-grade"), sub=$("sub-grade");
    const categorias=$("categoria-catalogo"), ordemLista=$("ordem-catalogo"), grupo=$("grupo-catalogo");
    const opcoes=[...new Set(P.map(p=>p.cat))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
    opcoes.forEach(cat=>categorias.add(new Option(cat,cat)));
    const campos={categoria:categorias,ordem:ordemLista,colecao:grupo,segmento:linha};
    const ler=()=>new URLSearchParams(location.search);
    const temML=P.some(p=>p.ml);
    const barra=document.createElement("div"), ativos=document.createElement("div");
    barra.className="barra-catalogo"; ativos.className="ativos-catalogo";
    barra.innerHTML='<button type="button" class="abrir-filtros" aria-expanded="false" aria-controls="filtros"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M6 12h12M9 18h6"/></svg>Filtros</button>';
    const abrir=barra.firstChild, modo=document.createElement("button"), concluir=document.createElement("button");
    modo.type=concluir.type="button"; modo.className="modo-lista"; concluir.className="concluir-filtros";
    filtros.before(barra); filtros.append(concluir); barra.append(filtros,ordemLista.closest("label"),modo); barra.after(ativos);
    const expandir=aberto=>{
      filtros.classList.toggle("expandido",aberto); abrir.setAttribute("aria-expanded",String(aberto));
    };
    abrir.addEventListener("click",()=>expandir(!filtros.classList.contains("expandido")));
    concluir.addEventListener("click",()=>{expandir(false);abrir.focus()});
    filtros.addEventListener("keydown",e=>{if(e.key==="Escape"){expandir(false);abrir.focus()}});
    function emLista(ativo){
      grade.classList.toggle("em-lista",ativo);
      modo.title=ativo?"Exibir em grade":"Exibir em lista";
      modo.setAttribute("aria-label",modo.title); modo.setAttribute("aria-pressed",String(ativo));
      modo.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(ativo?'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z':'M3 5h2M9 5h12M3 12h2M9 12h12M3 19h2M9 19h12')+'"/></svg>';
    }
    const preferencia="encaixe-catalogo-lista";
    let listaAtiva=false;
    try {listaAtiva=localStorage.getItem(preferencia)==="1"} catch {}
    emLista(listaAtiva);
    modo.addEventListener("click",()=>{
      listaAtiva=!listaAtiva;emLista(listaAtiva);
      try {localStorage.setItem(preferencia,listaAtiva?"1":"0")} catch {}
    });
    const restaurar=()=>Math.max(passo,Number(history.state?.itens)||passo);
    let limite=restaurar();
    // Para cada filtro, conte o que sobraria com a nova opção e os demais
    // critérios preservados. Uma opção ativa continua visível para remoção.
    const grupos={categoria:categorias,colecao:grupo,segmento:linha};
    const rotulos=new Map(Object.values(grupos).flatMap(c=>Array.from(c.options,o=>[o,o.value==="selecao8"?"Novidades":o.text])));
    function refinar(base,combina) {
      for(const [chave,controle] of Object.entries(grupos)){
        for(const o of controle.options){
          if(!o.value)continue;
          const n=base.filter(combina({[chave]:o.value})).length;
          o.hidden=!n&&!o.selected;
          o.disabled=o.hidden;
          o.text=rotulos.get(o)+" ("+n+")";
        }
      }
      for(const b of segmento.querySelectorAll("button[data-loja]")){
        const mercado=b.dataset.loja;
        b.hidden=!!mercado && b.getAttribute("aria-pressed")!=="true" && !base.some(combina({loja:mercado}));
      }
    }
    const mostrar=(reset=false)=>{
      const q=ler(), termo=(q.get("busca")||"").trim(), loja=["ml","amazon","shopee"].includes(q.get("loja"))?q.get("loja"):"";
      const cat=opcoes.find(x=>semAcento(x)===semAcento(q.get("categoria")||""))||"";
      const colecao=q.get("favoritos")==="1"?"favoritos":(["selecao8","achados","direto","buscas","favoritos"].includes(q.get("colecao"))?q.get("colecao"):"");
      const ordemAtual=["az","za"].includes(q.get("ordem"))?q.get("ordem"):"";
      const tipo=Object.hasOwn(VITRINE.linhas,q.get("segmento"))?q.get("segmento"):"";
      linha.value=tipo;
      const soFavoritos=colecao==="favoritos";
      if(reset)limite=passo;
      categorias.value=cat; grupo.value=colecao; ordemLista.value=ordemAtual;
      if(campo && document.activeElement!==campo) campo.value=termo;
      if(forma)forma.querySelector(".apagar-busca").hidden=!termo;
      const soVitrine=loja==="ml"&&!temML;
      marcarAba(soFavoritos);
      filtros.hidden=false; segmento.hidden=!temML&&!P.some(p=>p.shopee);
      barra.hidden=soVitrine;
      segmento.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.loja===loja)));
      limpar.disabled=!(tipo||loja||cat||colecao||ordemAtual||termo);
      const base=termo?achar(termo):ordem;
      const combina=({categoria=cat,segmento=tipo,loja:mercado=loja,colecao:grupo=colecao}={})=>p=>p&&filtrarCat(p,categoria)
        && (!segmento||p.segmento===segmento)
        && (!mercado||(mercado==="amazon" ? p.asin||p.busca : p[mercado]))
        && (grupo!=="favoritos"||favoritos.has(p.id))
        && (grupo!=="selecao8"||p.colecao==="selecao8")
        && (grupo!=="achados"||p.colecao==="achados")
        && (grupo!=="direto"||VITRINE.direto(p,mercado))
        && (grupo!=="buscas"||(mercado!=="ml"&&!p.asin&&p.busca));
      const filtro=combina();
      refinar(base,combina);
      atualizarLista=soFavoritos?()=>mostrar():()=>refinar(base,combina);
      contextoBusca={filtro,categoria:cat,ativo:!!(cat||loja||colecao||tipo),pesquisar:valor=>{
        alterar("busca",valor); expandir(false); titulo.focus();
      }};
      const selecionados=base.filter(filtro);
      if(ordemAtual)selecionados.sort((a,b)=>a.nome.localeCompare(b.nome,"pt-BR",{numeric:true})*(ordemAtual==="az"?1:-1));
      const visiveis=selecionados.slice(0,limite);
      exibir(visiveis);
      const n=selecionados.length, exibidos=visiveis.length, vazio=$("vazio"), mais=$("ver-mais");
      const nomes={favoritos:"Meus favoritos",achados:"Achados da Encaixe",selecao8:"Novidades da Encaixe",direto:"Produtos com link direto",buscas:"Sugestões de busca"};
      titulo.textContent=tipo&&!termo?"Encaixe "+VITRINE.linhas[tipo]:loja==="shopee"&&!termo&&!cat&&!colecao?"Seleção da Shopee":loja==="ml"&&!termo&&!cat&&!colecao&&temML?"Seleção do Mercado Livre":soVitrine?"Vitrine no Mercado Livre":termo?'Resultados para “'+termo+'”':nomes[colecao]||cat||"Todos os produtos";
      const detalhe=tipo==="atacado"?"Kits e multipacks. Compare o custo por unidade com frete. A compra é feita na loja parceira.":tipo?"Seleção editorial. Confirme modelo, preço e frete no anúncio.":soFavoritos?"Os favoritos ficam salvos neste navegador.":colecao==="selecao8"||colecao==="achados"||colecao==="buscas"?"Imagens ilustrativas. Confira os modelos na loja parceira.":colecao==="direto"?"Confira o modelo e o preço no anúncio da loja parceira.":"Confira o preço e o modelo na loja parceira.";
      const quantidade=(exibidos<n?exibidos+" de ":"")+n+(n===1?" produto":" produtos");
      const aviso=termo&&!ordemAtual?"O nome e a categoria têm prioridade na busca.":detalhe;
      sub.textContent=soVitrine?"Confira a vitrine geral da Encaixe no Mercado Livre.":quantidade+(n?" · "+aviso:"");
      concluir.textContent=n?"Ver "+n+(n===1?" produto":" produtos"):"Fechar filtros";
      ativos.replaceChildren();
      for(const [k,valor] of [["busca",termo],["categoria",cat],["colecao",nomes[colecao]],["segmento",tipo?"Encaixe "+VITRINE.linhas[tipo]:""],["loja",loja==="shopee"?"Shopee":loja==="ml"?"Mercado Livre":loja==="amazon"?"Amazon":""]]){
        if(!valor)continue;
        const chip=document.createElement("button");
        chip.type="button";chip.textContent=valor+" ×";chip.setAttribute("aria-label","Remover filtro "+valor);
        chip.onclick=()=>{alterar(k,"");titulo.focus()};ativos.append(chip);
      }
      vazio.hidden=!!n; vazio.replaceChildren();
      if(!n){
        if(soVitrine) vazio.append($("sem-ml").content.cloneNode(true));
        else if(soFavoritos&&!favoritos.size){
          const a=document.createElement("a");a.href=raiz+"produtos/";a.textContent="Explorar o catálogo";
          vazio.append("Toque no coração de um produto para guardá-lo aqui. ",a);
        }else{
          if(termo&&base.length){
            const link=document.createElement("a"); link.href="?"+new URLSearchParams({busca:termo});
            link.textContent="Ver "+base.length+(base.length===1?" resultado":" resultados")+" sem filtros";
            vazio.append("Nenhum produto com esses filtros. ",link);
          }else if(termo){
            const h=document.createElement("h2"), texto=document.createElement("p"), opcoes=document.createElement("div");
            h.textContent="Não encontramos produtos para essa busca.";
            texto.textContent="Tente menos palavras, confira a grafia ou explore as categorias.";
            opcoes.className="busca-recuperar";
            const rever=document.createElement("button");
            rever.className="btn escura busca-rever"; rever.type="button"; rever.textContent="Rever busca";
            rever.onclick=()=>{campo.focus();campo.select();fechar()};
            opcoes.append(rever);
            if(maisCats?.showModal){
              const ver=document.createElement("button"); ver.type="button"; ver.className="btn linha";
              ver.textContent="Ver categorias"; ver.onclick=()=>maisCats.showModal();
              opcoes.append(ver);
            }else{
              const a=document.createElement("a"); a.href=enderecoCatalogo; a.textContent="Ver catálogo";
              opcoes.append(a);
            }
            vazio.append(h,texto,opcoes);
          }else{
            const a=document.createElement("a"); a.href=enderecoCatalogo; a.textContent="Limpar filtros";
            vazio.append("Nenhum item para essa combinação. ",a);
          }
          if(loja==="ml"){
            const link=document.createElement("a");link.href="?loja=ml";
            link.textContent="Ver toda a seleção do Mercado Livre";vazio.append(" ",link);
          }else if(termo&&!base.length)vazio.append(naAmazon(termo));
        }
      }
      mais.hidden=n<=limite;
      mais.textContent="Ver mais "+Math.min(passo,n-exibidos)+" "+(n-exibidos===1?"item":"itens");
    };
    function alterar(k,valor){
      const q=ler();
      if(k==="colecao")q.delete("favoritos");
      if(k==="colecao"&&valor==="favoritos"){q.set("favoritos","1");valor=""}
      if(k==="limpar")for(const nome of ["categoria","colecao","favoritos","busca","loja","ordem","segmento"])q.delete(nome);
      else if(valor)q.set(k,valor);else q.delete(k);
      const destino=location.pathname+(q.size?"?"+q:"");
      if(destino!==location.pathname+location.search)history.pushState(null,"",destino);
      mostrar(true);
    }
    segmento.addEventListener("click",e=>{const b=e.target.closest("button[data-loja]");if(b)alterar("loja",b.dataset.loja)});
    for(const [nome,controle] of Object.entries(campos))controle.addEventListener("change",()=>alterar(nome,controle.value));
    limpar.addEventListener("click",()=>{alterar("limpar","");categorias.focus()});
    $("ver-mais").addEventListener("click",()=>{
      const antes=limite;limite+=passo;history.replaceState({...history.state,itens:limite},"");mostrar();
      grade.children[antes]?.querySelector("a")?.focus({preventScroll:true});
    });
    addEventListener("popstate",()=>{limite=restaurar();if(campo)campo.value=ler().get("busca")||"";fechar();mostrar()});
    mostrar();
  }

  if(grade && P.length){
    addEventListener("claude:export", e => e.detail.setRows("#grade", P.map(p => ({ Produto: p.nome, Categoria: p.cat, "Descrição": p.resumo, Amazon: amazon ? amazon.url(p.busca, p.id, p) || "" : "", "Mercado Livre": p.ml || "", Shopee: p.shopee || "" }))));
  }
  /* ---- vitrine (página inicial e catálogo): filtro por categoria e por loja, resultado da busca e "mostrar mais" ---- */
  const mostra = (id, sim) => { if ($(id)) $(id).hidden = !sim };
  if (grade && !segmento && P.length) {
    const ordem = [...grade.children], passo = +grade.dataset.passo || Infinity, inicial = grade.dataset.filtro, TITULO = $("titulo-grade").textContent, SUB = $("sub-grade").textContent, segmento = $("filtro-loja");
    const url = new URLSearchParams(location.search), NOME = { amazon: "na Amazon", ml: "no Mercado Livre" };
    let filtro = inicial, limite = passo, loja = segmento && NOME[url.get("loja")] ? url.get("loja") : "";
    const termo = (url.get("busca") || "").trim(); let buscando = !!termo;
    const plural = n => `${n} ${n > 1 ? "produtos" : "produto"}`;
    const montar = () => {
      const serve = p => filtro === "Seleção" ? p.sel : filtro === "Tudo" || filtrarCat(p,filtro), naLoja = li => !loja || li.querySelector(`[data-loja="${loja}"]`);
      const lista = (buscando ? achar(termo).map(p => ordem.find(li => li.dataset.id === p.id)).filter(Boolean) : ordem.filter(li => serve(porId[li.dataset.id]))).filter(naLoja);
      const visiveis = new Set(lista.slice(0, limite)), sobra = lista.length - visiveis.size;
      for (const li of ordem) li.hidden = !visiveis.has(li);
      grade.append(...(buscando ? [...lista, ...ordem.filter(li => !lista.includes(li))] : ordem));   // na busca, o mais parecido vem primeiro
      document.querySelectorAll("#filtros button").forEach(b => b.setAttribute("aria-pressed", String(!buscando && b.dataset.cat === filtro)));
      document.querySelectorAll("#filtro-loja button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.loja === loja)));
      $("titulo-grade").textContent = buscando ? `Resultado para “${termo}”` : filtro === inicial ? TITULO : filtro === "Tudo" ? "Todos os produtos" : filtro;
      $("sub-grade").textContent = !lista.length ? (loja && !buscando ? `${loja==="ml"?"Vitrine da Encaixe no Mercado Livre":"Nenhum produto encontrado"}` : "Nenhum produto encontrado") : buscando ? `${plural(lista.length)} ${lista.length > 1 ? "encontrados" : "encontrado"}` : filtro === inicial && !loja ? SUB : `${plural(lista.length)}${loja ? " " + NOME[loja] : ""}`;
      mostra("ver-todos", filtro === "Seleção"); mostra("ver-mais", sobra > 0); if ($("ver-mais")) $("ver-mais").textContent = `Mostrar mais produtos (${sobra})`;
      const v = $("vazio"); v.hidden = !!lista.length; v.textContent = "";
      if (!lista.length) {
        if (loja === "ml" && $("sem-ml")) v.append($("sem-ml").content.cloneNode(true));
        else { v.append("Ainda não temos esse produto na vitrine. "); v.append(naAmazon(termo)) }
      }
    };
    $("filtros").hidden = false; if (segmento) segmento.hidden = false;
    $("filtros").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { filtro = b.dataset.cat; buscando = false; limite = passo; montar() } });
    if (segmento) segmento.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { loja = b.dataset.loja; limite = passo; montar() } });
    if ($("ver-mais")) $("ver-mais").addEventListener("click", () => {
      const antes = [...grade.children].filter(li => !li.hidden); limite += passo; montar();
      const novo = [...grade.children].find(li => !li.hidden && !antes.includes(li)); if (novo) novo.querySelector("a").focus({ preventScroll: true });
    });
    if (buscando) campo.value = termo;
    if (buscando || loja || ordem.filter(li => !li.hidden).length > passo) montar();

  }

  /* ---- prateleiras: setas para quem usa mouse; no celular, é só arrastar ---- */
  document.querySelectorAll("[data-rola]").forEach(ul => {
    const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [ant, prox] = [["ant", "Voltar"], ["prox", "Avançar"]].map(([c, t], i) => {
      const b = document.createElement("button"), s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), g = document.createElementNS(s.namespaceURI, "path");
      b.type = "button"; b.className = c; b.setAttribute("aria-label", `${t} em ${ul.dataset.rola}`); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
      for (const [k, v] of Object.entries({ d: "M9 5l7 7-7 7", fill: "none", stroke: "currentColor", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" })) g.setAttribute(k, v);
      s.append(g); b.append(s); b.addEventListener("click", () => ul.scrollBy({ left: (i ? 1 : -1) * ul.clientWidth * .8, behavior: calma ? "auto" : "smooth" })); ul.parentElement.append(b); return b;
    });
    const estado = () => { ant.disabled = ul.scrollLeft < 8; prox.disabled = ul.scrollLeft + ul.clientWidth > ul.scrollWidth - 8 };
    ul.addEventListener("scroll", estado, { passive: true }); addEventListener("resize", estado); estado();
  });

  /* ---- página de produto: o botão fixo do celular só aparece quando o botão principal sai da tela ---- */
  if ($("fixo") && $("comprar") && "IntersectionObserver" in window) new IntersectionObserver(([e]) => { $("fixo").classList.toggle("some", e.isIntersecting) }).observe($("comprar"));

  /* ---- "Compartilhar" dos guias: abre o compartilhamento do celular; no computador, copia o link ---- */
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-compartilhar]"); if (!b) return;
    const url = location.href.split("#")[0], title = document.title.split(" | ")[0];
    if (navigator.share) { try { await navigator.share({ title, url }) } catch (_) { } return }
    try { await navigator.clipboard.writeText(url); b.textContent = "Link copiado" } catch (_) { b.textContent = url }
    setTimeout(() => { b.textContent = "Compartilhar" }, 4000);
  });

  /* ---- ajuda da loja e integração opcional com IA ---- */
  const chatAbrir = $("chat-abrir"), chatPainel = $("chat-painel"), chatFechar = $("chat-fechar");
  const chatForm = $("chat-form"), chatInput = $("chat-input"), chatMensagens = $("chat-mensagens");
  const chatHistorico = [];
  const abrirChat = () => { chatPainel.hidden = false; chatAbrir.setAttribute("aria-expanded", "true"); chatInput.focus() };
  const fecharChat = () => { chatPainel.hidden = true; chatAbrir.setAttribute("aria-expanded", "false"); chatAbrir.focus() };
  if (chatAbrir && chatPainel) {
    chatAbrir.addEventListener("click", () => chatPainel.hidden ? abrirChat() : fecharChat());
    chatFechar.addEventListener("click", fecharChat);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !chatPainel.hidden) fecharChat() });
  }
  const remoto = typeof CHAT_IA !== "undefined" && (CHAT_IA === true || (typeof CHAT_IA === "string" && /^https:\/\/[a-z0-9.-]+\/api\/chat$/.test(CHAT_IA)));
  if (chatPainel && chatAbrir) {
    const texto = chatPainel.querySelector(".chat-privacidade");
    if(texto) texto.replaceChildren(remoto ? "A OpenAI processa suas mensagens. Não envie dados pessoais. " : "Esta ajuda consulta o catálogo no seu aparelho. ", texto.querySelector("a"));
    const sugestoes=chatPainel.querySelector(".chat-sugestoes");
    if(sugestoes){
      const b=document.createElement("button"); b.type="button"; b.dataset.chatPergunta=b.textContent="Frete e entrega"; sugestoes.append(b);
    }
    const compacto=matchMedia("(max-width:860px)"), topo=document.querySelector(".usuario"), origem=chatAbrir.parentElement;
    const posicionar=()=>(compacto.matches&&topo?topo:origem).prepend(chatAbrir);
    posicionar(); compacto.addEventListener("change",posicionar);
    document.addEventListener("click", e=>{
      if(chatPainel.hidden||chatPainel.contains(e.target)||chatAbrir.contains(e.target)||e.target.closest("[data-chat-pergunta]"))return;
      chatPainel.hidden=true; chatAbrir.setAttribute("aria-expanded","false");
    });
  }
  // Consultas da vitrine usam o mesmo índice publicado que a página de produtos.
  // Uma busca sem correspondências não deve sugerir um item de outro parceiro.
  function buscaShopee(texto) {
    return /\b(shopee|collshp)\b/.test(texto) &&
      !/\b(amazon|mercado livre|frete|entrega|prazo|troca|devolucao|pedidos?|rastreio|reembolso|pagamento|pix|boleto|parcelas?|parcelamento|cupom|afiliados?|comissao|favorit[oa]s?|salvos?|funciona|regras|politica|atendimento)\b/.test(texto);
  }
  function termosDaAjuda(texto) {
    return palavras(texto).filter(t=>!LIGACAO.has(t)&&!/^(ola|oi|bom|dia|boa|tarde|noite|quero|preciso|procuro|me|mostre|mostra|indique|busco|buscar|ver|um|uma|qual|quais|tem|voces|como|onde|posso|comprar|encontrar|melhor|mim|por|favor|que|quanto|custa|preco|valor|escolher|sugestao|sugestoes)$/.test(t));
  }
  function ajudaLocal(pergunta){
    const texto=semAcento(pergunta);
    const bloco=document.createElement("div"); bloco.className="chat-msg bot ajuda-local";
    function opcao(destino,rotulo){
      const a=document.createElement("a"); a.href=raiz+destino;a.textContent=rotulo;bloco.append(a);
    }
    if (buscaShopee(texto)) {
      const consulta=termosDaAjuda(texto.replace(/(?:https?:\/\/)?collshp\.com\/lojaencaixe\/?/g," "))
        .filter(t=>!/^(shopee|collshp|lojaencaixe|loja|encaixe|vitrines?|selecao|catalogo|produtos?|itens|ofertas?|disponiveis|disponivel|opcoes|novidades|achadinhos|recomendacoes|melhores|mostrar|recomenda|temos|ha|esta|estao)$/.test(t))
        .join(" ");
      const ofertas=(consulta ? achar(consulta) : P).filter(p=>p.shopee && p.shopeeNoChat===1);
      bloco.textContent=ofertas.length
        ? "Confira os detalhes na Encaixe e consulte o preço e a disponibilidade no anúncio da Shopee."
        : "Não encontrei uma oferta da Shopee conferida para esse pedido no catálogo da Encaixe.";
      for(const p of ofertas.slice(0,3))opcao("produtos/"+p.id+".html",p.nome);
      if(ofertas.length>3)opcao("produtos/?loja=shopee"+(consulta?"&busca="+encodeURIComponent(consulta):""),"Ver seleção da Shopee");
    }else if (/\b(frete|entrega|prazo|troca|devolucao|pedido|rastreio|reembolso)\b/.test(texto)){
      bloco.textContent="Confira o frete pelo CEP no anúncio. Para rastrear, trocar ou devolver, acesse seus pedidos na loja onde comprou.";
      opcao("comparar/#conta","Comparar preço com frete");
    }else if (/\b(favorit[oa]s?|salvos?)\b/.test(texto)){
      bloco.textContent="Toque no coração para salvar neste navegador. Toque novamente para remover.";
      opcao("produtos/?favoritos=1","Ver meus favoritos");
    }else if (/\b(pagamento|parcelas?|parcelamento|pix|boleto|cupom|comparar|comparacao)\b/.test(texto)){
      bloco.textContent="Compare o mesmo modelo nas duas lojas, incluindo frete e cupom. Confira o preço e o parcelamento no anúncio antes de comprar.";
      opcao("comparar/#conta","Calcular o total");opcao("ofertas/","Ver ofertas");
    }else{
      let consulta=termosDaAjuda(pergunta).join(" ");
      if(/\bgavetas?\b/.test(texto)){
        bloco.textContent="Meça largura, profundidade e altura útil da gaveta. Para espaços pequenos, prefira divisórias ajustáveis.";
        opcao("guias/gaveta.html","Ver guia de gavetas"); consulta="gaveta";
      }else if(/\biphone\b/.test(texto)&&!/\d/.test(texto)){
        bloco.textContent="Compare o tamanho da tela, o armazenamento e as câmeras antes de escolher."; consulta="iphone";
      }else if(/\bdespensa\b/.test(texto)){
        bloco.textContent="Meça a prateleira antes de escolher potes ou cestos. Deixe os itens mais usados na frente.";
        opcao("guias/despensa.html","Ver guia da despensa");consulta="despensa";
      }
      const achados=achar(consulta);
      if(achados.length){
        if(!bloco.textContent)bloco.textContent="Confira as opções do catálogo. Preço e estoque estão no anúncio da loja parceira.";
        for(const p of achados.slice(0,3))opcao("produtos/"+p.id+".html",p.nome);
        if(achados.length>3)opcao("produtos/?busca="+encodeURIComponent(consulta),"Ver "+achados.length+" resultados");
      }else if(!bloco.textContent){
        bloco.textContent="Tente o nome de um produto, como “fone sem fio”. Também posso explicar como funciona o frete ou como salvar favoritos.";
        opcao("produtos/","Explorar o catálogo");
      }
    }
    chatMensagens.append(bloco);chatMensagens.scrollTop=chatMensagens.scrollHeight;
  }
  const adicionarTextoSeguro = (elemento, texto) => {
    const partes = String(texto).split(/(https?:\/\/[^\s]+)/g);
    for (const parte of partes) {
      if (!/^https?:\/\//.test(parte)) { elemento.append(document.createTextNode(parte)); continue }
      const match = parte.match(/^(https?:\/\/[^.,!?;)\]}]+)([.,!?;)\]}]+)$/);
      const urlTexto = match ? match[1] : parte;
      const sobra = match ? match[2] : "";
      try {
        const url = new URL(urlTexto);
        if (url.origin !== "https://lojaencaixe.com.br" || url.username || url.password || !/^\/produtos\/[a-z0-9_-]+\.html$/.test(url.pathname) || url.search || url.hash) throw new Error("url_invalida");
        const link = document.createElement("a");
        link.href = url.href; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = urlTexto;
        elemento.append(link);
        if (sobra) elemento.append(document.createTextNode(sobra));
      } catch (_) { elemento.append(document.createTextNode(parte)) }
    }
  };
  const adicionarMensagem = (texto, tipo) => {
    const p = document.createElement("p"); p.className = `chat-msg ${tipo}`;
    adicionarTextoSeguro(p, texto);
    chatMensagens.append(p); chatMensagens.scrollTop = chatMensagens.scrollHeight;
  };
  const enviarChat = async texto => {
    const mensagem = texto.trim(); if (!mensagem || chatForm.querySelector('button[type="submit"]').disabled) return;
    adicionarMensagem(mensagem, "user");
    chatInput.value = ""; chatInput.style.height = "";
    if(!remoto || buscaShopee(semAcento(mensagem))){ajudaLocal(mensagem);chatInput.focus();return}
    chatHistorico.push({ role: "user", content: mensagem });
    const controle=new AbortController(), tempo=setTimeout(()=>controle.abort(),12000);
    const botao = chatForm.querySelector('button[type="submit"]'); botao.disabled = true;
    adicionarMensagem("Pensando…", "bot"); const aguardando = chatMensagens.lastElementChild;
    try {
      const resposta = await fetch(CHAT_IA === true ? "/api/chat" : CHAT_IA, { signal:controle.signal, method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: chatHistorico.slice(-8), page: location.pathname }) });
      if (!resposta.ok) throw new Error(`chat_${resposta.status}`);
      const dados = await resposta.json(); if (!dados.message) throw new Error("chat_empty");
      aguardando.remove(); adicionarMensagem(dados.message, "bot"); chatHistorico.push({ role: "assistant", content: dados.message });
      if(chatHistorico.length>8) chatHistorico.splice(0,chatHistorico.length-8);
    } catch (_) {
      aguardando.remove(); chatHistorico.pop();
      adicionarMensagem("A IA está indisponível. Consultei a ajuda local da loja.", "bot");
      ajudaLocal(mensagem);
    } finally { clearTimeout(tempo); botao.disabled = false; if(!chatPainel.hidden)chatInput.focus() }
  };
  if (chatForm) {
    chatForm.addEventListener("submit", e => { e.preventDefault(); enviarChat(chatInput.value) });
    chatInput.addEventListener("input", () => { chatInput.style.height = "auto"; chatInput.style.height = `${Math.min(chatInput.scrollHeight, 96)}px` });
    chatInput.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); chatForm.requestSubmit() } });
  }
  document.querySelectorAll("[data-chat-pergunta]").forEach(b => b.addEventListener("click", () => {
    abrirChat(); enviarChat(b.dataset.chatPergunta); b.closest(".chat-sugestoes").remove();
  }));
})();
/* Uma falha de rede só permite trocar o tamanho da foto do mesmo produto. */
;(() => {
  const seletor = '.prod .moldura img, .ficha .fotona img';
  const tentativas = new WeakSet();
  function recuperar(img) {
    if (!img.matches?.(seletor) || img.hidden || tentativas.has(img) || img.naturalWidth) return;
    if (img.srcset) {
      // Carregue a alternativa separadamente. Assim, um erro atrasado do
      // primeiro pedido não esconde a miniatura que ainda está chegando.
      tentativas.add(img);
      const teste = new Image();
      teste.onload = () => {
        img.src = teste.src;
        img.removeAttribute('sizes');
        img.removeAttribute('srcset');
        if (teste.naturalWidth <= 320) img.dataset.original = teste.src;
        tentativas.delete(img);
      };
      teste.onerror = () => indisponivel(img);
      teste.src = /-320\.(webp|jpg)$/.test(img.currentSrc)
        ? img.src : img.src.replace(/-640\.(webp|jpg)$/, '-320.$1');
      return;
    }
    indisponivel(img);
  }
  function indisponivel(img) {
    if (!img.isConnected || img.hidden) return;
    const aviso = document.createElement('span');
    aviso.className = 'foto-indisponivel';
    aviso.textContent = 'Imagem indisponível';
    img.hidden = true;
    img.parentNode.querySelector('.abrir-foto')?.remove();
    img.after(aviso);
  }
  document.addEventListener('error',e=>recuperar(e.target),true);
  for (const img of document.querySelectorAll(seletor)) {
    if (img.complete && !img.naturalWidth) recuperar(img);
  }

  const foto = document.querySelector('.ficha .fotona img');
  if (!foto || foto.hidden || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const abrir = document.createElement('button'), janela = document.createElement('dialog');
  abrir.type = 'button';
  abrir.className = 'abrir-foto';
  abrir.setAttribute('aria-haspopup','dialog');
  abrir.innerHTML = '<span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6 10h8M10 6v8"/></svg>' + (foto.dataset.original ? 'Ver imagem' : 'Ampliar') + '</span>';
  janela.className = 'zoom-vitrine';
  janela.setAttribute('aria-labelledby','titulo-foto');
  janela.innerHTML = '<header><strong id="titulo-foto"></strong><button type="button" aria-label="Fechar imagem" autofocus>×</button></header>' +
    '<div class="zoom-area" role="region" tabindex="0" aria-label="Imagem do produto. Use mais e menos para ampliar e as setas para mover."><img alt=""></div>' +
    '<div class="zoom-controles"><button type="button" aria-label="Diminuir imagem">−</button><button type="button" aria-label="Restaurar tamanho" title="Restaurar tamanho"><output>100%</output></button><button type="button" aria-label="Ampliar imagem">+</button></div>' +
    '<p>Imagem ilustrativa. Confira o modelo e os itens incluídos no anúncio.</p>';
  janela.querySelector('strong').textContent = document.querySelector('h1')?.textContent || 'Produto';
  const grande = janela.querySelector('img'), area = janela.querySelector('.zoom-area');
  const [fechar,menos,restaurar,mais] = janela.querySelectorAll('button');
  const nivel = janela.querySelector('output');
  grande.alt = foto.alt;
  foto.after(abrir);
  document.body.append(janela);
  let escala = 1;
  function ajustar(valor, centro = false) {
    if (!janela.open) return;
    const x = (area.scrollLeft + area.clientWidth / 2) / area.scrollWidth;
    const y = (area.scrollTop + area.clientHeight / 2) / area.scrollHeight;
    escala = Math.min(3, Math.max(1,valor));
    const base = Math.min(area.clientWidth, area.clientHeight, grande.naturalWidth || +foto.width);
    grande.style.width = Math.round(base * escala) + 'px';
    nivel.textContent = (100 * escala) + '%';
    menos.disabled = escala === 1;
    mais.disabled = escala === 3;
    area.scrollLeft = (centro ? .5 : x) * area.scrollWidth - area.clientWidth / 2;
    area.scrollTop = (centro ? .5 : y) * area.scrollHeight - area.clientHeight / 2;
  }
  abrir.onclick = () => {
    janela.showModal();
    grande.src = foto.dataset.original || foto.src.replace(/-(320|640)\.(webp|jpg)$/, '-1000.$2');
    ajustar(1,true);
  };
  grande.onload = () => ajustar(escala,true);
  grande.onerror = () => {
    const atual = foto.currentSrc || foto.src;
    if (grande.src !== atual && foto.naturalWidth) grande.src = atual;
    else janela.close();
  };
  menos.onclick = () => ajustar(escala - .5);
  mais.onclick = () => ajustar(escala + .5);
  restaurar.onclick = () => ajustar(1,true);
  fechar.onclick = () => janela.close();
  janela.onclick = e => { if (e.target === janela) janela.close() };
  janela.onkeydown = e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') mais.click();
    else if (e.key === '-') menos.click();
    else if (e.key === '0') restaurar.click();
    else return;
    e.preventDefault();
  };
  window.addEventListener('resize', () => ajustar(escala));
})();

/* Vitrines de novidades e moda fitness. Os filtros viajam com o endereço. */
;(()=>{
 const panel=document.querySelector('.escolha-box');
 if(panel) {
  const groups=[...panel.querySelectorAll('[data-filtro-op]')];
  const cards=[...document.querySelectorAll('#chegadas .prod, #g-feminino .prod[data-linha="academia"], #g-masculino .prod[data-linha="academia"]')];
  const sections=[...document.querySelectorAll('#g-feminino,#g-masculino')];
  const status=document.getElementById('total-escolha');
  const selecao=document.getElementById('chegadas');
  const mais=document.createElement("button"), rodape=document.createElement("div");
  let tipo;
  if(selecao){
    rodape.className="mais-linha"; mais.className="btn linha";mais.type="button";
    rodape.append(mais);selecao.after(rodape);
    mais.onclick=()=>{
      const antes=history.state?.chegadas||24;
      history.replaceState({...history.state,chegadas:antes+24},""); filter();
      selecao.querySelectorAll(".prod:not([hidden])")[antes]?.querySelector("a")?.focus({preventScroll:true});
    };
    tipo=document.createElement("select");tipo.name="grupo";
    const label=document.createElement("label");label.className="v8-tipos"; label.append("Tipo",tipo); panel.append(label);
    tipo.onchange=()=>{
      const url=new URL(location.href);
      if(tipo.value)url.searchParams.set("grupo",tipo.value);else url.searchParams.delete("grupo");
      history.pushState(null,"",url);filter();
    };
  }
  function filter(){
   const params=new URLSearchParams(location.search),active={};
   for(const group of groups){
    const buttons=[...group.querySelectorAll('button')], key=group.dataset.filtroOp;
    const value=params.get(key)||'';
    const choice=buttons.find(b=>b.dataset.valor.toLowerCase()===value.toLowerCase())||buttons[0];
    for(const b of buttons)b.setAttribute('aria-pressed',String(b===choice));
    if(choice.dataset.valor)active[key]=choice.dataset.valor;
   }
   if(tipo){
    const grupos=[...new Set(cards.filter(c=>c.dataset.linha===active.linha).map(c=>c.dataset.grupo).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
    tipo.replaceChildren(new Option("Todos",""), ...grupos.map(t=>new Option(t,t)));
    tipo.parentNode.hidden=grupos.length<2;
    if(grupos.includes(params.get("grupo")))tipo.value=active.grupo=params.get("grupo");
   }
   const limite = selecao ? history.state?.chegadas||24 : Infinity;
   let total=0;
   for(const c of cards){
    const ok=Object.entries(active).every(([key,val])=>c.dataset[key]===val);
    c.hidden=!ok||total>=limite;
    if(ok)total++;
   }
   rodape.hidden=total<=limite;
   mais.textContent="Ver mais "+Math.max(0,Math.min(24,total-limite));
   for(const section of sections)section.hidden=!section.querySelector('.prod:not([hidden])');
   status.textContent=(total>limite?limite+' de ':'')+(total===1?'1 opção':total+' opções');
  }
  panel.addEventListener('click',e=>{
   const b=e.target.closest('button[data-valor]'); if(!b)return;
   const url=new URL(location.href), key=b.closest('[data-filtro-op]').dataset.filtroOp;
   if(selecao && key==='linha')url.searchParams.delete("grupo");
   if(b.dataset.valor)url.searchParams.set(key,b.dataset.valor.toLowerCase());else url.searchParams.delete(key);
   url.hash='';history.pushState(null,'',url);filter();
  });
  addEventListener('popstate',filter);
  panel.hidden=false;filter();
 }
 for(const button of document.querySelectorAll('[data-copiar]')){
  button.hidden=false;
  button.addEventListener('click',async()=>{
   const msg=button.closest('.ml-ficha').querySelector('[role=status]');
   const title=button.dataset.copiar;
   try{await navigator.clipboard.writeText(title);msg.textContent='Nome copiado. Cole na busca do Mercado Livre.'}
   catch{msg.textContent=title; const range=new Range();range.selectNodeContents(msg);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range)}
  })
 }
 const nav=document.querySelector('.cats .wrap'), current=nav?.querySelector('[aria-current=page]');
 if(current&&current.offsetLeft>nav.clientWidth-90)nav.scrollLeft=current.offsetLeft-nav.offsetLeft-20;
})();


/* Filtros locais. Os links de seção continuam disponíveis sem JavaScript. */
(() => {
  const bar=document.querySelector('[data-guia]');
  if (!bar) return;
  const campo=bar.querySelector('input'), contador=bar.querySelector('[role=status]');
  const botoes=[...bar.querySelectorAll('[data-secao]')];
  const limpar=bar.querySelector('.guia-rodape button');
  const normalizar=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const indice=new Map((typeof CATALOGO!=='undefined'?CATALOGO:[]).map(p=>[p.id,p]));
  const setores=[...document.querySelectorAll('.guia-lista')].map(ul=>{
    const sec=ul.closest('section');
    const itens=[...ul.children].map(li=>{
      const key=li.querySelector('.corpo a').pathname.split('/').pop().slice(0,-5);
      const p=indice.get(key)||{};
      return [li,normalizar([li.querySelector('.corpo').textContent,p.busca,p.palavras].join(' '))];
    });
    return {sec,itens};
  });
  if(!setores.length)return;
  const ancora=document.getElementById(location.hash.slice(1));
  let grupo='';
  function atualizar(){
    const termos=normalizar(campo.value).split(/\s+/).filter(Boolean);
    let n=0;
    for(const b of botoes)b.setAttribute('aria-pressed',String(b.dataset.secao===grupo));
    for(const {sec,itens} of setores){
      let visiveis=0;
      for(const [li,txt] of itens){
        li.hidden=!!(grupo && sec.id!==grupo)||!termos.every(s=>txt.includes(s));
        if(!li.hidden)visiveis++;
      }
      sec.hidden=!visiveis;
      n+=visiveis;
    }
    limpar.hidden=!grupo&&!termos.length;
    contador.textContent=n===1?'1 produto':n?n+' produtos':'Sem resultados. Tente outra palavra ou limpe os filtros.';
  }
  function reset(){grupo='';campo.value='';atualizar()}
  campo.addEventListener('input',atualizar);
  limpar.addEventListener('click',()=>{reset();campo.focus({preventScroll:true})});
  for(const b of botoes)b.addEventListener('click',()=>{grupo=b.dataset.secao;atualizar()});
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#g-')) reset()});
  bar.hidden=false;
  const atalhos=bar.nextElementSibling;
  if(atalhos?.querySelector('.saltos'))atalhos.hidden=true;
  atualizar();
  if(ancora && (ancora.id.startsWith('g-') || ancora.id==='kits'))ancora.scrollIntoView({behavior:'instant'});
})();

/* Menus compactos para a seleção em telas estreitas. Os dois modos
   usam o mesmo filtro, incluindo a navegação por histórico. */
;(()=>{
 const panel=document.querySelector('.v8-sel .escolha-box')
 if(!panel)return
 const form=document.createElement('div')
 form.className='v8-mobile-controls refinar'
 panel.querySelectorAll('[data-filtro-op]').forEach(group=>{
   const label=document.createElement('label'), pick=document.createElement('select')
   pick.name=group.dataset.filtroOp
   label.append(group.getAttribute('aria-label'),pick)
   const choices=Array.from(group.querySelectorAll('button'))
   for (const b of choices)pick.add(new Option(b.textContent,b.dataset.valor))
   const sync=()=>{pick.value=choices.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.valor||''}
   pick.onchange=()=>choices[pick.selectedIndex].click()
   panel.addEventListener('click',sync)
   window.addEventListener('popstate',sync)
   sync()
   form.append(label)
 })
 panel.prepend(form)
})()
