// Gera as capas dos destaques do Instagram (1080x1920, desenho no centro) a partir de DESTAQUES em tools/posts.js.
// Uso: node tools/destaques.js <pasta-de-saida>
// Saída: <pasta-de-saida>/destaque-<id>.jpg. Os desenhos são as ilustrações de traço de index.html.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const { DESTAQUES } = require('./posts.js');
const SAIDA = path.resolve(process.argv[2] || 'posts'); fs.mkdirSync(SAIDA, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); const ART = await p.evaluate(() => ART);
  const f = path.join(SAIDA, '.destaque.html');
  for (const [id, nome, arte] of DESTAQUES) {
    if (arte && !ART[arte]) throw new Error('Não existe a ilustração ' + arte);
    fs.writeFileSync(f, `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&display=swap" rel="stylesheet">
<style>html,body{margin:0;width:1080px;height:1920px}body{background:#10302C;display:grid;place-items:center}
.disco{width:800px;height:800px;border-radius:50%;background:#EDF1EE;display:grid;place-items:center}
.disco svg{width:540px;height:540px}
.sete{width:430px;height:430px;border-radius:92px;background:#F4C21B;color:#2B2200;display:grid;place-items:center;font:800 330px/1 "Bricolage Grotesque",Arial;letter-spacing:-.05em;border:20px solid #10302C;box-sizing:border-box}
</style></head><body><div class="disco">${arte ? ART[arte] : '<div class="sete">7</div>'}</div></body></html>`);
    await p.goto('file://' + f, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(SAIDA, `destaque-${id}.jpg`), type: 'jpeg', quality: 92 }); console.log(nome);
  }
  fs.rmSync(f, { force: true }); await b.close();
})();
