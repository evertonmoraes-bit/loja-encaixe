// Gera os Reels (vídeos verticais 1080x1920, 14 s, sem som) a partir de tools/posts.js.
// Uso: node tools/reels.js [pasta-das-bancadas] [pasta-de-saida] [arq1,arq2]      (padrão: posts/bancadas e posts)
//      node tools/reels.js <bancadas> <saida> <arq> 0.5,3.2,9     grava só estes instantes, em <saida>/quadros, para conferir
// A câmera desliza pela bancada (tools/estudio/bancadas.py) e para em cada item; o texto fica "pintado" na parede.
// Saída: <pasta-de-saida>/<arq>.mp4 e <arq>-capa.jpg (imagem de capa). Precisa de Playwright, ffmpeg e <saida>/foto-de-perfil.png.
// O texto fica fora das áreas que o Instagram cobre (topo, legenda embaixo e botões à direita).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { PERFIL, CARROSSEIS, REELS, CALENDARIO } = require('./posts.js'), { esc, FONTES, seta, xis, preciso } = require('./marca.js');
const CENAS = path.resolve(process.argv[2] || 'posts/bancadas'), SAIDA = path.resolve(process.argv[3] || 'posts'), SO = process.argv[4] ? process.argv[4].split(',') : null, QUADROS = process.argv[5] ? process.argv[5].split(',').map(Number) : null;
const FPS = 30, DUR = 14, cena = g => preciso(path.join(CENAS, g + '.png'));
const PRODUTOS = require('./site/dados.js').PRODUTOS, dias = CARROSSEIS.filter(c => c.dia).sort((a, b) => a.dia - b.dia);

const CSS = `${FONTES}
body{width:1080px;height:1920px;background:#0B1528}canvas,#parede,#gaveta{position:absolute;left:0;top:0}canvas{left:-240px}
#parede{width:1080px;height:1920px}#trilho{position:absolute;inset:0;transform-origin:0 0}
.s{position:absolute;top:276px;width:912px}.noite .s,.abre{color:#fff}
.lin{display:flex;gap:16px;align-items:center}.et{font-weight:600;font-size:36px;line-height:1;background:#fff;color:#0F172A;padding:20px 28px;border-radius:99px}.pb{font-weight:600;font-size:32px;color:#334155}.noite .pb{color:#CBD5E1}
h1{margin-top:24px;letter-spacing:-.042em}h1 span{display:block;width:max-content;white-space:nowrap;font-size:164px;line-height:.97}
.s p{font-size:47px;line-height:1.27;color:#334155;margin-top:20px;text-wrap:balance;max-width:880px}.noite .s p,.abre p{color:#CBD5E1}
.n{width:112px;height:112px;border-radius:30px;background:#0F172A;color:#fff;font:700 68px/108px B;text-align:center;letter-spacing:-.02em;display:grid;place-items:center}.noite .n{background:#fff;color:#0F172A}
.lin small{font-size:42px;font-weight:600;color:#334155}.noite .lin small{color:#CBD5E1}
h2{font-size:104px;line-height:1;margin-top:32px}.dia h2{font-size:122px;margin-top:28px}
/* a frente da bancada sobe como uma gaveta e vira a tela final */
#gaveta{width:1080px;height:1920px;background:#0B1528;color:#fff;text-align:center;border-top:3px solid rgba(255,255,255,.16);display:flex;flex-direction:column;align-items:center;padding-top:300px}
#gaveta img{width:290px;height:290px;border-radius:50%;box-shadow:0 0 0 9px #fff}#gaveta .arroba{font:700 88px/1 B;letter-spacing:-.04em;margin-top:44px}
#gaveta h2{font-size:104px;line-height:1.02;margin-top:40px;max-width:900px}#gaveta .bt{font-weight:600;font-size:60px;line-height:1;background:#fff;color:#0F172A;border-radius:99px;padding:40px 96px 44px;margin-top:60px}
#gaveta .li{font-size:46px;line-height:1.3;font-weight:600;margin-top:70px;display:flex;align-items:center;gap:18px}#gaveta .pu{font-size:36px;color:#94A3B8;margin-top:16px}
.vapor{position:absolute;overflow:visible;filter:blur(9px)}.vapor path{fill:none;stroke:#fff;stroke-width:26;stroke-linecap:round}
`;

// ---------- roteiro: paradas da câmera [parada, chega, sai] ----------
// no desafio, os cômodos ficam a 1110 px um do outro: a divisória de 30 px só aparece com a câmera andando
const TEMPOS = [[-1, 2.35], [3.15, 5.25], [6.05, 8.15], [8.95, 11.25]], FIM = 11.25;
function roteiro(r) {
  const passo = r.tipo === 'desafio' ? 1110 : 1080, s = (k, html, cls = '') => `<section class="s ${cls}" data-k="${k}" style="left:${k * passo + 84}px">${html}</section>`;
  if (r.tipo === 'desafio') {
    const inicio = new Date(CALENDARIO.find(([, a]) => a === dias[0].arq)[0] + 'T12:00:00');
    return { passo, salas: dias.map(c => cena(c.guia)), noite: 0, fim: 10.15, stops: dias.map((c, i) => [i, i ? 4.25 + (i - 1) * .98 + .36 : 3.45, i < 6 ? 4.25 + i * .98 : 10.2]),
      textos: `<section class="s abre" data-k="-1" style="left:84px"><div class="lin"><span class="et">Desafio</span></div><h1><span>7 dias, 7 cantos</span></h1><p>Um canto da casa por dia, com passo a passo.</p></section>` + dias.map((c, i) => s(i, `<div class="lin"><span class="et">Dia ${c.dia}</span></div><h2>${esc(c.canto)}</h2>`, 'dia')).join(''),
      final: ['Começa segunda,<br>' + inicio.getDate() + ' de ' + ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][inicio.getMonth()], 'Siga para acompanhar o desafio', ''] };
  }
  const erros = r.tipo === 'erros', c = erros && CARROSSEIS.find(x => x.arq === r.de), P = r.paradas;
  const abre = `<div class="lin"><span class="et">${esc(r.tag)}</span>${erros ? '' : '<span class="pb">Publicidade</span>'}</div><h1><span>${esc(r.t1)}</span><span>${esc(r.t2)}</span></h1><p>${esc(erros ? 'Você comete algum deles?' : r.gancho)}</p>`;
  const itens = erros ? c.erros.map(([t, d], i) => `<div class="lin"><span class="n">${xis(58)}</span><small>Erro ${i + 1} de 3</small></div><h2>${esc(t)}</h2><p>${esc(d)}</p>`)
    : r.itens.map((id, i) => { const p = PRODUTOS.find(x => x.id === id); if (!p) throw new Error('Produto não encontrado: ' + id); return `<div class="lin"><span class="n">${i + 1}</span></div><h2>${esc(p.nome)}</h2><p>${esc(p.resumo)}</p>` });
  return { passo, cena: cena(r.cena), noite: erros, fim: FIM, stops: P.map((k, i) => [k, ...TEMPOS[i]]), textos: [abre, ...itens].map((h, i) => s(P[i], h)).join('') + (r.vapor ? `<svg class="vapor" data-k="${r.vapor[0]}" style="left:${r.vapor[0] * 1080 + r.vapor[1]}px;top:${r.vapor[2]}px" width="10" height="10">${'<path/>'.repeat(4)}</svg>` : ''),
    final: [erros ? 'Siga para mais dicas' : 'Siga para mais achados', erros ? 'Guia completo no link da bio' : 'Os três estão no link da bio', erros ? '' : 'Publicidade · links de afiliado'] };
}

// ---------- motor: desenha o instante t ----------
const MOTOR = async ({ img, salas, passo, stops, fim, FPS }) => {
  const carrega = u => new Promise((ok, er) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => er(new Error('imagem ' + u)); i.src = u }), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const faixa = document.createElement('canvas'), f = faixa.getContext('2d'), I = salas ? await Promise.all(salas.map(carrega)) : [await carrega(img)], W = salas ? salas.length * passo : I[0].width;
  faixa.width = W; faixa.height = 1920;
  // a cena tem 1350 de altura: em cima, a parede continua espelhada; embaixo, a frente da bancada continua lisa
  const poe = (i, x, w) => { f.save(); f.translate(0, 310); f.scale(1, -1); f.drawImage(i, 0, 0, w, 310, x, 0, w, 310); f.restore(); f.drawImage(i, 0, 0, w, 1350, x, 310, w, 1350); const d = f.createLinearGradient(0, 1580, 0, 1658); d.addColorStop(0, 'rgba(11,21,40,0)'); d.addColorStop(1, '#0B1528'); f.fillStyle = d; f.fillRect(x, 1580, w, 340) };
  if (salas) { f.fillStyle = '#0B1528'; f.fillRect(0, 0, W, 1920); I.forEach((i, k) => poe(i, k * passo, 1080)) } else poe(I[0], 0, W);
  const c = $('canvas').getContext('2d'), lim = x => Math.min(1, Math.max(0, x)), io = x => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2, eo = x => 1 - (1 - x) ** 3, mix = (a, b, p) => a + (b - a) * p, ANC = 900;
  // posição e aproximação da câmera
  const cam = t => { let i = stops.findIndex(([, a, z], n) => t < z || n === stops.length - 1); const [k, a, z] = stops[i]; if (i && t < a) { const [k0, , z0] = stops[i - 1]; return mix(k0, k, io(lim((t - z0) / (a - z0)))) * passo } return k * passo };
  const zoom = t => { let m = 1; for (const [, a, z] of stops) m = Math.max(m, 1 + .042 * eo(lim((t - a) / 2.6)) * (1 - io(lim((t - z + .12) / .5))) * (t > a ? 1 : 0)); return m };
  // casa com os sete cômodos (abertura do desafio)
  const casa = salas && [[0, 0, 3], [1, 0, 3], [2, 0, 3], [0, 1, 2], [1, 1, 2], [0, 2, 2], [1, 2, 2]].map(([x, y, n]) => { const w = (912 - 16 * (n - 1)) / n; return [84 + x * (w + 16), [700, 938, 1232][y], w, y ? 278 : 222] });
  const sala = (k, [x, y, w, h], p, t) => { c.save(); c.translate(240, 0); c.beginPath(); c.roundRect(x, y, w, h, mix(30, 0, p)); c.clip(); const e = mix(Math.max(w / 1010, h / 690) * (1 + .02 * t), 1, p), cy = mix(1164, 960, p); c.drawImage(faixa, k * passo, 0, 1080, 1920, x + w / 2 - 540 * e, y + h / 2 - cy * e, 1080 * e, 1920 * e); c.restore() };
  const pinta = (t, dy) => { const x = cam(t), z = zoom(t), w = 1560 / z, h = 1920 / z; c.fillStyle = '#0B1528'; c.fillRect(0, 0, 1560, 1920); if (dy) c.drawImage(faixa, x - 240, 0, 1560, 2, 0, 0, 1560, dy + 1); c.drawImage(faixa, x + (1080 - w) / 2, ANC - ANC / z, w, h, 0, dy, 1560, 1920) };
  const partes = $$('.s').map(s => ({ s, k: +s.dataset.k, el: s.classList.contains('s') && [...s.children] }));
  window.quadro = (t, dy = 0) => {
    const v = Math.abs(cam(t + .5 / FPS) - cam(t - .5 / FPS)), abrindo = salas && t < stops[0][1];
    if (abrindo) { c.fillStyle = '#0F172A'; c.fillRect(0, 0, 1560, 1920); const p = io(lim((t - 2.7) / .75)); const vaos = casa.map(([x, y, w, h]) => [x, y + dy, w, h]); vaos.forEach((q, k) => { if (k) sala(k, q, 0, t) }); sala(0, vaos[0].map((q, i) => mix(q, [0, 0, 1080, 1920][i], p)), p, t) }
    else pinta(t, dy);
    const z = abrindo ? 1 : zoom(t), x = abrindo ? 0 : cam(t); $('#trilho').style.transform = `translate(${540 - 540 * z - x * z}px,${ANC - ANC * z + dy}px) scale(${z})`;
    $('#borra').setAttribute('stdDeviation', `${Math.min(78, v * .2).toFixed(2)} 0`); for (const e of [$('#parede'), $('canvas')]) e.style.filter = v > 3 ? 'url(#mb)' : 'none';
    for (const { s, k, el } of partes) {
      if (k < 0) { s.style.opacity = 1 - lim((t - 2.6) / .22); s.style.visibility = t < 2.85 ? 'visible' : 'hidden'; continue }
      const P = stops.filter(q => q[0] === k), a = P.length ? P[0][1] : 0; s.style.visibility = abrindo ? (k === 0 && t > stops[0][1] - .2 ? 'visible' : 'hidden') : 'visible';
      el.forEach((e, i) => { const q = a < 0 ? 1 : eo(lim((t - a + .24 - i * .09) / .42)); e.style.opacity = q; e.style.transform = `translateY(${(1 - q) * 54}px)` });
    }
    const vp = $('.vapor'); if (vp) [...vp.children].forEach((p, i) => { let d = ''; for (let y = 0; y <= 250; y += 14) d += `${y ? 'L' : 'M'}${(i - 1.5) * 92 + 20 * Math.sin(y / 48 - t * 2.1 + i * 1.7) * (.3 + y / 250)} ${-y}`; p.setAttribute('d', d); p.style.opacity = .3 + .12 * Math.sin(t * 1.6 + i * 2) });
    // tela final
    const g = io(lim((t - fim) / .62)); const G = $('#gaveta'); G.style.transform = `translateY(${mix(1920, 0, g)}px)`; G.style.visibility = g > 0 ? 'visible' : 'hidden';
    [...G.children].forEach((e, i) => { const q = eo(lim((t - fim - .34 - i * .08) / .45)), b = e.className === 'bt' ? 1 + .055 * Math.max(0, Math.sin((t - fim - 1.35) * Math.PI / .55)) * (t > fim + 1.35 && t < fim + 1.9 ? 1 : 0) : 1; e.style.opacity = q; e.style.transform = `translateY(${(1 - q) * 60}px) scale(${b})` });
  };
  // título: cada linha usa a largura toda, sem passar de 164 px
  $$('h1 span').forEach(e => { const w = e.getBoundingClientRect().width; if (w > 905) e.style.fontSize = Math.floor(164 * 905 / w) + 'px' });
  $$('.s h2').forEach(e => { for (let n = 104; n >= 78; n -= 2) { if (e.closest('.dia')) break; e.style.fontSize = n + 'px'; if (e.getBoundingClientRect().height < n * 2.2) break } });
  return stops.map(([k, a]) => a).filter(a => a > 0).concat(1.2);
};
const CONFERE = ({ t, fim }) => {
  window.quadro(t); const r = e => e.getBoundingClientRect(), erro = [];
  for (const s of t > fim ? document.querySelectorAll('#gaveta > *') : document.querySelectorAll('.s > *')) { const q = r(s); if (q.right < 0 || q.left > 1080 || getComputedStyle(s.parentNode).visibility === 'hidden') continue;
    if (q.top < 245 || q.left < 55 || q.right > 1025) erro.push('fora da área segura: ' + s.textContent.slice(0, 40)); const lim = t > fim ? 1510 : s.closest('[data-k="-1"]') ? 685 : s.parentNode.querySelector('h1') ? 836 : 922; if (q.bottom > lim) erro.push(`desce até ${Math.round(q.bottom)} (limite ${lim}): ` + s.textContent.slice(0, 40)) }
  return erro;
};

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true }); const b = await chromium.launch(), avatar = preciso(path.join(SAIDA, 'foto-de-perfil.png'));
  for (const r of REELS) {
    if (SO && !SO.includes(r.arq)) continue;
    const R = roteiro(r), p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 }), TMP = path.join(SAIDA, `.reel-${r.arq}.html`);
    fs.writeFileSync(TMP, `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>${CSS}</style></head><body class="${R.noite ? 'noite' : ''}"><svg width="0" height="0" style="position:absolute"><filter id="mb" x="-20%" width="140%" y="0" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur id="borra" stdDeviation="0 0"/></filter></svg>
<canvas width="1560" height="1920"></canvas><div id="parede"><div id="trilho">${R.textos}</div></div>
<div id="gaveta"><img src="${avatar}" alt=""><div class="arroba">${PERFIL}</div><h2>${R.final[0]}</h2><span class="bt">Seguir</span><div class="li">${R.final[1]}</div>${R.final[2] ? `<div class="pu">${R.final[2]}</div>` : ''}</div></body></html>`);
    await p.goto('file://' + TMP, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    if (!await p.evaluate(() => document.fonts.check('700 100px B') && document.fonts.check('500 40px I') && [...document.images].every(m => m.naturalWidth))) throw new Error('fonte ou imagem não carregou em ' + r.arq);
    const chegadas = await p.evaluate(MOTOR, { img: R.cena, salas: R.salas, passo: R.passo, stops: R.stops, fim: R.fim, FPS });
    for (const t of [...chegadas.map(a => a + .55), DUR - .2]) { const e = await p.evaluate(CONFERE, { t, fim: R.fim }); if (e.length) throw new Error(`${r.arq} aos ${t.toFixed(2)} s: ${e.join(' | ')}`) }
    const foto = (t, o) => p.evaluate(t => window.quadro(t), t).then(() => p.screenshot({ type: 'jpeg', quality: 95, ...o }));
    // capa: a cena parada, um pouco mais baixa, para a etiqueta não encostar na borda do recorte 3:4 da grade do perfil
    const capa = () => p.evaluate(() => window.quadro(0, 44)).then(() => p.screenshot({ type: 'jpeg', quality: 94, path: path.join(SAIDA, r.arq + '-capa.jpg') }));
    if (QUADROS) { fs.mkdirSync(path.join(SAIDA, 'quadros'), { recursive: true }); for (const t of QUADROS) await foto(t, { path: path.join(SAIDA, 'quadros', `${r.arq}-${t.toFixed(2)}.jpg`) }); await capa() }
    else {
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-shortest',
        '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '17', '-preset', 'medium', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', path.join(SAIDA, r.arq + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
      const pronto = new Promise((ok, er) => ff.on('close', n => n ? er(new Error('ffmpeg saiu com ' + n)) : ok()));
      for (let q = 0; q < FPS * DUR; q++) if (!ff.stdin.write(await foto(q / FPS))) await new Promise(k => ff.stdin.once('drain', k));
      ff.stdin.end(); await pronto; await capa();
    }
    fs.rmSync(TMP, { force: true }); await p.close(); console.log(r.arq, 'ok');
  }
  await b.close();
})().catch(e => { console.error('ERRO:', e.message); process.exit(1) });
