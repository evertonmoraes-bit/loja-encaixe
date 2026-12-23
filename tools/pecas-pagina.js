// Página das peças de divulgação: salvar as imagens, copiar a legenda e o link de cada peça.
// Chamado por tools/pecas.js, que grava o resultado como index.html ao lado das imagens.
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const NOMES = { post: ['Post', 'feed do Instagram e do Facebook'], story: ['Story', 'Stories e status do WhatsApp'], banner: ['Banner', 'capa de link, grupo e anúncio'] };
const ancora = g => 'g-' + g.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-');

module.exports = (pecas, FORMATOS) => {
  const grupos = [...new Set(pecas.map(p => p.grupo))];
  const peca = p => `<article class="peca" id="${p.nome}"><h3>${esc(p.titulo)}</h3>${p.tema ? `<p class="tema">${esc(p.tema)}</p>` : ''}
<div class="trilho" tabindex="0" role="group" aria-label="Imagens de ${esc(p.titulo)}">${Object.entries(FORMATOS).map(([f, [w, h]]) => `<figure class="${f}"><img src="${p.nome}-${f}.jpg" width="${w}" height="${h}" loading="lazy" alt="${NOMES[f][0]}: ${esc(p.titulo)}"><figcaption>${NOMES[f][0]}<button type="button" class="b fino salvar" hidden data-arq="${p.nome}-${f}.jpg">Salvar</button></figcaption></figure>`).join('')}</div>
<details><summary>Ver a legenda</summary><p class="texto" id="l-${p.nome}">${esc(p.legenda)}</p></details>
<div class="acoes"><button type="button" class="b copiar" data-alvo="l-${p.nome}">Copiar legenda</button><button type="button" class="b claro copiar" data-texto="${esc(p.link)}">Copiar link</button></div></article>`;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Peças de divulgação da Encaixe</title>
<meta name="claude:search" content="Kit de peças de divulgação de uma loja de indicações: ${pecas.length} artes, cada uma em três formatos (post, story e banner), com legenda e link prontos para copiar. A pessoa escolhe a peça, salva a imagem e cola a legenda na rede social. Visual azul-marinho com detalhes verdes. Também serve como banco de artes, kit de mídia social ou pacote de anúncios.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light;--azul:#0F172A;--tinta:#0F172A;--fraca:#475569;--fundo:#F1F5F9;--linha:#DBE2EA;--verde:#10B981;--titulo:"Bricolage Grotesque","Arial Narrow",Arial,sans-serif}
*{box-sizing:border-box;min-width:0}
html{scroll-behavior:smooth;scroll-padding-top:76px}
body{margin:0;background:var(--fundo);color:var(--tinta);font:400 16px/1.55 "Instrument Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
h1,h2,h3{font-family:var(--titulo);letter-spacing:-.03em;line-height:1.06;margin:0;text-wrap:balance}p{margin:0}
img{max-width:100%;height:auto;display:block}:focus-visible{outline:3px solid #2563EB;outline-offset:2px;border-radius:8px}
.wrap{max-width:1240px;margin:0 auto;padding-inline:max(16px,4vw)}
header{background:var(--azul);color:#fff;overflow:hidden}
header .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:28px;align-items:center}
header .txt{padding-block:clamp(30px,5vw,64px)}
.logo{display:flex;align-items:center;gap:9px;font:800 24px/1 var(--titulo);letter-spacing:-.045em}.logo svg{width:24px}
h1{font-size:clamp(32px,4.6vw,52px);font-weight:700;margin:26px 0 14px}header p{color:#CBD5E1;max-width:44ch}
.vista{display:flex;gap:14px;align-items:flex-end;height:100%;min-height:330px}.vista img{border-radius:14px;flex:1 1 0;width:0}.vista img:nth-child(1){transform:translateY(34px)}.vista img:nth-child(3){transform:translateY(60px)}
nav{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--linha)}
nav .wrap{display:flex;gap:22px;overflow-x:auto;scrollbar-width:none}nav a{flex:none;color:inherit;text-decoration:none;font-weight:600;font-size:15px;padding:17px 0;border-bottom:3px solid transparent}nav a:hover{border-color:var(--verde)}
main{padding-block:34px 64px}section+section{margin-top:52px}h2{font-size:clamp(25px,3vw,34px);font-weight:700;margin-bottom:18px}
.uso{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px 34px;margin-bottom:46px}.uso b{display:block;font-family:var(--titulo);font-size:20px;letter-spacing:-.02em;margin-bottom:3px}.uso p{color:var(--fraca);font-size:15.5px}
.lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,370px),1fr));gap:20px;align-items:start}
.peca{background:#fff;border-radius:20px;padding:20px;display:grid;gap:12px}.peca h3{font-size:22px;font-weight:700}.tema{color:var(--fraca);font-size:15px;margin-top:-7px}
.trilho{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:-20px;padding-inline:20px;scroll-padding-inline:20px;scrollbar-width:none;align-items:flex-end}
figure{margin:0;flex:none;scroll-snap-align:start}figure img{height:290px;width:auto;max-width:none;border-radius:10px}figure.banner img{height:150px}
figcaption{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:46px;font-weight:600;font-size:14.5px}
.b{font:600 15px/1.1 inherit;font-family:inherit;min-height:44px;padding:10px 18px;border-radius:11px;border:0;background:var(--azul);color:#fff;cursor:pointer}.b:hover{background:#334155}.b.claro{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px var(--azul)}.b.claro:hover{background:var(--fundo)}.b.fino{min-height:36px;padding:7px 12px;font-size:13.5px;border-radius:9px}.b:disabled{opacity:.6}
.acoes{display:flex;flex-wrap:wrap;gap:10px}summary{cursor:pointer;font-weight:600;font-size:15px;padding-block:6px}.texto{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;color:#334155;background:var(--fundo);border-radius:12px;padding:14px;margin-top:6px}
.dica{color:var(--fraca);font-size:15px;margin:-8px 0 22px;max-width:70ch}
footer{background:var(--azul);color:#CBD5E1;padding-block:30px;font-size:15px}
@media(max-width:760px){header .wrap{grid-template-columns:minmax(0,1fr);gap:0}header .txt{padding-bottom:6px}.vista{min-height:0;height:210px;align-items:flex-start;padding-top:20px}.vista img:nth-child(1){transform:translateY(16px)}.vista img:nth-child(3){transform:translateY(30px)}.uso{grid-template-columns:minmax(0,1fr)}figure img{height:260px}figure.banner img{height:136px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
</head>
<body>
<header><div class="wrap"><div class="txt"><div class="logo"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="6.5" fill="none" stroke="#fff" stroke-width="4.5"/><rect x="11" y="11" width="10" height="10" rx="1.8" fill="#10B981"/></svg>encaixe</div>
<h1>${pecas.length} peças para divulgar a loja</h1><p>Cada peça tem três formatos, legenda e link. Salve a imagem, copie a legenda e poste.</p></div>
<div class="vista" aria-hidden="true">${['vitrine-achadinhos', 'vitrine-mais-vendidos', 'vitrine-tendencias'].map(n => `<img src="${n}-story.jpg" width="1080" height="1920" alt="">`).join('')}</div></div></header>
<nav aria-label="Grupos de peças"><div class="wrap">${grupos.map(g => `<a href="#${ancora(g)}">${esc(g)}</a>`).join('')}<a href="#cuidados">Cuidados</a></div></nav>
<main class="wrap">
<div class="uso"><p><b>Post</b>Feed do Instagram e do Facebook. Cole a legenda junto.</p><p><b>Story</b>Stories e status do WhatsApp. No Instagram, ponha o adesivo de link com o endereço da peça.</p><p><b>Banner</b>Grupo de WhatsApp, capa de link e anúncio no Facebook.</p></div>
${grupos.map((g, i) => `<section id="${ancora(g)}"><h2>${esc(g)}</h2>${i ? '' : '<p class="dica" id="sem-salvar">Para salvar no celular, toque e segure na imagem.</p>'}<div class="lista">${pecas.filter(p => p.grupo === g).map(peca).join('\n')}</div></section>`).join('\n')}
<section id="cuidados"><h2>Cuidados com as regras dos programas</h2><div class="uso"><p><b>Deixe o aviso</b>A palavra “Publicidade” está na arte e na legenda. As duas lojas pedem que a relação de afiliado fique clara.</p><p><b>Sem preço na legenda</b>O valor muda durante o dia. Convide a pessoa a ver na loja.</p><p><b>Anúncio pago</b>Só em rede social, pela conta cadastrada nos programas. Anúncio de busca no Google com link de afiliado não é permitido.</p></div></section>
</main>
<footer><div class="wrap">Artes próprias da Encaixe, sem marca das lojas nem dos fabricantes.</div></footer>
<script>
{
const $$=s=>[...document.querySelectorAll(s)];
document.addEventListener("click",async e=>{
  const b=e.target.closest(".copiar");if(!b)return;const alvo=b.dataset.alvo&&document.getElementById(b.dataset.alvo),t=b.textContent;
  try{await navigator.clipboard.writeText(alvo?alvo.textContent:b.dataset.texto);b.textContent="Copiado"}
  catch(_){if(alvo){alvo.closest("details").open=true;const r=document.createRange();r.selectNodeContents(alvo);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Selecionado: copie"}else b.textContent=b.dataset.texto}
  setTimeout(()=>{b.textContent=t},3000);
});
document.addEventListener("keydown",e=>{const t=e.target.closest&&e.target.closest(".trilho");if(t&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){e.preventDefault();t.scrollBy({left:(e.key==="ArrowRight"?1:-1)*220,behavior:"smooth"})}});
// o botão Salvar só aparece onde o aplicativo permite salvar
(async()=>{
  let dl=null;try{dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null}catch(_){}
  if(!dl)return;
  $$(".salvar").forEach(b=>{b.hidden=false});document.getElementById("sem-salvar").textContent="Toque em Salvar embaixo de cada imagem.";
  document.addEventListener("click",async e=>{
    const b=e.target.closest(".salvar");if(!b)return;const t=b.textContent;b.disabled=true;b.textContent="Um instante";
    try{const r=await fetch(b.dataset.arq);if(!r.ok)throw new Error("arquivo");await dl.save({filename:"encaixe-"+b.dataset.arq,data:await r.blob()});b.textContent="Salvo"}
    catch(err){b.textContent=err&&err.code==="declined"?t:"Não salvou"}
    b.disabled=false;setTimeout(()=>{b.textContent=t},3000);
  });
})();
}
</script>
</body>
</html>
`;
};
