// Monta a página do kit de posts: calendário, arquivos para salvar e legendas para copiar.
// Uso: node tools/kit.js <pasta-dos-posts> <pasta-de-saida>
// Lê tools/posts.js e os arquivos gerados por tools/carrossel.js e tools/reels.js. Precisa do ImageMagick (convert).
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const { PERFIL, SITE, AVISO, CARROSSEIS, REELS, CALENDARIO, DESTAQUES } = require('./posts.js');
const POSTS = path.resolve(process.argv[2] || 'posts'), SAIDA = path.resolve(process.argv[3] || 'posts/kit');
fs.rmSync(SAIDA, { recursive: true, force: true }); fs.mkdirSync(path.join(SAIDA, 'm'), { recursive: true });

// nomes e descrições dos produtos vêm da vitrine (index.html)
const idx = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const PRODUTOS = new Function('return [' + idx.match(/const PRODUTOS = \[([\s\S]*?)\n\];/)[1] + ']')();
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const min = t => t[0].toLowerCase() + t.slice(1);
const limpo = c => c.titulo.join(' ').replace(/\*/g, '');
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
const titulo = p => p.passos ? (p.dia ? `Dia ${p.dia}: ${limpo(p)}` : limpo(p)) : p.tipo === 'desafio' ? 'Chamada do Desafio 7 cantos' : `${p.t1} ${p.t2.replace('|', ' ')}`;
const story = p => p.passos ? (p.dia ? 'Compartilhe o post nos Stories com a enquete "Você já arrumou este canto?" (Sim / Ainda não).' : 'Compartilhe o post nos Stories com a enquete "Sua casa está pronta para o calor?" (Sim / Quase).')
  : p.tipo === 'achados' ? 'Compartilhe o Reel nos Stories com a enquete "Qual você usaria primeiro?" e os três itens como opções.'
    : p.tipo === 'erros' ? 'Compartilhe o Reel nos Stories com a enquete "Você comete algum desses erros?" (Sim / Nunca).'
      : 'Compartilhe o Reel nos Stories com a caixa de perguntas "Qual canto da sua casa mais precisa de ajuda?". Repita o Story no domingo, véspera do dia 1.';

// arquivos de mídia e miniaturas
const copia = (de, nome) => { fs.copyFileSync(de, path.join(SAIDA, 'm', nome)); return 'm/' + nome };
const mini = (de, nome) => { execFileSync('convert', [de, '-resize', '240x', '-quality', '80', path.join(SAIDA, 'm', nome)]); return 'm/' + nome };
const SEM = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const posts = CALENDARIO.map(([data, arq]) => {
  const p = CARROSSEIS.find(c => c.arq === arq) || REELS.find(r => r.arq === arq); const d = new Date(data + 'T12:00:00');
  const o = { arq, data, quando: `${SEM[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`, titulo: titulo(p), legenda: legenda(p), story: story(p), reel: !p.passos };
  if (o.reel) { o.video = copia(path.join(POSTS, arq + '.mp4'), arq + '.mp4'); o.capa = copia(path.join(POSTS, arq + '-capa.jpg'), arq + '-capa.jpg'); o.mini = mini(path.join(POSTS, arq + '-capa.jpg'), 't-' + arq + '.jpg') }
  else { const dir = path.join(POSTS, 'carrossel-' + arq); o.imgs = fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).sort().map(f => copia(path.join(dir, f), `carrossel-${arq}-${f}`)); o.mini = mini(path.join(dir, '01.jpg'), 't-' + arq + '.jpg') }
  if (o.legenda.match(/#/g).length > 5) throw new Error('Mais de 5 hashtags em ' + arq);
  return o;
});
// capas dos destaques, se já foram geradas por tools/destaques.js
const capas = DESTAQUES.filter(([id]) => fs.existsSync(path.join(POSTS, `destaque-${id}.jpg`))).map(([id, nome]) => ({ nome, url: copia(path.join(POSTS, `destaque-${id}.jpg`), `destaque-${id}.jpg`) }));
fs.writeFileSync(path.join(POSTS, 'legendas.txt'), posts.map(o => `===== ${o.quando} · ${o.reel ? 'Reel' : 'Carrossel'} · ${o.titulo} (${o.arq}) =====\n\n${o.legenda}\n`).join('\n'));

const fases = [['Aquecimento', 'Verão, cozinha e a chamada do desafio.', p => p.data < '2027-01-04'],
['Desafio 7 cantos', 'Um carrossel por dia, de segunda a domingo. Não pule dias: quem começou volta para ver o próximo.', p => p.data >= '2027-01-04' && p.data <= '2027-01-10'],
['Depois do desafio', 'Três Reels por semana: segunda, quarta e sexta.', p => p.data > '2027-01-10']];

const post = o => `<details class="post" id="p-${o.arq}" data-arq="${o.arq}" data-data="${o.data}">
<summary><img src="${o.mini}" alt="" width="60" height="${o.reel ? 107 : 75}" loading="lazy"><span class="oque"><span class="quando">${o.quando}</span><span class="tipo${o.reel ? ' reel' : ''}">${o.reel ? 'Reel' : 'Carrossel'}</span><strong>${esc(o.titulo)}</strong></span><span class="feito-marca" aria-hidden="true">Postado</span></summary>
<div class="dentro">
${o.reel ? `<div class="midia"><video controls playsinline preload="none" poster="${o.capa}" src="${o.video}"></video>
<div class="acoes"><button type="button" class="b salvar" hidden data-url="${o.video}" data-nome="${o.arq}.mp4">Salvar vídeo</button><button type="button" class="b claro salvar" hidden data-url="${o.capa}" data-nome="${o.arq}-capa.jpg">Salvar capa</button></div>
<p class="dica">Vídeo de 14 segundos, sem som. Adicione uma música no Instagram na hora de postar.</p></div>`
    : `<div class="midia"><div class="trilho" tabindex="0" aria-label="Imagens do carrossel, na ordem">${o.imgs.map((u, i) => `<figure><img src="${u}" alt="Imagem ${i + 1} de ${o.imgs.length}" width="1080" height="1350" loading="lazy"><figcaption>${String(i + 1).padStart(2, '0')}<button type="button" class="mini salvar" hidden data-url="${u}" data-nome="${u.slice(2)}">Salvar</button></figcaption></figure>`).join('')}</div>
<div class="acoes"><button type="button" class="b claro anterior">Anterior</button><button type="button" class="b claro proxima">Próxima</button><button type="button" class="b zip" hidden data-nome="carrossel-${o.arq}">Salvar as ${o.imgs.length} imagens (zip)</button></div>
<p class="dica">São ${o.imgs.length} imagens. No celular, toque e segure em cada uma para salvar. Poste na ordem dos números.</p></div>`}
<div class="leg"><div class="leg-topo"><h4>Legenda</h4><button type="button" class="b copiar" data-alvo="l-${o.arq}">Copiar legenda</button></div><div class="texto" id="l-${o.arq}">${esc(o.legenda)}</div></div>
<p class="story"><strong>Story do dia.</strong> ${esc(o.story)}</p>
<label class="check"><input type="checkbox" id="c-${o.arq}" class="postei"> Já postei este</label>
</div></details>`;

const copiavel = (id, rotulo, texto, obs) => `<div class="campo"><div class="leg-topo"><h4>${rotulo}</h4><button type="button" class="b copiar" data-alvo="${id}">Copiar</button></div><div class="texto" id="${id}">${esc(texto)}</div>${obs ? `<p class="dica">${obs}</p>` : ''}</div>`;

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kit de posts da Encaixe</title>
<meta name="claude:search" content="Kit de conteúdo para o Instagram de uma loja de organização para casa. Traz um calendário de ${posts.length} posts com data, carrosséis e Reels para salvar, legenda pronta para copiar, texto do perfil e uma rotina diária. A pessoa abre o post do dia, salva os arquivos, copia a legenda e marca como postado. Visual claro em verde-petróleo com etiquetas amarelas. Também serve como calendário editorial ou plano de conteúdo de redes sociais.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Mono:wght@500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{
  color-scheme:light;
  --paper:#EDF1EE; --card:#FFFFFF; --ink:#10302C; --soft:#4A645F; --line:#D3DCD7; --tag:#F4C21B; --tag-ink:#2B2200;
  --display:"Bricolage Grotesque","Arial Narrow",Arial,sans-serif;
  --body:"Instrument Sans",system-ui,-apple-system,"Segoe UI",sans-serif;
  --mono:"DM Mono",ui-monospace,Menlo,monospace;
  /* layout: uma coluna de até 760px; cada post é uma gaveta que abre e mostra arquivos, legenda e story */
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font:400 16px/1.55 var(--body);-webkit-font-smoothing:antialiased}
img,video{max-width:100%;display:block}
h1,h2,h3,h4{font-family:var(--display);letter-spacing:-.02em;margin:0;text-wrap:balance}
p{margin:0}
:focus-visible{outline:3px solid var(--ink);outline-offset:2px;border-radius:6px}
.wrap{max-width:760px;margin:0 auto;padding:0 18px}
header{background:var(--ink);color:#fff;padding:30px 0 34px}
.logo{display:flex;align-items:center;gap:8px;font:800 22px/1 var(--display);letter-spacing:-.04em}
.logo i{width:19px;height:19px;border:3px solid #fff;border-radius:5px;position:relative;display:block}
.logo i::after{content:"";position:absolute;inset:2px;background:var(--tag);border-radius:1px}
.logo span{font:500 12px/1 var(--mono);text-transform:uppercase;letter-spacing:.06em;background:var(--tag);color:var(--tag-ink);padding:5px 7px;border-radius:3px;margin-left:6px}
h1{font-size:clamp(30px,7vw,44px);font-weight:800;line-height:1.02;letter-spacing:-.035em;margin:20px 0 12px}
header p{color:#C9D6D1;max-width:56ch}
main{display:flex;flex-direction:column;gap:38px;padding:26px 0 60px}
section{display:flex;flex-direction:column;gap:14px}
.passo{font:500 12px/1 var(--mono);text-transform:uppercase;letter-spacing:.06em;background:var(--tag);color:var(--tag-ink);padding:6px 8px;border-radius:3px;align-self:flex-start}
h2{font-size:26px;font-weight:800;line-height:1.08}
h3{font-size:19px;font-weight:700;margin-top:10px}
h4{font:600 15px/1.2 var(--body);letter-spacing:0}
.intro{color:var(--soft);max-width:62ch}
.agora{background:var(--tag);border-radius:16px;padding:18px;display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px}
.agora .txt{flex:1 1 220px;min-width:0}
.agora small{display:block;font:500 12px/1 var(--mono);text-transform:uppercase;letter-spacing:.06em;margin-bottom:7px}
.agora strong{font:800 22px/1.1 var(--display);letter-spacing:-.03em;display:block}
.b{font:600 14px/1 var(--body);color:#fff;background:var(--ink);border:2px solid var(--ink);border-radius:999px;padding:11px 16px;cursor:pointer;white-space:nowrap}
.b.claro{background:transparent;color:var(--ink)}
.b:disabled{opacity:.6;cursor:default}
.mini{font:600 12px/1 var(--body);color:var(--ink);background:transparent;border:1.5px solid var(--ink);border-radius:999px;padding:5px 9px;cursor:pointer}
.campo,.leg{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px}
.leg-topo{display:flex;align-items:center;justify-content:space-between;gap:12px}
.texto{white-space:pre-wrap;font-size:15px;line-height:1.5;overflow-wrap:anywhere}
.dica{font-size:14px;color:var(--soft)}
.lista{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px}
.lista li::marker{font-weight:600}
.fase{display:flex;flex-direction:column;gap:8px}
.fase>p{font-size:14px;color:var(--soft);margin-bottom:2px}
.post{background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}
.post summary{list-style:none;display:flex;align-items:center;gap:12px;padding:10px 12px;cursor:pointer}
.post summary::-webkit-details-marker{display:none}
.post summary img{width:60px;height:auto;border-radius:8px;flex:none;border:1px solid var(--line)}
.oque{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:5px 8px}
.quando{font:500 12px/1 var(--mono);text-transform:uppercase;letter-spacing:.05em;color:var(--soft);font-variant-numeric:tabular-nums}
.tipo{font:500 11px/1 var(--mono);text-transform:uppercase;letter-spacing:.05em;border:1.5px solid var(--ink);padding:3px 6px;border-radius:3px}
.tipo.reel{background:var(--ink);color:#fff}
.oque strong{flex:1 0 100%;font:700 17px/1.2 var(--display);letter-spacing:-.02em}
.feito-marca{display:none;font:500 11px/1 var(--mono);text-transform:uppercase;letter-spacing:.05em;background:var(--tag);color:var(--tag-ink);padding:5px 7px;border-radius:3px}
.post.feito .feito-marca{display:block}
.post.feito summary img{opacity:.55}
.post summary::after{content:"+";font:500 22px/1 var(--mono);flex:none;width:20px;text-align:center}
.post[open] summary::after{content:"–"}
.dentro{border-top:1px solid var(--line);padding:14px 12px 16px;display:flex;flex-direction:column;gap:14px}
.midia{display:flex;flex-direction:column;gap:10px;min-width:0}
video{width:min(240px,70%);border-radius:14px;background:var(--ink);aspect-ratio:9/16}
.trilho{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px;min-width:0}
.trilho figure{margin:0;flex:0 0 min(62%,250px);scroll-snap-align:start;min-width:0}
.trilho img{width:100%;height:auto;border-radius:10px;border:1px solid var(--line)}
.trilho figcaption{display:flex;align-items:center;justify-content:space-between;font:500 12px/1 var(--mono);color:var(--soft);padding-top:6px;min-height:28px}
.acoes{display:flex;flex-wrap:wrap;gap:8px}
.capas{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.capas figure{margin:0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px}
.capas img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:50%}
.capas figcaption{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13px;font-weight:600;text-align:center}
.leg{background:var(--paper)}
.story{font-size:15px}
.check{display:flex;align-items:center;gap:10px;font-weight:600;cursor:pointer}
.check input{width:22px;height:22px;accent-color:var(--ink)}
.aviso{background:var(--card);border:1px solid var(--line);border-left:6px solid var(--tag);border-radius:10px;padding:12px 16px;font-size:15px;color:var(--soft)}
footer{border-top:1px solid var(--line);padding:22px 0 40px;font-size:14px;color:var(--soft)}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
</head>
<body>
<header><div class="wrap">
  <div class="logo"><i></i>encaixe<span>Kit de posts</span></div>
  <h1>${posts.length} posts prontos para ganhar seguidores no ${PERFIL}</h1>
  <p>Cada post tem a data, os arquivos para salvar e a legenda para copiar. É só seguir a ordem e marcar o que já foi postado.</p>
</div></header>
<main class="wrap">

<section aria-label="Próximo post">
  <div class="agora"><div class="txt"><small id="agora-rotulo">Próximo post</small><strong id="agora-titulo">${posts[0].quando} · ${esc(posts[0].titulo)}</strong></div><button type="button" class="b" id="agora-abrir" data-arq="${posts[0].arq}">Abrir este post</button></div>
</section>

<section>
  <span class="passo">Passo 1 · uma vez só</span>
  <h2>Arrume o perfil</h2>
  <p class="intro">Quem chega por um Reel decide em segundos se segue. O perfil precisa dizer o que a pessoa ganha.</p>
  ${copiavel('perfil-nome', 'Nome do perfil', 'Encaixe | Organização da casa', 'É o campo Nome, não o @. As palavras dele aparecem na busca do Instagram.')}
  ${copiavel('perfil-bio', 'Bio', 'Cada coisa no seu lugar.\nPasso a passo e achados para organizar a casa.\nDesafio 7 cantos: um canto por dia.\nGuias e produtos no link', '')}
  ${copiavel('perfil-link', 'Link da bio', 'https://' + SITE + '/desafio', 'Leva direto à página do Desafio 7 cantos, que já está no ar. Depois do dia 10/1, troque por ' + SITE + '.')}
  <ul class="lista">
    <li>Use conta profissional (Criador de conteúdo ou Empresa). É grátis e mostra quais posts trazem seguidores.</li>
    <li>Crie os destaques Desafio, Cozinha, Guarda-roupa e Banheiro e guarde neles os Stories de cada assunto.</li>
    <li>Durante o desafio, fixe no topo do perfil a chamada do desafio e o dia 1.</li>
  </ul>
  ${capas.length ? `<div class="campo"><h4>Capas dos destaques</h4><div class="capas">${capas.map(d => `<figure><img src="${d.url}" alt="Capa do destaque ${d.nome}" width="1080" height="1920" loading="lazy"><figcaption>${d.nome}<button type="button" class="mini salvar" hidden data-url="${d.url}" data-nome="${d.url.slice(2)}">Salvar</button></figcaption></figure>`).join('')}</div><p class="dica">Salve as imagens. No Instagram, segure o dedo no destaque, toque em Editar destaque e depois em Editar capa.</p></div>` : ''}
</section>

<section>
  <span class="passo">Passo 2</span>
  <h2>Poste na ordem do calendário</h2>
  <p class="intro">Melhor horário para começar: entre 18h e 21h. Toque em um post para ver os arquivos e a legenda.</p>
  <p class="aviso" id="sem-salvar">Para salvar no celular, toque e segure na imagem. Os vídeos também foram enviados como arquivo na conversa com o Claude.</p>
${fases.map(([nome, txt, f]) => `  <div class="fase"><h3>${nome}</h3><p>${txt}</p>\n${posts.filter(f).map(post).join('\n')}\n  </div>`).join('\n')}
</section>

<section>
  <span class="passo">Passo 3 · todo dia</span>
  <h2>15 minutos por dia</h2>
  <p class="intro">Post pronto traz visita. Quem transforma visita em seguidor é a conversa.</p>
  <ol class="lista">
    <li><strong>Responda todo comentário e mensagem (5 min).</strong> Termine com uma pergunta para a conversa continuar.</li>
    <li><strong>Comente em 5 posts de perfis maiores de organização e casa (5 min).</strong> Comentário de verdade, com uma dica ou experiência. Quem lê visita o seu perfil.</li>
    <li><strong>Compartilhe o post do dia nos Stories (2 min).</strong> Use a enquete sugerida em cada post.</li>
    <li><strong>Mande o post no status do WhatsApp (3 min)</strong> e para quem gosta do assunto.</li>
  </ol>
  <p class="intro">Todo domingo, veja em Insights quais posts trouxeram mais seguidores e repita o tipo que funcionou.</p>
</section>

<section>
  <h2>Como postar</h2>
  <h3>Carrossel</h3>
  <ol class="lista">
    <li>Salve as imagens do post no celular.</li>
    <li>No Instagram, toque em + e escolha Post. Selecione várias fotos, na ordem dos números (01, 02, 03...).</li>
    <li>Mantenha o formato vertical para a imagem não cortar.</li>
    <li>Cole a legenda e publique.</li>
  </ol>
  <h3>Reel</h3>
  <ol class="lista">
    <li>Salve o vídeo e a capa.</li>
    <li>No Instagram, toque em + e escolha Reel. Selecione o vídeo.</li>
    <li>Adicione uma música em alta, com o volume baixo.</li>
    <li>Na capa, escolha a imagem de capa que você salvou.</li>
    <li>Cole a legenda, deixe marcado para aparecer também no feed e publique.</li>
  </ol>
</section>

<section>
  <h2>Para crescer mais: três vídeos para gravar em casa</h2>
  <p class="intro">Vídeo com casa de verdade costuma ir mais longe que arte pronta. Grave com o celular em pé e use as legendas deste kit como base.</p>
  <ol class="lista">
    <li><strong>Antes e depois da gaveta.</strong> Mostre a gaveta bagunçada (2 s), suas mãos enrolando e encaixando as peças (acelere o vídeo) e a gaveta pronta (3 s). Texto na tela: Antes e Depois.</li>
    <li><strong>Pia livre em um minuto.</strong> Celular parado, apontado para a pia. Grave você tirando tudo da bancada e guardando, e acelere. Texto na tela: Escorredor não é armário.</li>
    <li><strong>Mesma arara, mais espaço.</strong> Troque os cabides de uma parte da arara por modelos finos e iguais e mostre o espaço que sobrou.</li>
  </ol>
</section>

<section>
  <h2>O que evitar</h2>
  <ul class="lista">
    <li><strong>Comprar seguidores ou entrar em grupo de troca de seguidores.</strong> Vêm contas que não curtem nem compram, o alcance cai e o Instagram pode punir o perfil.</li>
    <li><strong>Sorteio para ganhar seguidores.</strong> Atrai quem só quer o prêmio, e sorteio promocional no Brasil precisa de autorização do governo.</li>
    <li><strong>Sumir por semanas.</strong> Três posts por semana, toda semana, valem mais que dez no mesmo dia.</li>
  </ul>
  <p class="aviso">Não dá para prometer um número de seguidores. O resultado depende de postar com constância e de conversar com quem comenta.</p>
</section>

</main>
<footer><div class="wrap">Kit feito para ${PERFIL} · ${SITE}. As imagens são ilustrações próprias da loja.</div></footer>

<script>
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
// posts já feitos ficam guardados neste aparelho
const CHAVE="encaixe-kit-postado";let feitos=[];try{feitos=JSON.parse(localStorage.getItem(CHAVE)||"[]")}catch(_){}
const guarda=()=>{try{localStorage.setItem(CHAVE,JSON.stringify(feitos))}catch(_){}};
function pinta(){
  $$(".post").forEach(p=>{const f=feitos.includes(p.dataset.arq);p.classList.toggle("feito",f);$(".postei",p).checked=f});
  const hoje=new Date(),iso=hoje.getFullYear()+"-"+String(hoje.getMonth()+1).padStart(2,"0")+"-"+String(hoje.getDate()).padStart(2,"0");
  const abertos=$$(".post").filter(p=>!feitos.includes(p.dataset.arq));
  const p=abertos.find(x=>x.dataset.data>=iso)||abertos[0];
  if(!p){$("#agora-rotulo").textContent="Tudo postado";$("#agora-titulo").textContent="Você publicou os ${posts.length} posts do kit.";$("#agora-abrir").hidden=true;return}
  $("#agora-abrir").hidden=false;$("#agora-abrir").dataset.arq=p.dataset.arq;
  $("#agora-rotulo").textContent=p.dataset.data===iso?"Post de hoje":p.dataset.data<iso?"Post atrasado":"Próximo post";
  $("#agora-titulo").textContent=$(".quando",p).textContent+" · "+$("strong",p).textContent;
}
pinta();
document.addEventListener("change",e=>{const c=e.target.closest(".postei");if(!c)return;const a=c.closest(".post").dataset.arq;feitos=feitos.filter(x=>x!==a);if(c.checked)feitos.push(a);guarda();pinta()});
$("#agora-abrir").addEventListener("click",e=>{const p=$("#p-"+e.currentTarget.dataset.arq);p.open=true;p.scrollIntoView({block:"start"})});

// copiar texto
document.addEventListener("click",async e=>{
  const b=e.target.closest(".copiar");if(!b)return;const alvo=$("#"+b.dataset.alvo),t=b.textContent;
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
  const roda=async(b,f)=>{const t=b.textContent;b.disabled=true;b.textContent="Preparando...";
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
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(SAIDA, 'index.html'), html);
const arqs = fs.readdirSync(path.join(SAIDA, 'm')); const total = arqs.reduce((s, f) => s + fs.statSync(path.join(SAIDA, 'm', f)).size, 0);
console.log(posts.length, 'posts,', arqs.length + 1, 'arquivos,', (total / 1048576).toFixed(1), 'MB em', SAIDA);
