// Monta a loja em cada estado que o painel deixa publicar e confere se nenhum deles quebra a publicação. Trabalha em uma cópia temporária.
// Uso: node tools/site/testar.js [grupo]     (rode depois de mudar gerar.js, base.js, conferir.js, os guias ou as regras do painel; leva uns 2 minutos)
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process'), RAIZ = path.resolve(__dirname, '..', '..');
const REGRAS = require('../../painel/regras.js'), TEXTO = fs.readFileSync(path.join(RAIZ, 'dados', 'loja.json'), 'utf8'), L = JSON.parse(TEXTO), casos = [];
const caso = (grupo, nome, muda) => (!process.argv[2] || process.argv[2] === grupo) && casos.push({ grupo, nome, muda }), acha = (d, id) => d.produtos.find(p => p.id === id);
const nova = id => ({ id, nome: 'Pets', curto: 'Casa e passeio', titulo: 'Pets', desc: 'Pets: produtos escolhidos pela Encaixe, com o que conferir antes de comprar na loja parceira.', abre: '', dicas: [], fotos: [] });
L.produtos.forEach((p, i) => {
  caso('esconder', p.id, d => { acha(d, p.id).ativo = false });
  caso('link', p.id + ': outra busca', d => { const x = acha(d, p.id); delete x.asin; x.busca = 'busca de teste' });
  caso('link', p.id + ': outro ASIN', d => { const x = acha(d, p.id); delete x.busca; x.asin = 'B0TESTE' + String(100 + i) });
  caso('categoria', p.id + ' muda', d => { const x = acha(d, p.id); if (x.dep) { delete x.dep; x.comodo = d.comodos[0].id } else { delete x.comodo; x.dep = d.departamentos[0].id } });
});
caso('departamento','só organizadores',d=>{for(const p of d.produtos) if(p.dep) p.ativo=false});
for (const o of L.departamentos) {
  caso('departamento', o.id + ' apagado', d => { const outro = d.departamentos.find(x => x.id !== o.id).id; for (const p of d.produtos) if (p.dep === o.id) p.dep = outro; d.departamentos = d.departamentos.filter(x => x.id !== o.id) });
  caso('departamento', o.id + ' vazio', d => { for (const p of d.produtos) if (p.dep === o.id) p.ativo = false });
}
for (const o of L.comodos) caso('departamento', o.id + ' vazio', d => { for (const p of d.produtos) if (p.comodo === o.id) p.ativo = false });
caso('departamento', 'novo, sem produto', d => { d.departamentos.push(nova('pets')) }); caso('departamento', 'novo, com produto', d => { d.departamentos.push(nova('pets')); const x = d.produtos[0]; delete x.comodo; x.dep = 'pets' });
for (const v of ['achadinhos', 'tendencias', 'aulas']) caso('vitrine', v + ' vazia', d => { for (const p of d.produtos) p.vitrines = (p.vitrines || []).filter(x => x !== v) });
caso('vitrine', 'nenhuma', d => { for (const p of d.produtos) p.vitrines = [] }); caso('vitrine', 'sem posições', d => { for (const p of d.produtos) p.posicao = null });
caso('ml', 'todos com link', d => { d.produtos.forEach((p, i) => { p.ml = 'https://meli.la/1a2B3' + i }) }); caso('ml', 'um com link', d => { d.produtos[0].ml = 'https://meli.la/1a2B3c4' });
caso('extremo', 'só departamentos', d => { for (const p of d.produtos) if (p.comodo) p.ativo = false }); caso('extremo', 'só organizadores', d => { for (const p of d.produtos) if (p.dep) p.ativo = false });
caso('extremo', 'produto novo sem foto', d => { const x = { ...L.produtos.find(p => p.dep), id: 'produto-de-teste', nome: 'Produto de teste', foto: 'padrao', combina: [], vitrines: [], palavras: '', posicao: null }; delete x.guia; d.produtos.push(x) });

const roda = (pasta, arq) => new Promise(r => { const p = spawn('node', ['tools/site/' + arq], { cwd: pasta }); let t = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => t += x); p.on('close', c => r({ c, t })) });
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'encaixe-')), fila = [...casos], quebras = [];
  await Promise.all(Array.from({ length: Math.max(1, Math.min(4, os.cpus().length - 1)) }, async (_, k) => {
    const C = path.join(tmp, String(k)); fs.mkdirSync(C);
    for (const e of fs.readdirSync(RAIZ)) { if (/^(\.|posts$|node_modules$)/.test(e)) continue; if (['img', 'og', 'fontes', 'painel', 'fotos'].includes(e)) fs.symlinkSync(path.join(RAIZ, e), path.join(C, e)); else fs.cpSync(path.join(RAIZ, e), path.join(C, e), { recursive: true, filter: s => !/tools[\\/](3d|estudio)/.test(s) }) }
    for (let c; (c = fila.shift());) {
      const d = JSON.parse(TEXTO); c.muda(d); fs.writeFileSync(path.join(C, 'dados', 'loja.json'), JSON.stringify(d));
      const barra = d.produtos.filter(p => p.ativo !== false).flatMap(p => REGRAS.produto(p, d))[0]; let r = await roda(C, 'gerar.js'); if (!r.c) r = await roda(C, 'conferir.js');
      if (!r.c && c.grupo==='departamento') {
        const deps = new Set(d.produtos.filter(p=>p.ativo!==false).map(p=>p.dep));
        for (const f of ['index.html','404.html','produtos/index.html','selecao/index.html','climatizacao/index.html','novidades/index.html']) {
          const html = fs.readFileSync(path.join(C,f),'utf8');
          for (const [,dep] of html.matchAll(/href="(?:\.\.\/|\/)?departamentos\/([a-z0-9-]+)\.html/g))
            if (!deps.has(dep)) quebras.push(c.nome + ' deixou link para ' + dep + ' em ' + f);
        }
      }
      if (r.c) quebras.push(`${c.grupo}, ${c.nome}${barra ? ` (o painel já barra: ${barra.msg})` : ''}: ${r.t.split('\n').filter(l => /Error:|^ - /.test(l)).slice(0, 2).join(' | ')}`);
    }
  }));
  fs.rmSync(tmp, { recursive: true, force: true }); console.log(quebras.length ? `${quebras.length} de ${casos.length} estados quebram a publicação:\n- ${quebras.join('\n- ')}` : `${casos.length} estados do painel conferidos: todos geram uma loja válida.`); process.exit(quebras.length ? 1 : 0);
})();
