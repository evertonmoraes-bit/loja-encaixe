/* Monta o arquivo de importação do Google Ads Editor. A campanha entra pausada: quem liga é o script, e só se você aprovou. */
const EDITOR = (() => {
  const T = 12, D = 4, COLS = ["Campaign", "Campaign Type", "Networks", "Budget", "Budget type", "Bid Strategy Type", "Languages", "Location", "Campaign Status", "Ad Group", "Max CPC", "Ad Group Status", "Keyword", "Criterion Type", "Ad type", ...Array.from({ length: T }, (_, i) => `Headline ${i + 1}`), ...Array.from({ length: D }, (_, i) => `Description ${i + 1}`), "Final URL", "Status"];
  const cel = t => { const s = String(t ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s };
  function csv(c) {
    const l = [{ "Campaign Type": "Search", Networks: "Google search", Budget: c.orcDia.toFixed(2), "Budget type": "Daily", "Bid Strategy Type": "Manual CPC", Languages: c.idioma, "Campaign Status": "Paused" }, { Location: "Brazil" }, ...c.negativas.map(n => ({ Keyword: n, "Criterion Type": "Campaign Negative Phrase" }))];
    for (const g of c.grupos) { l.push({ "Ad Group": g.nome, "Max CPC": c.cpcMax.toFixed(2), "Ad Group Status": "Enabled" }); for (const p of g.palavras) l.push({ "Ad Group": g.nome, Keyword: p, "Criterion Type": "Phrase", "Final URL": g.url, Status: "Enabled" }); for (const a of g.anuncios) l.push({ "Ad Group": g.nome, "Ad type": "Responsive search ad", ...Object.fromEntries(a.titulos.slice(0, T).map((t, i) => [`Headline ${i + 1}`, t])), ...Object.fromEntries(a.descricoes.slice(0, D).map((t, i) => [`Description ${i + 1}`, t])), "Final URL": g.url, Status: "Enabled" }) }
    return "\uFEFF" + [COLS, ...l.map(x => COLS.map(k => k === "Campaign" ? c.nome : x[k]))].map(r => r.map(cel).join(",")).join("\r\n") + "\r\n";
  }
  return { csv, COLS };
})();
if (typeof module !== "undefined") module.exports = EDITOR;
