// Gera os carrosséis do Instagram (imagens 1080x1350) a partir de tools/posts.js.
// Uso: node tools/carrossel.js [pasta-das-bancadas] [pasta-de-saida] [arq1,arq2]      (padrão: posts/bancadas e posts)
// A pasta das bancadas traz <guia>.png, feitas por tools/estudio/bancadas.py. A capa e os passos são pedaços vizinhos da mesma
// cena: ao arrastar, a bancada continua de um slide para o outro. A foto de perfil vem de <pasta-de-saida>/foto-de-perfil.png.
// Saída: <pasta-de-saida>/carrossel-<arq>/01.jpg, 02.jpg ... na ordem de postagem.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { PERFIL, SITE, CARROSSEIS } = require('./posts.js'), { esc, FONTES, logo, seta, xis, preciso, RAIZ } = require('./marca.js');
const CENAS = path.resolve(process.argv[2] || 'posts/bancadas'), SAIDA = path.resolve(process.argv[3] || 'posts'), SO = process.argv[4] ? process.argv[4].split(',') : null;
const cena = g => preciso(path.join(CENAS, g + '.png')), foto = id => preciso(path.join(RAIZ, `img/produtos/${id}-640.webp`)), avatar = () => preciso(path.join(SAIDA, 'foto-de-perfil.png'));

const CSS = `${FONTES}
body{width:1080px;height:1350px;background:#F1F5F9}
.topo{position:absolute;left:84px;right:84px;top:66px;height:100px;display:flex;justify-content:space-between;align-items:center}
.et{font-weight:600;font-size:30px;line-height:1;background:#fff;padding:18px 26px;border-radius:99px}
.n{width:100px;height:100px;border-radius:27px;background:#0F172A;color:#fff;font:700 60px/96px B;text-align:center;letter-spacing:-.02em}
.txt{position:absolute;left:84px;right:84px}
.pe{position:absolute;left:0;right:0;bottom:0;height:95px;padding:0 84px;display:flex;justify-content:space-between;align-items:center;color:#fff;font-weight:600;font-size:30px}
.pe.faixa{background:#0B1528}.pe span:last-child{display:flex;align-items:center;gap:16px}
/* trilha: cada passo é uma peça que se encaixa */
.trilha{display:flex;gap:12px}.trilha i{width:30px;height:30px;border-radius:9px;border:4px solid rgba(255,255,255,.38)}.trilha i.ok{background:#fff;border-color:#fff}
/* capa e passos: o texto fica na parede da cena */
.capa .txt{top:184px}.capa h1{font-size:126px;line-height:.98}.capa h1 span{display:block;white-space:nowrap;width:max-content}.capa p{font-size:42px;line-height:1.28;color:#334155;margin-top:20px;text-wrap:balance}
.passo .txt{top:200px}.passo h2{font-size:84px;line-height:1.02;max-width:912px}.passo p{font-size:44px;line-height:1.32;color:#334155;margin-top:22px;max-width:900px;text-wrap:pretty}
/* erros */
.erros{background:#0F172A;color:#fff}.erros h2{font-size:112px;line-height:1}.erros .txt{top:200px}.erros .et,.fim .et{background:rgba(255,255,255,.12)}
.erros ul{position:absolute;left:84px;right:84px;top:380px;bottom:130px;display:flex;flex-direction:column;justify-content:space-evenly}.erros li{display:flex;gap:32px}
.erros .x{width:76px;height:76px;border-radius:21px;border:6px solid #fff;display:grid;place-items:center;flex:none;margin-top:2px}
.erros b{display:block;font:700 54px/1.06 B;letter-spacing:-.03em;text-wrap:balance}.erros li span{display:block;font-size:38px;line-height:1.34;color:#CBD5E1;margin-top:12px;text-wrap:pretty}
/* para manter */
.manter .txt{top:200px}.manter h2{font-size:112px;line-height:1}.manter p{font-size:47px;line-height:1.32;margin-top:26px;color:#1E293B;text-wrap:pretty}
.quadro{position:absolute;left:84px;right:84px;bottom:155px;border-radius:44px;background-repeat:no-repeat}
/* o que ajuda */
.ajuda .txt{top:200px}.ajuda h2{font-size:112px;line-height:1}
.ajuda ul{position:absolute;left:84px;right:84px;top:348px;display:flex;flex-direction:column;gap:22px}.ajuda li{background:#fff;border-radius:40px;height:246px;display:flex;align-items:center;overflow:hidden}
.ajuda img{width:246px;height:246px;object-fit:cover;flex:none}.ajuda li div{padding:0 40px 4px}.ajuda b{display:block;font:700 47px/1.06 B;letter-spacing:-.03em;text-wrap:balance}.ajuda li span{display:block;font-size:35px;line-height:1.3;color:#475569;margin-top:10px;text-wrap:balance}
.pub{position:absolute;left:84px;right:84px;bottom:120px;font-size:30px;font-weight:600;color:#475569;text-align:center}
/* fim */
.fim{background:#0F172A;color:#fff}.fim .txt{top:200px}.fim h2{font-size:112px;line-height:1}.fim .txt p{font-size:42px;color:#CBD5E1;margin-top:22px}
.seguir{position:absolute;left:84px;right:84px;top:560px;background:#fff;color:#0F172A;border-radius:48px;padding:34px 38px;display:flex;align-items:center;gap:30px}.seguir img{width:150px;height:150px;border-radius:50%;flex:none}.seguir div{flex:1}
.seguir b{display:block;font:700 56px/1 B;letter-spacing:-.035em}.seguir span{display:block;font-size:34px;color:#475569;margin-top:12px}.seguir i{font:600 39px/1 I;background:#0F172A;color:#fff;padding:27px 38px;border-radius:99px}
.prox{position:absolute;left:84px;right:84px;top:820px;height:396px;border-radius:48px;overflow:hidden;background:#fff;color:#0F172A;display:flex}.prox div{flex:1;padding:0 24px 0 42px;align-self:center}.prox s{width:470px;background-repeat:no-repeat}
.prox small{display:block;font-size:33px;font-weight:600;color:#475569;text-wrap:balance}.prox b{display:block;font:700 54px/1.04 B;letter-spacing:-.035em;margin-top:14px;text-wrap:balance;overflow-wrap:anywhere}.prox b.end{font-size:42px}
`;
const pagina = (classe, corpo, estilo = '') => `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>${CSS}</style></head><body class="${classe}"${estilo ? ` style="${estilo}"` : ''}>${corpo}</body></html>`;
// pedaço k da bancada, na escala e altura pedidas
const fundo = (g, k = 0, e = 1, x = 0, y = 0) => `background-image:url(${cena(g)});background-size:auto ${1350 * e}px;background-position:${-k * 1080 * e + x}px ${y}px`;
const texto = c => c.titulo.join(' ');

function slides(c, todos) {
  const n = c.passos.length, s = [], onde = c.dia ? `Dia ${c.dia} · ${c.canto}` : 'Verão', arraste = `<span>${PERFIL} ${seta()}</span>`;
  s.push(pagina('capa', `<div class="topo">${logo()}<span class="et">${c.dia ? `Desafio 7 cantos · dia ${c.dia}` : 'Verão'}</span></div>
<div class="txt"><h1>${c.titulo.map(l => `<span>${esc(l)}</span>`).join('')}</h1><p>${esc(c.sub)}</p></div><div class="pe"><span>${PERFIL}</span><span>Arraste ${seta()}</span></div>`, fundo(c.guia)));
  c.passos.forEach(([t, d], i) => s.push(pagina('passo', `<div class="topo"><span class="n">${i + 1}</span><span class="et">${esc(onde)}</span></div>
<div class="txt"><h2>${esc(t)}</h2><p>${esc(d)}</p></div><div class="pe"><span class="trilha">${c.passos.map((_, k) => `<i class="${k <= i ? 'ok' : ''}"></i>`).join('')}</span>${arraste}</div>`, fundo(c.guia, i + 1))));
  s.push(pagina('erros', `<div class="topo">${logo(1)}<span class="et">${esc(onde)}</span></div><div class="txt"><h2>3 erros comuns</h2></div>
<ul>${c.erros.map(([t, d]) => `<li><div class="x">${xis()}</div><div><b>${esc(t)}</b><span>${esc(d)}</span></div></li>`).join('')}</ul><div class="pe"><span>Você comete algum?</span>${arraste}</div>`));
  s.push(pagina('manter', `<div class="topo">${logo()}<span class="et">${esc(onde)}</span></div><div class="txt"><h2>Para manter</h2><p>${esc(c.manter)}</p></div>
<div class="quadro"></div><div class="pe faixa"><span>O hábito que segura a ordem</span>${arraste}</div>`));
  s.push(pagina('ajuda', `<div class="topo">${logo()}<span class="et">${esc(onde)}</span></div><div class="txt"><h2>O que ajuda</h2></div>
<ul>${c.ajuda.map(([id, nome, d]) => `<li><img src="${foto(id)}" alt=""><div><b>${esc(nome)}</b><span>${esc(d)}</span></div></li>`).join('')}</ul>
<p class="pub">Publicidade · os links da bio são de afiliado</p><div class="pe faixa"><span>Opções no link da bio</span>${arraste}</div>`));
  const prox = c.dia && todos.find(x => x.dia === c.dia + 1), g = prox ? prox.guia : c.guia;
  const [cima, baixo] = prox ? [`Amanhã · dia ${prox.dia}`, texto(prox)] : c.dia ? ['Desafio 7 cantos completo', 'Qual canto deu mais trabalho?'] : ['Guia completo no link da bio', SITE];
  s.push(pagina('fim', `<div class="topo">${logo(1)}<span class="et">${c.dia ? `Dia ${c.dia} concluído` : 'Verão'}</span></div><div class="txt"><h2>Salve para fazer com calma</h2><p>E mande para quem mora com você.</p></div>
<div class="seguir"><img src="${avatar()}" alt=""><div><b>${PERFIL}</b><span>Organização da casa</span></div><i>Seguir</i></div>
<div class="prox"><div><small>${esc(cima)}</small><b${c.dia ? '' : ' class="end"'}>${esc(baixo)}</b></div><s style="${fundo(g, 0, .47, -19, -198)}"></s></div>
<div class="pe"><span>${c.dia ? (prox ? 'Siga para não perder' : 'Conte nos comentários') : 'Siga para mais dicas'}</span><span>${c.dia ? 'Guia completo na bio' : ''}</span></div>`));
  return s;
}

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 }), TMP = path.join(SAIDA, `.slide-${process.pid}.html`);
  for (const c of CARROSSEIS) {
    if (SO && !SO.includes(c.arq)) continue;
    const dir = path.join(SAIDA, 'carrossel-' + c.arq); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const lista = slides(c, CARROSSEIS);
    for (let i = 0; i < lista.length; i++) {
      fs.writeFileSync(TMP, lista[i]); await p.goto('file://' + TMP, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
      const erro = await p.evaluate(({ guia }) => {
        const q = s => document.querySelector(s), r = e => e.getBoundingClientRect();
        // título da capa: a fonte diminui até a maior linha caber
        const h = q('.capa h1'); if (h) { const m = Math.max(...[...h.children].map(e => r(e).width)); if (m > 912) h.style.fontSize = Math.floor(126 * 912 / m) + 'px' }
        // passo com texto longo: a letra diminui um pouco até ficar acima da cena
        const pp = q('.passo p'); if (pp) for (let k = 43; k >= 38 && r(q('.txt')).bottom > 608; k--) pp.style.fontSize = k + 'px';
        // para manter: a foto ocupa o que sobra embaixo do texto
        const f = q('.quadro'); if (f) { f.style.top = Math.round(r(q('.txt')).bottom + 54) + 'px'; const a = r(f), e = 912 / 1080; f.style.background = `url(${guia}) 0 ${Math.round(a.height - 1262 * e)}px / auto ${1350 * e}px no-repeat`; if (a.height < 380) return 'foto pequena demais' }
        if (!document.fonts.check('700 100px B') || !document.fonts.check('500 40px I')) return 'fonte não carregou';
        if ([...document.images].some(m => !m.complete || !m.naturalWidth)) return 'imagem não carregou';
        const t = q('.txt'), limite = q('.capa') ? 512 : q('.passo') ? 608 : 1230; if (r(t).bottom > limite) return `texto até ${Math.round(r(t).bottom)} (limite ${limite})`;
        const fora = [...document.querySelectorAll('h1 span,h2,p,b,li,.et,.pe span,.prox div,.seguir')].find(e => r(e).right > 1000 || r(e).left < 80 || r(e).bottom > 1345); if (fora) return 'saiu da margem: ' + fora.textContent.slice(0, 40);
        const corta = [...document.querySelectorAll('.ajuda li')].find(e => [...e.querySelectorAll('div')].some(d => r(d).height > r(e).height)); if (corta) return 'não coube no cartão: ' + corta.textContent.slice(0, 40);
        const ul = q('.erros ul'); if (ul && ul.scrollHeight > ul.clientHeight + 1) return 'erros não couberam';
      }, { guia: cena(c.guia) });
      if (erro) throw new Error(`${c.arq}, slide ${i + 1}: ${erro}`);
      await p.waitForTimeout(40); await p.screenshot({ path: path.join(dir, String(i + 1).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 94 });
    }
    console.log(c.arq, lista.length, 'slides');
  }
  fs.rmSync(TMP, { force: true }); await b.close();
})().catch(e => { console.error('ERRO:', e.message); process.exit(1) });
