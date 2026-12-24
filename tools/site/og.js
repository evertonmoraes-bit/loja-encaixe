// Gera a imagem de compartilhamento (1200x630) de cada página: é a que aparece quando alguém manda o link no WhatsApp ou em outra rede.
// Uso: node tools/site/og.js [parte do nome]     (lê img/ e grava og/*.jpg; rode depois de mudar produtos, guias ou imagens. Ex.: node tools/site/og.js produto-potes)
// Produto novo sem imagem aqui usa a da página inicial. As imagens circulam fora do site, então não levam nome nem marca das lojas parceiras.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const { COMODOS, DEPARTAMENTOS, TODOS, GUIAS } = require('./dados.js'), { arqFoto, fotosDe } = require('./base.js');
const RAIZ = path.resolve(__dirname, '..', '..'), SAIDA = path.join(RAIZ, 'og'); fs.mkdirSync(SAIDA, { recursive: true });
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), u = f => 'file://' + path.join(RAIZ, f);
const p1 = id => [arqFoto(id, 1000)], NEUTRO = { 'echo-dot': ['Caixa de som com assistente de voz', 'Música, alarme e luz da casa, tudo por voz.'] };
const banner = (arq, t, s, claro) => ({ arq, t, s, claro, fundo: `img/larga/b-${arq}-1600.webp`, meia: 1 });
const paginas = [
  { arq: 'inicio', t: 'Cada coisa no seu lugar.', s: 'Mais vendidos, achadinhos e organização para casa.', fundo: 'img/banner/estante-1600.webp' },
  { arq: 'desafio', t: 'Desafio 7 cantos', s: 'Sete dias para organizar a casa, um guia por dia.', imgs: ['colmeia', 'torneira', 'geladeira', 'cabides'].flatMap(p1) },
  banner('mais-vendidos', 'Mais vendidos', 'O que está nas listas, com a data da consulta.'),
  banner('achadinhos', 'Achadinhos', 'Pequenos, úteis e que resolvem.', 1),
  banner('tendencias', 'Tendências', 'O que o verão pôs em alta.', 1),
  banner('ofertas', 'Ofertas', 'Direto na página de cada loja.', 1),
  banner('comparar', 'Compare antes de comprar', 'Preço, frete e devolução, lado a lado.', 1),
  ...GUIAS.map(g => ({ arq: g.id, r: 'Guia de organização', t: g.h1, s: g.curto, imgs: p1(g.foto) })),
  ...COMODOS.map(c => ({ arq: 'categoria-' + c.id, r: 'Compre por cômodo', t: c.titulo, s: c.curto.replace(' e ', ', ') + ' e mais.', imgs: p1(c.foto) })),
  ...DEPARTAMENTOS.filter(d => fotosDe(d).length).map(d => ({ arq: 'dep-' + d.id, r: 'Compre por departamento', t: d.titulo, s: d.curto + '.', imgs: fotosDe(d).length > 3 ? fotosDe(d).flatMap(p1) : p1(fotosDe(d)[0]) })),
  ...TODOS.map(p => ({ arq: 'produto-' + p.id, r: p.cat, t: (NEUTRO[p.id] || [p.nome])[0], s: (NEUTRO[p.id] || [0, p.resumo])[1], ...(p.foto ? { so: 1 } : { imgs: p1(p.id) }) })),
].filter(p => !process.argv[2] || p.arq.includes(process.argv[2]));
const marca = '<svg viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="6.5" fill="none" stroke="#fff" stroke-width="4.5"/><rect x="11" y="11" width="10" height="10" rx="1.8" fill="#10B981"/></svg>';
const html = p => `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face{font-family:B;src:url(${u('fontes/bricolage.woff2')});font-weight:600 800}@font-face{font-family:I;src:url(${u('fontes/instrument.woff2')});font-weight:400 700}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#17233F;color:#fff;font-family:I;display:grid;grid-template-columns:570px 630px;-webkit-font-smoothing:antialiased}
.txt{padding:50px 34px 48px 56px;display:flex;flex-direction:column;min-width:0;position:relative}
.logo{display:flex;align-items:center;gap:13px;font:800 42px/1 B;letter-spacing:-.045em}.logo svg{width:40px}
.meio{flex:1;display:flex;flex-direction:column;justify-content:center;gap:16px}.r{font-weight:600;font-size:23px;color:#A9B8D0}
h1{font:700 78px/1.02 B;letter-spacing:-.035em;text-wrap:balance}.s{font-size:28px;line-height:1.35;color:#D5DEEB;text-wrap:balance}.u{font-weight:600;font-size:23px}
.f{height:630px;display:grid}.f img{width:100%;height:100%;object-fit:cover;min-height:0}.f.quatro{grid-template:1fr 1fr/1fr 1fr;gap:6px;background:#17233F}
.fundo{position:absolute;inset:0;width:1200px;height:630px;object-fit:cover;object-position:100% 40%}
.claro{color:#0F172A}.claro .s{color:#1E293B}.meia .txt{width:560px}.so{grid-template-columns:1fr}
</style></head><body class="${p.claro ? 'claro ' : ''}${p.meia ? 'meia' : ''}${p.so ? 'so' : ''}">${p.fundo ? `<img class="fundo" src="${u(p.fundo)}">` : ''}
<div class="txt"><div class="logo">${p.claro ? marca.replace('#fff', '#0F172A').replace('#10B981', '#059669') : marca}encaixe</div><div class="meio">${p.r ? `<div class="r">${esc(p.r)}</div>` : ''}<h1>${esc(p.t)}</h1><p class="s">${esc(p.s)}</p></div><div class="u">lojaencaixe.com.br</div></div>
${p.imgs ? `<div class="f${p.imgs.length > 1 ? ' quatro' : ''}">${p.imgs.map(i => `<img src="${u(i)}">`).join('')}</div>` : ''}</body></html>`;
(async () => {
  const b = await chromium.launch(), fila = [...paginas], tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'og-')); let n = 0;
  await Promise.all([0, 1, 2].map(async k => {
    const pg = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 }), f = path.join(tmp, k + '.html');
    for (let p; (p = fila.shift());) {
      fs.writeFileSync(f, html(p)); await pg.goto('file://' + f, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready);
      // o título diminui até o texto caber na coluna
      const r = await pg.evaluate(() => { const h = document.querySelector('h1'), t = document.querySelector('.txt'), m = document.querySelector('.meio'); let s = 78;
        const folga = 28;   // respiro mínimo entre o logo, o texto e o endereço
        const passa = () => { const r = m.getBoundingClientRect(); return h.scrollWidth > h.clientWidth + 1 || t.scrollHeight > 630 || m.firstElementChild.getBoundingClientRect().top - r.top < folga || r.bottom - m.lastElementChild.getBoundingClientRect().bottom < folga; };
        while (passa() && s > 40) h.style.fontSize = --s + 'px';
        return { s, ok: !passa() && document.fonts.check('700 40px B') && document.fonts.check('400 20px I') && [...document.images].every(i => i.complete && i.naturalWidth) } });
      if (!r.ok) throw new Error('Texto, fonte ou imagem com problema em ' + p.arq);
      await pg.screenshot({ path: path.join(SAIDA, p.arq + '.jpg'), type: 'jpeg', quality: 82 }); n++;
    }
  }));
  await b.close(); fs.rmSync(tmp, { recursive: true, force: true }); console.log(n + ' imagens de compartilhamento em og/');
})();
