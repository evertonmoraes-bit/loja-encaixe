// Gera as capas dos destaques do Instagram (1080x1920, ícone no centro) a partir de DESTAQUES em tools/posts.js.
// Uso: node tools/destaques.js [pasta-de-saida]      (padrão: posts)
// Saída: <pasta-de-saida>/destaque-<id>.jpg. O Instagram mostra só um círculo no centro da imagem.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { DESTAQUES } = require('./posts.js'), { FONTES } = require('./marca.js');
const SAIDA = path.resolve(process.argv[2] || 'posts'); fs.mkdirSync(SAIDA, { recursive: true });
// traço branco e uma parte cheia, para continuar legível no tamanho de um botão
const ICONES = {
  sete: '<rect x="17" y="17" width="86" height="86" rx="23"/><path d="M45 42h30L55 80" stroke-width="10"/>',
  pote: '<rect class="c" x="22" y="18" width="76" height="20" rx="8"/><path d="M29 42v50a12 12 0 0 0 12 12h38a12 12 0 0 0 12-12V42"/><path class="c" d="M43 66h34v19a5 5 0 0 1-5 5H48a5 5 0 0 1-5-5z"/>',
  cabide: '<path d="M60 49v-5c0-8 12-9 12-20a12 12 0 0 0-24 0"/><path d="M60 49l42 30a8 8 0 0 1-5 14H23a8 8 0 0 1-5-14z"/>',
  frasco: '<rect x="31" y="50" width="58" height="56" rx="14"/><path d="M60 47V20H38v9"/><path class="c" d="M50 36h20v11H50z"/><path class="c" d="M45 70h30v16H45z"/>',
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 }), TMP = path.join(SAIDA, '.destaque.html');
  for (const [id, nome, icone] of DESTAQUES) {
    if (!ICONES[icone]) throw new Error(`Não existe o ícone "${icone}" (destaque ${nome})`);
    fs.writeFileSync(TMP, `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONTES}
body{width:1080px;height:1920px;display:grid;place-items:center;background:radial-gradient(circle 760px at 40% 44%,#12294C,#071733)}
svg{width:640px;height:640px;fill:none;stroke:#fff;stroke-width:7.4;stroke-linecap:round;stroke-linejoin:round}.c{fill:#fff;stroke-width:4}</style></head><body><svg viewBox="0 0 120 120">${ICONES[icone]}</svg></body></html>`);
    await p.goto('file://' + TMP, { waitUntil: 'load' });
    await p.screenshot({ path: path.join(SAIDA, `destaque-${id}.jpg`), type: 'jpeg', quality: 94 }); console.log(nome);
  }
  fs.rmSync(TMP, { force: true }); await b.close();
})().catch(e => { console.error('ERRO:', e.message); process.exit(1) });
