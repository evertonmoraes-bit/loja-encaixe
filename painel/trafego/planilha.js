/* Lê os números que o dono cola: relatório do Google Ads e de comissões (CSV, TSV ou ponto e vírgula). Linha que não dá para entender é recusada, nunca adivinhada. */
const PLANILHA = (() => {
  const limpa = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  function linhas(texto) {
    const t = String(texto).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n"), cab = t.split("\n").slice(0, 6).join("\n"), sep = ["\t", ";", ","].map(s => [cab.split(s).length, s]).sort((a, b) => b[0] - a[0])[0][1];
    const r = []; let l = [], c = "", asp = false;
    for (let i = 0; i < t.length; i++) { const x = t[i]; if (asp) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++ } else asp = false } else c += x } else if (x === '"') asp = true; else if (x === sep) { l.push(c.trim()); c = "" } else if (x === "\n") { l.push(c.trim()); r.push(l); l = []; c = "" } else c += x }
    l.push(c.trim()); r.push(l); return r.filter(x => x.some(Boolean));
  }
  function numero(t) { let s = String(t ?? "").replace(/[R$\s\u00a0%]/g, ""); if (s === "" || s === "--") return null; const v = s.lastIndexOf(","), p = s.lastIndexOf("."); if (v > p) s = s.replace(/\./g, "").replace(",", "."); else if (v >= 0) s = s.replace(/,/g, ""); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); return /^-?\d+(\.\d+)?$/.test(s) ? +s : NaN }
  function data(t) {
    const s = String(t || "").trim(); let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/), r; if (m) r = [m[1], m[2], m[3]]; else if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/))) r = [m[3], m[2].padStart(2, "0"), m[1].padStart(2, "0")]; else return null;
    const iso = r.join("-"), d = new Date(iso + "T12:00:00Z"); return !isNaN(d) && d.toISOString().slice(0, 10) === iso ? iso : null;
  }
  const COL = {
    ads: { campanha: ["campanha", "campaign", "nome da campanha"], data: ["dia", "day", "data", "date"], custo: ["custo", "cost"], cliques: ["cliques", "clicks"], impressoes: ["impr", "impressoes", "impressions"], conversoes: ["conversoes", "conversions"] },
    comissoes: { data: ["data", "date", "dia", "data de envio", "date shipped"], valor: ["comissao", "comissoes", "ganhos", "valor", "valor da comissao", "taxas de publicidade", "ad fees", "earnings", "commission"], item: ["produto", "item", "nome", "nome do produto", "name", "titulo"], loja: ["loja"], estado: ["estado", "situacao", "status"] }
  };
  const PRECISA = { ads: ["campanha", "data", "custo", "cliques"], comissoes: ["data", "valor"] };
  const ESTADO = t => { const s = limpa(t); return !s ? "pendente" : /cancel|devol|return|recus/.test(s) ? "cancelada" : /pend|analise|aguard/.test(s) ? "pendente" : /aprov|confirm|pag|recebid|envi|shipped/.test(s) ? "aprovada" : null };
  function ler(tipo, texto, loja) {
    const l = linhas(texto), erros = [], itens = []; let i = -1, onde = {};
    for (let k = 0; k < Math.min(l.length, 12) && i < 0; k++) { const c = l[k].map(limpa), o = {}; for (const [campo, nomes] of Object.entries(COL[tipo])) { const j = c.findIndex(x => nomes.includes(x)); if (j >= 0) o[campo] = j } if (PRECISA[tipo].every(x => x in o)) { i = k; onde = o } }
    if (i < 0) return { itens, erros: [`Não achei as colunas ${PRECISA[tipo].join(", ")} na primeira parte do arquivo.`] };
    l.slice(i + 1).forEach((r, k) => {
      const v = c => c in onde ? r[onde[c]] : undefined, n = i + k + 2; if (/^total/i.test(limpa(r[0]))) return;
      const dt = data(v("data")); if (!dt) return erros.push(`Linha ${n}: data “${v("data") || ""}” não reconhecida.`);
      if (tipo === "ads") { const x = { campanha: v("campanha"), data: dt, custo: numero(v("custo")), cliques: numero(v("cliques")), impressoes: numero(v("impressoes")), conversoes: numero(v("conversoes")) }; if (!x.campanha || !(x.custo >= 0) || !(x.cliques >= 0) || x.custo === null || x.cliques === null) return erros.push(`Linha ${n}: custo ou cliques inválidos.`); if (!(x.impressoes >= 0)) x.impressoes = null; if (!(x.conversoes >= 0)) x.conversoes = null; return itens.push(x) }
      const x = { data: dt, valor: numero(v("valor")), item: (v("item") || "").slice(0, 120), loja: v("loja") ? (/mercado|meli|^ml$/.test(limpa(v("loja"))) ? "ml" : "amazon") : loja || "amazon", estado: ESTADO(v("estado")) };
      if (x.valor === null || Number.isNaN(x.valor)) return erros.push(`Linha ${n}: valor inválido.`); if (!x.estado) return erros.push(`Linha ${n}: situação “${v("estado")}” não reconhecida.`); if (x.valor < 0) { x.valor = -x.valor; x.estado = "cancelada" } itens.push(x);
    });
    return { itens, erros };
  }
  return { ler, numero, data, linhas };
})();
if (typeof module !== "undefined") module.exports = PLANILHA;
