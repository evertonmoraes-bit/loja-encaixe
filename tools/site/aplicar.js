// Aplica em dados/loja.json o texto que o botão "Copiar as mudanças" do painel gera.
// Uso: node tools/site/aplicar.js mudancas.json        (depois: gerar.js e conferir.js)
// Nada é gravado se alguma mudança quebrar as regras de painel/regras.js. Imagem escolhida no painel não vem nessa cópia: prepare com imagens.py.
const fs = require('fs'), path = require('path'), RAIZ = path.resolve(__dirname, '..', '..'), ARQ = path.join(RAIZ, 'dados', 'loja.json'), REGRAS = require('../../painel/regras.js');
if (!process.argv[2]) { console.error('Informe o arquivo com as mudanças copiadas do painel.'); process.exit(1) }
const loja = JSON.parse(fs.readFileSync(ARQ, 'utf8')), d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), feito = [], erros = [];
const PERMITE = ['produtos', 'departamentos', 'comodos', 'ofertas'], hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
for (const [c, m] of Object.entries(d)) {
  if (!PERMITE.includes(c)) { erros.push(`não conheço "${c}"`); continue }
  loja[c] = loja[c] || [];
  for (const [id, x] of Object.entries(m)) {
    const i = loja[c].findIndex(y => y.id === id), nome = x.novo ? x.novo.nome || x.novo.titulo : i >= 0 ? loja[c][i].nome || loja[c][i].titulo : id;
    if (x.sai) { if (i >= 0) loja[c].splice(i, 1); feito.push(`${c}: saiu ${nome}`); continue }
    if (x.novo) { if (x.novo.id !== id) { erros.push(`${id}: id não confere`); continue } if (i >= 0) loja[c][i] = x.novo; else loja[c].push(x.novo); feito.push(`${c}: entrou ${nome}`) }
    else if (i >= 0) { Object.assign(loja[c][i], x.muda); for (const k of x.tira || []) delete loja[c][i][k]; feito.push(`${c}: ${nome} (${[...Object.keys(x.muda || {}), ...(x.tira || [])].join(', ')})`) }
    else { erros.push(`${id}: não existe na loja`); continue }
    const y = loja[c].find(z => z.id === id); if (c === 'produtos') { y.mudou = hoje; for (const e of REGRAS.produto(y, loja)) erros.push(`${y.nome}: ${e.msg}`) } if (c === 'ofertas') for (const e of REGRAS.oferta(y, 'lojaencaixe-20')) erros.push(`${y.titulo}: ${e.msg}`);
  }
}
if (erros.length || !feito.length) { console.error('Nada foi gravado.\n' + (erros.map(e => '- ' + e).join('\n') || 'Não há mudanças no arquivo.')); process.exit(1) }
loja.versao = (loja.versao || 0) + 1; loja.atualizado = hoje; fs.writeFileSync(ARQ, JSON.stringify(loja, null, 1) + '\n'); console.log(feito.map(f => '- ' + f).join('\n') + `\nVersão ${loja.versao}. Agora rode gerar.js e conferir.js.`);
