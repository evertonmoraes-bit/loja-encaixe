/* Comportamento da loja: busca, filtros, prateleiras, compartilhar.
   Os botões das lojas já vêm prontos em cada página. A lista de produtos vem de catalogo.js (gerado por tools/site/gerar.js) e os IDs de afiliado, de config.js. */
(() => {
  const $ = id => document.getElementById(id), raiz = document.documentElement.dataset.raiz || "";
  const P = typeof CATALOGO === "undefined" ? [] : CATALOGO, lojas = typeof LOJAS === "undefined" ? [] : LOJAS;
  const porId = Object.fromEntries(P.map(p => [p.id, p])), amazon = lojas.find(l => l.id === "amazon");

  /* ---- informação com prazo (posição na lista, oferta): some sozinha se a página ficar velha ---- */
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  document.querySelectorAll("[data-ate]").forEach(e => { if (hoje > e.dataset.ate) e.remove() });

  /* ---- busca ---- */
  const semAcento = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const palavras = t => semAcento(t).split(/[^a-z0-9]+/).filter(Boolean);
  for (const p of P) { p._nome = " " + palavras(p.nome).join(" "); p._tudo = " " + palavras([p.nome, p.cat, p.resumo, p.busca, p.palavras].join(" ")).join(" ") }
  const LIGACAO = new Set(["de", "da", "do", "para", "pra", "com", "e", "o", "a", "os", "as", "em", "no", "na"]);
  function achar(texto) {
    const t = palavras(texto).filter((x, i, l) => !(LIGACAO.has(x) && l.length > 1)).map(x => x.length > 3 ? x.replace(/s$/, "") : x);
    if (!t.length) return [];
    const nota = p => t.reduce((n, x) => n + (p._nome.includes(" " + x) ? 0 : 1), 0);
    return P.filter(p => t.every(x => p._tudo.includes(" " + x))).sort((a, b) => nota(a) - nota(b));
  }
  const naAmazon = texto => {
    const a = document.createElement("a"); a.href = amazon ? amazon.url(texto) : "https://www.amazon.com.br/"; a.target = "_blank"; a.rel = "noopener sponsored"; a.textContent = `Procurar “${texto}” na Amazon`; return a;
  };
  const campo = $("busca"), caixa = $("sugestoes"), forma = campo && campo.form;
  function sugerir() {
    const texto = campo.value.trim(), achados = achar(texto); caixa.textContent = "";
    if (texto.length < 2) { fechar(); $("busca-aviso").textContent = ""; return }
    for (const p of achados.slice(0, 6)) {
      const a = document.createElement("a"), img = new Image(52, 52), s = document.createElement("span"), b = document.createElement("b"), m = document.createElement("small");
      a.href = `${raiz}produtos/${p.id}.html`; img.src = `${raiz}img/produtos/${p.foto || p.id}-320.${p.ext || "webp"}`; img.alt = ""; b.textContent = p.nome; m.textContent = p.cat; s.append(b, m); a.append(img, s); caixa.append(a);
    }
    if (achados.length > 6) { const a = document.createElement("a"); a.className = "todos"; a.href = `${raiz}produtos/?busca=${encodeURIComponent(texto)}`; a.textContent = `Ver os ${achados.length} resultados`; caixa.append(a) }
    if (!achados.length) { const q = document.createElement("p"); q.append("Ainda não temos esse produto na vitrine. "); q.append(naAmazon(texto)); caixa.append(q) }
    $("busca-aviso").textContent = achados.length ? `${achados.length} ${achados.length > 1 ? "produtos encontrados" : "produto encontrado"}` : "Nenhum produto encontrado";
    caixa.hidden = false;
  }
  const fechar = () => { caixa.hidden = true };
  if (campo) {
    campo.addEventListener("input", sugerir);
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
      const texto = campo.value.trim(); if (!texto) { e.preventDefault(); campo.focus(); return }
    });
  }

  /* ---- vitrine (página inicial e catálogo): filtro por categoria e por loja, resultado da busca e "mostrar mais" ---- */
  const grade = $("grade"), mostra = (id, sim) => { if ($(id)) $(id).hidden = !sim };
  if (grade && P.length) {
    const ordem = [...grade.children], passo = +grade.dataset.passo || Infinity, inicial = grade.dataset.filtro, TITULO = $("titulo-grade").textContent, SUB = $("sub-grade").textContent, segmento = $("filtro-loja");
    const url = new URLSearchParams(location.search), NOME = { amazon: "na Amazon", ml: "no Mercado Livre" };
    let filtro = inicial, limite = passo, loja = segmento && NOME[url.get("loja")] ? url.get("loja") : "";
    const termo = (url.get("busca") || "").trim(); let buscando = !!termo;
    const plural = n => `${n} ${n > 1 ? "produtos" : "produto"}`;
    const montar = () => {
      const serve = p => filtro === "Seleção" ? p.sel : filtro === "Tudo" || p.cat === filtro, naLoja = li => !loja || li.querySelector(`[data-loja="${loja}"]`);
      const lista = (buscando ? achar(termo).map(p => ordem.find(li => li.dataset.id === p.id)).filter(Boolean) : ordem.filter(li => serve(porId[li.dataset.id]))).filter(naLoja);
      const visiveis = new Set(lista.slice(0, limite)), sobra = lista.length - visiveis.size;
      for (const li of ordem) li.hidden = !visiveis.has(li);
      grade.append(...(buscando ? [...lista, ...ordem.filter(li => !lista.includes(li))] : ordem));   // na busca, o mais parecido vem primeiro
      document.querySelectorAll("#filtros button").forEach(b => b.setAttribute("aria-pressed", String(!buscando && b.dataset.cat === filtro)));
      document.querySelectorAll("#filtro-loja button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.loja === loja)));
      $("titulo-grade").textContent = buscando ? `Resultado para “${termo}”` : filtro === inicial ? TITULO : filtro === "Tudo" ? "Todos os produtos" : filtro;
      $("sub-grade").textContent = !lista.length ? (loja && !buscando ? `Nenhum produto ${NOME[loja]} aqui ainda` : "Nenhum produto encontrado") : buscando ? `${plural(lista.length)} ${lista.length > 1 ? "encontrados" : "encontrado"}` : filtro === inicial && !loja ? SUB : `${plural(lista.length)}${loja ? " " + NOME[loja] : ""}`;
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
    addEventListener("claude:export", e => e.detail.setRows("#grade", P.map(p => ({ Produto: p.nome, Categoria: p.cat, "Descrição": p.resumo, Amazon: amazon ? amazon.url(p.busca, p.id, p) || "" : "", "Mercado Livre": p.ml || "" }))));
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
    const c = document.querySelector('link[rel="canonical"]'), url = c ? c.href : location.href.split("#")[0], title = document.title.split(" | ")[0];
    if (navigator.share) { try { await navigator.share({ title, url }) } catch (_) { } return }
    try { await navigator.clipboard.writeText(url); b.textContent = "Link copiado" } catch (_) { b.textContent = url }
    setTimeout(() => { b.textContent = "Compartilhar" }, 4000);
  });

  /* ---- assistente ChatGPT da loja ---- */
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
  const adicionarTextoSeguro = (elemento, texto) => {
    const partes = String(texto).split(/(https?:\/\/[^\s]+)/g);
    for (const parte of partes) {
      if (!/^https?:\/\//.test(parte)) { elemento.append(document.createTextNode(parte)); continue }
      const match = parte.match(/^(https?:\/\/[^.,!?;)\]}]+)([.,!?;)\]}]+)$/);
      const urlTexto = match ? match[1] : parte;
      const sobra = match ? match[2] : "";
      try {
        const url = new URL(urlTexto);
        if (!["http:", "https:"].includes(url.protocol)) throw new Error("url_invalida");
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
    const mensagem = texto.trim(); if (!mensagem) return;
    adicionarMensagem(mensagem, "user"); chatHistorico.push({ role: "user", content: mensagem });
    chatInput.value = ""; chatInput.style.height = "";
    const botao = chatForm.querySelector('button[type="submit"]'); botao.disabled = true;
    adicionarMensagem("Pensando…", "bot"); const aguardando = chatMensagens.lastElementChild;
    try {
      const resposta = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: chatHistorico.slice(-8), page: location.pathname }) });
      if (!resposta.ok) throw new Error(`chat_${resposta.status}`);
      const dados = await resposta.json(); if (!dados.message) throw new Error("chat_empty");
      aguardando.remove(); adicionarMensagem(dados.message, "bot"); chatHistorico.push({ role: "assistant", content: dados.message });
    } catch (_) {
      aguardando.remove(); adicionarMensagem("Não consegui responder agora. Tente novamente ou fale pelo WhatsApp no rodapé da loja.", "bot");
    } finally { botao.disabled = false; chatInput.focus() }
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
