// Anota em dados/registro.json o resultado da conferência do dia. Roda no GitHub (.github/workflows/pages.yml), depois de gerar.js e conferir.js.
// Com ENTRADA preenchida, só junta essa anotação ao arquivo: é assim que o último passo do dia guarda o registro no projeto.
const fs = require('fs'), path = require('path'), ARQ = path.join(__dirname, '..', '..', 'dados', 'registro.json');
const lerLista = () => fs.existsSync(ARQ) ? JSON.parse(fs.readFileSync(ARQ, 'utf8')) : [], gravar = l => fs.writeFileSync(ARQ, JSON.stringify(l.slice(-120), null, 1) + '\n');
if (process.env.ENTRADA) { const e = JSON.parse(process.env.ENTRADA), l = lerLista(); if (!l.some(x => x.quando === e.quando)) gravar([...l, e]); process.exit(0) }
const { erros, n } = require('./conferir.js'), { HOJE, dataBR, posicao, maisVendidos, temML, comparavel, soma, VALE, CONSULTA } = require('./base.js'), { LOJA, TODOS } = require('./dados.js'), { TAG } = require('../../config.js');
const lista = lerLista(), ant = lista[lista.length - 1] || {}, a = ant.n || {};
const ativas = maisVendidos.filter(posicao).length, noAr = (LOJA.ofertas || []).filter(o => o.ate >= HOJE), dia = require('./gerar.js').ofertasDoDia;
const agora = { produtos: TODOS.length, amazon: n.amazon, ml: TODOS.filter(temML).length, shopee: TODOS.filter(p=>p.shopee).length, comparador: TODOS.filter(comparavel).length, ofertas: noAr.map(o => o.id), posicoes: ativas, versao: LOJA.versao };
const itens = [`${agora.produtos} produtos, ${n.paginas} páginas e ${n.amazon + n.ml + n.shopee} links de loja conferidos; os da Amazon estão todos com ${TAG}.`], dif = (k, um, mais) => { const d = agora[k] - (a[k] || 0); if (ant.n && d) itens.push(`${Math.abs(d)} ${Math.abs(d) === 1 ? um : mais} desde a última conferência.`.replace(/^/, d > 0 ? 'Mais ' : 'Menos ')) };
dif('produtos', 'produto', 'produtos'); dif('ml', 'produto com botão do Mercado Livre', 'produtos com botão do Mercado Livre');
for (const id of a.ofertas || []) if (!agora.ofertas.includes(id)) itens.push(`Saiu a oferta “${((LOJA.ofertas || []).find(o => o.id === id) || {}).titulo || id}”: o prazo acabou ou ela foi retirada.`);
if (a.posicoes && !ativas) itens.push('As posições dos mais vendidos passaram de 14 dias e saíram da loja. Atualize no painel, em Mais vendidos.');
else if (ativas && soma(CONSULTA, VALE - 3) <= HOJE) itens.push(`As posições dos mais vendidos valem até ${dataBR(soma(CONSULTA, VALE))}. Atualize no painel.`);
itens.push(`Para conferir o preço hoje: ${dia.map(p => p.nome).join('; ')}.`);
const quando = `${dataBR(HOJE)}${process.env.HOJE ? '' : ' às ' + new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' })}`;
const entrada = { quando, titulo: erros.length ? `Conferência com ${erros.length} problema(s)` : 'Tudo certo', itens: [...itens, ...erros.slice(0, 5)], n: agora };
gravar([...lista, entrada]); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `entrada=${JSON.stringify(entrada)}\n`);
console.log(`Registro de ${quando}: ${entrada.titulo}\n${entrada.itens.map(i => ' - ' + i).join('\n')}`);
