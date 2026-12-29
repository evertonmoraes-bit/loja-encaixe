/* Os valores digitados só ficam na página. Os cálculos usam centavos inteiros. */
(() => {
  const forma = document.getElementById("form-conta"), saida = document.getElementById("resultado"); if (!forma) return;
  const NOMES = { amazon: "Amazon", ml: "Mercado Livre" }, inicial = saida.textContent;
  const reais = n => (n / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  // Aceita 1.299,90 / 1299,90 / 1299.90 / 1299. Rejeita sinais, texto ou decimais ambíguos.
  function centavos(valor) {
    let t = valor.trim().replace(/^R\$\s*/i, "");
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replaceAll(".", "");
    if (!/^(?:\d{1,9}(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(t)) return null;
    const [unidades, cent = ""] = t.split(/[.,]/);
    return Number(unidades) * 100 + Number(cent.padEnd(2, "0"));
  }
  const campo = (loja, k) => forma.querySelector(`[data-loja="${loja}"][data-campo="${k}"]`);
  function conta() {
    let invalido = null, falta = null;
    const t = {};
    for (const l in NOMES) {
      let erro = false;
      const valores = {};
      for (const k of ["preco", "frete", "cupom"]) {
        const el = campo(l, k), texto = el.value.trim();
        const valor = texto ? centavos(texto) : 0;
        el.removeAttribute("aria-invalid");
        if (!texto && k === "preco") falta ||= el;
        else if (valor === null || (k === "preco" && valor === 0)) {
          el.setAttribute("aria-invalid", "true");
          invalido ||= el;
          erro = true;
        }
        valores[k] = valor;
      }
      const soma = valores.preco + valores.frete - valores.cupom;
      if (!erro && valores.preco && soma < 0) {
        const cupom = campo(l, "cupom");
        cupom.setAttribute("aria-invalid", "true");
        invalido ||= cupom;
        erro = true;
      }
      t[l] = erro || !valores.preco ? null : soma;
      forma.querySelector(`[data-total="${l}"]`).textContent = erro ? "revise os valores" : t[l] === null ? "digite o preço" : reais(t[l]);
    }
    if (invalido || falta) {
      saida.textContent = invalido ? "Confira o campo marcado. Use valores como 39,90 e um desconto de até o total da compra." : inicial;
      return invalido || falta;
    }
    const d = t.ml - t.amazon, obs = document.createElement("small");
    saida.textContent = d ? `Com os valores informados, a oferta ${d > 0 ? "da Amazon" : "do Mercado Livre"} sai ${reais(Math.abs(d))} a menos no total.` : "Com os valores informados, as duas ofertas dão o mesmo total.";
    obs.textContent = "Confira o prazo, o vendedor e as condições de devolução antes de decidir."; saida.append(obs);
  }
  forma.addEventListener("input", conta);
  forma.addEventListener("reset", () => setTimeout(conta));
  forma.addEventListener("submit", e => {
    e.preventDefault();
    const pendente = conta();
    if (pendente) { pendente.focus(); return }
    if (document.activeElement) document.activeElement.blur();
    saida.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  const busca = document.getElementById("cmp-busca"); if (!busca) return;
  const limpo = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), itens = [...document.querySelectorAll(".pares li")].map(li => [li, limpo(li.dataset.nome)]);
  busca.addEventListener("input", () => { const q = limpo(busca.value).split(/\s+/).filter(Boolean); let n = 0; for (const [li, t] of itens) { li.hidden = !q.every(x => t.includes(x)); n += !li.hidden } document.getElementById("cmp-vazio").hidden = n > 0 });
})();
