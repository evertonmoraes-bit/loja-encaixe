/* Painel da loja: edita dados/loja.json (produtos, links, categorias e ofertas) e publica no GitHub.
   A chave de acesso fica só no aparelho de quem usa. Nada entra na página como código: todo texto é posto como texto. */
(() => {
  "use strict";
  if (window.top !== window.self) { document.documentElement.hidden = true; return }   // não abre dentro de outro site

  const DONO = "evertonmoraes-bit", REPO = "loja-encaixe", RAMO = "Save", ARQ = "dados/loja.json", API = `https://api.github.com/repos/${DONO}/${REPO}`;
  const NOVA_CHAVE = `https://github.com/settings/personal-access-tokens/new?name=${encodeURIComponent("Painel da Loja Encaixe")}&description=${encodeURIComponent("Publicar produtos, links e imagens pelo painel da loja")}&target_name=${DONO}&expires_in=90&contents=write`;
  const VALE = 14, COLECOES = ["produtos", "departamentos", "comodos", "ofertas"];
  const VITRINES = [["achadinhos", "Achadinhos"], ["tendencias", "Tendências: verão"], ["aulas", "Tendências: volta às aulas"]];

  const $ = id => document.getElementById(id), tela = $("tela");
  const hoje = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }), BR = d => String(d).split("-").reverse().join("/");
  const soma = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
  const copia = x => JSON.parse(JSON.stringify(x)), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b), n1 = (n, um, mais) => `${n} ${n === 1 ? um : mais}`;
  const semAcento = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const espera = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- montar a tela ---------- */
  const SO_PROP = new Set(["value", "checked", "disabled", "hidden", "textContent", "selected"]);
  function h(tag, at = {}, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(at)) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (SO_PROP.has(k)) e[k] = v; else e.setAttribute(k, v === true ? "" : v);
    }
    e.append(...filhos.flat(3).filter(x => x != null && x !== false && x !== "")); return e;
  }
  const fora = (href, ...f) => h("a", { href: /^https:\/\//.test(href) ? href : "#", target: "_blank", rel: "noopener noreferrer", class: "seta" }, ...f);
  const botao = (texto, onclick, classe = "linha") => h("button", { type: "button", class: "btn peq " + classe, onclick }, texto);
  let tRecado; const recado = t => { const r = $("recado"); r.textContent = t; r.hidden = false; clearTimeout(tRecado); tRecado = setTimeout(() => { r.hidden = true }, 4200) };
  const duasVezes = (texto, certeza, fazer, classe) => { const b = botao(texto, () => { if (b.dataset.certo) return fazer(); b.dataset.certo = 1; b.textContent = certeza; setTimeout(() => { delete b.dataset.certo; b.textContent = texto }, 5000) }, classe); return b };
  async function copiar(texto, ok) { try { await navigator.clipboard.writeText(texto); recado(ok) } catch (_) { recado("O navegador não deixou copiar. Selecione o texto e copie.") } }

  /* ---------- guardar neste aparelho ---------- */
  const poe = (onde, k, v) => { try { v == null ? onde.removeItem(k) : onde.setItem(k, v); return true } catch (_) { return false } }, le = (onde, k) => { try { return onde.getItem(k) } catch (_) { return null } };
  const K_CHAVE = "encaixe-painel-chave", K_RASCUNHO = "encaixe-painel-rascunho", K_FORM = "encaixe-painel-form-";
  let chave = le(sessionStorage, K_CHAVE) || le(localStorage, K_CHAVE) || "", ligado = false;
  let base, dados, fotos = {}, noAr = "";

  /* ---------- o que mudou: comparação por item e por campo, para juntar com o que já estiver no GitHub ---------- */
  function diferenca(a, b) {
    const d = {};
    for (const c of COLECOES) {
      const A = new Map((a[c] || []).map(x => [x.id, x])), m = {};
      for (const x of b[c] || []) {
        const y = A.get(x.id); A.delete(x.id);
        if (!y) { m[x.id] = { novo: x }; continue }
        const muda = {}, tira = []; for (const k of Object.keys(x)) if (!igual(x[k], y[k])) muda[k] = x[k]; for (const k of Object.keys(y)) if (!(k in x)) tira.push(k);
        if (Object.keys(muda).length || tira.length) m[x.id] = { muda, tira };
      }
      for (const id of A.keys()) m[id] = { sai: 1 };
      if (Object.keys(m).length) d[c] = m;
    }
    return d;
  }
  function aplicar(loja, d) {
    for (const [c, m] of Object.entries(d)) {
      loja[c] = loja[c] || [];
      for (const [id, x] of Object.entries(m)) {
        const i = loja[c].findIndex(y => y.id === id);
        if (x.sai) { if (i >= 0) loja[c].splice(i, 1) }
        else if (x.novo) { if (i >= 0) loja[c][i] = copia(x.novo); else loja[c].push(copia(x.novo)) }
        else if (i >= 0) { Object.assign(loja[c][i], copia(x.muda)); for (const k of x.tira || []) delete loja[c][i][k] }
      }
    }
    return loja;
  }
  const NOME_CAMPO = { segmento: "linha comercial", shopee: "link da Shopee", shopeeConferida: "data de conferência", nome: "nome", dep: "categoria", comodo: "categoria", asin: "link da Amazon", busca: "busca na Amazon", ml: "link do Mercado Livre", ml_igual: "comparador", ml_prova: "comparador", resumo: "resumo", texto: "descrição", bom: "pontos fortes", confira: "o que conferir", vitrines: "vitrines", posicao: "posição nos mais vendidos", alt: "descrição da imagem", palavras: "palavras da busca", ativo: "mostrar na loja", ext: "imagem", foto: "imagem", origem: "imagem", curto: "texto curto", abre: "abertura", dicas: "dicas", titulo: "título", desc: "resumo", link: "link", ate: "prazo", loja: "loja" };
  const nomeDe = (c, id) => { const x = (dados[c] || []).find(y => y.id === id) || (base[c] || []).find(y => y.id === id) || {}; return x.nome || x.titulo || id };
  function mudancas() {
    const d = diferenca(base, dados), l = [], T = { produtos: ["Produto novo", "Produto"], departamentos: ["Categoria nova", "Categoria"], comodos: ["Cômodo novo", "Cômodo"], ofertas: ["Oferta nova", "Oferta"] };
    for (const c of COLECOES) for (const [id, x] of Object.entries(d[c] || {})) {
      const campos = x.muda ? [...new Set([...Object.keys(x.muda), ...x.tira].map(k => NOME_CAMPO[k] || k))] : [];
      if (c === "produtos" && fotos[id] && !x.novo && !campos.includes("imagem")) campos.push("imagem");
      l.push({ c, id, texto: x.novo ? `${T[c][0]}: ${nomeDe(c, id)}` : x.sai ? `${T[c][1]} retirada: ${nomeDe(c, id)}` : `${nomeDe(c, id)}: ${campos.join(", ")}` });
    }
    for (const id of Object.keys(fotos)) if (!l.some(x => x.c === "produtos" && x.id === id) && dados.produtos.some(p => p.id === id)) l.push({ c: "produtos", id, texto: `${nomeDe("produtos", id)}: imagem` });
    return l;
  }
  function guardar(msg) {
    const coube = poe(localStorage, K_RASCUNHO, mudancas().length ? JSON.stringify({ d: diferenca(base, dados), fotos }) : null);
    barra(); if (msg) recado(coube ? msg : "Este aparelho ficou sem espaço. Publique antes de fechar a página.");
  }
  function barra() {
    const n = mudancas().length; $("barra").hidden = !n || location.hash.startsWith("#publicar"); $("barra-texto").textContent = n ? n1(n, "mudança para publicar", "mudanças para publicar") : ""; document.body.classList.toggle("com-barra", !$("barra").hidden);
    const e = $("estado"); e.textContent = ligado ? "Conectado" : chave ? "Conferir chave" : "Sem chave"; e.classList.toggle("ok", ligado);
  }

  /* ---------- GitHub ---------- */
  class Falha extends Error { constructor(status, msg) { super(msg); this.status = status } }
  const ERROS = { 0: "Sem conexão com o GitHub. Confira a internet e tente de novo.", 401: "O GitHub não aceitou a chave. Ela pode ter vencido: crie outra em Chave.", 403: "A chave não tem permissão para publicar. Crie outra com Contents em “Read and write”.", 404: "A chave não enxerga a loja. Ao criar, marque o repositório loja-encaixe." };
  async function api(caminho, corpo, { metodo, bruto, livre } = {}) {
    let r;
    try {
      r = await fetch(API + (caminho ? "/" + caminho : ""), {
        method: metodo || (corpo ? "POST" : "GET"), cache: "no-store", body: corpo ? JSON.stringify(corpo) : undefined,
        headers: { Accept: bruto ? "application/vnd.github.raw+json" : "application/vnd.github+json", ...(chave && !livre ? { Authorization: "Bearer " + chave } : {}), ...(corpo ? { "Content-Type": "application/json" } : {}) },
      });
    } catch (_) { throw new Falha(0, ERROS[0]) }
    if (!r.ok) throw new Falha(r.status, ERROS[r.status] || `O GitHub respondeu com o erro ${r.status}. Tente de novo em alguns minutos.`);
    return bruto ? r.text() : r.json();
  }
  let dono = "";   // endereço de e-mail público do GitHub (noreply): o e-mail de verdade não aparece nas publicações
  async function conferirChave() {
    const repo = await api(""); if (!repo.owner) throw new Falha(404, ERROS[404]);
    await api("git/blobs", { content: "teste do painel", encoding: "utf-8" });   // teste de gravação: cria um texto solto, que não entra na loja
    dono = `${repo.owner.id}+${repo.owner.login}@users.noreply.github.com`; ligado = true;
  }
  const lerLoja = async ref => JSON.parse(await api(`contents/${ARQ}?ref=${ref}`, null, { bruto: 1 }));
  const lerNoAr = async () => { const r = await fetch(`../${ARQ}?t=${Date.now()}`, { cache: "no-store" }); if (!r.ok) throw new Falha(r.status, "Não consegui abrir os dados da loja."); return r.json() };

  function errosDeTudo() {
    const e = [], d = diferenca(base, dados), tag = TAG;
    for (const id of Object.keys(d.produtos || {})) { const p = dados.produtos.find(x => x.id === id); if (p) for (const x of REGRAS.produto(p, dados)) e.push(`${p.nome || id}: ${x.msg}`) }
    for (const id of Object.keys(d.ofertas || {})) { const o = dados.ofertas.find(x => x.id === id); if (o) for (const x of REGRAS.oferta(o, tag)) e.push(`${o.titulo || id}: ${x.msg}`) }
    return e;
  }
  async function publicar(passo) {
    const lista = mudancas(), erros = errosDeTudo(); if (erros.length) throw new Falha(-1, erros.slice(0, 4).join(" "));
    if (!ligado) { passo("Conferindo a chave…"); await conferirChave() }
    const d = diferenca(base, dados), arvore = [];
    for (const [id, f] of Object.entries(fotos)) for (const t of [320, 640, 1000]) { passo("Enviando as imagens…"); const b = await api("git/blobs", { content: f[t], encoding: "base64" }); arvore.push({ path: `img/produtos/${id}-${t}.${f.ext}`, mode: "100644", type: "blob", sha: b.sha }) }
    const quem = { name: "Painel da Loja Encaixe", email: dono };
    const titulo = `Painel: ${n1(lista.length, "mudança", "mudanças")} na loja`, mensagem = `${titulo}\n\n${lista.slice(0, 40).map(x => "- " + x.texto).join("\n")}${lista.length > 40 ? `\n- e mais ${lista.length - 40}` : ""}\n`;
    for (let vez = 1; ; vez++) {   // se alguém publicou nesse meio-tempo, junta de novo com a versão mais nova
      passo("Gravando no GitHub…");
      const pai = (await api(`git/ref/heads/${RAMO}`)).object.sha, com = await api(`git/commits/${pai}`), loja = aplicar(await lerLoja(pai), d);
      loja.versao = (loja.versao || 0) + 1; loja.atualizado = hoje(); for (const id of Object.keys({ ...d.produtos, ...fotos })) { const p = loja.produtos.find(x => x.id === id); if (p) p.mudou = hoje() }
      const nova = await api("git/trees", { base_tree: com.tree.sha, tree: [{ path: ARQ, mode: "100644", type: "blob", content: JSON.stringify(loja, null, 1) + "\n" }, ...arvore] });
      const c = await api("git/commits", { message: mensagem, tree: nova.sha, parents: [pai], author: quem, committer: quem });
      try { await api(`git/refs/heads/${RAMO}`, { sha: c.sha, force: false }, { metodo: "PATCH" }) } catch (e) { if (vez < 4 && (e.status === 422 || e.status === 409)) { await espera(700 * vez); continue } throw e }
      base = loja; dados = copia(loja); fotos = {}; guardar(); noAr = `Dados de ${BR(base.atualizado)}, versão ${base.versao}.`; return { versao: loja.versao, sha: c.sha };
    }
  }
  // espera a loja no ar mostrar a versão nova; se a conferência automática barrar, avisa
  async function acompanhar(r, passo) {
    for (let i = 0; i < 45; i++) {
      await espera(i ? 9000 : 15000);
      try { const v = await lerNoAr(); if (v.versao >= r.versao) return true } catch (_) { }
      if (i > 3 && i % 4 === 0) try { const run = (await api(`actions/runs?branch=${RAMO}&per_page=5`, null, { livre: 1 })).workflow_runs.find(x => x.head_sha === r.sha); if (run && run.status === "completed" && run.conclusion === "failure") return false } catch (_) { }
      passo(`Publicado no GitHub. A loja está sendo montada (${i < 6 ? "costuma levar de 1 a 2 minutos" : "está demorando mais que o normal"})…`);
    }
    return null;
  }

  /* ---------- formulários ---------- */
  // c: campo, r: rótulo, t: tipo, v: valor. O que está sendo digitado fica guardado: trocar de aplicativo não perde nada.
  function formulario(id, blocos, { guardar: aoGuardar, texto = "Guardar", extra }) {
    const K = K_FORM + id, antes = JSON.parse(le(sessionStorage, K) || "null") || {}, campos = {}, partes = [];
    delete antes.shopee;  // Toda confirmação de vínculo precisa ser explícita na ficha atual.
    const lerCampo = f => f.t === "caixas" ? [...f.el.querySelectorAll("input:checked")].map(i => i.value) : f.t === "marca" ? f.el.checked : f.t === "linhas" ? f.el.value.split("\n").map(x => x.trim()).filter(Boolean) : f.el.value.trim();
    const ler = () => Object.fromEntries(Object.values(campos).map(f => [f.c, lerCampo(f)]));
    const erro = (f, msg) => { f.erro.textContent = msg || ""; f.erro.hidden = !msg; if (f.el.setAttribute && f.t !== "caixas") f.el.setAttribute("aria-invalid", msg ? "true" : "false") };
    const olha = f => { if (!f.olha) return; const r = f.olha(lerCampo(f)); erro(f, r && r.erro); f.nota.textContent = (r && r.ok) || ""; f.nota.hidden = !(r && r.ok) };
    const mexeu = f => { poe(sessionStorage, K, JSON.stringify(ler())); erro(f, ""); if (f.conta) f.conta.textContent = `${f.t === "linhas" ? "" : f.el.value.length + " de " + f.max}`; olha(f) };
    for (const b of blocos) {
      const nos = [];
      for (const f of b.campos || []) {
        if (f instanceof Node) { nos.push(f); continue }
        const v = f.c in antes ? antes[f.c] : f.v, idc = `f-${f.c}`, comum = { id: idc, onchange: () => mexeu(f), oninput: () => mexeu(f), "aria-describedby": `${idc}-x`, placeholder: f.ex };
        f.t = f.t || "texto"; campos[f.c] = f;
        f.el = f.t === "area" || f.t === "linhas" ? h("textarea", { ...comum, rows: f.l || 3, value: f.t === "linhas" ? [].concat(v || []).join("\n") : v || "" })
          : f.t === "lista" ? h("select", comum, f.ops.map(o => o.grupo ? h("optgroup", { label: o.grupo }, o.ops.map(([k, t]) => h("option", { value: k, selected: k === v }, t))) : h("option", { value: o[0], selected: o[0] === (v || "") }, o[1])))
          : f.t === "caixas" ? h("div", { class: "p-caixas", role: "group", "aria-label": f.r }, f.ops.map(([k, t]) => h("label", {}, h("input", { type: "checkbox", value: k, checked: (v || []).includes(k), onchange: () => mexeu(f) }), t)))
          : f.t === "marca" ? h("input", { ...comum, type: "checkbox", checked: !!v })
          : h("input", { ...comum, type: f.t === "data" ? "date" : f.t === "numero" ? "number" : "text", value: v == null ? "" : v, min: f.min, autocomplete: "off", ...(f.t === "link" ? { inputmode: "url", autocapitalize: "off", spellcheck: "false" } : {}) });
        f.erro = h("em", { class: "p-erro", hidden: true }); f.nota = h("em", { class: "p-ok", hidden: true }); f.conta = f.max ? h("small", { class: "p-conta" }, `${(v || "").length} de ${f.max}`) : null;
        const pe = h("span", { class: "p-pe", id: `${idc}-x` }, f.erro, f.nota, f.dica && h("small", {}, f.dica), f.conta);
        nos.push(f.t === "marca" ? h("div", { class: "campo marca" }, h("label", {}, f.el, h("span", {}, f.r)), pe) : h("div", { class: "campo" }, f.t === "caixas" ? h("span", {}, f.r) : h("label", { for: idc }, f.r), f.colar ? h("div", { class: "p-colagem" }, f.el, h("button", { type: "button", class: "btn peq linha", onclick: async () => { try { f.el.value = await navigator.clipboard.readText(); mexeu(f) } catch (_) { f.el.focus(); recado("Toque no campo e escolha Colar.") } } }, "Colar")) : f.el, pe));
        olha(f);
      }
      partes.push(b.titulo ? h("fieldset", { class: "p-bloco" }, h("legend", {}, b.titulo), b.dica && h("p", { class: "p-dica" }, b.dica), nos) : h("div", { class: "p-bloco solto" }, nos));
    }
    const limpar = () => poe(sessionStorage, K, null);
    const form = h("form", { class: "p-form", novalidate: true, onsubmit: async e => {
      e.preventDefault(); for (const f of Object.values(campos)) erro(f, "");
      const erros = (await aoGuardar(ler(), limpar)) || []; let primeiro;
      for (const x of erros) { const f = campos[x.campo]; if (f) { if (f.erro.hidden) erro(f, x.msg); primeiro = primeiro || f } else recado(x.msg) }
      if (primeiro) { (primeiro.t === "caixas" ? primeiro.el.querySelector("input") : primeiro.el).focus(); recado("Falta acertar: " + primeiro.r.toLowerCase()) }
    } }, Object.keys(antes).length ? h("p", { class: "p-aviso" }, "Recuperei o que você estava digitando. ", h("button", { type: "button", class: "p-link", onclick: () => { limpar(); abrir() } }, "Começar de novo")) : null, partes, h("div", { class: "p-acoes" }, h("button", { type: "submit", class: "btn escura" }, texto), extra));
    return form;
  }

  /* ---------- imagens ---------- */
  async function carregarImagem(arquivo) {
    if (!/^image\/(jpeg|png|webp)$/.test(arquivo.type)) throw new Falha(-1, "Use uma imagem JPG, PNG ou WebP."); if (arquivo.size > 25e6) throw new Falha(-1, "A imagem passa de 25 MB. Escolha uma menor.");
    const u = URL.createObjectURL(arquivo), i = new Image(); i.src = u; try { await i.decode() } catch (_) { throw new Falha(-1, "Não consegui abrir essa imagem.") } finally { setTimeout(() => URL.revokeObjectURL(u), 1000) } return i;
  }
  async function preparar(img, inteira) {   // quadrada, em três tamanhos; refazer a imagem também apaga local e aparelho gravados na foto
    const W = img.naturalWidth, H = img.naturalHeight, saida = {}; let ext = "webp";
    const desenha = t => { const c = h("canvas", { width: t, height: t }), x = c.getContext("2d"), k = inteira ? t / Math.max(W, H) : t / Math.min(W, H); x.fillStyle = "#EEF2F7"; x.fillRect(0, 0, t, t); x.imageSmoothingQuality = "high"; x.drawImage(img, (t - W * k) / 2, (t - H * k) / 2, W * k, H * k); return c };
    const blob = (c, tipo, q) => new Promise(r => c.toBlob(r, tipo, q)), b64 = b => new Promise((r, x) => { const f = new FileReader(); f.onload = () => r(String(f.result).split(",")[1]); f.onerror = x; f.readAsDataURL(b) });
    const teste = await blob(h("canvas", { width: 2, height: 2 }), "image/webp", .8); if (!teste || teste.type !== "image/webp") ext = "jpg";   // iPhone não grava WebP
    for (const t of [320, 640, 1000]) saida[t] = await b64(await blob(desenha(t), ext === "webp" ? "image/webp" : "image/jpeg", .84));
    return { ext, ...saida };
  }
  const verFoto = (p, t = 320) => fotos[p.id] ? `data:image/${fotos[p.id].ext === "jpg" ? "jpeg" : "webp"};base64,${fotos[p.id][t]}` : `../img/produtos/${p.foto || p.id}-${t}.${p.foto ? "webp" : p.ext || "webp"}`;
  const mini = p => h("img", { src: verFoto(p), alt: "", width: 64, height: 64, loading: "lazy" });

  /* ---------- telas ---------- */
  const ativos = () => dados.produtos.filter(p => p.ativo !== false), catNome = p => ((p.dep ? dados.departamentos : dados.comodos).find(c => c.id === (p.dep || p.comodo)) || {}).nome || "sem categoria";
  const cabeca = (t, sub, ...acoes) => h("div", { class: "p-cab" }, h("div", {}, h("h1", { tabindex: "-1" }, t), sub && h("p", {}, sub)), acoes.length ? h("div", { class: "p-cab-ac" }, acoes) : null);
  const vencePos = () => { const l = ativos().filter(p => p.posicao).map(p => p.posicao.data).sort(); return l.length ? soma(l[l.length - 1], VALE) : "" };

  function inicio() {
    const a = ativos(), ml = a.filter(p => p.ml), falta = a.filter(p => !p.ml && p.ml_igual === "sim"), cmp = a.filter(p => p.asin && p.ml && p.ml_igual === "sim"), of = dados.ofertas.filter(o => o.ate >= hoje()), v = vencePos();
    const num = (n, t, u) => h("a", { href: u }, h("b", {}, String(n)), h("span", {}, t)), tarefa = (t, d, u, b) => h("li", {}, h("div", {}, h("b", {}, t), h("p", {}, d)), h("a", { class: "btn peq escura", href: u }, b));
    const l = [];
    if (!ligado) l.push(tarefa(chave ? "Confira a chave" : "Crie a chave do painel", "É ela que deixa este aparelho publicar na loja. Vale por 90 dias; depois é só criar outra.", "#chave", chave ? "Conferir" : "Criar chave"));
    if (falta.length) l.push(tarefa("Coloque os links do Mercado Livre", `${n1(falta.length, "produto já tem", "produtos já têm")} o mesmo modelo conferido por lá. Falta o link da sua conta para o botão aparecer.`, "#ml", "Colocar links"));
    if (v && v < soma(hoje(), 4)) l.push(tarefa("Atualize os mais vendidos", v < hoje() ? "As posições passaram de 14 dias e já saíram da loja." : `As posições saem da loja em ${BR(v)}.`, "#mais", "Atualizar"));
    if (!of.length) l.push(tarefa("Cadastre uma oferta", "Viu uma boa página de ofertas? Coloque o link com a data final. Ela sai sozinha quando acabar.", "#ofertas", "Cadastrar"));
    return [cabeca("Painel da loja", noAr, h("a", { class: "btn escura", href: "#novo" }, "Adicionar produto")),
      h("div", { class: "p-num" }, num(a.length, "produtos na loja", "#produtos"), num(ml.length, "com link do Mercado Livre", "#ml"), num(cmp.length, "no comparador", "#ml"), num(of.length, of.length === 1 ? "oferta no ar" : "ofertas no ar", "#ofertas")),
      h("h2", {}, "O que fazer agora"), l.length ? h("ul", { class: "p-tarefas" }, l) : h("p", { class: "p-dica" }, "Tudo em dia por aqui.")];
  }

  /* chave */
  function telaChave() {
    const campo = h("input", { type: "password", id: "f-chave", autocomplete: "off", spellcheck: "false", placeholder: "github_pat_…" }), lembrar = h("input", { type: "checkbox", id: "f-lembrar", checked: !!le(localStorage, K_CHAVE) }), msg = h("p", { class: "p-erro", role: "status", hidden: true });
    const conectar = async e => {
      e.preventDefault(); const t = campo.value.trim() || chave; if (!t) { campo.focus(); return }
      if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(t)) { msg.textContent = "Isso não parece a chave do GitHub. Ela começa com github_pat_."; msg.hidden = false; return }
      const b = e.target.querySelector("button"); b.disabled = true; b.textContent = "Conferindo…"; msg.hidden = true; chave = t;
      try { await conferirChave(); poe(sessionStorage, K_CHAVE, t); poe(localStorage, K_CHAVE, lembrar.checked ? t : null); campo.value = ""; await recarregar(); recado("Conectado. Você já pode publicar."); location.hash === "#chave" ? abrir() : 0 }
      catch (x) { ligado = false; chave = ""; poe(sessionStorage, K_CHAVE, null); poe(localStorage, K_CHAVE, null); msg.textContent = x.message; msg.hidden = false; b.disabled = false; b.textContent = "Conectar"; barra() }
    };
    if (ligado) return [cabeca("Chave do painel", "Este aparelho está conectado e pode publicar na loja."),
      h("div", { class: "p-acoes" }, botao("Sair deste aparelho", () => { chave = ""; ligado = false; poe(sessionStorage, K_CHAVE, null); poe(localStorage, K_CHAVE, null); barra(); abrir(); recado("A chave saiu deste aparelho.") }), fora("https://github.com/settings/personal-access-tokens", "Ver ou apagar a chave no GitHub")),
      h("p", { class: "p-dica" }, "Perdeu o celular ou desconfia de alguém? Apague a chave no GitHub e crie outra: a antiga para de funcionar na hora.")];
    return [cabeca("Chave do painel", "A loja mora no GitHub. A chave deixa este aparelho publicar nela, e só nela."),
      h("ol", { class: "p-passos" },
        h("li", {}, h("b", {}, "Abra a página da chave"), h("p", {}, "Entre com a sua conta do GitHub. O nome, o prazo de 90 dias e a permissão já vêm preenchidos."), fora(NOVA_CHAVE, "Abrir o GitHub")),
        h("li", {}, h("b", {}, "Escolha só esta loja"), h("p", {}, "Em “Repository access”, marque “Only select repositories” e escolha loja-encaixe.")),
        h("li", {}, h("b", {}, "Confira a permissão"), h("p", {}, "Em “Permissions”, a linha “Contents” precisa estar em “Read and write”.")),
        h("li", {}, h("b", {}, "Gere e copie"), h("p", {}, "Toque em “Generate token” e copie o código que aparece. Ele só é mostrado uma vez.")),
        h("li", {}, h("b", {}, "Cole aqui"), h("form", { class: "p-form", onsubmit: conectar }, h("div", { class: "campo" }, h("label", { for: "f-chave" }, "Chave"), campo), h("div", { class: "campo marca" }, h("label", {}, lembrar, h("span", {}, "Lembrar neste aparelho (só no seu)"))), msg, h("button", { class: "btn escura", type: "submit" }, "Conectar")))),
      h("p", { class: "p-aviso" }, "Não mande a chave por mensagem, nem para quem ajuda com o site. Quem tem a chave pode mudar a loja."),
      h("p", { class: "p-dica" }, "Sem a chave você já pode preparar tudo. As mudanças ficam neste aparelho até publicar.")];
  }

  /* Mercado Livre */
  const paginaML = p => p.ml_pagina || "https://lista.mercadolivre.com.br/" + encodeURIComponent(semAcento(p.busca || p.nome).replace(/[^a-z0-9]+/g, "-"));
  const poeML = (p, link) => { p.ml = link; if (link && p.asin && p.ml_igual === "sim" && !p.ml_prova) p.ml_prova = "Mesma marca e mesmo modelo, conferidos nos dois anúncios." };
  function cartaoML(p) {
    const saida = h("p", { class: "p-pe", role: "status" }), campo = h("input", { type: "text", inputmode: "url", autocapitalize: "off", spellcheck: "false", autocomplete: "off", value: p.ml || "", placeholder: "Cole aqui o link de afiliado", "aria-label": `Link de afiliado do Mercado Livre: ${p.nome}` });
    const igualdade = h("div", { class: "campo marca" }, h("label", {}, h("input", { type: "checkbox", checked: p.ml_igual === "sim", onchange: e => { p.ml_igual = e.target.checked ? "sim" : "quase"; if (e.target.checked && !p.ml_prova) p.ml_prova = "Mesma marca e mesmo modelo, conferidos nos dois anúncios."; guardar("Guardado. Falta publicar."); estado() } }), h("span", {}, "Conferi: marca, modelo, cor e tamanho são os mesmos da Amazon")));
    const estado = () => { const ok = !!p.ml; saida.replaceChildren(ok ? h("em", { class: "p-ok" }, p.asin && p.ml_igual === "sim" ? "Link guardado. Entra no comparador." : "Link guardado.") : p.ml_nota ? h("small", {}, p.ml_nota) : p.ml_igual === "nao" ? h("small", {}, "Não achamos o mesmo modelo lá. Se você achar, cole o link.") : ""); igualdade.hidden = !(ok && p.asin && (base.produtos.find(x => x.id === p.id) || {}).ml_igual !== "sim") };
    const usar = t => {
      if (!t.trim()) { if (p.ml) { p.ml = ""; guardar("Link retirado. Falta publicar.") } estado(); return }
      const r = REGRAS.lerML(t, PERFIL_ML); if (r.erro) { saida.replaceChildren(h("em", { class: "p-erro" }, r.erro)); return }
      const outro = dados.produtos.find(x => x.id !== p.id && x.ml === r.link); if (outro) { saida.replaceChildren(h("em", { class: "p-erro" }, `Este link já está em ${outro.nome}.`)); return }
      campo.value = r.link; if (r.link !== p.ml) { poeML(p, r.link); guardar("Guardado. Falta publicar.") } estado();
    };
    campo.addEventListener("change", () => usar(campo.value)); campo.addEventListener("paste", () => setTimeout(() => usar(campo.value)));
    estado();
    return h("li", { class: "p-ml", "data-nome": semAcento(p.nome + " " + p.palavras) }, mini(p), h("div", {}, h("b", {}, p.nome), h("div", { class: "p-linha" }, fora(paginaML(p), p.ml_pagina ? "Abrir no Mercado Livre" : "Procurar no Mercado Livre"))), h("div", { class: "p-colagem" }, campo, h("button", { type: "button", class: "btn peq linha", onclick: async () => { try { const t = await navigator.clipboard.readText(); campo.value = t; usar(t) } catch (_) { campo.focus(); recado("Toque no campo e escolha Colar.") } } }, "Colar")), saida, igualdade);
  }
  let filtroML = "falta";
  function telaML() {
    const peso = p => (p.ml_igual === "sim" ? 0 : p.ml_pagina ? 1000 : p.asin ? 2000 : 3000) + (p.posicao ? p.posicao.n : 500), todos = ativos().sort((a, b) => peso(a) - peso(b)), com = todos.filter(p => p.ml).length;
    const lista = h("ul", { class: "p-lista" }), busca = h("input", { type: "search", placeholder: "Procurar produto", "aria-label": "Procurar produto", oninput: () => mostrar() }), mais = h("div", { class: "mais-linha" }); let limite = 20;
    const FIL = [["falta", "Sem link"], ["tem", "Com link"], ["todos", "Todos"]], seg = h("div", { class: "filtros", role: "group", "aria-label": "Mostrar" }, FIL.map(([k, t]) => h("button", { type: "button", "aria-pressed": String(k === filtroML), onclick: e => { filtroML = k; limite = 20; for (const b of seg.children) b.setAttribute("aria-pressed", String(b === e.currentTarget)); mostrar() } }, t)));
    const mostrar = () => { const q = semAcento(busca.value).split(/\s+/).filter(Boolean), l = todos.filter(p => (filtroML === "todos" || !!p.ml === (filtroML === "tem")) && q.every(x => semAcento(p.nome + " " + p.palavras).includes(x))); lista.replaceChildren(...l.slice(0, limite).map(cartaoML)); if (!l.length) lista.append(h("li", { class: "p-dica" }, filtroML === "tem" ? "Nenhum produto com link ainda." : "Nada por aqui.")); mais.replaceChildren(...(l.length > limite ? [botao(`Mostrar mais (${l.length - limite})`, () => { limite += 20; mostrar() })] : [])) };
    mostrar();
    return [cabeca("Links do Mercado Livre", `${com} de ${todos.length} produtos com o seu link. O botão só aparece na loja quando há um link gerado na sua conta.`),
      h("details", { class: "p-ajuda" }, h("summary", {}, "Como gerar o link pelo celular"), h("ol", {}, h("li", {}, "Toque em “Abrir no Mercado Livre” no produto. Confira se é o mesmo modelo."), h("li", {}, "No aplicativo, com a sua conta de afiliado, toque em Compartilhar e copie o link."), h("li", {}, "Volte aqui e toque em Colar. O link é guardado como veio, com o seu identificador."))),
      emLote(todos), seg, h("div", { class: "p-busca" }, busca), lista, mais];
  }
  function emLote(todos) {   // vários de uma vez, pelo Gerador de Links do portal de afiliados
    const l = todos.filter(p => p.ml_pagina && !p.ml && p.ml_igual === "sim"); if (l.length < 2) return null; const N = 20, grupos = Array.from({ length: Math.ceil(l.length / N) }, (_, i) => l.slice(i * N, i * N + N));
    const qual = h("select", { "aria-label": "Grupo de produtos", onchange: () => previa.replaceChildren() }, grupos.map((g, i) => h("option", { value: String(i) }, `Produtos ${i * N + 1} a ${i * N + g.length}`))), area = h("textarea", { rows: 5, "aria-label": "Links gerados", placeholder: "Cole aqui os links gerados, na mesma ordem", spellcheck: "false" }), previa = h("div", { role: "status" });
    const conferir = () => {
      const g = grupos[+qual.value], links = (area.value.match(/https?:\/\/[^\s"'<>,;]+/gi) || []).map(x => REGRAS.lerML(x, PERFIL_ML)).filter(x => x.link).map(x => x.link).filter((x, i, t) => t.indexOf(x) === i);
      if (links.length !== g.length) { previa.replaceChildren(h("p", { class: "p-erro" }, `Achei ${n1(links.length, "link de afiliado", "links de afiliado")} e este grupo tem ${g.length} produtos. Cole todos, na mesma ordem em que copiou.`)); return }
      previa.replaceChildren(h("p", { class: "p-dica" }, "Confira os pares antes de guardar. Na dúvida, abra um ou dois links."), h("ul", { class: "p-pares" }, g.map((p, i) => h("li", {}, mini(p), h("span", {}, h("b", {}, p.nome), h("small", {}, links[i]))))), h("button", { type: "button", class: "btn escura", onclick: () => { g.forEach((p, i) => poeML(p, links[i])); guardar(`${g.length} links guardados. Falta publicar.`); abrir() } }, `Guardar os ${g.length} links`));
    };
    return h("details", { class: "p-ajuda" }, h("summary", {}, "Gerar vários de uma vez, pelo computador"), h("ol", {},
      h("li", {}, "Escolha o grupo e copie os endereços. ", h("div", { class: "p-linha" }, qual, botao("Copiar endereços", () => copiar(grupos[+qual.value].map(p => p.ml_pagina).join("\n"), `${grupos[+qual.value].length} endereços copiados.`)))),
      h("li", {}, "No portal de afiliados do Mercado Livre, abra o Gerador de Links, cole e gere. ", fora("https://www.mercadolivre.com.br/l/afiliados-gere-seus-links", "Ver como funciona")),
      h("li", {}, "Cole aqui o resultado, na mesma ordem.", area, h("div", { class: "p-linha" }, botao("Conferir", conferir)), previa)));
  }

  /* produtos */
  const opsCat = () => [{ grupo: "Departamentos", ops: dados.departamentos.map(d => ["dep:" + d.id, d.nome]) }, { grupo: "Organização por cômodo", ops: dados.comodos.map(d => ["comodo:" + d.id, d.nome]) }];
  let buscaP = "", catP = "";
  function telaProdutos() {
    const lista = h("ul", { class: "p-lista" }), mais = h("div", { class: "mais-linha" }); let limite = 30;
    const mostrar = () => {
      const q = semAcento(buscaP).split(/\s+/).filter(Boolean), l = dados.produtos.filter(p => (!catP || catP === (p.dep ? "dep:" + p.dep : "comodo:" + p.comodo) || (catP === "fora" && p.ativo === false)) && q.every(x => semAcento(p.nome + " " + p.palavras).includes(x)));
      lista.replaceChildren(...l.slice(0, limite).map(p => h("li", { class: "p-prod" }, mini(p), h("a", { href: "#produto/" + p.id }, h("b", {}, p.nome), h("small", {}, [catNome(p), p.asin ? "Amazon: produto" : p.busca && "Amazon: busca", p.ml && "Mercado Livre", p.shopee && "Shopee", p.ativo === false && "fora da loja"].filter(Boolean).join(" · "))))));
      if (!l.length) lista.append(h("li", { class: "p-dica" }, "Nenhum produto com esse filtro.")); mais.replaceChildren(...(l.length > limite ? [botao(`Mostrar mais (${l.length - limite})`, () => { limite += 40; mostrar() })] : []));
    };
    mostrar();
    return [cabeca("Produtos", `${n1(ativos().length, "produto", "produtos")} na loja. Toque em um para editar.`, h("a", { class: "btn escura", href: "#novo" }, "Adicionar produto")),
      h("div", { class: "p-busca dupla" }, h("input", { type: "search", value: buscaP, placeholder: "Procurar produto", "aria-label": "Procurar produto", oninput: e => { buscaP = e.target.value; mostrar() } }), h("select", { "aria-label": "Categoria", onchange: e => { catP = e.target.value; mostrar() } }, h("option", { value: "" }, "Todas as categorias"), opsCat().map(g => h("optgroup", { label: g.grupo }, g.ops.map(([k, t]) => h("option", { value: k, selected: k === catP }, t)))), h("option", { value: "fora", selected: catP === "fora" }, "Fora da loja"))), lista, mais];
  }
  const ORIGENS = [["", "Escolha"], ["Foto feita por nós", "Foto feita por mim"], ["Imagem criada pela Encaixe", "Imagem criada por mim ou para a Encaixe"], ["Imagem cedida pela marca, com autorização", "Cedida pela marca, com autorização"], ["Imagem de banco com licença de uso", "Banco de imagens, com licença"]];
  function telaProduto(id, oferta) {
    const editorial = oferta && typeof LOTE_SHOPEE!=="undefined" ? LOTE_SHOPEE.rascunho(oferta) : null;
    const novo = !id, p = novo ? { id: "", nome: oferta?.nome || "", ml: "", bom: [], confira: [], combina: [], vitrines: [], posicao: null, ...editorial } : dados.produtos.find(x => x.id === id); if (!p) return [cabeca("Produto não encontrado"), h("a", { class: "btn linha", href: "#produtos" }, "Ver os produtos")];
    let nova = null, original = null;   // imagem escolhida agora
    const ver = h("img", { class: "p-foto", alt: "Imagem do produto", width: 240, height: 240, src: novo ? "../img/produtos/padrao-640.webp" : verFoto(p) }), jeito = h("select", { "aria-label": "Enquadramento", hidden: true, onchange: () => refazer() }, h("option", { value: "1" }, "Mostrar a imagem inteira"), h("option", { value: "" }, "Cortar no centro")), msgFoto = h("p", { class: "p-pe", role: "status" }), semFoto = novo && h("small", {}, "Sem imagem, a loja mostra a caixa da Encaixe.");
    const refazer = async () => { nova = await preparar(original, !!jeito.value); ver.src = `data:image/${nova.ext === "jpg" ? "jpeg" : "webp"};base64,${nova[640]}` };
    const escolher = async e => { const a = e.target.files[0]; if (!a) return; try { original = await carregarImagem(a); jeito.hidden = false; if (semFoto) semFoto.hidden = true; const l = Math.min(original.naturalWidth, original.naturalHeight); jeito.value = Math.abs(original.naturalWidth / original.naturalHeight - 1) < .12 ? "" : "1"; await refazer(); msgFoto.replaceChildren(l < 600 ? h("em", { class: "p-erro" }, `Imagem pequena (${original.naturalWidth} × ${original.naturalHeight}). Pode ficar sem nitidez.`) : h("em", { class: "p-ok" }, "Imagem pronta. Diga abaixo de onde ela é.")) } catch (x) { nova = null; msgFoto.replaceChildren(h("em", { class: "p-erro" }, x.message)) } };
    const chaveFormulario = oferta ? "shopee-"+oferta.id+"/"+(oferta.vincular||"") : novo ? "novo" : p.id;
    const f = formulario(chaveFormulario, [
      { titulo: "O que é", campos: [
        { c: "nome", r: "Nome do produto", v: p.nome, max: REGRAS.LIMITES.nome, ex: "Ex.: Garrafa térmica Stanley 710 ml", dica: "Marca, modelo e medida, sem preço." },
        { c: "cat", r: "Categoria", t: "lista", v: p.dep ? "dep:" + p.dep : p.comodo ? "comodo:" + p.comodo : "", ops: [["", "Escolha"], ...opsCat()] },
        { c: "resumo", r: "Resumo", v: p.resumo, max: REGRAS.LIMITES.resumo, ex: "Uma frase com o benefício principal" },
        { c: "texto", r: "Descrição comercial", t: "area", l: 4, v: p.texto, max: REGRAS.LIMITES.texto, dica: "Para quem serve e que problema resolve. Preço, desconto e nota ficam na loja parceira." },
        { c: "bom", r: "Pontos fortes", t: "linhas", l: 4, v: p.bom, dica: "Um por linha. Só o que está na descrição oficial." },
        { c: "confira", r: "Confira antes de comprar", t: "linhas", l: 4, v: p.confira, dica: "Um por linha: medida, voltagem, o que vem na caixa." }] },
      ...(oferta ? [{ titulo: "Shopee · Encaixe "+oferta.segmento, campos:[
        h("p",{},oferta.nome+" · "+oferta.marca+" · "+oferta.modelo+" · "+oferta.quantidade+" un."),
        h("p",{class:"p-dica"},oferta.link),
        ...(!novo ? [h("strong",{},"Confira a equivalência com "+p.nome+". O endereço desta ficha e a busca da Amazon serão mantidos. Revise os textos para refletir os dois destinos.")] : []),
        { c:"shopee", t:"marca", r:"Conferi na minha conta o destino e a atribuição deste link para o produto, a variante e a quantidade acima. Verifiquei a autenticidade, a permissão e a imagem." }
      ]}] : p.shopee ? [{titulo:"Shopee",campos:[h("p",{},p.shopee),h("small",{},"Conferência registrada em "+BR(p.shopeeConferida))]}] : []),
      { titulo: "Links de afiliado", campos: [
        { c: "amazon", r: "Amazon: link do produto ou código (ASIN)", t: "link", colar: 1, v: p.asin || "", olha: t => { if (!t) return null; const r = REGRAS.lerAmazon(t, TAG); return r.asin ? { ok: `${r.aviso ? r.aviso + " " : ""}O botão vai abrir amazon.com.br/dp/${r.asin} com o identificador ${TAG}.` } : r } },
        { c: "busca", r: "Palavras para buscar na Amazon", v: p.busca, dica: "Com o link do produto, a ficha também oferece essa busca para ver outras opções. Sem o link, a busca é o destino principal." },
        { c: "ml", r: "Mercado Livre: link gerado na sua conta", t: "link", colar: 1, v: p.ml, olha: t => { if (!t) return null; const r = REGRAS.lerML(t, PERFIL_ML), o = r.link && dados.produtos.find(x => x.id !== p.id && x.ml === r.link); return o ? { erro: `Este link já está em ${o.nome}.` } : r.link ? { ok: "Link de afiliado reconhecido." } : r }, dica: "O link entra como veio. Sem ele, o botão do Mercado Livre não aparece." },
        { c: "igual", r: "Conferi: é o mesmo modelo nas duas lojas (entra no comparador)", t: "marca", v: p.ml_igual === "sim" }] },
      { titulo: "Imagem", dica: "Não use fotos copiadas dos anúncios da Amazon ou do Mercado Livre: as regras dos programas não deixam.", campos: [
        h("div", { class: "p-imagem" }, ver, h("div", {}, h("label", { class: "btn linha peq" }, novo ? "Escolher imagem" : "Trocar imagem", h("input", { class: "so-leitor", type: "file", accept: "image/jpeg,image/png,image/webp", onchange: escolher })), jeito, msgFoto, semFoto)),
        { c: "origem", r: "De onde é a imagem nova", t: "lista", v: "", ops: ORIGENS, dica: "Só precisa preencher se você escolheu uma imagem agora." },
        { c: "autorizo", r: "Tenho autorização para publicar esta imagem na loja", t: "marca", v: false },
        { c: "alt", r: "O que aparece na imagem", v: p.alt, max: REGRAS.LIMITES.alt, ex: "Ex.: Garrafa preta com alça sobre a mesa", dica: "Uma frase para quem usa leitor de tela." }] },
      { titulo: "Onde aparece", campos: [
        ...(!oferta ? [{c:"segmento",r:"Linha comercial",t:"lista",v:p.segmento||"",ops:[["","Usar a classificação editorial"], ...Object.entries(VITRINE.linhas).map(([k,n])=>[k,"Encaixe "+n])]}] : []),
        { c: "vitrines", r: "Vitrines", t: "caixas", v: p.vitrines || [], ops: VITRINES },
        { c: "palavras", r: "Outras palavras para a busca do site", v: p.palavras, max: REGRAS.LIMITES.palavras, ex: "garrafa squeeze academia" },
        { c: "ativo", r: "Mostrar na loja", t: "marca", v: p.ativo !== false }] },
    ], {
      texto: novo ? "Guardar produto" : "Guardar mudanças",
      extra: [h("a", { class: "btn linha", href: "#produtos", onclick: () => poe(sessionStorage, K_FORM + chaveFormulario, null) }, "Cancelar"), !novo && !base.produtos.some(x => x.id === p.id) ? duasVezes("Apagar", "Toque de novo para apagar", () => { dados.produtos = dados.produtos.filter(x => x.id !== p.id); delete fotos[p.id]; guardar("Produto apagado."); location.hash = "#produtos" }) : null],
      guardar: (v, limpar) => {
        const e = [], x = copia(p), [tipo, cat] = v.cat.split(":");
        if (novo) { x.id = REGRAS.slug(v.nome); for (let i = 2; dados.produtos.some(y => y.id === x.id); i++) x.id = REGRAS.slug(v.nome).slice(0, 56) + "-" + i }
        delete x.dep; delete x.comodo; if (cat) x[tipo] = cat;
        for (const c of ["nome", "resumo", "texto", "alt", "palavras", "bom", "confira", "vitrines"]) x[c] = v[c];
        if (oferta) {
          const aprovada=CENTRAL.candidato(oferta.id,dados.produtos,hoje());
          if (!v.shopee || !aprovada || aprovada.vendedorId!==oferta.vendedorId || aprovada.link!==oferta.link || aprovada.vincular!==oferta.vincular)
            e.push({campo:"shopee",msg:"Revalide o link e a oferta na Central."});
          if (!nova || !original || Math.min(original.naturalWidth,original.naturalHeight)<1000)
            e.push({campo:"autorizo",msg:"Escolha uma imagem autorizada da variante com pelo menos 1.000 px em cada lado."});
          if (!novo && (v.busca!==p.busca || v.ml || v.amazon || !v.ativo || p.id!==oferta.vincular))
            e.push({campo:"shopee",msg:"Para vincular, mantenha a ficha ativa e os destinos originais."});
          if (dados.produtos.some(y=>y.id!==p.id && REGRAS.slug(y.nome)===REGRAS.slug(x.nome)))
            e.push({campo:"nome",msg:"Já existe uma ficha com esse nome. Confira o modelo e a quantidade."});
          x.shopee=oferta.link; x.shopeeConferida=hoje();
          if (/^[1-9]\d+$/.test(oferta.id) && /^[1-9]\d+$/.test(oferta.vendedorId) && aprovada?.vendedorId===oferta.vendedorId) { x.shopeeItem=oferta.id; x.shopeeVendedor=oferta.vendedorId }
          x.segmento=REGRAS.slug(oferta.segmento);
          x.marca=oferta.marca;x.modelo=oferta.modelo;x.quantidade=oferta.quantidade;
          if(oferta.gtin)x.gtin=oferta.gtin;
        } else if(v.segmento)x.segmento=v.segmento; else delete x.segmento;
        if (v.amazon) { const r = REGRAS.lerAmazon(v.amazon, TAG); if (r.erro) e.push({ campo: "amazon", msg: r.erro }); else { if (x.asin && x.asin !== r.asin) x.posicao = null; x.asin = r.asin } } else delete x.asin;
        if (v.busca) x.busca = v.busca; else delete x.busca;
        if (v.ml) { const r = REGRAS.lerML(v.ml, PERFIL_ML); if (r.erro) e.push({ campo: "ml", msg: r.erro }); else if (dados.produtos.some(y => y.id !== x.id && y.ml === r.link)) e.push({ campo: "ml", msg: "Este link já está em outro produto." }); else x.ml = r.link } else x.ml = "";
        if (v.igual) { if (x.ml_igual !== "sim" || !x.ml_prova) { x.ml_igual = "sim"; x.ml_prova = x.ml_prova || "Mesma marca e mesmo modelo, conferidos nos dois anúncios." } } else if (x.ml_igual === "sim") x.ml_igual = "quase";
        if (v.ativo) delete x.ativo; else x.ativo = false;
        if (nova) { if (!v.origem) e.push({ campo: "origem", msg: "Diga de onde é a imagem." }); if (!v.autorizo) e.push({ campo: "autorizo", msg: "Só publique imagem que você tem autorização para usar." }); x.origem = v.origem; delete x.foto; if (nova.ext === "jpg") x.ext = "jpg"; else delete x.ext } else if (novo) x.foto = "padrao";
        for (const y of REGRAS.produto(x, dados)) if (!e.some(z => z.campo === y.campo)) e.push(y);
        if (e.length) return e;
        if (novo) dados.produtos.push(x); else dados.produtos[dados.produtos.findIndex(y => y.id === p.id)] = x;
        if (nova) fotos[x.id] = nova; limpar(); guardar(novo ? "Produto guardado. Falta publicar." : "Guardado. Falta publicar."); location.hash = "#produtos";
      },
    });
    return [h("a", { class: "p-volta", href: "#produtos" }, "Produtos"), cabeca(novo ? "Adicionar produto" : p.nome, novo ? "Preencha o básico, guarde e publique quando quiser." : null, !novo && base.produtos.some(x => x.id === p.id) ? h("a", { class: "seta", href: `../produtos/${p.id}.html`, target: "_blank", rel: "noopener" }, "Ver na loja") : null), f];
  }

  /* mais vendidos: quem cuida da loja olha a lista oficial e anota a posição */
  function telaMais() {
    const v = vencePos();
    return [cabeca("Mais vendidos", `Abra a lista oficial, veja a posição de cada produto e anote. A loja mostra o número com a data e tira sozinha depois de ${VALE} dias${v ? `: as de agora valem até ${BR(v)}` : ""}.`),
      Object.entries(dados.listas).map(([id, l]) => {
        const ps = ativos().filter(p => p.asin && p.posicao && p.posicao.lista === id).sort((a, b) => a.posicao.n - b.posicao.n), outros = ativos().filter(p => p.asin && !p.posicao), data = h("input", { type: "date", value: hoje(), max: hoje(), "aria-label": `Data da consulta: ${l.nome}` }), linhas = h("ul", { class: "p-lista fina" });
        const linha = p => h("li", { class: "p-pos", "data-id": p.id }, mini(p), h("b", {}, p.nome), h("input", { type: "number", min: 1, max: 100, inputmode: "numeric", value: p.posicao && p.posicao.lista === id ? p.posicao.n : "", placeholder: "nº", "aria-label": `Posição de ${p.nome}` }));
        linhas.append(...ps.map(linha));
        const add = h("select", { "aria-label": `Adicionar produto à lista ${l.nome}`, onchange: () => { const p = outros.find(x => x.id === add.value); if (p) { linhas.append(linha(p)); add.querySelector(`option[value="${p.id}"]`).remove(); add.value = ""; linhas.lastChild.querySelector("input").focus() } } }, h("option", { value: "" }, "Adicionar um produto a esta lista"), outros.map(p => h("option", { value: p.id }, p.nome)));
        return h("section", { class: "p-bloco" }, h("div", { class: "p-linha entre" }, h("h2", {}, l.nome), fora(l.url, "Abrir a lista na Amazon")), linhas, h("div", { class: "p-linha" }, add), h("div", { class: "p-linha" }, h("label", { class: "p-data" }, "Consultei em ", data), botao("Guardar esta lista", () => {
          if (!data.value || data.value > hoje()) { recado("Escolha a data em que você olhou a lista."); return }
          for (const li of linhas.children) { const n = parseInt(li.querySelector("input").value, 10), p = dados.produtos.find(x => x.id === li.dataset.id); p.posicao = n >= 1 && n <= 100 ? { lista: id, n, data: data.value } : null } guardar(`${l.nome}: guardado. Falta publicar.`); abrir();
        }, "escura")), h("p", { class: "p-dica" }, "Deixe em branco o que saiu da lista."));
      })];
  }

  /* ofertas */
  function telaOfertas(id) {
    if (id) {
      const novo = id === "nova", o = novo ? { id: "", titulo: "", texto: "", loja: "amazon", link: "", ate: "" } : dados.ofertas.find(x => x.id === id); if (!o) { location.hash = "#ofertas"; return [] }
      return [h("a", { class: "p-volta", href: "#ofertas" }, "Ofertas"), cabeca(novo ? "Nova oferta" : o.titulo, "Ela aparece na página inicial e em Ofertas, com o fundo dourado, até a data final."),
        formulario("oferta-" + id, [{ campos: [
          { c: "loja", r: "Loja", t: "lista", v: o.loja, ops: [["amazon", "Amazon"], ["ml", "Mercado Livre"]] },
          { c: "link", r: "Link da oferta", t: "link", colar: 1, v: o.link, dica: `Amazon: qualquer página da amazon.com.br, o identificador ${TAG} entra sozinho. Mercado Livre: o link gerado na sua conta.` },
          { c: "titulo", r: "Título", v: o.titulo, max: 60, ex: "Ex.: Semana do ar-condicionado" },
          { c: "texto", r: "Uma linha sobre a oferta", v: o.texto, max: 110, dica: "Sem valor e sem porcentagem: eles mudam na loja." },
          { c: "ate", r: "Vale até", t: "data", v: o.ate, min: hoje(), dica: "Use a data que a loja informa. No dia seguinte, a oferta sai sozinha." }] }], {
          texto: "Guardar oferta", extra: h("a", { class: "btn linha", href: "#ofertas", onclick: () => poe(sessionStorage, K_FORM + "oferta-" + id, null) }, "Cancelar"),
          guardar: (v, limpar) => {
            const r = v.loja === "ml" ? REGRAS.lerML(v.link) : REGRAS.paginaAmazon(v.link, TAG), x = { id: o.id || `${REGRAS.slug(v.titulo).slice(0, 40)}-${Date.now().toString(36)}`, titulo: v.titulo, texto: v.texto.replace(/[.\s]+$/, "") + ".", loja: v.loja, link: r.link || v.link, ate: v.ate };
            const e = r.erro ? [{ campo: "link", msg: r.erro }] : []; for (const y of REGRAS.oferta(x, TAG)) if (!e.some(z => z.campo === y.campo)) e.push(y); if (v.ate && v.ate < hoje()) e.push({ campo: "ate", msg: "Essa data já passou." }); if (e.length) return e;
            if (novo) dados.ofertas.push(x); else dados.ofertas[dados.ofertas.findIndex(y => y.id === id)] = x; limpar(); guardar("Oferta guardada. Falta publicar."); location.hash = "#ofertas";
          },
        })];
    }
    const l = [...dados.ofertas].sort((a, b) => a.ate < b.ate ? 1 : -1);
    return [cabeca("Ofertas", "Campanhas com data para acabar. As páginas oficiais de ofertas da Amazon já ficam sempre na loja.", h("a", { class: "btn escura", href: "#ofertas/nova" }, "Nova oferta")),
      l.length ? h("ul", { class: "p-lista fina" }, l.map(o => h("li", { class: "p-of" }, h("a", { href: "#ofertas/" + o.id }, h("b", {}, o.titulo), h("small", {}, `${o.loja === "ml" ? "Mercado Livre" : "Amazon"} · ${o.ate >= hoje() ? "no ar até " + BR(o.ate) : "terminou em " + BR(o.ate)}`)), duasVezes("Tirar", "Toque de novo para tirar", () => { dados.ofertas = dados.ofertas.filter(x => x.id !== o.id); guardar("Oferta retirada. Falta publicar."); abrir() })))) : h("p", { class: "p-dica" }, "Nenhuma oferta cadastrada.")];
  }

  /* categorias */
  function telaCategorias(id) {
    if (id) {
      const [tipo, cid] = id.split(":"), col = tipo === "comodo" ? "comodos" : "departamentos", novo = id === "nova", d = novo ? { id: "", nome: "", curto: "", abre: "", dicas: [] } : dados[col].find(x => x.id === cid); if (!d) { location.hash = "#categorias"; return [] }
      const ps = novo ? [] : dados.produtos.filter(p => p[tipo] === cid);
      return [h("a", { class: "p-volta", href: "#categorias" }, "Categorias"), cabeca(novo ? "Nova categoria" : d.nome, novo ? "Ela entra no menu da loja quando tiver o primeiro produto." : n1(ps.length, "produto", "produtos")),
        formulario("cat-" + id, [{ campos: [
          { c: "nome", r: "Nome", v: d.nome, max: 24, dica: "Curto, para caber no menu." }, { c: "curto", r: "Texto curto", v: d.curto, max: 40, ex: "Ex.: Ração, cama e passeio" },
          { c: "abre", r: "Abertura da página", t: "area", v: d.abre, max: 220, dica: "Uma ou duas frases que ajudem a escolher." }, { c: "dicas", r: "Dicas antes de comprar", t: "linhas", l: 4, v: d.dicas, dica: "Uma por linha." }] }], {
          texto: "Guardar categoria",
          extra: [h("a", { class: "btn linha", href: "#categorias", onclick: () => poe(sessionStorage, K_FORM + "cat-" + id, null) }, "Cancelar"), !novo && tipo === "dep" && !ps.length ? duasVezes("Apagar", "Toque de novo para apagar", () => { dados.departamentos = dados.departamentos.filter(x => x.id !== cid); guardar("Categoria apagada. Falta publicar."); location.hash = "#categorias" }) : null],
          guardar: (v, limpar) => {
            const e = []; if (REGRAS.slug(v.nome).length < 3) e.push({ campo: "nome", msg: "Escreva o nome da categoria." }); for (const [c, m] of [["nome", 24], ["curto", 40], ["abre", 220]]) if (v[c].length > m) e.push({ campo: c, msg: `Passou de ${m} letras.` });
            for (const c of ["nome", "curto", "abre", "dicas"]) { const r = REGRAS.proibido([].concat(v[c]).join(" ")); if (r) e.push({ campo: c, msg: `Tire “${r.trecho}”: ${r.nome} muda na loja.` }) }
            const nid = novo ? REGRAS.slug(v.nome) : cid; if ([...dados.departamentos, ...dados.comodos].some(x => x.id !== (novo ? "" : cid) && (x.id === nid || semAcento(x.nome) === semAcento(v.nome)))) e.push({ campo: "nome", msg: "Já existe uma categoria com esse nome." }); if (e.length) return e;
            if (novo) dados.departamentos.push({ id: nid, nome: v.nome, curto: v.curto, titulo: v.nome, desc: `${v.nome}: produtos escolhidos pela Encaixe, com o que conferir antes de comprar na loja parceira.`, abre: v.abre, dicas: v.dicas, fotos: [] }); else Object.assign(d, { nome: v.nome, curto: v.curto, abre: v.abre, dicas: v.dicas });
            limpar(); guardar("Categoria guardada. Falta publicar."); location.hash = "#categorias";
          },
        })];
    }
    const linha = (tipo, d) => h("li", { class: "p-of" }, h("a", { href: `#categorias/${tipo}:${d.id}` }, h("b", {}, d.nome), h("small", {}, `${n1(dados.produtos.filter(p => p[tipo] === d.id && p.ativo !== false).length, "produto", "produtos")} · ${d.curto || "sem texto curto"}`)));
    return [cabeca("Categorias", "Os departamentos ficam no menu da loja. Os cômodos reúnem os organizadores.", h("a", { class: "btn escura", href: "#categorias/nova" }, "Nova categoria")),
      h("h2", {}, "Departamentos"), h("ul", { class: "p-lista fina" }, dados.departamentos.map(d => linha("dep", d))), h("h2", {}, "Cômodos"), h("ul", { class: "p-lista fina" }, dados.comodos.map(d => linha("comodo", d)))];
  }

  /* registro */
  function telaRegistro() {
    const a = h("div", {}, h("p", { class: "p-dica" }, "Carregando…")), b = h("div", {}, h("p", { class: "p-dica" }, "Carregando…"));
    api(`commits?sha=${RAMO}&path=${ARQ}&per_page=20`, null, { livre: !ligado }).then(l => a.replaceChildren(l.length ? h("ul", { class: "p-lista fina" }, l.map(c => { const [t, ...r] = c.commit.message.split("\n"), itens = r.filter(x => x.startsWith("- ")); return h("li", { class: "p-reg" }, h("b", {}, t), h("small", {}, new Date(c.commit.committer.date).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })), itens.length ? h("details", {}, h("summary", {}, "Ver o que mudou"), h("ul", {}, itens.map(x => h("li", {}, x.slice(2))))) : null) })) : h("p", { class: "p-dica" }, "Nenhuma mudança publicada ainda."))).catch(e => a.replaceChildren(h("p", { class: "p-dica" }, e.message)));
    fetch("../dados/registro.json?t=" + Date.now(), { cache: "no-store" }).then(r => r.ok ? r.json() : []).then(l => b.replaceChildren(l.length ? h("ul", { class: "p-lista fina" }, l.slice(-30).reverse().map(x => h("li", { class: "p-reg" }, h("b", {}, x.titulo), h("small", {}, x.quando), h("p", {}, (x.itens || []).join(" "))))) : h("p", { class: "p-dica" }, "A primeira conferência aparece aqui depois da próxima atualização diária."))).catch(() => b.replaceChildren(h("p", { class: "p-dica" }, "Não consegui abrir o registro agora.")));
    return [cabeca("Registro", "Tudo o que foi publicado pelo painel e as conferências automáticas."), h("h2", {}, "Mudanças publicadas"), a, h("h2", {}, "Conferência diária"), h("p", { class: "p-dica" }, "Todo dia, de manhã cedo, o GitHub refaz as páginas, tira ofertas e posições vencidas e confere todos os links."), b];
  }

  /* publicar */
  function telaPublicar() {
    const l = mudancas(), erros = l.length ? errosDeTudo() : [], passo = h("p", { class: "p-passo", role: "status", hidden: true }); const diz = t => { passo.hidden = false; passo.textContent = t };
    if (!l.length) return [cabeca("Publicar", "Nada para publicar agora."), h("a", { class: "btn linha", href: "#inicio" }, "Voltar ao início")];
    const desfaz = x => { const b = (base[x.c] || []).find(y => y.id === x.id), i = dados[x.c].findIndex(y => y.id === x.id); if (b && i >= 0) dados[x.c][i] = copia(b); else if (b) dados[x.c].push(copia(b)); else dados[x.c].splice(i, 1); if (x.c === "produtos") delete fotos[x.id]; guardar("Desfeito."); abrir() };
    const lista = h("ul", { class: "p-lista fina" }, l.map(x => h("li", { class: "p-of" }, h("span", {}, x.texto), botao("Desfazer", () => desfaz(x)))));
    const b = h("button", { type: "button", class: "btn escura", disabled: !!erros.length, onclick: async () => {
      if (!chave) { location.hash = "#chave"; recado("Falta a chave para publicar."); return }
      acoes.hidden = true; lista.querySelectorAll("button").forEach(x => { x.disabled = true });
      try {
        const r = await publicar(diz); lista.previousElementSibling.remove(); lista.remove(); barra(); diz("Publicado no GitHub. A loja está sendo montada (costuma levar de 1 a 2 minutos)…");
        const fim = await acompanhar(r, diz); diz(fim ? "Pronto! A loja no ar já mostra as mudanças." : fim === false ? "A conferência automática barrou a publicação e a loja continua como estava. Veja o motivo no e-mail do GitHub ou peça ajuda." : "Foi gravado no GitHub, mas a loja ainda não mostrou a versão nova. Olhe de novo em alguns minutos."); if (fim) passo.classList.add("ok");
      } catch (e) { diz(e.message); passo.classList.add("p-erro"); acoes.hidden = false; lista.querySelectorAll("button").forEach(x => { x.disabled = false }); barra() }
    } }, ligado || chave ? "Publicar na loja" : "Colocar a chave e publicar");
    const acoes = h("div", { class: "p-acoes" }, b, botao("Copiar as mudanças", () => copiar(JSON.stringify(diferenca(base, dados), null, 1), "Copiado. Cole na conversa com quem cuida do site.")), duasVezes("Descartar tudo", "Toque de novo para descartar", () => { dados = copia(base); fotos = {}; guardar("Mudanças descartadas."); location.hash = "#inicio" }));
    return [cabeca("Publicar", n1(l.length, "mudança guardada neste aparelho.", "mudanças guardadas neste aparelho.")), erros.length ? h("div", { class: "p-aviso erro" }, h("b", {}, "Acerte antes de publicar"), h("ul", {}, erros.slice(0, 8).map(x => h("li", {}, x)))) : null, passo, acoes, h("p", { class: "p-dica" }, "Sem chave? Use “Copiar as mudanças” e mande para quem cuida do site. As imagens novas não vão nessa cópia."), h("h2", {}, "O que vai mudar"), lista];
  }

  /* ---------- navegação ---------- */
  const NAV = [["inicio", "Início"], ["marketplaces", "Marketplaces"], ["shopee", "Shopee"], ["ml", "Mercado Livre"], ["produtos", "Produtos"], ["mais", "Mais vendidos"], ["ofertas", "Ofertas"], ["categorias", "Categorias"], ["registro", "Registro"], ["chave", "Chave"]];
  const TELAS = { inicio, shopee: lote => LOTE_SHOPEE.tela({h,loja:dados,hoje,botao,copiar,lote}), marketplaces: () => CENTRAL.tela({h,loja:dados,hoje,botao}), preparar: id=>{
      const oferta = CENTRAL.candidato(id,dados.produtos,hoje());
      return oferta ? telaProduto(oferta.vincular||"",oferta) : [cabeca("Oferta sem aprovação atual"),h("a",{href:"#marketplaces"},"Voltar à Central")];
    }, ml: telaML, produtos: telaProdutos, produto: telaProduto, novo: () => telaProduto(""), mais: telaMais, ofertas: telaOfertas, categorias: telaCategorias, registro: telaRegistro, chave: telaChave, publicar: telaPublicar };
  function abrir() {
    const [nome, ...resto] = decodeURIComponent(location.hash.slice(1) || "inicio").split("/"), t = TELAS[nome] ? nome : "inicio", y = scrollY, mesma = tela.dataset.tela === location.hash;
    tela.replaceChildren(...[].concat(TELAS[t](resto.join("/"))).flat(2).filter(Boolean)); tela.dataset.tela = location.hash;
    const aqui = { preparar: "marketplaces", produto: "produtos", novo: "produtos" }[t] || t; $("nav").replaceChildren(...NAV.map(([k, n]) => h("a", { href: "#" + k, "aria-current": k === aqui ? "page" : null }, n))); const at = $("nav").querySelector("[aria-current]"); if (at) $("nav").scrollLeft = at.offsetLeft - 24;
    barra(); if (mesma) scrollTo(0, y); else { scrollTo(0, 0); const h1 = tela.querySelector("h1"); if (h1 && nome !== "inicio") h1.focus({ preventScroll: true }) }
  }
  async function recarregar() {
    base = ligado ? await lerLoja(RAMO) : await lerNoAr(); base.ofertas = base.ofertas || [];
    const r = JSON.parse(le(localStorage, K_RASCUNHO) || "null") || { d: {}, fotos: {} }; dados = aplicar(copia(base), r.d || {}); fotos = r.fotos || {}; guardar();
    noAr = `Dados de ${BR(base.atualizado)}, versão ${base.versao}.`;
  }
  addEventListener("hashchange", () => { if (dados) abrir() });
  (async () => {
    if (chave) try { await conferirChave() } catch (e) { ligado = false; if (e.status === 401) { chave = ""; poe(sessionStorage, K_CHAVE, null); poe(localStorage, K_CHAVE, null) } recado(e.message) }
    try { await recarregar(); abrir() } catch (e) { tela.replaceChildren(h("h1", {}, "O painel não abriu"), h("p", {}, e.message || "Tente de novo em alguns minutos."), botao("Tentar de novo", () => location.reload())) }
  })();
})();
