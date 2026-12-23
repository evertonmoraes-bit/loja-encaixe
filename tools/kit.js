// Monta a página do kit de posts: calendário, arquivos para salvar e legendas para copiar.
// Uso: node tools/kit.js <pasta-dos-posts> <pasta-de-saida>
// Lê tools/posts.js e os arquivos gerados por tools/carrossel.js, tools/reels.js e tools/destaques.js. Precisa do ImageMagick (convert).
// Os nomes dos arquivos, os ids dos posts e a chave do localStorage não mudam: é por eles que a página lembra o que já foi postado.
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const { PERFIL, SITE, AVISO, CARROSSEIS, REELS, CALENDARIO, DESTAQUES } = require('./posts.js');
const POSTS = path.resolve(process.argv[2] || 'posts'), SAIDA = path.resolve(process.argv[3] || 'posts/kit');
fs.rmSync(SAIDA, { recursive: true, force: true }); fs.mkdirSync(path.join(SAIDA, 'm'), { recursive: true });

// nomes e descrições dos produtos vêm da vitrine (tools/site/dados.js)
const PRODUTOS = require('./site/dados.js').PRODUTOS.map(p => ({ id: p.id, nome: p.nome, desc: p.resumo }));
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const min = t => t[0].toLowerCase() + t.slice(1);
const limpo = c => c.titulo.join(' ');
const dias = CARROSSEIS.filter(c => c.dia).sort((a, b) => a.dia - b.dia);

function legenda(p) {
  if (p.passos) { // carrossel
    const prox = dias.find(x => x.dia === p.dia + 1);
    const fecho = !p.dia ? `Salve para consultar e mande para quem mora com você. Siga ${PERFIL} para mais dicas de organização.`
      : prox ? `Salve para fazer com calma e mande para quem mora com você. Amanhã tem o dia ${prox.dia}: ${min(prox.canto)}. Siga ${PERFIL} para acompanhar.`
        : `Salve para fazer com calma e mande para quem mora com você. Esse foi o último canto do desafio. Qual deu mais trabalho? Conte nos comentários e siga ${PERFIL} para as próximas dicas.`;
    return [p.chamada + (p.dia ? ` Dia ${p.dia} do Desafio 7 cantos.` : ''), p.abre,
    `Arraste para ver ${p.dia ? 'o passo a passo' : 'as ideias'}, os erros mais comuns e o que ajuda.`,
    'Para manter: ' + min(p.manter), fecho, `O guia completo está no link da bio. ${AVISO}`, p.tags].join('\n\n');
  }
  if (p.tipo === 'achados') return [p.gancho,
  p.itens.map((id, i) => { const x = PRODUTOS.find(y => y.id === id); return `${i + 1}. ${x.nome}: ${min(x.desc)}` }).join('\n'),
    'São tipos de produto para procurar, não uma marca específica. As opções de cada um estão no link da bio.',
  `Salve para lembrar na hora da compra e siga ${PERFIL} para mais achados de organização.`, AVISO, p.tags].join('\n\n');
  if (p.tipo === 'erros') { const c = CARROSSEIS.find(x => x.arq === p.de); return [`${p.t1} ${p.t2}. Você comete algum deles?`,
  c.erros.map(([t, d], i) => `${i + 1}. ${t}. ${d}`).join('\n'),
    'O guia completo, com o passo a passo, está no link da bio.',
  `Salve para não esquecer, mande para quem mora com você e siga ${PERFIL} para mais dicas de organização.`, AVISO, p.tags].join('\n\n') }
  return ['Desafio 7 cantos: 7 dias para organizar a casa, um canto por dia.',
    'O roteiro:\n' + dias.map(c => `Dia ${c.dia}: ${min(c.canto)}`).join('\n'),
    'Começa segunda. Cada dia tem um passo a passo aqui no perfil, com os erros mais comuns e o que ajuda.',
    `Siga ${PERFIL} para acompanhar e marque quem vai fazer com você.`, p.tags].join('\n\n');
}
const titulo = p => p.passos ? (p.dia ? `Dia ${p.dia}: ${limpo(p)}` : limpo(p)) : p.tipo === 'desafio' ? 'Chamada do Desafio 7 cantos' : `${p.t1} ${p.t2}`;
const story = p => p.passos ? (p.dia ? 'Compartilhe o post nos Stories com a enquete "Você já arrumou este canto?" (Sim / Ainda não).' : 'Compartilhe o post nos Stories com a enquete "Sua casa está pronta para o calor?" (Sim / Quase).')
  : p.tipo === 'achados' ? 'Compartilhe o Reel nos Stories com a enquete "Qual você usaria primeiro?" e os três itens como opções.'
    : p.tipo === 'erros' ? 'Compartilhe o Reel nos Stories com a enquete "Você comete algum desses erros?" (Sim / Nunca).'
      : 'Compartilhe o Reel nos Stories com a caixa de perguntas "Qual canto da sua casa mais precisa de ajuda?". Repita o Story no domingo, véspera do dia 1.';

// arquivos de mídia e miniaturas
const copia = (de, nome) => { fs.copyFileSync(de, path.join(SAIDA, 'm', nome)); return 'm/' + nome };
// miniatura no recorte 3:4, o mesmo da grade do perfil
const mini = (de, nome) => { execFileSync('convert', [de, '-resize', '360x480^', '-gravity', 'center', '-extent', '360x480', '-strip', '-quality', '82', path.join(SAIDA, 'm', nome)]); return 'm/' + nome };
const SEM = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const posts = CALENDARIO.map(([data, arq]) => {
  const p = CARROSSEIS.find(c => c.arq === arq) || REELS.find(r => r.arq === arq); const d = new Date(data + 'T12:00:00');
  const o = { arq, data, quando: `${SEM[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`, titulo: titulo(p), legenda: legenda(p), story: story(p), reel: !p.passos };
  if (o.reel) { o.video = copia(path.join(POSTS, arq + '.mp4'), arq + '.mp4'); o.capa = copia(path.join(POSTS, arq + '-capa.jpg'), arq + '-capa.jpg'); o.mini = mini(path.join(POSTS, arq + '-capa.jpg'), 't-' + arq + '.jpg') }
  else { const dir = path.join(POSTS, 'carrossel-' + arq); o.imgs = fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).sort().map(f => copia(path.join(dir, f), `carrossel-${arq}-${f}`)); o.mini = mini(path.join(dir, '01.jpg'), 't-' + arq + '.jpg') }
  if (o.legenda.match(/#/g).length > 5) throw new Error('Mais de 5 hashtags em ' + arq);
  return o;
});
const capas = DESTAQUES.map(([id, nome]) => ({ nome, url: copia(path.join(POSTS, `destaque-${id}.jpg`), `destaque-${id}.jpg`) }));
const foto = copia(path.join(POSTS, 'foto-de-perfil.png'), 'foto-de-perfil.png');
fs.writeFileSync(path.join(POSTS, 'legendas.txt'), posts.map(o => `===== ${o.quando} · ${o.reel ? 'Reel' : 'Carrossel'} · ${o.titulo} (${o.arq}) =====\n\n${o.legenda}\n`).join('\n'));

const NOME = 'Encaixe | Organização da casa', BIO = 'Cada coisa no seu lugar.\nPasso a passo e achados para organizar a casa.\nDesafio 7 cantos: um canto por dia.\nGuias e produtos no link', LINK = SITE + '/desafio';
const fases = [['Aquecimento', 'Verão, cozinha e a chamada do desafio.', p => p.data < '2027-01-04'],
['Desafio 7 cantos', 'Um carrossel por dia, de segunda a domingo. Não pule dias: quem começou volta para ver o próximo.', p => p.data >= '2027-01-04' && p.data <= '2027-01-10'],
['Depois do desafio', 'Três Reels por semana: segunda, quarta e sexta.', p => p.data > '2027-01-10']];
const salvar = (url, rotulo, classe = 'b') => `<button type="button" class="${classe} salvar" hidden data-url="${url}" data-nome="${url.slice(2)}">${rotulo}</button>`;

const post = o => `<details class="post" id="p-${o.arq}" data-arq="${o.arq}" data-data="${o.data}">
<summary><img src="${o.mini}" alt="" width="360" height="480" loading="lazy"><span class="oque"><span class="quando">${o.quando} · ${o.reel ? 'Reel' : 'Carrossel'}</span><strong>${esc(o.titulo)}</strong><span class="marca">Postado</span></span><svg class="seta" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>
<div class="dentro">
${o.reel ? `<div class="midia"><video controls playsinline preload="none" poster="${o.capa}" src="${o.video}"></video>
<div class="acoes">${salvar(o.video, 'Salvar vídeo')}${salvar(o.capa, 'Salvar capa', 'b claro')}</div>
<p class="dica">Vídeo de 14 segundos, sem som. Escolha uma música no Instagram na hora de postar.</p></div>`
    : `<div class="midia"><div class="trilho" tabindex="0" role="group" aria-label="Imagens do carrossel, na ordem">${o.imgs.map((u, i) => `<figure><img src="${u}" alt="Imagem ${i + 1} de ${o.imgs.length}" width="1080" height="1350" loading="lazy"><figcaption>${String(i + 1).padStart(2, '0')}${salvar(u, 'Salvar', 'b fino claro')}</figcaption></figure>`).join('')}</div>
<div class="acoes"><button type="button" class="b zip" hidden data-nome="carrossel-${o.arq}">Salvar as ${o.imgs.length} imagens (zip)</button><button type="button" class="b claro anterior">Anterior</button><button type="button" class="b claro proxima">Próxima</button></div>
<p class="dica">São ${o.imgs.length} imagens. Poste na ordem dos números: a bancada continua de uma para a outra.</p></div>`}
<div class="leg"><div class="topo"><h4>Legenda</h4><button type="button" class="b copiar" data-alvo="l-${o.arq}">Copiar legenda</button></div><div class="texto" id="l-${o.arq}">${esc(o.legenda)}</div></div>
<p><strong>Story do dia.</strong> ${esc(o.story)}</p>
<label class="check"><input type="checkbox" id="c-${o.arq}" class="postei"> Já postei este</label>
</div></details>`;

const copiavel = (id, rotulo, texto, obs) => `<div class="campo"><div class="topo"><h3>${rotulo}</h3><button type="button" class="b claro copiar" data-alvo="${id}">Copiar</button></div><div class="texto" id="${id}">${esc(texto)}</div>${obs ? `<p class="dica">${obs}</p>` : ''}</div>`;
const rotina = [['5 min', 'Responda todo comentário e mensagem', 'Termine com uma pergunta para a conversa continuar.'], ['5 min', 'Comente em 5 posts de perfis maiores de casa', 'Comentário de verdade, com uma dica ou experiência. Quem lê visita o seu perfil.'],
['2 min', 'Compartilhe o post do dia nos Stories', 'Use a enquete sugerida em cada post.'], ['3 min', 'Mande o post no status do WhatsApp', 'E para quem gosta do assunto.']];

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kit de posts da Encaixe</title>
<meta name="claude:search" content="Kit de conteúdo para o Instagram de uma loja de organização para casa. Traz um calendário de ${posts.length} posts com data, carrosséis e Reels para salvar, legenda pronta para copiar, foto e texto do perfil e uma rotina diária. A pessoa abre o post do dia, salva os arquivos, copia a legenda e marca como postado. Visual azul-marinho e branco, com prévia da grade do perfil. Também serve como calendário editorial ou plano de conteúdo de redes sociais.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light;--azul:#0F172A;--fraca:#475569;--fundo:#F1F5F9;--linha:#DBE2EA;--titulo:"Bricolage Grotesque","Arial Narrow",Arial,sans-serif}
*{box-sizing:border-box;min-width:0}
html{scroll-behavior:smooth;scroll-padding-top:70px}
body{margin:0;background:#fff;color:var(--azul);font:400 16px/1.55 "Instrument Sans",system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
h1,h2,h3{font-family:var(--titulo);font-weight:700;letter-spacing:-.03em;line-height:1.06;margin:0;text-wrap:balance}h4{font-size:16px;margin:0}p{margin:0}ol,ul{margin:0;padding-left:22px}li+li{margin-top:9px}
img,video{max-width:100%;height:auto;display:block}:focus-visible{outline:3px solid #2563EB;outline-offset:2px;border-radius:8px}
.wrap{max-width:1080px;margin:0 auto;padding-inline:max(16px,4vw)}
header{background:var(--azul);color:#fff}
header .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,460px);gap:24px clamp(24px,5vw,70px);align-items:center;padding-block:clamp(24px,5vw,60px)}
.logo{display:flex;align-items:center;gap:9px;font:800 24px/1 var(--titulo);letter-spacing:-.045em}.logo svg{width:24px}
h1{font-size:clamp(31px,4.6vw,50px);margin:22px 0 12px}header .txt p{color:#CBD5E1;max-width:44ch}
.agora{background:#fff;color:var(--azul);border-radius:22px;padding:14px;display:grid;grid-template-columns:36% minmax(0,1fr);gap:18px;align-items:center}.agora img{border-radius:12px;width:100%}
.agora small{display:block;font-size:15px;font-weight:600;color:var(--fraca)}.agora strong{display:block;font:700 clamp(22px,2.6vw,28px)/1.08 var(--titulo);letter-spacing:-.03em;margin:5px 0 16px;text-wrap:balance}.agora .quantos{font-size:15px;color:var(--fraca);margin-top:12px}
nav{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--linha)}nav .wrap{display:flex;gap:24px;overflow-x:auto;scrollbar-width:none}
nav a{flex:none;color:inherit;text-decoration:none;font-weight:600;font-size:15px;padding:16px 0 13px;border-bottom:3px solid transparent}nav a:hover{border-color:var(--azul)}
section{padding-block:clamp(38px,6vw,72px)}section.cinza{background:var(--fundo)}
h2{font-size:clamp(28px,3.6vw,40px)}h3{font-size:21px}.intro{color:var(--fraca);max-width:62ch;margin-top:10px}
.b{font:600 15px/1.1 "Instrument Sans",system-ui,sans-serif;min-height:44px;padding:10px 18px;border-radius:11px;border:0;background:var(--azul);color:#fff;cursor:pointer}.b:hover{background:#334155}
.b.claro{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px var(--azul)}.b.claro:hover{background:var(--fundo)}.b.fino{min-height:36px;padding:7px 12px;font-size:13.5px;border-radius:9px}.b:disabled{opacity:.6;cursor:default}[hidden]{display:none!important}
.topo{display:flex;align-items:center;justify-content:space-between;gap:12px}.texto{white-space:pre-wrap;overflow-wrap:anywhere;color:#334155}.dica{font-size:15px;color:var(--fraca)}.acoes{display:flex;flex-wrap:wrap;gap:9px}
/* perfil */
.perfil{display:grid;grid-template-columns:minmax(0,390px) minmax(0,1fr);gap:34px clamp(28px,5vw,64px);align-items:start;margin-top:26px}
.previa{margin:0;border:1px solid var(--linha);border-radius:26px;overflow:hidden;background:#fff}.previa .alto{padding:20px 20px 16px;display:grid;gap:13px}.previa .quem{display:flex;gap:16px;align-items:center}.previa .quem img{width:84px;border-radius:50%}.previa .quem b{display:block;font-size:18px}.previa .quem span{color:var(--fraca);font-size:15px}
.previa .bio{white-space:pre-line;font-size:15px;line-height:1.42}.previa .bio b{display:block;color:#1D4ED8;font-weight:600}
.rodas{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;text-align:center;font-size:13px;letter-spacing:-.02em;white-space:nowrap;font-weight:500}.rodas figure{margin:0;display:grid;grid-template-columns:minmax(0,1fr);gap:6px;justify-items:center}.rodas img{width:100%;max-width:84px;aspect-ratio:1;object-fit:cover;border-radius:50%}.rodas .b{margin-top:2px}
.grade{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px}.grade a{display:block}.grade img{width:100%}.previa figcaption{padding:12px 20px 14px;font-size:14px;color:var(--fraca)}
.campos{display:grid;gap:26px}.campo{display:grid;gap:9px;padding-bottom:24px;border-bottom:1px solid var(--linha)}.campo:last-child{border:0;padding-bottom:0}.campo.foto{grid-template-columns:104px minmax(0,1fr);gap:18px;align-items:center}.campo.foto>img{border-radius:50%}.campo.foto div{display:grid;gap:9px;justify-items:start}
/* calendário */
.fase{margin-top:34px}.fase>p{color:var(--fraca);margin:6px 0 14px}.lista{display:grid;gap:10px}
.post{background:#fff;border-radius:18px;overflow:hidden}.post summary{list-style:none;display:flex;align-items:center;gap:16px;padding:10px 18px 10px 10px;cursor:pointer}.post summary::-webkit-details-marker{display:none}.post summary>img{width:72px;border-radius:11px;flex:none}
.oque{flex:1;display:grid;justify-items:start;gap:4px}.quando{font-size:14.5px;font-weight:500;color:var(--fraca)}.oque strong{font:700 19px/1.14 var(--titulo);letter-spacing:-.025em;text-wrap:balance}
.marca{display:none;font-size:13.5px;font-weight:600;background:var(--azul);color:#fff;border-radius:99px;padding:3px 11px 4px}.feito .marca{display:block}.feito summary>img{opacity:.5}
.seta{width:26px;flex:none;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}[open]>summary .seta{transform:rotate(180deg)}
.dentro{padding:8px 16px 20px;display:grid;gap:18px}.midia{display:grid;gap:12px}video{width:min(270px,78%);border-radius:16px;background:var(--azul);aspect-ratio:9/16}
.trilho{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:-16px;padding-inline:16px;scroll-padding-inline:16px;scrollbar-width:none}.trilho figure{margin:0;flex:0 0 min(66%,270px);scroll-snap-align:start}.trilho img{width:100%;border-radius:12px}.trilho figcaption{display:flex;align-items:center;justify-content:space-between;font-weight:600;font-size:14.5px;min-height:46px}
.leg{background:var(--fundo);border-radius:16px;padding:14px;display:grid;gap:12px}.leg .texto{font-size:15.5px}.check{display:flex;align-items:center;gap:12px;font-weight:600;min-height:44px;cursor:pointer}.check input{width:24px;height:24px;margin:0;accent-color:var(--azul)}
/* rotina e guias */
.rotina{list-style:none;padding:0;margin-top:26px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 44px}.rotina li{margin:0;display:grid;grid-template-columns:92px minmax(0,1fr);gap:4px 16px;align-items:baseline;align-content:start}.rotina b{font:700 30px/1 var(--titulo);letter-spacing:-.04em;white-space:nowrap}.rotina h3{font-size:19px}.rotina p{grid-column:2;color:var(--fraca)}
.duas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px 56px;margin-top:26px}.tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px 38px;margin-top:26px}.duas h3,.tres h3{margin-bottom:10px}.tres p{color:var(--fraca)}
.recado{margin-top:30px;font-weight:600;max-width:64ch}
footer{background:var(--azul);color:#CBD5E1;padding-block:28px;font-size:15px}
@media(max-width:820px){header .wrap{grid-template-columns:minmax(0,1fr)}h1{margin-top:18px}.perfil,.rotina,.duas,.tres{grid-template-columns:minmax(0,1fr)}.previa{max-width:430px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.seta{transition:none}}
</style>
</head>
<body>
<header><div class="wrap">
  <div class="txt"><div class="logo"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="6.5" fill="none" stroke="#fff" stroke-width="4.5"/><rect x="11" y="11" width="10" height="10" rx="1.8" fill="#10B981"/></svg>encaixe</div>
  <h1>${posts.length} posts prontos para o ${PERFIL}</h1>
  <p>Cada post tem a data, os arquivos para salvar e a legenda para copiar. Siga a ordem e marque o que já foi postado.</p></div>
  <div class="agora"><img id="agora-img" src="${posts[0].mini}" alt="" width="360" height="480"><div><small id="agora-rotulo">Próximo post · ${posts[0].quando}</small><strong id="agora-titulo">${esc(posts[0].titulo)}</strong><button type="button" class="b" id="agora-abrir" data-arq="${posts[0].arq}">Abrir este post</button><p class="quantos" id="agora-quantos">0 de ${posts.length} postados</p></div></div>
</div></header>
<nav aria-label="Partes do kit"><div class="wrap"><a href="#calendario">Calendário</a><a href="#perfil">Perfil</a><a href="#rotina">Todo dia</a><a href="#como">Como postar</a><a href="#cuidados">Cuidados</a></div></nav>
<main>

<section id="calendario" class="cinza"><div class="wrap">
  <h2>Poste na ordem do calendário</h2>
  <p class="intro">O melhor horário para começar é entre 18h e 21h. Toque em um post para ver os arquivos e a legenda.</p>
  <p class="intro" id="sem-salvar">Para salvar no celular, toque e segure na imagem. Os vídeos têm botão de salvar quando a página é aberta no Claude.</p>
${fases.map(([nome, txt, f]) => `  <div class="fase"><h3>${nome}</h3><p>${txt}</p><div class="lista">\n${posts.filter(f).map(post).join('\n')}\n  </div></div>`).join('\n')}
</div></section>

<section id="perfil"><div class="wrap">
  <h2>Arrume o perfil uma vez só</h2>
  <p class="intro">Quem chega por um Reel decide em segundos se segue. O perfil precisa dizer o que a pessoa ganha.</p>
  <div class="perfil">
  <figure class="previa"><div class="alto"><div class="quem"><img src="${foto}" alt="" width="1080" height="1080"><div><b>${PERFIL.slice(1)}</b><span>${esc(NOME)}</span></div></div>
  <div class="bio">${esc(BIO)}<b>${LINK}</b></div>
  <div class="rodas" aria-hidden="true">${capas.map(d => `<figure><img src="${d.url}" alt="" width="1080" height="1920" loading="lazy">${d.nome}</figure>`).join('')}</div></div>
  <div class="grade">${posts.slice(-9).reverse().map(o => `<a href="#p-${o.arq}" class="ir" data-arq="${o.arq}"><img src="${o.mini}" alt="${esc(o.titulo)}" width="360" height="480" loading="lazy"></a>`).join('')}</div>
  <figcaption>Prévia do perfil com todos os posts no ar.</figcaption></figure>
  <div class="campos">
  <div class="campo foto"><img src="${foto}" alt="Foto de perfil nova" width="1080" height="1080"><div><h3>Foto de perfil</h3>${salvar(foto, 'Salvar foto')}<p class="dica">No Instagram, entre em Editar perfil, toque na foto atual e escolha a imagem salva. Ela já vem no tamanho certo para o círculo.</p></div></div>
  ${copiavel('perfil-nome', 'Nome', NOME, 'É o campo Nome, não o @. As palavras dele aparecem na busca do Instagram.')}
  ${copiavel('perfil-bio', 'Bio', BIO, '')}
  ${copiavel('perfil-link', 'Link da bio', 'https://' + LINK, 'Leva direto à página do Desafio 7 cantos. Depois do dia 10/1, troque por ' + SITE + '.')}
  <div class="campo"><h3>Capas dos destaques</h3><div class="rodas">${capas.map(d => `<figure><img src="${d.url}" alt="Capa do destaque ${d.nome}" width="1080" height="1920" loading="lazy">${d.nome}${salvar(d.url, 'Salvar', 'b fino claro')}</figure>`).join('')}</div><p class="dica">Crie os quatro destaques e guarde neles os Stories de cada assunto. Para trocar a capa, segure o dedo no destaque, toque em Editar destaque e depois em Editar capa.</p></div>
  <div class="campo"><h3>Antes de começar</h3><ul>
    <li>Use conta profissional (Criador de conteúdo ou Empresa). É grátis e mostra quais posts trazem seguidores.</li>
    <li>Durante o desafio, fixe no topo do perfil a chamada do desafio e o dia 1.</li>
    <li>Na conta de Associados da Amazon, inclua o endereço do perfil na lista de sites. O programa pede que esse cadastro fique atualizado.</li>
  </ul></div>
  </div></div>
</div></section>

<section id="rotina" class="cinza"><div class="wrap">
  <h2>15 minutos por dia</h2>
  <p class="intro">Post pronto traz visita. Quem transforma visita em seguidor é a conversa.</p>
  <ol class="rotina">${rotina.map(([n, t, d]) => `<li><b>${n}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  <p class="recado">Todo domingo, veja em Insights quais posts trouxeram mais seguidores e repita o tipo que funcionou.</p>
</div></section>

<section id="como"><div class="wrap">
  <h2>Como postar</h2>
  <div class="duas"><div><h3>Carrossel</h3><ol>
    <li>Salve as imagens do post no celular.</li>
    <li>No Instagram, toque em + e escolha Post. Selecione várias fotos, na ordem dos números (01, 02, 03...).</li>
    <li>Mantenha o formato vertical para a imagem não cortar.</li>
    <li>Cole a legenda e publique.</li>
  </ol></div><div><h3>Reel</h3><ol>
    <li>Salve o vídeo e a capa.</li>
    <li>No Instagram, toque em + e escolha Reel. Selecione o vídeo.</li>
    <li>Adicione uma música em alta, com o volume baixo.</li>
    <li>Na capa, escolha a imagem de capa que você salvou.</li>
    <li>Cole a legenda, deixe marcado para aparecer também no feed e publique.</li>
  </ol></div></div>
</div></section>

<section class="cinza"><div class="wrap">
  <h2>Três vídeos para gravar em casa</h2>
  <p class="intro">Vídeo com casa de verdade costuma ir mais longe que arte pronta. Grave com o celular em pé e use as legendas deste kit como base.</p>
  <div class="tres"><div><h3>Antes e depois da gaveta</h3><p>Mostre a gaveta bagunçada (2 s), suas mãos enrolando e encaixando as peças, com o vídeo acelerado, e a gaveta pronta (3 s). Texto na tela: Antes e Depois.</p></div>
  <div><h3>Pia livre em um minuto</h3><p>Celular parado, apontado para a pia. Grave você tirando tudo da bancada e guardando, e acelere. Texto na tela: Escorredor não é armário.</p></div>
  <div><h3>Mesma arara, mais espaço</h3><p>Troque os cabides de uma parte da arara por modelos finos e iguais e mostre o espaço que sobrou.</p></div></div>
</div></section>

<section id="cuidados"><div class="wrap">
  <h2>O que evitar</h2>
  <div class="tres"><div><h3>Comprar seguidores</h3><p>Também vale para grupo de troca de seguidores. Vêm contas que não curtem nem compram, o alcance cai e o Instagram pode punir o perfil.</p></div>
  <div><h3>Sorteio para crescer</h3><p>Atrai quem só quer o prêmio, e sorteio promocional no Brasil precisa de autorização do governo.</p></div>
  <div><h3>Sumir por semanas</h3><p>Três posts por semana, toda semana, valem mais que dez no mesmo dia.</p></div></div>
  <p class="recado">Não dá para prometer um número de seguidores. O resultado depende de postar com constância e de conversar com quem comenta.</p>
</div></section>

</main>
<footer><div class="wrap">Kit feito para ${PERFIL} · ${SITE}. As imagens são criações próprias da loja.</div></footer>

<script>
{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
// posts já feitos ficam guardados neste aparelho
const CHAVE="encaixe-kit-postado";let feitos=[];try{feitos=JSON.parse(localStorage.getItem(CHAVE)||"[]")}catch(_){}
const guarda=()=>{try{localStorage.setItem(CHAVE,JSON.stringify(feitos))}catch(_){}};
const pinta=()=>{
  $$(".post").forEach(p=>{const f=feitos.includes(p.dataset.arq);p.classList.toggle("feito",f);$(".postei",p).checked=f});
  const hoje=new Date(),iso=hoje.getFullYear()+"-"+String(hoje.getMonth()+1).padStart(2,"0")+"-"+String(hoje.getDate()).padStart(2,"0");
  const abertos=$$(".post").filter(p=>!feitos.includes(p.dataset.arq)),total=$$(".post").length;
  $("#agora-quantos").textContent=(total-abertos.length)+" de "+total+" postados";
  const p=abertos.find(x=>x.dataset.data>=iso)||abertos[0];$("#agora-abrir").hidden=!p;
  if(!p){$("#agora-rotulo").textContent="Tudo postado";$("#agora-titulo").textContent="Você publicou os ${posts.length} posts do kit.";return}
  $("#agora-abrir").dataset.arq=p.dataset.arq;$("#agora-img").src=$("summary img",p).getAttribute("src");
  $("#agora-rotulo").textContent=(p.dataset.data===iso?"Post de hoje":p.dataset.data<iso?"Post atrasado":"Próximo post")+" · "+$(".quando",p).textContent.split(" · ")[0];
  $("#agora-titulo").textContent=$("strong",p).textContent;
};
pinta();
document.addEventListener("change",e=>{const c=e.target.closest(".postei");if(!c)return;const a=c.closest(".post").dataset.arq;feitos=feitos.filter(x=>x!==a);if(c.checked)feitos.push(a);guarda();pinta()});
const abre=arq=>{const p=$("#p-"+arq);p.open=true;p.scrollIntoView({block:"start"})};
$("#agora-abrir").addEventListener("click",e=>abre(e.currentTarget.dataset.arq));
document.addEventListener("click",e=>{const a=e.target.closest(".ir");if(a){e.preventDefault();abre(a.dataset.arq)}});

// copiar texto
document.addEventListener("click",async e=>{
  const b=e.target.closest(".copiar");if(!b)return;const alvo=$("#"+b.dataset.alvo),t=b.dataset.t||(b.dataset.t=b.textContent);
  try{await navigator.clipboard.writeText(alvo.textContent);b.textContent="Copiado"}
  catch(_){const r=document.createRange();r.selectNodeContents(alvo);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Selecionado: copie"}
  setTimeout(()=>{b.textContent=t},2500);
});

// carrossel: botões e setas do teclado
const passo=(t,d)=>{const f=$("figure",t);t.scrollBy({left:d*(f.getBoundingClientRect().width+10),behavior:"smooth"})};
document.addEventListener("click",e=>{const b=e.target.closest(".anterior,.proxima");if(b)passo($(".trilho",b.closest(".midia")),b.classList.contains("proxima")?1:-1)});
document.addEventListener("keydown",e=>{const t=e.target.closest&&e.target.closest(".trilho");if(t&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){e.preventDefault();passo(t,e.key==="ArrowRight"?1:-1)}});

// salvar arquivos: os botões só aparecem onde o aplicativo permite salvar
(async()=>{
  let dl=null;try{dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null}catch(_){}
  if(!dl)return;
  $$(".salvar,.zip").forEach(b=>{b.hidden=false});$("#sem-salvar").textContent="Use os botões Salvar de cada post. No celular, escolha Salvar imagem ou Salvar vídeo na tela que abrir.";
  const pega=async u=>{const r=await fetch(u);if(!r.ok)throw new Error("arquivo");return r.blob()};
  const roda=async(b,f)=>{const t=b.dataset.t||(b.dataset.t=b.textContent);b.disabled=true;b.textContent="Preparando...";
    try{await f();b.textContent="Salvo"}catch(err){b.textContent=err&&err.code==="declined"?t:"Não deu para salvar"}
    b.disabled=false;setTimeout(()=>{b.textContent=t},3000)};
  document.addEventListener("click",e=>{
    const s=e.target.closest(".salvar");
    if(s){roda(s,async()=>dl.save({filename:s.dataset.nome,data:await pega(s.dataset.url)}));return}
    const z=e.target.closest(".zip");
    if(z)roda(z,async()=>{
      if(!window.JSZip)await new Promise((ok,er)=>{const x=document.createElement("script");x.src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";x.onload=ok;x.onerror=er;document.head.appendChild(x)});
      const zip=new JSZip();for(const i of $$(".trilho img",z.closest(".midia")))zip.file(i.getAttribute("src").slice(2),await pega(i.getAttribute("src")));
      await dl.save({filename:z.dataset.nome+".zip",data:await zip.generateAsync({type:"blob",compression:"STORE"})})});
  });
})();
}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(SAIDA, 'index.html'), html);
const arqs = fs.readdirSync(path.join(SAIDA, 'm')); const total = arqs.reduce((s, f) => s + fs.statSync(path.join(SAIDA, 'm', f)).size, 0);
console.log(posts.length, 'posts,', arqs.length + 1, 'arquivos,', (total / 1048576).toFixed(1), 'MB em', SAIDA);
