// Renderiza as ilustrações 3D de cena.html.
// Uso: node render.js [ids,separados,por,virgula] [largura] [altura] [fit] [pasta-de-saida] [prefixo-do-arquivo]
// Sem argumentos: todos os modelos em 1200x900, como JPG, em out/ (imagens da vitrine).
// Com "fit" (por exemplo 0.84), o objeto é centralizado e ocupa essa fração do quadro, e a saída é PNG (imagens dos posts).
const {chromium}=require('playwright');const fs=require('fs');
const [,,ids='',W='1200',H='900',FIT='',OUT='out',PRE='']=process.argv;
(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:1});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,200))});
await p.goto(`http://127.0.0.1:8766/cena.html?w=${W}&h=${H}${FIT?'&fit='+FIT:''}`);await p.waitForFunction('window.pronto',{timeout:30000});
const nomes=ids?ids.split(','):await p.evaluate(()=>window.pronto);fs.mkdirSync(OUT,{recursive:true});
for(const n of nomes){await p.evaluate(x=>window.render(x),n);await p.waitForTimeout(300);
  await p.screenshot(FIT?{path:`${OUT}/${PRE}${n}.png`}:{path:`${OUT}/${PRE}${n}.jpg`,type:'jpeg',quality:88});console.log(n)}
await b.close()})();
