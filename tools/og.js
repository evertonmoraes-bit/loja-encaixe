// Gera a imagem de compartilhamento (1200x630) de cada guia e da página do desafio.
// É a imagem que aparece quando alguém manda o link no WhatsApp ou em outra rede.
// Uso: node tools/og.js <pasta-das-ilustracoes-3d>      (saída: og/<guia>.jpg, na raiz do site)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const { SITE, CARROSSEIS } = require('./posts.js');
const IMG = path.resolve(process.argv[2] || 'posts/_img'), SAIDA = path.resolve(__dirname, '..', 'og');
fs.mkdirSync(SAIDA, { recursive: true });
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const marca = t => esc(t).replace(/\*(.+?)\*/g, '<em>$1</em>');
const img = id => { const f = ['png', 'jpg'].map(e => path.join(IMG, `${id}.${e}`)).find(fs.existsSync); if (!f) throw new Error('Falta a ilustração ' + id + ' em ' + IMG); return 'file://' + f };

const paginas = CARROSSEIS.map(c => ({ arq: c.guia, tag: 'Guia de organização', titulo: c.titulo, sub: c.sub, imgs: [c.img] }));
paginas.push({ arq: 'desafio', tag: 'Um canto por dia', titulo: ['Desafio', '*7 cantos*'], sub: 'Sete dias para organizar a casa, com passo a passo.', imgs: ['colmeia', 'escorredor', 'geladeira', 'cabides'] });

const html = p => `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=DM+Mono:wght@500&family=Instrument+Sans:wght@500&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}html,body{width:1200px;height:630px}
body{background:#EDF1EE;color:#10302C;font-family:"Instrument Sans",Arial,sans-serif;display:grid;grid-template-columns:1fr 470px;gap:44px;padding:56px 60px;overflow:hidden;-webkit-font-smoothing:antialiased}
.txt{display:flex;flex-direction:column;align-items:flex-start;min-width:0}
.logo{display:flex;align-items:center;gap:12px;font:800 40px/1 "Bricolage Grotesque",Arial;letter-spacing:-.045em}
.logo i{width:34px;height:34px;border:6px solid #10302C;border-radius:9px;position:relative;display:block}
.logo i::after{content:"";position:absolute;inset:4px;background:#F4C21B;border-radius:2px}
.meio{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:20px}
.tag,.site{font:500 20px/1 "DM Mono",monospace;text-transform:uppercase;letter-spacing:.06em}
.tag{background:#10302C;color:#F9FBF9;padding:12px 15px;border-radius:6px}
.site{text-transform:none;letter-spacing:.02em;color:#33504A}
h1{font:800 84px/1 "Bricolage Grotesque",Arial;letter-spacing:-.045em}
h1 span{display:block;white-space:nowrap;width:max-content;position:relative}
h1 span:first-child{z-index:2}
em{font-style:normal;background:#F4C21B;color:#2B2200;padding:0 .12em;border-radius:10px}
.sub{font-size:28px;line-height:1.25;color:#33504A;max-width:520px;text-wrap:balance}
.card{background:#fff;border-radius:34px;position:relative;overflow:hidden;display:grid;gap:0}
.card.um img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transform:scale(1.04)}
.card.quatro{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;padding:14px}
.card.quatro img{width:100%;height:100%;object-fit:contain;min-height:0}
</style></head><body>
<div class="txt"><div class="logo"><i></i>encaixe</div>
<div class="meio"><span class="tag">${esc(p.tag)}</span><h1>${p.titulo.map(l => `<span>${marca(l)}</span>`).join('')}</h1><p class="sub">${esc(p.sub)}</p></div>
<span class="site">${SITE}</span></div>
<div class="card ${p.imgs.length > 1 ? 'quatro' : 'um'}">${p.imgs.map(i => `<img src="${img(i)}" alt="">`).join('')}</div>
</body></html>`;

(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const f = path.join(SAIDA, '.og.html');
  for (const p of paginas) {
    fs.writeFileSync(f, html(p)); await pg.goto('file://' + f, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready);
    const ok = await pg.evaluate(() => document.fonts.check('800 80px "Bricolage Grotesque"') && [...document.images].every(m => m.complete && m.naturalWidth > 0));
    if (!ok) throw new Error('Fonte ou imagem não carregou em ' + p.arq);
    // o título diminui até caber na coluna de texto
    await pg.evaluate(() => { const h = document.querySelector('h1'), larg = document.querySelector('.txt').clientWidth;
      const m = Math.max(...[...h.children].map(e => e.getBoundingClientRect().width)); if (m > larg) h.style.fontSize = Math.floor(84 * larg / m) + 'px' });
    if (await pg.evaluate(() => document.body.scrollHeight > 630 || document.body.scrollWidth > 1200)) throw new Error('Conteúdo não coube em ' + p.arq);
    await pg.screenshot({ path: path.join(SAIDA, p.arq + '.jpg'), type: 'jpeg', quality: 88 }); console.log(p.arq);
  }
  fs.rmSync(f, { force: true }); await b.close();
})();
