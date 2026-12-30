/* Regras de links e textos da loja. O painel usa ao guardar; tools/site/conferir.js usa antes de cada publicação.
   Assim, o que o painel aceita é exatamente o que a loja publica. */
const REGRAS = (() => {
  const url = t => { try { return new URL(t) } catch (_) { return null } };
  const enderecos = t => String(t || "").match(/https?:\/\/[^\s"'<>]+/gi) || [];
  const ASIN = /^(B[0-9A-Z]{9}|\d{9}[\dX])$/;

  /* ---- Amazon: de um link ou código, fica só o ASIN. O link da loja é sempre montado com o ID de Associado de config.js ---- */
  function lerAmazon(texto, tag) {
    const t = String(texto || "").trim(); if (!t) return { erro: "Cole o link do produto ou o código dele (ASIN)." };
    if (ASIN.test(t.toUpperCase())) return { asin: t.toUpperCase() };
    const u = url(enderecos(t)[0] || (/^(www\.|m\.)?amazon\./i.test(t) ? "https://" + t : "")); if (!u) return { erro: "Não achei um link nem um código da Amazon nesse texto." };
    const h = u.hostname.toLowerCase();
    if (/^(amzn\.(to|eu|com)|a\.co|link\.amazon)$/.test(h)) return { erro: "Este é um link curto. Abra ele, copie o endereço completo da página do produto e cole aqui." };
    if (!/(^|\.)amazon\.com\.br$/.test(h)) return { erro: /(^|\.)amazon\.(com|[a-z]{2}|(com|co)\.[a-z]{2})$/.test(h) ? "Este link é da Amazon de outro país. Use o da amazon.com.br." : "Este link não é da Amazon." };
    const m = u.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d|product)\/([A-Za-z0-9]{10})(?=\/|$)/), a = m && m[1].toUpperCase();
    if (!a || !ASIN.test(a)) return { erro: "Este link não é de um produto. Abra a página do produto e copie o endereço dela." };
    const outra = u.searchParams.get("tag");
    return { asin: a, ...(tag && outra && outra !== tag ? { aviso: `O link colado tinha outro identificador (${outra}). A loja usa sempre o seu: ${tag}.` } : {}) };
  }

  /* ---- Mercado Livre: só vale o link gerado na conta de afiliado. Ele é guardado como veio, sem nenhuma mudança ---- */
  const ehML = h => /(^|\.)mercadoli(vre\.com(\.br)?|bre\.com)$/.test(h);
  function umML(t) {
    const u = url(t); if (!u) return { erro: "Não achei um link nesse texto." };
    const h = u.hostname.toLowerCase(), p = u.pathname;
    if (u.protocol !== "https:") return { erro: "O link precisa começar com https://" };
    if (h === "meli.la") return /^\/[A-Za-z0-9]{4,}\/?$/.test(p) ? { link: t } : { erro: "O link meli.la está incompleto." };
    if (!ehML(h)) return { erro: "Este link não é do Mercado Livre." };
    if (/^\/sec\/[A-Za-z0-9]{4,}\/?$/.test(p)) return { link: t };
    if (u.searchParams.get("matt_tool") && u.searchParams.get("matt_word")) return p.length > 1 ? { link: t } : { erro: "Este link abre a página inicial, que não dá comissão. Gere o link de um produto." };
    return { erro: "Este é o link comum, sem o seu código de afiliado. Gere o link em Compartilhar, no app, ou no Gerador de Links." };
  }
  function lerML(texto, perfil) {
    const l = enderecos(texto); if (!l.length) return { erro: String(texto || "").trim() ? "Não achei um link nesse texto." : "Cole o link de afiliado." };
    const r = l.map(umML), bom = r.find(x => x.link) || r[0];
    return bom.link && perfil && bom.link.replace(/\/$/, "") === perfil.replace(/\/$/, "") ? { erro: "Este é o link da sua vitrine, não o de um produto." } : bom;
  }

  /* ---- textos: preço, desconto, avaliação e estoque mudam na loja, então não podem ficar escritos aqui ---- */
  const PROIBIDO = [
    [/R\$|\d\s*reais\b/i, "preço"], [/\bdescontos?\b|\bpromoç(ão|ões)\b|\bpromocion|\bcupo(m|ns)\b|\bcashback\b|\d\s*%\s*off\b|\boff\b/i, "desconto ou promoção"],
    [/\b(menor|melhor) preço\b|\bbarat(o|a|os|as|inho|inha|íssim[oa])\b|\bfrete gr[áa]tis\b/i, "preço ou frete"], [/\bestrelas?\b|\bbem avaliad|\bavaliaç(ão|ões) (positiva|de clientes)|\bnota \d/i, "avaliação"],
    [/\bmais vendid|\bcampe(ão|ã) de vendas|\bn(º|°|úmero) ?1\b/i, "posição de vendas"], [/\bestoque\b|\búltimas unidades\b|\bs[óo] hoje\b|\bacaba hoje\b|\btempo limitado\b/i, "estoque ou urgência"],
  ];
  const proibido = t => { for (const [re, nome] of PROIBIDO) { const m = String(t || "").match(re); if (m) return { nome, trecho: m[0].trim() } } return null };
  const slug = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  const DATA = /^\d{4}-\d{2}-\d{2}$/;

  const LIMITES = { nome: 60, resumo: 90, texto: 360, bom: 120, confira: 120, alt: 160, palavras: 160 };
  // Um anúncio público identifica o vendedor e o item, sem validar comissão.
  function anuncioShopee(p) {
    const m = /^https:\/\/shopee\.com\.br\/product\/[1-9]\d*\/([1-9]\d*)$/.exec(p.shopee);
    return !!m && p.id === 'shopee-' + m[1] && !p.shopeeConferida;
  }
  function produto(p, loja) {
    const e = [], diz = (c, m) => e.push({ campo: c, msg: m }), dep = loja.departamentos.some(d => d.id === p.dep), com = loja.comodos.some(d => d.id === p.comodo);
    if (!p.nome || p.nome.trim().length < 3) diz("nome", "Escreva o nome do produto.");
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id || "")) diz("nome", "O nome precisa ter letras ou números.");
    if (!!p.dep === !!p.comodo || (p.dep ? !dep : !com)) diz("cat", "Escolha a categoria.");
    if (!p.asin && !p.busca && !p.shopee) diz("amazon", "Informe o link da Amazon ou as palavras da busca.");
    if (p.shopee) {
      const hunter = typeof module !== "undefined" ? require("./global-hunter.js") : GLOBAL_HUNTER;
      if (!anuncioShopee(p) && !hunter.linkValido(p.shopee)) diz("shopee", "Confira o link curto gerado na conta Shopee Brasil.");
      if (!anuncioShopee(p) && (!p.shopeeConferida || !DATA.test(p.shopeeConferida) || !Number.isFinite(Date.parse(p.shopeeConferida)) ||
          new Date(p.shopeeConferida).toISOString().slice(0,10) !== p.shopeeConferida ||
          p.shopeeConferida > new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})))
        diz("shopee", "Falta a data da conferência do destino e da atribuição no portal.");
      if (!["economico","select","premium","atacado"].includes(p.segmento) || p.foto || !p.origem)
        diz("shopee", "A Shopee exige linha e imagem individual autorizada.");
      if (p.asin && loja.produtos.some(outro=>outro.id!==p.id && outro.asin===p.asin))
        diz("amazon","O ASIN já está vinculado a outra ficha.");
      if (loja.produtos.some(outro=>outro.id!==p.id && outro.shopee===p.shopee)) diz("shopee", "Link da Shopee repetido.");
    }
    if (p.asin && !ASIN.test(p.asin)) diz("amazon", "O código da Amazon (ASIN) está incompleto.");
    if (p.ml) { const r = lerML(p.ml); if (r.erro || r.link !== p.ml) diz("ml", r.erro || "O link do Mercado Livre não pode ter texto junto.") }
    if (!p.resumo) diz("resumo", "Escreva o resumo."); if (!p.texto) diz("texto", "Escreva a descrição.");
    if (!(p.bom || []).length) diz("bom", "Escreva pelo menos um ponto forte."); if (!(p.confira || []).length) diz("confira", "Escreva pelo menos um item para conferir.");
    if (!p.alt) diz("alt", "Descreva a imagem em uma frase, para quem não enxerga.");
    for (const c of ["nome", "resumo", "texto", "alt", "palavras"]) if ((p[c] || "").length > LIMITES[c]) diz(c, `Passou de ${LIMITES[c]} letras.`);
    for (const c of ["bom", "confira"]) for (const x of p[c] || []) if (x.length > LIMITES[c]) diz(c, `Uma linha passou de ${LIMITES[c]} letras.`);
    for (const c of ["nome", "resumo", "texto", "bom", "ml_prova"]) { const r = proibido([].concat(p[c] || "").join(" \n ")); if (r) diz(c, `Tire “${r.trecho}”: ${r.nome} muda na loja e não pode ficar escrito aqui.`) }
    if (p.posicao && !(loja.listas[p.posicao.lista] && p.posicao.n >= 1 && p.posicao.n <= 100 && DATA.test(p.posicao.data))) diz("posicao", "A posição precisa ser um número de 1 a 100, com data.");
    return e;
  }
  function oferta(o, tag) {
    const e = [], diz = (c, m) => e.push({ campo: c, msg: m });
    if (!o.titulo) diz("titulo", "Escreva o título."); if (!o.texto) diz("texto", "Escreva uma linha sobre a oferta."); if (!DATA.test(o.ate || "")) diz("ate", "Escolha até quando a oferta vale.");
    if ((o.titulo || "").length > 60) diz("titulo", "Passou de 60 letras."); if ((o.texto || "").length > 110) diz("texto", "Passou de 110 letras.");
    if (/R\$|\d\s*reais\b|\d\s*%/i.test(o.titulo + " " + o.texto)) diz("texto", "Tire o valor ou a porcentagem: eles mudam na loja.");
    if (o.loja === "ml") { const r = lerML(o.link); if (r.erro || r.link !== o.link) diz("link", r.erro || "Deixe só o link.") }
    else { const u = url(o.link || ""); if (!u || u.hostname !== "www.amazon.com.br" || u.searchParams.get("tag") !== tag) diz("link", `O link precisa ser da amazon.com.br com o identificador ${tag}.`) }
    return e;
  }
  // qualquer página da Amazon (oferta, categoria, produto) com o ID de Associado certo
  function paginaAmazon(texto, tag) {
    const u = url(enderecos(texto)[0] || ""); if (!u) return { erro: "Cole o endereço da página de ofertas." };
    if (/^(amzn\.(to|eu|com)|a\.co|link\.amazon)$/.test(u.hostname)) return { erro: "Este é um link curto. Abra ele, copie o endereço completo e cole aqui." };
    if (!/(^|\.)amazon\.com\.br$/.test(u.hostname)) return { erro: "Este link não é da amazon.com.br." };
    const a = lerAmazon(texto); if (a.asin) return { link: `https://www.amazon.com.br/dp/${a.asin}?tag=${tag}` };
    u.protocol = "https:"; u.hostname = "www.amazon.com.br"; u.hash = ""; for (const k of ["ref", "ref_", "linkCode", "linkId", "ascsubtag", "camp", "creative", "pf_rd_r", "pf_rd_p", "pd_rd_r", "pd_rd_w", "pd_rd_wg"]) u.searchParams.delete(k);
    u.searchParams.set("tag", tag); return { link: u.href };
  }
  return { anuncioShopee, ASIN, LIMITES, lerAmazon, lerML, paginaAmazon, proibido, slug, produto, oferta };
})();
if (typeof module !== "undefined") module.exports = REGRAS;
