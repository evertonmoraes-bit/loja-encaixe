// Partes visuais comuns às imagens do Instagram (carrosséis, Reels e destaques): fontes, logotipo, avatar e ícones.
const path = require('path'), fs = require('fs'), RAIZ = path.resolve(__dirname, '..');
const url = f => 'file://' + path.resolve(RAIZ, f).split(path.sep).map(encodeURIComponent).join('/');
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const FONTES = `@font-face{font-family:B;src:url(${url('fontes/bricolage.woff2')});font-weight:600 800}@font-face{font-family:I;src:url(${url('fontes/instrument.woff2')});font-weight:400 700}
*{box-sizing:border-box;margin:0;padding:0}ul{list-style:none}body{font-family:I;color:#0F172A;-webkit-font-smoothing:antialiased;overflow:hidden;position:relative}
h1,h2{font-family:B;font-weight:700;letter-spacing:-.038em;text-wrap:balance}
.logo{display:inline-flex;align-items:center;gap:.32em;font:800 56px/1 B;letter-spacing:-.045em}.logo svg{width:.96em}`;
const logo = escuro => `<span class="logo"><svg viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="6.5" fill="none" stroke="currentColor" stroke-width="4.5"/><rect x="11" y="11" width="10" height="10" rx="1.8" fill="${escuro ? '#10B981' : '#059669'}"/></svg>encaixe</span>`;
const seta = (n = 44) => `<svg viewBox="0 0 48 48" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 24h31M27 12l12 12-12 12"/></svg>`;
const xis = (n = 34) => `<svg viewBox="0 0 40 40" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M9 9l22 22M31 9L9 31"/></svg>`;
const preciso = f => { if (!fs.existsSync(f)) throw new Error('Falta o arquivo ' + f); return url(f) };
module.exports = { RAIZ, url, esc, FONTES, logo, seta, xis, preciso };
