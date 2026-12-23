/* Comportamento da loja: busca, filtros, lojas parceiras, compartilhar.
   Os links de afiliado vêm de config.js e a lista de produtos de catalogo.js (gerado por tools/site/gerar.js). */
(() => {
  const $ = id => document.getElementById(id), raiz = document.documentElement.dataset.raiz || "", ini = raiz || "./";
  const P = typeof CATALOGO === "undefined" ? [] : CATALOGO, lojas = typeof LOJAS === "undefined" ? [] : LOJAS;
  const porId = Object.fromEntries(P.map(p => [p.id, p])), amazon = lojas.find(l => l.id === "amazon");

  /* ---- links das lojas: o endereço já vem na página; aqui ele acompanha o que estiver em config.js ---- */
  document.querySelectorAll("[data-lojas]").forEach(el => {
    const p = porId[el.dataset.lojas]; if (!p) return;
    for (const l of lojas) {
      const url = l.url(p.busca, p.id), ja = el.querySelector(`[data-loja="${l.id}"]`);
      if (!url) continue;
      if (ja) { ja.href = url; continue }
      const a = document.createElement("a");
      a.className = "btn outra" + (el.classList.contains("pe") ? " peq" : ""); a.dataset.loja = l.id;
      a.href = url; a.target = "_blank"; a.rel = "noopener sponsored"; a.textContent = "Ver " + l.nome;
      a.setAttribute("aria-label", `Ver ${l.nome}: ${p.nome} (abre em outra aba)`); el.append(a);
    }
  });
  document.querySelectorAll("[data-lojas-fixo]").forEach(a => { const p = porId[a.dataset.lojasFixo]; if (p && amazon) a.href = amazon.url(p.busca, p.id) });
  if (typeof OFERTAS !== "undefined") document.querySelectorAll("[data-oferta]").forEach(a => { if (OFERTAS[a.dataset.oferta]) a.href = OFERTAS[a.dataset.oferta] });
  if ($("vitrine-ml") && typeof PERFIL_ML !== "undefined") { $("vitrine-ml").hidden = !PERFIL_ML; if (PERFIL_ML) $("vitrine-ml").href = PERFIL_ML }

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
      a.href = `${raiz}produtos/${p.id}.html`; img.src = `${raiz}img/produtos/${p.id}-320.webp`; img.alt = ""; b.textContent = p.nome; m.textContent = p.cat; s.append(b, m); a.append(img, s); caixa.append(a);
    }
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

  /* ---- vitrine (página inicial e catálogo): filtro por cômodo, resultado da busca e "mostrar mais" ---- */
  const grade = $("grade"), mostra = (id, sim) => { if ($(id)) $(id).hidden = !sim };
  if (grade && P.length) {
    const ordem = [...grade.children], passo = +grade.dataset.passo || Infinity, inicial = grade.dataset.filtro, TITULO = $("titulo-grade").textContent, SUB = $("sub-grade").textContent;
    let filtro = inicial, limite = passo;
    const termo = (new URLSearchParams(location.search).get("busca") || "").trim(); let buscando = !!termo;
    const montar = () => {
      const serve = p => filtro === "Seleção" ? p.sel : filtro === "Tudo" || p.cat === filtro;
      const lista = buscando ? achar(termo).map(p => ordem.find(li => li.dataset.id === p.id)) : ordem.filter(li => serve(porId[li.dataset.id]));
      const visiveis = new Set(lista.slice(0, limite)), sobra = lista.length - visiveis.size;
      for (const li of ordem) li.hidden = !visiveis.has(li);
      grade.append(...(buscando ? [...lista, ...ordem.filter(li => !lista.includes(li))] : ordem));   // na busca, o mais parecido vem primeiro
      document.querySelectorAll("#filtros button").forEach(b => b.setAttribute("aria-pressed", String(!buscando && b.dataset.cat === filtro)));
      $("titulo-grade").textContent = buscando ? `Resultado para “${termo}”` : filtro === inicial ? TITULO : filtro === "Tudo" ? "Todos os produtos" : filtro;
      $("sub-grade").textContent = buscando ? (lista.length ? `${lista.length} ${lista.length > 1 ? "produtos encontrados" : "produto encontrado"}` : "Nenhum produto encontrado") : filtro === inicial ? SUB : `${lista.length} produtos`;
      mostra("ver-todos", filtro === "Seleção"); mostra("ver-mais", sobra > 0); if ($("ver-mais")) $("ver-mais").textContent = `Mostrar mais produtos (${sobra})`;
      const v = $("vazio"); v.hidden = !!lista.length; v.textContent = "";
      if (!lista.length) { v.append("Ainda não temos esse produto na vitrine. "); v.append(naAmazon(termo)) }
    };
    $("filtros").hidden = false;
    $("filtros").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { filtro = b.dataset.cat; buscando = false; limite = passo; montar() } });
    if ($("ver-mais")) $("ver-mais").addEventListener("click", () => {
      const antes = ordem.filter(li => !li.hidden); limite += passo; montar();
      const novo = ordem.find(li => !li.hidden && !antes.includes(li)); if (novo) novo.querySelector("a").focus({ preventScroll: true });
    });
    if (buscando) { campo.value = termo; montar() }
    addEventListener("claude:export", e => e.detail.setRows("#grade", P.map(p => ({ Produto: p.nome, "Cômodo": p.cat, "Descrição": p.resumo, Link: amazon ? amazon.url(p.busca, p.id) : "" }))));
  }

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
})();
