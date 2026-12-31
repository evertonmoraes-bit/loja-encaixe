// Cenários sintéticos em memória. Nenhum link de afiliado é visitado.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../../painel/global-hunter.js');
const { produtos } = require('../../dados/loja.json');
const hoje = '2026-04-15';
const origem = { fonte: 'Shopee Afiliados', data: hoje, elegivel: true };
const categoria = { ...origem, id: 'c1', nome: 'Linha de ensaio', pai: null, equivalentes: [] };
const oferta = (n = 1, extra = {}) => ({
  ...origem, id: 't' + n, nome: 'Unidade de teste ' + n, categoriaId: 'c1', marca: 'Fictícia', modelo: 'Z' + n,
  vendedorId: 'simulacao', segmento: 'Select', quantidade: 1, preco: 9.90, comissao: 2.5,
  link: 'https://s.shopee.com.br/' + String(n).padStart(10, '0'),
  afiliadoConfirmado: true, provaLink: 'referência de teste', permitido: true, disponivel: true,
  imagemAutorizada: true, autenticidadeConfirmada: true, pontos: { ...H.PESOS },
  evidencias: Object.fromEntries(Object.keys(H.PESOS).map(k => [k, 'teste de ' + k])), ...extra
});
const avaliar = (ofertas, base = [], categorias = [categoria]) => H.analisar(base, ofertas, categorias, hoje);
const item = o => avaliar([o]).ranking[0];

test('catálogo real e entradas vazias não produzem ofertas, indicadores ou lacunas', () => {
  const dados = avaliar([], produtos, []);
  assert.deepEqual(dados, { categorias: [], ranking: [], selecionados: [], lacunas: [], loteInicial: [], expansao: [] });
});

test('o link é curto, exato e inalterado. A atribuição exige evidência à parte', () => {
  const { link } = oferta();
  assert(H.linkValido(link));
  for (const url of [
    '', null, {}, link + '\n', ' ' + link, link + '?utm=xx', link + '#', link + '/', link.slice(0, -1),
    link.replace('https:', 'http:'), link.replace('s.', 'www.'), link.replace('br/', 'br:443/'),
    link.replace('br/', 'br.invalid/'), link.replace('br/', 'br@host.invalid/'), link.replace('//', '//abc@'),
    link.replace('br/', 'br/../'), link.replace('br/', 'br/%2f'), link.replace('br/', 'br/\\')
  ]) {
    assert.equal(H.linkValido(url), false, String(url));
    const r = item(oferta(1, { link: url }));
    assert.equal(r.link, null);
    assert(!r.selecionado);
  }
  assert.equal(item(oferta()).link, link);
  assert(!item(oferta(1, { provaLink: '' })).selecionado);
  assert(!item(oferta(1, { afiliadoConfirmado: 'true' })).selecionado);
  assert.equal(avaliar([oferta(), oferta(2, { link })]).selecionados.length, 0);
});

test('oito critérios, limiar estrito, zero conhecido e ausência de dados', () => {
  assert.deepEqual(Object.values(H.PESOS), [20, 20, 15, 15, 10, 10, 5, 5]);
  const o = oferta();
  assert.equal(item(o).nota, 100);
  assert.equal(item(o).diferencaPreco, null);
  assert.equal(item({ ...o, precoReferencia: 10 }).diferencaPreco, -1);
  o.pontos.demanda = 0;
  assert.equal(item(o).nota, 80);
  assert(!item(o).selecionado);
  o.pontos.demanda = 1;
  assert.equal(item(o).nota, 81);
  assert(item(o).selecionado);
  for (const k of Object.keys(H.PESOS)) {
    const sem = oferta();
    delete sem.evidencias[k];
    assert.equal(item(sem).pontos[k], null);
    assert.equal(item(sem).nota, null);
    for (const n of [H.PESOS[k] + 1, -1, '1', 1.5, null]) {
      const erro = oferta();
      erro.pontos[k] = n;
      assert.equal(item(erro).nota, null);
      assert(!item(erro).selecionado);
    }
  }
});

test('restrições de origem, data, confiança, preço, GTIN e elegibilidade', () => {
  const pendentes = [
    { fonte: 'sem origem' }, { data: '2026-04-16' }, { data: '2026-04-07' }, { data: '2026-02-30' },
    { permitido: false }, { disponivel: null }, { elegivel: false }, { imagemAutorizada: false },
    { autenticidadeConfirmada: false }, { vendedorId: '' }, { marca: '' }, { modelo: null },
    { quantidade: 0 }, { segmento: 'Atacado' }, { segmento: 'Outro' }, { gtin: '12345678' },
    { gtin: '00000000' }, { preco: '10' }, { preco: 0 }, { preco: 1.022 }, { comissao: 101 },
    { comissao: -1 }, { comissao: null }, { categoriaId: 'desconhecida' }
  ];
  for (const dados of pendentes) {
    const r = item(oferta(1, dados));
    assert(!r.selecionado && r.motivos.length, JSON.stringify(dados));
  }
  assert(item(oferta(1, { data: '2026-04-08', fonte: 'Shopee Open API' })).selecionado);
  assert.equal(item(oferta(1, { comissao: 0, pontos: { ...H.PESOS, comissao: 0 } })).nota, 90);
  assert.equal(item(oferta(1, { comissao: 0 })).nota, null);
  for (const c of [{ elegivel: false }, { fonte: null }, { data: '2026-03-15' }]) {
    const r = avaliar([oferta()], [], [{ ...categoria, ...c }]);
    assert.equal(r.selecionados.length, 0);
    assert.equal(r.lacunas.length, 0);
  }
});

test('categorias em ordem arbitrária com cobertura de subárvore sem somar duas vezes', () => {
  const base = [
    { id: 'a', nome: 'Registro', dep: 'casa', grupo: 'Coleção local' },
    { id: 'b', nome: 'Arquivado', ativo: false, dep: 'casa' }
  ];
  const raiz = { ...categoria, id: 'raiz', nome: 'Matriz', equivalentes: ['casa'] };
  const filha = { ...categoria, pai: 'raiz', equivalentes: ['colecao-local'] };
  const r = avaliar([oferta()], base, [filha, raiz]);
  assert.equal(r.categorias[1].caminho, 'Matriz › Linha de ensaio');
  assert.deepEqual(r.categorias.map(c => [c.presentes, c.candidatos, c.selecionados]), [[1, 1, 1], [1, 1, 1]]);
  assert.equal(r.lacunas.length, 0);
  assert.equal(avaliar([], base).lacunas.length, 1);
  const incerto = avaliar([], base, [{ ...filha, equivalentes: undefined }, raiz]);
  assert.equal(incerto.lacunas.length, 0);
  assert.equal(incerto.categorias[1].presentes, null);
  assert.equal(incerto.categorias[0].presentes, null);
});

test('dados estruturalmente inválidos interrompem a importação', () => {
  assert.throws(() => avaliar([{}]), /Oferta inválida/);
  assert.throws(() => avaliar([oferta(1, { id: '<script>' })]), /Oferta inválida/);
  assert.throws(() => avaliar([], [], [categoria, categoria]), /repetido/);
  assert.throws(() => avaliar([], [], [{ ...categoria, pai: 'não' }]), /Categoria inválida/);
  assert.throws(() => avaliar([], [], [{ ...categoria, pai: 'xx' }]), /pai conhecido/);
  assert.throws(() => avaliar([], [], [{ ...categoria, pai: 'c1' }]), /ciclo/);
  assert.throws(() => avaliar([], [], [{ ...categoria, equivalentes: ['erro'] }]), /desconhecida/);
  assert.throws(() => H.analisar([], null, [], hoje), /listas/);
  assert.throws(() => H.analisar([], [], [], '2026-02-29'), /data/);
});

test('deduplicação multicanal, incluindo registros inativos e variações de nome', () => {
  const ref = { id: 'reg', nome: 'Câmera para Viagem', asin: 'B000000001',
    ml_pagina: 'https://www.mercadolivre.com.br/p/MLB12345', gtin: '12345670', ativo: false };
  for (const dados of [
    { nome: 'viagem, CAMERÁ' }, { asin: ref.asin }, { mlId: 'MLB-12345' }, { gtin: '00000012345670' },
    { id: 'reg' }, { marca: 'Viagem', modelo: 'Câmera' }
  ]) {
    const r = avaliar([oferta(1, dados)], [ref]);
    assert.equal(r.ranking[0].duplicadoDe, 'reg', JSON.stringify(dados));
    assert.equal(r.selecionados.length, 0);
  }
  const ativo = { ...ref, nome: 'Fictícia Z1', ativo: true };
  const pacote = avaliar([oferta(1, { quantidade: 2 })], [ativo]);
  assert.equal(pacote.selecionados[0].segmento, 'Atacado');
  assert(pacote.ranking[0].marcaDetectada);
  assert.equal(avaliar([oferta()], [ativo]).ranking[0].duplicadoDe, 'reg');
  const kit = { ...ativo, nome: 'Kit de 12 peças Fictícia Z1' };
  assert.equal(avaliar([oferta(1, { quantidade: 12 })], [kit]).ranking[0].duplicadoDe, 'reg');
});

test('uma oferta inválida com a maior nota não bloqueia a melhor equivalente apta', () => {
  const a = oferta(1, { disponivel: false }), b = oferta(2, { modelo: 'Z1' }), c = oferta(3, { modelo: 'Z1' });
  b.pontos.demanda = 18;
  c.pontos.demanda = 19;
  const r = avaliar([a, b, c]);
  assert.deepEqual(r.selecionados.map(o => o.id), ['t3']);
  assert.equal(r.ranking.find(o => o.id === 't2').duplicadoDe, 't3');
  assert(!Object.hasOwn(a, 'selecionado'));
});

test('milhares de registros, limite só no primeiro lote por categoria', () => {
  const ofertas = Array.from({ length: 3000 }, (_, i) => oferta(i, { categoriaId: i < 53 ? 'c1' : 'c2' }));
  ofertas.at(-1).marca = 'Outra Marca de Ensaio';
  const r = avaliar(ofertas, produtos, [categoria, { ...categoria, id: 'c2' }]);
  assert.equal(r.loteInicial.length, 153);
  assert.equal(r.expansao.length, 2847);
  assert.equal(r.selecionados.length, 3000);
  assert.equal(r.categorias[0].selecionados, 53);
  assert(r.loteInicial.some(o => o.id === 't2999'));
});

test('um identificador com dois links diferentes precisa de revisão', () => {
  const r = avaliar([oferta(), oferta(2,{id:'t1'})]);
  assert.equal(r.selecionados.length,0);
  assert(r.ranking.every(o=>o.motivos.some(m=>m.includes('conflitantes'))));
});

test('vínculo explícito preserva a busca e não conta como novo produto', () => {
  const p = {id:'existente', nome:'Acessório de teste', busca:'pesquisa original'};
  const o = oferta(1,{fichaId:p.id,provaEquivalencia:'conferida a especificação do item'});
  const r = avaliar([o],[p]);
  assert.equal(r.ranking[0].vincular, p.id);
  assert.equal(r.loteInicial.length,0);
  for (const variante of [{asin:'B000000001'},{ml:'link'},{ativo:false},{shopee:o.link},{quantidade:2},{busca:null}]) {
    assert(!avaliar([o],[{...p,...variante}]).ranking[0].vincular);
  }
  for (const variante of [{provaEquivalencia:''},{disponivel:false},{fichaId:'outra'},{link:'nao'}]) {
    const t=avaliar([{...o,...variante}],[p]).ranking[0];
    assert(!t.vincular && !t.selecionado);
  }
  assert(!avaliar([o],[p,{id:'outra',nome:o.nome}]).ranking[0].vincular);
  assert(!avaliar([o,o],[p]).ranking.some(t=>t.vincular));
  const pai = {...categoria,id:'pai',elegivel:false};
  assert(!avaliar([o],[p],[pai,{...categoria,pai:'pai'}]).ranking[0].vincular);
  assert.equal(p.busca,'pesquisa original');
  assert(!p.shopee);
});

test('um item não pode ser atribuído a dois vendedores nem recadastrado com outro link',()=>{
  const o=oferta(33);
  assert.equal(item(o).vendedorId,o.vendedorId);
  assert.equal(avaliar([o,{...o,vendedorId:'outro'}]).selecionados.length,0);
  const anterior={id:'outra-ficha',nome:'Título anterior',shopeeItem:o.id,shopeeVendedor:o.vendedorId};
  assert.equal(avaliar([o],[anterior]).selecionados.length,0);
});
