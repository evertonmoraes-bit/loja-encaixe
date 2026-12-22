// Gera os Reels (vídeos verticais 1080x1920, 14 s, sem som) a partir de tools/posts.js.
// Uso: node tools/reels.js <pasta-das-ilustracoes-3d> <pasta-de-saida> [arq1,arq2]
// A pasta das ilustrações traz <id>.png em alta resolução (veja "Ilustrações 3D" em tools/LEIA.md).
// Saída: <pasta-de-saida>/<arq>.mp4 e <arq>-capa.jpg (imagem de capa). Precisa de Playwright e ffmpeg.
// Todo vídeo termina pedindo para seguir o perfil. O texto fica fora das áreas que o Instagram cobre
// (topo, legenda embaixo e botões à direita).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const os = require('os');
const { execFileSync } = require('child_process');
const { PERFIL, SITE, CARROSSEIS, REELS } = require('./posts.js');
const IMG = path.resolve(process.argv[2] || 'posts/_img'), SAIDA = path.resolve(process.argv[3] || 'posts');
const SO = process.argv[4] ? process.argv[4].split(',') : null;
fs.mkdirSync(SAIDA, { recursive: true });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'reels-'));
const FPS = 30, DUR = 14;

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const img = id => { const f = ['png', 'jpg'].map(e => path.join(IMG, `${id}.${e}`)).find(fs.existsSync); if (!f) throw new Error('Falta a ilustração ' + id + ' em ' + IMG); return 'file://' + f };
const xis = n => `<svg viewBox="0 0 40 40" width="${n}" height="${n}" fill="none" stroke="#2B2200" stroke-width="6" stroke-linecap="round"><path d="M9 9l22 22M31 9L9 31"/></svg>`;

const TEMAS = {
  claro: '--bg:#EDF1EE;--fg:#10302C;--soft:#33504A;--hl:#F4C21B;--hlfg:#2B2200;--tagbg:#10302C;--tagfg:#F9FBF9;--miolo:#F4C21B',
  amarelo: '--bg:#F4C21B;--fg:#10302C;--soft:#2B2200;--hl:#F9FBF9;--hlfg:#10302C;--tagbg:#10302C;--tagfg:#F9FBF9;--miolo:#F9FBF9',
  escuro: '--bg:#10302C;--fg:#F9FBF9;--soft:#B9CCC6;--hl:#F4C21B;--hlfg:#2B2200;--tagbg:#F4C21B;--tagfg:#2B2200;--miolo:#F4C21B',
};

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px}
body{background:var(--bg);color:var(--fg);overflow:hidden;position:relative;font-family:"Instrument Sans",Arial,sans-serif;-webkit-font-smoothing:antialiased}
.cena{position:absolute;inset:0;padding:250px 90px 410px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:42px}
[data-fx]{will-change:transform,opacity}
em{font-style:normal;background:var(--hl);color:var(--hlfg);padding:0 .1em;border-radius:16px;display:inline-block}
.tag{font:500 40px/1 "DM Mono",monospace;text-transform:uppercase;letter-spacing:.06em;background:var(--tagbg);color:var(--tagfg);padding:20px 26px;border-radius:10px}
h1,h2{font-family:"Bricolage Grotesque",Arial;font-weight:800;letter-spacing:-.045em}
h1{font-size:200px;line-height:.94;display:flex;flex-direction:column;align-items:flex-start;gap:12px}
h1 span{display:block;white-space:nowrap}
h2{font-size:112px;line-height:.97;max-width:850px;text-wrap:balance}
p{font:500 55px/1.26 "Instrument Sans";color:var(--soft);max-width:800px;text-wrap:pretty}
.trio{display:flex;gap:24px;margin-top:10px}
.mini{width:284px;height:300px;background:#fff;border-radius:40px;overflow:hidden;display:grid;place-items:center}
.mini img{width:118%;height:118%;object-fit:contain}
.card{background:#fff;border-radius:56px;width:900px;height:690px;min-height:0;overflow:hidden;display:grid;place-items:center}
.card img{width:100%;height:100%;object-fit:contain}
.bolas{display:flex;gap:26px;margin-top:10px}
.bola{width:150px;height:150px;border-radius:50%;background:#F4C21B;display:grid;place-items:center}
.erro .bola{width:250px;height:250px}
.erro h2{font-size:124px}
.erro p{font-size:58px}
.logo{display:flex;align-items:center;gap:24px;font:800 118px/1 "Bricolage Grotesque",Arial;letter-spacing:-.045em}
.logo i{width:96px;height:96px;border:15px solid currentColor;border-radius:24px;position:relative;display:block}
.logo i::after{content:"";position:absolute;inset:12px;background:var(--miolo);border-radius:5px}
.fim h2{font-size:140px;line-height:.95}
.fim{gap:52px}
.seguir{background:#F9FBF9;color:#10302C;border-radius:44px;padding:34px 36px;display:flex;align-items:center;gap:26px;width:900px;box-shadow:0 14px 0 rgba(0,0,0,.16)}
.avatar{width:138px;height:138px;border-radius:50%;background:#10302C;display:grid;place-items:center;flex:none}
.avatar i{width:64px;height:64px;border:10px solid #F9FBF9;border-radius:16px;position:relative;display:block}
.avatar i::after{content:"";position:absolute;inset:7px;background:#F4C21B;border-radius:3px}
.seguir .quem{flex:1;min-width:0}
.seguir b{display:block;font:800 62px/1 "Bricolage Grotesque";letter-spacing:-.04em}
.seguir span{display:block;font:500 34px/1.2 "Instrument Sans";color:#33504A;margin-top:10px}
.seguir .botao{background:#10302C;color:#F9FBF9;font:600 42px/1 "Instrument Sans";padding:28px 40px;border-radius:999px;margin:0}
.mono{font:500 40px/1.3 "DM Mono",monospace;text-transform:uppercase;letter-spacing:.05em;color:var(--soft);max-width:820px}
.mono u{text-decoration:none;text-transform:none}
.roteiro{list-style:none;display:flex;flex-direction:column;gap:26px;width:900px}
.roteiro li{display:flex;align-items:center;gap:28px;font:800 88px/1 "Bricolage Grotesque";letter-spacing:-.04em;white-space:nowrap}
.roteiro li span{font:500 38px/1 "DM Mono",monospace;letter-spacing:.05em;text-transform:uppercase;background:#F4C21B;color:#2B2200;padding:18px 20px;border-radius:10px;flex:none}
`;

// Movimento: cada elemento com data-fx entra e sai dentro da janela [início,fim] da sua cena (data-a, em segundos).
const MOTOR = `
window.quadro=function(t){
  const lim=x=>Math.min(Math.max(x,0),1),eo=x=>1-Math.pow(1-x,3),ei=x=>x*x,back=x=>1+2.70158*Math.pow(x-1,3)+1.70158*Math.pow(x-1,2);
  for(const c of document.querySelectorAll('[data-a]')){const [a,z]=c.dataset.a.split(',').map(Number);c.style.visibility=(t>=a&&(isNaN(z)||t<z))?'visible':'hidden'}
  for(const el of document.querySelectorAll('[data-fx]')){
    const [a,z]=el.closest('[data-a]').dataset.a.split(',').map(Number),fim=isNaN(z)?${DUR}+9:z,d=+(el.dataset.d||0),fx=el.dataset.fx;
    if(fx==='zoom'){el.style.transform='scale('+(1+.07*lim((t-a)/(Math.min(fim,${DUR})-a)))+')';continue}
    if(fx==='pulso'){const k=t-(a+d);el.style.transform='scale('+(k>0&&k<.5?1+.1*Math.sin(k/.5*Math.PI):1)+')';continue}
    const pin=lim((t-(a+d))/.45),pout=lim((t-(fim-.28))/.28);
    el.style.opacity=eo(pin)*(1-ei(pout));
    el.style.transform=fx==='pop'?'translateY('+(-ei(pout)*70)+'px) scale('+(pin<=0?.6:.6+.4*back(pin))+')':'translateY('+((1-eo(pin))*70-ei(pout)*70)+'px)';
  }
};`;

const seguir = d => `<div class="seguir" data-fx="pop" data-d="${d}"><div class="avatar"><i></i></div><div class="quem"><b>${PERFIL}</b><span>Organização para casa</span></div><span class="botao" data-fx="pulso" data-d="${d + .9}">Seguir</span></div>`;
const fim = (a, titulo, rodape) => `<section class="cena fim" data-a="${a}"><div class="logo" data-fx="sobe"><i></i>encaixe</div>
<h2 data-fx="sobe" data-d=".12">${titulo}</h2>${seguir(.28)}<p class="mono" data-fx="sobe" data-d=".46">${rodape}</p></section>`;

function cenas(r, P) {
  if (r.tipo === 'achados') return `<section class="cena" data-a="0,2.5"><span class="tag" data-fx="sobe" data-d="-1">${esc(r.tag)}</span>
<h1><span data-fx="sobe" data-d="-1">${esc(r.t1)}</span>${r.t2.split("|").map(l => `<span data-fx="sobe" data-d="-1"><em>${esc(l)}</em></span>`).join("")}</h1>
<p data-fx="sobe" data-d=".15">${esc(r.gancho)}</p>
<div class="trio">${r.itens.map((id, i) => `<div class="mini" data-fx="pop" data-d="${.4 + i * .1}"><img src="${img(id)}" alt=""></div>`).join('')}</div></section>
${r.itens.map((id, i) => { const pr = P.find(x => x.id === id); return `<section class="cena" data-a="${2.5 + i * 3},${5.5 + i * 3}"><span class="tag" data-fx="sobe">0${i + 1}/03</span>
<div class="card" data-fx="pop" data-d=".08"><img src="${img(id)}" alt="" data-fx="zoom"></div><h2 data-fx="sobe" data-d=".2">${esc(pr.nome)}</h2><p data-fx="sobe" data-d=".32">${esc(pr.desc)}</p></section>` }).join('\n')}
${fim(11.5, 'Siga para mais <em>achados</em>', `Opções na Amazon: link na bio<br><u>${SITE}</u>`)}`;
  if (r.tipo === 'erros') { const c = CARROSSEIS.find(x => x.arq === r.de); return `<section class="cena" data-a="0,2.5"><span class="tag" data-fx="sobe" data-d="-1">${esc(r.tag)}</span>
<h1><span data-fx="sobe" data-d="-1">${esc(r.t1)}</span>${r.t2.split("|").map(l => `<span data-fx="sobe" data-d="-1"><em>${esc(l)}</em></span>`).join("")}</h1>
<p data-fx="sobe" data-d=".15">Você comete algum deles?</p>
<div class="bolas">${[0, 1, 2].map(i => `<div class="bola" data-fx="pop" data-d="${.4 + i * .1}">${xis(76)}</div>`).join('')}</div></section>
${c.erros.map(([t, d], i) => `<section class="cena erro" data-a="${2.5 + i * 3},${5.5 + i * 3}"><span class="tag" data-fx="sobe">Erro 0${i + 1}/03</span>
<div class="bola" data-fx="pop" data-d=".08">${xis(118)}</div><h2 data-fx="sobe" data-d=".2">${esc(t)}</h2><p data-fx="sobe" data-d=".32">${esc(d)}</p></section>`).join('\n')}
${fim(11.5, 'Siga para mais <em>dicas</em>', `Guia completo no link da bio<br><u>${SITE}</u>`)}` }
  // desafio
  const dias = CARROSSEIS.filter(c => c.dia).sort((a, b) => a.dia - b.dia);
  return `<section class="cena" data-a="0,2.6"><span class="tag" data-fx="sobe" data-d="-1">Desafio</span>
<h1><span data-fx="sobe" data-d="-1">7 dias,</span><span data-fx="sobe" data-d="-1"><em>7 cantos</em></span></h1>
<p data-fx="sobe" data-d=".15">Um canto da casa por dia, com passo a passo.</p></section>
<section class="cena" data-a="2.6,9.6"><span class="tag" data-fx="sobe">O roteiro</span>
<ul class="roteiro">${dias.map((c, i) => `<li data-fx="sobe" data-d="${.25 + i * .55}"><span>Dia ${c.dia}</span>${esc(c.canto)}</li>`).join('')}</ul></section>
${fim(9.6, 'Começa <em>segunda</em>.', 'Siga para acompanhar o desafio')}`;
}

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  // nomes e descrições dos produtos vêm da vitrine (index.html)
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); const P = await p.evaluate(() => PRODUTOS);
  for (const r of REELS) {
    if (SO && !SO.includes(r.arq)) continue;
    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=DM+Mono:wght@500&family=Instrument+Sans:wght@500;600&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body style="${TEMAS[r.bg]}">${cenas(r, P)}<script>${MOTOR}</script></body></html>`;
    const f = path.join(TMP, r.arq + '.html'); fs.writeFileSync(f, html);
    await p.goto('file://' + f, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    const ok = await p.evaluate(() => document.fonts.check('800 100px "Bricolage Grotesque"') && document.fonts.check('500 40px "Instrument Sans"') && [...document.images].every(m => m.complete && m.naturalWidth > 0));
    if (!ok) throw new Error('Fonte ou imagem não carregou em ' + r.arq);
    // título de abertura: a linha que passar da largura útil diminui até caber
    await p.evaluate(() => document.querySelectorAll('h1 > span').forEach(e => { const m = e.getBoundingClientRect().width; if (m > 900) e.style.fontSize = Math.floor(200 * 900 / m) + 'px' }));
    // confere, cena por cena, se o texto fica dentro da área segura
    for (const s of await p.evaluate(() => [...document.querySelectorAll('[data-a]')].map(c => { const [a, z] = c.dataset.a.split(',').map(Number); return isNaN(z) ? a + 2.4 : z - .3 }))) {
      await p.evaluate(t => window.quadro(t), s);
      const fora = await p.evaluate(() => [...document.querySelectorAll('.cena')].filter(c => c.style.visibility === 'visible').flatMap(c => [...c.children]).map(e => e.getBoundingClientRect()).filter(q => q.top < 245 || q.bottom > 1920 - 405 || q.right > 1080 - 60).length);
      if (fora) throw new Error('Texto fora da área segura em ' + r.arq + ' aos ' + s + ' s');
    }
    const dir = path.join(TMP, r.arq); fs.mkdirSync(dir, { recursive: true });
    for (let q = 0; q < FPS * DUR; q++) {
      await p.evaluate(t => window.quadro(t), q / FPS);
      await p.screenshot({ path: path.join(dir, String(q).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 93 });
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%04d.jpg'), '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
      '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', path.join(SAIDA, r.arq + '.mp4')]);
    fs.copyFileSync(path.join(dir, String(Math.round(2.0 * FPS)).padStart(4, '0') + '.jpg'), path.join(SAIDA, r.arq + '-capa.jpg'));
    fs.rmSync(dir, { recursive: true, force: true }); console.log(r.arq, 'ok');
  }
  fs.rmSync(TMP, { recursive: true, force: true }); await b.close();
})();
