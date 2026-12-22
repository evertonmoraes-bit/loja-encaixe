// Gera os carrosséis do Instagram (imagens 1080x1350) a partir de tools/posts.js.
// Uso: node tools/carrossel.js <pasta-das-ilustracoes-3d> <pasta-de-saida> [arq1,arq2]
// A pasta das ilustrações traz <id>.png em alta resolução (veja "Ilustrações 3D" em tools/LEIA.md).
// Saída: <pasta-de-saida>/carrossel-<arq>/01.jpg, 02.jpg ... na ordem de postagem.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const { PERFIL, SITE, CARROSSEIS } = require('./posts.js');
const IMG = path.resolve(process.argv[2] || 'posts/_img'), SAIDA = path.resolve(process.argv[3] || 'posts');
const SO = process.argv[4] ? process.argv[4].split(',') : null;
const TMP = path.join(SAIDA, '.tmp'); fs.mkdirSync(TMP, { recursive: true });

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const marca = t => esc(t).replace(/\*(.+?)\*/g, '<em>$1</em>');
const img = id => { const f = ['png', 'jpg'].map(e => path.join(IMG, `${id}.${e}`)).find(fs.existsSync); if (!f) throw new Error('Falta a ilustração ' + id + ' em ' + IMG); return 'file://' + f };
const seta = c => `<svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 24h30M26 11l13 13-13 13"/></svg>`;
const logo = `<div class="logo"><i></i>encaixe</div>`;
const rotulo = c => c.dia ? `Desafio 7 cantos · Dia ${c.dia}` : c.rotulo;
const curto = c => c.dia ? `Dia ${c.dia} · ${c.canto}` : c.canto;

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px}
body{font-family:"Instrument Sans",Arial,sans-serif;color:#10302C;background:#EDF1EE;overflow:hidden;-webkit-font-smoothing:antialiased;
  padding:80px 84px;display:flex;flex-direction:column}
em{font-style:normal;background:#F4C21B;color:#2B2200;padding:0 .12em;border-radius:14px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.topo{display:flex;justify-content:space-between;align-items:center;min-height:64px}
.mono,.tag{font:500 28px/1 "DM Mono",monospace;text-transform:uppercase;letter-spacing:.06em}
.tag{background:#10302C;color:#F9FBF9;padding:18px 22px;border-radius:8px}
.logo{display:flex;align-items:center;gap:14px;font:800 50px/1 "Bricolage Grotesque",Arial;letter-spacing:-.045em}
.logo i{width:42px;height:42px;border:7px solid currentColor;border-radius:11px;position:relative;display:block}
.logo i::after{content:"";position:absolute;inset:5px;background:#F4C21B;border-radius:2px}
h1,h2{font-family:"Bricolage Grotesque",Arial;font-weight:800;letter-spacing:-.045em}

/* capa */
.capa h1{font-size:128px;line-height:1;margin-top:58px}
.capa h1 span{display:block;white-space:nowrap;width:max-content;position:relative}
.capa h1 span:first-child{z-index:2} /* as letras da linha de cima ficam sobre o destaque amarelo da linha de baixo */
.capa .sub{font:500 44px/1.25 "Instrument Sans";color:#33504A;margin-top:30px;max-width:640px;text-wrap:balance}
.vitrine{flex:1;margin-top:44px;background:#fff;border-radius:44px;position:relative;min-height:0}
.vitrine img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;border-radius:44px}
.selo{position:absolute;right:34px;top:-64px;width:204px;height:204px;border-radius:50%;background:#F4C21B;color:#2B2200;display:flex;flex-direction:column;
  align-items:center;justify-content:center;transform:rotate(-9deg);box-shadow:0 10px 0 rgba(16,48,44,.14)}
.selo b{font:800 108px/.8 "Bricolage Grotesque";letter-spacing:-.05em}
.selo span{font:500 26px/1 "DM Mono";text-transform:uppercase;letter-spacing:.08em;margin-top:10px}
.pe{display:flex;justify-content:space-between;align-items:center;margin-top:34px;min-height:72px}
.arraste{display:flex;align-items:center;gap:16px;background:#10302C;color:#F9FBF9;font:600 34px/1 "Instrument Sans";padding:16px 22px 16px 30px;border-radius:999px}

/* passo */
.meio{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:38px;padding-bottom:40px}
.num{font:500 70px/1 "DM Mono",monospace;background:#F4C21B;color:#2B2200;padding:22px 30px;border-radius:14px}
.passo h2{font-size:118px;line-height:.97;max-width:912px;text-wrap:balance}
.passo p,.manter p{font:500 53px/1.3 "Instrument Sans";color:#33504A;max-width:890px}
.trilha{display:flex;gap:12px}
.trilha i{width:54px;height:54px;border-radius:13px;border:6px solid #10302C;display:block}
.trilha i.ok{background:#10302C}
.trilha i.at{background:#F4C21B}
.redonda{width:76px;height:76px;border-radius:50%;background:#10302C;display:grid;place-items:center}

/* o que ajuda */
.ajuda h2,.erros h2,.manter h2{font-size:112px;line-height:.98;margin-top:56px}
.itens{list-style:none;display:flex;flex-direction:column;gap:24px;margin-top:44px;flex:1}
.itens li{background:#fff;border-radius:34px;display:flex;align-items:center;gap:30px;padding:18px 30px 18px 18px;flex:1;min-height:0}
.itens .thumb{width:290px;align-self:stretch;position:relative;flex:none}
.itens .thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.itens b{display:block;font:700 47px/1.08 "Instrument Sans";letter-spacing:-.01em}
.itens span{display:block;font:500 37px/1.28 "Instrument Sans";color:#33504A;margin-top:10px}
.nota{font:500 30px/1.3 "Instrument Sans";color:#33504A;margin-top:28px}

/* erros */
.erros{background:#10302C;color:#F9FBF9}
.erros .mono{color:#B9CCC6}
.lista{list-style:none;display:flex;flex-direction:column;justify-content:center;gap:50px;flex:1;margin-top:20px}
.lista li{display:flex;gap:30px;align-items:flex-start}
.lista .x{width:80px;height:80px;border-radius:50%;background:#F4C21B;display:grid;place-items:center;flex:none;margin-top:2px}
.lista b{display:block;font:700 51px/1.1 "Instrument Sans";letter-spacing:-.01em}
.lista span{display:block;font:500 40px/1.3 "Instrument Sans";color:#B9CCC6;margin-top:12px}

/* para manter */
.manter{background:#fff}
.manter .meio{gap:40px}
.manter h2{margin-top:0}
.manter p{font-size:60px;line-height:1.24;color:#10302C;max-width:900px;text-wrap:balance}

/* fim */
.fim{background:#F4C21B;color:#10302C}
.fim .tag{background:#10302C}
.fim .logo i::after{background:#F9FBF9}
.mono u{text-decoration:none;text-transform:none;letter-spacing:.02em}
.fim h2{font-size:120px;line-height:.95;margin-top:64px}
.fim .sub{font:500 46px/1.25 "Instrument Sans";margin-top:26px;color:#2B2200}
.seguir{background:#F9FBF9;border-radius:40px;padding:34px 36px;display:flex;align-items:center;gap:28px;margin-top:54px;box-shadow:0 12px 0 rgba(16,48,44,.16)}
.avatar{width:132px;height:132px;border-radius:50%;background:#10302C;display:grid;place-items:center;flex:none}
.avatar i{width:62px;height:62px;border:10px solid #F9FBF9;border-radius:15px;position:relative;display:block}
.avatar i::after{content:"";position:absolute;inset:7px;background:#F4C21B;border-radius:3px}
.seguir .quem{flex:1;min-width:0}
.seguir b{display:block;font:800 60px/1 "Bricolage Grotesque";letter-spacing:-.04em}
.seguir span{display:block;font:500 34px/1.2 "Instrument Sans";color:#33504A;margin-top:10px}
.seguir .botao{background:#10302C;color:#F9FBF9;font:600 40px/1 "Instrument Sans";padding:26px 40px;border-radius:999px;margin:0}
.prox{flex:1;display:flex;flex-direction:column;justify-content:center;gap:18px}
.prox b{font:800 66px/1.02 "Bricolage Grotesque";letter-spacing:-.04em;max-width:900px;text-wrap:balance}
`;

const pagina = (classe, corpo) => `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=DM+Mono:wght@500&family=Instrument+Sans:wght@500;600;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body class="${classe}">${corpo}</body></html>`;

function slides(c, todos) {
  const n = c.passos.length, s = [];
  // 1. capa
  s.push(pagina('capa', `<div class="topo"><span class="tag">${esc(rotulo(c))}</span>${logo}</div>
<h1>${c.titulo.map(l => `<span>${marca(l)}</span>`).join('')}</h1><p class="sub">${esc(c.sub)}</p>
<div class="vitrine"><img src="${img('capa-' + c.img)}" alt=""><div class="selo"><b>${n}</b><span>${c.dia ? 'passos' : 'ideias'}</span></div></div>
<div class="pe"><span class="mono">Passo a passo + erros comuns</span><span class="arraste">Arraste ${seta('#F4C21B')}</span></div>`));
  // 2. passos
  c.passos.forEach(([t, d], i) => s.push(pagina('passo', `<div class="topo">${logo}<span class="mono">${esc(curto(c))}</span></div>
<div class="meio"><span class="num">${String(i + 1).padStart(2, '0')}</span><h2>${esc(t)}</h2><p>${esc(d)}</p></div>
<div class="pe"><div class="trilha">${c.passos.map((_, k) => `<i class="${k < i ? 'ok' : k === i ? 'at' : ''}"></i>`).join('')}</div><span class="redonda">${seta('#F4C21B')}</span></div>`)));
  // 3. erros comuns
  s.push(pagina('erros', `<div class="topo">${logo}<span class="mono">${esc(curto(c))}</span></div>
<h2>3 erros <em>comuns</em></h2>
<ul class="lista">${c.erros.map(([t, d]) => `<li><span class="x"><svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="#2B2200" stroke-width="6" stroke-linecap="round"><path d="M9 9l22 22M31 9L9 31"/></svg></span><div><b>${esc(t)}</b><span>${esc(d)}</span></div></li>`).join('')}</ul>
<div class="pe"><span class="mono">Você comete algum?</span><span class="redonda" style="background:#F4C21B">${seta('#10302C')}</span></div>`));
  // 4. para manter
  s.push(pagina('manter', `<div class="topo">${logo}<span class="mono">${esc(curto(c))}</span></div>
<div class="meio"><h2>Para <em>manter</em></h2><p>${esc(c.manter)}</p></div>
<div class="pe"><span class="mono">O hábito que segura a organização</span><span class="redonda">${seta('#F4C21B')}</span></div>`));
  // 5. o que ajuda
  s.push(pagina('ajuda', `<div class="topo">${logo}<span class="mono">${esc(curto(c))}</span></div>
<h2>O que <em>ajuda</em></h2>
<ul class="itens">${c.ajuda.map(([id, nome, d]) => `<li><div class="thumb"><img src="${img(id)}" alt=""></div><div><b>${esc(nome)}</b><span>${esc(d)}</span></div></li>`).join('')}</ul>
<p class="nota">Tipos de produto para procurar. As opções estão no link da bio (link de afiliado da Amazon).</p>`));
  // 6. fim: salvar, seguir e próximo dia
  const prox = c.dia ? todos.find(x => x.dia === c.dia + 1) : null;
  const fecho = prox ? `<span class="mono">Amanhã · Dia ${prox.dia} do desafio</span><b>${esc(prox.titulo.join(' ').replace(/\*/g, ''))}</b>`
    : c.dia ? `<span class="mono">Desafio 7 cantos completo</span><b>Qual canto deu mais trabalho? Conte nos comentários.</b>`
      : `<span class="mono">Guia completo no link da bio</span><b>${SITE}</b>`;
  s.push(pagina('fim', `<div class="topo">${logo}<span class="tag">${c.dia ? `Dia ${c.dia} concluído` : esc(c.rotulo)}</span></div>
<h2>Salve para fazer com calma.</h2><p class="sub">E mande para quem mora com você.</p>
<div class="seguir"><div class="avatar"><i></i></div><div class="quem"><b>${PERFIL}</b><span>Organização para casa</span></div><span class="botao">Seguir</span></div>
<div class="prox">${fecho}</div>
<div class="pe" style="margin-top:0"><span class="mono">${c.dia ? 'Guia completo: <u>' + SITE + '</u>' : 'Siga para mais dicas de organização'}</span></div>`));
  return s;
}

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const c of CARROSSEIS) {
    if (SO && !SO.includes(c.arq)) continue;
    const dir = path.join(SAIDA, 'carrossel-' + c.arq); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const lista = slides(c, CARROSSEIS);
    for (let i = 0; i < lista.length; i++) {
      const f = path.join(TMP, 'slide.html'); fs.writeFileSync(f, lista[i]);
      await p.goto('file://' + f, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
      // título da capa: se uma linha passar da largura útil, a fonte diminui até caber
      await p.evaluate(() => { const h = document.querySelector('.capa h1'); if (!h) return;
        const m = Math.max(...[...h.children].map(e => e.getBoundingClientRect().width)); if (m > 912) h.style.fontSize = Math.floor(128 * 912 / m) + 'px' });
      const ok = await p.evaluate(() => document.fonts.check('800 100px "Bricolage Grotesque"') && document.fonts.check('500 40px "Instrument Sans"') && [...document.images].every(m => m.complete && m.naturalWidth > 0));
      if (!ok) throw new Error('Fonte ou imagem não carregou em ' + c.arq + ' slide ' + (i + 1));
      // nada pode vazar da área do slide
      const vaza = await p.evaluate(() => document.body.scrollHeight > 1350 || document.body.scrollWidth > 1080 ||
        [...document.querySelectorAll('h1 span,h2,p,b,.mono,.tag')].some(e => e.getBoundingClientRect().right > 1080 - 80));
      if (vaza) throw new Error('Conteúdo não coube em ' + c.arq + ' slide ' + (i + 1));
      await p.screenshot({ path: path.join(dir, String(i + 1).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 94 });
    }
    console.log(c.arq, lista.length, 'slides');
  }
  fs.rmSync(TMP, { recursive: true, force: true }); await b.close();
})();
