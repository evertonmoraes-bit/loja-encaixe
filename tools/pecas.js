// Peças de divulgação da loja: post (1080x1350), story (1080x1920) e banner (1200x628), com legenda pronta.
// Uso: node tools/pecas.js <pasta-de-saida> [parte do nome]      (usa as imagens de img/; precisa do Playwright)
// Também grava index.html (página para salvar as imagens e copiar as legendas), legendas.txt e pecas.json.
// As peças circulam fora do site: não levam nome nem marca de loja ou fabricante, não têm preço e sempre dizem "Publicidade".
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.resolve(process.argv[2] || 'posts/pecas'), SO = process.argv[3] || '', { TODOS, DEPARTAMENTOS, CONTATO } = require('./site/dados.js'), { arqFoto, fotosDe } = require('./site/base.js');
const LINK = 'lojaencaixe.com.br', AVISO = 'Publicidade: o site tem links de afiliado e a Encaixe pode receber comissão, sem custo a mais para você.';

/* ---------- textos ---------- */
const VITRINES = [
  { arq: 'mais-vendidos', cor: '#071B45', clara: 1, t: 'Os mais vendidos, com data e tudo', tb: 'Os mais vendidos', sb: 'Com a data da consulta e o que conferir.', s: 'O que está nas listas oficiais, para que serve e o que conferir antes.', url: 'mais-vendidos/', leg: 'Separei o que está nas listas oficiais de mais vendidos: eletrônicos, cozinha, casa, beleza e ferramentas.\n\nCada produto mostra a posição e a data da consulta, para que serve e o que conferir antes de comprar.' , tags: '#maisvendidos #casa #cozinha #tecnologia' },
  { arq: 'achadinhos', cor: '#C5D4E8', t: 'Pequenos achados que resolvem', tb: 'Achadinhos que resolvem', sb: 'Um para cada incômodo da casa.', s: 'Porta que range, cabo solto, pneu murcho: tem um para cada incômodo.', url: 'achadinhos/', leg: 'Qual destes incômodos mora na sua casa?\n\n1. A porta que range\n2. O cabo que vive solto\n3. A mancha que não sai\n4. O pneu murcho de domingo\n\nReuni achadinhos que resolvem um por um. Conte nos comentários qual é o seu.', tags: '#achadinhos #achadosparacasa #casa #dicasdecasa' },
  { arq: 'tendencias', cor: '#9BCBDC', t: 'O verão pediu', sb: 'Vento, água gelada e pele protegida.', s: 'Ventilador, garrafa térmica, protetor solar e praia em uma vitrine só.', url: 'tendencias/', leg: 'Casa fresca, bebida gelada e pele protegida.\n\nJuntei o que está em alta neste verão: ventilador, garrafa térmica, protetor solar e itens de praia. Em cada um, o que olhar antes de comprar.', tags: '#verao #praia #casafresca #ventilador' },
  { arq: 'ofertas', cor: '#E29A12', t: 'Oferta se confere na loja', sb: 'Atalhos para as páginas oficiais.', s: 'Atalhos para as páginas oficiais, com o valor que está valendo agora.', url: 'ofertas/', leg: 'Print de oferta envelhece em uma hora.\n\nPor isso a página de ofertas da Encaixe não mostra preço: ela abre direto a página oficial de cada loja, com o valor de agora. E tem quatro cuidados para saber se a oferta é boa mesmo.', tags: '#ofertas #comprasonline #economia #dicas' },
  { arq: 'comparar', cor: '#C9D6E6', t: 'Qual loja sai melhor?', sb: 'Some preço, frete e cupom.', s: 'Some preço, frete e cupom das duas e veja a diferença na hora.', url: 'comparar/', leg: 'O mesmo produto pode ter preço, frete e prazo diferentes em cada loja.\n\nA página Comparar lojas faz a conta: você digita o que viu nas duas e ela mostra qual sai melhor. Também tem um resumo da regra de devolução de cada uma.\n\nSalve para usar na próxima compra.', tags: '#comprasonline #economia #dicas #casa' },
];
const DEPS = {
  'tecnologia': ['Tecnologia sem dor de cabeça', 'Fone, câmera, impressora: o que conferir antes de comprar.', '#tecnologia #homeoffice #setup #dicas'],
  'casa-e-cozinha': ['Cozinha que trabalha por você', 'Eletros, potes e térmicos, com o que olhar antes.', '#cozinha #airfryer #utilidadesdomesticas #casa'],
  'beleza': ['Beleza de todo dia', 'Pele, cabelo e protetor solar, com o que ler no rótulo.', '#skincare #cabelos #protetorsolar #beleza'],
  'ferramentas': ['Caixa de ferramentas pronta', 'Para furar, medir e montar em casa.', '#ferramentas #facavocemesmo #consertos #casa'],
  'utilidades': ['O que sempre falta em casa', 'Limpeza, pilhas e lazer, antes de acabar.', '#limpeza #utilidades #casalimpa #casa'],
  'infantil': ['Para brincar sem tela', 'Brinquedos e cuidado do bebê, com a idade indicada à vista.', '#maternidade #brinquedos #bebe #brincar'],
  'automotivos': ['Carro em ordem', 'Calibrar, aspirar e arrumar o porta-malas.', '#carro #cuidadoautomotivo #viagem #dicas'],
};
const PRODUTOS = [
  ['echo-dot', 'Música com a mão na massa', 'Caixa de som com assistente de voz', 'Pedir uma música, marcar o tempo do forno e apagar a luz sem levantar: é para isso que serve uma caixa de som com assistente de voz.\n\nAntes de comprar, confira: Wi-Fi na cozinha, tomada por perto e lâmpada compatível.', '#casainteligente #tecnologia #cozinha'],
  ['jbl-tune-530bt', 'Um dia inteiro sem fio', 'Fone de ouvido sem fio', 'Fone sem fio bom é o que não pede tomada no meio do dia.\n\nAntes de comprar, confira: horas de bateria, se vem com cabo de carga e se o seu aparelho tem Bluetooth.', '#fone #homeoffice #musica'],
  ['garrafa-stanley', 'Gelada do trabalho ao treino', 'Garrafa térmica de 710 ml', 'Água à mão é água que você bebe.\n\nAntes de comprar, confira: capacidade, se cabe no porta-copos e se a tampa vai à lava-louças.', '#garrafatermica #treino #verao'],
  ['airfryer-philips-walita', 'Jantar crocante, pouco óleo', 'Air fryer de 6,2 litros', 'Para a família comer junto, o tamanho do cesto conta mais do que a potência.\n\nAntes de comprar, confira: litros, voltagem da sua tomada e o espaço na bancada com a gaveta aberta.', '#airfryer #cozinha #jantar'],
  ['ventilador-mondial', 'Vento onde você está', 'Ventilador de mesa de 30 cm', 'Da mesa do escritório para o criado-mudo: ventilador pequeno vai junto.\n\nAntes de comprar, confira: voltagem, se fica na parede e o espaço que ele ocupa.', '#verao #calor #ventilador'],
  ['nivea-sun-fps70', 'Protetor antes de sair', 'Protetor facial FPS 70', 'Deixe o protetor ao lado da chave de casa. É o jeito mais fácil de lembrar.\n\nAntes de comprar, confira: FPS, proteção UVA e se é próprio para o rosto. E reaplique durante o dia.', '#protetorsolar #skincare #verao'],
  ['parafusadeira-wap-12v', 'Montar móvel sem calo na mão', 'Parafusadeira e furadeira sem fio', 'Cama, estante, prateleira: tudo vem com parafuso.\n\nAntes de comprar, confira: se fura o material da sua parede, quantas baterias vêm e o que tem na maleta.', '#ferramentas #facavocemesmo #montagem'],
  ['extratora-wap-spot-cleaner', 'Caiu no sofá? Puxa', 'Extratora portátil', 'Ela molha, você esfrega e ela puxa a sujeira. Serve para sofá, colchão e banco do carro.\n\nAntes de comprar, confira: voltagem, tamanho dos reservatórios e se o tecido aceita água.', '#limpeza #sofa #casalimpa'],
  ['compressor-de-ar-mibee', 'Pneu calibrado na garagem', 'Compressor de ar portátil', 'Dá para calibrar antes de sair, sem passar no posto.\n\nAntes de comprar, confira: a pressão do seu pneu, o tipo de bico e quanto dura a bateria.', '#carro #viagem #dicas'],
  ['percarbonato-de-sodio', 'Branco de novo, sem cloro', 'Percarbonato de sódio, 1 kg', 'Camiseta amarelada, pano de prato manchado, rejunte escuro: dilua em água morna e deixe agir.\n\nAntes de usar, confira o rótulo e teste em um cantinho do tecido.', '#limpeza #lavanderia #dicasdecasa'],
  ['cadeira-de-praia-mor', 'Praia sem briga com a cadeira', 'Cadeira de praia alta', 'Assento mais alto faz diferença na hora de levantar.\n\nAntes de comprar, confira: altura do assento, peso para carregar e quanto ela aguenta.', '#praia #verao #ferias'],
  ['suporte-notebook-aluminio', 'Tela na altura dos olhos', 'Suporte de alumínio para notebook', 'O pescoço agradece e o ar circula embaixo.\n\nAntes de comprar, confira: polegadas do notebook, altura máxima e se ele dobra para viajar.', '#homeoffice #setup #ergonomia'],
];
const URL = { 'echo-dot': 'departamentos/tecnologia.html' };   // o endereço da página leva uma marca da loja parceira
const fecha = (texto, url, tags) => `${texto}\n\nVeja em ${LINK}/${url} ou no link da bio de ${CONTATO.instaNome}.\n\n${AVISO}\n\n${tags}`;
const produto = id => TODOS.find(p => p.id === id);
const PECAS = [
  ...VITRINES.map(v => ({ ...v, tipo: 'vitrine', grupo: 'Vitrines da loja', nome: 'vitrine-' + v.arq, img: `img/larga/b-${v.arq}-1600.webp`, url: v.url, legenda: fecha(v.leg, v.url, v.tags) })),
  ...DEPARTAMENTOS.filter(d => DEPS[d.id] && fotosDe(d).length > 3).map(d => ({ tipo: 'grade', grupo: 'Departamentos', nome: 'dep-' + d.id, r: d.nome, t: DEPS[d.id][0], s: DEPS[d.id][1], imgs: fotosDe(d).map(i => arqFoto(i, 1000)), url: `departamentos/${d.id}.html`, legenda: fecha(`${DEPS[d.id][0]}.\n\n${d.abre}\n\nAntes de comprar:\n${d.dicas.map(x => '• ' + x).join('\n')}`, `departamentos/${d.id}.html`, DEPS[d.id][2]) })),
  ...PRODUTOS.filter(([id]) => produto(id)).map(([id, t, s, leg, tags]) => ({ tipo: 'produto', grupo: 'Produtos', nome: 'produto-' + id, r: s, t, s: 'Veja para que serve e o que conferir antes de comprar.', imgs: [arqFoto(id, 1000)], url: URL[id] || `produtos/${id}.html`, legenda: fecha(leg, URL[id] || `produtos/${id}.html`, tags) })),
];

/* ---------- desenho ---------- */
const FORMATOS = { post: [1080, 1350], story: [1080, 1920], banner: [1200, 628] };
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'), u = f => 'file://' + path.join(RAIZ, f);
const logo = c => `<span class="logo"><svg viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="6.5" fill="none" stroke="currentColor" stroke-width="4.5"/><rect x="11" y="11" width="10" height="10" rx="1.8" fill="${c ? '#10B981' : '#059669'}"/></svg>encaixe</span>`;
const CSS = `@font-face{font-family:B;src:url(${u('fontes/bricolage.woff2')});font-weight:600 800}@font-face{font-family:I;src:url(${u('fontes/instrument.woff2')});font-weight:400 700}
*{box-sizing:border-box;margin:0}body{overflow:hidden;font-family:I;color:#0F172A;-webkit-font-smoothing:antialiased;position:relative}
.logo{display:inline-flex;align-items:center;gap:.32em;font:800 58px/1 B;letter-spacing:-.045em}.logo svg{width:.96em}
h1{font:700 104px/1 B;letter-spacing:-.038em;text-wrap:balance}.s{font-size:39px;line-height:1.32;text-wrap:balance}.r{font-weight:600;font-size:35px}
.pub{font-weight:600;font-size:25px}.u{font-weight:600;font-size:37px}.clara{color:#fff}.clara .s{color:#CBD5E1}
.linha{display:flex;justify-content:space-between;align-items:center;gap:30px}
/* vitrines: fundo da própria cena, texto em cima */
.vit .fundo{position:absolute;right:0;object-fit:cover;object-position:100% 50%;-webkit-mask-image:linear-gradient(transparent,#000 16%,#000 100%)}
.vit .txt{position:relative;display:flex;flex-direction:column;gap:26px;padding:62px 64px}
.vit .pe{position:absolute;left:0;right:0;bottom:0;padding:0 64px;height:104px;background:#0F172A;color:#fff}
.post.vit .fundo{left:0;width:1080px;height:800px;bottom:104px}.post.vit .txt{gap:30px}
.story.vit .fundo{left:0;width:1080px;height:850px;top:750px}.story.vit .txt{padding-top:262px}.story.vit .pe{height:auto;top:1600px;bottom:0;padding-top:0;align-items:flex-start;padding-top:44px}
.banner.vit .fundo{inset:0;width:1200px;height:628px;-webkit-mask-image:none}
/* produto e departamento: foto em cima, bloco azul embaixo */
.foto{display:grid;gap:8px;background:#0F172A}.foto img{width:100%;height:100%;object-fit:cover;min-height:0;min-width:0}.foto.q{grid-template:1fr 1fr/1fr 1fr}
.bloco{background:#0F172A;color:#fff;display:flex;flex-direction:column;justify-content:space-between}.bloco .r{color:#A9B8D0}.bloco .s{color:#CBD5E1}.bloco .m{display:grid;gap:18px}
.post.fot{display:grid;grid-template-rows:950px 400px}.post.fot .bloco{padding:34px 56px 34px}.post.fot h1{font-size:80px}.post.fot .m{gap:12px}.post .foto img{object-position:50% 22%}
/* no story, os 190 px de cima e os 270 de baixo ficam livres: o Instagram cobre essas faixas */
.story.fot{display:grid;grid-template-rows:1080px 650px;padding-top:190px;background:#0F172A}.story.fot .bloco{padding:38px 64px 0;justify-content:flex-start;gap:30px}.story.fot h1{font-size:90px}.story.fot .m{gap:12px}
.banner{font-size:16px}.banner .logo{font-size:42px}.banner h1{font-size:70px}.banner .s{font-size:27px}.banner .r{font-size:24px}.banner .pub{font-size:19px}.banner .u{font-size:26px}
.banner .txt{position:relative;width:570px;height:628px;padding:46px 20px 42px 54px;display:flex;flex-direction:column;justify-content:space-between}.banner .m{display:grid;gap:16px}.banner.vit .m{width:360px}.banner.vit h1{font-size:62px}
.banner.fot{display:grid;grid-template-columns:572px 628px;background:#0F172A;color:#fff}.banner.fot .foto{height:628px}.banner.fot .s{color:#CBD5E1}.banner.fot .r{color:#A9B8D0}`;
function corpo(p, f) {
  const [w, h] = FORMATOS[f], cl = p.clara || p.tipo !== 'vitrine', cab = `<style>${CSS}body{width:${w}px;height:${h}px${p.cor ? `;background:${p.cor}` : ''}}</style>`, foto = p.imgs && `<div class="foto${p.imgs.length > 1 ? ' q' : ''}">${p.imgs.map(i => `<img src="${u(i)}">`).join('')}</div>`, rot = p.r ? `<div class="r">${esc(p.r)}</div>` : '';
  const b = f === 'banner', txt = `<h1>${esc(b && p.tb || p.t)}</h1><p class="s">${esc(b && p.sb || p.s)}</p>`, fim = `<div class="linha"><span class="u">${LINK}</span><span class="pub">Publicidade · links de afiliado</span></div>`;
  if (f === 'banner') return [`banner ${p.tipo === 'vitrine' ? 'vit' : 'fot'}${cl ? ' clara' : ''}`, cab + (p.tipo === 'vitrine' ? `<img class="fundo" src="${u(p.img)}">` : '') + `<div class="txt">${logo(cl)}<div class="m">${rot}${txt}</div><div><div class="u">${LINK}</div><div class="pub">Publicidade · links de afiliado</div></div></div>` + (foto || '')];
  if (p.tipo === 'vitrine') return [`${f} vit${cl ? ' clara' : ''}`, cab + `<img class="fundo" src="${u(p.img)}"><div class="txt"><div class="linha">${logo(cl)}</div>${txt}</div><div class="pe linha"><span class="u">${LINK}</span><span class="pub">Publicidade · links de afiliado</span></div>`];
return [`${f} fot`, cab + foto + `<div class="bloco"><div class="m">${rot}<h1>${esc(p.t)}</h1></div><div class="linha">${logo(1)}<span style="text-align:right"><span class="u">${LINK}</span><br><span class="pub">Publicidade · links de afiliado</span></span></div></div>`];
}
(async () => {
  fs.mkdirSync(SAIDA, { recursive: true }); const b = await chromium.launch(), fila = PECAS.filter(p => p.nome.includes(SO)).flatMap(p => Object.keys(FORMATOS).map(f => [p, f])), tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'pecas-')), total = fila.length;
  await Promise.all([0, 1, 2].map(async k => {
    const pg = await b.newPage(), arq = path.join(tmp, k + '.html');
    for (let x; (x = fila.shift());) {
      const [p, f] = x, [w, h] = FORMATOS[f], [classe, html] = corpo(p, f); await pg.setViewportSize({ width: w, height: h });
      fs.writeFileSync(arq, `<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><body class="${classe}">${html}</body></html>`); await pg.goto('file://' + arq, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready);
      const r = await pg.evaluate(([f, W, H]) => {   // o título diminui até caber
        const t = document.querySelector('h1'), cx = document.querySelector('.txt,.bloco'), limite = f === 'banner' ? H - 42 : f === 'post' ? (cx.className === 'txt' ? 560 : H - 33) : cx.className === 'txt' ? 800 : 1655; let s = parseFloat(getComputedStyle(t).fontSize); const min = f === 'banner' ? 44 : 64;
        const fundo = () => Math.max(...[...cx.children].map(e => e.getBoundingClientRect().bottom)), passa = () => t.scrollWidth > t.clientWidth + 1 || fundo() > limite || cx.scrollHeight > cx.clientHeight + 2; while (passa() && s > min) t.style.fontSize = --s + 'px';
        return { ok: !passa(), s, fundo: fundo(), limite, img: [...document.images].every(i => i.complete && i.naturalWidth), fonte: document.fonts.check('700 40px B') && document.fonts.check('400 20px I') };
      }, [f, w, h]);
      if (!r.ok || !r.img || !r.fonte) throw new Error(`Não coube ou faltou algo em ${p.nome} (${f}): ${JSON.stringify(r)}`);
      await pg.screenshot({ path: path.join(SAIDA, `${p.nome}-${f}.jpg`), type: 'jpeg', quality: 88 });
    }
  }));
  await b.close(); fs.rmSync(tmp, { recursive: true, force: true });
  for (const p of PECAS) { const m = p.legenda.match(/R\$|\d\s*%|\bAmazon\b|Mercado Livre|\bAlexa\b|\bEcho\b/i); if (m) throw new Error(`Legenda de ${p.nome} tem "${m[0]}"`) }
  const lista = PECAS.map(({ nome, grupo, t, r, url, legenda }) => ({ nome, grupo, titulo: t, tema: r || '', link: `https://${LINK}/${url}`, legenda }));
  fs.writeFileSync(path.join(SAIDA, 'pecas.json'), JSON.stringify(lista, null, 1)); fs.writeFileSync(path.join(SAIDA, 'index.html'), require('./pecas-pagina.js')(lista, FORMATOS));
  fs.writeFileSync(path.join(SAIDA, 'legendas.txt'), PECAS.map(p => `### ${p.nome}\n${p.legenda}`).join('\n\n\n') + '\n'); console.log(`${total} imagens e ${PECAS.length} legendas em ${SAIDA}`);
})().catch(e => { console.error(e.message); process.exit(1) });
