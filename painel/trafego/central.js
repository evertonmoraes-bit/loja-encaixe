/* Central dos robôs. Lê a memória cifrada no branch trafego-estado e manda ordens cifradas pelo branch trafego-comandos. */
(() => {
  "use strict";
  const API = "https://api.github.com/repos/evertonmoraes-bit/loja-encaixe", SEGREDO = "https://github.com/evertonmoraes-bit/loja-encaixe/settings/secrets/actions/new";
  const K_GIT = "encaixe-painel-chave", K_COFRE = "encaixe-trafego-cofre", K_NOVA = "encaixe-trafego-cofre-nova", RE = "trafego-estado", RC = "trafego-comandos";
  const $ = id => document.getElementById(id), tela = $("tela");
  const le = k => { try { return sessionStorage.getItem(k) || localStorage.getItem(k) || "" } catch (_) { return "" } }, poe = (k, v) => { try { v ? localStorage.setItem(k, v) : (localStorage.removeItem(k), sessionStorage.removeItem(k)) } catch (_) {} };
  const h = (t, a = {}, ...f) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) if (v == null || v === false) continue; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (k in e && typeof v !== "string") e[k] = v; else e.setAttribute(k, v === true ? "" : v); e.append(...f.flat(9).filter(x => x != null && x !== false)); return e };
  const reais = n => n == null ? null : n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }), dia = d => d ? d.split("-").reverse().join("/") : "", pct = n => (n * 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%";
  const NOME = { atlas: "ATLAS", hunter: "HUNTER", creative: "CREATIVE", target: "TARGET", profit: "PROFIT", everton: "Você", todos: "todos" };
  const PAPEL = { atlas: "coordena e decide", hunter: "escolhe os produtos", creative: "escreve os anúncios", target: "cuida das campanhas", profit: "conta o dinheiro" };
  let git = le(K_GIT), cofre = le(K_COFRE), E = null, fila = [], parada = null, ocupado = false, tempo;
  const recado = t => { const r = $("recado"); r.textContent = t; r.hidden = false; clearTimeout(tempo); tempo = setTimeout(() => r.hidden = true, 7000) };
  async function api(c, corpo, metodo) {
    let r; try { r = await fetch(c.startsWith("http") ? c : c ? `${API}/${c}` : API, { method: metodo || (corpo ? "POST" : "GET"), cache: "no-store", headers: { Accept: "application/vnd.github+json", ...(git ? { Authorization: "Bearer " + git } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined }) } catch (_) { throw new Error("Sem conexão com o GitHub. Tente de novo.") }
    if (!r.ok) { const e = new Error(r.status === 401 ? "A chave do GitHub não vale mais. Conecte de novo no painel da loja." : r.status === 403 ? "O GitHub recusou: falta permissão na chave ou houve pedidos demais." : `O GitHub respondeu ${r.status}.`); e.status = r.status; throw e } return r.status === 204 ? null : r.json();
  }
  // arquivo de um branch, na versão exata do último commit; null se o branch ou o arquivo ainda não existe
  async function arquivos(ramo, nomes) {
    let ref; try { ref = await api(`git/ref/heads/${ramo}`) } catch (e) { if (e.status === 404) return { pai: null }; throw e }
    const arv = await api(`git/trees/${ref.object.sha}`), r = { pai: ref.object.sha }; await Promise.all(nomes.map(async n => { const x = arv.tree.find(t => t.path === n); if (!x) return; const b = await api(`git/blobs/${x.sha}`); r[n] = new TextDecoder().decode(Uint8Array.from(atob(b.content.replace(/\s/g, "")), c => c.charCodeAt(0))) })); return r;
  }
  async function carregar() {
    const [a, b] = await Promise.all([arquivos(RE, ["estado.enc.json"]), arquivos(RC, ["comandos.enc.json", "parada.json"])]);
    parada = b["parada.json"] ? JSON.parse(b["parada.json"]) : null; E = a["estado.enc.json"] ? await COFRE.abrir(a["estado.enc.json"], cofre, "estado") : null;
    const l = b["comandos.enc.json"] ? (await COFRE.abrir(b["comandos.enc.json"], cofre, "comandos")).lista : []; if (E) poe(K_NOVA, ""); fila = l.filter(c => !E || !E.aplicados.includes(c.id));
  }
  // grava as ordens num só commit; se outro aparelho gravou antes, lê de novo e junta
  async function mandar(novos, novaParada) {
    git = git || le(K_GIT);
    if (!git) throw new Error("Sua ordem não saiu: falta conectar o GitHub, no quadro do começo da tela.");
    const cs = novos.map(([tipo, dados]) => ({ id: crypto.randomUUID(), quando: new Date().toISOString(), tipo, dados: dados || {} }));
    for (let vez = 0; ; vez++) {
      const a = await arquivos(RC, ["comandos.enc.json", "parada.json"]), velhos = a["comandos.enc.json"] ? (await COFRE.abrir(a["comandos.enc.json"], cofre, "comandos")).lista : [], lista = [...velhos.filter(c => !E || !E.aplicados.includes(c.id)), ...cs];
      const p = novaParada === undefined ? a["parada.json"] || '{"ligada":false}' : JSON.stringify({ ligada: novaParada, quando: new Date().toISOString() });
      const t = await api("git/trees", { tree: [{ path: "comandos.enc.json", mode: "100644", type: "blob", content: await COFRE.fechar({ lista }, cofre, "comandos") }, { path: "parada.json", mode: "100644", type: "blob", content: p }] }), c = await api("git/commits", { message: "Ordem do painel", tree: t.sha, parents: a.pai ? [a.pai] : [] });
      try { a.pai ? await api(`git/refs/heads/${RC}`, { sha: c.sha, force: false }, "PATCH") : await api("git/refs", { ref: `refs/heads/${RC}`, sha: c.sha }) } catch (e) { if (vez < 3 && (e.status === 422 || e.status === 409)) continue; throw e }
      fila = lista; parada = JSON.parse(p); break;
    }
    try { await api("dispatches", { event_type: "acordar" }); return true } catch (_) { return false }
  }
  async function ordem(novos, ok, novaParada) { if (ocupado) return; ocupado = true; document.body.setAttribute("aria-busy", "true"); try { const ja = await mandar(novos, novaParada); recado(`${ok} ${ja ? "Os robôs foram chamados e respondem em cerca de 1 minuto." : "Vale na próxima rodada, em até 1 hora."}`); if (ja) acompanhar(); abrir() } catch (e) { recado(e.message) } finally { ocupado = false; document.body.removeAttribute("aria-busy") } }
  let espia; function acompanhar() { clearInterval(espia); let n = 0; const antes = E && E.rodada; espia = setInterval(async () => { if (++n > 12) return clearInterval(espia); try { await carregar(); if (E && E.rodada !== antes) { clearInterval(espia); recado("Os robôs terminaram a rodada."); if (!tela.contains(document.activeElement) || !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) abrir() } } catch (_) {} }, 15000) }
  const botao = (t, f, c = "btn linha") => h("button", { type: "button", class: c, onclick: f }, t), cab = (t, p) => h("div", { class: "p-cab" }, h("div", {}, h("h1", { tabindex: "-1" }, t), p && h("p", {}, p))), tag = (e, t) => h("span", { class: "r-tag " + e }, t || e), vazio = t => h("p", { class: "p-espera" }, t);
  const copiar = (t, o) => botao(o || "Copiar", async ev => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(t); b.textContent = "Copiado" } catch (_) { recado("Não consegui copiar. Selecione o texto e copie à mão.") } }, "btn linha");
  const pend = () => E.propostas.filter(p => p.situacao === "pendente"), naFila = f => fila.some(f);
  const baixar = (n, t) => { const a = h("a", { href: URL.createObjectURL(new Blob([t], { type: "text/csv;charset=utf-8" })), download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) };

  /* ---- ligar pela primeira vez ---- */
  function ligar() {
    // a chave nova fica guardada neste aparelho até a primeira rodada: ir ao GitHub e voltar não pode trocar a chave
    const nova = COFRE.valida(le(K_NOVA)) ? le(K_NOVA) : COFRE.criar(); poe(K_NOVA, nova);
    const campo = h("input", { type: "password", id: "c-cofre", autocomplete: "off", spellcheck: "false", placeholder: "Cole aqui a chave do cofre" }), msg = h("p", { class: "p-erro", hidden: true });
    const entrar = async (k, iniciar) => { msg.hidden = true; if (!COFRE.valida(k)) { msg.textContent = "Esta chave não tem o formato certo. São 43 letras e números."; msg.hidden = false; return } cofre = k; try { await carregar(); poe(K_COFRE, k); if (!E && iniciar) await ordem([], "Pronto."); abrir() } catch (e) { cofre = ""; msg.textContent = e.message; msg.hidden = false } };
    return [cab("Ligar os robôs", "Três passos, uma vez só. Nada aqui gasta dinheiro."),
      h("ol", { class: "p-passos" },
        h("li", {}, h("b", {}, "Conectar o GitHub"), git ? h("p", { class: "p-ok" }, "Já conectado neste aparelho.") : h("p", {}, "Use a mesma chave do ", h("a", { href: "../#chave" }, "painel da loja"), ". Conecte lá e volte para cá.")),
        h("li", {}, h("b", {}, "Guardar a chave do cofre"), h("p", {}, "O projeto é público, então seus números ficam cifrados. Guarde esta chave também no seu gerenciador de senhas: sem ela, ninguém abre os dados, nem você."), h("div", { class: "r-copia" }, nova), h("div", { class: "p-acoes" }, copiar(nova, "Copiar a chave"), h("a", { class: "btn linha", href: SEGREDO, target: "_blank", rel: "noopener" }, "Abrir o GitHub")), h("p", {}, "No GitHub, em Name escreva TRAFEGO_CHAVE. Em Secret, cole a chave. Depois toque em Add secret.")),
        h("li", {}, h("b", {}, "Primeira rodada"), h("p", {}, "Só depois de salvar a chave no GitHub."), h("div", { class: "p-acoes" }, botao("Já salvei, ligar os robôs", () => entrar(nova, true), "btn escura")))),
      h("section", { class: "r-cart" }, h("h2", {}, "Já liguei em outro aparelho"), h("div", { class: "campo" }, h("label", { for: "c-cofre" }, "Chave do cofre"), campo), msg, h("div", { class: "p-acoes" }, botao("Entrar", () => entrar(campo.value.trim()), "btn linha")))];
  }

  /* ---- conexão com o GitHub, aqui mesmo: a do painel da loja pode valer só para a aba em que foi feita ---- */
  function conexao() {
    git = git || le(K_GIT); if (git) return null;
    const campo = h("input", { type: "password", id: "g-chave", autocomplete: "off", spellcheck: "false", placeholder: "github_pat_…" }), msg = h("p", { class: "p-erro", role: "status", hidden: true });
    const ligarGit = async ev => {
      const t = campo.value.trim(), b = ev.currentTarget, diz = x => { msg.textContent = x; msg.hidden = false; b.disabled = false; b.textContent = "Conectar" };
      if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(t)) return diz("Isso não parece a chave do GitHub. Ela começa com github_pat_. A chave do cofre é outra.");
      b.disabled = true; b.textContent = "Conferindo…"; msg.hidden = true; git = t;
      try { await api(""); await api("git/blobs", { content: "teste do painel", encoding: "utf-8" }); poe(K_GIT, t); recado("Conectado. Agora você pode aprovar e pausar."); abrir() }
      catch (x) { git = ""; diz(x.status === 401 ? "O GitHub não aceitou esta chave. Ela pode ter sido apagada ou copiada pela metade." : x.status === 404 ? "Esta chave não enxerga a loja. Ao criar, escolha loja-encaixe em Repository access." : x.status === 403 ? "Esta chave não pode gravar na loja. Crie outra com Contents em Read and write." : x.message) }
    };
    return h("section", { class: "r-cart" }, h("h2", {}, "Falta conectar o GitHub"), h("p", {}, "Sem isso você vê tudo, mas suas ordens não saem. Crie a chave no ", h("a", { href: "../#chave", target: "_blank", rel: "noopener" }, "painel da loja"), " e cole aqui. Ela fica guardada só neste aparelho."), h("div", { class: "campo" }, h("label", { for: "g-chave" }, "Chave do GitHub"), campo), msg, h("div", { class: "p-acoes" }, botao("Conectar", ligarGit, "btn escura")));
  }

  /* ---- telas ---- */
  const T = {
    inicio() {
      const d = E.dinheiro, tem = d && (d.temGasto || d.temComissao), n = pend().length, num = (t, v, c) => h("div", {}, h("dt", {}, t), h("dd", { class: v == null ? "nada" : c || "" }, v == null ? "sem registro" : v));
      return [cab(E.parada || (parada && parada.ligada) ? "Tudo parado" : n ? (n === 1 ? "Uma decisão espera você" : `${n} decisões esperam você`) : "Robôs trabalhando", `Última rodada: ${new Date(E.ultima).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}. Eles rodam de hora em hora.`),
        n ? h("div", { class: "p-acoes" }, h("a", { class: "btn escura", href: "#aprovar" }, "Ver o que decidir")) : null,
        fila.length ? h("p", { class: "p-aviso" }, `${fila.length} ordem(ns) sua(s) na fila. Valem na próxima rodada.`) : null,
        E.alertas.length ? h("div", { class: "p-aviso" + (E.alertas.some(a => a.nivel === "grave") ? " erro" : "") }, h("b", {}, "Precisa de atenção"), h("ul", {}, E.alertas.map(a => h("li", {}, a.texto)))) : null,
        h("h2", {}, "Dinheiro neste mês"),
        h("dl", { class: "r-num" }, num("Gasto em anúncios", d.temGasto ? reais(d.mes.anuncios) : null), num("Gasto hoje", d.temGasto ? reais(d.hoje.anuncios) : null), num("Comissão aprovada", d.temComissao ? reais(d.mes.aprovadas) : null), num("Comissão pendente", d.temComissao ? reais(d.mes.pendentes) : null), num(d.impostoInformado ? "Resultado" : "Resultado antes do imposto", tem ? reais(d.mes.lucro) : null, tem && d.mes.lucro < 0 ? "ruim" : "bom"), num("Vendas com comissão", d.temComissao ? String(E.comissoes.filter(c => c.estado !== "cancelada" && c.data.slice(0, 7) === d.dia.slice(0, 7)).length) : null)),
        h("h2", {}, "Os cinco robôs"),
        h("ul", { class: "r-robos" }, Object.entries(E.robos).map(([id, r]) => { const f = [...fila].reverse().find(c => c.tipo === "robo" && c.dados.id === id), on = f ? f.dados.ligado : r.ligado; return h("li", {}, h("b", {}, NOME[id], " ", h("small", {}, PAPEL[id])), h("button", { type: "button", role: "switch", class: "r-chave", "aria-checked": String(on), "aria-label": `${NOME[id]} ligado`, onclick: () => ordem([["robo", { id, ligado: !on }]], `${NOME[id]} vai ${on ? "pausar" : "voltar"}.`) }), h("p", {}, r.erro ? `Parou com erro: ${r.erro}` : r.fez)) })),
        E.semana ? h("section", { class: "r-cart" }, h("h2", {}, "Plano da semana"), h("p", {}, `Foco: ${E.semana.foco}.`), h("ul", {}, E.semana.fila.map(x => h("li", {}, x))), E.semana.critica && E.semana.critica.length ? h("div", {}, h("h3", {}, "O que a inteligência artificial apontou"), h("ul", {}, E.semana.critica.map(x => h("li", {}, x)))) : null) : null,
        h("div", { class: "p-acoes" }, botao("Rodar agora", () => ordem([], "Chamei os robôs."), "btn linha"))];
    },
    aprovar() {
      const l = pend();
      return [cab("Aprovações", "Nenhuma campanha gasta sem passar por aqui."), l.length ? null : vazio("Nada esperando você."),
        l.map(p => { const c = p.dados, f = naFila(x => ["aprovar", "recusar"].includes(x.tipo) && x.dados.id === p.id), conf = h("input", { type: "checkbox", id: "ok-" + p.id });
          return h("section", { class: "r-cart" }, h("h2", {}, p.titulo), h("p", {}, p.motivo), anuncios(c),
            h("div", { class: "p-aviso" }, "Aprovar autoriza o gasto. Ele só começa quando a campanha existir no Google Ads e o script estiver agendado."),
            f ? h("p", { class: "p-ok" }, "Sua resposta está na fila.") : [h("div", { class: "campo marca" }, h("label", { for: conf.id }, conf, `Autorizo gastar até ${reais(c.orcDia * 30.4)} por mês nesta campanha.`)), h("div", { class: "p-acoes" }, botao("Aprovar", () => conf.checked ? ordem([["aprovar", { id: p.id, hash: p.hash }]], "Campanha autorizada.") : recado("Marque a autorização do valor antes de aprovar."), "btn escura"), botao("Recusar", () => ordem([["recusar", { id: p.id }]], "Proposta recusada."), "btn linha"))]) })];
    },
    conversas() {
      const g = []; for (const m of [...E.mensagens].reverse()) { if (!g.length || g.at(-1).d !== m.dia) g.push({ d: m.dia, l: [] }); g.at(-1).l.push(m) }
      return [cab("Conversas", "O que um robô disse ao outro. Em amarelo, as discordâncias; em azul, as decisões do ATLAS."), g.map(x => [h("h2", { class: "r-dia" }, dia(x.d)), h("ul", { class: "r-falas" }, x.l.reverse().map(m => h("li", { class: m.tipo === "contestacao" || m.tipo === "veto" ? "contra" : m.tipo === "decisao" || m.tipo === "acao" ? "fecha" : "" }, h("small", {}, `${m.hora}, ${NOME[m.de]} para ${NOME[m.para] || m.para}`), m.texto)))])];
    },
    campanhas() {
      const de = new Date(Date.now() - 13 * 864e5).toISOString().slice(0, 10);
      return [cab("Campanhas", "As autorizadas, as pausadas e os textos prontos."), E.campanhas.length ? null : vazio("Nenhuma campanha autorizada ainda."),
        E.campanhas.map(c => { const m = Object.entries(E.metricas[c.nome] || {}).filter(([d]) => d >= de).reduce((s, [, x]) => ({ g: s.g + x.custo, c: s.c + x.cliques, i: s.i + (x.impressoes || 0) }), { g: 0, c: 0, i: 0 }), on = c.situacao === "autorizada";
          return h("section", { class: "r-cart" }, h("h2", {}, c.nome), h("p", {}, tag(c.situacao), ` ${reais(c.orcDia)} por dia${c.motivo ? `. Motivo: ${c.motivo}` : ""}`), h("p", {}, m.i || m.c ? `14 dias: ${reais(m.g)}, ${m.c} cliques, ${m.i} exibições.` : "Ainda sem números do Google."), anuncios(c),
            h("div", { class: "p-acoes" }, botao("Baixar para o Google Ads Editor", () => baixar(c.id + ".csv", EDITOR.csv(c)), "btn linha"), botao(on ? "Pausar" : "Religar", () => ordem([["campanha", { nome: c.nome, acao: on ? "pausar" : "religar" }]], on ? "Campanha pausada." : "Campanha religada."), "btn linha"))) }),
        E.criativos && E.criativos.legendas.length ? [h("h2", {}, "Prontos para o Instagram"), E.criativos.legendas.map(l => h("section", { class: "r-cart" }, h("h3", {}, l.nome), h("details", {}, h("summary", {}, "Ver as duas legendas"), ["A", "B"].map(v => h("div", { class: "r-anuncio" }, h("b", {}, "Versão " + v), h("p", { class: "r-legenda" }, l[v]), copiar(l[v], "Copiar a versão " + v)))))), E.criativos.reels ? h("section", { class: "r-cart" }, h("h3", {}, "Roteiro de Reels"), h("p", {}, E.criativos.reels.titulo), h("ul", {}, E.criativos.reels.cenas.map(c => h("li", {}, `${c.s} s. ${c.tela}. “${c.fala}”`)))) : null] : null];
    },
    produtos() {
      const lista = h("ul", { class: "r-prod" }), locais = [...new Set(E.ranking.map(r => r.local))].sort(), sel = h("select", { "aria-label": "Categoria", onchange: () => pinta() }, h("option", { value: "" }, "Todas as categorias"), locais.map(l => h("option", { value: l }, l.replace(/-/g, " "))));
      const pinta = () => lista.replaceChildren(...E.ranking.filter(r => !sel.value || r.local === sel.value).slice(0, 40).map(r => h("li", {}, h("strong", {}, String(r.nota)), h("div", {}, h("b", {}, r.nome), h("small", {}, Object.values(r.partes).filter(x => x.p).map(x => x.por).join("; ") + "."), r.falta.length ? h("small", {}, "Falta: " + r.falta.join(", ") + ".") : null)))); pinta();
      return [cab("Produtos", "Nota de 0 a 100. Sem taxa de comissão e sem venda registrada, o máximo hoje é 60."), h("div", { class: "p-busca" }, sel), h("p", { class: "p-dica" }, "Preço, estoque e concorrência não entram: a loja não tem fonte autorizada para isso ainda."), lista];
    },
    dinheiro() {
      const d = E.dinheiro, hoje = new Date().toLocaleDateString("sv-SE"), num = (t, v) => h("div", {}, h("dt", {}, t), h("dd", { class: v == null ? "nada" : "" }, v == null ? "sem registro" : v));
      const colar = (tipo, titulo, ajuda, lojas) => { const a = h("textarea", { rows: 5, id: "x-" + tipo, placeholder: "Cole aqui a tabela, com o nome das colunas" }), arq = h("input", { type: "file", accept: ".csv,.tsv,.txt", "aria-label": "Escolher arquivo", onchange: async e => { const f = e.target.files[0]; if (f) { const b = new Uint8Array(await f.arrayBuffer()); a.value = new TextDecoder(b[0] === 255 && b[1] === 254 ? "utf-16le" : "utf-8").decode(b) } } }), loja = lojas && h("select", { "aria-label": "Loja" }, h("option", { value: "amazon" }, "Amazon"), h("option", { value: "ml" }, "Mercado Livre")), sai = h("div");
        return h("section", { class: "r-cart" }, h("h2", {}, titulo), h("p", {}, ajuda), loja, h("div", { class: "campo" }, h("label", { for: a.id }, "Tabela"), a), arq, h("div", { class: "p-acoes" }, botao("Conferir", () => { const r = PLANILHA.ler(tipo, a.value, loja && loja.value), s = r.itens.filter(x => x.estado !== "cancelada").reduce((n, x) => n + (tipo === "ads" ? x.custo : x.valor), 0); sai.replaceChildren(r.erros.length ? h("div", { class: "p-aviso erro" }, h("ul", {}, r.erros.slice(0, 6).map(x => h("li", {}, x)))) : "", r.itens.length ? h("div", {}, h("p", {}, `${r.itens.length} linha(s) lida(s), total de ${reais(s)}.`), h("div", { class: "p-acoes" }, botao("Registrar", () => ordem([[tipo === "ads" ? "metricas" : "comissoes", { lista: r.itens, ...(tipo === "ads" ? {} : { trocar: true }) }]], "Números enviados."), "btn escura"))) : "") }, "btn linha")), sai) };
      const f = { data: h("input", { type: "date", id: "m-d", value: hoje }), valor: h("input", { type: "text", inputmode: "decimal", id: "m-v", placeholder: "12,50" }), item: h("input", { type: "text", id: "m-i", placeholder: "Nome do produto vendido" }), estado: h("select", { id: "m-e" }, ["pendente", "aprovada", "cancelada"].map(x => h("option", {}, x))), loja: h("select", { id: "m-l" }, h("option", { value: "amazon" }, "Amazon"), h("option", { value: "ml" }, "Mercado Livre")) }, c = (r, e) => h("div", { class: "campo" }, h("label", { for: e.id }, r), e);
      const k = { cpc: h("input", { type: "text", inputmode: "decimal", id: "k-c", placeholder: "Ex.: 0,60" }), com: h("input", { type: "text", inputmode: "decimal", id: "k-v", placeholder: "Ex.: 9,00" }) }, sai = h("p", { role: "status" }), conta = () => { const a = PLANILHA.numero(k.cpc.value), b = PLANILHA.numero(k.com.value); sai.textContent = a > 0 && b > 0 ? `Para empatar, ${pct(a / (b * (1 - (E.config.aliquota || 0))))} dos cliques pagos precisam virar venda: 1 venda a cada ${Math.floor(b * (1 - (E.config.aliquota || 0)) / a)} cliques${E.config.aliquota == null ? ", antes do imposto" : ""}.` : "" }; k.cpc.oninput = k.com.oninput = conta;
      return [cab("Dinheiro", "Receita aqui é a comissão, nunca o valor do produto vendido."),
        h("dl", { class: "r-num" }, num("Gasto desde o início", d.temGasto ? reais(d.tudo.anuncios) : null), num("Comissão aprovada", d.temComissao ? reais(d.tudo.aprovadas) : null), num("Cancelada", d.temComissao ? reais(d.tudo.canceladas) : null), num("Imposto", d.impostoInformado && d.temComissao ? reais(d.tudo.imposto) : null), num("Custos", reais(d.tudo.custos)), num("Falta para empatar", d.temGasto ? reais(Math.max(0, d.tudo.empate - d.tudo.aprovadas)) : null)),
        h("h2", {}, "Quanto preciso vender?"), h("section", { class: "r-cart" }, h("div", { class: "r-dupla" }, c("Custo de um clique (R$)", k.cpc), c("Comissão média por venda (R$)", k.com)), sai),
        h("h2", {}, "Registrar"), h("section", { class: "r-cart" }, h("h2", {}, "Uma comissão"), h("div", { class: "r-dupla" }, c("Data", f.data), c("Valor da comissão (R$)", f.valor), c("Loja", f.loja), c("Situação", f.estado)), c("Produto", f.item), h("div", { class: "p-acoes" }, botao("Registrar", () => { const v = PLANILHA.numero(f.valor.value); if (!(v > 0) || !f.data.value) return recado("Informe a data e o valor da comissão."); ordem([["comissoes", { lista: [{ data: f.data.value, valor: v, item: f.item.value.trim(), loja: f.loja.value, estado: f.estado.value }] }]], "Comissão registrada.") }, "btn linha"))),
        colar("comissoes", "Relatório de comissões", "Precisa ter as colunas data e comissão. Os números do mesmo período e da mesma loja são trocados, sem duplicar.", true), colar("ads", "Relatório do Google Ads", "Só se o script não estiver mandando os números. Precisa ter campanha, dia, custo e cliques.")];
    },
    historico() {
      return [cab("Histórico", "Relatórios, decisões e o que os robôs aprenderam."), E.licoes.length ? h("section", { class: "r-cart" }, h("h2", {}, "O que aprenderam"), h("ul", {}, [...E.licoes].reverse().slice(0, 12).map(l => h("li", {}, l.texto)))) : null,
        [...E.relatorios].reverse().slice(0, 14).map((r, i) => h("section", { class: "r-cart" }, h("details", { open: i === 0 }, h("summary", {}, `Relatório de ${dia(r.dia)}`), h("ul", {}, r.linhas.map(l => h("li", {}, l)))))), h("h2", {}, "Decisões"), E.decisoes.length ? h("ul", { class: "p-lista fina" }, [...E.decisoes].reverse().slice(0, 80).map(d => h("li", { class: "p-reg" }, h("b", {}, d.texto), h("small", {}, `${dia(d.dia)}, ${d.hora}, ${NOME[d.robo] || d.robo}`)))) : vazio("Nenhuma decisão registrada ainda.")];
    },
    ajustes() {
      const C = E.config, i = (id, r, v, dica) => { const e = h("input", { type: "text", inputmode: "decimal", id, value: v == null ? "" : String(v).replace(".", ",") }); return [e, h("div", { class: "campo" }, h("label", { for: id }, r), e, dica && h("small", {}, dica))] };
      const lim = i("a-l", "Limite por mês (R$)", C.limiteMes, "Vai até R$ 1.000."), tes = i("a-t", "Parte do limite para o teste (%)", Math.round(C.fracaoTeste * 100), "Usada até aparecer lucro em comissão aprovada."), cpc = i("a-c", "Teto por clique (R$)", C.cpcMax, "Valor de partida. Vale para as próximas propostas."), ali = i("a-i", "Imposto sobre a comissão (%)", C.aliquota == null ? null : +(C.aliquota * 100).toFixed(2), "Confirme com o contador."), fix = i("a-f", "Custos fixos por mês (R$)", C.custosMes), locais = [...new Set(E.ranking.map(r => r.local))].sort(), tx = locais.map(l => [l, i("t-" + l, l.replace(/-/g, " ") + " (%)", C.comissao[l] == null ? null : +(C.comissao[l] * 100).toFixed(2))]), so = h("input", { type: "checkbox", id: "a-p", checked: C.pausarSozinho });
      const n = e => PLANILHA.numero(e.value), salvar = () => { const o = { limiteMes: n(lim[0]), fracaoTeste: n(tes[0]) / 100, cpcMax: n(cpc[0]), custosMes: n(fix[0]) || 0, aliquota: n(ali[0]) == null ? null : n(ali[0]) / 100, pausarSozinho: so.checked, comissao: Object.fromEntries(tx.map(([l, [e]]) => [l, n(e)]).filter(([, v]) => v != null).map(([l, v]) => [l, v / 100])) }; if (!(typeof o.limiteMes === "number" && o.limiteMes >= 0 && o.limiteMes <= 1000)) return recado("O limite do mês vai de 0 a R$ 1.000."); if (!(o.fracaoTeste >= 0.05 && o.fracaoTeste <= 1) || !(o.cpcMax >= 0.05 && o.cpcMax <= 20) || Number.isNaN(o.aliquota) || Object.values(o.comissao).some(v => !(v >= 0 && v <= 0.5))) return recado("Confira os números: algum está vazio ou fora do normal."); ordem([["config", o]], "Ajustes enviados.") };
      return [cab("Ajustes"), h("section", { class: "r-cart" }, h("h2", {}, "Limites"), h("div", { class: "r-dupla" }, lim[1], tes[1], cpc[1], ali[1], fix[1]), h("div", { class: "campo marca" }, h("label", { for: "a-p" }, so, "Os robôs podem pausar campanha ruim sozinhos. Aumentar gasto sempre pede a sua aprovação.")), h("details", {}, h("summary", {}, "Taxa de comissão por categoria"), h("p", { class: "p-dica" }, "Copie da tabela da sua conta de Associado. Sem isso, a nota do produto não mede ganho."), h("div", { class: "r-dupla" }, tx.map(x => x[1][1]))), h("div", { class: "p-acoes" }, botao("Salvar ajustes", salvar, "btn escura"))),
        h("h2", {}, "Conexões"), h("ul", { class: "p-lista fina" }, E.integracoes.map(x => h("li", {}, h("b", {}, x.nome, " "), tag(x.estado, { ligado: "ligado", espera: "falta conectar", manual: "à mão", parcial: "em parte" }[x.estado]), h("p", { class: "p-dica" }, x.texto)))),
        h("div", { class: "p-acoes" }, copiar(cofre, "Copiar a chave do cofre"), botao("Sair deste aparelho", () => { poe(K_COFRE, ""); cofre = ""; E = null; location.hash = "#inicio"; abrir() }, "btn linha"))];
    }
  };
  const anuncios = c => h("details", {}, h("summary", {}, `Ver os ${c.grupos.length} grupos de anúncio`), c.grupos.map(g => h("div", {}, h("h3", {}, g.nome), h("p", { class: "p-dica" }, "Aparece para: " + g.palavras.join(", ") + "."), g.anuncios.map(a => h("div", { class: "r-anuncio" }, h("b", {}, `Teste ${a.teste}: ${a.ideia}`), a.titulos.join(" | "), h("br"), a.descricoes.join(" "))))));
  const ABAS = [["inicio", "Início"], ["aprovar", "Aprovar"], ["conversas", "Conversas"], ["campanhas", "Campanhas"], ["produtos", "Produtos"], ["dinheiro", "Dinheiro"], ["historico", "Histórico"], ["ajustes", "Ajustes"]];
  function abrir(foco) {
    const id = location.hash.slice(1), v = T[id] ? id : "inicio", on = !!(E && cofre), par = on && ((parada ? parada.ligada : false) || !!E.parada);
    $("nav").replaceChildren(...(on ? ABAS.map(([k, t]) => h("a", { href: "#" + k, "aria-current": k === v ? "page" : null }, t, k === "aprovar" && pend().length ? h("span", { class: "r-n" }, String(pend().length)) : null)) : [h("a", { href: "../" }, "Painel da loja")]));
    const at = $("nav").querySelector("[aria-current]"); if (at) { const w = $("nav"), c = w.scrollWidth > w.clientWidth ? w : w.parentElement; c.scrollLeft = at.offsetLeft - c.clientWidth / 2 + at.offsetWidth / 2 }
    const b = $("parar"); b.hidden = !on; b.textContent = par ? "Liberar" : "Parar tudo"; b.classList.toggle("solta", par);
    b.onclick = () => par ? confirm("Liberar os robôs? As campanhas que você já aprovou podem voltar a gastar.") && ordem([["liberar"]], "Liberado.", false) : confirm("Parar todas as campanhas da conta? O script do Google cumpre em até 1 hora. Para parar na hora, pause também no aplicativo do Google Ads.") && ordem([["parada"]], "Parada de emergência ligada.", true);
    const semE = !E && cofre ? [cab("Esperando a primeira rodada"), h("p", {}, "Os robôs ainda não gravaram a memória. Costuma levar 1 a 2 minutos depois de ligar. Se passar disso, confira se a chave TRAFEGO_CHAVE foi salva no GitHub."), h("div", { class: "p-acoes" }, botao("Conferir de novo", iniciar, "btn escura"), botao("Voltar aos passos", () => { cofre = ""; poe(K_COFRE, ""); abrir() }, "btn linha"))] : null;
    tela.replaceChildren(...[on ? [conexao(), T[v]()] : semE || ligar()].flat(9).filter(Boolean)); if (foco) { scrollTo(0, 0); const t = tela.querySelector("h1"); t && t.focus({ preventScroll: true }) }
  }
  async function iniciar() { if (cofre) try { await carregar() } catch (e) { if (/chave do cofre/.test(e.message)) { cofre = ""; poe(K_COFRE, "") } recado(e.message) } abrir() }
  addEventListener("hashchange", () => abrir(true)); iniciar();
})();
