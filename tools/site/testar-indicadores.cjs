// node --test tools/site/testar-indicadores.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { resumir } = require("../../painel/indicadores.js");

// Casos sintéticos, sem acesso à rede ou uso no catálogo.
const produtos = [
  { id: "a", nome: "Modelo A", dep: "tecnologia", asin: "A", busca: "modelo", ml: "ml-a", shopee: "sp-a" },
  { id: "b", nome: "Modelo B", comodo: "sala-e-escritorio", busca: "outro", ml: "ml-b" },
  { id: "c", nome: "Modelo C", dep: "tecnologia", shopee: "sp-c" },
  { id: "d", nome: "Modelo D", dep: "tecnologia", asin: "D", ativo: false }
];
const hoje = "2028-03-05";
const linha = extra => ({ data: hoje, id: "a", marketplace: "amazon", ...extra });
const analisar = registros => resumir(produtos, registros, hoje);

test("catálogo ativo e canal de destino, sem transformar lacunas em zero", () => {
  const r = analisar([]);
  assert.deepEqual([r.inicio, r.fim], [null, null]);
  assert.deepEqual([r.amazon.produtos, r.amazon.diretos, r.amazon.buscas], [2, 1, 1]);
  assert.deepEqual([r.ml.diretos, r.shopee.diretos], [2, 2]);
  for (const c of [r.amazon, r.ml, r.shopee]) {
    for (const k of ["cliques", "conversoes", "confirmada", "pendente", "estimada"]) {
      assert.equal(c[k], null);
      assert.equal(c.cobertura[k], 0);
    }
    assert.equal(c.registros, 0);
    assert.deepEqual(c.ofertas, []);
    assert.deepEqual(c.categorias, []);
    assert.deepEqual(c.destaques, []);
  }
});

test("um total diário por canal, valores em centavos, rankings por cliques e por comissão", () => {
  const entradas = [
    linha({ cliques: 10, conversoes: 1, confirmada: 0.1 }),
    linha({ data: "2028-02-29", confirmada: 0.2, pendente: 0.25 }),
    linha({ id: "b", cliques: 12, conversoes: 0, confirmada: 0.01, link: "valido" }),
    linha({ marketplace: "ml", estimada: 12.5, pendente: 0 }),
    linha({ marketplace: "shopee", cliques: 0, confirmada: 0.2 }),
    linha({ marketplace: "shopee", id: "c", confirmada: 0.1 })
  ];
  const copia = structuredClone(entradas);
  const r = analisar(entradas);
  assert.deepEqual(entradas, copia);
  assert.deepEqual([r.inicio, r.fim], ["2028-02-29", hoje]);
  assert.deepEqual([r.amazon.cliques, r.amazon.conversoes, r.amazon.confirmada, r.amazon.pendente], [22, 1, 0.31, 0.25]);
  assert.equal(r.amazon.cobertura.conversoes, 2);
  assert.equal(r.amazon.destaques[0].estado, "busca");
  assert.equal(r.amazon.destaques[0].id, "b");
  assert.equal(r.amazon.destaques[1].confirmada, 0.3);
  assert.deepEqual(r.amazon.categorias.map(c => c.id), ["tecnologia", "sala-e-escritorio"]);
  assert.deepEqual([r.ml.estimada, r.ml.pendente, r.ml.confirmada], [12.5, 0, null]);
  assert.deepEqual(r.ml.destaques, []);
  assert.deepEqual([r.shopee.cliques, r.shopee.confirmada], [0, 0.3]);
  assert.equal(r.shopee.categorias.length, 1);
  assert.equal(r.shopee.categorias[0].confirmada, 0.3);
});

test("repetições não somam, campos complementares se unem, divergência exclui o dia inteiro", () => {
  const entradas = [
    linha({ cliques: 4 }), linha({ cliques: 4 }), linha({ confirmada: 3 }),
    linha({ marketplace: "ml", cliques: 1, confirmada: 100 }),
    linha({ marketplace: "ml", cliques: 2 }),
    linha({ marketplace: "ml", conversoes: 2 })
  ];
  for (const lote of [entradas, entradas.slice().reverse()]) {
    const r = analisar(lote);
    assert.deepEqual([r.repetidos, r.conflitos, r.ignorados], [1, 1, 0]);
    assert.deepEqual([r.amazon.registros, r.amazon.cliques, r.amazon.confirmada], [1, 4, 3]);
    assert.deepEqual([r.ml.registros, r.ml.confirmada, r.ml.cliques, r.ml.conversoes], [0, null, null, null]);
  }
});

test("última observação por campo, incidências resolvidas e histórico fora de ordem", () => {
  const r = analisar([
    linha({ data: "2028-03-03", preco: 90, taxa: 0, disponivel: false }),
    linha({ data: "2028-03-01", preco: 100, taxa: 2.5, disponivel: true, link: "valido" }),
    linha({ data: "2028-03-02", link: "invalido" }),
    linha({ preco: 90, cliques: 25 }),
    linha({ data: "2028-03-01", marketplace: "shopee", link: "invalido", disponivel: false }),
    linha({ marketplace: "shopee", link: "valido", disponivel: true })
  ]);
  const o = r.amazon.ofertas[0];
  assert.equal(o.data, hoje);
  assert.deepEqual(o.datas, { preco: hoje, taxa: "2028-03-03", disponivel: "2028-03-03", link: "2028-03-02" });
  assert.deepEqual([o.preco, o.taxa, o.disponivel, o.link], [90, 0, false, "invalido"]);
  assert.deepEqual(r.amazon.indisponiveis, [o]);
  assert.deepEqual(r.amazon.invalidos, [o]);
  assert.deepEqual(r.amazon.alteracoes.map(x => x.campo), ["disponivel", "preco", "taxa", "link"]);
  assert.deepEqual(r.amazon.alteracoes[1], { id: "a", nome: "Modelo A", campo: "preco", antes: 100,
    depois: 90, dataAnterior: "2028-03-01", data: "2028-03-03" });
  assert.deepEqual(r.shopee.indisponiveis, []);
  assert.deepEqual(r.shopee.invalidos, []);
  assert.equal(r.shopee.alteracoes.length, 2);
});

test("crescimento depende de duas semanas completas, inclusive um 29 de fevereiro", () => {
  const dias = Array.from({ length: 14 }, (_, i) => linha({
    data: new Date(Date.parse(hoje) - 86400000 * i).toISOString().slice(0, 10),
    cliques: i < 7 ? 5 : 4
  }));
  assert.deepEqual(analisar(dias).amazon.crescimento,
    [{ id: "a", nome: "Modelo A", atual: 35, anterior: 28, variacao: 25 }]);
  assert.deepEqual(analisar(dias.slice(1)).amazon.crescimento, []);
  assert.deepEqual(analisar(dias.map((d, i) => i < 7 ? d : { ...d, cliques: 0 })).amazon.crescimento, []);
  assert.deepEqual(analisar(dias.map(d => ({ ...d, cliques: 4 }))).amazon.crescimento, []);
  assert.deepEqual(analisar([...dias, linha({ cliques: 8 })]).amazon.crescimento, []);
});

test("rejeita entradas inválidas, canal ausente, métricas de produto em busca e dias impossíveis", () => {
  const entradas = [null, {}, ...[
    { cliques: "4" }, { cliques: -2 }, { conversoes: 0.2 }, { confirmada: 0.005 }, { pendente: -1 },
    { taxa: 101 }, { estimada: Infinity }, { preco: 0 }, { disponivel: 1 }, { link: "ok" },
    { data: "2028-02-30", cliques: 1 }, { data: "2028-03-06", cliques: 1 }, { data: "03/03/2028", cliques: 1 },
    { id: "desconhecido", cliques: 1 }, { id: "d", cliques: 1 }, { id: "c", cliques: 1 },
    { id: "b", disponivel: true }, { id: "b", preco: 20 }, { id: "b", taxa: 1 },
    { marketplace: "__proto__", cliques: 3 }, { cliques: null }, { extra: "campo inesperado", cliques: 3 }
  ].map(linha)];
  const r = analisar(entradas);
  assert.equal(r.ignorados, entradas.length);
  assert.equal(r.amazon.registros, 0);
  assert.throws(() => resumir(produtos, [], "2027-02-29"), TypeError);
  assert.throws(() => analisar({}), TypeError);
  assert.throws(() => analisar([linha({ cliques: Number.MAX_SAFE_INTEGER }), linha({ id: "b", cliques: 1 })]), RangeError);
});

test("mesma API em script clássico sem Node, catálogo real e dez mil fichas", () => {
  const script = fs.readFileSync(require.resolve("../../painel/indicadores.js"), "utf8");
  const reais = require("../../dados/loja.json").produtos;
  const scriptBrowser = vm.runInNewContext(script + "\nINDICADORES");
  assert.equal(JSON.stringify(scriptBrowser.resumir(reais, [], hoje)), JSON.stringify(resumir(reais, [], hoje)));
  const muitos = Array.from({ length: 10000 }, (_, i) => ({ ...produtos[0], id: "item-" + i }));
  const r = resumir(muitos, muitos.map(p => linha({ id: p.id, cliques: 1, confirmada: 0.01 })), hoje);
  assert.deepEqual([r.amazon.produtos, r.amazon.cliques, r.amazon.confirmada], [10000, 10000, 100]);
});
