const {chromium}=require('playwright');const fs=require('fs');const {execSync}=require('child_process');
// Gera vídeos verticais (1080x1920, 14 s, sem som) para Reels a partir das ilustrações da loja.
// Uso: node tools/reels.js <config.json> <pasta-de-saida>
// config.json: [{"arq":"reel-gaveta","tag":"Guarda-roupa","t1":"3 achados","t2":"para a gaveta","bg":"#EDF1EE","itens":["colmeia","divisorias","caixa"]}]
// "itens" são 3 ids da lista PRODUTOS de index.html; "bg" é #EDF1EE (claro) ou #F4C21B (amarelo).
const path=require('path'),os=require('os');
const REELS=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const SAIDA=path.resolve(process.argv[3]);fs.mkdirSync(SAIDA,{recursive:true});
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'reels-'));
const FPS=30,DUR=14;
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
await p.goto('file://'+path.resolve(__dirname,'..','index.html'));await p.waitForTimeout(600);
const data=await p.evaluate(()=>({ART,PRODUTOS}));
for(const r of REELS){
 const cenas=[[0,2.6],[2.6,5.6],[5.6,8.6],[8.6,11.6],[11.6,14]];
 const kf=cenas.map(([a,z],i)=>{const pa=a/DUR*100,pz=z/DUR*100,e=0.35/DUR*100;
  return `@keyframes c${i}{0%,${Math.max(pa-0.01,0).toFixed(2)}%{opacity:0;transform:translateY(70px)}${(pa+e).toFixed(2)}%{opacity:1;transform:none}${(pz-e).toFixed(2)}%{opacity:1;transform:none}${i==4?'100%{opacity:1;transform:none}':`${pz.toFixed(2)}%,100%{opacity:0;transform:translateY(-70px)}`}}.c${i}{animation:c${i} ${DUR}s linear both}`}).join('\n');
 const pop=[1,2,3].map(i=>`.c${i} .card svg{animation:pop .7s cubic-bezier(.2,.9,.3,1.4) ${cenas[i][0]+0.15}s both}`).join('\n');
 const item=(id,i)=>{const pr=data.PRODUTOS.find(x=>x.id===id);return `<section class="cena c${i+1}"><span class="num">0${i+1}</span><div class="card">${data.ART[id]}</div><h2>${pr.nome}</h2><p>${pr.desc}</p></section>`};
 await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=DM+Mono:wght@500&family=Instrument+Sans:wght@500&display=swap" rel="stylesheet"><style>
html,body{margin:0}body{width:1080px;height:1920px;background:${r.bg};color:#10302C;overflow:hidden;position:relative;font-family:"Instrument Sans",Arial,sans-serif}
.cena{position:absolute;inset:0;padding:260px 90px 330px;display:flex;flex-direction:column;justify-content:center;gap:44px;box-sizing:border-box}
.tag,.num{align-self:flex-start;background:#10302C;color:#F9FBF9;font:500 40px/1 "DM Mono",monospace;text-transform:uppercase;letter-spacing:.06em;padding:20px 26px;border-radius:8px}
h1{margin:0;font:800 190px/.9 "Bricolage Grotesque",Arial;letter-spacing:-.045em}
h1 span{display:block}h1 .d{background:${r.bg=="#F4C21B"?"#F9FBF9":"#F4C21B"};align-self:flex-start;display:inline-block;padding:0 .1em;border-radius:14px;margin-top:14px}
.card{background:${r.bg=="#F4C21B"?"#F9FBF9":"#DCE4DF"};border-radius:56px;height:760px;display:grid;place-items:center}.card svg{height:78%;width:auto}
h2{margin:0;font:800 108px/.95 "Bricolage Grotesque",Arial;letter-spacing:-.04em}
p{margin:0;font-size:50px;line-height:1.25;color:#33504A}
.fim{align-items:flex-start}.logo{display:flex;align-items:center;gap:26px;font:800 150px/1 "Bricolage Grotesque",Arial;letter-spacing:-.045em}
.logo i{width:120px;height:120px;border:18px solid #10302C;border-radius:30px;box-sizing:border-box;position:relative;display:block}.logo i::after{content:"";position:absolute;inset:16px;background:${r.bg=="#F4C21B"?"#F9FBF9":"#F4C21B"};border-radius:6px}
.fim h2{font-size:150px}.fim p{font-size:58px;color:#10302C}
@keyframes pop{from{transform:scale(.6) rotate(-6deg)}}
${kf}
${pop}
</style></head><body>
<section class="cena c0"><span class="tag">${r.tag}</span><h1><span>${r.t1}</span><span class="d">${r.t2}</span></h1><p>Para deixar cada coisa no seu lugar.</p></section>
${r.itens.map(item).join('')}
<section class="cena c4 fim"><div class="logo"><i></i>encaixe</div><h2>Link na bio</h2><p>lojaencaixe.com.br</p></section>
</body></html>`);
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
 const dir=`${TMP}/${r.arq}`;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
 const N=FPS*DUR;
 for(let f=0;f<N;f++){await p.evaluate(t=>{document.getAnimations().forEach(a=>{a.pause();a.currentTime=t})},f/FPS*1000);
  await p.screenshot({path:`${dir}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:92})}
 execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i ${dir}/%04d.jpg -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100 -shortest -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -c:a aac -b:a 96k -movflags +faststart ${SAIDA}/${r.arq}.mp4`);
 fs.copyFileSync(`${dir}/0105.jpg`,`${SAIDA}/${r.arq}-quadro.jpg`);
 fs.rmSync(dir,{recursive:true,force:true});console.log(r.arq,'ok');
}
await b.close()})();
