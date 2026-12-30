// Casos sintéticos locais. Nenhuma credencial, arquivo de entrada ou consulta a parceiros.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const S = require('./estado.js');
const { rodada, sinal } = require('./motor.js');
const target = require('./robos/target.js');
const { PESOS } = require('../../painel/global-hunter.js');
const loja = structuredClone(require('../../dados/loja.json'));
const quando = new Date('2026-12-29T15:00:00Z'), data = S.agora(quando).dia;
const origem = { data, fonte: 'Shopee Afiliados', elegivel: true };
const categoria = { ...origem, id: 'cat_privada', nome: 'Linha de ensaio', equivalentes: [] };
const oferta = {
  ...origem, id: 'item_privado', nome: 'Teste de integração', categoriaId: categoria.id,
  marca: 'Marca de ensaio', modelo: 'ZZ991', quantidade: 1, vendedorId: 'vendedor_privado',
  segmento: 'Select', preco: 19.5, comissao: 2, link: 'https://s.shopee.com.br/' + 'X'.repeat(10),
  permitido: true, autenticidadeConfirmada: true, disponivel: true, imagemAutorizada: true,
  afiliadoConfirmado: true, provaLink: 'comprovante privado', pontos: { ...PESOS },
  evidencias: Object.fromEntries(Object.keys(PESOS).map(k => [k, 'nota privada']))
};
const id = loja.produtos.find(p => p.ativo !== false && p.asin && p.ml).id;
const exclusivo = { id: 'teste-exclusivo', nome: 'Ficha exclusiva', dep: 'tecnologia', shopee: 'destino de ensaio' };
loja.produtos.push(exclusivo);
const marketplaces = {
  categorias: [categoria], ofertas: [oferta, { ...oferta, id: 'outro', link: 'https://s.shopee.com.br/' + 'Y'.repeat(10) }],
  registros: [
    { marketplace: 'amazon', id, data, cliques: 20, conversoes: 2, confirmada: 2.35 },
    { marketplace: 'ml', id, data, pendente: 0.5, estimada: 3.1, disponivel: false },
    { marketplace: 'shopee', id: exclusivo.id, data, link: 'invalido', taxa: 2.5 }
  ]
};
const rodar = (e, op = {}) => rodada(e, { loja, quando, ...op });
const mensagens = e => e.mensagens.filter(m => m.tipo === 'marketplaces');
function verificarPrivacidade(e) {
  const dados = JSON.stringify(e);
  for (const termo of [oferta.link, oferta.id, oferta.vendedorId, oferta.provaLink, categoria.id, 'nota privada', 'Teste de integração'])
    assert(!dados.includes(termo), 'O estado não deve incluir material bruto de curadoria.');
  assert(!JSON.stringify(sinal(e)).includes('globalHunter'));
}

test('fonte ausente ou vazia informa indisponibilidade sem avisos repetidos', async () => {
  let e = await rodar(S.novo());
  assert.equal(e.insights.globalHunter.estado, 'indisponivel');
  const alertas = e.alertas;
  e = await rodar(e, { marketplaces: { registros: [], ofertas: [], categorias: [] } });
  assert.match(e.integracoes.find(i => i.nome === 'Encaixe Global Hunter').texto, /indisponíveis/);
  assert.deepEqual(e.alertas, alertas);
  assert.equal(mensagens(e).length, 0);
});

test('Atlas recebe agregados, sem mudar ranking, sinal, comissões ou propostas', async t => {
  const rede = t.mock.method(globalThis, 'fetch', () => { throw Error('Rede desabilitada'); });
  const base = await rodar(S.novo()), e = await rodar(S.novo(), { marketplaces });
  const g = e.insights.globalHunter;
  assert.equal(g.estado, 'disponivel');
  assert.deepEqual([g.curadoria.lacunas, g.curadoria.selecionadas, g.curadoria.duplicadas, g.curadoria.maiorNotaSelecionada], [1, 1, 1, 100]);
  assert.equal(g.indicadores.amazon.confirmada, 2.35);
  assert.equal(g.indicadores.amazon.invalidos, null);
  assert.equal(g.indicadores.ml.confirmada, null);
  assert.equal(g.indicadores.ml.pendente, 0.5);
  assert.equal(g.indicadores.ml.estimada, 3.1);
  assert.equal(g.indicadores.ml.indisponiveis, 1);
  assert.equal(g.indicadores.shopee.invalidos, 1);
  assert.deepEqual(mensagens(e).map(m => m.para), ['atlas']);
  assert.equal(mensagens(await rodar(e, { marketplaces })).length, 1);
  for (const campo of ['ranking', 'campanhas', 'propostas', 'dinheiro', 'metricas', 'comissoes', 'criativos'])
    assert.deepEqual(e[campo], base[campo]);
  assert.deepEqual(sinal(e), sinal(base));
  assert.equal(rede.mock.callCount(), 0);
  verificarPrivacidade(e);
});

test('comando do cofre em memória vale uma vez e não deixa relatório aberto', async () => {
  const comandos = [{ id: 'ensaio-1', tipo: 'marketplaces', dados: marketplaces }];
  const e = await rodar(S.novo(), { comandos });
  assert.deepEqual(e.aplicados, ['ensaio-1']);
  assert.equal(e.insights.globalHunter.estado, 'disponivel');
  verificarPrivacidade(e);
  const segunda = await rodar(e, { comandos });
  assert.equal(segunda.insights.globalHunter.estado, 'indisponivel');
  assert.equal(mensagens(segunda).length, 1);
  verificarPrivacidade(segunda);
});

test('dados inválidos não expõem texto do arquivo e pausa do HUNTER é respeitada', async () => {
  const e = await rodar(S.novo(), { marketplaces: { categorias: [categoria, categoria] } });
  assert.equal(e.insights.globalHunter.estado, 'invalido');
  assert(e.robos.profit.ultima);
  assert.equal(mensagens(e).length, 0);
  verificarPrivacidade(e);
  const parado = S.novo();
  parado.robos.hunter.ligado = false;
  const p = await rodar(parado, { marketplaces });
  assert.equal(p.insights.globalHunter.estado, 'pausado');
  assert.equal(mensagens(p).length, 0);
  verificarPrivacidade(p);
});

test('fichas sem destino Amazon saem das novas sugestões mesmo com ranking antigo', async t => {
  t.after(require('./destinos-teste.cjs')(loja));
  const e = await rodar(S.novo());
  assert(!e.ranking.some(r => r.id === exclusivo.id));
  const catalogo = structuredClone(loja);
  const grupos = dados => target.candidatas(e, dados).flatMap(c => c.grupos.flatMap(g => g.produtos));
  const removido = grupos(catalogo)[0];
  assert(removido);
  const ficha = catalogo.produtos.find(p => p.id === removido);
  delete ficha.busca;
  ficha.shopee = 'destino de ensaio';
  assert(!grupos(catalogo).includes(removido));
});

test('cada proposta respeita os destinos efetivamente presentes no build', async () => {
  const P = require('./politica'), e = await rodar(S.novo());
  for (const campanha of target.candidatas(e,loja)) {
    for (const grupo of campanha.grupos) assert.deepEqual(P.destino(grupo.url,'google'),[]);
  }
  for(const proposta of e.propostas.filter(x=>x.tipo==='campanha'))
    assert.deepEqual(P.campanha(proposta.dados),[]);
  assert.equal(e.campanhas.length,0);
});
