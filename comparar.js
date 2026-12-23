/* Página "Comparar lojas": a conta com o que o visitante digitou (nada é enviado nem guardado) e a busca na lista de produtos. */
(() => {
  const forma = document.getElementById("form-conta"), saida = document.getElementById("resultado"); if (!forma) return;
  const NOMES = { amazon: "Amazon", ml: "Mercado Livre" }, inicial = saida.textContent, reais = n => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  // aceita "1.299,90", "1299,90", "1299.90" e "1299"
  const numero = t => { t = t.replace(/[^\d.,]/g, ""); if (!t) return 0; t = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "") : t; return Number(t) || 0 };
  const campo = (loja, k) => forma.querySelector(`[data-loja="${loja}"][data-campo="${k}"]`);
  const total = loja => { const p = numero(campo(loja, "preco").value); return p ? Math.max(0, p + numero(campo(loja, "frete").value) - numero(campo(loja, "cupom").value)) : null };
  function conta() {
    const t = {}; for (const l in NOMES) { t[l] = total(l); forma.querySelector(`[data-total="${l}"]`).textContent = t[l] === null ? "digite o preço" : reais(t[l]) }
    if (t.amazon === null || t.ml === null) { saida.textContent = inicial; return }
    const d = Math.round((t.ml - t.amazon) * 100) / 100, menor = d > 0 ? "amazon" : "ml", obs = document.createElement("small");
    saida.textContent = d ? `Com os números que você digitou, a oferta ${menor === "ml" ? "do" : "da"} ${NOMES[menor]} sai ${reais(Math.abs(d))} a menos no total.` : "Com os números que você digitou, as duas ofertas dão o mesmo total.";
    obs.textContent = "Antes de decidir, veja também o prazo de entrega, quem vende e a regra de devolução."; saida.append(obs);
  }
  forma.addEventListener("input", conta); forma.addEventListener("reset", () => setTimeout(conta));
  // no celular o teclado cobre o resultado: o botão fecha o teclado e mostra a conta (ou o preço que falta)
  forma.addEventListener("submit", e => {
    e.preventDefault(); conta(); const falta = Object.keys(NOMES).find(l => total(l) === null);
    if (falta) { campo(falta, "preco").focus(); return }
    if (document.activeElement) document.activeElement.blur(); saida.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  const busca = document.getElementById("cmp-busca"); if (!busca) return;
  const limpo = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), itens = [...document.querySelectorAll(".pares li")].map(li => [li, limpo(li.dataset.nome)]);
  busca.addEventListener("input", () => { const q = limpo(busca.value).split(/\s+/).filter(Boolean); let n = 0; for (const [li, t] of itens) { li.hidden = !q.every(x => t.includes(x)); n += !li.hidden } document.getElementById("cmp-vazio").hidden = n > 0 });
})();
